import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { apiClient } from '../../config/api.js';

const initialState = {
  userPoints: 0,
  userBadges: [],
  leaderboard: [],
  availableBadges: [
    {
      id: 'first_report',
      name: 'First Reporter',
      description: 'Submit your first civic issue report',
      icon: '🎯',
    },
    {
      id: 'pothole_patroller',
      name: 'Pothole Patroller',
      description: 'Report 5 pothole issues',
      icon: '🛣️',
    },
    {
      id: 'community_champion',
      name: 'Community Champion',
      description: 'Earn 100 points from community engagement',
      icon: '🏆',
    },
    {
      id: 'lighting_hero',
      name: 'Lighting Hero',
      description: 'Report 3 streetlight issues',
      icon: '💡',
    },
    {
      id: 'waste_warrior',
      name: 'Waste Warrior',
      description: 'Report 3 waste management issues',
      icon: '♻️',
    },
  ],
  isLoading: false,
  error: null,
};

// Async thunks
export const fetchUserPoints = createAsyncThunk(
  'gamification/fetchUserPoints',
  async (_, { rejectWithValue }) => {
    try {
      const response = await apiClient.get('/user/points');
      if (response.ok) {
        return response.points;
      } else {
        return rejectWithValue(response.error || 'Failed to fetch points');
      }
    } catch (error) {
      return rejectWithValue('Failed to fetch points');
    }
  }
);

export const fetchUserBadges = createAsyncThunk(
  'gamification/fetchUserBadges',
  async (_, { rejectWithValue }) => {
    try {
      const response = await apiClient.get('/user/badges');
      if (response.ok) {
        return response.badges;
      } else {
        return rejectWithValue(response.error || 'Failed to fetch badges');
      }
    } catch (error) {
      return rejectWithValue('Failed to fetch badges');
    }
  }
);

export const fetchLeaderboard = createAsyncThunk(
  'gamification/fetchLeaderboard',
  async (_, { rejectWithValue }) => {
    try {
      console.log('Fetching leaderboard from API...');
      const response = await apiClient.get('/leaderboard');
      if (response.ok) {
        console.log('Leaderboard fetched:', response.leaderboard);
        return response.leaderboard;
      } else {
        console.error('Leaderboard API error:', response.error);
        return rejectWithValue(response.error || 'Failed to fetch leaderboard');
      }
    } catch (error) {
      console.error('Leaderboard fetch error:', error);
      return rejectWithValue('Failed to fetch leaderboard');
    }
  }
);

export const awardPoints = createAsyncThunk(
  'gamification/awardPoints',
  async (points, { rejectWithValue }) => {
    try {
      const response = await apiClient.post('/user/award-points', { points });
      if (response.ok) {
        return response.newTotal;
      } else {
        return rejectWithValue(response.error || 'Failed to award points');
      }
    } catch (error) {
      return rejectWithValue('Failed to award points');
    }
  }
);

const gamificationSlice = createSlice({
  name: 'gamification',
  initialState,
  reducers: {
    addLocalPoints: (state, action) => {
      state.userPoints += action.payload;
    },
    unlockBadge: (state, action) => {
      const badge = { ...action.payload, unlockedAt: new Date().toISOString() };
      state.userBadges.push(badge);
    },
    clearError: (state) => {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      // Fetch user points
      .addCase(fetchUserPoints.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(fetchUserPoints.fulfilled, (state, action) => {
        state.isLoading = false;
        state.userPoints = action.payload;
      })
      .addCase(fetchUserPoints.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload;
      })
      // Fetch user badges
      .addCase(fetchUserBadges.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(fetchUserBadges.fulfilled, (state, action) => {
        state.isLoading = false;
        state.userBadges = action.payload;
      })
      .addCase(fetchUserBadges.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload;
      })
      // Fetch leaderboard
      .addCase(fetchLeaderboard.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(fetchLeaderboard.fulfilled, (state, action) => {
        state.isLoading = false;
        state.leaderboard = action.payload;
      })
      .addCase(fetchLeaderboard.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload;
      })
      // Award points
      .addCase(awardPoints.fulfilled, (state, action) => {
        state.userPoints = action.payload;
      });
  },
});

export const { addLocalPoints, unlockBadge, clearError } = gamificationSlice.actions;
export default gamificationSlice.reducer;
