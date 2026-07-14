import { Router } from 'express';
import { query } from '../db.js';
import { requireAuth, requireAdmin } from '../middleware/auth.js';

const router = Router();

router.get('/admin/issues', requireAuth, requireAdmin, async (_req, res) => {
	try {
		const result = await query('SELECT id, user_id, category, description, status, latitude, longitude, image_url, created_at FROM issues ORDER BY created_at DESC LIMIT 500', []);
		res.json({ ok: true, issues: result.rows });
	} catch (err) {
		console.error(err);
		res.status(500).json({ ok: false, error: 'list_failed' });
	}
});

router.patch('/admin/issues/:id/status', requireAuth, requireAdmin, async (req, res) => {
	try {
		const { status } = req.body || {};
		if (!status) return res.status(400).json({ ok: false, error: 'missing_status' });
		const result = await query('UPDATE issues SET status=$1 WHERE id=$2 RETURNING id, status', [status, req.params.id]);
		if (!result.rowCount) return res.status(404).json({ ok: false, error: 'not_found' });
		res.json({ ok: true, issue: result.rows[0] });
	} catch (err) {
		console.error(err);
		res.status(500).json({ ok: false, error: 'update_failed' });
	}
});

export default router;
