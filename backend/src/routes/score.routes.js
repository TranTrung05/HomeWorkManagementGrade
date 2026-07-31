const express = require('express');
const router = express.Router();
const scoreController = require('../controllers/score.controller');
const { authMiddleware } = require('../middleware/auth.middleware');

router.use(authMiddleware);

router.get('/classification-summary', scoreController.getClassificationSummary);
router.get('/', scoreController.listScores);
router.get('/:id', scoreController.getScore);
router.post('/', scoreController.createScore);
router.put('/:id', scoreController.updateScore);
router.delete('/:id', scoreController.deleteScore);

module.exports = router;
