import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { apiClient } from '../../config/api.js';
import { mockIssues } from '../../data/mockIssues.js';

const initialState = {
  issues: [],
  selectedIssue: null,
  isLoading: false,
  error: null,
  filters: {
    category: 'all',
    status: 'all',
    location: '',
  },
};

// Async thunks
export const fetchIssues = createAsyncThunk(
  'issues/fetchIssues',
  async (_, { rejectWithValue }) => {
    try {
      const response = await apiClient.get('/issues');
      if (response.ok) {
        return response.issues;
      } else {
        throw new Error(response.error || 'Failed to fetch issues');
      }
    } catch (error) {
      console.error('API call failed:', error);
      throw error;
    }
  }
);

export const createIssue = createAsyncThunk(
  'issues/createIssue',
  async (issueData, { rejectWithValue }) => {
    try {
      const response = await apiClient.post('/issues', issueData);
      if (response.ok) {
        return response.issue;
      } else {
        return rejectWithValue(response.error || 'Failed to create issue');
      }
    } catch (error) {
      return rejectWithValue('Failed to create issue');
    }
  }
);

export const voteIssue = createAsyncThunk(
  'issues/voteIssue',
  async (issueId, { rejectWithValue }) => {
    try {
      const response = await apiClient.post(`/issues/${issueId}/vote`, {});
      if (response.ok) {
        return response;
      } else {
        return rejectWithValue(response.error || 'Failed to vote');
      }
    } catch (error) {
      return rejectWithValue('Failed to vote');
    }
  }
);

const issuesSlice = createSlice({
  name: 'issues',
  initialState,
  reducers: {
    setSelectedIssue: (state, action) => {
      state.selectedIssue = action.payload;
    },
    setFilter: (state, action) => {
      const { filterType, value } = action.payload;
      state.filters[filterType] = value;
    },
    clearFilters: (state) => {
      state.filters = {
        category: 'all',
        status: 'all',
        location: '',
      };
    },
    clearError: (state) => {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      // Fetch issues
      .addCase(fetchIssues.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(fetchIssues.fulfilled, (state, action) => {
        state.isLoading = false;
        state.issues = action.payload;
      })
      .addCase(fetchIssues.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload;
      })
      // Create issue
      .addCase(createIssue.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(createIssue.fulfilled, (state, action) => {
        state.isLoading = false;
        state.issues.unshift(action.payload);
      })
      .addCase(createIssue.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload;
      })
      // Vote issue
      .addCase(voteIssue.fulfilled, (state, action) => {
        const issueIndex = state.issues.findIndex(issue => issue.id === action.meta.arg);
        if (issueIndex !== -1) {
          state.issues[issueIndex].votes = (state.issues[issueIndex].votes || 0) + 1;
        }
      });
  },
});

export const { setSelectedIssue, setFilter, clearFilters, clearError } = issuesSlice.actions;
export default issuesSlice.reducer;
