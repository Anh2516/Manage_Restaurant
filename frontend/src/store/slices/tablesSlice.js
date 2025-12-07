import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import api from '../../api/axios';

export const searchAvailableTables = createAsyncThunk(
  'tables/searchAvailable',
  async ({ date, time, guest_count }) => {
    const response = await api.post('/tables/search-available', { date, time, guest_count });
    return response.data;
  }
);

export const getTableById = createAsyncThunk(
  'tables/getById',
  async (id) => {
    const response = await api.get(`/tables/${id}`);
    return response.data;
  }
);

const tablesSlice = createSlice({
  name: 'tables',
  initialState: {
    availableTables: [],
    selectedTable: null,
    loading: false,
    error: null,
  },
  reducers: {
    clearAvailableTables: (state) => {
      state.availableTables = [];
    },
    setSelectedTable: (state, action) => {
      state.selectedTable = action.payload;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(searchAvailableTables.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(searchAvailableTables.fulfilled, (state, action) => {
        state.loading = false;
        state.availableTables = action.payload;
      })
      .addCase(searchAvailableTables.rejected, (state, action) => {
        state.loading = false;
        state.error = action.error.message;
      })
      .addCase(getTableById.fulfilled, (state, action) => {
        state.selectedTable = action.payload;
      });
  },
});

export const { clearAvailableTables, setSelectedTable } = tablesSlice.actions;
export default tablesSlice.reducer;

