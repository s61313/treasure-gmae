const express = require('express');
const db = require('../db');
const authMiddleware = require('../middleware/auth');

const router = express.Router();

router.get('/me', authMiddleware, (req, res) => {
  const row = db.prepare('SELECT high_score FROM scores WHERE user_id = ?').get(req.userId);
  res.json({ highScore: row ? row.high_score : 0 });
});

router.post('/update', authMiddleware, (req, res) => {
  const { score } = req.body;
  if (typeof score !== 'number') {
    return res.status(400).json({ error: 'Score must be a number' });
  }
  const row = db.prepare('SELECT high_score FROM scores WHERE user_id = ?').get(req.userId);
  if (!row) {
    return res.status(404).json({ error: 'Score record not found' });
  }
  if (score > row.high_score) {
    db.prepare('UPDATE scores SET high_score = ? WHERE user_id = ?').run(score, req.userId);
    res.json({ highScore: score, updated: true });
  } else {
    res.json({ highScore: row.high_score, updated: false });
  }
});

module.exports = router;
