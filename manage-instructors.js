
const API_URL = '/api/instructors';

const form = document.getElementById('instructor-form');
const idInput = document.getElementById('instructor-id');
const nameInput = document.getElementById('full-name');
const emailInput = document.getElementById('email');
const dobInput = document.getElementById('date-of-birth');
const passwordInput = document.getElementById('password');

const formTitle = document.getElementById('form-title');
const saveButton = document.getElementById('save-btn');
const cancelButton = document.getElementById('cancel-btn');
const message = document.getElementById('message');

const tableBody = document.getElementById('instructors-table-body');
const instructorCount = document.getElementById('instructor-count');


// =====================================
// SHOW MESSAGE
// =====================================

function showMessage(text, type = 'success') {
    message.textContent = text;
    message.className = type;

    message.style.display = 'block';

    setTimeout(() => {
        message.style.display = 'none';
    }, 4000);
}


// =====================================
// LOAD INSTRUCTORS
// =====================================

async function loadInstructors() {
    try {
        const response = await fetch(API_URL);
        const instructors = await response.json();

        if (!response.ok) {
            throw new Error(instructors.message || 'Could not load instructors.');
        }

        tableBody.innerHTML = '';

        instructorCount.textContent = instructors.length;

        if (instructors.length === 0) {
            tableBody.innerHTML = `
                <tr>
                    <td colspan="5" style="text-align:center;">
                        No instructors found.
                    </td>
                </tr>
            `;
            return;
        }

        instructors.forEach(instructor => {
            const row = document.createElement('tr');

            const dob = instructor.date_of_birth
                ? String(instructor.date_of_birth).slice(0, 10)
                : '-';

            const idCell = document.createElement('td');
            idCell.textContent = instructor.id;

            const nameCell = document.createElement('td');
            nameCell.textContent = instructor.full_name;

            const emailCell = document.createElement('td');
            emailCell.textContent = instructor.email;

            const dobCell = document.createElement('td');
            dobCell.textContent = dob;

            const actionsCell = document.createElement('td');

            const editButton = document.createElement('button');
            editButton.textContent = 'Edit';
            editButton.className = 'edit-btn';
            editButton.addEventListener('click', () => {
                editInstructor(instructor);
            });

            const deleteButton = document.createElement('button');
            deleteButton.textContent = 'Delete';
            deleteButton.className = 'delete-btn';
            deleteButton.addEventListener('click', () => {
                deleteInstructor(instructor.id);
            });

            actionsCell.appendChild(editButton);
            actionsCell.appendChild(deleteButton);

            row.appendChild(idCell);
            row.appendChild(nameCell);
            row.appendChild(emailCell);
            row.appendChild(dobCell);
            row.appendChild(actionsCell);

            tableBody.appendChild(row);
        });

    } catch (error) {
        showMessage(error.message, 'error');
    }
}


// =====================================
// ADD / UPDATE INSTRUCTOR
// =====================================

form.addEventListener('submit', async function (event) {
    event.preventDefault();

    const instructorId = idInput.value;

    const instructorData = {
        full_name: nameInput.value.trim(),
        email: emailInput.value.trim(),
        date_of_birth: dobInput.value || null,
        password: passwordInput.value
    };

    if (!instructorData.full_name || !instructorData.email) {
        showMessage('Please enter the instructor name and email.', 'error');
        return;
    }

    if (!instructorId && !instructorData.password) {
        showMessage('Password is required for a new instructor.', 'error');
        return;
    }

    if (instructorData.password && instructorData.password.length < 6) {
        showMessage('Password must contain at least 6 characters.', 'error');
        return;
    }

    try {
        const url = instructorId
            ? `${API_URL}/${instructorId}`
            : API_URL;

        const method = instructorId ? 'PUT' : 'POST';

        const response = await fetch(url, {
            method: method,
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(instructorData)
        });

        const result = await response.json();

        if (!response.ok) {
            throw new Error(result.message || 'Something went wrong.');
        }

        showMessage(result.message);

        resetForm();
        await loadInstructors();

    } catch (error) {
        showMessage(error.message, 'error');
    }
});


// =====================================
// EDIT INSTRUCTOR
// =====================================

function editInstructor(instructor) {
    idInput.value = instructor.id;
    nameInput.value = instructor.full_name;
    emailInput.value = instructor.email;

    dobInput.value = instructor.date_of_birth
        ? String(instructor.date_of_birth).slice(0, 10)
        : '';

    passwordInput.value = '';

    formTitle.textContent = 'Edit Instructor';
    saveButton.textContent = 'Update Instructor';

    cancelButton.style.display = 'inline-block';

    passwordInput.placeholder = 'Leave blank to keep current password';

    window.scrollTo({
        top: 0,
        behavior: 'smooth'
    });
}


// =====================================
// DELETE INSTRUCTOR
// =====================================

async function deleteInstructor(id) {
    const confirmed = confirm(
        'Are you sure you want to delete this instructor?'
    );

    if (!confirmed) {
        return;
    }

    try {
        const response = await fetch(`${API_URL}/${id}`, {
            method: 'DELETE'
        });

        const result = await response.json();

        if (!response.ok) {
            throw new Error(result.message || 'Could not delete instructor.');
        }

        showMessage(result.message);
        await loadInstructors();

    } catch (error) {
        showMessage(error.message, 'error');
    }
}


// =====================================
// RESET FORM
// =====================================

function resetForm() {
    form.reset();

    idInput.value = '';

    formTitle.textContent = 'Add New Instructor';
    saveButton.textContent = 'Add Instructor';

    cancelButton.style.display = 'none';

    passwordInput.placeholder = 'Enter password';
}


// =====================================
// CANCEL EDIT
// =====================================

cancelButton.addEventListener('click', resetForm);


// =====================================
// INITIAL LOAD
// =====================================

loadInstructors();
