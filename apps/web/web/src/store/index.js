import { configureStore } from '@reduxjs/toolkit';
import authReducer from './slices/authSlice.js';
import issuesReducer from './slices/issuesSlice.js';
import uiReducer from './slices/uiSlice.js';
import gamificationReducer from './slices/gamificationSlice.js';

export const store = configureStore({
  reducer: {
    auth: authReducer,
    issues: issuesReducer,
    ui: uiReducer,
    gamification: gamificationReducer,
  },
});

export default store;
