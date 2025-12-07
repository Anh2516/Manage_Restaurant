import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import api from '../../api/axios';

export const searchCustomers = createAsyncThunk(
  'customers/search',
  async (keyword) => {
    const response = await api.post('/customers/search', { keyword });
    return response.data;
  }
);

export const createCustomer = createAsyncThunk(
  'customers/create',
  async (customerData) => {
    const response = await api.post('/customers', customerData);
    return response.data;
  }
);

const customersSlice = createSlice({
  name: 'customers',
  initialState: {
    searchResults: [],
    selectedCustomer: null,
    loading: false,
    error: null,
  },
  reducers: {
    clearSearchResults: (state) => {
      state.searchResults = [];
    },
    setSelectedCustomer: (state, action) => {
      state.selectedCustomer = action.payload;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(searchCustomers.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(searchCustomers.fulfilled, (state, action) => {
        state.loading = false;
        state.searchResults = action.payload;
      })
      .addCase(searchCustomers.rejected, (state, action) => {
        state.loading = false;
        state.error = action.error.message;
      })
      .addCase(createCustomer.fulfilled, (state, action) => {
        state.selectedCustomer = { id: action.payload.id };
      });
  },
});

export const { clearSearchResults, setSelectedCustomer } = customersSlice.actions;
export default customersSlice.reducer;

