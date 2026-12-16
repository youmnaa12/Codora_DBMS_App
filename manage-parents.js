
const API_URL = '/api/parents';

const form = document.getElementById('parent-form');
const idInput = document.getElementById('parent-id');
const nameInput = document.getElementById('full-name');
const emailInput = document.getElementById('email');
const dobInput = document.getElementById('date-of-birth');
const passwordInput = document.getElementById('password');

const formTitle = document.getElementById('form-title');
const saveButton = document.getElementById('save-btn');
const cancelButton = document.getElementById('cancel-btn');
const message = document.getElementById('message');

const tableBody = document.getElementById('parents-table-body');
const parentCount = document.getElementById('parent-count');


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
// LOAD PARENTS
// =====================================

async function loadParents() {
    try {
        const response = await fetch(API_URL);
        const parents = await response.json();

        if (!response.ok) {
            throw new Error(parents.message || 'Could not load parents.');
        }

        tableBody.innerHTML = '';
        parentCount.textContent = parents.length;

        if (parents.length === 0) {
            tableBody.innerHTML = `
                <tr>
                    <td colspan="5" style="text-align:center;">
                        No parents found.
                    </td>
                </tr>
            `;
            return;
        }

        parents.forEach(parent => {
            const row = document.createElement('tr');

            const dob = parent.date_of_birth
                ? String(parent.date_of_birth).slice(0, 10)
                : '-';

            const idCell = document.createElement('td');
            idCell.textContent = parent.id;

            const nameCell = document.createElement('td');
            nameCell.textContent = parent.full_name;

            const emailCell = document.createElement('td');
            emailCell.textContent = parent.email;

            const dobCell = document.createElement('td');
            dobCell.textContent = dob;

            const actionsCell = document.createElement('td');

            const editButton = document.createElement('button');
            editButton.textContent = 'Edit';
            editButton.className = 'edit-btn';
            editButton.addEventListener('click', () => {
                editParent(parent);
            });

            const deleteButton = document.createElement('button');
            deleteButton.textContent = 'Delete';
            deleteButton.className = 'delete-btn';
            deleteButton.addEventListener('click', () => {
                deleteParent(parent.id);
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
// ADD / UPDATE PARENT
// =====================================

form.addEventListener('submit', async function (event) {
    event.preventDefault();

    const parentId = idInput.value;

    const parentData = {
        full_name: nameInput.value.trim(),
        email: emailInput.value.trim(),
        date_of_birth: dobInput.value || null,
        password: passwordInput.value
    };

    if (!parentData.full_name || !parentData.email) {
        showMessage('Please enter the parent name and email.', 'error');
        return;
    }

    if (!parentId && !parentData.password) {
        showMessage('Password is required for a new parent.', 'error');
        return;
    }

    if (parentData.password && parentData.password.length < 6) {
        showMessage('Password must contain at least 6 characters.', 'error');
        return;
    }

    try {
        const url = parentId
            ? `${API_URL}/${parentId}`
            : API_URL;

        const method = parentId ? 'PUT' : 'POST';

        const response = await fetch(url, {
            method: method,
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(parentData)
        });

        const result = await response.json();

        if (!response.ok) {
            throw new Error(result.message || 'Something went wrong.');
        }

        showMessage(result.message);

        resetForm();
        await loadParents();

    } catch (error) {
        showMessage(error.message, 'error');
    }
});


// =====================================
// EDIT PARENT
// =====================================

function editParent(parent) {
    idInput.value = parent.id;
    nameInput.value = parent.full_name;
    emailInput.value = parent.email;

    dobInput.value = parent.date_of_birth
        ? String(parent.date_of_birth).slice(0, 10)
        : '';

    passwordInput.value = '';

    formTitle.textContent = 'Edit Parent';
    saveButton.textContent = 'Update Parent';

    cancelButton.style.display = 'inline-block';

    passwordInput.placeholder = 'Leave blank to keep current password';

    window.scrollTo({
        top: 0,
        behavior: 'smooth'
    });
}


// =====================================
// DELETE PARENT
// =====================================

async function deleteParent(id) {
    const confirmed = confirm(
        'Are you sure you want to delete this parent?'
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
            throw new Error(result.message || 'Could not delete parent.');
        }

        showMessage(result.message);
        await loadParents();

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

    formTitle.textContent = 'Add New Parent';
    saveButton.textContent = 'Add Parent';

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

loadParents();
