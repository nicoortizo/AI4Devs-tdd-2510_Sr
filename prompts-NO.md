## IDE: Antigravity
## Model: Gemini 3 Pro

### Prompt: 

Generate comprehensive unit test suites using Jest for both backend and frontend of the LTI - Talent Tracking System project. Follow the structure and tools described below.

### Backend Tests

Create Jest unit tests for the backend domain logic related to the `candidates` feature, located in the `src/domain` layer. These tests should:

- Isolate and test business logic (e.g., candidate creation, validation, updating).
- Mock the Prisma Client according to the official guidance here: https://www.prisma.io/blog/testing-series-1-8eRB5p0Y8o#mock-prisma-client
- Ensure that no actual database calls are made.
- Cover edge cases and failure paths, not just the happy path.
- Use a clear `describe` and `it` structure and follow TypeScript best practices.

### Frontend Tests

Create Jest unit tests (with React Testing Library) for the `AddCandidateForm` component. These tests should:

- Simulate user input into each field (e.g., name, email, education history, work experience).
- Validate form submission logic and display of validation errors.
- Mock the network/API requests (e.g., using `jest.mock` for Axios or Fetch).
- Include both successful submissions and validation failures.
- Keep tests readable and modular.

### Project Context

- Frontend: React 18 + TypeScript + React-Bootstrap + Bootstrap 5
- Backend: Node.js + Express + TypeScript + Prisma
- Database: PostgreSQL
- File uploads handled by Multer (only relevant for backend file handling)
- Prisma is used as ORM, and Prisma Client must be mocked in unit tests

Format all code as TypeScript and include import statements. Place frontend and backend test files in their appropriate test folders, and suggest file names.
