const express = require('express');
const router = express.Router();
const {
  uploadContent,
  getMyContent,
  getAllContent,
  getPendingContent,
  approveOrReject,
  getContentById,
} = require('../controllers/content.controller');
const { authenticate, authorize } = require('../middlewares/auth.middleware');
const { upload, handleUploadError } = require('../middlewares/upload.middleware');
const { validateContentUpload, validateApproval } = require('../middlewares/validation.middleware');

// ─── Teacher Routes ───────────────────────────────────────────────────────────

/**
 * @route  POST /api/content/upload
 * @desc   Teacher uploads new content
 * @access Private (teacher only)
 */
router.post(
  '/upload',
  authenticate,
  authorize('teacher'),
  upload.single('file'),
  handleUploadError,
  validateContentUpload,
  uploadContent
);

/**
 * @route  GET /api/content/my
 * @desc   Teacher views their own uploaded content
 * @access Private (teacher only)
 * @query  status, subject, page, limit
 */
router.get('/my', authenticate, authorize('teacher'), getMyContent);

// ─── Principal Routes ─────────────────────────────────────────────────────────

/**
 * @route  GET /api/content/all
 * @desc   Principal views all content
 * @access Private (principal only)
 * @query  status, subject, page, limit
 */
router.get('/all', authenticate, authorize('principal'), getAllContent);

/**
 * @route  GET /api/content/pending
 * @desc   Principal views all pending content
 * @access Private (principal only)
 */
router.get('/pending', authenticate, authorize('principal'), getPendingContent);

/**
 * @route  PATCH /api/content/:id/review
 * @desc   Principal approves or rejects content
 * @body   { status: 'approved'|'rejected', rejection_reason?: string }
 * @access Private (principal only)
 */
router.patch('/:id/review', authenticate, authorize('principal'), validateApproval, approveOrReject);

// ─── Shared Routes ─────────────────────────────────────────────────────────────

/**
 * @route  GET /api/content/:id
 * @desc   Get single content item by ID
 * @access Private (any authenticated user)
 */
router.get('/:id', authenticate, getContentById);

module.exports = router;
