const express = require('express');
const router = express.Router();
const auditLogController = require('../controllers/auditLog.controller');
const { authMiddleware } = require('../middleware/auth.middleware');

router.use(authMiddleware);

router.get('/', auditLogController.listAuditLogs);

module.exports = router;
