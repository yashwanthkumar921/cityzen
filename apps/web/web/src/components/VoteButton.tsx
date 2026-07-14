import React, { useState } from 'react';
import { ChevronUp, Heart } from 'lucide-react';
import { useAppDispatch } from '../hooks/useAppDispatch';
import { addNotification } from '../store/slices/uiSlice';

interface VoteButtonProps {
  issueId: string | number;
  votes: number;
  hasVoted?: boolean;
  variant?: 'default' | 'compact';
  className?: string;
}

const VoteButton: React.FC<VoteButtonProps> = ({ 
  issueId, 
  votes, 
  hasVoted = false, 
  variant = 'default',
  className = '' 
}) => {
  const dispatch = useAppDispatch();
  const [isVoting, setIsVoting] = useState(false);
  const [localVotes, setLocalVotes] = useState(votes);
  const [localHasVoted, setLocalHasVoted] = useState(hasVoted);

  const handleVote = async (e: React.MouseEvent) => {
    e.stopPropagation(); // Prevent triggering parent click events
    
    if (isVoting || localHasVoted) return;
    
    setIsVoting(true);
    
    try {
      // Optimistic update
      setLocalVotes(prev => prev + 1);
      setLocalHasVoted(true);
      
      // Make real API call to vote
      const response = await fetch(`http://localhost:4000/api/issues/${issueId}/vote`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token') || ''}`
        },
        body: JSON.stringify({ 
          userId: localStorage.getItem('userId') || 'demo-user' 
        })
      });
      
      const data = await response.json();
      if (!data.ok) {
        throw new Error(data.error || 'Vote failed');
      }
      
      // Show success notification
      dispatch(addNotification({
        type: 'success',
        title: 'Vote Recorded',
        message: 'Thank you for supporting this issue!',
      }));
      
    } catch (error) {
      // Revert optimistic update on error
      setLocalVotes(prev => prev - 1);
      setLocalHasVoted(false);
      
      dispatch(addNotification({
        type: 'error',
        title: 'Vote Failed',
        message: 'Unable to record your vote. Please try again.',
      }));
    } finally {
      setIsVoting(false);
    }
  };

  if (variant === 'compact') {
    return (
      <button
        onClick={handleVote}
        disabled={isVoting || localHasVoted}
        className={`flex items-center space-x-1 px-2 py-1 rounded-full text-xs transition-all transform hover:scale-105 ${
        localHasVoted 
          ? 'bg-blue-100 text-blue-700 cursor-not-allowed' 
          : 'bg-gray-100 text-gray-600 hover:bg-blue-50 hover:text-blue-600'
      } ${isVoting ? 'animate-pulse' : ''} ${className}`}
      >
        <Heart className={`w-3 h-3 ${localHasVoted ? 'fill-current' : ''}`} />
        <span>{localVotes}</span>
      </button>
    );
  }

  return (
    <button
      onClick={handleVote}
      disabled={isVoting || localHasVoted}
      className={`flex flex-col items-center justify-center p-3 rounded-lg border-2 transition-all transform hover:scale-105 ${
        localHasVoted
          ? 'border-blue-500 bg-blue-50 text-blue-700 cursor-not-allowed'
          : 'border-gray-200 bg-white text-gray-600 hover:border-blue-300 hover:bg-blue-50 hover:text-blue-600'
      } ${isVoting ? 'opacity-50 animate-pulse' : ''} ${className}`}
    >
      <ChevronUp className={`w-6 h-6 mb-1 ${isVoting ? 'animate-bounce' : ''}`} />
      <span className="text-sm font-semibold">{localVotes}</span>
      <span className="text-xs">
        {localHasVoted ? 'Voted' : 'Vote'}
      </span>
    </button>
  );
};

export default VoteButton;
