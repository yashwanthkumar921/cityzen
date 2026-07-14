import jwt from 'jsonwebtoken';
import { query } from '../db.js';

const jwtSecret = process.env.JWT_SECRET || 'dev_secret_change_me';

export const requireAuth = async (req, res, next) => {
	try {
		const header = req.headers.authorization || '';
		const token = header.startsWith('Bearer ') ? header.slice(7) : null;
		if (!token) return res.status(401).json({ ok: false, error: 'unauthorized' });
		const payload = jwt.verify(token, jwtSecret);
		const user = await query('SELECT id, email, role FROM users WHERE id=$1', [payload.sub]);
		if (!user.rowCount) return res.status(401).json({ ok: false, error: 'unauthorized' });
		req.user = user.rows[0];
		next();
	} catch (err) {
		return res.status(401).json({ ok: false, error: 'unauthorized' });
	}
};

export const requireAdmin = (req, res, next) => {
	if (!req.user || req.user.role !== 'admin') return res.status(403).json({ ok: false, error: 'forbidden' });
	next();
};
