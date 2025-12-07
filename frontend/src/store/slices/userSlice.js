import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import api from '../../api/axios';

// User - Đặt bàn
export const searchAvailableTables = createAsyncThunk(
  'user/searchAvailableTables',
  async ({ date, time, guest_count }) => {
    const response = await api.post('/user/reservations/search-available', { date, time, guest_count });
    return response.data;
  }
);

export const createReservation = createAsyncThunk(
  'user/createReservation',
  async (reservationData) => {
    const response = await api.post('/user/reservations', reservationData);
    return response.data;
  }
);

export const getMyReservations = createAsyncThunk(
  'user/getMyReservations',
  async () => {
    const response = await api.get('/user/reservations/my-reservations');
    return response.data;
  }
);

// User - Đặt món
export const getUserTables = createAsyncThunk(
  'user/getTables',
  async () => {
    const response = await api.get('/user/tables');
    return response.data;
  }
);

export const createUserOrder = createAsyncThunk(
  'user/createOrder',
  async (orderData) => {
    const response = await api.post('/user/orders', orderData);
    return response.data;
  }
);

export const getUserOrderByTable = createAsyncThunk(
  'user/getOrderByTable',
  async (tableId) => {
    const response = await api.get(`/user/orders/table/${tableId}`);
    return response.data;
  }
);

export const updateUserOrder = createAsyncThunk(
  'user/updateOrder',
  async ({ orderId, items }) => {
    const response = await api.put(`/user/orders/${orderId}`, { items });
    return response.data;
  }
);

// User - Thanh toán
export const processUserPayment = createAsyncThunk(
  'user/processPayment',
  async ({ order_id, payment_method }) => {
    const response = await api.post('/user/payments', { order_id, payment_method });
    return response.data;
  }
);

export const getMyInvoices = createAsyncThunk(
  'user/getMyInvoices',
  async () => {
    const response = await api.get('/user/payments/my-invoices');
    return response.data;
  }
);

// User - Lịch sử đặt hàng
export const getMyOrders = createAsyncThunk(
  'user/getMyOrders',
  async ({ page = 1, limit = 20, status = '' } = {}) => {
    const params = new URLSearchParams({ page, limit });
    if (status) params.append('status', status);
    const response = await api.get(`/user/orders/my-orders?${params.toString()}`);
    return response.data;
  }
);

export const getMyOrderDetail = createAsyncThunk(
  'user/getMyOrderDetail',
  async (id) => {
    const response = await api.get(`/user/orders/my-orders/${id}`);
    return response.data;
  }
);

const userSlice = createSlice({
  name: 'user',
  initialState: {
    availableTables: [],
    myReservations: [],
    tables: [],
    currentOrder: null,
    invoice: null,
    myInvoices: [],
    myOrders: [],
    myOrdersPagination: null,
    selectedOrder: null,
    loading: false,
    error: null,
  },
  reducers: {
    clearAvailableTables: (state) => {
      state.availableTables = [];
    },
    clearOrder: (state) => {
      state.currentOrder = null;
    },
    clearInvoice: (state) => {
      state.invoice = null;
    },
  },
  extraReducers: (builder) => {
    // Tất cả addCase phải được gọi trước addMatcher
    builder
      .addCase(searchAvailableTables.fulfilled, (state, action) => {
        state.loading = false;
        state.availableTables = action.payload;
      })
      .addCase(getMyReservations.fulfilled, (state, action) => {
        state.loading = false;
        state.myReservations = action.payload;
      })
      .addCase(getUserTables.fulfilled, (state, action) => {
        state.loading = false;
        state.tables = action.payload;
      })
      .addCase(getUserOrderByTable.fulfilled, (state, action) => {
        state.loading = false;
        state.currentOrder = action.payload;
      })
      .addCase(processUserPayment.fulfilled, (state, action) => {
        state.loading = false;
        state.invoice = action.payload;
      })
      .addCase(getMyInvoices.fulfilled, (state, action) => {
        state.loading = false;
        state.myInvoices = action.payload;
      })
      .addCase(getMyOrders.fulfilled, (state, action) => {
        state.loading = false;
        state.myOrders = action.payload.data || action.payload;
        state.myOrdersPagination = action.payload.pagination || null;
      })
      .addCase(getMyOrderDetail.fulfilled, (state, action) => {
        state.loading = false;
        state.selectedOrder = action.payload;
      })
      // addMatcher phải được gọi sau tất cả addCase
      .addMatcher(
        (action) => action.type.startsWith('user/') && action.type.endsWith('/pending'),
        (state) => {
          state.loading = true;
          state.error = null;
        }
      )
      .addMatcher(
        (action) => action.type.startsWith('user/') && action.type.endsWith('/rejected'),
        (state, action) => {
          state.loading = false;
          state.error = action.error.message;
        }
      );
  },
});

export const { clearAvailableTables, clearOrder, clearInvoice } = userSlice.actions;
export default userSlice.reducer;

