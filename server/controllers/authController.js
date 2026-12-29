import bcrypt from 'bcryptjs';
import { signAdminToken } from '../middleware/auth.js';
import { findAdminByEmail, touchAdminLogin } from '../services/store.js';

export async function loginAdmin(req, res, next) {
  try {
    const { email, password } = req.body;
    const admin = await findAdminByEmail(email);
    if (!admin) {
      return res.status(401).json({ error: 'Invalid email or password.' });
    }
    const valid = await bcrypt.compare(password, admin.passwordHash);
    if (!valid) {
      return res.status(401).json({ error: 'Invalid email or password.' });
    }
    await touchAdminLogin(admin._id);
    const token = signAdminToken(admin);
    return res.json({
      token,
      admin: {
        id: admin._id,
        name: admin.name,
        email: admin.email,
        role: admin.role,
      },
    });
  } catch (err) {
    next(err);
  }
}

export async function getCurrentAdmin(req, res) {
  return res.json({ admin: req.admin });
}
