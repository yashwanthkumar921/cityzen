import { mockIssues } from '../data/mockIssues.js';

// Mock API responses
const mockApiResponses = {
  '/issues': {
    method: 'GET',
    response: { ok: true, issues: mockIssues }
  },
  '/auth/login': {
    method: 'POST',
    response: { 
      ok: true, 
      token: 'mock-jwt-token', 
      user: { id: '1', name: 'Admin User', email: 'admin@cityzen.com' }
    }
  },
  '/auth/register': {
    method: 'POST',
    response: { 
      ok: true, 
      token: 'mock-jwt-token', 
      user: { id: '2', name: 'New User', email: 'user@cityzen.com' }
    }
  },
  '/user/points': {
    method: 'GET',
    response: { ok: true, points: 150 }
  },
  '/user/badges': {
    method: 'GET',
    response: { 
      ok: true, 
      badges: [
        {
          id: 'first_report',
          name: 'First Reporter',
          description: 'Submit your first civic issue report',
          icon: '🎯',
          unlockedAt: '2024-01-15T10:30:00Z'
        }
      ]
    }
  },
  '/leaderboard': {
    method: 'GET',
    response: {
      ok: true,
      leaderboard: [
        { id: '1', name: 'John Doe', points: 250, rank: 1, badge: '🏆' },
        { id: '2', name: 'Jane Smith', points: 200, rank: 2, badge: '🥈' },
        { id: '3', name: 'Bob Johnson', points: 150, rank: 3, badge: '🥉' },
        { id: '4', name: 'Alice Brown', points: 100, rank: 4 },
        { id: '5', name: 'Charlie Wilson', points: 75, rank: 5 }
      ]
    }
  }
};

// Mock API interceptor
export const mockApiInterceptor = {
  intercept: (url, options = {}) => {
    const endpoint = url.replace('http://localhost:4000/api', '');
    const mockResponse = mockApiResponses[endpoint];
    
    if (mockResponse && mockResponse.method === (options.method || 'GET')) {
      return Promise.resolve(mockResponse.response);
    }
    
    // Handle dynamic endpoints like /issues/:id
    if (endpoint.startsWith('/issues/') && options.method === 'PUT') {
      const issueId = endpoint.split('/')[2];
      return Promise.resolve({
        ok: true,
        message: `Issue ${issueId} updated successfully`
      });
    }
    
    // Default mock response for unhandled endpoints
    return Promise.resolve({
      ok: false,
      error: `Mock API: Endpoint ${endpoint} not implemented`
    });
  }
};

export default mockApiResponses;
