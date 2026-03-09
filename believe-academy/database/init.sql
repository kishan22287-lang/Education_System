-- ================================================
-- BELIEVE ACADEMY - DATABASE INITIALIZATION
-- Docker MySQL Setup Script
-- ================================================

-- Use the database
USE believe_academy;

-- Grant privileges
GRANT ALL PRIVILEGES ON believe_academy.* TO 'believe_user'@'%';
FLUSH PRIVILEGES;

-- Set timezone
SET GLOBAL time_zone = '+00:00';

-- Create additional indexes for performance (if needed)
-- These will be created by Sequelize, but we can add extras here

-- Log successful initialization
SELECT 'Believe Academy Database initialized successfully!' AS Status;
