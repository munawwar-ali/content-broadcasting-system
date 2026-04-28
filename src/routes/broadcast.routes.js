const express = require('express');
const router = express.Router();
const { getLiveContent } = require('../controllers/broadcast.controller');
const { broadcastLimiter } = require('../middlewares/rateLimit.middleware');

/**
 * @route  GET /api/content/live/:teacherId
 * @desc   Public endpoint – returns currently live content for a teacher
 * @param  teacherId - UUID or integer index (1 = first teacher, 2 = second, etc.)
 * @query  subject (optional) – filter by subject e.g. ?subject=maths
 * @access Public (no auth required)
 *
 * Examples:
 *   GET /api/content/live/teacher-1
 *   GET /api/content/live/1
 *   GET /api/content/live/<uuid>
 *   GET /api/content/live/1?subject=maths
 */
router.get('/:teacherId', broadcastLimiter, getLiveContent);

module.exports = router;
