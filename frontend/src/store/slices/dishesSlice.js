import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import api from '../../api/axios';

export const searchDishes = createAsyncThunk(
  'dishes/search',
  async (keyword) => {
    const response = await api.post('/dishes/search', { keyword });
    return response.data;
  }
);

const dishesSlice = createSlice({
  name: 'dishes',
  initialState: {
    searchResults: [],
    loading: false,
    error: null,
  },
  reducers: {
    clearSearchResults: (state) => {
      state.searchResults = [];
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(searchDishes.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(searchDishes.fulfilled, (state, action) => {
        state.loading = false;
        state.searchResults = action.payload;
      })
      .addCase(searchDishes.rejected, (state, action) => {
        state.loading = false;
        state.error = action.error.message;
      });
  },
});

export const { clearSearchResults } = dishesSlice.actions;
export default dishesSlice.reducer;

