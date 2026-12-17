const express = require('express');
const webhookController = require('../controllers/webhookController');

const router = express.Router();

// Meta WhatsApp Business Cloud API webhook verification & status callback
router.get('/whatsapp', webhookController.verifyWhatsAppWebhook);
router.post('/whatsapp', webhookController.handleWhatsAppWebhook);

module.exports = router;
