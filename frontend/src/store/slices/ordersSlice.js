import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import api from '../../api/axios';

export const getOrderByTable = createAsyncThunk(
  'orders/getByTable',
  async (tableId) => {
    const response = await api.get(`/orders/table/${tableId}`);
    return response.data;
  }
);

export const createOrder = createAsyncThunk(
  'orders/create',
  async (orderData) => {
    const response = await api.post('/orders', orderData);
    return response.data;
  }
);

export const updateOrder = createAsyncThunk(
  'orders/update',
  async ({ orderId, items }) => {
    const response = await api.put(`/orders/${orderId}`, { items });
    return response.data;
  }
);

const ordersSlice = createSlice({
  name: 'orders',
  initialState: {
    currentOrder: null,
    loading: false,
    error: null,
  },
  reducers: {
    clearOrder: (state) => {
      state.currentOrder = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(getOrderByTable.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(getOrderByTable.fulfilled, (state, action) => {
        state.loading = false;
        state.currentOrder = action.payload;
      })
      .addCase(getOrderByTable.rejected, (state, action) => {
        state.loading = false;
        state.error = action.error.message;
      })
      .addCase(createOrder.fulfilled, (state) => {
        state.loading = false;
      })
      .addCase(updateOrder.fulfilled, (state) => {
        state.loading = false;
      });
  },
});

export const { clearOrder } = ordersSlice.actions;
export default ordersSlice.reducer;

