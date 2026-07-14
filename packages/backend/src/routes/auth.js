import { Router } from 'express';
import { query } from '../db.js';
import { v4 as uuidv4 } from 'uuid';
import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';

const router = Router();

const jwtSecret = process.env.JWT_SECRET || 'dev_secret_change_me';

router.post('/auth/register', async (req, res) => {
	try {
		console.log('Registration attempt:', req.body);
		const { email, password, name } = req.body || {};
		if (!email || !password) return res.status(400).json({ ok: false, error: 'missing_fields' });
		
		console.log('Checking existing user for email:', email);
		const existing = await query('SELECT id FROM users WHERE email=$1', [email]);
		console.log('Existing user check result:', existing.rowCount);
		
		if (existing.rowCount) return res.status(409).json({ ok: false, error: 'email_in_use' });
		
		const passwordHash = await bcrypt.hash(password, 10);
		const id = uuidv4();
		
		console.log('Creating new user with ID:', id);
		await query('INSERT INTO users (id, email, password_hash, name) VALUES ($1,$2,$3,$4)', [id, email, passwordHash, name || null]);
		
		const token = jwt.sign({ sub: id, email }, jwtSecret, { expiresIn: '7d' });
		const user = { id, email, name: name || null };
		
		console.log('Registration successful for:', email);
		res.status(201).json({ ok: true, token, user });
	} catch (err) {
		console.error('Registration error:', err);
		res.status(500).json({ ok: false, error: 'register_failed' });
	}
});

router.post('/auth/login', async (req, res) => {
	try {
		console.log('Login attempt:', req.body);
		const { email, password } = req.body || {};
		if (!email || !password) return res.status(400).json({ ok: false, error: 'missing_fields' });
		
		console.log('Looking up user:', email);
		const userResult = await query('SELECT id, password_hash, name FROM users WHERE email=$1', [email]);
		console.log('User lookup result:', userResult.rowCount);
		
		if (!userResult.rowCount) {
			console.log('User not found for email:', email);
			return res.status(401).json({ ok: false, error: 'invalid_credentials' });
		}
		
		const { id, password_hash, name } = userResult.rows[0];
		console.log('Found user:', { id, name, hasPassword: !!password_hash });
		
		const ok = await bcrypt.compare(password, password_hash);
		console.log('Password comparison result:', ok);
		
		if (!ok) return res.status(401).json({ ok: false, error: 'invalid_credentials' });
		
		const token = jwt.sign({ sub: id, email }, jwtSecret, { expiresIn: '7d' });
		const user = { id, email, name };
		
		console.log('Login successful for:', email);
		res.json({ ok: true, token, user });
	} catch (err) {
		console.error('Login error:', err);
		res.status(500).json({ ok: false, error: 'login_failed' });
	}
});

// Test database connection and list users
router.get('/auth/test-db', async (req, res) => {
	try {
		console.log('Testing database connection...');
		const result = await query('SELECT COUNT(*) as user_count FROM users');
		const users = await query('SELECT email, name, created_at FROM users ORDER BY created_at DESC LIMIT 10');
		console.log('Database test result:', result.rows[0]);
		console.log('Recent users:', users.rows);
		res.json({ 
			ok: true, 
			userCount: result.rows[0].user_count, 
			recentUsers: users.rows,
			message: 'Database connection working' 
		});
	} catch (err) {
		console.error('Database test failed:', err);
		res.status(500).json({ ok: false, error: err.message });
	}
});

export default router;
