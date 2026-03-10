const express = require('express');
const router = express.Router();
const { supabaseAdmin } = require('../config/supabase');

// GET /api/tasks/definitions
router.get('/definitions', async (req, res) => {
  try {
    const { data, error } = await supabaseAdmin
      .from('task_definitions').select('*').order('id');
    if (error) throw error;
    res.json({ success: true, data });
  } catch (e) { res.status(500).json({ error: e.message }); }
});

// GET /api/tasks/daily — barcha kunlar
router.get('/daily', async (req, res) => {
  try {
    const { data, error } = await supabaseAdmin
      .from('daily_data').select('*').neq('date', '__meta__').order('date', { ascending: false });
    if (error) throw error;
    res.json({ success: true, data });
  } catch (e) { res.status(500).json({ error: e.message }); }
});

// GET /api/tasks/daily/:date — bitta kun
router.get('/daily/:date', async (req, res) => {
  try {
    const { data, error } = await supabaseAdmin
      .from('daily_data').select('*').eq('date', req.params.date).single();
    if (error && error.code !== 'PGRST116') throw error;
    res.json({ success: true, data: data || { date: req.params.date, tasks_data: '', focus_minutes: 0 } });
  } catch (e) { res.status(500).json({ error: e.message }); }
});

// PUT /api/tasks/daily/:date — kunni yangilash
router.put('/daily/:date', async (req, res) => {
  try {
    const { tasks_data, focus_minutes } = req.body;
    const { data, error } = await supabaseAdmin
      .from('daily_data')
      .upsert({ date: req.params.date, tasks_data: tasks_data || '', focus_minutes: focus_minutes || 0, updated_at: new Date().toISOString() }, { onConflict: 'date' })
      .select().single();
    if (error) throw error;
    res.json({ success: true, data });
  } catch (e) { res.status(500).json({ error: e.message }); }
});

module.exports = router;
