# Backend Documentation

This directory contains the server-side logic for the Notice Management System, built with **Express.js** and **MongoDB**. It provides a robust API for managing notices, including file uploads, filtering, and status management.

## Tech Stack

- **Runtime**: [Node.js](https://nodejs.org/)
- **Framework**: [Express.js](https://expressjs.com/)
- **Database**: [MongoDB](https://www.mongodb.com/) with [Mongoose](https://mongoosejs.com/)
- **Authentication**: [JSON Web Tokens (JWT)](https://jwt.io/)
- **File Uploads**: [Multer](https://github.com/expressjs/multer)
- **Environment Management**: [Dotenv](https://github.com/motdotla/dotenv)

## Key Features

- **RESTful API**: Structured endpoints for notice management.
- **Database Integration**: MongoDB schema design for efficient data storage.
- **File Handling**: Support for uploading attachments (images, PDFs) using Multer.
- **Advanced Filtering**: Filter notices by status, department, employee, and date.
- **Pagination**: Efficient data retrieval with page and limit parameters.
- **Status Management**: Toggle notice status between Published, Unpublished, and Draft.

## Folder Structure

```
backend/
├── config/             # Database connection logic
├── controllers/        # Business logic for API endpoints
├── middleware/         # Custom middleware (Uploads, Error handling)
├── models/             # Mongoose schemas (Notice model)
├── routes/             # API route definitions
├── uploads/            # Storage for uploaded files
└── server.js           # Application entry point
```

## API Documentation

Base URL: `http://localhost:5000/api`

### Notices

#### 1. Get All Notices
Retrieves a list of notices with optional filtering and pagination.

- **Endpoint**: `GET /notices`
- **Query Parameters**:
  - `page`: Page number (default: 1)
  - `limit`: Items per page (default: 10)
  - `status`: Filter by status (`Published`, `Unpublished`, `Draft`)
  - `department`: Filter by target department (e.g., `HR`, `Sales Team`)
  - `employee`: Filter by Employee ID or Name
  - `publishDate`: Filter by specific date (YYYY-MM-DD)

#### 2. Get Single Notice
Retrieves details of a specific notice.

- **Endpoint**: `GET /notices/:id`
- **Parameters**: `id` (Notice ID)

#### 3. Create Notice
Creates a new notice. Supports file uploads.

- **Endpoint**: `POST /notices`
- **Content-Type**: `multipart/form-data`
- **Body Parameters**:
  - `title`: String (Required)
  - `noticeType`: String (Required)
  - `publishDate`: Date (Required)
  - `target`: JSON Array of Strings (e.g., `["HR", "Sales"]`) (Required)
  - `body`: String (Optional)
  - `status`: String (`Published` or `Draft`)
  - `employeeId`: String (Optional, for Individual target)
  - `employeeName`: String (Optional, for Individual target)
  - `position`: String (Optional, for Individual target)
  - `attachments`: File (Optional)

#### 4. Update Notice Status
Updates the status of a notice (e.g., Publish/Unpublish).

- **Endpoint**: `PATCH /notices/:id/status`
- **Body Parameters**:
  - `status`: String (`Published`, `Unpublished`)

## Data Models

### Notice Schema

| Field | Type | Description |
| :--- | :--- | :--- |
| `title` | String | Title of the notice |
| `noticeType` | String | Category (e.g., Warning, Appreciation) |
| `target` | [String] | Target audience (Departments or Individual) |
| `publishDate` | Date | Date to publish the notice |
| `status` | String | `Published`, `Unpublished`, `Draft` |
| `attachments` | [String] | Array of file paths |
| `body` | String | Detailed content of the notice |
| `employeeId` | String | ID of the employee (if Individual) |
| `employeeName` | String | Name of the employee (if Individual) |
| `position` | String | Position of the employee (if Individual) |
| `createdAt` | Date | Timestamp of creation |

## Getting Started

1.  **Install Dependencies**:
    ```bash
    npm install
    ```

2.  **Environment Setup**:
    Create a `.env` file:
    ```env
    MONGO_URI=mongodb://localhost:27017/nebs-notice-board
    PORT=5000
    ```

3.  **Run Server**:
    ```bash
    npm start
    ```
