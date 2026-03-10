require('dotenv').config();
const express = require('express');
const cors = require('cors');

const app = express();
app.use(cors({ origin: '*' }));
app.use(express.json());

app.use('/api/tasks', require('./routes/tasks'));
app.use('/api/sync',  require('./routes/sync'));
app.use('/api/focus', require('./routes/focus'));

app.get('/api/health', (req, res) => res.json({ ok: true, time: new Date().toISOString() }));
app.use((req, res) => res.status(404).json({ error: `Not found: ${req.method} ${req.path}` }));
app.use((err, req, res, next) => res.status(500).json({ error: err.message }));

// Lokalda ishlaganida server start bo'ladi
// Vercelda module.exports ishlatiladi
if (require.main === module) {
  const PORT = process.env.PORT || 5000;
  app.listen(PORT, '0.0.0.0', () => {
    console.log(`✅ Server http://localhost:${PORT}`);
  });
}

module.exports = app;
