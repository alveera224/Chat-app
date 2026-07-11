const sqlite3 = require('sqlite3').verbose();
const path = require('path');

const dbPath = path.resolve(__dirname, 'chat.db');
const db = new sqlite3.Database(dbPath, (err) => {
  if (err) {
    console.error('Error opening database', err.message);
  } else {
    console.log('Connected to the SQLite database.');
    db.run(`
      CREATE TABLE IF NOT EXISTS messages (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        username TEXT,
        text TEXT,
        timestamp DATETIME DEFAULT CURRENT_TIMESTAMP,
        status TEXT DEFAULT 'delivered'
      )
    `, (err) => {
      if (err) {
        console.error('Error creating table', err.message);
      } else {
        // Try to add the column if it doesn't exist (for existing databases)
        db.run(`ALTER TABLE messages ADD COLUMN status TEXT DEFAULT 'delivered'`, () => {});
      }
    });
  }
});

module.exports = db;
