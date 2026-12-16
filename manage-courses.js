
const form = document.getElementById("course-form");
const courseId = document.getElementById("course-id");
const title = document.getElementById("title");
const courseType = document.getElementById("course-type");
const price = document.getElementById("price");
const status = document.getElementById("status");
const description = document.getElementById("description");

const tableBody = document.getElementById("courses-table-body");
const courseCount = document.getElementById("course-count");
const message = document.getElementById("message");

const formTitle = document.getElementById("form-title");
const saveButton = document.getElementById("save-btn");
const cancelButton = document.getElementById("cancel-btn");


// ===============================
// 1. LOAD ALL COURSES
// ===============================

async function loadCourses() {
    try {
        const response = await fetch("/api/courses");

        if (!response.ok) {
            throw new Error("Could not load courses.");
        }

        const courses = await response.json();

        courseCount.textContent = `Total Courses: ${courses.length}`;

        tableBody.innerHTML = "";

        if (courses.length === 0) {
            tableBody.innerHTML = `
                <tr>
                    <td colspan="6">No courses found.</td>
                </tr>
            `;
            return;
        }

        courses.forEach(course => {
            const row = document.createElement("tr");

            const values = [
                course.id,
                course.title,
                course.course_type,
                `${course.price}`,
                course.status
            ];

            values.forEach(value => {
                const cell = document.createElement("td");
                cell.textContent = value ?? "";
                row.appendChild(cell);
            });

            const actionsCell = document.createElement("td");
            const actions = document.createElement("div");
            actions.className = "course-actions";

            const editButton = document.createElement("button");
            editButton.textContent = "Edit";
            editButton.className = "edit-btn";
            editButton.addEventListener("click", () => editCourse(course));

            const deleteButton = document.createElement("button");
            deleteButton.textContent = "Delete";
            deleteButton.className = "delete-btn";
            deleteButton.addEventListener("click", () => deleteCourse(course.id));

            actions.append(editButton, deleteButton);
            actionsCell.appendChild(actions);
            row.appendChild(actionsCell);

            tableBody.appendChild(row);
        });

    } catch (error) {
        console.error(error);
        courseCount.textContent = "Unable to load courses.";
        tableBody.innerHTML = `
            <tr>
                <td colspan="6">Error loading courses. Check the server.</td>
            </tr>
        `;
    }
}


// ===============================
// 2. ADD OR UPDATE COURSE
// ===============================

form.addEventListener("submit", async function (event) {
    event.preventDefault();

    const courseData = {
        title: title.value.trim(),
        course_type: courseType.value,
        price: Number(price.value),
        status: status.value,
        description: description.value.trim()
    };

    if (!courseData.title || !courseData.course_type ||
        !Number.isFinite(courseData.price) || courseData.price < 0) {
        message.textContent = "Please enter valid course information.";
        message.style.color = "red";
        return;
    }

    const id = courseId.value;
    const isEditing = Boolean(id);

    const url = isEditing
        ? `/api/courses/${encodeURIComponent(id)}`
        : "/api/courses";

    const method = isEditing ? "PUT" : "POST";

    try {
        saveButton.disabled = true;
        saveButton.textContent = isEditing ? "Updating..." : "Adding...";

        const response = await fetch(url, {
            method: method,
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify(courseData)
        });

        const result = await response.json();

        if (!response.ok) {
            throw new Error(result.error || "Operation failed.");
        }

        message.textContent = isEditing
            ? "Course updated successfully!"
            : "Course added successfully!";

        message.style.color = "green";

        resetForm();
        await loadCourses();

    } catch (error) {
        message.textContent = error.message;
        message.style.color = "red";
    } finally {
        saveButton.disabled = false;
        saveButton.textContent = courseId.value ? "Update Course" : "Add Course";
    }
});


// ===============================
// 3. EDIT COURSE
// ===============================

function editCourse(course) {
    courseId.value = course.id;
    title.value = course.title ?? "";
    courseType.value = course.course_type ?? "";
    price.value = course.price ?? "";
    status.value = course.status ?? "active";
    description.value = course.description ?? "";

    formTitle.textContent = "Edit Course";
    saveButton.textContent = "Update Course";
    cancelButton.hidden = false;

    message.textContent = "";

    window.scrollTo({
        top: 0,
        behavior: "smooth"
    });
}


// ===============================
// 4. DELETE COURSE
// ===============================

async function deleteCourse(id) {
    const confirmed = confirm(
        "Are you sure you want to delete this course?"
    );

    if (!confirmed) {
        return;
    }

    try {
        const response = await fetch(
            `/api/courses/${encodeURIComponent(id)}`,
            {
                method: "DELETE"
            }
        );

        const result = await response.json();

        if (!response.ok) {
            throw new Error(
                result.error || "Could not delete this course."
            );
        }

        message.textContent = "Course deleted successfully!";
        message.style.color = "green";

        await loadCourses();

    } catch (error) {
        message.textContent = error.message;
        message.style.color = "red";
    }
}


// ===============================
// 5. RESET FORM
// ===============================

function resetForm() {
    form.reset();

    courseId.value = "";
    formTitle.textContent = "Add New Course";
    saveButton.textContent = "Add Course";
    cancelButton.hidden = true;
}

cancelButton.addEventListener("click", function () {
    resetForm();
    message.textContent = "";
});


// ===============================
// 6. START
// ===============================

loadCourses();
