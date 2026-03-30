CREATE TABLE jobs (
    id longtext PRIMARY KEY,
    title longtext NOT NULL,
    company longtext NOT NULL,
    location longtext NOT NULL,
    salary  longtext NOT NULL,
    job_type longtext NOT NULL,
    description longtext NOT NULL,
    posted_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    applicants INT DEFAULT 0
);

CREATE TABLE courses (
    id VARCHAR(10) PRIMARY KEY,
    title VARCHAR(255),
    description TEXT,
    category ENUM('standard', 'premium'),
    price VARCHAR(20),
    duration VARCHAR(50),
    instructor VARCHAR(100),
    rating FLOAT,
    thumbnail TEXT,
    company_id VARCHAR(20), 
    enrolled_users JSON,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP;
);