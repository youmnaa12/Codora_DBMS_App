
--- Select Database

USE Codora_Simple_DB;
GO


--- Inspect All Tables


SELECT
    TABLE_NAME
FROM INFORMATION_SCHEMA.TABLES
WHERE TABLE_TYPE = 'BASE TABLE'
ORDER BY TABLE_NAME;



 --- Inspect Table Columns


SELECT
    TABLE_NAME,
    COLUMN_NAME,
    DATA_TYPE,
    IS_NULLABLE
FROM INFORMATION_SCHEMA.COLUMNS
WHERE TABLE_NAME IN (
    'Students',
    'Courses',
    'Enrollments',
    'Payments',
    'Admins',
    'Instructors',
    'Parents'
)
ORDER BY TABLE_NAME, ORDINAL_POSITION;



--- Inspect Primary Keys


SELECT
    TABLE_NAME,
    COLUMN_NAME,
    CONSTRAINT_NAME
FROM INFORMATION_SCHEMA.KEY_COLUMN_USAGE
WHERE TABLE_NAME IN (
    'Students',
    'Courses',
    'Enrollments',
    'Payments',
    'Admins',
    'Instructors',
    'Parents'
)
AND CONSTRAINT_NAME IN (
    SELECT CONSTRAINT_NAME
    FROM INFORMATION_SCHEMA.TABLE_CONSTRAINTS
    WHERE CONSTRAINT_TYPE = 'PRIMARY KEY'
)
ORDER BY TABLE_NAME;


   ---Inspect Identity Columns


SELECT
    TABLE_NAME,
    COLUMN_NAME,
    DATA_TYPE,
    COLUMNPROPERTY(
        OBJECT_ID(TABLE_SCHEMA + '.' + TABLE_NAME),
        COLUMN_NAME,
        'IsIdentity'
    ) AS IsIdentity
FROM INFORMATION_SCHEMA.COLUMNS
WHERE TABLE_NAME IN (
    'Students',
    'Courses',
    'Enrollments',
    'Payments',
    'Admins',
    'Instructors',
    'Parents'
)
ORDER BY TABLE_NAME, ORDINAL_POSITION;



   ---Inspect Existing Records


SELECT * FROM Students;
SELECT * FROM Courses;
SELECT * FROM Enrollments;
SELECT * FROM Payments;
SELECT * FROM Admins;
SELECT * FROM Instructors;
SELECT * FROM Parents;
GO



--- Count Records in Each Table


SELECT 'Students' AS TableName, COUNT(*) AS TotalRecords FROM Students
UNION ALL
SELECT 'Courses', COUNT(*) FROM Courses
UNION ALL
SELECT 'Enrollments', COUNT(*) FROM Enrollments
UNION ALL
SELECT 'Payments', COUNT(*) FROM Payments
UNION ALL
SELECT 'Admins', COUNT(*) FROM Admins
UNION ALL
SELECT 'Instructors', COUNT(*) FROM Instructors
UNION ALL
SELECT 'Parents', COUNT(*) FROM Parents;



-- Inspect Payment Methods and Statuses


SELECT DISTINCT
    PaymentStatus
FROM Payments;


   --- Inspect Foreign Key Relationships

SELECT
    fk.name AS ForeignKeyName,
    tp.name AS TableName,
    cp.name AS ColumnName,
    tr.name AS ReferencedTable,
    cr.name AS ReferencedColumn
FROM sys.foreign_keys AS fk
INNER JOIN sys.foreign_key_columns AS fkc
    ON fk.object_id = fkc.constraint_object_id
INNER JOIN sys.tables AS tp
    ON fkc.parent_object_id = tp.object_id
INNER JOIN sys.columns AS cp
    ON fkc.parent_object_id = cp.object_id
    AND fkc.parent_column_id = cp.column_id
INNER JOIN sys.tables AS tr
    ON fkc.referenced_object_id = tr.object_id
INNER JOIN sys.columns AS cr
    ON fkc.referenced_object_id = cr.object_id
    AND fkc.referenced_column_id = cr.column_id
ORDER BY tp.name;


 --- STORED PROCEDURE
   --- Retrieve All Students


CREATE OR ALTER PROCEDURE GetAllStudents
AS
BEGIN
    SELECT *
    FROM Students;
END;
GO

-- Execute Stored Procedure
EXEC GetAllStudents;
GO

 --- T-SQL CONTROL STRUCTURES


-- IF EXISTS: Check Student Enrollments

IF EXISTS (SELECT 1 FROM Enrollments)
BEGIN
    PRINT 'Codora Academy has student enrollments';
END
ELSE
BEGIN
    PRINT 'No student enrollments found';
END;
GO


-- WHILE: Count Student Enrollments

DECLARE @Counter INT = 1;
DECLARE @TotalEnrollments INT;

SELECT @TotalEnrollments = COUNT(*)
FROM Enrollments;

WHILE @Counter <= @TotalEnrollments
BEGIN
    PRINT 'Enrollment Number: '
        + CAST(@Counter AS VARCHAR(10));

    SET @Counter = @Counter + 1;
END;
GO


-- CASE WHEN: Classify Payment Status

SELECT
    PaymentID,
    Amount,
    PaymentStatus,

    CASE
        WHEN PaymentStatus = 'Paid'
            THEN 'Completed Payment'

        WHEN PaymentStatus = 'Pending'
            THEN 'Waiting for Payment'

        WHEN PaymentStatus = 'Failed'
            THEN 'Payment Failed'

        ELSE 'Other Status'
    END AS PaymentDescription

FROM Payments;
GO
