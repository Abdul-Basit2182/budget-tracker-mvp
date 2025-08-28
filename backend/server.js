const express = require('express');
const cors = require('cors');
const { v4: uuidv4 } = require('uuid');

const app = express();
app.use(cors());
app.use(express.json());

// In-memory data store
const db = {
  transactions: [],
};

// Health check
app.get('/api/health', (req, res) => {
  res.json({ ok: true, timestamp: new Date().toISOString() });
});

// GET all transactions
app.get('/api/transactions', (req, res) => {
  res.json(db.transactions);
});

// POST a new transaction
app.post('/api/transactions', (req, res) => {
  const { title, amount, category, type } = req.body;

  // Validation
  if (!title || typeof title !== 'string' || title.trim() === '') {
    return res.status(400).json({ error: 'Title is required' });
  }
  if (typeof amount !== 'number' || amount <= 0) {
    return res.status(400).json({ error: 'Amount must be a positive number' });
  }
  if (!['income', 'expense'].includes(type)) {
    return res.status(400).json({ error: 'Type must be either income or expense' });
  }

  const newTransaction = {
    id: uuidv4(),
    title: title.trim(),
    amount,
    category: category || 'Other',
    type,
    date: new Date().toISOString(),
  };

  db.transactions.push(newTransaction);
  res.status(201).json(newTransaction);
});

// DELETE a transaction by ID
app.delete('/api/transactions/:id', (req, res) => {
  const { id } = req.params;
  const index = db.transactions.findIndex(t => t.id === id);

  if (index === -1) {
    return res.status(404).json({ error: 'Transaction not found' });
  }

  const deleted = db.transactions.splice(index, 1);
  res.json({ message: 'Transaction deleted', transaction: deleted[0] });
});


// 404 handler
app.use((req, res) => {
  res.status(404).json({ error: 'Not found' });
});

// Error handler
app.use((err, req, res, next) => {
  console.error(err);
  res.status(500).json({ error: 'Internal server error' });
});

const PORT = process.env.PORT || 4000;
app.listen(PORT, () => {
  console.log(`API listening on http://localhost:${PORT}`);
});


