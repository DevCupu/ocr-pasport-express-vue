const { DatabaseSync } = require('node:sqlite');
const path = require('path');

const db = new DatabaseSync(path.join(__dirname, '../manifests.db'));

db.exec(`
  CREATE TABLE IF NOT EXISTS manifests (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    passport_number TEXT,
    full_name TEXT,
    nationality TEXT,
    sex TEXT,
    birth_date TEXT,
    issue_date TEXT,
    expiry_date TEXT,
    place_of_issue TEXT,
    mrz TEXT,
    engine TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  )
`);

module.exports = db;
