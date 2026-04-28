const ContentService = require('../services/content.service');
const { sendSuccess, sendError, sendPaginated } = require('../utils/response.util');

// Teacher: Upload content
const uploadContent = async (req, res) => {
  try {
    const content = await ContentService.uploadContent(req.user.id, req.body, req.file);
    return sendSuccess(res, { content }, 'Content uploaded successfully and is pending approval.', 201);
  } catch (err) {
    return sendError(res, err.message, err.status || 500);
  }
};

// Teacher: View their own content
const getMyContent = async (req, res) => {
  try {
    const { status, subject, page, limit } = req.query;
    const result = await ContentService.getMyContent(req.user.id, {
      status,
      subject,
      page: parseInt(page) || 1,
      limit: parseInt(limit) || 20,
    });
    return sendPaginated(res, result, 'Your content retrieved');
  } catch (err) {
    return sendError(res, err.message, err.status || 500);
  }
};

// Principal: View all content
const getAllContent = async (req, res) => {
  try {
    const { status, subject, page, limit } = req.query;
    const result = await ContentService.getAllContent({
      status,
      subject,
      page: parseInt(page) || 1,
      limit: parseInt(limit) || 20,
    });
    return sendPaginated(res, result, 'All content retrieved');
  } catch (err) {
    return sendError(res, err.message, err.status || 500);
  }
};

// Principal: View pending content
const getPendingContent = async (req, res) => {
  try {
    const result = await ContentService.getPendingContent();
    return sendSuccess(res, result, 'Pending content retrieved');
  } catch (err) {
    return sendError(res, err.message, err.status || 500);
  }
};

// Principal: Approve or reject content
const approveOrReject = async (req, res) => {
  try {
    const content = await ContentService.approveOrReject(
      req.params.id,
      req.user.id,
      req.body
    );
    const msg = req.body.status === 'approved' ? 'Content approved.' : 'Content rejected.';
    return sendSuccess(res, { content }, msg);
  } catch (err) {
    return sendError(res, err.message, err.status || 500);
  }
};

// Shared: Get single content by ID
const getContentById = async (req, res) => {
  try {
    const content = await ContentService.getContentById(req.params.id);
    return sendSuccess(res, { content });
  } catch (err) {
    return sendError(res, err.message, err.status || 500);
  }
};

module.exports = { uploadContent, getMyContent, getAllContent, getPendingContent, approveOrReject, getContentById };
