const AuditLog = require('../models/AuditLog');

// GET /api/audit-logs?targetType=&targetId=&page=&limit=
exports.listAuditLogs = async (req, res, next) => {
  try {
    const { targetType, targetId, page = 1, limit = 20 } = req.query;
    const filter = {};
    if (targetType) filter.targetType = targetType;
    if (targetId) filter.targetId = targetId;

    const logs = await AuditLog.find(filter)
      .populate('actor', 'fullName email avatarUrl')
      .sort({ createdAt: -1 })
      .skip((Number(page) - 1) * Number(limit))
      .limit(Number(limit));

    const total = await AuditLog.countDocuments(filter);

    res.json({ logs, total, page: Number(page), limit: Number(limit) });
  } catch (err) {
    next(err);
  }
};
