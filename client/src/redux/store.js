import { configureStore } from '@reduxjs/toolkit';
import authReducer from './slices/authSlice.js';
import leadReducer from './slices/leadsSlice.js';
import taskReducer from './slices/tasksSlice.js';
import analyticsReducer from './slices/analyticsSlice.js';
import usersReducer from './slices/usersSlice.js';
import notificationsReducer from './slices/notificationsSlice.js';

const store = configureStore({
  reducer: {
    auth: authReducer,
    leads: leadReducer,
    tasks: taskReducer,
    analytics: analyticsReducer,
    users: usersReducer,
    notifications: notificationsReducer,
  },
});

export default store;
