import React, { useState } from 'react';
import { MessageCircle, Send, User, Clock } from 'lucide-react';
import { useAppDispatch } from '../hooks/useAppDispatch';
import { addNotification } from '../store/slices/uiSlice';

interface Comment {
  id: string;
  author: string;
  content: string;
  timestamp: string;
  avatar?: string;
}

interface CommentSectionProps {
  issueId: string | number;
  comments: Comment[];
  onAddComment?: (comment: string) => void;
  className?: string;
}

const CommentSection: React.FC<CommentSectionProps> = ({ 
  issueId, 
  comments: initialComments = [], 
  onAddComment,
  className = '' 
}) => {
  const dispatch = useAppDispatch();
  const [comments, setComments] = useState<Comment[]>(initialComments);
  const [newComment, setNewComment] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showComments, setShowComments] = useState(false);

  const handleSubmitComment = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!newComment.trim() || isSubmitting) return;
    
    setIsSubmitting(true);
    
    try {
      // Make real API call to add comment
      const response = await fetch(`http://localhost:4000/api/issues/${issueId}/comments`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token') || ''}`
        },
        body: JSON.stringify({
          userId: localStorage.getItem('userId') || 'demo-user',
          content: newComment.trim()
        })
      });
      
      const data = await response.json();
      if (!data.ok) {
        throw new Error(data.error || 'Comment failed');
      }
      
      // Add the returned comment to the list
      const newCommentData: Comment = {
        id: data.comment.id,
        author: data.comment.author || 'Current User',
        content: data.comment.content,
        timestamp: data.comment.created_at,
      };
      
      setComments(prev => [...prev, newCommentData]);
      setNewComment('');
      
      // Call parent callback if provided
      if (onAddComment) {
        onAddComment(newComment.trim());
      }
      
      // Show success notification
      dispatch(addNotification({
        type: 'success',
        title: 'Comment Added',
        message: 'Your comment has been posted successfully!',
      }));
      
    } catch (error) {
      // Remove optimistic update on error
      setComments(prev => prev.slice(0, -1));
      
      dispatch(addNotification({
        type: 'error',
        title: 'Comment Failed',
        message: 'Unable to post your comment. Please try again.',
      }));
    } finally {
      setIsSubmitting(false);
    }
  };

  const formatTimestamp = (timestamp: string) => {
    const date = new Date(timestamp);
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffMins = Math.floor(diffMs / (1000 * 60));
    const diffHours = Math.floor(diffMs / (1000 * 60 * 60));
    const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));
    
    if (diffMins < 1) return 'Just now';
    if (diffMins < 60) return `${diffMins}m ago`;
    if (diffHours < 24) return `${diffHours}h ago`;
    if (diffDays < 7) return `${diffDays}d ago`;
    return date.toLocaleDateString();
  };

  return (
    <div className={`${className}`}>
      {/* Comment Toggle Button */}
      <button
        onClick={() => setShowComments(!showComments)}
        className="flex items-center space-x-2 px-3 py-2 rounded-lg bg-gray-100 hover:bg-gray-200 transition-colors text-sm font-medium text-gray-700"
      >
        <MessageCircle className="w-4 h-4" />
        <span>{comments.length} Comments</span>
        <span className={`transform transition-transform ${showComments ? 'rotate-180' : ''}`}>
          ↓
        </span>
      </button>

      {/* Comments Section */}
      {showComments && (
        <div className="mt-4 space-y-4">
          {/* Add Comment Form */}
          <form onSubmit={handleSubmitComment} className="bg-gray-50 rounded-lg p-4">
            <div className="flex items-start space-x-3">
              <div className="w-8 h-8 bg-blue-500 rounded-full flex items-center justify-center flex-shrink-0">
                <User className="w-4 h-4 text-white" />
              </div>
              <div className="flex-1">
                <textarea
                  value={newComment}
                  onChange={(e) => setNewComment(e.target.value)}
                  placeholder="Add a comment to provide additional information or evidence..."
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 resize-none"
                  rows={3}
                  disabled={isSubmitting}
                />
                <div className="flex justify-between items-center mt-2">
                  <span className="text-xs text-gray-500">
                    {newComment.length}/500 characters
                  </span>
                  <button
                    type="submit"
                    disabled={!newComment.trim() || isSubmitting}
                    className="flex items-center space-x-1 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors text-sm font-medium"
                  >
                    <Send className={`w-4 h-4 ${isSubmitting ? 'animate-pulse' : ''}`} />
                    <span>{isSubmitting ? 'Posting...' : 'Post Comment'}</span>
                  </button>
                </div>
              </div>
            </div>
          </form>

          {/* Comments List */}
          <div className="space-y-3">
            {comments.length === 0 ? (
              <div className="text-center py-8 text-gray-500">
                <MessageCircle className="w-12 h-12 mx-auto mb-3 text-gray-300" />
                <p className="text-sm">No comments yet. Be the first to comment!</p>
              </div>
            ) : (
              comments.map((comment) => (
                <div key={comment.id} className="bg-white rounded-lg p-4 border border-gray-200">
                  <div className="flex items-start space-x-3">
                    <div className="w-8 h-8 bg-gray-300 rounded-full flex items-center justify-center flex-shrink-0">
                      <User className="w-4 h-4 text-gray-600" />
                    </div>
                    <div className="flex-1">
                      <div className="flex items-center space-x-2 mb-1">
                        <span className="font-medium text-gray-900 text-sm">{comment.author}</span>
                        <span className="flex items-center space-x-1 text-xs text-gray-500">
                          <Clock className="w-3 h-3" />
                          <span>{formatTimestamp(comment.timestamp)}</span>
                        </span>
                      </div>
                      <p className="text-gray-700 text-sm leading-relaxed">{comment.content}</p>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>

          {/* Comment Guidelines */}
          <div className="bg-blue-50 rounded-lg p-3 border border-blue-200">
            <h4 className="text-sm font-medium text-blue-900 mb-2">💡 Comment Guidelines</h4>
            <ul className="text-xs text-blue-700 space-y-1">
              <li>• Provide additional details or evidence about the issue</li>
              <li>• Share photos or updates if you've seen the same problem</li>
              <li>• Be respectful and constructive in your feedback</li>
              <li>• Help strengthen the case for municipal action</li>
            </ul>
          </div>
        </div>
      )}
    </div>
  );
};

export default CommentSection;
