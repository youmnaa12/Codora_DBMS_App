
// =====================================
// CODORA ACADEMY - SERVER
// =====================================

const express = require('express');
const sql = require('mssql');
const path = require('path');

const app = express();
const PORT = 3000;

const dbConfig = {
    user: 'codora_app',
    password: process.env.DB_PASSWORD || 'CodoraApp@2026New',
    server: 'localhost',
    database: 'Codora_Simple_DB',
    options: {
        encrypt: false,
        trustServerCertificate: true
    }
};

app.use(express.json());

// =====================================
// OPEN LOGIN PAGE
// =====================================

app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'login.html'));
});

app.use(express.static(path.join(__dirname, 'public')));

// =====================================
// DATABASE CONNECTION
// =====================================

async function connectDatabase() {
    try {
        await sql.connect(dbConfig);
        console.log('Connected to Codora_Simple_DB successfully!');
    } catch (error) {
        console.error('Database connection failed:', error.message);
        process.exit(1);
    }
}

// =====================================
// ADMIN LOGIN
// =====================================

app.post('/api/admin/login', async (req, res) => {
    try {
        const { username, password } = req.body;

        if (!username || !password) {
            return res.status(400).json({
                success: false,
                message: 'Please enter username and password.'
            });
        }

        const result = await new sql.Request()
            .input('Username', sql.NVarChar(50), username.trim())
            .input('Password', sql.NVarChar(255), password)
            .query(`
                SELECT AdminID, Username, FullName
                FROM dbo.Admins
                WHERE Username = @Username
                AND PasswordHash = @Password
            `);

        if (result.recordset.length === 0) {
            return res.status(401).json({
                success: false,
                message: 'Invalid username or password.'
            });
        }

        res.json({
            success: true,
            message: 'Login successful.',
            admin: result.recordset[0]
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
});

// =====================================
// DASHBOARD
// =====================================

app.get('/api/dashboard/stats', async (req, res) => {
    try {
        const result = await new sql.Request().query(`
            SELECT
                (SELECT COUNT(*) FROM dbo.Students) AS totalStudents,
                (SELECT COUNT(*) FROM dbo.Courses) AS totalCourses,
                (SELECT COUNT(*) FROM dbo.Instructors) AS totalInstructors,
                (SELECT COUNT(*) FROM dbo.Parents) AS totalParents,
                (SELECT COUNT(*) FROM dbo.Enrollments) AS totalEnrollments,
                (SELECT COUNT(*) FROM dbo.Payments WHERE PaymentStatus = 'Paid') AS paidPayments,
                (SELECT COALESCE(SUM(Amount), 0)
                 FROM dbo.Payments
                 WHERE PaymentStatus = 'Paid') AS totalRevenue
        `);

        res.json(result.recordset[0]);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// =====================================
// STUDENTS - READ
// =====================================

app.get('/api/students', async (req, res) => {
    try {
        const result = await new sql.Request().query(`
            SELECT StudentID, FullName, Email, Phone, CreatedAt
            FROM dbo.Students
            ORDER BY StudentID DESC
        `);

        res.json(result.recordset);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// =====================================
// STUDENTS - CREATE
// =====================================

app.post('/api/students', async (req, res) => {
    try {
        const { FullName, Email, Phone } = req.body;

        if (!FullName || !Email || !Email.includes('@')) {
            return res.status(400).json({
                message: 'Please enter a valid student name and email.'
            });
        }

        const result = await new sql.Request()
            .input('FullName', sql.NVarChar(100), FullName.trim())
            .input('Email', sql.NVarChar(100), Email.trim())
            .input('Phone', sql.NVarChar(20), Phone || null)
            .query(`
                INSERT INTO dbo.Students (FullName, Email, Phone)
                OUTPUT INSERTED.StudentID
                VALUES (@FullName, @Email, @Phone)
            `);

        res.status(201).json({
            message: 'Student added successfully.',
            StudentID: result.recordset[0].StudentID
        });
    } catch (error) {
        if (error.number === 2627 || error.number === 2601) {
            return res.status(400).json({
                message: 'This email already exists.'
            });
        }
        res.status(500).json({ message: error.message });
    }
});

// =====================================
// STUDENTS - UPDATE
// =====================================

app.put('/api/students/:id', async (req, res) => {
    try {
        const id = Number(req.params.id);
        const { FullName, Email, Phone } = req.body;

        if (!Number.isInteger(id) || id <= 0 || !FullName ||
            !Email || !Email.includes('@')) {
            return res.status(400).json({
                message: 'Invalid student information.'
            });
        }

        const result = await new sql.Request()
            .input('StudentID', sql.Int, id)
            .input('FullName', sql.NVarChar(100), FullName.trim())
            .input('Email', sql.NVarChar(100), Email.trim())
            .input('Phone', sql.NVarChar(20), Phone || null)
            .query(`
                UPDATE dbo.Students
                SET FullName = @FullName,
                    Email = @Email,
                    Phone = @Phone
                WHERE StudentID = @StudentID
            `);

        if (result.rowsAffected[0] === 0) {
            return res.status(404).json({
                message: 'Student not found.'
            });
        }

        res.json({ message: 'Student updated successfully.' });
    } catch (error) {
        if (error.number === 2627 || error.number === 2601) {
            return res.status(400).json({
                message: 'This email already exists.'
            });
        }
        res.status(500).json({ message: error.message });
    }
});

// =====================================
// STUDENTS - DELETE
// =====================================

app.delete('/api/students/:id', async (req, res) => {
    try {
        const id = Number(req.params.id);

        if (!Number.isInteger(id) || id <= 0) {
            return res.status(400).json({
                message: 'Invalid student ID.'
            });
        }

        const result = await new sql.Request()
            .input('StudentID', sql.Int, id)
            .query('DELETE FROM dbo.Students WHERE StudentID = @StudentID');

        if (result.rowsAffected[0] === 0) {
            return res.status(404).json({
                message: 'Student not found.'
            });
        }

        res.json({ message: 'Student deleted successfully.' });
    } catch (error) {
        if (error.number === 547) {
            return res.status(400).json({
                message: 'Cannot delete this student because enrollment records are linked to the student.'
            });
        }
        res.status(500).json({ message: error.message });
    }
});

// =====================================
// COURSES - READ
// =====================================

app.get('/api/courses', async (req, res) => {
    try {
        const result = await new sql.Request().query(`
            SELECT CourseID, CourseName, Price, Description
            FROM dbo.Courses
            ORDER BY CourseID DESC
        `);

        res.json(result.recordset);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// =====================================
// COURSES - CREATE
// =====================================

app.post('/api/courses', async (req, res) => {
    try {
        const { CourseName, Price, Description } = req.body;
        const price = Number(Price);

        if (!CourseName || !Number.isFinite(price) || price < 0) {
            return res.status(400).json({
                message: 'Please enter a course name and a valid price.'
            });
        }

        const result = await new sql.Request()
            .input('CourseName', sql.NVarChar(100), CourseName.trim())
            .input('Price', sql.Decimal(10, 2), price)
            .input('Description', sql.NVarChar(255), Description || null)
            .query(`
                INSERT INTO dbo.Courses (CourseName, Price, Description)
                OUTPUT INSERTED.CourseID
                VALUES (@CourseName, @Price, @Description)
            `);

        res.status(201).json({
            message: 'Course added successfully.',
            CourseID: result.recordset[0].CourseID
        });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// =====================================
// COURSES - UPDATE
// =====================================

app.put('/api/courses/:id', async (req, res) => {
    try {
        const id = Number(req.params.id);
        const { CourseName, Price, Description } = req.body;
        const price = Number(Price);

        if (!Number.isInteger(id) || id <= 0 || !CourseName ||
            !Number.isFinite(price) || price < 0) {
            return res.status(400).json({
                message: 'Invalid course information.'
            });
        }

        const result = await new sql.Request()
            .input('CourseID', sql.Int, id)
            .input('CourseName', sql.NVarChar(100), CourseName.trim())
            .input('Price', sql.Decimal(10, 2), price)
            .input('Description', sql.NVarChar(255), Description || null)
            .query(`
                UPDATE dbo.Courses
                SET CourseName = @CourseName,
                    Price = @Price,
                    Description = @Description
                WHERE CourseID = @CourseID
            `);

        if (result.rowsAffected[0] === 0) {
            return res.status(404).json({
                message: 'Course not found.'
            });
        }

        res.json({ message: 'Course updated successfully.' });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// =====================================
// COURSES - DELETE
// =====================================

app.delete('/api/courses/:id', async (req, res) => {
    try {
        const id = Number(req.params.id);

        if (!Number.isInteger(id) || id <= 0) {
            return res.status(400).json({
                message: 'Invalid course ID.'
            });
        }

        const result = await new sql.Request()
            .input('CourseID', sql.Int, id)
            .query('DELETE FROM dbo.Courses WHERE CourseID = @CourseID');

        if (result.rowsAffected[0] === 0) {
            return res.status(404).json({
                message: 'Course not found.'
            });
        }

        res.json({ message: 'Course deleted successfully.' });
    } catch (error) {
        if (error.number === 547) {
            return res.status(400).json({
                message: 'Cannot delete this course because enrollment records are linked to the student.'
            });
        }
        res.status(500).json({ message: error.message });
    }
});

// =====================================
// ENROLLMENTS - READ
// =====================================

app.get('/api/enrollments', async (req, res) => {
    try {
        const result = await new sql.Request().query(`
            SELECT
                e.EnrollmentID,
                e.StudentID,
                s.FullName,
                e.CourseID,
                c.CourseName,
                c.Price,
                e.EnrollmentDate
            FROM dbo.Enrollments e
            INNER JOIN dbo.Students s ON e.StudentID = s.StudentID
            INNER JOIN dbo.Courses c ON e.CourseID = c.CourseID
            ORDER BY e.EnrollmentID DESC
        `);

        res.json(result.recordset);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// =====================================
// ENROLLMENTS - CREATE
// =====================================

app.post('/api/enrollments', async (req, res) => {
    try {
        const studentId = Number(req.body.StudentID);
        const courseId = Number(req.body.CourseID);

        if (!Number.isInteger(studentId) || studentId <= 0 ||
            !Number.isInteger(courseId) || courseId <= 0) {
            return res.status(400).json({
                message: 'Please select a valid student and course.'
            });
        }

        const result = await new sql.Request()
            .input('StudentID', sql.Int, studentId)
            .input('CourseID', sql.Int, courseId)
            .query(`
                INSERT INTO dbo.Enrollments (StudentID, CourseID)
                OUTPUT INSERTED.EnrollmentID
                VALUES (@StudentID, @CourseID)
            `);

        res.status(201).json({
            message: 'Student enrolled successfully.',
            EnrollmentID: result.recordset[0].EnrollmentID
        });
    } catch (error) {
        if (error.number === 547) {
            return res.status(400).json({
                message: 'The selected student or course does not exist.'
            });
        }
        res.status(500).json({ message: error.message });
    }
});

// =====================================
// ENROLLMENTS - DELETE
// =====================================

app.delete('/api/enrollments/:id', async (req, res) => {
    try {
        const id = Number(req.params.id);

        if (!Number.isInteger(id) || id <= 0) {
            return res.status(400).json({
                message: 'Invalid enrollment ID.'
            });
        }

        const result = await new sql.Request()
            .input('EnrollmentID', sql.Int, id)
            .query('DELETE FROM dbo.Enrollments WHERE EnrollmentID = @EnrollmentID');

        if (result.rowsAffected[0] === 0) {
            return res.status(404).json({
                message: 'Enrollment not found.'
            });
        }

        res.json({ message: 'Enrollment deleted successfully.' });
    } catch (error) {
        if (error.number === 547) {
            return res.status(400).json({
                message: 'Cannot delete this enrollment because a payment is linked to it.'
            });
        }
        res.status(500).json({ message: error.message });
    }
});

// =====================================
// PAYMENTS - READ
// =====================================

app.get('/api/payments', async (req, res) => {
    try {
        const result = await new sql.Request().query(`
            SELECT
                p.PaymentID,
                p.EnrollmentID,
                s.FullName,
                c.CourseName,
                p.Amount,
                p.PaymentDate,
                p.PaymentStatus
            FROM dbo.Payments p
            INNER JOIN dbo.Enrollments e ON p.EnrollmentID = e.EnrollmentID
            INNER JOIN dbo.Students s ON e.StudentID = s.StudentID
            INNER JOIN dbo.Courses c ON e.CourseID = c.CourseID
            ORDER BY p.PaymentID DESC
        `);

        res.json(result.recordset);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// =====================================
// PAYMENTS - CREATE
// =====================================

app.post('/api/payments', async (req, res) => {
    try {
        const enrollmentId = Number(req.body.EnrollmentID);
        const amount = Number(req.body.Amount);
        const status = req.body.PaymentStatus || 'Pending';
        const allowedStatuses = ['Pending', 'Paid', 'Failed', 'Cancelled'];

        if (!Number.isInteger(enrollmentId) || enrollmentId <= 0 ||
            !Number.isFinite(amount) || amount <= 0 ||
            !allowedStatuses.includes(status)) {
            return res.status(400).json({
                message: 'Please enter valid payment information.'
            });
        }

        const result = await new sql.Request()
            .input('EnrollmentID', sql.Int, enrollmentId)
            .input('Amount', sql.Decimal(10, 2), amount)
            .input('PaymentStatus', sql.NVarChar(20), status)
            .query(`
                INSERT INTO dbo.Payments (EnrollmentID, Amount, PaymentStatus)
                OUTPUT INSERTED.PaymentID
                VALUES (@EnrollmentID, @Amount, @PaymentStatus)
            `);

        res.status(201).json({
            message: 'Payment added successfully.',
            PaymentID: result.recordset[0].PaymentID
        });
    } catch (error) {
        if (error.number === 547) {
            return res.status(400).json({
                message: 'The selected enrollment does not exist.'
            });
        }
        res.status(500).json({ message: error.message });
    }
});

// =====================================
// PAYMENTS - UPDATE STATUS
// =====================================

app.put('/api/payments/:id/status', async (req, res) => {
    try {
        const id = Number(req.params.id);
        const status = req.body.PaymentStatus;
        const allowedStatuses = ['Pending', 'Paid', 'Failed', 'Cancelled'];

        if (!Number.isInteger(id) || id <= 0 || !allowedStatuses.includes(status)) {
            return res.status(400).json({
                message: 'Invalid payment ID or payment status.'
            });
        }

        const result = await new sql.Request()
            .input('PaymentID', sql.Int, id)
            .input('PaymentStatus', sql.NVarChar(20), status)
            .query(`
                UPDATE dbo.Payments
                SET PaymentStatus = @PaymentStatus
                WHERE PaymentID = @PaymentID
            `);

        if (result.rowsAffected[0] === 0) {
            return res.status(404).json({
                message: 'Payment not found.'
            });
        }

        res.json({ message: 'Payment status updated successfully.' });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// =====================================
// START SERVER
// =====================================

async function startServer() {
    await connectDatabase();

    app.listen(PORT, () => {
        console.log(`Server running at http://localhost:${PORT}`);
    });
}

startServer();
