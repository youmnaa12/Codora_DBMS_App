
async function loadDashboardStats() {
    try {
        const response = await fetch("/api/dashboard/stats");

        if (!response.ok) {
            throw new Error("Failed to load dashboard statistics");
        }

        const data = await response.json();

        document.getElementById("course-count").textContent =
            data.totalCourses;

        document.getElementById("student-count").textContent =
            data.totalStudents;

        document.getElementById("instructor-count").textContent =
            data.totalInstructors;

        document.getElementById("parent-count").textContent =
            data.totalParents;

    } catch (error) {
        console.error("Dashboard error:", error);

        document.getElementById("course-count").textContent = "Error";
        document.getElementById("student-count").textContent = "Error";
        document.getElementById("instructor-count").textContent = "Error";
        document.getElementById("parent-count").textContent = "Error";
    }
}

loadDashboardStats();
