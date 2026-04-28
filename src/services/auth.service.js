const bcrypt = require('bcrypt');
const UserModel = require('../models/user.model');
const { generateToken } = require('../utils/jwt.util');

const SALT_ROUNDS = 10;

class AuthService {
  static async register({ name, email, password, role }) {
    const existing = await UserModel.findByEmail(email);
    if (existing) throw { status: 409, message: 'Email already registered.' };

    const passwordHash = await bcrypt.hash(password, SALT_ROUNDS);
    const user = await UserModel.create({ name, email, passwordHash, role });
    const token = generateToken({ id: user.id, role: user.role });

    return { user, token };
  }

  static async login({ email, password }) {
    const user = await UserModel.findByEmail(email);
    if (!user) throw { status: 401, message: 'Invalid email or password.' };

    const isMatch = await bcrypt.compare(password, user.password_hash);
    if (!isMatch) throw { status: 401, message: 'Invalid email or password.' };

    const token = generateToken({ id: user.id, role: user.role });

    const { password_hash, ...safeUser } = user;
    return { user: safeUser, token };
  }
}

module.exports = AuthService;
