
const API_URL = '/api/payments';

let allGroups = [];


// =====================================
// LOAD LOOKUP DATA
// =====================================

async function loadLookupData() {
    try {
        const response = await fetch(`${API_URL}/lookups`);

        if (!response.ok) {
            throw new Error('Could not load payment form data.');
        }

        const data = await response.json();

        const studentSelect = document.getElementById('student-id');
        const courseSelect = document.getElementById('course-id');

        allGroups = data.groups;

        data.students.forEach(student => {
            const option = document.createElement('option');

            option.value = student.id;
            option.textContent = student.full_name;

            studentSelect.appendChild(option);
        });

        data.courses.forEach(course => {
            const option = document.createElement('option');

            option.value = course.id;
            option.textContent = course.title;

            courseSelect.appendChild(option);
        });

    } catch (error) {
        showMessage(error.message, 'error');
    }
}


// =====================================
// LOAD GROUPS FOR SELECTED COURSE
// =====================================

document.getElementById('course-id').addEventListener('change', function () {
    const courseId = Number(this.value);

    const groupSelect = document.getElementById('group-id');

    groupSelect.innerHTML = '<option value="">Select Group</option>';

    const filteredGroups = allGroups.filter(group =>
        Number(group.course_id) === courseId
    );

    filteredGroups.forEach(group => {
        const option = document.createElement('option');

        option.value = group.id;
        option.textContent = group.group_name;

        groupSelect.appendChild(option);
    });

    groupSelect.disabled = filteredGroups.length === 0;

    if (filteredGroups.length === 0 && courseId) {
        groupSelect.innerHTML =
            '<option value="">No groups available</option>';
    }
});


// =====================================
// LOAD PAYMENT RECORDS
// =====================================

async function loadPayments() {
    const tableBody = document.getElementById('payments-table-body');

    try {
        const response = await fetch(API_URL);

        if (!response.ok) {
            throw new Error('Could not load payment records.');
        }

        const payments = await response.json();

        tableBody.innerHTML = '';

        if (payments.length === 0) {
            tableBody.innerHTML = `
                <tr>
                    <td colspan="10" class="payment-empty">
                        No payment records found.
                    </td>
                </tr>
            `;

            updateStatistics([]);
            return;
        }

        payments.forEach(payment => {
            const row = document.createElement('tr');

            const values = [
                payment.id,
                payment.student_name,
                payment.course_title,
                payment.group_name,
                `${Number(payment.amount).toFixed(2)}`,
                payment.payment_method,
                payment.transaction_code || '-'
            ];

            values.forEach(value => {
                const cell = document.createElement('td');
                cell.textContent = value ?? '-';
                row.appendChild(cell);
            });

            // Payment status
            const statusCell = document.createElement('td');

            const statusBadge = document.createElement('span');

            statusBadge.className =
                `payment-status status-${payment.payment_status}`;

            statusBadge.textContent = payment.payment_status;

            statusCell.appendChild(statusBadge);
            row.appendChild(statusCell);

            // Payment date
            const dateCell = document.createElement('td');

            dateCell.textContent = payment.created_at
                ? new Date(payment.created_at).toLocaleDateString()
                : '-';

            row.appendChild(dateCell);

            // Update status action
            const actionCell = document.createElement('td');

            const statusSelect = document.createElement('select');

            statusSelect.className = 'payment-action-select';

            const statuses = [
                'pending',
                'paid',
                'failed',
                'cancelled'
            ];

            statuses.forEach(status => {
                const option = document.createElement('option');

                option.value = status;
                option.textContent = status;

                if (status === payment.payment_status) {
                    option.selected = true;
                }

                statusSelect.appendChild(option);
            });

            statusSelect.addEventListener('change', async function () {
                await updatePaymentStatus(payment.id, this.value);
            });

            actionCell.appendChild(statusSelect);
            row.appendChild(actionCell);

            tableBody.appendChild(row);
        });

        document.getElementById('payment-record-count').textContent =
            payments.length;

        updateStatistics(payments);

    } catch (error) {
        tableBody.innerHTML = `
            <tr>
                <td colspan="10" class="payment-empty">
                    ${error.message}
                </td>
            </tr>
        `;

        console.error(error);
    }
}


// =====================================
// UPDATE STATISTICS
// =====================================

function updateStatistics(payments) {
    const totalPayments = payments.length;

    const paidPayments = payments.filter(payment =>
        payment.payment_status === 'paid'
    ).length;

    const pendingPayments = payments.filter(payment =>
        payment.payment_status === 'pending'
    ).length;

    const totalRevenue = payments
        .filter(payment => payment.payment_status === 'paid')
        .reduce((total, payment) => total + Number(payment.amount), 0);

    document.getElementById('total-payments').textContent =
        totalPayments;

    document.getElementById('paid-payments').textContent =
        paidPayments;

    document.getElementById('pending-payments').textContent =
        pendingPayments;

    document.getElementById('total-revenue').textContent =
        totalRevenue.toLocaleString('en-US', {
            minimumFractionDigits: 2,
            maximumFractionDigits: 2
        });
}


// =====================================
// ADD NEW PAYMENT
// =====================================

document.getElementById('payment-form').addEventListener('submit', async function (event) {
    event.preventDefault();

    const saveButton = document.getElementById('save-payment-btn');

    const paymentData = {
        student_id: document.getElementById('student-id').value,
        course_id: document.getElementById('course-id').value,
        group_id: document.getElementById('group-id').value,
        amount: document.getElementById('amount').value,
        payment_method: document.getElementById('payment-method').value,
        payment_status: document.getElementById('payment-status').value
    };

    saveButton.disabled = true;
    saveButton.textContent = 'Saving...';

    try {
        const response = await fetch(API_URL, {
            method: 'POST',

            headers: {
                'Content-Type': 'application/json'
            },

            body: JSON.stringify(paymentData)
        });

        const result = await response.json();

        if (!response.ok) {
            throw new Error(result.message || 'Could not add payment.');
        }

        showMessage(
            `${result.message} Transaction: ${result.transaction_code}`,
            'success'
        );

        this.reset();

        const groupSelect = document.getElementById('group-id');

        groupSelect.disabled = true;
        groupSelect.innerHTML =
            '<option value="">Select Course First</option>';

        await loadPayments();

    } catch (error) {
        showMessage(error.message, 'error');

    } finally {
        saveButton.disabled = false;
        saveButton.textContent = 'Add Payment';
    }
});


// =====================================
// UPDATE PAYMENT STATUS
// =====================================

async function updatePaymentStatus(paymentId, newStatus) {
    try {
        const response = await fetch(
            `${API_URL}/${paymentId}/status`,
            {
                method: 'PUT',

                headers: {
                    'Content-Type': 'application/json'
                },

                body: JSON.stringify({
                    payment_status: newStatus
                })
            }
        );

        const result = await response.json();

        if (!response.ok) {
            throw new Error(result.message || 'Could not update status.');
        }

        showMessage(result.message, 'success');

        await loadPayments();

    } catch (error) {
        showMessage(error.message, 'error');

        await loadPayments();
    }
}


// =====================================
// DISPLAY MESSAGES
// =====================================

function showMessage(message, type) {
    const messageElement = document.getElementById('payment-message');

    messageElement.textContent = message;

    messageElement.className = `payment-message ${type}`;

    messageElement.style.display = 'block';

    setTimeout(() => {
        messageElement.style.display = 'none';
    }, 5000);
}


// =====================================
// INITIALIZE PAGE
// =====================================

async function initializePaymentsPage() {
    await loadLookupData();
    await loadPayments();
}

initializePaymentsPage();
