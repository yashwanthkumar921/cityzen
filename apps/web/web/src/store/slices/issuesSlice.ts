import { createSlice, createAsyncThunk, type PayloadAction } from '@reduxjs/toolkit';
import { apiClient } from '../../config/api';

interface Issue {
  id: string;
  title: string;
  description: string;
  category: string;
  location: string;
  latitude?: number;
  longitude?: number;
  status: 'open' | 'in_progress' | 'resolved';
  votes: number;
  images: string[];
  createdAt: string;
  updatedAt: string;
  userId: string;
}

interface IssuesState {
  issues: Issue[];
  selectedIssue: Issue | null;
  isLoading: boolean;
  error: string | null;
  filters: {
    category: string;
    status: string;
    location: string;
  };
}

const initialState: IssuesState = {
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
        return rejectWithValue(response.error || 'Failed to fetch issues');
      }
    } catch (error: any) {
      return rejectWithValue('Failed to fetch issues');
    }
  }
);

export const createIssue = createAsyncThunk(
  'issues/createIssue',
  async (issueData: any, { rejectWithValue }) => {
    try {
      const response = await apiClient.post('/issues', issueData);
      if (response.ok) {
        return response.issue;
      } else {
        return rejectWithValue(response.error || 'Failed to create issue');
      }
    } catch (error: any) {
      return rejectWithValue('Failed to create issue');
    }
  }
);

export const voteIssue = createAsyncThunk(
  'issues/voteIssue',
  async (issueId: string, { rejectWithValue }) => {
    try {
      const response = await apiClient.post(`/issues/${issueId}/vote`, {});
      if (response.ok) {
        return response;
      } else {
        return rejectWithValue(response.error || 'Failed to vote');
      }
    } catch (error: any) {
      return rejectWithValue('Failed to vote');
    }
  }
);

const issuesSlice = createSlice({
  name: 'issues',
  initialState,
  reducers: {
    setSelectedIssue: (state, action: PayloadAction<Issue | null>) => {
      state.selectedIssue = action.payload;
    },
    setFilters: (state, action: PayloadAction<Partial<IssuesState['filters']>>) => {
      state.filters = { ...state.filters, ...action.payload };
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
        state.error = null;
      })
      .addCase(fetchIssues.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
      })
      // Create issue
      .addCase(createIssue.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(createIssue.fulfilled, (state, action) => {
        state.isLoading = false;
        state.issues.unshift(action.payload);
        state.error = null;
      })
      .addCase(createIssue.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
      })
      // Vote issue
      .addCase(voteIssue.fulfilled, (state, action) => {
        const { issueId, votes } = action.payload;
        const issue = state.issues.find(i => i.id === issueId);
        if (issue) {
          issue.votes = votes;
        }
      });
  },
});

export const { setSelectedIssue, setFilters, clearError } = issuesSlice.actions;
export default issuesSlice.reducer;
