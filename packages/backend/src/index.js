import express from 'express';
import cors from 'cors';
import morgan from 'morgan';
import dotenv from 'dotenv';
import authRouter from './routes/auth.js';
import issuesRouter from './routes/issues.js';
import leaderboardRouter from './routes/leaderboard.js';
import adminRouter from './routes/admin.js';
import { initDb } from './db.js';

dotenv.config();

const app = express();
app.use(cors());
app.use(express.json({ limit: '5mb' }));
app.use(morgan('dev'));

app.use('/api', authRouter);
app.use('/api', issuesRouter);
app.use('/api', leaderboardRouter);
app.use('/api', adminRouter);

app.get('/health', (_req, res) => {
	res.json({ ok: true, service: 'cityzen-backend' });
});

const port = Number(process.env.PORT) || 4000;
try {
	await initDb();
	console.log('Database initialized successfully');
} catch (err) {
	console.error('Database initialization failed:', err.message);
	console.error('Full error:', err);
	
	// Don't exit - continue without database for now
	console.log('Continuing without database connection...');
}

app.listen(port, () => {
	console.log('Backend listening on ' + port);
});
