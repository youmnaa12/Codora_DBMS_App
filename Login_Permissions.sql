


-- SECTION 1: Create SQL Server Login

USE master;
GO

IF NOT EXISTS (
    SELECT 1
    FROM sys.server_principals
    WHERE name = 'codora_app'
)
BEGIN
    CREATE LOGIN codora_app
    WITH PASSWORD = 'CodoraApp@2026New';
END;
GO


-- SECTION 2: Create Database User

USE Codora_Simple_DB;
GO

IF NOT EXISTS (
    SELECT 1
    FROM sys.database_principals
    WHERE name = 'codora_app'
)
BEGIN
    CREATE USER codora_app FOR LOGIN codora_app;
END;
GO


-- SECTION 3: Grant Database Permissions

-- Allow reading data
IF NOT EXISTS (
    SELECT 1
    FROM sys.database_role_members drm
    INNER JOIN sys.database_principals r
        ON drm.role_principal_id = r.principal_id
    INNER JOIN sys.database_principals m
        ON drm.member_principal_id = m.principal_id
    WHERE r.name = 'db_datareader'
      AND m.name = 'codora_app'
)
BEGIN
    ALTER ROLE db_datareader ADD MEMBER codora_app;
END;
GO

-- Allow inserting, updating and deleting data
IF NOT EXISTS (
    SELECT 1
    FROM sys.database_role_members drm
    INNER JOIN sys.database_principals r
        ON drm.role_principal_id = r.principal_id
    INNER JOIN sys.database_principals m
        ON drm.member_principal_id = m.principal_id
    WHERE r.name = 'db_datawriter'
      AND m.name = 'codora_app'
)
BEGIN
    ALTER ROLE db_datawriter ADD MEMBER codora_app;
END;
GO


-- SECTION 4: Verify SQL Server Login

USE master;
GO

SELECT
    name,
    type_desc,
    is_disabled
FROM sys.server_principals
WHERE name = 'codora_app';
GO


-- SECTION 5: Verify Database User

USE Codora_Simple_DB;
GO

SELECT
    name,
    type_desc
FROM sys.database_principals
WHERE name = 'codora_app';
GO


-- SECTION 6: Verify Database Roles

SELECT
    member.name AS UserName,
    role.name AS RoleName
FROM sys.database_role_members AS drm
INNER JOIN sys.database_principals AS role
    ON drm.role_principal_id = role.principal_id
INNER JOIN sys.database_principals AS member
    ON drm.member_principal_id = member.principal_id
WHERE member.name = 'codora_app'
ORDER BY role.name;
GO




