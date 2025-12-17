const database = require('../database');
const taskService = require('../taskService');

describe('Database Operations', () => {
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

  describe('Task Service - Database Operations', () => {
    test('should create and retrieve task with all fields', async () => {
      const taskData = {
        title: 'Complete Database Test',
        description: 'Testing database operations',
        status: 'in-progress',
        priority: 'high'
      };

      const createdTask = await taskService.createTask(taskData);
      expect(createdTask.id).toBeDefined();
      expect(createdTask.title).toBe(taskData.title);
      expect(createdTask.description).toBe(taskData.description);
      expect(createdTask.status).toBe(taskData.status);
      expect(createdTask.priority).toBe(taskData.priority);

      const retrievedTask = await taskService.getTaskById(createdTask.id);
      expect(retrievedTask).toEqual(createdTask);
    });

    test('should handle concurrent task creation', async () => {
      const tasks = Array.from({ length: 5 }, (_, i) => ({
        title: `Task ${i + 1}`,
        description: `Description for task ${i + 1}`,
        status: 'pending',
        priority: 'medium'
      }));

      const createdTasks = await Promise.all(
        tasks.map(task => taskService.createTask(task))
      );

      expect(createdTasks).toHaveLength(5);
      createdTasks.forEach((task, index) => {
        expect(task.title).toBe(`Task ${index + 1}`);
        expect(task.id).toBeDefined();
        expect(task.id).toBeGreaterThan(0);
      });

      const allTasks = await taskService.getAllTasks();
      expect(allTasks).toHaveLength(5);
    });

    test('should handle task updates with partial data', async () => {
      const taskData = {
        title: 'Original Task',
        description: 'Original Description',
        status: 'pending',
        priority: 'medium'
      };

      const createdTask = await taskService.createTask(taskData);

      const updatedTask1 = await taskService.updateTask(createdTask.id, {
        title: 'Updated Title Only'
      });
      expect(updatedTask1.title).toBe('Updated Title Only');
      expect(updatedTask1.description).toBe('Original Description');
      expect(updatedTask1.status).toBe('pending');
      expect(updatedTask1.priority).toBe('medium');

      const updatedTask2 = await taskService.updateTask(createdTask.id, {
        status: 'completed'
      });
      expect(updatedTask2.title).toBe('Updated Title Only');
      expect(updatedTask2.status).toBe('completed');

      const updatedTask3 = await taskService.updateTask(createdTask.id, {
        priority: 'high',
        description: 'Updated Description'
      });
      expect(updatedTask3.priority).toBe('high');
      expect(updatedTask3.description).toBe('Updated Description');
      expect(updatedTask3.status).toBe('completed');
    });

    test('should maintain task ordering by creation date', async () => {
      const tasks = [
        { title: 'First Task', priority: 'high' },
        { title: 'Second Task', priority: 'medium' },
        { title: 'Third Task', priority: 'low' }
      ];

      for (const task of tasks) {
        await taskService.createTask(task);
        await new Promise(resolve => setTimeout(resolve, 10));
      }

      const allTasks = await taskService.getAllTasks();
      expect(allTasks).toHaveLength(3);
      expect(allTasks[0].title).toBe('Third Task');
      expect(allTasks[1].title).toBe('Second Task');
      expect(allTasks[2].title).toBe('First Task');
    });

    test('should handle filtering with multiple conditions', async () => {
      const tasks = [
        { title: 'Task 1', status: 'pending', priority: 'high' },
        { title: 'Task 2', status: 'pending', priority: 'medium' },
        { title: 'Task 3', status: 'in-progress', priority: 'high' },
        { title: 'Task 4', status: 'completed', priority: 'high' },
        { title: 'Task 5', status: 'pending', priority: 'low' }
      ];

      for (const task of tasks) {
        await taskService.createTask(task);
      }

      const pendingHighTasks = await taskService.getAllTasks({
        status: 'pending',
        priority: 'high'
      });
      expect(pendingHighTasks).toHaveLength(1);
      expect(pendingHighTasks[0].title).toBe('Task 1');

      const pendingTasks = await taskService.getAllTasks({
        status: 'pending'
      });
      expect(pendingTasks).toHaveLength(3);

      const highTasks = await taskService.getAllTasks({
        priority: 'high'
      });
      expect(highTasks).toHaveLength(3);

      const noMatchTasks = await taskService.getAllTasks({
        status: 'completed',
        priority: 'low'
      });
      expect(noMatchTasks).toHaveLength(0);
    });

    test('should handle task deletion correctly', async () => {
      const taskData = {
        title: 'Task to Delete',
        description: 'This task will be deleted'
      };

      const createdTask = await taskService.createTask(taskData);
      const taskId = createdTask.id;

      let retrievedTask = await taskService.getTaskById(taskId);
      expect(retrievedTask).toBeDefined();

      await taskService.deleteTask(taskId);

      retrievedTask = await taskService.getTaskById(taskId);
      expect(retrievedTask).toBeUndefined();

      const remainingTasks = await taskService.getAllTasks();
      expect(remainingTasks).toHaveLength(0);
    });

    test('should calculate task statistics correctly', async () => {
      const tasks = [
        { title: 'Task 1', status: 'pending', priority: 'high' },
        { title: 'Task 2', status: 'pending', priority: 'high' },
        { title: 'Task 3', status: 'pending', priority: 'medium' },
        { title: 'Task 4', status: 'in-progress', priority: 'high' },
        { title: 'Task 5', status: 'in-progress', priority: 'low' },
        { title: 'Task 6', status: 'completed', priority: 'medium' },
        { title: 'Task 7', status: 'completed', priority: 'medium' },
        { title: 'Task 8', status: 'completed', priority: 'low' }
      ];

      for (const task of tasks) {
        await taskService.createTask(task);
      }

      const stats = await taskService.getTaskStats();
      expect(stats).toHaveLength(5);

      const pendingHigh = stats.find(s => s.status === 'pending' && s.priority === 'high');
      const pendingMedium = stats.find(s => s.status === 'pending' && s.priority === 'medium');
      const inProgressHigh = stats.find(s => s.status === 'in-progress' && s.priority === 'high');
      const inProgressLow = stats.find(s => s.status === 'in-progress' && s.priority === 'low');
      const completedMedium = stats.find(s => s.status === 'completed' && s.priority === 'medium');
      const completedLow = stats.find(s => s.status === 'completed' && s.priority === 'low');

      expect(pendingHigh.count).toBe(2);
      expect(pendingMedium.count).toBe(1);
      expect(inProgressHigh.count).toBe(1);
      expect(inProgressLow.count).toBe(1);
      expect(completedMedium.count).toBe(2);
      expect(completedLow.count).toBe(1);
    });

    test('should handle empty database gracefully', async () => {
      const allTasks = await taskService.getAllTasks();
      expect(allTasks).toHaveLength(0);

      const filteredTasks = await taskService.getAllTasks({
        status: 'pending',
        priority: 'high'
      });
      expect(filteredTasks).toHaveLength(0);

      const stats = await taskService.getTaskStats();
      expect(stats).toHaveLength(0);
    });

    test('should handle database constraints correctly', async () => {
      await expect(taskService.createTask({
        title: '',
        status: 'pending',
        priority: 'medium'
      })).rejects.toThrow();

      await expect(taskService.createTask({
        title: 'Valid Title',
        status: 'invalid-status',
        priority: 'medium'
      })).rejects.toThrow();

      await expect(taskService.createTask({
        title: 'Valid Title',
        status: 'pending',
        priority: 'invalid-priority'
      })).rejects.toThrow();
    });
  });

  describe('Database Connection and Initialization', () => {
    test('should initialize database with correct schema', async () => {
      const db = database.getDatabase();

      const tableInfo = await new Promise((resolve, reject) => {
        db.all("PRAGMA table_info(tasks)", [], (err, rows) => {
          if (err) reject(err);
          else resolve(rows);
        });
      });

      const columns = tableInfo.map(row => row.name);
      expect(columns).toContain('id');
      expect(columns).toContain('title');
      expect(columns).toContain('description');
      expect(columns).toContain('status');
      expect(columns).toContain('priority');
      expect(columns).toContain('createdAt');
    });

    test('should handle database connection errors gracefully', async () => {
      await database.close();

      const db = database.getDatabase();
      expect(db).toBeDefined();

      await database.connect();
    });
  });
});