import React, { useEffect, useState } from 'react';
import { useAppDispatch } from '../hooks/useAppDispatch';
import { useAppSelector } from '../hooks/useAppSelector';
import { fetchIssues } from '../store/slices/issuesSlice';
import { Users, Heart, MessageCircle, TrendingUp, Award, Star } from 'lucide-react';
import VoteButton from '../components/VoteButton';
import CommentSection from '../components/CommentSection';

const CommunitySupport: React.FC = () => {
  const dispatch = useAppDispatch();
  const { issues, isLoading } = useAppSelector((state) => state.issues);
  const [sortBy, setSortBy] = useState<'votes' | 'recent' | 'trending'>('votes');
  const [selectedCategory, setSelectedCategory] = useState('all');

  // Mock issues with community data
  const mockCommunityIssues = [
    {
      id: 1,
      title: "Pothole on MG Road",
      description: "Large pothole causing traffic issues near Cubbon Park metro station. Multiple vehicles have been damaged.",
      category: "roads",
      status: "open",
      latitude: 12.9716,
      longitude: 77.5946,
      location: "MG Road, Bengaluru",
      votes: 45,
      comments: 12,
      createdAt: "2024-01-15T10:30:00Z",
      author: "Rajesh Kumar",
      trending: true,
      hasVoted: false,
      commentsList: [
        {
          id: "1",
          author: "Priya Sharma",
          content: "I saw this pothole yesterday too. It's getting worse with the recent rains. My car's tire got damaged because of this.",
          timestamp: "2024-01-15T14:30:00Z"
        },
        {
          id: "2", 
          author: "Amit Kumar",
          content: "This is exactly near the bus stop. Many people are facing issues. BBMP should fix this urgently.",
          timestamp: "2024-01-15T16:45:00Z"
        }
      ]
    },
    {
      id: 2,
      title: "Broken Street Light - Safety Concern",
      description: "Street light not working on Brigade Road for over a week, creating safety concerns for pedestrians.",
      category: "lighting",
      status: "in_progress",
      latitude: 12.9698,
      longitude: 77.6205,
      location: "Brigade Road, Bengaluru",
      votes: 32,
      comments: 8,
      createdAt: "2024-01-14T15:45:00Z",
      author: "Priya Sharma",
      trending: false,
      hasVoted: true,
      commentsList: [
        {
          id: "3",
          author: "Vikram Singh",
          content: "This has been reported to BBMP. They said they will fix it within 3 days. Let's see if they keep their promise.",
          timestamp: "2024-01-14T18:30:00Z"
        }
      ]
    },
    {
      id: 3,
      title: "Garbage Overflow Crisis",
      description: "Multiple garbage bins overflowing near Koramangala 5th Block. Urgent attention needed for health concerns.",
      category: "waste",
      status: "open",
      latitude: 12.9352,
      longitude: 77.6245,
      location: "Koramangala 5th Block, Bengaluru",
      votes: 67,
      comments: 23,
      createdAt: "2024-01-13T09:15:00Z",
      author: "Amit Patel",
      trending: true,
      hasVoted: false
    },
    {
      id: 4,
      title: "Water Pipe Burst Emergency",
      description: "Major water pipe leak causing road flooding in Indiranagar. Water wastage and traffic disruption.",
      category: "water",
      status: "open",
      latitude: 12.9719,
      longitude: 77.6412,
      location: "Indiranagar, Bengaluru",
      votes: 89,
      comments: 34,
      createdAt: "2024-01-12T14:20:00Z",
      author: "Sneha Reddy",
      trending: true,
      hasVoted: false
    }
  ];

  const displayIssues = issues.length > 0 ? issues : mockCommunityIssues;

  useEffect(() => {
    dispatch(fetchIssues());
  }, [dispatch]);

  const getCategoryIcon = (category: string) => {
    switch (category) {
      case 'roads': return '🛣️';
      case 'lighting': return '💡';
      case 'waste': return '🗑️';
      case 'water': return '💧';
      case 'vandalism': return '🚫';
      default: return '📍';
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'open': return 'bg-red-100 text-red-800';
      case 'in_progress': return 'bg-yellow-100 text-yellow-800';
      case 'resolved': return 'bg-green-100 text-green-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const sortedIssues = [...displayIssues].sort((a, b) => {
    switch (sortBy) {
      case 'votes':
        return b.votes - a.votes;
      case 'recent':
        return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
      case 'trending':
        return (b.trending ? 1 : 0) - (a.trending ? 1 : 0) || b.votes - a.votes;
      default:
        return 0;
    }
  });

  const filteredIssues = selectedCategory === 'all' 
    ? sortedIssues 
    : sortedIssues.filter(issue => issue.category === selectedCategory);

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-gradient-to-r from-purple-600 to-blue-600 text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <div className="text-center">
            <div className="flex justify-center mb-4">
              <div className="w-16 h-16 bg-white/20 rounded-full flex items-center justify-center">
                <Users className="w-8 h-8 text-white" />
              </div>
            </div>
            <h1 className="text-4xl font-bold mb-4">Community Support</h1>
            <p className="text-xl text-purple-100 max-w-2xl mx-auto">
              Other citizens can upvote issues, add comments, and provide additional evidence to strengthen reports
            </p>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Community Stats */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <div className="bg-white p-6 rounded-xl shadow-lg">
            <div className="flex items-center">
              <div className="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center">
                <Heart className="w-6 h-6 text-purple-600" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Total Votes</p>
                <p className="text-2xl font-bold text-gray-900">
                  {displayIssues.reduce((sum, issue) => sum + issue.votes, 0)}
                </p>
              </div>
            </div>
          </div>
          
          <div className="bg-white p-6 rounded-xl shadow-lg">
            <div className="flex items-center">
              <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
                <MessageCircle className="w-6 h-6 text-blue-600" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Comments</p>
                <p className="text-2xl font-bold text-gray-900">
                  {displayIssues.reduce((sum, issue) => sum + (issue.comments || 0), 0)}
                </p>
              </div>
            </div>
          </div>
          
          <div className="bg-white p-6 rounded-xl shadow-lg">
            <div className="flex items-center">
              <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center">
                <TrendingUp className="w-6 h-6 text-green-600" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Trending</p>
                <p className="text-2xl font-bold text-gray-900">
                  {displayIssues.filter(issue => issue.trending).length}
                </p>
              </div>
            </div>
          </div>
          
          <div className="bg-white p-6 rounded-xl shadow-lg">
            <div className="flex items-center">
              <div className="w-12 h-12 bg-yellow-100 rounded-lg flex items-center justify-center">
                <Users className="w-6 h-6 text-yellow-600" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Active Citizens</p>
                <p className="text-2xl font-bold text-gray-900">1,247</p>
              </div>
            </div>
          </div>
        </div>

        {/* Filters and Sorting */}
        <div className="bg-white rounded-xl shadow-lg p-6 mb-8">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between space-y-4 md:space-y-0">
            <div className="flex items-center space-x-4">
              <h3 className="text-lg font-semibold text-gray-900">Community Issues</h3>
              <select
                value={selectedCategory}
                onChange={(e) => setSelectedCategory(e.target.value)}
                className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-purple-500"
              >
                <option value="all">All Categories</option>
                <option value="roads">Roads</option>
                <option value="lighting">Lighting</option>
                <option value="waste">Waste Management</option>
                <option value="water">Water</option>
                <option value="vandalism">Vandalism</option>
              </select>
            </div>
            
            <div className="flex items-center space-x-2">
              <span className="text-sm text-gray-600">Sort by:</span>
              <div className="flex space-x-1">
                {[
                  { key: 'votes', label: 'Most Voted', icon: Heart },
                  { key: 'trending', label: 'Trending', icon: TrendingUp },
                  { key: 'recent', label: 'Recent', icon: Star }
                ].map(({ key, label, icon: Icon }) => (
                  <button
                    key={key}
                    onClick={() => setSortBy(key as any)}
                    className={`flex items-center space-x-1 px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                      sortBy === key
                        ? 'bg-purple-100 text-purple-700'
                        : 'text-gray-600 hover:bg-gray-100'
                    }`}
                  >
                    <Icon className="w-4 h-4" />
                    <span>{label}</span>
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Issues List */}
        {isLoading ? (
          <div className="text-center py-12">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-600 mx-auto"></div>
            <p className="text-gray-600 mt-4">Loading community issues...</p>
          </div>
        ) : (
          <div className="space-y-6">
            {filteredIssues.map((issue) => (
              <div key={issue.id} className="bg-white rounded-xl shadow-lg overflow-hidden hover:shadow-xl transition-shadow">
                <div className="p-6">
                  <div className="flex items-start space-x-4">
                    {/* Vote Button */}
                    <div className="flex-shrink-0">
                      <VoteButton
                        issueId={issue.id}
                        votes={issue.votes}
                        hasVoted={issue.hasVoted}
                      />
                    </div>
                    
                    {/* Issue Content */}
                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between mb-3">
                        <div className="flex items-center space-x-3">
                          <span className="text-2xl">{getCategoryIcon(issue.category)}</span>
                          <div>
                            <h3 className="text-xl font-semibold text-gray-900 mb-1">
                              {issue.title}
                              {issue.trending && (
                                <span className="ml-2 inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-orange-100 text-orange-800">
                                  <TrendingUp className="w-3 h-3 mr-1" />
                                  Trending
                                </span>
                              )}
                            </h3>
                            <p className="text-sm text-gray-500">
                              Reported by {issue.author} • {new Date(issue.createdAt).toLocaleDateString()}
                            </p>
                          </div>
                        </div>
                        
                        <span className={`inline-flex px-3 py-1 rounded-full text-sm font-medium ${getStatusColor(issue.status)}`}>
                          {issue.status.replace('_', ' ')}
                        </span>
                      </div>
                      
                      <p className="text-gray-700 mb-4 leading-relaxed">{issue.description}</p>
                      
                      <div className="flex items-center justify-between">
                        <div className="flex items-center space-x-4 text-sm text-gray-500">
                          <span className="flex items-center space-x-1">
                            <MessageCircle className="w-4 h-4" />
                            <span>{issue.comments || 0} comments</span>
                          </span>
                          <span>📍 {issue.location}</span>
                        </div>
                        
                        <div className="flex items-center space-x-2">
                          <VoteButton
                            issueId={issue.id}
                            votes={issue.votes}
                            hasVoted={issue.hasVoted}
                            variant="compact"
                          />
                          <CommentSection
                            issueId={issue.id}
                            comments={issue.commentsList || []}
                            onAddComment={(comment) => {
                              console.log('New comment for issue', issue.id, ':', comment);
                            }}
                          />
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Community Guidelines */}
        <div className="mt-12 bg-white rounded-xl shadow-lg p-8">
          <h3 className="text-2xl font-bold text-gray-900 mb-6">How Community Support Works</h3>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="text-center">
              <div className="w-16 h-16 bg-purple-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <Heart className="w-8 h-8 text-purple-600" />
              </div>
              <h4 className="text-lg font-semibold text-gray-900 mb-2">Upvote Issues</h4>
              <p className="text-gray-600">
                Support issues that matter to you by upvoting. Higher votes get more attention from authorities.
              </p>
            </div>
            
            <div className="text-center">
              <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <MessageCircle className="w-8 h-8 text-blue-600" />
              </div>
              <h4 className="text-lg font-semibold text-gray-900 mb-2">Add Comments</h4>
              <p className="text-gray-600">
                Provide additional information, photos, or evidence to strengthen issue reports.
              </p>
            </div>
            
            <div className="text-center">
              <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <Award className="w-8 h-8 text-green-600" />
              </div>
              <h4 className="text-lg font-semibold text-gray-900 mb-2">Earn Points</h4>
              <p className="text-gray-600">
                Get points for participating in the community. Upvote, comment, and help resolve issues.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CommunitySupport;
