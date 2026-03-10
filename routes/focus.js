const express = require('express');
const router = express.Router();
const { supabaseAdmin } = require('../config/supabase');

// POST /api/focus — focus sessiyasini daily_data ga qo'shish
router.post('/', async (req, res) => {
  try {
    const { date, minutes } = req.body; // date: "260405", minutes: raqam

    const { data: existing } = await supabaseAdmin
      .from('daily_data')
      .select('focus_minutes')
      .eq('date', date)
      .single();

    const currentMins = existing?.focus_minutes || 0;
    const { data, error } = await supabaseAdmin
      .from('daily_data')
      .upsert({
        date,
        focus_minutes: currentMins + (minutes || 0),
        tasks_data: existing?.tasks_data || '',
        updated_at: new Date().toISOString()
      }, { onConflict: 'date' })
      .select()
      .single();

    if (error) throw error;
    res.json({ success: true, data });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

// GET /api/focus — barcha kunlik focus ma'lumotlari
router.get('/', async (req, res) => {
  try {
    const { data, error } = await supabaseAdmin
      .from('daily_data')
      .select('date, focus_minutes')
      .gt('focus_minutes', 0)
      .order('date', { ascending: false });
    if (error) throw error;
    res.json({ success: true, data });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

module.exports = router;
