const request = require('supertest');
const app = require('../server');
const database = require('../database');

describe('Task Management API', () => {
  beforeAll(async () => {
    await database.connect();
    await database.initialize();
  });

  afterAll(async () => {
    await database.close();
  });

  beforeEach(async () => {
    const db = database.getDatabase();
    await new Promise((resolve, reject) => {
      db.run('DELETE FROM tasks', (err) => {
        if (err) reject(err);
        else resolve();
      });
    });
  });

  describe('Health Check', () => {
    test('GET /api/health should return server status', async () => {
      const response = await request(app)
        .get('/api/health')
        .expect(200);

      expect(response.body).toHaveProperty('success', true);
      expect(response.body).toHaveProperty('message', 'Task Management API is running');
      expect(response.body).toHaveProperty('timestamp');
      expect(response.body).toHaveProperty('version', '1.0.0');
    });
  });

  describe('POST /api/tasks - Create Task', () => {
    test('should create a task with valid data', async () => {
      const taskData = {
        title: 'Test Task',
        description: 'This is a test task',
        priority: 'high'
      };

      const response = await request(app)
        .post('/api/tasks')
        .send(taskData)
        .expect(201);

      expect(response.body.success).toBe(true);
      expect(response.body.data.title).toBe(taskData.title);
      expect(response.body.data.description).toBe(taskData.description);
      expect(response.body.data.status).toBe('pending');
      expect(response.body.data.priority).toBe('high');
      expect(response.body.data).toHaveProperty('id');
      expect(response.body.data).toHaveProperty('createdAt');
      expect(response.body.message).toBe('Task created successfully');
    });

    test('should create task with default values when optional fields not provided', async () => {
      const taskData = {
        title: 'Minimal Task'
      };

      const response = await request(app)
        .post('/api/tasks')
        .send(taskData)
        .expect(201);

      expect(response.body.data.title).toBe('Minimal Task');
      expect(response.body.data.status).toBe('pending');
      expect(response.body.data.priority).toBe('medium');
      expect(response.body.data.description).toBeNull();
    });

    test('should return 400 when title is missing', async () => {
      const taskData = {
        description: 'Task without title'
      };

      const response = await request(app)
        .post('/api/tasks')
        .send(taskData)
        .expect(400);

      expect(response.body.error).toBe('Validation error');
      expect(response.body.details).toContain('Title is required');
    });

    test('should return 400 when title is empty', async () => {
      const taskData = {
        title: ''
      };

      const response = await request(app)
        .post('/api/tasks')
        .send(taskData)
        .expect(400);

      expect(response.body.details).toContain('Title is required');
    });

    test('should return 400 when title is too long', async () => {
      const taskData = {
        title: 'a'.repeat(256)
      };

      const response = await request(app)
        .post('/api/tasks')
        .send(taskData)
        .expect(400);

      expect(response.body.details).toContain('Title cannot exceed 255 characters');
    });

    test('should return 400 when status is invalid', async () => {
      const taskData = {
        title: 'Valid Title',
        status: 'invalid-status'
      };

      const response = await request(app)
        .post('/api/tasks')
        .send(taskData)
        .expect(400);

      expect(response.body.details).toContain('Status must be one of: pending, in-progress, completed');
    });

    test('should return 400 when priority is invalid', async () => {
      const taskData = {
        title: 'Valid Title',
        priority: 'invalid-priority'
      };

      const response = await request(app)
        .post('/api/tasks')
        .send(taskData)
        .expect(400);

      expect(response.body.details).toContain('Priority must be one of: low, medium, high');
    });

    test('should return 400 when description is too long', async () => {
      const taskData = {
        title: 'Valid Title',
        description: 'a'.repeat(1001)
      };

      const response = await request(app)
        .post('/api/tasks')
        .send(taskData)
        .expect(400);

      expect(response.body.details).toContain('Description cannot exceed 1000 characters');
    });
  });

  describe('GET /api/tasks - Get All Tasks', () => {
    beforeEach(async () => {
      const db = database.getDatabase();
      const tasks = [
        ['Task 1', 'Description 1', 'pending', 'high'],
        ['Task 2', 'Description 2', 'in-progress', 'medium'],
        ['Task 3', 'Description 3', 'completed', 'low'],
        ['Task 4', 'Description 4', 'pending', 'medium']
      ];

      for (const task of tasks) {
        await new Promise((resolve, reject) => {
          db.run('INSERT INTO tasks (title, description, status, priority) VALUES (?, ?, ?, ?)', task, (err) => {
            if (err) reject(err);
            else resolve();
          });
        });
      }
    });

    test('should return all tasks', async () => {
      const response = await request(app)
        .get('/api/tasks')
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data).toHaveLength(4);
      expect(response.body.count).toBe(4);
    });

    test('should filter tasks by status', async () => {
      const response = await request(app)
        .get('/api/tasks?status=pending')
        .expect(200);

      expect(response.body.data).toHaveLength(2);
      response.body.data.forEach(task => {
        expect(task.status).toBe('pending');
      });
      expect(response.body.filters.status).toBe('pending');
    });

    test('should filter tasks by priority', async () => {
      const response = await request(app)
        .get('/api/tasks?priority=medium')
        .expect(200);

      expect(response.body.data).toHaveLength(2);
      response.body.data.forEach(task => {
        expect(task.priority).toBe('medium');
      });
      expect(response.body.filters.priority).toBe('medium');
    });

    test('should filter tasks by both status and priority', async () => {
      const response = await request(app)
        .get('/api/tasks?status=pending&priority=medium')
        .expect(200);

      expect(response.body.data).toHaveLength(1);
      expect(response.body.data[0].status).toBe('pending');
      expect(response.body.data[0].priority).toBe('medium');
    });

    test('should return empty array when no tasks match filter', async () => {
      const response = await request(app)
        .get('/api/tasks?status=in-progress&priority=high')
        .expect(200);

      expect(response.body.data).toHaveLength(0);
      expect(response.body.count).toBe(0);
    });

    test('should return 400 for invalid status filter', async () => {
      const response = await request(app)
        .get('/api/tasks?status=invalid')
        .expect(400);

      expect(response.body.error).toBe('Validation error');
    });

    test('should return 400 for invalid priority filter', async () => {
      const response = await request(app)
        .get('/api/tasks?priority=invalid')
        .expect(400);

      expect(response.body.error).toBe('Validation error');
    });
  });

  describe('GET /api/tasks/:id - Get Task by ID', () => {
    let taskId;

    beforeEach(async () => {
      const db = database.getDatabase();
      await new Promise((resolve, reject) => {
        db.run('INSERT INTO tasks (title, description, status, priority) VALUES (?, ?, ?, ?)',
          ['Test Task', 'Test Description', 'pending', 'high'], function(err) {
          if (err) reject(err);
          else {
            taskId = this.lastID;
            resolve();
          }
        });
      });
    });

    test('should return task when valid ID provided', async () => {
      const response = await request(app)
        .get(`/api/tasks/${taskId}`)
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data.id).toBe(taskId);
      expect(response.body.data.title).toBe('Test Task');
    });

    test('should return 404 when task not found', async () => {
      const response = await request(app)
        .get('/api/tasks/99999')
        .expect(404);

      expect(response.body.error).toBe('Task not found');
    });

    test('should return 400 for invalid ID format', async () => {
      const response = await request(app)
        .get('/api/tasks/invalid-id')
        .expect(400);

      expect(response.body.error).toBe('Invalid task ID');
    });
  });

  describe('PUT /api/tasks/:id - Update Task', () => {
    let taskId;

    beforeEach(async () => {
      const db = database.getDatabase();
      await new Promise((resolve, reject) => {
        db.run('INSERT INTO tasks (title, description, status, priority) VALUES (?, ?, ?, ?)',
          ['Original Task', 'Original Description', 'pending', 'medium'], function(err) {
          if (err) reject(err);
          else {
            taskId = this.lastID;
            resolve();
          }
        });
      });
    });

    test('should update task with valid data', async () => {
      const updateData = {
        title: 'Updated Task',
        status: 'completed',
        priority: 'high'
      };

      const response = await request(app)
        .put(`/api/tasks/${taskId}`)
        .send(updateData)
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data.title).toBe('Updated Task');
      expect(response.body.data.status).toBe('completed');
      expect(response.body.data.priority).toBe('high');
      expect(response.body.data.description).toBe('Original Description');
      expect(response.body.message).toBe('Task updated successfully');
    });

    test('should update single field', async () => {
      const updateData = {
        status: 'in-progress'
      };

      const response = await request(app)
        .put(`/api/tasks/${taskId}`)
        .send(updateData)
        .expect(200);

      expect(response.body.data.status).toBe('in-progress');
      expect(response.body.data.title).toBe('Original Task');
    });

    test('should return 404 when updating non-existent task', async () => {
      const updateData = {
        title: 'Updated Task'
      };

      const response = await request(app)
        .put('/api/tasks/99999')
        .send(updateData)
        .expect(404);

      expect(response.body.error).toBe('Task not found');
    });

    test('should return 400 when no fields provided', async () => {
      const response = await request(app)
        .put(`/api/tasks/${taskId}`)
        .send({})
        .expect(400);

      expect(response.body.error).toBe('Validation error');
      expect(response.body.details).toContain('At least one field must be provided for update');
    });

    test('should return 400 for invalid update data', async () => {
      const updateData = {
        status: 'invalid-status'
      };

      const response = await request(app)
        .put(`/api/tasks/${taskId}`)
        .send(updateData)
        .expect(400);

      expect(response.body.details).toContain('Status must be one of: pending, in-progress, completed');
    });

    test('should return 400 for invalid ID format', async () => {
      const response = await request(app)
        .put('/api/tasks/invalid-id')
        .send({ title: 'Updated' })
        .expect(400);

      expect(response.body.error).toBe('Invalid task ID');
    });
  });

  describe('DELETE /api/tasks/:id - Delete Task', () => {
    let taskId;

    beforeEach(async () => {
      const db = database.getDatabase();
      await new Promise((resolve, reject) => {
        db.run('INSERT INTO tasks (title, description, status, priority) VALUES (?, ?, ?, ?)',
          ['Task to Delete', 'Description', 'pending', 'medium'], function(err) {
          if (err) reject(err);
          else {
            taskId = this.lastID;
            resolve();
          }
        });
      });
    });

    test('should delete task with valid ID', async () => {
      const response = await request(app)
        .delete(`/api/tasks/${taskId}`)
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.message).toBe('Task deleted successfully');

      const getResponse = await request(app)
        .get(`/api/tasks/${taskId}`)
        .expect(404);

      expect(getResponse.body.error).toBe('Task not found');
    });

    test('should return 404 when deleting non-existent task', async () => {
      const response = await request(app)
        .delete('/api/tasks/99999')
        .expect(404);

      expect(response.body.error).toBe('Task not found');
    });

    test('should return 400 for invalid ID format', async () => {
      const response = await request(app)
        .delete('/api/tasks/invalid-id')
        .expect(400);

      expect(response.body.error).toBe('Invalid task ID');
    });
  });

  describe('GET /api/tasks/stats - Get Task Statistics', () => {
    beforeEach(async () => {
      const db = database.getDatabase();
      const tasks = [
        ['Task 1', 'Description 1', 'pending', 'high'],
        ['Task 2', 'Description 2', 'pending', 'high'],
        ['Task 3', 'Description 3', 'in-progress', 'medium'],
        ['Task 4', 'Description 4', 'completed', 'low'],
        ['Task 5', 'Description 5', 'completed', 'low']
      ];

      for (const task of tasks) {
        await new Promise((resolve, reject) => {
          db.run('INSERT INTO tasks (title, description, status, priority) VALUES (?, ?, ?, ?)', task, (err) => {
            if (err) reject(err);
            else resolve();
          });
        });
      }
    });

    test('should return task statistics grouped by status and priority', async () => {
      const response = await request(app)
        .get('/api/tasks/stats')
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data).toHaveLength(3);

      const stats = response.body.data;
      const pendingHigh = stats.find(s => s.status === 'pending' && s.priority === 'high');
      const inProgressMedium = stats.find(s => s.status === 'in-progress' && s.priority === 'medium');
      const completedLow = stats.find(s => s.status === 'completed' && s.priority === 'low');

      expect(pendingHigh.count).toBe(2);
      expect(inProgressMedium.count).toBe(1);
      expect(completedLow.count).toBe(2);
    });

    test('should return empty array when no tasks exist', async () => {
      const db = database.getDatabase();
      await new Promise((resolve, reject) => {
        db.run('DELETE FROM tasks', (err) => {
          if (err) reject(err);
          else resolve();
        });
      });

      const response = await request(app)
        .get('/api/tasks/stats')
        .expect(200);

      expect(response.body.data).toHaveLength(0);
    });
  });

  describe('404 Not Found - Invalid Endpoints', () => {
    test('should return 404 for invalid endpoint', async () => {
      const response = await request(app)
        .get('/api/invalid-endpoint')
        .expect(404);

      expect(response.body.error).toBe('Endpoint not found');
      expect(response.body.message).toContain('Cannot GET /api/invalid-endpoint');
      expect(response.body.availableEndpoints).toBeDefined();
    });
  });
});