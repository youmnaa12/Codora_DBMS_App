
const form = document.getElementById("student-form");
const studentId = document.getElementById("student-id");
const fullName = document.getElementById("full-name");
const email = document.getElementById("email");
const phone = document.getElementById("phone");

const tableBody = document.getElementById("students-table-body");
const studentCount = document.getElementById("student-count");
const message = document.getElementById("message");

const formTitle = document.getElementById("form-title");
const saveButton = document.getElementById("save-btn");
const cancelButton = document.getElementById("cancel-btn");


// =====================================
// 1. LOAD ALL STUDENTS
// =====================================

async function loadStudents() {
    try {
        const response = await fetch("/api/students");
        const students = await response.json();

        if (!response.ok) {
            throw new Error(students.message || "Could not load students.");
        }

        studentCount.textContent = `Total Students: ${students.length}`;
        tableBody.innerHTML = "";

        if (students.length === 0) {
            tableBody.innerHTML = `
                <tr>
                    <td colspan="5">No students found.</td>
                </tr>
            `;
            return;
        }

        students.forEach(student => {
            const row = document.createElement("tr");

            const values = [
                student.StudentID,
                student.FullName,
                student.Email,
                student.Phone || "Not provided"
            ];

            values.forEach(value => {
                const cell = document.createElement("td");
                cell.textContent = value ?? "";
                row.appendChild(cell);
            });

            const actionsCell = document.createElement("td");
            const actions = document.createElement("div");
            actions.className = "student-actions";

            const editButton = document.createElement("button");
            editButton.textContent = "Edit";
            editButton.className = "edit-btn";
            editButton.addEventListener("click", () => editStudent(student));

            const deleteButton = document.createElement("button");
            deleteButton.textContent = "Delete";
            deleteButton.className = "delete-btn";
            deleteButton.addEventListener("click", () =>
                deleteStudent(student.StudentID)
            );

            actions.append(editButton, deleteButton);
            actionsCell.appendChild(actions);
            row.appendChild(actionsCell);

            tableBody.appendChild(row);
        });

    } catch (error) {
        console.error(error);
        studentCount.textContent = "Unable to load students.";

        tableBody.innerHTML = `
            <tr>
                <td colspan="5">Error loading students. Check the server.</td>
            </tr>
        `;
    }
}


// =====================================
// 2. ADD OR UPDATE STUDENT
// =====================================

form.addEventListener("submit", async function(event) {
    event.preventDefault();

    const id = studentId.value;
    const isEditing = Boolean(id);

    const studentData = {
        FullName: fullName.value.trim(),
        Email: email.value.trim(),
        Phone: phone.value.trim() || null
    };

    if (!studentData.FullName || !studentData.Email) {
        showMessage("Please enter the student name and email.", "red");
        return;
    }

    const url = isEditing
        ? `/api/students/${encodeURIComponent(id)}`
        : "/api/students";

    try {
        saveButton.disabled = true;
        saveButton.textContent = isEditing ? "Updating..." : "Adding...";

        const response = await fetch(url, {
            method: isEditing ? "PUT" : "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify(studentData)
        });

        const result = await response.json();

        if (!response.ok) {
            throw new Error(result.message || "Operation failed.");
        }

        showMessage(
            isEditing
                ? "Student updated successfully!"
                : "Student added successfully!",
            "green"
        );

        resetForm();
        await loadStudents();

    } catch (error) {
        showMessage(error.message, "red");

    } finally {
        saveButton.disabled = false;
        saveButton.textContent = studentId.value
            ? "Update Student"
            : "Add Student";
    }
});


// =====================================
// 3. EDIT STUDENT
// =====================================

function editStudent(student) {
    studentId.value = student.StudentID;
    fullName.value = student.FullName || "";
    email.value = student.Email || "";
    phone.value = student.Phone || "";

    formTitle.textContent = "Edit Student";
    saveButton.textContent = "Update Student";
    cancelButton.hidden = false;

    showMessage("", "");

    window.scrollTo({
        top: 0,
        behavior: "smooth"
    });
}


// =====================================
// 4. DELETE STUDENT
// =====================================

async function deleteStudent(id) {
    const confirmed = confirm(
        "Are you sure you want to delete this student?"
    );

    if (!confirmed) {
        return;
    }

    try {
        const response = await fetch(
            `/api/students/${encodeURIComponent(id)}`,
            {
                method: "DELETE"
            }
        );

        const result = await response.json();

        if (!response.ok) {
            throw new Error(result.message || "Could not delete student.");
        }

        showMessage("Student deleted successfully!", "green");
        await loadStudents();

    } catch (error) {
        showMessage(error.message, "red");
    }
}


// =====================================
// 5. RESET FORM
// =====================================

function resetForm() {
    form.reset();

    studentId.value = "";

    formTitle.textContent = "Add New Student";
    saveButton.textContent = "Add Student";
    cancelButton.hidden = true;
}

cancelButton.addEventListener("click", function() {
    resetForm();
    showMessage("", "");
});


// =====================================
// 6. DISPLAY MESSAGES
// =====================================

function showMessage(text, color) {
    message.textContent = text;
    message.style.color = color;
}


// =====================================
// 7. START
// =====================================

loadStudents();
