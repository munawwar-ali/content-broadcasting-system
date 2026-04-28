const { sendError } = require('../utils/response.util');

const validateLogin = (req, res, next) => {
  const { email, password } = req.body;
  const errors = [];

  if (!email || typeof email !== 'string') errors.push('Email is required.');
  else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) errors.push('Invalid email format.');

  if (!password || typeof password !== 'string') errors.push('Password is required.');
  else if (password.length < 6) errors.push('Password must be at least 6 characters.');

  if (errors.length) return sendError(res, 'Validation failed', 400, errors);
  next();
};

const validateRegister = (req, res, next) => {
  const { name, email, password, role } = req.body;
  const errors = [];

  if (!name || name.trim().length < 2) errors.push('Name must be at least 2 characters.');
  if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) errors.push('Valid email is required.');
  if (!password || password.length < 6) errors.push('Password must be at least 6 characters.');
  if (!role || !['principal', 'teacher'].includes(role)) errors.push('Role must be principal or teacher.');

  if (errors.length) return sendError(res, 'Validation failed', 400, errors);
  next();
};

const validateContentUpload = (req, res, next) => {
  const { title, subject, start_time, end_time } = req.body;
  const errors = [];

  if (!title || title.trim().length < 2) errors.push('Title is required (min 2 chars).');
  if (!subject || subject.trim().length < 1) errors.push('Subject is required.');

  if (start_time && isNaN(Date.parse(start_time))) errors.push('start_time must be a valid ISO date.');
  if (end_time && isNaN(Date.parse(end_time))) errors.push('end_time must be a valid ISO date.');
  if (start_time && end_time && new Date(start_time) >= new Date(end_time)) {
    errors.push('end_time must be after start_time.');
  }

  if (errors.length) return sendError(res, 'Validation failed', 400, errors);
  next();
};

const validateApproval = (req, res, next) => {
  const { status, rejection_reason } = req.body;
  const errors = [];

  if (!status || !['approved', 'rejected'].includes(status)) {
    errors.push('Status must be approved or rejected.');
  }
  if (status === 'rejected' && (!rejection_reason || rejection_reason.trim().length < 3)) {
    errors.push('Rejection reason is required when rejecting content.');
  }

  if (errors.length) return sendError(res, 'Validation failed', 400, errors);
  next();
};

module.exports = { validateLogin, validateRegister, validateContentUpload, validateApproval };
