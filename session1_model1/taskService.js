const database = require('./database');

class TaskService {
  async getAllTasks(filters = {}) {
    const db = database.getDatabase();
    let query = 'SELECT * FROM tasks';
    const params = [];
    const conditions = [];

    if (filters.status) {
      conditions.push('status = ?');
      params.push(filters.status);
    }

    if (filters.priority) {
      conditions.push('priority = ?');
      params.push(filters.priority);
    }

    if (conditions.length > 0) {
      query += ' WHERE ' + conditions.join(' AND ');
    }

    query += ' ORDER BY createdAt DESC';

    return new Promise((resolve, reject) => {
      db.all(query, params, (err, rows) => {
        if (err) {
          reject(err);
        } else {
          resolve(rows);
        }
      });
    });
  }

  async getTaskById(id) {
    const db = database.getDatabase();
    const query = 'SELECT * FROM tasks WHERE id = ?';

    return new Promise((resolve, reject) => {
      db.get(query, [id], (err, row) => {
        if (err) {
          reject(err);
        } else {
          resolve(row);
        }
      });
    });
  }

  async createTask(taskData) {
    const db = database.getDatabase();
    const { title, description, status = 'pending', priority = 'medium' } = taskData;
    const query = `
      INSERT INTO tasks (title, description, status, priority)
      VALUES (?, ?, ?, ?)
    `;

    return new Promise((resolve, reject) => {
      db.run(query, [title, description, status, priority], function(err) {
        if (err) {
          reject(err);
        } else {
          resolve({
            id: this.lastID,
            title,
            description,
            status,
            priority,
            createdAt: new Date().toISOString()
          });
        }
      });
    });
  }

  async updateTask(id, updateData) {
    const db = database.getDatabase();
    const fields = [];
    const values = [];

    Object.keys(updateData).forEach(key => {
      if (updateData[key] !== undefined) {
        fields.push(`${key} = ?`);
        values.push(updateData[key]);
      }
    });

    if (fields.length === 0) {
      throw new Error('No fields to update');
    }

    values.push(id);
    const query = `UPDATE tasks SET ${fields.join(', ')} WHERE id = ?`;

    return new Promise((resolve, reject) => {
      db.run(query, values, function(err) {
        if (err) {
          reject(err);
        } else if (this.changes === 0) {
          reject(new Error('Task not found'));
        } else {
          database.getDatabase().get('SELECT * FROM tasks WHERE id = ?', [id], (err, row) => {
            if (err) {
              reject(err);
            } else {
              resolve(row);
            }
          });
        }
      });
    });
  }

  async deleteTask(id) {
    const db = database.getDatabase();
    const query = 'DELETE FROM tasks WHERE id = ?';

    return new Promise((resolve, reject) => {
      db.run(query, [id], function(err) {
        if (err) {
          reject(err);
        } else if (this.changes === 0) {
          reject(new Error('Task not found'));
        } else {
          resolve({ deleted: this.changes > 0 });
        }
      });
    });
  }

  async getTaskStats() {
    const db = database.getDatabase();
    const query = `
      SELECT
        status,
        priority,
        COUNT(*) as count
      FROM tasks
      GROUP BY status, priority
    `;

    return new Promise((resolve, reject) => {
      db.all(query, [], (err, rows) => {
        if (err) {
          reject(err);
        } else {
          resolve(rows);
        }
      });
    });
  }
}

module.exports = new TaskService();