import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import api from '../../api/axios';

export const processPayment = createAsyncThunk(
  'payments/process',
  async ({ order_id, payment_method }) => {
    const response = await api.post('/payments', { order_id, payment_method });
    return response.data;
  }
);

const paymentsSlice = createSlice({
  name: 'payments',
  initialState: {
    invoice: null,
    loading: false,
    error: null,
  },
  reducers: {
    clearInvoice: (state) => {
      state.invoice = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(processPayment.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(processPayment.fulfilled, (state, action) => {
        state.loading = false;
        state.invoice = action.payload;
      })
      .addCase(processPayment.rejected, (state, action) => {
        state.loading = false;
        state.error = action.error.message;
      });
  },
});

export const { clearInvoice } = paymentsSlice.actions;
export default paymentsSlice.reducer;

