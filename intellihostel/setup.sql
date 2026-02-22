-- ============================================
-- IntelliHostel – Complete Database Setup
-- phpMyAdmin mein paste karke Go dabao
-- ============================================

CREATE DATABASE IF NOT EXISTS intellihostel CHARACTER SET utf8mb4;
USE intellihostel;

DROP TABLE IF EXISTS complaints;
DROP TABLE IF EXISTS notices;
DROP TABLE IF EXISTS allocations;
DROP TABLE IF EXISTS students;
DROP TABLE IF EXISTS rooms;

CREATE TABLE rooms (
    id        INT AUTO_INCREMENT PRIMARY KEY,
    room_no   VARCHAR(20) UNIQUE NOT NULL,
    block     VARCHAR(10) NOT NULL,
    floor     VARCHAR(5)  NOT NULL,
    room_type ENUM('single','double','triple') NOT NULL,
    capacity  INT NOT NULL DEFAULT 1,
    rent      DECIMAL(8,2),
    is_active TINYINT(1) DEFAULT 1
);

CREATE TABLE students (
    id          INT AUTO_INCREMENT PRIMARY KEY,
    student_id  VARCHAR(30) UNIQUE NOT NULL,
    name        VARCHAR(100) NOT NULL,
    email       VARCHAR(150) UNIQUE NOT NULL,
    phone       VARCHAR(20),
    department  VARCHAR(100),
    semester    VARCHAR(10),
    password    VARCHAR(255) NOT NULL,
    emerg_name  VARCHAR(100),
    emerg_phone VARCHAR(20),
    special_req TEXT,
    created_at  TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE allocations (
    id           INT AUTO_INCREMENT PRIMARY KEY,
    student_id   VARCHAR(30) NOT NULL,
    room_no      VARCHAR(20) NOT NULL,
    allocated_on TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    status       ENUM('active','vacated','transferred') DEFAULT 'active',
    FOREIGN KEY (student_id) REFERENCES students(student_id) ON DELETE CASCADE,
    FOREIGN KEY (room_no)    REFERENCES rooms(room_no) ON DELETE CASCADE
);

CREATE TABLE notices (
    id         INT AUTO_INCREMENT PRIMARY KEY,
    title      VARCHAR(200) NOT NULL,
    content    TEXT NOT NULL,
    is_urgent  TINYINT(1) DEFAULT 0,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE complaints (
    id          INT AUTO_INCREMENT PRIMARY KEY,
    student_id  VARCHAR(30) NOT NULL,
    subject     VARCHAR(200),
    description TEXT,
    status      ENUM('pending','in_progress','resolved') DEFAULT 'pending',
    created_at  TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (student_id) REFERENCES students(student_id)
);

INSERT INTO rooms (room_no, block, floor, room_type, capacity, rent) VALUES
('A-101','A','G','single',1,4500),
('A-102','A','G','double',2,3200),
('A-103','A','G','triple',3,2400),
('A-201','A','2','single',1,4500),
('A-202','A','2','double',2,3200),
('A-203','A','2','triple',3,2400),
('B-101','B','G','single',1,4200),
('B-102','B','G','double',2,3000),
('B-103','B','G','triple',3,2200),
('B-201','B','2','double',2,3000),
('B-301','B','3','single',1,4200),
('C-101','C','G','double',2,2800),
('C-201','C','2','triple',3,2100),
('C-301','C','3','double',2,2800),
('D-101','D','G','single',1,3900),
('D-201','D','2','triple',3,2000),
('D-301','D','3','double',2,2700),
('D-401','D','4','triple',3,2000);

INSERT INTO students (student_id, name, email, phone, department, semester, password, emerg_name, emerg_phone, special_req) VALUES
('2024-CS-001','Ali Hassan',   'ali@test.com',   '0301-1234567','Computer Science',       '3rd','ali123',   'Ahmed Hassan', '0300-1111111',''),
('2024-CS-002','Usman Tariq',  'usman@test.com', '0302-2345678','Computer Science',       '3rd','usman123', 'Tariq Mehmood','0300-2222222',''),
('2024-EE-001','Hamza Malik',  'hamza@test.com', '0304-4567890','Electrical Engineering', '2nd','hamza123', 'Malik Riaz',   '0300-4444444',''),
('2024-ME-001','Fahad Qureshi','fahad@test.com', '0306-6789012','Mechanical Engineering', '1st','fahad123', 'Qureshi Sahab','0300-6666666',''),
('2024-BA-001','Omar Farooq',  'omar@test.com',  '0308-8901234','Business Administration','2nd','omar123',  'Farooq Ahmed', '0300-8888888','');

INSERT INTO allocations (student_id, room_no, status) VALUES
('2024-CS-001','A-101','active'),
('2024-CS-002','A-102','active'),
('2024-EE-001','A-103','active'),
('2024-ME-001','B-101','active'),
('2024-BA-001','B-102','active');

INSERT INTO notices (title, content, is_urgent) VALUES
('Mess Timings Updated','Breakfast 7-9 AM, Lunch 12-2 PM, Dinner 7-9 PM effective Feb 25.',1),
('Room Inspection','Monthly inspection Feb 28. Keep rooms clean.',0),
('Hostel Fee Deadline','Fee deadline March 10. Late fee after deadline.',1),
('Gate Timing Change','Gate closing changed from 10 PM to 11 PM.',1);

INSERT INTO complaints (student_id, subject, description, status) VALUES
('2024-CS-001','Water leakage','Leakage in bathroom of A-101.','pending'),
('2024-CS-002','WiFi issue','WiFi not working in A-102 area.','in_progress');
