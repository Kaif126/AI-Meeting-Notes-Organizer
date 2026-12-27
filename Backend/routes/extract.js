const express = require('express');
const { GoogleGenAI } = require('@google/genai');
const auth = require('../middleware/auth');

const router = express.Router();
const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

const text = { type: 'string' };
const textOrNull = { type: ['string', 'null'] };

const schema = {
  type: 'object',
  properties: {
    summary: text,
    decisions: { type: 'array', items: text },
    tasks: {
      type: 'array',
      items: {
        type: 'object',
        properties: { title: text, who: textOrNull, due_date: textOrNull },
        required: ['title', 'who', 'due_date'],
      },
    },
  },
  required: ['summary', 'decisions', 'tasks'],
};

function toISODate(value) {
  if (!value) return null;
  if (/^\d{4}-\d{2}-\d{2}$/.test(value)) return value;
  const m = value.match(/^(\d{2})-(\d{2})-(\d{4})$/);
  return m ? `${m[3]}-${m[2]}-${m[1]}` : null;
}

router.post('/', auth, async (req, res) => {
  const { notes, meetingDate } = req.body || {};
  if (!notes || !meetingDate || notes.length > 10000) {
    return res.status(400).json({ message: 'Send meetingDate and notes (up to 10000 characters)' });
  }

  const weekday = new Date(meetingDate).toLocaleDateString('en-US', { weekday: 'long', timeZone: 'UTC' });
    const prompt = `Read these meeting notes. The meeting date is ${meetingDate}, a ${weekday}.
Rules:
- Words like "tomorrow" or "by friday" are clear dates. Work them out from the meeting date. "by friday" means the next Friday after the meeting.
- Use only what the notes say. Never guess.
- If a task's own line has no person or date, use null.
- "asap" is not a date.
- Dates must be DD-MM-YYYY.
- Undecided ideas are not tasks or decisions.

Notes:
${notes}`;

  try {
    const response = await ai.models.generateContent({
      model: process.env.GEMINI_MODEL || 'gemini-3.8-flash',
      contents: prompt,
      config: { responseMimeType: 'application/json', responseJsonSchema: schema },
    });
          const data = JSON.parse(response.text);
      data.tasks.forEach((task) => (task.due_date = toISODate(task.due_date)));
      return res.json(data);
  } catch (err) {
    console.log(err.message);
    res.status(502).json({ message: 'AI failed, try again' });
  }
});

module.exports = router;