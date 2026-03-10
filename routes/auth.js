// Auth yo'q — shaxsiy foydalanish uchun
// Bu route faqat compatibility uchun saqlanган
const express = require('express');
const router = express.Router();

router.post('/login',    (req, res) => res.json({ success: true, token: 'local', user: { id: 'local-user', email: 'local' } }));
router.post('/register', (req, res) => res.json({ success: true, token: 'local', user: { id: 'local-user', email: 'local' } }));
router.post('/logout',   (req, res) => res.json({ success: true }));
router.get('/me',        (req, res) => res.json({ success: true, user: { id: 'local-user', email: 'local' } }));

module.exports = router;
