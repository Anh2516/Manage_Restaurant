import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import api from '../../api/axios';

export const searchCombos = createAsyncThunk(
  'combos/search',
  async (keyword) => {
    const response = await api.post('/combos/search', { keyword });
    return response.data;
  }
);

const combosSlice = createSlice({
  name: 'combos',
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
      .addCase(searchCombos.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(searchCombos.fulfilled, (state, action) => {
        state.loading = false;
        state.searchResults = action.payload;
      })
      .addCase(searchCombos.rejected, (state, action) => {
        state.loading = false;
        state.error = action.error.message;
      });
  },
});

export const { clearSearchResults } = combosSlice.actions;
export default combosSlice.reducer;

