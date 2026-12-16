
const coursesContainer = document.getElementById('courses-container');
const courseCount = document.getElementById('course-count');

// Load courses from SQL Server through the backend
async function loadCourses() {
    try {
        const response = await fetch('/api/courses');

        if (!response.ok) {
            throw new Error('Failed to load courses');
        }

        const courses = await response.json();

        courseCount.textContent = `${courses.length} Courses`;

        if (courses.length === 0) {
            coursesContainer.innerHTML =
                '<p class="loading">No courses available.</p>';
            return;
        }

        coursesContainer.innerHTML = courses.map(course => `
            <div class="course-card">
                <div class="course-icon">📚</div>

                <h3>${escapeHTML(course.CourseName)}</h3>

                <p>${escapeHTML(
                    course.Description || 'No description available'
                )}</p>

                <div class="course-bottom">
                    <span class="course-price">
                        ${Number(course.Price).toLocaleString('en-US')} EGP
                    </span>
                </div>
            </div>
        `).join('');

    } catch (error) {
        console.error(error);

        coursesContainer.innerHTML =
            '<p class="error">Unable to load courses. Please try again.</p>';

        courseCount.textContent = 'Error';
    }
}

// Protect displayed text from HTML injection
function escapeHTML(value) {
    return String(value ?? '')
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#039;');
}

// Run when page loads
loadCourses();
