const express = require('express');
const router = express.Router();
const { supabaseAdmin } = require('../config/supabase');

/**
 * DB Schema:
 * 
 * task_definitions: id(SERIAL), name TEXT, duration INT
 *   → ffv-taskDictionary: { "id": ["name", duration] }
 * 
 * daily_data: date TEXT PK, tasks_data TEXT, focus_minutes INT
 *   → ffv-taskHistory: { "YYMMDD": "doneIds|pendingIds" }
 *   → ffv-focusTimerDailyData: { "YYYY-MM-DD": { focus(sec), break(sec) } }
 * 
 * Qo'shimcha ustunlar daily_data da:
 *   active_tasks TEXT  → ffv-activeTasks: ["id1","id2"]
 *   goal_data    TEXT  → ffv-goalAndTerm: { goal, term }
 */

// POST /api/sync/push — lokaldan serverga
router.post('/push', async (req, res) => {
  try {
    const { taskDictionary, taskHistory, activeTasks, goalAndTerm, focusMinutesMap } = req.body;

    // 1. task_definitions ni yangilash
    if (taskDictionary && Object.keys(taskDictionary).length > 0) {
      for (const [localId, arr] of Object.entries(taskDictionary)) {
        const [name, duration] = arr;
        if (!name) continue;
        // local_id bilan tekshir
        const { data: existing } = await supabaseAdmin
          .from('task_definitions')
          .select('id')
          .eq('local_id', localId)
          .single();
        if (!existing) {
          await supabaseAdmin
            .from('task_definitions')
            .insert({ local_id: localId, name, duration: duration || 0 });
        }
      }
    }

    // 2. Kunlik ma'lumotlarni saqlash (tasks_data = history string)
    const dailyRows = [];

    // taskHistory dan rows yasash
    if (taskHistory && Object.keys(taskHistory).length > 0) {
      Object.entries(taskHistory).forEach(([date, tasksData]) => {
        dailyRows.push({ date, tasks_data: tasksData });
      });
    }

    // focusMinutesMap dan focus ni qo'shish
    if (focusMinutesMap && Object.keys(focusMinutesMap).length > 0) {
      Object.entries(focusMinutesMap).forEach(([date, minutes]) => {
        const existing = dailyRows.find(r => r.date === date);
        if (existing) {
          existing.focus_minutes = minutes;
        } else {
          dailyRows.push({ date, tasks_data: '', focus_minutes: minutes });
        }
      });
    }

    if (dailyRows.length > 0) {
      const rows = dailyRows.map(r => ({
        date: r.date,
        tasks_data: r.tasks_data || '',
        focus_minutes: r.focus_minutes || 0,
        updated_at: new Date().toISOString()
      }));
      const { error } = await supabaseAdmin
        .from('daily_data')
        .upsert(rows, { onConflict: 'date' });
      if (error) throw error;
    }

    // 3. activeTasks va goal ni meta jadvali o'rniga daily_data "meta" satriga saqlaymiz
    // date = "__meta__" bo'ladi
    if (activeTasks || goalAndTerm) {
      await supabaseAdmin
        .from('daily_data')
        .upsert({
          date: '__meta__',
          tasks_data: activeTasks ? JSON.stringify(activeTasks) : '[]',
          focus_minutes: 0,
          goal_data: goalAndTerm ? JSON.stringify(goalAndTerm) : null,
          updated_at: new Date().toISOString()
        }, { onConflict: 'date' });
    }

    res.json({ success: true });
  } catch (e) {
    console.error('push error:', e.message);
    res.status(500).json({ error: e.message });
  }
});

// GET /api/sync/pull — serverdan lokalga
router.get('/pull', async (req, res) => {
  try {
    // 1. task_definitions
    const { data: defs } = await supabaseAdmin
      .from('task_definitions')
      .select('*')
      .order('id');

    // { local_id: [name, duration] } formatiga o'tkazish
    const taskDictionary = {};
    (defs || []).forEach(d => {
      taskDictionary[d.local_id] = [d.name, d.duration || 0];
    });

    // 2. daily_data
    const { data: daily } = await supabaseAdmin
      .from('daily_data')
      .select('*')
      .order('date');

    const taskHistory = {};
    const focusData = {};
    let activeTasks = [];
    let goalAndTerm = null;

    (daily || []).forEach(row => {
      if (row.date === '__meta__') {
        try { activeTasks = JSON.parse(row.tasks_data || '[]'); } catch {}
        try { goalAndTerm = row.goal_data ? JSON.parse(row.goal_data) : null; } catch {}
        return;
      }
      if (row.tasks_data) taskHistory[row.date] = row.tasks_data;
      if (row.focus_minutes > 0) focusData[row.date] = row.focus_minutes;
    });

    res.json({
      success: true,
      taskDictionary,
      taskHistory,
      activeTasks,
      goalAndTerm,
      focusData, // { "YYMMDD": minutes }
    });
  } catch (e) {
    console.error('pull error:', e.message);
    res.status(500).json({ error: e.message });
  }
});

module.exports = router;
