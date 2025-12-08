import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import api from '../../api/axios';

// Admin - Quản lý món ăn
export const getAdminDishes = createAsyncThunk(
  'admin/getDishes',
  async ({ page = 1, limit = 20, search = '', category = '' } = {}) => {
    const params = new URLSearchParams({ page, limit });
    if (search) params.append('search', search);
    if (category) params.append('category', category);
    const response = await api.get(`/admin/dishes?${params.toString()}`);
    return response.data;
  }
);

export const createDish = createAsyncThunk(
  'admin/createDish',
  async (dishData) => {
    const response = await api.post('/admin/dishes', dishData);
    return response.data;
  }
);

export const updateDish = createAsyncThunk(
  'admin/updateDish',
  async ({ id, ...dishData }) => {
    const response = await api.put(`/admin/dishes/${id}`, dishData);
    return response.data;
  }
);

export const deleteDish = createAsyncThunk(
  'admin/deleteDish',
  async (id) => {
    const response = await api.delete(`/admin/dishes/${id}`);
    return { id };
  }
);

export const toggleDishActive = createAsyncThunk(
  'admin/toggleDishActive',
  async (id) => {
    const response = await api.patch(`/admin/dishes/${id}/toggle-active`);
    return { id, is_active: response.data.is_active };
  }
);

// Admin - Quản lý bàn
export const getAdminTables = createAsyncThunk(
  'admin/getTables',
  async () => {
    const response = await api.get('/admin/tables');
    return response.data;
  }
);

export const createTable = createAsyncThunk(
  'admin/createTable',
  async (tableData) => {
    const response = await api.post('/admin/tables', tableData);
    return response.data;
  }
);

export const updateTable = createAsyncThunk(
  'admin/updateTable',
  async ({ id, ...tableData }) => {
    const response = await api.put(`/admin/tables/${id}`, tableData);
    return response.data;
  }
);

export const deleteTable = createAsyncThunk(
  'admin/deleteTable',
  async (id) => {
    const response = await api.delete(`/admin/tables/${id}`);
    return { id };
  }
);

// Admin - Quản lý khách hàng
export const getAdminCustomers = createAsyncThunk(
  'admin/getCustomers',
  async ({ page = 1, limit = 20, search = '' } = {}) => {
    const params = new URLSearchParams({ page, limit });
    if (search) params.append('search', search);
    const response = await api.get(`/admin/customers?${params.toString()}`);
    return response.data;
  }
);

export const updateCustomer = createAsyncThunk(
  'admin/updateCustomer',
  async ({ id, ...customerData }) => {
    const response = await api.put(`/admin/customers/${id}`, customerData);
    return response.data;
  }
);

export const deleteCustomer = createAsyncThunk(
  'admin/deleteCustomer',
  async (id) => {
    const response = await api.delete(`/admin/customers/${id}`);
    return { id };
  }
);

// Admin - Quản lý combo
export const getAdminCombos = createAsyncThunk(
  'admin/getCombos',
  async ({ page = 1, limit = 20, search = '' } = {}) => {
    const params = new URLSearchParams({ page, limit });
    if (search) params.append('search', search);
    const response = await api.get(`/admin/combos?${params.toString()}`);
    return response.data;
  }
);

export const createCombo = createAsyncThunk(
  'admin/createCombo',
  async (comboData) => {
    const response = await api.post('/admin/combos', comboData);
    return response.data;
  }
);

export const updateCombo = createAsyncThunk(
  'admin/updateCombo',
  async ({ id, ...comboData }) => {
    const response = await api.put(`/admin/combos/${id}`, comboData);
    return response.data;
  }
);

export const deleteCombo = createAsyncThunk(
  'admin/deleteCombo',
  async (id) => {
    const response = await api.delete(`/admin/combos/${id}`);
    return { id };
  }
);

// Admin - Quản lý đặt bàn
export const getAdminReservations = createAsyncThunk(
  'admin/getReservations',
  async ({ search = '', status = '' } = {}) => {
    const params = new URLSearchParams();
    if (search) params.append('search', search);
    if (status) params.append('status', status);
    const queryString = params.toString();
    const url = queryString ? `/admin/reservations?${queryString}` : '/admin/reservations';
    const response = await api.get(url);
    return response.data;
  }
);

export const updateReservationStatus = createAsyncThunk(
  'admin/updateReservationStatus',
  async ({ id, status }) => {
    const response = await api.put(`/admin/reservations/${id}`, { status });
    return response.data;
  }
);

export const deleteReservation = createAsyncThunk(
  'admin/deleteReservation',
  async (id) => {
    const response = await api.delete(`/admin/reservations/${id}`);
    return { id };
  }
);

// Admin - Quản lý hóa đơn
export const getAdminInvoices = createAsyncThunk(
  'admin/getInvoices',
  async ({ page = 1, limit = 20, start_date = '', end_date = '', payment_method = '', status = '' } = {}) => {
    const params = new URLSearchParams({ page, limit });
    if (start_date) params.append('start_date', start_date);
    if (end_date) params.append('end_date', end_date);
    if (payment_method) params.append('payment_method', payment_method);
    if (status) params.append('status', status);
    const response = await api.get(`/admin/invoices?${params.toString()}`);
    return response.data;
  }
);

export const getInvoiceDetail = createAsyncThunk(
  'admin/getInvoiceDetail',
  async (id) => {
    const response = await api.get(`/admin/invoices/${id}`);
    return response.data;
  }
);

export const updateInvoice = createAsyncThunk(
  'admin/updateInvoice',
  async ({ id, status, payment_method }) => {
    const response = await api.patch(`/admin/invoices/${id}`, { status, payment_method });
    return { id, invoice: response.data.invoice };
  }
);

// Admin - Quản lý đơn hàng
export const getAdminOrders = createAsyncThunk(
  'admin/getOrders',
  async ({ page = 1, limit = 20, status = '', start_date = '', end_date = '' } = {}) => {
    const params = new URLSearchParams({ page, limit });
    if (status) params.append('status', status);
    if (start_date) params.append('start_date', start_date);
    if (end_date) params.append('end_date', end_date);
    const response = await api.get(`/admin/orders?${params.toString()}`);
    return response.data;
  }
);

export const getOrderDetail = createAsyncThunk(
  'admin/getOrderDetail',
  async (id) => {
    const response = await api.get(`/admin/orders/${id}`);
    return response.data;
  }
);

export const updateOrderStatus = createAsyncThunk(
  'admin/updateOrderStatus',
  async ({ id, status }) => {
    const response = await api.patch(`/admin/orders/${id}/status`, { status });
    return { id, status: response.data.status };
  }
);

// Admin - Quản lý người dùng
export const getAdminUsers = createAsyncThunk(
  'admin/getUsers',
  async ({ page = 1, limit = 20, search = '', role = '' } = {}) => {
    const params = new URLSearchParams({ page, limit });
    if (search) params.append('search', search);
    if (role) params.append('role', role);
    const response = await api.get(`/admin/users?${params.toString()}`);
    return response.data;
  }
);

export const getUserDetail = createAsyncThunk(
  'admin/getUserDetail',
  async (id) => {
    const response = await api.get(`/admin/users/${id}`);
    return response.data;
  }
);

export const updateUser = createAsyncThunk(
  'admin/updateUser',
  async ({ id, ...userData }) => {
    const response = await api.put(`/admin/users/${id}`, userData);
    return response.data;
  }
);

export const deleteUser = createAsyncThunk(
  'admin/deleteUser',
  async (id) => {
    const response = await api.delete(`/admin/users/${id}`);
    return { id };
  }
);

const adminSlice = createSlice({
  name: 'admin',
  initialState: {
    dishes: [],
    dishesPagination: null,
    tables: [],
    customers: [],
    customersPagination: null,
    combos: [],
    combosPagination: null,
    reservations: [],
    reservationsPagination: null,
    orders: [],
    ordersPagination: null,
    selectedOrder: null,
    invoices: [],
    invoicesPagination: null,
    selectedInvoice: null,
    users: [],
    usersPagination: null,
    selectedUser: null,
    loading: false,
    error: null,
  },
  reducers: {
    clearError: (state) => {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      // Dishes
      .addCase(getAdminDishes.fulfilled, (state, action) => {
        state.loading = false;
        state.dishes = action.payload.data || action.payload;
        state.dishesPagination = action.payload.pagination || null;
      })
      .addCase(createDish.fulfilled, (state) => {
        state.loading = false;
      })
      .addCase(updateDish.fulfilled, (state) => {
        state.loading = false;
      })
      .addCase(deleteDish.fulfilled, (state, action) => {
        state.loading = false;
        state.dishes = state.dishes.filter(d => d.id !== action.payload.id);
      })
      .addCase(toggleDishActive.fulfilled, (state, action) => {
        state.loading = false;
        const dish = state.dishes.find(d => d.id === action.payload.id);
        if (dish) {
          dish.is_active = action.payload.is_active;
        }
      })
      // Tables
      .addCase(getAdminTables.fulfilled, (state, action) => {
        state.loading = false;
        state.tables = action.payload;
      })
      .addCase(createTable.fulfilled, (state) => {
        state.loading = false;
      })
      .addCase(updateTable.fulfilled, (state) => {
        state.loading = false;
      })
      .addCase(deleteTable.fulfilled, (state, action) => {
        state.loading = false;
        state.tables = state.tables.filter(t => t.id !== action.payload.id);
      })
      // Customers
      .addCase(getAdminCustomers.fulfilled, (state, action) => {
        state.loading = false;
        state.customers = action.payload.data || action.payload;
        state.customersPagination = action.payload.pagination || null;
      })
      .addCase(updateCustomer.fulfilled, (state) => {
        state.loading = false;
      })
      .addCase(deleteCustomer.fulfilled, (state, action) => {
        state.loading = false;
        state.customers = state.customers.filter(c => c.id !== action.payload.id);
      })
      // Combos
      .addCase(getAdminCombos.fulfilled, (state, action) => {
        state.loading = false;
        state.combos = action.payload.data || action.payload;
        state.combosPagination = action.payload.pagination || null;
      })
      .addCase(createCombo.fulfilled, (state) => {
        state.loading = false;
      })
      .addCase(updateCombo.fulfilled, (state) => {
        state.loading = false;
      })
      .addCase(deleteCombo.fulfilled, (state, action) => {
        state.loading = false;
        state.combos = state.combos.filter(c => c.id !== action.payload.id);
      })
      // Reservations
      .addCase(getAdminReservations.fulfilled, (state, action) => {
        state.loading = false;
        state.reservations = action.payload.data || action.payload;
        state.reservationsPagination = null;
      })
      .addCase(updateReservationStatus.fulfilled, (state) => {
        state.loading = false;
      })
      .addCase(deleteReservation.fulfilled, (state, action) => {
        state.loading = false;
        state.reservations = state.reservations.filter(r => r.id !== action.payload.id);
      })
      // Orders
      .addCase(getAdminOrders.fulfilled, (state, action) => {
        state.loading = false;
        state.orders = action.payload.data || action.payload;
        state.ordersPagination = action.payload.pagination || null;
      })
      .addCase(getOrderDetail.fulfilled, (state, action) => {
        state.loading = false;
        state.selectedOrder = action.payload;
      })
      .addCase(updateOrderStatus.fulfilled, (state, action) => {
        state.loading = false;
        const order = state.orders.find(o => o.id === action.payload.id);
        if (order) {
          order.status = action.payload.status;
        }
        if (state.selectedOrder && state.selectedOrder.id === action.payload.id) {
          state.selectedOrder.status = action.payload.status;
        }
      })
      // Invoices
      .addCase(getAdminInvoices.fulfilled, (state, action) => {
        state.loading = false;
        state.invoices = action.payload.data || action.payload;
        state.invoicesPagination = action.payload.pagination || null;
      })
      .addCase(getInvoiceDetail.fulfilled, (state, action) => {
        state.loading = false;
        state.selectedInvoice = action.payload;
      })
      .addCase(updateInvoice.fulfilled, (state, action) => {
        state.loading = false;
        const invoice = state.invoices.find(i => i.id === action.payload.id);
        if (invoice) {
          if (action.payload.invoice.status) invoice.status = action.payload.invoice.status;
          if (action.payload.invoice.payment_method) invoice.payment_method = action.payload.invoice.payment_method;
          if (action.payload.invoice.payment_date) invoice.payment_date = action.payload.invoice.payment_date;
        }
        if (state.selectedInvoice && state.selectedInvoice.id === action.payload.id) {
          if (action.payload.invoice.status) state.selectedInvoice.status = action.payload.invoice.status;
          if (action.payload.invoice.payment_method) state.selectedInvoice.payment_method = action.payload.invoice.payment_method;
          if (action.payload.invoice.payment_date) state.selectedInvoice.payment_date = action.payload.invoice.payment_date;
        }
      })
      // Users
      .addCase(getAdminUsers.fulfilled, (state, action) => {
        state.loading = false;
        state.users = action.payload.data || action.payload;
        state.usersPagination = action.payload.pagination || null;
      })
      .addCase(getUserDetail.fulfilled, (state, action) => {
        state.loading = false;
        state.selectedUser = action.payload;
      })
      .addCase(updateUser.fulfilled, (state, action) => {
        state.loading = false;
        const user = state.users.find(u => u.id === action.payload.user.id);
        if (user) {
          Object.assign(user, action.payload.user);
        }
        if (state.selectedUser && state.selectedUser.id === action.payload.user.id) {
          Object.assign(state.selectedUser, action.payload.user);
        }
      })
      .addCase(deleteUser.fulfilled, (state, action) => {
        state.loading = false;
        state.users = state.users.filter(u => u.id !== action.payload.id);
      })
      .addMatcher(
        (action) => action.type.endsWith('/pending'),
        (state) => {
          state.loading = true;
          state.error = null;
        }
      )
      .addMatcher(
        (action) => action.type.endsWith('/rejected'),
        (state, action) => {
          state.loading = false;
          state.error = action.error.message;
        }
      );
  },
});

export const { clearError } = adminSlice.actions;
export default adminSlice.reducer;

