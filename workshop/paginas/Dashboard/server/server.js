const express = require('express');
const cors = require('cors');
const path = require('path');
const sqlite3 = require('sqlite3').verbose();

const app = express();
app.use(cors({ origin: true }));
app.use(express.json());

const DB_PATH = path.join(__dirname, 'events.db');
const db = new sqlite3.Database(DB_PATH);

db.serialize(() => {
  db.run(`CREATE TABLE IF NOT EXISTS events (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    planet TEXT NOT NULL,
    date TEXT NOT NULL,
    title TEXT NOT NULL,
    description TEXT
  )`);
});

app.get('/api/health', (req, res) => {
  res.json({ status: 'ok' });
});

app.get('/api/events', (req, res) => {
  const { planet, start_date, end_date } = req.query;
  let sql = 'SELECT id, planet, date, title, description FROM events WHERE 1=1';
  const params = [];

  if (planet) {
    const list = planet.split(',').map((s) => s.trim()).filter(Boolean);
    const placeholders = list.map(() => '?').join(',');
    sql += ` AND planet IN (${placeholders})`;
    params.push(...list);
  }
  if (start_date) {
    sql += ' AND date >= ?';
    params.push(start_date);
  }
  if (end_date) {
    sql += ' AND date <= ?';
    params.push(end_date);
  }

  sql += ' ORDER BY date ASC, id ASC';

  db.all(sql, params, (err, rows) => {
    if (err) {
      console.error(err);
      return res.status(500).json({ error: 'database_error' });
    }
    res.json(rows);
  });
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`API listening on http://localhost:${PORT}`);
});
