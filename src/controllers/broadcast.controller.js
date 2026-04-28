const BroadcastService = require('../services/broadcast.service');
const { sendSuccess } = require('../utils/response.util');

/**
 * Public endpoint: GET /api/content/live/:teacherId
 * Optional query: ?subject=maths
 *
 * Returns live content for the given teacher.
 * teacherId can be a UUID or a number (e.g., 1, 2, 3 → 1st, 2nd, 3rd teacher)
 */
const getLiveContent = async (req, res) => {
  try {
    const { teacherId } = req.params;
    const { subject } = req.query;

    const result = await BroadcastService.getLiveContent(teacherId, subject || null);

    // Always return 200 — per spec, no content returns a message, not an error
    return sendSuccess(res, result, result.available ? 'Live content retrieved' : 'No content available');
  } catch (err) {
    return sendSuccess(res, { available: false, message: 'No content available' }, 'No content available');
  }
};

module.exports = { getLiveContent };
