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