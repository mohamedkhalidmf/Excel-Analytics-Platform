import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import api from '../../utils/axios';
import sessionManager from '../../utils/sessionManager';

// 🔹 Login
export const loginUser = createAsyncThunk('auth/loginUser', async (credentials, thunkAPI) => {
  try {
    console.log('🔐 Attempting login with:', { email: credentials.email, hasPassword: !!credentials.password });
    console.log('🌐 API Base URL:', api.defaults.baseURL);
    
    const res = await api.post('/auth/login', credentials);
    
    console.log('✅ Login response:', { status: res.status, success: res.data.success });
    
    // Store JWT token if provided
    if (res.data.token) {
      localStorage.setItem('token', res.data.token);
      console.log('💾 Token stored in localStorage');
    }
    
    // Clear any previous auth failures since login succeeded
    sessionManager.clearAuthFailure();
    
    return res.data.user; // backend returns { success, message, user, token }
  } catch (err) {
    console.error('❌ Login error:', {
      status: err.response?.status,
      message: err.response?.data?.message,
      url: err.config?.url,
      baseURL: err.config?.baseURL
    });
    return thunkAPI.rejectWithValue(err.response?.data?.message || 'Login failed');
  }
});

// 🔹 Register (notice: no cookie, no auto-login)
export const registerUser = createAsyncThunk('auth/registerUser', async (credentials, thunkAPI) => {
  try {
    const res = await api.post('/auth/register', credentials);
    return res.data.message; // we only care about success message
  } catch (err) {
    return thunkAPI.rejectWithValue(err.response?.data?.message || 'Registration failed');
  }
});

// 🔹 Logout
export const logoutUser = createAsyncThunk('auth/logoutUser', async (_, thunkAPI) => {
  try {
    await api.post('/auth/logout');
    
    // Clear JWT token from localStorage
    localStorage.removeItem('token');
    
    return true;
  } catch (err) {
    // Clear token even if logout request fails
    localStorage.removeItem('token');
    return thunkAPI.rejectWithValue(err.response?.data?.message || 'Logout failed');
  }
});

// 🔹 Fetch current user (if cookie valid)
export const fetchMe = createAsyncThunk('auth/fetchMe', async (_, thunkAPI) => {
  try {
    const res = await api.get('/auth/me');
    return res.data.user;
  } catch {
    return thunkAPI.rejectWithValue('Not authenticated');
  }
});

// 🔹 Check session (check if user is authenticated) - LOOP PREVENTION
export const checkSession = createAsyncThunk('auth/checkSession', async (_, thunkAPI) => {
  // Get current state to prevent multiple simultaneous calls
  const currentState = thunkAPI.getState();
  if (currentState.auth.loading) {
    return thunkAPI.rejectWithValue('Already checking session');
  }

  // Check if we have a JWT token first
  const token = localStorage.getItem('token');
  if (!token) {
    sessionManager.clearSession();
    return thunkAPI.rejectWithValue('No authentication token');
  }

  // Don't check if we recently failed authentication (prevents loops)
  if (sessionManager.hasRecentAuthFailure()) {
    return thunkAPI.rejectWithValue('Not authenticated');
  }

  // Use cached session if valid and recent (prevents unnecessary API calls)
  if (sessionManager.hasValidSession() && !sessionManager.shouldCheckSession()) {
    const cachedSession = sessionManager.getSession();
    return cachedSession.user;
  }

  try {
    const res = await api.get('/auth/me');
    sessionManager.setSession(res.data.user);
    sessionManager.clearAuthFailure();
    return res.data.user;
  } catch (err) {
    // Clear invalid session data
    sessionManager.clearSession();
    localStorage.removeItem('token');
    
    // Mark failure to prevent immediate retries (loop prevention)
    if (err.response?.status === 403 || err.response?.status === 401) {
      sessionManager.markAuthFailure();
      return thunkAPI.rejectWithValue('Not authenticated');
    }
    
    return thunkAPI.rejectWithValue('Session check failed');
  }
});



// Initialize state from session storage
const getInitialState = () => {
  const cachedSession = sessionManager.getSession();
  return {
    user: sessionManager.hasValidSession() ? cachedSession?.user : null,
    loading: false,
    error: null,
    message: null,
  };
};

const authSlice = createSlice({
  name: 'auth',
  initialState: getInitialState(),
  reducers: {
    logoutLocal: (state) => {
      state.user = null;
      state.error = null;
      state.message = null;
      sessionManager.clearSession();
      // Clear JWT token from localStorage
      localStorage.removeItem('token');
    },
  },
  extraReducers: (builder) => {
  builder
    // Login
    .addCase(loginUser.pending, (state) => {
      state.loading = true;
      state.error = null;
    })
    .addCase(loginUser.fulfilled, (state, action) => {
      state.loading = false;
      state.user = action.payload;
      sessionManager.setSession(action.payload);
    })
    .addCase(loginUser.rejected, (state, action) => {
      state.loading = false;
      state.error = action.payload;
    })

    // Register (NO user update here)
    .addCase(registerUser.pending, (state) => {
      state.loading = true;
      state.error = null;
    })
    .addCase(registerUser.fulfilled, (state, action) => {
      state.loading = false;
      state.message = action.payload;
    })
    .addCase(registerUser.rejected, (state, action) => {
      state.loading = false;
      state.error = action.payload;
    })

    // Logout
    .addCase(logoutUser.fulfilled, (state) => {
      state.user = null;
      sessionManager.clearSession();
    })

    // FetchMe
    .addCase(fetchMe.pending, (state) => {
      state.loading = true;
      state.error = null;
    })
    .addCase(fetchMe.fulfilled, (state, action) => {
      state.loading = false;
      state.user = action.payload;
    })
    .addCase(fetchMe.rejected, (state) => {
      state.loading = false;
      state.user = null;
    })

    // CheckSession
    .addCase(checkSession.pending, (state) => {
      state.loading = true;
      state.error = null;
    })
    .addCase(checkSession.fulfilled, (state, action) => {
      state.loading = false;
      state.user = action.payload;
      state.error = null;
    })
    .addCase(checkSession.rejected, (state, action) => {
      state.loading = false;
      state.user = null;
      // Don't set error for expected authentication failures
      if (action.payload !== 'Not authenticated') {
        state.error = action.payload;
      }
    });
  }

});

export const { logoutLocal } = authSlice.actions;
export default authSlice.reducer;
