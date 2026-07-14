import React, { useEffect } from 'react';
import { useAppDispatch } from '../hooks/useAppDispatch';
import { useAppSelector } from '../hooks/useAppSelector';
import { fetchLeaderboard } from '../store/slices/gamificationSlice';
import { Trophy, Medal, Award, Star, Users } from 'lucide-react';

const LeaderboardSimple: React.FC = () => {
  const dispatch = useAppDispatch();
  const { leaderboard, isLoading } = useAppSelector((state) => state.gamification);
  
  // Mock leaderboard data
  const mockLeaderboard = [
    { id: '1', name: 'Rajesh Kumar', points: 1250, rank: 1, badge: '🏆' },
    { id: '2', name: 'Priya Sharma', points: 980, rank: 2, badge: '🥈' },
    { id: '3', name: 'Amit Patel', points: 875, rank: 3, badge: '🥉' },
    { id: '4', name: 'Sneha Reddy', points: 720, rank: 4, badge: '⭐' },
    { id: '5', name: 'Vikram Singh', points: 650, rank: 5, badge: '⭐' },
    { id: '6', name: 'Anita Gupta', points: 580, rank: 6, badge: '⭐' },
    { id: '7', name: 'Ravi Krishnan', points: 520, rank: 7, badge: '⭐' },
    { id: '8', name: 'Meera Joshi', points: 480, rank: 8, badge: '⭐' },
    { id: '9', name: 'Suresh Nair', points: 420, rank: 9, badge: '⭐' },
    { id: '10', name: 'Kavya Menon', points: 380, rank: 10, badge: '⭐' }
  ];

  const displayLeaderboard = leaderboard.length > 0 ? leaderboard : mockLeaderboard;

  useEffect(() => {
    dispatch(fetchLeaderboard());
  }, [dispatch]);

  const getRankIcon = (rank: number) => {
    switch (rank) {
      case 1:
        return <Trophy className="w-6 h-6 text-yellow-500" />;
      case 2:
        return <Medal className="w-6 h-6 text-gray-400" />;
      case 3:
        return <Award className="w-6 h-6 text-amber-600" />;
      default:
        return <Star className="w-6 h-6 text-blue-500" />;
    }
  };

  const getRankColor = (rank: number) => {
    switch (rank) {
      case 1:
        return 'bg-gradient-to-r from-yellow-400 to-yellow-600 text-white';
      case 2:
        return 'bg-gradient-to-r from-gray-300 to-gray-500 text-white';
      case 3:
        return 'bg-gradient-to-r from-amber-400 to-amber-600 text-white';
      default:
        return 'bg-white border border-gray-200';
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-gradient-to-r from-blue-600 to-purple-600 text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <div className="text-center">
            <div className="flex justify-center mb-4">
              <div className="w-16 h-16 bg-white/20 rounded-full flex items-center justify-center">
                <Trophy className="w-8 h-8 text-white" />
              </div>
            </div>
            <h1 className="text-4xl font-bold mb-4">Community Leaderboard</h1>
            <p className="text-xl text-blue-100 max-w-2xl mx-auto">
              Celebrating our most active citizens making Bengaluru better
            </p>
          </div>
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <div className="bg-white p-6 rounded-xl shadow-lg">
            <div className="flex items-center">
              <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
                <Users className="w-6 h-6 text-blue-600" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Active Citizens</p>
                <p className="text-2xl font-bold text-gray-900">{displayLeaderboard.length}</p>
              </div>
            </div>
          </div>
          
          <div className="bg-white p-6 rounded-xl shadow-lg">
            <div className="flex items-center">
              <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center">
                <Star className="w-6 h-6 text-green-600" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Total Points</p>
                <p className="text-2xl font-bold text-gray-900">
                  {displayLeaderboard.reduce((sum, user) => sum + user.points, 0).toLocaleString()}
                </p>
              </div>
            </div>
          </div>
          
          <div className="bg-white p-6 rounded-xl shadow-lg">
            <div className="flex items-center">
              <div className="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center">
                <Trophy className="w-6 h-6 text-purple-600" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Top Score</p>
                <p className="text-2xl font-bold text-gray-900">
                  {displayLeaderboard[0]?.points.toLocaleString() || '0'}
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Leaderboard */}
        <div className="bg-white rounded-xl shadow-lg overflow-hidden">
          <div className="px-6 py-4 border-b border-gray-200">
            <h2 className="text-xl font-semibold text-gray-900">Top Contributors</h2>
            <p className="text-gray-600">Citizens making the biggest impact in our community</p>
          </div>
          
          {isLoading ? (
            <div className="p-8 text-center">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
              <p className="text-gray-600 mt-4">Loading leaderboard...</p>
            </div>
          ) : (
            <div className="divide-y divide-gray-200">
              {displayLeaderboard.map((user, index) => (
                <div
                  key={user.id}
                  className={`p-6 flex items-center justify-between hover:bg-gray-50 transition-colors ${
                    index < 3 ? 'bg-gradient-to-r from-blue-50 to-purple-50' : ''
                  }`}
                >
                  <div className="flex items-center space-x-4">
                    <div className={`w-12 h-12 rounded-full flex items-center justify-center font-bold text-lg ${getRankColor(user.rank)}`}>
                      {user.rank <= 3 ? getRankIcon(user.rank) : user.rank}
                    </div>
                    <div>
                      <h3 className="text-lg font-semibold text-gray-900">{user.name}</h3>
                      <p className="text-gray-600">Rank #{user.rank}</p>
                    </div>
                  </div>
                  
                  <div className="text-right">
                    <div className="flex items-center space-x-2">
                      <span className="text-2xl">{user.badge}</span>
                      <div>
                        <p className="text-2xl font-bold text-gray-900">{user.points.toLocaleString()}</p>
                        <p className="text-sm text-gray-600">points</p>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* How Points Work */}
        <div className="mt-8 bg-white rounded-xl shadow-lg p-6">
          <h3 className="text-xl font-semibold text-gray-900 mb-4">How to Earn Points</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="flex items-center space-x-3">
              <div className="w-8 h-8 bg-green-100 rounded-full flex items-center justify-center">
                <span className="text-green-600 font-bold">+10</span>
              </div>
              <span className="text-gray-700">Report a civic issue</span>
            </div>
            <div className="flex items-center space-x-3">
              <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center">
                <span className="text-blue-600 font-bold">+5</span>
              </div>
              <span className="text-gray-700">Upvote an issue</span>
            </div>
            <div className="flex items-center space-x-3">
              <div className="w-8 h-8 bg-purple-100 rounded-full flex items-center justify-center">
                <span className="text-purple-600 font-bold">+25</span>
              </div>
              <span className="text-gray-700">Issue gets resolved</span>
            </div>
            <div className="flex items-center space-x-3">
              <div className="w-8 h-8 bg-yellow-100 rounded-full flex items-center justify-center">
                <span className="text-yellow-600 font-bold">+15</span>
              </div>
              <span className="text-gray-700">Add helpful comment</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default LeaderboardSimple;
