import { Pool } from 'pg';
import dotenv from 'dotenv';
import bcrypt from 'bcrypt';
import { v4 as uuidv4 } from 'uuid';

dotenv.config();

const pool = new Pool({
	host: process.env.DB_HOST || 'localhost',
	port: Number(process.env.DB_PORT) || 5432,
	database: process.env.DB_NAME || 'postgres', // Connect to default postgres database first
	user: process.env.DB_USER || 'postgres',
	password: process.env.DB_PASSWORD || 'root',
	max: 10,
});

export const query = (text, params) => pool.query(text, params);

export const initDb = async () => {
	console.log('Connecting to PostgreSQL database...');
	console.log('DB Config:', {
		host: process.env.DB_HOST,
		port: process.env.DB_PORT,
		database: process.env.DB_NAME,
		user: process.env.DB_USER
	});
	await pool.query(`CREATE EXTENSION IF NOT EXISTS postgis;`).catch(() => {});
	await pool.query(`
		CREATE TABLE IF NOT EXISTS users (
			id UUID PRIMARY KEY,
			email TEXT UNIQUE NOT NULL,
			password_hash TEXT NOT NULL,
			name TEXT,
			points INTEGER NOT NULL DEFAULT 0,
			role TEXT NOT NULL DEFAULT 'user',
			created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
		);
	`);
	// Ensure role column exists in case of prior table without it
	await pool.query(`ALTER TABLE users ADD COLUMN IF NOT EXISTS role TEXT NOT NULL DEFAULT 'user';`).catch(() => {});

	await pool.query(`
		CREATE TABLE IF NOT EXISTS issues (
			id UUID PRIMARY KEY,
			user_id UUID REFERENCES users(id) ON DELETE SET NULL,
			title TEXT,
			category TEXT NOT NULL,
			description TEXT,
			status TEXT NOT NULL DEFAULT 'open',
			latitude DOUBLE PRECISION,
			longitude DOUBLE PRECISION,
			location TEXT,
			image_url TEXT,
			votes INTEGER DEFAULT 0,
			created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
		);
	`);
	await pool.query(`CREATE INDEX IF NOT EXISTS idx_issues_status ON issues(status);`);

	// Create votes table
	await pool.query(`
		CREATE TABLE IF NOT EXISTS votes (
			id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
			user_id UUID REFERENCES users(id) ON DELETE CASCADE,
			issue_id UUID REFERENCES issues(id) ON DELETE CASCADE,
			created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
			UNIQUE(user_id, issue_id)
		);
	`);

	// Create comments table
	await pool.query(`
		CREATE TABLE IF NOT EXISTS comments (
			id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
			user_id UUID REFERENCES users(id) ON DELETE CASCADE,
			issue_id UUID REFERENCES issues(id) ON DELETE CASCADE,
			content TEXT NOT NULL,
			created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
		);
	`);

	// Optional: seed admin user
	if (process.env.ADMIN_EMAIL && process.env.ADMIN_PASSWORD) {
		const existing = await pool.query('SELECT id FROM users WHERE email=$1', [process.env.ADMIN_EMAIL]);
		if (!existing.rowCount) {
			const id = uuidv4();
			const passwordHash = await bcrypt.hash(process.env.ADMIN_PASSWORD, 10);
			await pool.query('INSERT INTO users (id, email, password_hash, name, role) VALUES ($1,$2,$3,$4,$5)', [id, process.env.ADMIN_EMAIL, passwordHash, 'Admin', 'admin']);
			console.log('Seeded admin user:', process.env.ADMIN_EMAIL);
		}
	}

	// Seed some demo data
	const issueCount = await pool.query('SELECT COUNT(*) FROM issues');
	if (parseInt(issueCount.rows[0].count) === 0) {
		console.log('Seeding demo issues...');
		
		// Create demo user
		const demoUserId = uuidv4();
		await pool.query('INSERT INTO users (id, email, password_hash, name) VALUES ($1,$2,$3,$4)', 
			[demoUserId, 'demo@cityzen.com', await bcrypt.hash('demo123', 10), 'Demo User']);
		
		// Create demo issues
		const demoIssues = [
			{
				id: uuidv4(),
				title: 'Pothole on MG Road',
				description: 'Large pothole causing traffic issues near Cubbon Park metro station',
				category: 'roads',
				latitude: 12.9716,
				longitude: 77.5946,
				location: 'MG Road, Bengaluru',
				votes: 15
			},
			{
				id: uuidv4(),
				title: 'Broken Street Light',
				description: 'Street light not working on Brigade Road, creating safety concerns',
				category: 'lighting',
				latitude: 12.9698,
				longitude: 77.6205,
				location: 'Brigade Road, Bengaluru',
				votes: 8
			},
			{
				id: uuidv4(),
				title: 'Garbage Overflow',
				description: 'Garbage bins overflowing near Koramangala 5th Block',
				category: 'waste',
				latitude: 12.9352,
				longitude: 77.6245,
				location: 'Koramangala 5th Block, Bengaluru',
				votes: 22
			}
		];

		for (const issue of demoIssues) {
			await pool.query(
				'INSERT INTO issues (id, user_id, title, category, description, latitude, longitude, location, votes) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9)',
				[issue.id, demoUserId, issue.title, issue.category, issue.description, issue.latitude, issue.longitude, issue.location, issue.votes]
			);
		}
		
		console.log('Demo data seeded successfully');
	}
};

export default { query, initDb };
