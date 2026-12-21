const router = require('express').Router();
const Contact = require('../models/Contact');
router.post('/', async (req, res) => {
  const { name, email, phone, message } = req.body;
  if (!name || !email || !message) return res.status(400).json({ message: 'Name, email and message are required' });
  const contact = await Contact.create({ name, email, phone, message });
  res.status(201).json({ message: 'Thank you! Your enquiry has been received.', contact });
});
module.exports = router;
