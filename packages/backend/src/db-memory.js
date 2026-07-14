import { v4 as uuidv4 } from 'uuid';
import bcrypt from 'bcrypt';

// In-memory database for development
let users = [];
let issues = [];
let votes = [];
let comments = [];

// Simulate database query interface
export const query = async (sql, params = []) => {
  // Simple query parser for common operations
  const sqlLower = sql.toLowerCase().trim();
  
  if (sqlLower.includes('select') && sqlLower.includes('from users')) {
    if (sqlLower.includes('where email=')) {
      const email = params[0];
      const user = users.find(u => u.email === email);
      return { rows: user ? [user] : [], rowCount: user ? 1 : 0 };
    }
    return { rows: users, rowCount: users.length };
  }
  
  if (sqlLower.includes('insert into users')) {
    const [id, email, password_hash, name, role] = params;
    const user = { id, email, password_hash, name: name || null, role: role || 'user', points: 0, created_at: new Date() };
    users.push(user);
    return { rows: [user], rowCount: 1 };
  }
  
  if (sqlLower.includes('select') && sqlLower.includes('from issues')) {
    let filteredIssues = [...issues];
    
    // Apply filters
    if (sqlLower.includes('where')) {
      if (params.length > 0) {
        // Simple status/category filtering
        if (sqlLower.includes('status=')) {
          filteredIssues = filteredIssues.filter(i => i.status === params[0]);
        }
        if (sqlLower.includes('category=')) {
          const categoryParam = params.find(p => typeof p === 'string');
          filteredIssues = filteredIssues.filter(i => i.category === categoryParam);
        }
      }
    }
    
    // Add comment counts and author names
    const enrichedIssues = filteredIssues.map(issue => {
      const author = users.find(u => u.id === issue.user_id);
      const comment_count = comments.filter(c => c.issue_id === issue.id).length;
      return {
        ...issue,
        author: author?.name || 'Anonymous',
        comment_count: comment_count.toString()
      };
    });
    
    return { rows: enrichedIssues, rowCount: enrichedIssues.length };
  }
  
  if (sqlLower.includes('insert into issues')) {
    const [id, user_id, title, category, description, status, latitude, longitude, location, image_url] = params;
    const issue = {
      id, user_id, title, category, description, 
      status: status || 'open',
      latitude, longitude, location, image_url,
      votes: 0,
      created_at: new Date()
    };
    issues.push(issue);
    return { rows: [issue], rowCount: 1 };
  }
  
  if (sqlLower.includes('select') && sqlLower.includes('from votes')) {
    const [userId, issueId] = params;
    const vote = votes.find(v => v.user_id === userId && v.issue_id === issueId);
    return { rows: vote ? [vote] : [], rowCount: vote ? 1 : 0 };
  }
  
  if (sqlLower.includes('insert into votes')) {
    const [userId, issueId] = params;
    const vote = { id: uuidv4(), user_id: userId, issue_id: issueId, created_at: new Date() };
    votes.push(vote);
    return { rows: [vote], rowCount: 1 };
  }
  
  if (sqlLower.includes('update issues set votes')) {
    const issueId = params[0];
    const issue = issues.find(i => i.id === issueId);
    if (issue) {
      issue.votes = (issue.votes || 0) + 1;
    }
    return { rows: issue ? [issue] : [], rowCount: issue ? 1 : 0 };
  }
  
  if (sqlLower.includes('select') && sqlLower.includes('from comments')) {
    if (sqlLower.includes('where c.issue_id')) {
      const issueId = params[0];
      const issueComments = comments
        .filter(c => c.issue_id === issueId)
        .map(c => {
          const author = users.find(u => u.id === c.user_id);
          return { ...c, author: author?.name || 'Anonymous' };
        });
      return { rows: issueComments, rowCount: issueComments.length };
    }
    if (sqlLower.includes('where c.id')) {
      const commentId = params[0];
      const comment = comments.find(c => c.id === commentId);
      if (comment) {
        const author = users.find(u => u.id === comment.user_id);
        return { rows: [{ ...comment, author: author?.name || 'Anonymous' }], rowCount: 1 };
      }
    }
    return { rows: comments, rowCount: comments.length };
  }
  
  if (sqlLower.includes('insert into comments')) {
    const [id, user_id, issue_id, content] = params;
    const comment = { id, user_id, issue_id, content, created_at: new Date() };
    comments.push(comment);
    return { rows: [comment], rowCount: 1 };
  }
  
  if (sqlLower.includes('update issues set status')) {
    const [status, id] = params;
    const issue = issues.find(i => i.id === id);
    if (issue) {
      issue.status = status;
    }
    return { rows: issue ? [issue] : [], rowCount: issue ? 1 : 0 };
  }
  
  if (sqlLower.includes('count(*)')) {
    if (sqlLower.includes('from issues')) {
      return { rows: [{ count: issues.length.toString() }], rowCount: 1 };
    }
  }
  
  // Handle table creation and other DDL - just return success
  if (sqlLower.includes('create table') || sqlLower.includes('create extension') || sqlLower.includes('create index') || sqlLower.includes('alter table')) {
    return { rows: [], rowCount: 0 };
  }
  
  console.log('Unhandled query:', sql, params);
  return { rows: [], rowCount: 0 };
};

export const initDb = async () => {
  console.log('Initializing in-memory database...');
  
  // Create admin user
  const adminId = uuidv4();
  const adminPassword = await bcrypt.hash('admin123', 10);
  users.push({
    id: adminId,
    email: 'admin@cityzen.com',
    password_hash: adminPassword,
    name: 'Admin User',
    role: 'admin',
    points: 0,
    created_at: new Date()
  });
  
  // Create demo user
  const demoUserId = uuidv4();
  const demoPassword = await bcrypt.hash('demo123', 10);
  users.push({
    id: demoUserId,
    email: 'demo@cityzen.com',
    password_hash: demoPassword,
    name: 'Demo User',
    role: 'user',
    points: 50,
    created_at: new Date()
  });
  
  // Create demo issues
  const demoIssues = [
    {
      id: uuidv4(),
      user_id: demoUserId,
      title: 'Pothole on MG Road',
      description: 'Large pothole causing traffic issues near Cubbon Park metro station',
      category: 'roads',
      status: 'open',
      latitude: 12.9716,
      longitude: 77.5946,
      location: 'MG Road, Bengaluru',
      votes: 15,
      created_at: new Date()
    },
    {
      id: uuidv4(),
      user_id: demoUserId,
      title: 'Broken Street Light',
      description: 'Street light not working on Brigade Road, creating safety concerns',
      category: 'lighting',
      status: 'in_progress',
      latitude: 12.9698,
      longitude: 77.6205,
      location: 'Brigade Road, Bengaluru',
      votes: 8,
      created_at: new Date()
    },
    {
      id: uuidv4(),
      user_id: demoUserId,
      title: 'Garbage Overflow',
      description: 'Garbage bins overflowing near Koramangala 5th Block',
      category: 'waste',
      status: 'resolved',
      latitude: 12.9352,
      longitude: 77.6245,
      location: 'Koramangala 5th Block, Bengaluru',
      votes: 22,
      created_at: new Date()
    },
    {
      id: uuidv4(),
      user_id: demoUserId,
      title: 'Water Pipe Leak',
      description: 'Major water pipe leak causing road flooding in Indiranagar',
      category: 'water',
      status: 'open',
      latitude: 12.9719,
      longitude: 77.6412,
      location: 'Indiranagar, Bengaluru',
      votes: 31,
      created_at: new Date()
    }
  ];
  
  issues.push(...demoIssues);
  
  // Add some demo comments
  comments.push({
    id: uuidv4(),
    user_id: adminId,
    issue_id: demoIssues[0].id,
    content: 'This has been reported to BBMP. They will fix it within 3 days.',
    created_at: new Date()
  });
  
  console.log('In-memory database initialized with demo data');
  console.log(`Users: ${users.length}, Issues: ${issues.length}, Comments: ${comments.length}`);
};

export default { query, initDb };
