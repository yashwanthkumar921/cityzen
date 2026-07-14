import { Router } from 'express';
import multer from 'multer';
import cloudinary, { ensureCloudinary } from '../config/cloudinary.js';
import { query } from '../db.js';
import { v4 as uuidv4 } from 'uuid';

const router = Router();
const upload = multer({ storage: multer.memoryStorage(), limits: { fileSize: 5 * 1024 * 1024 } });

router.get('/issues', async (req, res) => {
	try {
		const { status, category } = req.query;
		let sql = `
			SELECT 
				i.id, i.user_id, i.title, i.category, i.description, i.status, 
				i.latitude, i.longitude, i.location, i.image_url, i.votes, i.created_at,
				u.name as author,
				COUNT(c.id) as comment_count
			FROM issues i
			LEFT JOIN users u ON i.user_id = u.id
			LEFT JOIN comments c ON i.id = c.issue_id
		`;
		const params = [];
		const clauses = [];
		if (status) { params.push(status); clauses.push(`i.status=$${params.length}`); }
		if (category) { params.push(category); clauses.push(`i.category=$${params.length}`); }
		if (clauses.length) sql += ' WHERE ' + clauses.join(' AND ');
		sql += ' GROUP BY i.id, u.name ORDER BY i.created_at DESC LIMIT 200';
		const result = await query(sql, params);
		res.json({ ok: true, issues: result.rows });
	} catch (err) {
		console.error(err);
		res.status(500).json({ ok: false, error: 'list_failed' });
	}
});

router.get('/issues/:id', async (req, res) => {
	try {
		const result = await query('SELECT id, user_id, category, description, status, latitude, longitude, image_url, votes, created_at FROM issues WHERE id=$1', [req.params.id]);
		if (!result.rowCount) return res.status(404).json({ ok: false, error: 'not_found' });
		res.json({ ok: true, issue: result.rows[0] });
	} catch (err) {
		console.error(err);
		res.status(500).json({ ok: false, error: 'get_failed' });
	}
});

router.post('/issues', upload.single('image'), async (req, res) => {
	try {
		const { userId, title, category, description, latitude, longitude, location } = req.body || {};
		if (!category || !title) return res.status(400).json({ ok: false, error: 'missing_required_fields' });
		let imageUrl;
		const hasCloudinary = !!(process.env.CLOUDINARY_CLOUD_NAME && process.env.CLOUDINARY_API_KEY && process.env.CLOUDINARY_API_SECRET);
		if (req.file && hasCloudinary) {
			const base64 = req.file.buffer.toString('base64');
			const dataUrl = `data:${req.file.mimetype};base64,${base64}`;
			const cld = ensureCloudinary();
			const result = await cld.uploader.upload(dataUrl, { folder: 'cityzen/issues' });
			imageUrl = result.secure_url;
		} else if (req.file && !hasCloudinary) {
			console.warn('Image provided but Cloudinary env vars are missing. Skipping upload.');
		}
		const id = uuidv4();
		await query(
			'INSERT INTO issues (id, user_id, title, category, description, status, latitude, longitude, location, image_url) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10)',
			[id, userId || null, title, category, description || null, 'open', latitude ? Number(latitude) : null, longitude ? Number(longitude) : null, location || null, imageUrl || null]
		);
		
		// Award points for reporting an issue (10 points)
		if (userId) {
			await query('UPDATE users SET points = COALESCE(points, 0) + 10 WHERE id = $1', [userId]);
			console.log(`Awarded 10 points to user ${userId} for reporting issue`);
		}
		
		res.status(201).json({ ok: true, id, imageUrl });
	} catch (err) {
		console.error(err);
		res.status(500).json({ ok: false, error: 'create_failed' });
	}
});

// Vote on an issue
router.post('/issues/:id/vote', async (req, res) => {
	try {
		const { id } = req.params;
		const { userId } = req.body;
		
		if (!userId) {
			return res.status(400).json({ ok: false, error: 'user_id_required' });
		}
		
		// Check if user already voted
		const existingVote = await query('SELECT id FROM votes WHERE user_id = $1 AND issue_id = $2', [userId, id]);
		if (existingVote.rowCount > 0) {
			return res.status(400).json({ ok: false, error: 'already_voted' });
		}
		
		// Add vote record
		await query('INSERT INTO votes (user_id, issue_id) VALUES ($1, $2)', [userId, id]);
		
		// Update vote count
		await query('UPDATE issues SET votes = COALESCE(votes, 0) + 1 WHERE id = $1', [id]);
		
		// Award points for voting (5 points to voter, 1 point to issue creator)
		await query('UPDATE users SET points = COALESCE(points, 0) + 5 WHERE id = $1', [userId]);
		
		// Award 1 point to the issue creator
		const issueResult = await query('SELECT user_id FROM issues WHERE id = $1', [id]);
		if (issueResult.rowCount > 0 && issueResult.rows[0].user_id) {
			await query('UPDATE users SET points = COALESCE(points, 0) + 1 WHERE id = $1', [issueResult.rows[0].user_id]);
		}
		
		console.log(`Awarded 5 points to voter ${userId} and 1 point to issue creator`);
		res.json({ ok: true, message: 'Vote recorded' });
	} catch (err) {
		console.error(err);
		res.status(500).json({ ok: false, error: 'vote_failed' });
	}
});

// Update issue status (Admin only)
router.put('/issues/:id', async (req, res) => {
	try {
		const { id } = req.params;
		const { status } = req.body;
		
		if (!status) {
			return res.status(400).json({ ok: false, error: 'missing_status' });
		}
		
		// Get the current issue to check if it's being resolved
		const currentIssue = await query('SELECT status, user_id FROM issues WHERE id = $1', [id]);
		
		await query('UPDATE issues SET status = $1 WHERE id = $2', [status, id]);
		
		// Award 25 points to issue creator when issue gets resolved
		if (status === 'resolved' && currentIssue.rowCount > 0) {
			const issueCreatorId = currentIssue.rows[0].user_id;
			const previousStatus = currentIssue.rows[0].status;
			
			// Only award points if status changed from non-resolved to resolved
			if (previousStatus !== 'resolved' && issueCreatorId) {
				await query('UPDATE users SET points = COALESCE(points, 0) + 25 WHERE id = $1', [issueCreatorId]);
				console.log(`Awarded 25 points to user ${issueCreatorId} for issue resolution`);
			}
		}
		
		res.json({ ok: true, message: 'Issue updated' });
	} catch (err) {
		console.error(err);
		res.status(500).json({ ok: false, error: 'update_failed' });
	}
});

// Get comments for an issue
router.get('/issues/:id/comments', async (req, res) => {
	try {
		const { id } = req.params;
		const result = await query(`
			SELECT c.id, c.content, c.created_at, u.name as author
			FROM comments c
			LEFT JOIN users u ON c.user_id = u.id
			WHERE c.issue_id = $1
			ORDER BY c.created_at ASC
		`, [id]);
		res.json({ ok: true, comments: result.rows });
	} catch (err) {
		console.error(err);
		res.status(500).json({ ok: false, error: 'comments_fetch_failed' });
	}
});

// Add comment to an issue
router.post('/issues/:id/comments', async (req, res) => {
	try {
		const { id } = req.params;
		const { userId, content } = req.body;
		
		if (!userId || !content) {
			return res.status(400).json({ ok: false, error: 'missing_required_fields' });
		}
		
		const commentId = uuidv4();
		await query(
			'INSERT INTO comments (id, user_id, issue_id, content) VALUES ($1, $2, $3, $4)',
			[commentId, userId, id, content]
		);
		
		// Award 15 points for adding a helpful comment
		await query('UPDATE users SET points = COALESCE(points, 0) + 15 WHERE id = $1', [userId]);
		console.log(`Awarded 15 points to user ${userId} for adding a comment`);
		
		// Get the created comment with user info
		const result = await query(`
			SELECT c.id, c.content, c.created_at, u.name as author
			FROM comments c
			LEFT JOIN users u ON c.user_id = u.id
			WHERE c.id = $1
		`, [commentId]);
		
		res.status(201).json({ ok: true, comment: result.rows[0] });
	} catch (err) {
		console.error(err);
		res.status(500).json({ ok: false, error: 'comment_create_failed' });
	}
});

export default router;
