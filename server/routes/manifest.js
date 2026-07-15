const router = require('express').Router();
const db = require('../db');

router.post('/', (req, res) => {
  try {
    const { passport_number, full_name, nationality, sex, birth_date, issue_date, expiry_date, place_of_issue, mrz, engine } = req.body;
    const stmt = db.prepare(`
      INSERT INTO manifests (passport_number, full_name, nationality, sex, birth_date, issue_date, expiry_date, place_of_issue, mrz, engine)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);
    const result = stmt.run(passport_number, full_name, nationality, sex, birth_date, issue_date, expiry_date, place_of_issue, mrz, engine || 'unknown');
    res.json({ success: true, id: result.lastInsertRowid });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

router.get('/', (req, res) => {
  const rows = db.prepare('SELECT * FROM manifests ORDER BY created_at DESC LIMIT 100').all();
  res.json({ success: true, data: rows });
});

router.delete('/:id', (req, res) => {
  try {
    const { id } = req.params;
    const stmt = db.prepare('DELETE FROM manifests WHERE id = ?');
    stmt.run(id);
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

module.exports = router;
