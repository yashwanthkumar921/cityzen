import React, { useEffect } from 'react';
import { useAppDispatch } from '../hooks/useAppDispatch';
import { useAppSelector as useSelector } from '../hooks/useAppSelector';
import { fetchLeaderboard, fetchUserPoints, fetchUserBadges } from '../store/slices/gamificationSlice';
import { Link } from 'react-router-dom';

const Leaderboard: React.FC = () => {
  const dispatch = useAppDispatch();
  const { leaderboard, userPoints, userBadges, availableBadges, isLoading } = useSelector((state) => state.gamification);
  const { user } = useSelector((state) => state.auth);

  useEffect(() => {
    dispatch(fetchLeaderboard());
    if (user) {
      dispatch(fetchUserPoints());
      dispatch(fetchUserBadges());
    }
  }, [dispatch, user]);

  const getUserRank = () => {
    if (!user) return null;
    const userEntry = leaderboard.find(entry => entry.id === user.id);
    return userEntry?.rank || null;
  };

  const getProgressToNextBadge = () => {
    const unlockedBadgeIds = userBadges.map(badge => badge.id);
    const nextBadge = availableBadges.find(badge => !unlockedBadgeIds.includes(badge.id));
    return nextBadge;
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
      {/* Navigation */}
      <nav className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-16">
            <div className="flex items-center">
              <Link to="/" className="flex items-center space-x-2">
                <div className="w-8 h-8 bg-gradient-to-r from-blue-600 to-purple-600 rounded-lg flex items-center justify-center">
                  <span className="text-white font-bold text-sm">C</span>
                </div>
                <span className="text-xl font-bold text-gray-900">CityZen</span>
              </Link>
            </div>
            <div className="flex items-center space-x-4">
              <Link to="/map" className="text-gray-600 hover:text-gray-900 px-3 py-2 rounded-md text-sm font-medium">
                Map
              </Link>
              <Link to="/report" className="text-gray-600 hover:text-gray-900 px-3 py-2 rounded-md text-sm font-medium">
                Report
              </Link>
              <Link to="/leaderboard" className="text-blue-600 px-3 py-2 rounded-md text-sm font-medium">
                Leaderboard
              </Link>
            </div>
          </div>
        </div>
      </nav>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold text-gray-900 mb-4">Community Leaderboard</h1>
          <p className="text-xl text-gray-600">See how you rank among Bengaluru's civic champions</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* User Stats Card */}
          {user && (
            <div className="lg:col-span-1">
              <div className="bg-white rounded-xl shadow-lg p-6 mb-6">
                <h3 className="text-lg font-semibold text-gray-900 mb-4">Your Stats</h3>
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <span className="text-gray-600">Points</span>
                    <span className="text-2xl font-bold text-blue-600">{userPoints}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-gray-600">Rank</span>
                    <span className="text-xl font-semibold text-purple-600">
                      {getUserRank() ? `#${getUserRank()}` : 'Unranked'}
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-gray-600">Badges</span>
                    <span className="text-xl font-semibold text-green-600">{userBadges.length}</span>
                  </div>
                </div>
              </div>

              {/* Badges Section */}
              <div className="bg-white rounded-xl shadow-lg p-6">
                <h3 className="text-lg font-semibold text-gray-900 mb-4">Your Badges</h3>
                <div className="grid grid-cols-2 gap-3 mb-4">
                  {userBadges.map((badge) => (
                    <div key={badge.id} className="bg-gradient-to-r from-yellow-100 to-yellow-200 rounded-lg p-3 text-center">
                      <div className="text-2xl mb-1">{badge.icon}</div>
                      <div className="text-xs font-medium text-gray-800">{badge.name}</div>
                    </div>
                  ))}
                </div>
                
                {/* Next Badge */}
                {getProgressToNextBadge() && (
                  <div className="border-t pt-4">
                    <h4 className="text-sm font-medium text-gray-700 mb-2">Next Badge</h4>
                    <div className="bg-gray-100 rounded-lg p-3 text-center">
                      <div className="text-2xl mb-1 opacity-50">{getProgressToNextBadge()?.icon}</div>
                      <div className="text-xs font-medium text-gray-600">{getProgressToNextBadge()?.name}</div>
                      <div className="text-xs text-gray-500 mt-1">{getProgressToNextBadge()?.description}</div>
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Leaderboard */}
          <div className={user ? "lg:col-span-2" : "lg:col-span-3"}>
            <div className="bg-white rounded-xl shadow-lg overflow-hidden">
              <div className="px-6 py-4 bg-gradient-to-r from-blue-600 to-purple-600">
                <h3 className="text-xl font-semibold text-white">Top Citizens</h3>
              </div>
              
              {isLoading ? (
                <div className="p-8 text-center">
                  <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
                  <p className="text-gray-600 mt-4">Loading leaderboard...</p>
                </div>
              ) : (
                <div className="divide-y divide-gray-200">
                  {leaderboard.map((entry, index) => (
                    <div key={entry.id} className="px-6 py-4 flex items-center justify-between hover:bg-gray-50">
                      <div className="flex items-center space-x-4">
                        <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold ${
                          index === 0 ? 'bg-yellow-100 text-yellow-800' :
                          index === 1 ? 'bg-gray-100 text-gray-800' :
                          index === 2 ? 'bg-orange-100 text-orange-800' :
                          'bg-blue-100 text-blue-800'
                        }`}>
                          {entry.rank}
                        </div>
                        <div>
                          <div className="font-medium text-gray-900">{entry.name}</div>
                          {entry.badge && (
                            <div className="text-sm text-gray-500">{entry.badge}</div>
                          )}
                        </div>
                      </div>
                      <div className="text-right">
                        <div className="text-lg font-semibold text-gray-900">{entry.points}</div>
                        <div className="text-sm text-gray-500">points</div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Call to Action */}
        <div className="mt-12 text-center">
          <div className="bg-gradient-to-r from-blue-600 to-purple-600 rounded-xl p-8 text-white">
            <h3 className="text-2xl font-bold mb-4">Ready to Climb the Ranks?</h3>
            <p className="text-blue-100 mb-6">Report civic issues, engage with your community, and earn points to become Bengaluru's top civic champion!</p>
            <div className="space-x-4">
              <Link 
                to="/report" 
                className="bg-white text-blue-600 px-6 py-3 rounded-lg font-semibold hover:bg-blue-50 transition-colors inline-block"
              >
                Report an Issue
              </Link>
              <Link 
                to="/map" 
                className="border-2 border-white text-white px-6 py-3 rounded-lg font-semibold hover:bg-white hover:text-blue-600 transition-colors inline-block"
              >
                Explore Map
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Leaderboard;
