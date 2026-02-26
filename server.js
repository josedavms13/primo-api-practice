const express = require('express');
const fs = require('fs/promises');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 7400;
const DB_PATH = path.join(__dirname, 'db.json');

app.use(express.json());

async function readDb() {
  const raw = await fs.readFile(DB_PATH, 'utf-8');
  return JSON.parse(raw);
}

async function writeDb(data) {
  await fs.writeFile(DB_PATH, JSON.stringify(data, null, 2));
}

function asyncHandler(handler) {
  return (req, res, next) => {
    Promise.resolve(handler(req, res, next)).catch(next);
  };
}

app.get('/health', (req, res) => {
  res.json({ status: 'ok' });
});

app.get('/todos', asyncHandler(async (req, res) => {
  const db = await readDb();
  res.json(db.todos);
}));

app.get('/todos/:id', asyncHandler(async (req, res) => {
  const id = Number(req.params.id);
  const db = await readDb();
  const todo = db.todos.find((item) => item.id === id);

  if (!todo) {
    return res.status(404).json({ error: 'Todo not found' });
  }

  res.json(todo);
}));

app.get('/todos/:id/details', asyncHandler(async (req, res) => {
  const id = Number(req.params.id);
  const db = await readDb();
  const todo = db.todos.find((item) => item.id === id);

  if (!todo) {
    return res.status(404).json({ error: 'Todo not found' });
  }

  res.json({
    todo,
    meta: {
      source: 'db.json',
      type: 'document'
    }
  });
}));

app.post('/todos', asyncHandler(async (req, res) => {
  const { title, completed = false } = req.body;

  if (!title || typeof title !== 'string') {
    return res.status(400).json({ error: 'title is required and must be a string' });
  }

  const db = await readDb();
  const newTodo = {
    id: db.nextId++,
    title: title.trim(),
    completed: Boolean(completed)
  };

  db.todos.push(newTodo);
  await writeDb(db);
  res.status(201).json(newTodo);
}));

app.put('/todos/:id', asyncHandler(async (req, res) => {
  const id = Number(req.params.id);
  const db = await readDb();
  const index = db.todos.findIndex((item) => item.id === id);

  if (index === -1) {
    return res.status(404).json({ error: 'Todo not found' });
  }

  const { title, completed } = req.body;

  if (typeof title !== 'string' || typeof completed !== 'boolean') {
    return res.status(400).json({ error: 'title (string) and completed (boolean) are required' });
  }

  db.todos[index] = { id, title: title.trim(), completed };
  await writeDb(db);
  res.json(db.todos[index]);
}));

app.patch('/todos/:id', asyncHandler(async (req, res) => {
  const id = Number(req.params.id);
  const db = await readDb();
  const todo = db.todos.find((item) => item.id === id);

  if (!todo) {
    return res.status(404).json({ error: 'Todo not found' });
  }

  const { title, completed } = req.body;

  if (title !== undefined) {
    if (typeof title !== 'string') {
      return res.status(400).json({ error: 'title must be a string' });
    }
    todo.title = title.trim();
  }

  if (completed !== undefined) {
    if (typeof completed !== 'boolean') {
      return res.status(400).json({ error: 'completed must be a boolean' });
    }
    todo.completed = completed;
  }

  await writeDb(db);
  res.json(todo);
}));

app.delete('/todos/:id', asyncHandler(async (req, res) => {
  const id = Number(req.params.id);
  const db = await readDb();
  const index = db.todos.findIndex((item) => item.id === id);

  if (index === -1) {
    return res.status(404).json({ error: 'Todo not found' });
  }

  const [deleted] = db.todos.splice(index, 1);
  await writeDb(db);
  res.json(deleted);
}));

app.use((error, req, res, next) => {
  console.error(error);
  res.status(500).json({ error: 'Internal server error' });
});

app.listen(PORT, () => {
  console.log(`Todo API running on http://localhost:${PORT}`);
});
