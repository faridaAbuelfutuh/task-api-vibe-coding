const express = require('express');
const cors = require('cors');
const database = require('./database');
const taskService = require('./taskService');
const { validateTask, validateUpdateTask, validateFilters } = require('./validators');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());

app.use((req, res, next) => {
  console.log(`${new Date().toISOString()} - ${req.method} ${req.path}`);
  next();
});

const asyncHandler = (fn) => (req, res, next) => {
  Promise.resolve(fn(req, res, next)).catch(next);
};

const errorHandler = (err, req, res, next) => {
  console.error('Error:', err.message);

  if (err.message === 'Task not found') {
    return res.status(404).json({ error: 'Task not found' });
  }

  if (err.message === 'No fields to update') {
    return res.status(400).json({ error: 'No valid fields to update' });
  }

  res.status(500).json({ error: 'Internal server error' });
};

app.get('/api/tasks', validateFilters, asyncHandler(async (req, res) => {
  const filters = {};
  if (req.query.status) filters.status = req.query.status;
  if (req.query.priority) filters.priority = req.query.priority;

  const tasks = await taskService.getAllTasks(filters);
  res.json({
    success: true,
    data: tasks,
    count: tasks.length,
    filters
  });
}));

app.get('/api/tasks/:id', asyncHandler(async (req, res) => {
  const id = parseInt(req.params.id);
  if (isNaN(id)) {
    return res.status(400).json({ error: 'Invalid task ID' });
  }

  const task = await taskService.getTaskById(id);
  if (!task) {
    return res.status(404).json({ error: 'Task not found' });
  }

  res.json({
    success: true,
    data: task
  });
}));

app.post('/api/tasks', validateTask, asyncHandler(async (req, res) => {
  const task = await taskService.createTask(req.body);
  res.status(201).json({
    success: true,
    data: task,
    message: 'Task created successfully'
  });
}));

app.put('/api/tasks/:id', validateUpdateTask, asyncHandler(async (req, res) => {
  const id = parseInt(req.params.id);
  if (isNaN(id)) {
    return res.status(400).json({ error: 'Invalid task ID' });
  }

  const updatedTask = await taskService.updateTask(id, req.body);
  res.json({
    success: true,
    data: updatedTask,
    message: 'Task updated successfully'
  });
}));

app.delete('/api/tasks/:id', asyncHandler(async (req, res) => {
  const id = parseInt(req.params.id);
  if (isNaN(id)) {
    return res.status(400).json({ error: 'Invalid task ID' });
  }

  await taskService.deleteTask(id);
  res.json({
    success: true,
    message: 'Task deleted successfully'
  });
}));

app.get('/api/tasks/stats', asyncHandler(async (req, res) => {
  const stats = await taskService.getTaskStats();
  res.json({
    success: true,
    data: stats
  });
}));

app.get('/api/health', (req, res) => {
  res.json({
    success: true,
    message: 'Task Management API is running',
    timestamp: new Date().toISOString(),
    version: '1.0.0'
  });
});

app.use('*', (req, res) => {
  res.status(404).json({
    error: 'Endpoint not found',
    message: `Cannot ${req.method} ${req.originalUrl}`,
    availableEndpoints: [
      'GET /api/health',
      'GET /api/tasks',
      'GET /api/tasks/:id',
      'POST /api/tasks',
      'PUT /api/tasks/:id',
      'DELETE /api/tasks/:id',
      'GET /api/tasks/stats'
    ]
  });
});

app.use(errorHandler);

async function startServer() {
  try {
    await database.connect();
    await database.initialize();

    app.listen(PORT, () => {
      console.log(`Server is running on port ${PORT}`);
      console.log(`Health check: http://localhost:${PORT}/api/health`);
    });
  } catch (error) {
    console.error('Failed to start server:', error);
    process.exit(1);
  }
}

process.on('SIGINT', async () => {
  console.log('\nShutting down gracefully...');
  await database.close();
  process.exit(0);
});

if (require.main === module) {
  startServer();
}

module.exports = app;