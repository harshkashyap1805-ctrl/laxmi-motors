import jwt from 'jsonwebtoken';
import { env } from '../config/env.js';
import { findAdminById } from '../services/store.js';

export function signAdminToken(admin) {
  return jwt.sign(
    {
      sub: String(admin._id),
      email: admin.email,
      role: admin.role || 'owner',
    },
    env.JWT_SECRET,
    { expiresIn: env.JWT_EXPIRES_IN }
  );
}

export async function requireAdmin(req, res, next) {
  try {
    const authHeader = req.headers.authorization || '';
    const token = authHeader.startsWith('Bearer ') ? authHeader.slice(7).trim() : '';
    if (!token) {
      return res.status(401).json({ error: 'Authentication required.' });
    }
    const decoded = jwt.verify(token, env.JWT_SECRET);
    const admin = await findAdminById(decoded.sub);
    if (!admin) {
      return res.status(401).json({ error: 'Admin account no longer exists.' });
    }
    req.admin = admin;
    next();
  } catch (err) {
    return res.status(401).json({ error: 'Invalid or expired authentication token.' });
  }
}
