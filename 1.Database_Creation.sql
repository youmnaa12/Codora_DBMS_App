
   --- DATABASE CREATION

IF DB_ID('Codora_Simple_DB') IS NULL
BEGIN
    CREATE DATABASE Codora_Simple_DB;
END;
GO

USE Codora_Simple_DB;
GO

--- TABLE CREATION

-- Students Table
IF OBJECT_ID('Students', 'U') IS NULL
BEGIN
    CREATE TABLE Students (
        StudentID INT PRIMARY KEY IDENTITY(1,1),
        FullName NVARCHAR(100) NOT NULL,
        Email NVARCHAR(100) UNIQUE NOT NULL,
        Phone NVARCHAR(20),
        CreatedAt DATETIME DEFAULT GETDATE()
    );
END;
GO

-- Courses Table
IF OBJECT_ID('Courses', 'U') IS NULL
BEGIN
    CREATE TABLE Courses (
        CourseID INT PRIMARY KEY IDENTITY(1,1),
        CourseName NVARCHAR(100) NOT NULL,
        Price DECIMAL(10,2) NOT NULL,
        Description NVARCHAR(255)
    );
END;
GO


-- Enrollments Table
IF OBJECT_ID('Enrollments', 'U') IS NULL
BEGIN
    CREATE TABLE Enrollments (
        EnrollmentID INT PRIMARY KEY IDENTITY(1,1),
        StudentID INT NOT NULL,
        CourseID INT NOT NULL,
        EnrollmentDate DATE DEFAULT GETDATE(),

        FOREIGN KEY (StudentID)
            REFERENCES Students(StudentID),

        FOREIGN KEY (CourseID)
            REFERENCES Courses(CourseID)
    );
END;
GO

-- Payments Table
IF OBJECT_ID('Payments', 'U') IS NULL
BEGIN
    CREATE TABLE Payments (
        PaymentID INT PRIMARY KEY IDENTITY(1,1),
        EnrollmentID INT NOT NULL,
        Amount DECIMAL(10,2) NOT NULL,
        PaymentDate DATE DEFAULT GETDATE(),
        PaymentStatus NVARCHAR(20) DEFAULT 'Pending',

        FOREIGN KEY (EnrollmentID)
            REFERENCES Enrollments(EnrollmentID)
    );
END;
GO

-- Admins Table
IF OBJECT_ID('Admins', 'U') IS NULL
BEGIN
    CREATE TABLE Admins (
        AdminID INT PRIMARY KEY IDENTITY(1,1),
        Username NVARCHAR(50) UNIQUE NOT NULL,
        PasswordHash NVARCHAR(255) NOT NULL,
        FullName NVARCHAR(100) NOT NULL,
        CreatedAt DATETIME DEFAULT GETDATE()
    );
END;
GO

-- Instructors Table
IF OBJECT_ID('Instructors', 'U') IS NULL
BEGIN
    CREATE TABLE Instructors (
        InstructorID INT PRIMARY KEY IDENTITY(1,1),
        FullName NVARCHAR(100) NOT NULL,
        Email NVARCHAR(100) UNIQUE NOT NULL,
        Phone NVARCHAR(20),
        CreatedAt DATETIME DEFAULT GETDATE()
    );
END;
GO

-- Parents Table
IF OBJECT_ID('Parents', 'U') IS NULL
BEGIN
    CREATE TABLE Parents (
        ParentID INT PRIMARY KEY IDENTITY(1,1),
        FullName NVARCHAR(100) NOT NULL,
        Email NVARCHAR(100) UNIQUE NOT NULL,
        Phone NVARCHAR(20),
        CreatedAt DATETIME DEFAULT GETDATE()
    );
END;
GO

   --- SAMPLE DATA INSERTION

-- Insert Students
IF NOT EXISTS (SELECT 1 FROM Students WHERE Email = 'mohamed@gmail.com')
BEGIN
    INSERT INTO Students (FullName, Email, Phone)
    VALUES
    (N'Mohamed Kotb', 'mohamed@gmail.com', '01012345678');
END;

IF NOT EXISTS (SELECT 1 FROM Students WHERE Email = 'yomna@gmail.com')
BEGIN
    INSERT INTO Students (FullName, Email, Phone)
    VALUES
    (N'Yomna Mahmoud', 'yomna@gmail.com', '01112345678');
END;

IF NOT EXISTS (SELECT 1 FROM Students WHERE Email = 'mariam@gmail.com')
BEGIN
    INSERT INTO Students (FullName, Email, Phone)
    VALUES
    (N'Mariam Magdy', 'mariam@gmail.com', '01212345678');
END;
GO


-- Insert Courses
IF NOT EXISTS (SELECT 1 FROM Courses WHERE CourseName = 'Python Basics')
BEGIN
    INSERT INTO Courses (CourseName, Price, Description)
    VALUES
    (N'Python Basics', 1200, N'Introduction to Python');
END;

IF NOT EXISTS (SELECT 1 FROM Courses WHERE CourseName = 'Web Development')
BEGIN
    INSERT INTO Courses (CourseName, Price, Description)
    VALUES
    (N'Web Development', 1500, N'HTML, CSS and JavaScript');
END;

IF NOT EXISTS (SELECT 1 FROM Courses WHERE CourseName = 'Database Systems')
BEGIN
    INSERT INTO Courses (CourseName, Price, Description)
    VALUES
    (N'Database Systems', 1000, N'SQL Server Fundamentals');
END;
GO

-- Insert Enrollments
IF NOT EXISTS (
    SELECT 1 FROM Enrollments
    WHERE StudentID = 1 AND CourseID = 1
)
BEGIN
    INSERT INTO Enrollments (StudentID, CourseID)
    VALUES (1, 1);
END;

IF NOT EXISTS (
    SELECT 1 FROM Enrollments
    WHERE StudentID = 2 AND CourseID = 2
)
BEGIN
    INSERT INTO Enrollments (StudentID, CourseID)
    VALUES (2, 2);
END;

IF NOT EXISTS (
    SELECT 1 FROM Enrollments
    WHERE StudentID = 3 AND CourseID = 3
)
BEGIN
    INSERT INTO Enrollments (StudentID, CourseID)
    VALUES (3, 3);
END;
GO

-- Insert Payments
IF NOT EXISTS (
    SELECT 1 FROM Payments
    WHERE EnrollmentID = 1
)
BEGIN
    INSERT INTO Payments (EnrollmentID, Amount, PaymentStatus)
    VALUES (1, 1200, 'Paid');
END;

IF NOT EXISTS (
    SELECT 1 FROM Payments
    WHERE EnrollmentID = 2
)
BEGIN
    INSERT INTO Payments (EnrollmentID, Amount, PaymentStatus)
    VALUES (2, 750, 'Pending');
END;

IF NOT EXISTS (
    SELECT 1 FROM Payments
    WHERE EnrollmentID = 3
)
BEGIN
    INSERT INTO Payments (EnrollmentID, Amount, PaymentStatus)
    VALUES (3, 1000, 'Paid');
END;
GO

-- Insert Admin
IF NOT EXISTS (SELECT 1 FROM Admins WHERE Username = 'admin')
BEGIN
    INSERT INTO Admins (Username, PasswordHash, FullName)
    VALUES ('admin', '123456', 'System Admin');
END;
GO


-- Insert Instructors
IF NOT EXISTS (SELECT 1 FROM Instructors WHERE Email = 'ahmed.instructor@gmail.com')
BEGIN
    INSERT INTO Instructors (FullName, Email, Phone)
    VALUES ('Ahmed Samir', 'ahmed.instructor@gmail.com', '01011111111');
END;

IF NOT EXISTS (SELECT 1 FROM Instructors WHERE Email = 'mona.instructor@gmail.com')
BEGIN
    INSERT INTO Instructors (FullName, Email, Phone)
    VALUES ('Mona Hassan', 'mona.instructor@gmail.com', '01022222222');
END;
GO

-- Insert Parents
IF NOT EXISTS (SELECT 1 FROM Parents WHERE Email = 'mohamed.parent@gmail.com')
BEGIN
    INSERT INTO Parents (FullName, Email, Phone)
    VALUES ('Mohamed Ali', 'mohamed.parent@gmail.com', '01033333333');
END;

IF NOT EXISTS (SELECT 1 FROM Parents WHERE Email = 'sara.parent@gmail.com')
BEGIN
    INSERT INTO Parents (FullName, Email, Phone)
    VALUES ('Sara Ahmed', 'sara.parent@gmail.com', '01044444444');
END;
GO

   --- JOIN QUERIES
  --- Display Student Enrollment and Payment Details

SELECT
    s.FullName,
    c.CourseName,
    c.Price,
    p.Amount,
    p.PaymentStatus
FROM Students s
INNER JOIN Enrollments e
    ON s.StudentID = e.StudentID
INNER JOIN Courses c
    ON e.CourseID = c.CourseID
INNER JOIN Payments p
    ON e.EnrollmentID = p.EnrollmentID;
GO

   -- TRANSACTION
  -- Register Student and Add Payment

BEGIN TRY

    BEGIN TRANSACTION;

    DECLARE @NewEnrollmentID INT;

    -- Create Student Enrollment
    INSERT INTO Enrollments (StudentID, CourseID)
    VALUES (1, 2);

    SET @NewEnrollmentID = SCOPE_IDENTITY();

    -- Add Payment
    INSERT INTO Payments (EnrollmentID, Amount, PaymentStatus)
    VALUES (@NewEnrollmentID, 1500, 'Paid');

    COMMIT TRANSACTION;

    PRINT 'Transaction Completed Successfully';

END TRY

BEGIN CATCH

    IF @@TRANCOUNT > 0
        ROLLBACK TRANSACTION;

    PRINT 'Transaction Failed';
    PRINT ERROR_MESSAGE();

END CATCH;
GO

   --- SAVE TRANSACTION
   --- Student Enrollment and Payment Example

BEGIN TRY

    BEGIN TRANSACTION;

    DECLARE @StudentID INT = 1;
    DECLARE @CourseID INT = 1;
    DECLARE @EnrollmentID INT;
    DECLARE @Amount DECIMAL(10,2) = 1200.00;

    -- Register Student
    INSERT INTO Enrollments
        (StudentID, CourseID, EnrollmentDate)
    VALUES
        (@StudentID, @CourseID, GETDATE());

    SET @EnrollmentID = SCOPE_IDENTITY();

    PRINT 'Student Enrollment Created Successfully';

    -- Create Savepoint
    SAVE TRANSACTION AfterEnrollment;

    -- Add Payment
    INSERT INTO Payments
        (EnrollmentID, Amount, PaymentDate, PaymentStatus)
    VALUES
        (@EnrollmentID, @Amount, GETDATE(), 'Paid');

    PRINT 'Payment Added Successfully';

    -- Rollback to Savepoint
    ROLLBACK TRANSACTION AfterEnrollment;

    PRINT 'Payment Rolled Back';
    PRINT 'Enrollment Still Exists Inside Transaction';

    -- Rollback Entire Transaction
    ROLLBACK TRANSACTION;

    PRINT 'Test Completed - Database Unchanged';

END TRY

BEGIN CATCH

    IF @@TRANCOUNT > 0
        ROLLBACK TRANSACTION;

    PRINT ERROR_MESSAGE();

END CATCH;
GO

   -- TRANSACTION ISOLATION LEVEL
  -- READ COMMITTED

SET TRANSACTION ISOLATION LEVEL READ COMMITTED;

BEGIN TRANSACTION;

SELECT
    PaymentID,
    EnrollmentID,
    Amount,
    PaymentStatus
FROM Payments;

COMMIT TRANSACTION;
GO



