import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import api from '../../api/axios';

export const createReservation = createAsyncThunk(
  'reservations/create',
  async (reservationData) => {
    const response = await api.post('/reservations', reservationData);
    return response.data;
  }
);

const reservationsSlice = createSlice({
  name: 'reservations',
  initialState: {
    loading: false,
    error: null,
  },
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(createReservation.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(createReservation.fulfilled, (state) => {
        state.loading = false;
      })
      .addCase(createReservation.rejected, (state, action) => {
        state.loading = false;
        state.error = action.error.message;
      });
  },
});

export default reservationsSlice.reducer;

