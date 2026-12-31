const express = require('express');
const pool = require('../db');
const auth = require('../middleware/auth');

const router = express.Router();

router.patch('/:id', auth, async (req, res) => {
  const id = Number(req.params.id);
  const { status } = req.body || {};

  if (!Number.isInteger(id) || !['todo', 'doing', 'done'].includes(status)) {
    return res.status(400).json({ message: 'Send a valid task and status' });
  }

  const result = await pool.query(
    `UPDATE tasks t SET status = $1
     FROM meetings m, team_members tm
     WHERE t.id = $2
       AND m.id = t.meeting_id
       AND tm.team_id = m.team_id
       AND tm.user_id = $3
     RETURNING t.id, t.title, t.status`,
    [status, id, req.userId]
  );

  if (!result.rows[0]) return res.status(404).json({ message: 'Not found' });
  res.json(result.rows[0]);
});

module.exports = router;