import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import api from '../../api/axios';

// Lưu token vào localStorage
const saveToken = (token) => {
  localStorage.setItem('token', token);
};

// Lấy token từ localStorage
const getToken = () => {
  return localStorage.getItem('token');
};

// Xóa token
const removeToken = () => {
  localStorage.removeItem('token');
};

// Đăng ký
export const register = createAsyncThunk(
  'auth/register',
  async (userData, { rejectWithValue }) => {
    try {
      console.log('📤 Sending registration request to:', api.defaults.baseURL + '/auth/register');
      const response = await api.post('/auth/register', userData);
      saveToken(response.data.token);
      api.defaults.headers.common['Authorization'] = `Bearer ${response.data.token}`;
      console.log('✅ Registration successful');
      return response.data;
    } catch (error) {
      console.error('❌ Registration error:', error);
      const errorMessage = error.response?.data?.error || error.message || 'Đăng ký thất bại';
      console.error('Error details:', {
        message: error.message,
        code: error.code,
        response: error.response?.data,
        url: error.config?.url,
        baseURL: error.config?.baseURL
      });
      return rejectWithValue(errorMessage);
    }
  }
);

// Đăng nhập
export const login = createAsyncThunk(
  'auth/login',
  async ({ username, password }, { rejectWithValue }) => {
    try {
      console.log('📤 Sending login request to:', api.defaults.baseURL + '/auth/login');
      const response = await api.post('/auth/login', { username, password });
      saveToken(response.data.token);
      api.defaults.headers.common['Authorization'] = `Bearer ${response.data.token}`;
      console.log('✅ Login successful');
      return response.data;
    } catch (error) {
      console.error('❌ Login error:', error);
      const errorMessage = error.response?.data?.error || error.message || 'Đăng nhập thất bại';
      console.error('Error details:', {
        message: error.message,
        code: error.code,
        response: error.response?.data,
        url: error.config?.url,
        baseURL: error.config?.baseURL
      });
      return rejectWithValue(errorMessage);
    }
  }
);

// Lấy thông tin user hiện tại
export const getCurrentUser = createAsyncThunk(
  'auth/getCurrentUser',
  async (_, { rejectWithValue }) => {
    try {
      const token = getToken();
      if (!token) {
        return rejectWithValue('Không có token');
      }
      api.defaults.headers.common['Authorization'] = `Bearer ${token}`;
      const response = await api.get('/auth/me');
      return response.data;
    } catch (error) {
      removeToken();
      return rejectWithValue(error.response?.data?.error || 'Lỗi xác thực');
    }
  }
);

const authSlice = createSlice({
  name: 'auth',
  initialState: {
    user: null,
    token: getToken(),
    isAuthenticated: false,
    loading: false,
    error: null,
  },
  reducers: {
    logout: (state) => {
      state.user = null;
      state.token = null;
      state.isAuthenticated = false;
      removeToken();
      delete api.defaults.headers.common['Authorization'];
    },
    clearError: (state) => {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      // Register
      .addCase(register.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(register.fulfilled, (state, action) => {
        state.loading = false;
        state.user = action.payload.user;
        state.token = action.payload.token;
        state.isAuthenticated = true;
      })
      .addCase(register.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      // Login
      .addCase(login.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(login.fulfilled, (state, action) => {
        state.loading = false;
        state.user = action.payload.user;
        state.token = action.payload.token;
        state.isAuthenticated = true;
      })
      .addCase(login.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      // Get current user
      .addCase(getCurrentUser.pending, (state) => {
        state.loading = true;
      })
      .addCase(getCurrentUser.fulfilled, (state, action) => {
        state.loading = false;
        state.user = action.payload;
        state.isAuthenticated = true;
      })
      .addCase(getCurrentUser.rejected, (state) => {
        state.loading = false;
        state.isAuthenticated = false;
        state.user = null;
        state.token = null;
      });
  },
});

export const { logout, clearError } = authSlice.actions;
export default authSlice.reducer;

