import { Router } from 'express';
import { query } from '../db.js';

const router = Router();

router.get('/leaderboard', async (req, res) => {
  try {
    console.log('Fetching leaderboard from database...');
    
    // Get users with their points, issue count, and badges
    const result = await query(`
      SELECT 
        u.id,
        u.name,
        u.email,
        COALESCE(u.points, 0) as points,
        COUNT(i.id) as issues_count,
        u.created_at
      FROM users u
      LEFT JOIN issues i ON u.id = i.user_id
      GROUP BY u.id, u.name, u.email, u.points, u.created_at
      ORDER BY COALESCE(u.points, 0) DESC, u.created_at ASC
      LIMIT 50
    `);
    
    // Add badges based on points and activity
    const leaderboard = result.rows.map((user, index) => {
      const badges = [];
      
      // Award badges based on points
      if (user.points >= 100) badges.push('Community Champion');
      if (user.points >= 50) badges.push('Active Reporter');
      if (user.issues_count >= 5) badges.push('Issue Hunter');
      if (user.issues_count >= 10) badges.push('Civic Hero');
      
      // Special badges for top positions
      if (index === 0 && user.points > 0) badges.push('Leaderboard King');
      if (index < 3 && user.points > 0) badges.push('Top Contributor');
      
      return {
        id: user.id,
        name: user.name || user.email.split('@')[0], // Use email prefix if no name
        email: user.email,
        points: parseInt(user.points),
        issues: parseInt(user.issues_count),
        badges: badges,
        rank: index + 1
      };
    });
    
    console.log(`Leaderboard fetched: ${leaderboard.length} users`);
    res.json({ ok: true, leaderboard });
  } catch (err) {
    console.error('Leaderboard error:', err);
    res.status(500).json({ ok: false, error: 'leaderboard_failed' });
  }
});

// Get user's current rank and stats
router.get('/leaderboard/user/:userId', async (req, res) => {
  try {
    const { userId } = req.params;
    
    const userStats = await query(`
      SELECT 
        u.id,
        u.name,
        u.email,
        COALESCE(u.points, 0) as points,
        COUNT(i.id) as issues_count
      FROM users u
      LEFT JOIN issues i ON u.id = i.user_id
      WHERE u.id = $1
      GROUP BY u.id, u.name, u.email, u.points
    `, [userId]);
    
    if (userStats.rowCount === 0) {
      return res.status(404).json({ ok: false, error: 'user_not_found' });
    }
    
    // Get user's rank
    const rankResult = await query(`
      SELECT COUNT(*) + 1 as rank
      FROM users u2
      WHERE COALESCE(u2.points, 0) > (
        SELECT COALESCE(points, 0) FROM users WHERE id = $1
      )
    `, [userId]);
    
    const user = userStats.rows[0];
    const rank = parseInt(rankResult.rows[0].rank);
    
    res.json({
      ok: true,
      user: {
        ...user,
        points: parseInt(user.points),
        issues: parseInt(user.issues_count),
        rank
      }
    });
  } catch (err) {
    console.error('User stats error:', err);
    res.status(500).json({ ok: false, error: 'user_stats_failed' });
  }
});

// Get user points
router.get('/user/points', async (req, res) => {
  try {
    // TODO: Add authentication middleware to get user ID
    const userId = req.headers.userid; // Temporary - should come from JWT
    if (!userId) {
      return res.json({ ok: true, points: 0 });
    }
    
    const result = await query('SELECT points FROM users WHERE id=$1', [userId]);
    const points = result.rowCount ? result.rows[0].points : 0;
    
    res.json({ ok: true, points });
  } catch (err) {
    console.error(err);
    res.status(500).json({ ok: false, error: 'points_failed' });
  }
});

// Award points to user
router.post('/user/award-points', async (req, res) => {
	try {
		const { points } = req.body;
		const userId = req.headers.userid; // Temporary - should come from JWT
		
		if (!userId || !points) {
			return res.status(400).json({ ok: false, error: 'missing_data' });
		}
		
		const result = await query(
			'UPDATE users SET points = points + $1 WHERE id = $2 RETURNING points',
			[points, userId]
		);
		
		const newTotal = result.rowCount ? result.rows[0].points : 0;
		res.json({ ok: true, newTotal });
	} catch (err) {
		console.error(err);
		res.status(500).json({ ok: false, error: 'award_failed' });
	}
});

// Get user badges (mock implementation)
router.get('/user/badges', async (req, res) => {
	try {
		const userId = req.headers.userid;
		if (!userId) {
			return res.json({ ok: true, badges: [] });
		}
		
		// Mock badges based on user activity
		const issueCount = await query('SELECT COUNT(*) FROM issues WHERE user_id=$1', [userId]);
		const count = parseInt(issueCount.rows[0].count);
		
		const badges = [];
		if (count >= 1) badges.push({ id: 'first_report', name: 'First Reporter', icon: '🎯', unlockedAt: new Date().toISOString() });
		if (count >= 5) badges.push({ id: 'community_champion', name: 'Community Champion', icon: '🏆', unlockedAt: new Date().toISOString() });
		
		res.json({ ok: true, badges });
	} catch (err) {
		console.error(err);
		res.status(500).json({ ok: false, error: 'badges_failed' });
	}
});

export default router;
