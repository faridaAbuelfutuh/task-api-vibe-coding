# Task Management API

A RESTful API for managing tasks with full CRUD operations, filtering capabilities, and data persistence using SQLite database.

## Features

- ✅ Full CRUD operations (Create, Read, Update, Delete)
- ✅ Task filtering by status and priority
- ✅ Input validation and error handling
- ✅ SQLite database for data persistence
- ✅ RESTful API design with proper HTTP methods
- ✅ Comprehensive API documentation
- ✅ Complete test coverage (15+ test cases)
- ✅ Health check endpoint
- ✅ Task statistics endpoint

## Quick Start

### Prerequisites

- Node.js (version 14 or higher)
- npm (comes with Node.js)

### Installation

1. Clone or download this repository
2. Navigate to the project directory
3. Install dependencies:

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

The server will start on `http://localhost:3000`

### Running Tests

```bash
# Run all tests
npm test

# Run tests in watch mode
npm run test:watch
```

## API Endpoints

### Health Check
- `GET /api/health` - Check API status

### Tasks
- `GET /api/tasks` - Get all tasks (with optional filtering)
- `GET /api/tasks/:id` - Get specific task by ID
- `POST /api/tasks` - Create new task
- `PUT /api/tasks/:id` - Update existing task
- `DELETE /api/tasks/:id` - Delete task
- `GET /api/tasks/stats` - Get task statistics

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

### Get all tasks

```bash
curl http://localhost:3000/api/tasks
```

### Filter tasks

```bash
# Get all pending high-priority tasks
curl "http://localhost:3000/api/tasks?status=pending&priority=high"

# Get all completed tasks
curl "http://localhost:3000/api/tasks?status=completed"
```

### Update a task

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

### Get task statistics

```bash
curl http://localhost:3000/api/tasks/stats
```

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

### Field Validation

- **title**: Required, 1-255 characters
- **description**: Optional, max 1000 characters
- **status**: Optional, must be `pending`, `in-progress`, or `completed` (default: `pending`)
- **priority**: Optional, must be `low`, `medium`, or `high` (default: `medium`)

## Project Structure

```
task-management-api/
├── server.js              # Main Express server
├── database.js            # Database connection and initialization
├── taskService.js         # Business logic for task operations
├── validators.js          # Input validation using Joi
├── package.json           # Dependencies and scripts
├── API_DOCUMENTATION.md   # Comprehensive API documentation
├── README.md              # This file
├── tests/                 # Test files
│   ├── api.test.js       # API endpoint tests
│   └── database.test.js  # Database operation tests
└── tasks.db               # SQLite database file (auto-created)
```

## Testing

The API includes comprehensive test coverage with over 15 test cases covering:

### API Tests (`tests/api.test.js`)
- Health check endpoint
- Task creation with validation
- Task retrieval and filtering
- Task updates and deletion
- Error handling and edge cases
- Invalid endpoint handling

### Database Tests (`tests/database.test.js`)
- Database operations
- Concurrent operations
- Filtering and statistics
- Database constraints
- Connection handling

### Test Coverage Areas
- ✅ Happy path scenarios
- ✅ Input validation
- ✅ Error handling
- ✅ Edge cases
- ✅ Database constraints
- ✅ Concurrent operations
- ✅ Filtering functionality
- ✅ Statistics calculation

## API Response Format

### Success Response
```json
{
  "success": true,
  "data": { /* response data */ },
  "message": "Optional success message"
}
```

### Error Response
```json
{
  "error": "Error message",
  "details": ["Detailed error messages if applicable"]
}
```

### HTTP Status Codes
- `200 OK` - Request successful
- `201 Created` - Resource created successfully
- `400 Bad Request` - Validation error or invalid input
- `404 Not Found` - Resource not found
- `500 Internal Server Error` - Server error

## Database

The API uses SQLite for data persistence. The database file (`tasks.db`) is automatically created when the server starts.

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

## Development

### Scripts

- `npm start` - Start server in production mode
- `npm run dev` - Start server with auto-reload (development)
- `npm test` - Run all tests
- `npm run test:watch` - Run tests in watch mode

### Dependencies

- **express** - Web framework
- **sqlite3** - SQLite database driver
- **joi** - Input validation
- **cors** - Cross-origin resource sharing
- **jest** - Testing framework
- **supertest** - HTTP assertions for testing

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests for new functionality
5. Ensure all tests pass
6. Submit a pull request

## License

This project is licensed under the MIT License.

## Support

For any questions or issues, please refer to the [API Documentation](./API_DOCUMENTATION.md) or create an issue.