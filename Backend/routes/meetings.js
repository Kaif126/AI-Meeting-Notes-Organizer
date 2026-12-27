const express = require('express');
const pool = require('../db');
const auth = require('../middleware/auth');

const router = express.Router();

router.post('/', auth, async (req, res) => {
  const { title, notes, summary, decisions = [], tasks = [] } = req.body || {};
  if (!title || !notes || !Array.isArray(decisions) || !Array.isArray(tasks)) {
    return res.status(400).json({ message: 'Title, notes, decisions and tasks are needed' });
  }

  const client = await pool.connect();
  try {
    await client.query('BEGIN');

    const team = await client.query(
      'SELECT team_id FROM team_members WHERE user_id = $1 ORDER BY team_id LIMIT 1',
      [req.userId]
    );
    const meeting = await client.query(
      'INSERT INTO meetings (team_id, title, notes, summary) VALUES ($1, $2, $3, $4) RETURNING id',
      [team.rows[0].team_id, title, notes, summary]
    );
    const meetingId = meeting.rows[0].id;

    for (const text of decisions) {
      await client.query('INSERT INTO decisions (meeting_id, text) VALUES ($1, $2)', [meetingId, text]);
    }
    for (const task of tasks) {
      await client.query(
        'INSERT INTO tasks (meeting_id, title, assignee_name, due_date) VALUES ($1, $2, $3, $4)',
        [meetingId, task.title, task.who, task.due_date]
      );
    }

    await client.query('COMMIT');
    res.status(201).json({ meetingId, tasksSaved: tasks.length });
  } catch (err) {
    await client.query('ROLLBACK');
    console.log(err.message);
    res.status(500).json({ message: 'Save failed' });
  } finally {
    client.release();
  }
});

module.exports = router;