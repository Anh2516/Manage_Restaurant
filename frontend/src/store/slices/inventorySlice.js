import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import api from '../../api/axios';

export const importInventory = createAsyncThunk(
  'inventory/import',
  async ({ dish_id, quantity, import_price }) => {
    const response = await api.post('/inventory/import', { dish_id, quantity, import_price });
    return response.data;
  }
);

const inventorySlice = createSlice({
  name: 'inventory',
  initialState: {
    loading: false,
    error: null,
  },
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(importInventory.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(importInventory.fulfilled, (state) => {
        state.loading = false;
      })
      .addCase(importInventory.rejected, (state, action) => {
        state.loading = false;
        state.error = action.error.message;
      });
  },
});

export default inventorySlice.reducer;

