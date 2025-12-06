# Frontend Documentation

This directory contains the user interface for the Notice Management System, built with **Next.js 14**. It provides a modern, responsive, and feature-rich interface for managing company notices.

## Tech Stack

- **Framework**: [Next.js 14](https://nextjs.org/) (App Router)
- **Language**: [TypeScript](https://www.typescriptlang.org/)
- **Styling**: [Tailwind CSS](https://tailwindcss.com/)
- **UI Components**: [Shadcn UI](https://ui.shadcn.com/) (Radix UI primitives)
- **Icons**: [Lucide React](https://lucide.dev/)
- **Form Management**: [React Hook Form](https://react-hook-form.com/)
- **Validation**: [Zod](https://zod.dev/)
- **HTTP Client**: [Axios](https://axios-http.com/)

## Key Features

### 1. Notice Board Dashboard
The central hub for viewing and managing notices.
- **Tabular View**: Displays notices with key details (Title, Type, Target, Date, Status).
- **Dynamic Filtering**:
  - Filter by **Department** (e.g., HR, Sales, All Departments).
  - Filter by **Employee ID/Name**.
  - Filter by **Status** (Published, Unpublished, Draft).
  - Filter by **Publish Date**.
- **Pagination**: Seamless navigation through large sets of notices.
- **Quick Actions**:
  - Toggle status (Publish/Unpublish) directly from the list.
  - Edit and View details (UI placeholders).
- **Real-time Status Indicators**: Color-coded badges for easy status recognition.

### 2. Create Notice Workflow
A comprehensive form for creating new notices.
- **Dynamic Form Fields**:
  - Selecting "Individual" target dynamically reveals Employee ID, Name, and Position fields.
  - Selecting "All Department" or specific teams hides individual fields.
- **Validation**: Robust form validation using Zod ensures data integrity before submission.
- **File Upload**: Support for attaching documents or images to notices.
- **Draft Mode**: Ability to "Save as Draft" for later review or "Publish" immediately.
- **Feedback**: Success modals confirm actions and provide next steps.

### 3. Responsive Layout
- **Sidebar Navigation**: Collapsible sidebar with access to various modules (Dashboard, Payroll, Attendance, etc.).
- **Header**: Global header for user profile and notifications.
- **Mobile Friendly**: Optimized for various screen sizes.

## Folder Structure

```
frontend/
├── app/
│   ├── layout.tsx              # Root layout with Sidebar and Header
│   ├── page.tsx                # Home page
│   └── notice-board/           # Notice Board Module
│       ├── page.tsx            # Dashboard (List View)
│       └── create/
│           └── page.tsx        # Create Notice Form
├── components/
│   ├── Layout/                 # Layout components (Sidebar, Header)
│   └── UI/                     # Reusable UI elements (Button, Input, Select, Switch)
├── lib/
│   └── utils.ts                # Utility functions (Tailwind class merger)
└── public/                     # Static assets
```

## Key Components

- **Sidebar (`components/Layout/Sidebar.tsx`)**:
  - Handles navigation logic.
  - Active state highlighting.
  - Collapsible sub-menu (Employee Database).

- **Notice Form (`app/notice-board/create/page.tsx`)**:
  - Implements `react-hook-form` with `zod` resolver.
  - Handles file selection and FormData construction.
  - Manages "Draft" vs "Publish" submission logic.

## Getting Started

1.  **Install Dependencies**:
    ```bash
    npm install
    ```

2.  **Run Development Server**:
    ```bash
    npm run dev
    ```
    Open [http://localhost:3000](http://localhost:3000) to view the app.

3.  **Build for Production**:
    ```bash
    npm run build
    npm start
    ```
