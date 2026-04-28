const AuthService = require('../services/auth.service');
const { sendSuccess, sendError } = require('../utils/response.util');

const register = async (req, res) => {
  try {
    const { user, token } = await AuthService.register(req.body);
    return sendSuccess(res, { user, token }, 'Registration successful', 201);
  } catch (err) {
    return sendError(res, err.message, err.status || 500);
  }
};

const login = async (req, res) => {
  try {
    const { user, token } = await AuthService.login(req.body);
    return sendSuccess(res, { user, token }, 'Login successful');
  } catch (err) {
    return sendError(res, err.message, err.status || 500);
  }
};

const me = async (req, res) => {
  return sendSuccess(res, { user: req.user }, 'Authenticated user');
};

module.exports = { register, login, me };
