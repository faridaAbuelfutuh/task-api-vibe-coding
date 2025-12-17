Create a RESTful Task Management API with the following features:
Core Features
Implement full CRUD operations for tasks.
Each task should include the following fields:
id
title
description
status (pending | in-progress | completed)
priority (low | medium | high)
createdAt (timestamp)
Functionality
Filter tasks by status and priority.
Support data persistence using either:
File-based storage, or
SQLite database.
API Requirements
Follow RESTful API design principles.
Use proper HTTP methods:
GET, POST, PUT, DELETE
Implement input validation and error handling.
Return appropriate HTTP status codes for all responses.
Documentation & Testing
Provide API documentation describing all endpoints.
Include at least 5 meaningful test cases covering core functionality and edge cases.


--------------------------------------------------
⏺ I'll create a RESTful Task Management API with all the requested features. Let me start by planning this implementation.

⏺ Let me start by setting up the project structure and dependencies. I'll use Node.js with Express and SQLite for the database.
------------------------------------------------
 Now let me create the database connection and initialization module:
 -=--=====
  Do you want to create API_DOCUMENTATION.md?
  -------------------