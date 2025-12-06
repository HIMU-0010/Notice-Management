# Notice Management System

This project is a full-stack web application for managing notices, built with a modern tech stack ensuring performance and scalability. It consists of a **Next.js** frontend and an **Express.js** backend.

## Project Structure

The repository is organized into two main directories:

- **frontend/**: Contains the Next.js application (User Interface).
- **backend/**: Contains the Express.js server (API & Database logic).

## Tech Stack Overview

### Frontend
- **Framework**: Next.js 14 (App Router)
- **Language**: TypeScript
- **Styling**: Tailwind CSS
- **UI Components**: Shadcn UI (Radix UI)
- **State/Form Management**: React Hook Form, Zod

### Backend
- **Runtime**: Node.js
- **Framework**: Express.js
- **Database**: MongoDB (Mongoose)
- **Authentication**: JWT (JSON Web Tokens)
- **File Handling**: Multer

## Getting Started

To run the entire project locally, you need to set up and run both the frontend and backend servers concurrently.

### Prerequisites
- Node.js (v18 or higher recommended)
- MongoDB (Local instance or Atlas URI)

### Quick Start

1.  **Clone the repository**
    ```bash
    git clone <repository-url>
    cd nebs-task
    ```

2.  **Setup Backend**
    Navigate to the backend directory, install dependencies, and start the server.
    ```bash
    cd backend
    npm install
    # Create a .env file based on .env.example
    npm start
    ```

3.  **Setup Frontend**
    Open a new terminal, navigate to the frontend directory, install dependencies, and start the development server.
    ```bash
    cd frontend
    npm install
    # Create a .env.local file based on .env.example
    npm run dev
    ```

For detailed documentation, please refer to the specific README files in each directory:
- [Frontend Documentation](./frontend/README.md)
- [Backend Documentation](./backend/README.md)
