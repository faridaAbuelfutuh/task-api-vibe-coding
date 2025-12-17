# Task Management API Documentation

## Overview

A RESTful API for managing tasks with full CRUD operations, filtering capabilities, and data persistence using SQLite database.

## Base URL

```
http://localhost:3000/api
```

## Authentication

This API does not require authentication.

## Data Model

### Task Object

```json
{
  "id": 1,
  "title": "Complete project documentation",
  "description": "Write comprehensive API documentation",
  "status": "pending",
  "priority": "high",
  "createdAt": "2023-12-15T10:30:00.000Z"
}
```

### Fields

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| `id` | Integer | Auto-generated | Unique identifier for the task |
| `title` | String | Yes | Task title (1-255 characters) |
| `description` | String | No | Task description (max 1000 characters) |
| `status` | String | No | Task status: `pending`, `in-progress`, `completed` (default: `pending`) |
| `priority` | String | No | Task priority: `low`, `medium`, `high` (default: `medium`) |
| `createdAt` | Timestamp | Auto-generated | When the task was created |

## Endpoints

### 1. Health Check

**GET** `/health`

Check if the API is running.

#### Response

```json
{
  "success": true,
  "message": "Task Management API is running",
  "timestamp": "2023-12-15T10:30:00.000Z",
  "version": "1.0.0"
}
```

---

### 2. Get All Tasks

**GET** `/tasks`

Retrieve all tasks with optional filtering.

#### Query Parameters

| Parameter | Type | Description |
|-----------|------|-------------|
| `status` | String | Filter by status: `pending`, `in-progress`, `completed` |
| `priority` | String | Filter by priority: `low`, `medium`, `high` |

#### Examples

```bash
# Get all tasks
GET /api/tasks

# Filter by status
GET /api/tasks?status=pending

# Filter by priority
GET /api/tasks?priority=high

# Filter by both status and priority
GET /api/tasks?status=pending&priority=high
```

#### Response

```json
{
  "success": true,
  "data": [
    {
      "id": 1,
      "title": "Complete project documentation",
      "description": "Write comprehensive API documentation",
      "status": "pending",
      "priority": "high",
      "createdAt": "2023-12-15T10:30:00.000Z"
    }
  ],
  "count": 1,
  "filters": {
    "status": "pending",
    "priority": "high"
  }
}
```

---

### 3. Get Task by ID

**GET** `/tasks/:id`

Retrieve a specific task by its ID.

#### Parameters

| Parameter | Type | Description |
|-----------|------|-------------|
| `id` | Integer | The ID of the task to retrieve |

#### Response (200 OK)

```json
{
  "success": true,
  "data": {
    "id": 1,
    "title": "Complete project documentation",
    "description": "Write comprehensive API documentation",
    "status": "pending",
    "priority": "high",
    "createdAt": "2023-12-15T10:30:00.000Z"
  }
}
```

#### Response (404 Not Found)

```json
{
  "error": "Task not found"
}
```

---

### 4. Create Task

**POST** `/tasks`

Create a new task.

#### Request Body

```json
{
  "title": "Complete project documentation",
  "description": "Write comprehensive API documentation",
  "status": "pending",
  "priority": "high"
}
```

#### Required Fields

- `title` (string, 1-255 characters)

#### Optional Fields

- `description` (string, max 1000 characters)
- `status` (string: `pending`, `in-progress`, `completed`, default: `pending`)
- `priority` (string: `low`, `medium`, `high`, default: `medium`)

#### Response (201 Created)

```json
{
  "success": true,
  "data": {
    "id": 1,
    "title": "Complete project documentation",
    "description": "Write comprehensive API documentation",
    "status": "pending",
    "priority": "high",
    "createdAt": "2023-12-15T10:30:00.000Z"
  },
  "message": "Task created successfully"
}
```

#### Validation Errors (400 Bad Request)

```json
{
  "error": "Validation error",
  "details": [
    "Title is required",
    "Status must be one of: pending, in-progress, completed"
  ]
}
```

---

### 5. Update Task

**PUT** `/tasks/:id`

Update an existing task.

#### Parameters

| Parameter | Type | Description |
|-----------|------|-------------|
| `id` | Integer | The ID of the task to update |

#### Request Body

```json
{
  "title": "Updated task title",
  "description": "Updated description",
  "status": "in-progress",
  "priority": "medium"
}
```

**Note:** At least one field must be provided for update.

#### Response (200 OK)

```json
{
  "success": true,
  "data": {
    "id": 1,
    "title": "Updated task title",
    "description": "Updated description",
    "status": "in-progress",
    "priority": "medium",
    "createdAt": "2023-12-15T10:30:00.000Z"
  },
  "message": "Task updated successfully"
}
```

#### Response (404 Not Found)

```json
{
  "error": "Task not found"
}
```

---

### 6. Delete Task

**DELETE** `/tasks/:id`

Delete a task by its ID.

#### Parameters

| Parameter | Type | Description |
|-----------|------|-------------|
| `id` | Integer | The ID of the task to delete |

#### Response (200 OK)

```json
{
  "success": true,
  "message": "Task deleted successfully"
}
```

#### Response (404 Not Found)

```json
{
  "error": "Task not found"
}
```

---

### 7. Get Task Statistics

**GET** `/tasks/stats`

Get statistics about tasks grouped by status and priority.

#### Response

```json
{
  "success": true,
  "data": [
    {
      "status": "pending",
      "priority": "high",
      "count": 5
    },
    {
      "status": "in-progress",
      "priority": "medium",
      "count": 3
    },
    {
      "status": "completed",
      "priority": "low",
      "count": 2
    }
  ]
}
```

---

## HTTP Status Codes

| Status Code | Description |
|-------------|-------------|
| `200 OK` | Request successful |
| `201 Created` | Resource created successfully |
| `400 Bad Request` | Validation error or invalid input |
| `404 Not Found` | Resource not found |
| `500 Internal Server Error` | Server error |

## Error Response Format

```json
{
  "error": "Error message",
  "details": ["Detailed error messages if applicable"]
}
```

## Usage Examples

### Create a new task

```bash
curl -X POST http://localhost:3000/api/tasks \
  -H "Content-Type: application/json" \
  -d '{
    "title": "Review pull requests",
    "description": "Review and merge pending PRs",
    "priority": "high"
  }'
```

### Get all pending high-priority tasks

```bash
curl "http://localhost:3000/api/tasks?status=pending&priority=high"
```

### Update task status

```bash
curl -X PUT http://localhost:3000/api/tasks/1 \
  -H "Content-Type: application/json" \
  -d '{
    "status": "completed"
  }'
```

### Delete a task

```bash
curl -X DELETE http://localhost:3000/api/tasks/1
```

## Development

### Installation

```bash
npm install
```

### Running the Server

```bash
# Development mode with auto-reload
npm run dev

# Production mode
npm start
```

### Running Tests

```bash
# Run all tests
npm test

# Run tests in watch mode
npm run test:watch
```

## Database

The API uses SQLite for data persistence. The database file (`tasks.db`) will be created automatically when the server starts.

### Database Schema

```sql
CREATE TABLE tasks (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  title TEXT NOT NULL,
  description TEXT,
  status TEXT NOT NULL CHECK(status IN ('pending', 'in-progress', 'completed')) DEFAULT 'pending',
  priority TEXT NOT NULL CHECK(priority IN ('low', 'medium', 'high')) DEFAULT 'medium',
  createdAt DATETIME DEFAULT CURRENT_TIMESTAMP
);
```