# Task & Project Management System

A full-stack Task and Project Management System built using React, Node.js (Express), and MongoDB. The application supports role-based access control, task assignment, project tracking, and status management.

---

## Tech Stack

### Frontend

* React
* React Router
* Axios
* Tailwind CSS

### Backend

* Node.js
* Express.js
* MongoDB
* Mongoose
* JWT Authentication

---

## Authentication & Authorization

* JWT-based authentication
* Role-based access control

### User Roles

* Admin
* Project Owner
* Task Creator
* Task Assignee

---

## System Architecture

```
User → React Frontend → Express API → MongoDB Database
```

* React handles user interface and user interactions
* Express handles API routing and business logic
* MongoDB stores persistent data
* Mongoose manages schema validation and database operations

---

## Features

* User authentication (Login / Register)
* Project creation and management
* Task creation and assignment
* Role-based permissions
* Task status tracking
* Due dates
* Filtering by status, project, and assigned user
* Secure REST API with JWT

---

## Permission Logic

| Role          | Permissions          |
| ------------- | -------------------- |
| Task Creator  | Full edit and delete |
| Task Assignee | Update status only   |
| Admin         | Delete only          |
| Project Owner | Delete only          |
| Others        | Read-only            |

---

## CRUD Operations Overview

### Create

* React forms send POST requests to the Express API
* Express validates request data and user permissions
* Mongoose creates new documents in MongoDB collections

### Read

* React fetches data using GET requests
* Express queries MongoDB using Mongoose
* Data is populated with related user and project references

### Update

* React sends PUT requests with updated fields
* Backend enforces role-based permissions
* Mongoose updates allowed fields only

### Delete

* React sends DELETE requests after confirmation
* Express checks authorization
* Mongoose permanently removes documents from MongoDB

---

## API Documentation

### Authentication

#### Login

```
POST /api/auth/login
```

Request Body

```json
{
  "email": "user@example.com",
  "password": "password123"
}
```

Auth Required: No

---

### Projects

#### Create Project

```
POST /api/projects
```

Request Body

```json
{
  "title": "Project Alpha"
}
```

Auth Required: Yes

---

### Tasks

#### Create Task

```
POST /api/tasks
```

Request Body

```json
{
  "title": "Design UI",
  "project": "projectId",
  "assignedTo": "userId",
  "dueDate": "2026-01-20"
}
```

Auth Required: Yes

---

#### Get Task Details

```
GET /api/tasks/:id
```

Auth Required: Yes

---

#### Update Task

```
PUT /api/tasks/:id
```

Request Body

```json
{
  "status": "In Progress"
}
```

Auth Required: Yes

---

#### Delete Task

```
DELETE /api/tasks/:id
```

Auth Required: Yes

---

## Database Design

### MongoDB Collections

* Users
* Projects
* Tasks

### Relationships

* Task references Project using ObjectId
* Task references Assigned User using ObjectId
* Project references Creator User using ObjectId

Mongoose is used to enforce schema validation and manage relationships.

---

## UI Screens

The following UI screens are included:

* Login
* Dashboard
* Project creation
* Task assignment
* Filters

Screenshots can be added in a `screenshots` directory and referenced here.

---

## Installation and Setup

### Backend

```bash
cd backend
npm install
npm run dev
```

### Frontend

```bash
cd frontend
npm install
npm start
```

---

## Environment Variables

Create a `.env` file in the backend directory:

```
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_jwt_secret
```

---

## Future Improvements

* Optimistic UI updates
* Reusable custom hooks
* Activity logs
* Notifications
* Pagination and search

---

## Author

Developed by Zainab Naeem
Full Stack Developer


