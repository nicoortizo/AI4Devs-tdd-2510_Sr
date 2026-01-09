# Project Documentation

## 1. Project Overview

**LTI - Talent Tracking System** is a comprehensive full-stack application designed to streamline the candidate management process for recruitment teams.

### Purpose
The primary purpose of this project is to provide a centralized platform for managing job applicants. It replaces disjointed spreadsheets or manual tracking methods with a unified system that ensures data consistency and accessibility.

### Main Features
- **Candidate Management**: Create, read, update, and delete candidate profiles.
- **Detailed Tracking**: Store comprehensive information including contact details, education history, and work experience.
- **Resume Handling**: Upload and associate PDF resumes with candidate profiles.
- **Search & Filtering**: Efficiently find candidates based on specific criteria (enabled by the structured database).

### Problem Solved
Recruitment processes often suffer from fragmented data handling. This system solves that by offering a single source of truth for candidate data, improving collaboration among recruiters and ensuring no valid candidate is lost in the process.

---

## 2. Tech Stack

The project utilizes a modern, robust, and type-safe stack.

### Frontend
- **React (v18)**: Chosen for its component-based architecture, allowing for a dynamic and responsive user interface.
- **TypeScript**: Ensures type safety, reducing runtime errors and improving developer experience with autocompletion.
- **Bootstrap 5 & React-Bootstrap**: Used for rapid UI development, ensuring the application is responsive and visually consistent without writing extensive custom CSS.

### Backend
- **Node.js & Express**: Provides a lightweight yet powerful server environment. Express is the industry standard for Node.js REST APIs.
- **TypeScript**: Consistent language usage across the full stack, allowing shared types and better maintainability.
- **Prisma ORM**: Selected for its intuitive data modeling, type-safe database queries, and automated migration management.
- **Swagger (swagger-ui-express)**: Integrated for API documentation, making it easier for frontend developers and stakeholders to understand available endpoints.
- **Multer**: Middleware used for handling `multipart/form-data`, specifically for resume file uploads.

### Database
- **PostgreSQL**: A powerful, open-source object-relational database system chosen for its reliability, data integrity, and support for complex queries.

### DevOps & Infrastructure
- **Docker & Docker Compose**: Used to containerize the PostgreSQL database, ensuring that every developer runs the exact same database version and configuration, eliminating "it works on my machine" issues.

---

## 3. System Design

The system follows a standard **Client-Server Architecture**.

### Architecture Overview

1.  **Frontend (Client)**:
    -   Running on the user's browser at `http://localhost:3000`.
    -   Communicates with the Backend API via HTTP (Axios/Fetch).
    -   Handles user inputs, form validations (React Hook Form or similar), and displays data.

2.  **Backend (API Server)**:
    -   Running at `http://localhost:3010`.
    -   Exposes RESTful endpoints (e.g., `POST /candidates`, `GET /candidates`).
    -   **Layered Structure**:
        -   **Presentation Layer (`src/presentation`)**: Controllers that handle HTTP requests and responses.
        -   **Domain Layer (`src/domain`)**: Business rules and entity definitions.
        -   **Application Layer (`src/application`)**: Use cases and orchestration logic.
        -   **Infrastructure Layer (`src/infrastructure`)**: Database implementation and external services.

3.  **Database (Persistence)**:
    -   PostgreSQL instance running in a Docker container (Port 5432).
    -   Stores relational data defined in the Prisma schema.

### Data Flow Diagram (Conceptual)
```mermaid
graph LR
    User[User / Recruiter] -->|Interacts| Frontend[React Frontend]
    Frontend -->|HTTP Requests (JSON)| Backend[Express Backend]
    Backend -->|Prisma Client| Database[(PostgreSQL DB)]
    Backend -->|File System| Uploads[Resume Files]
```

### Key Design Decisions
-   **Separation of Concerns**: The backend is strictly layered. This means changes in the database (Infrastructure) don't affect the Controllers (Presentation), making the code easier to test and maintain.
-   **Type Safety**: Using TypeScript on both ends plus Prisma ensures that if a database model changes, the backend code will fail at compile time, prompting immediate fixes.
-   **Containerized Database**: Using Docker for the database simplifies setup. Developers don't need to install PostgreSQL locally; they just run `docker-compose up`.
