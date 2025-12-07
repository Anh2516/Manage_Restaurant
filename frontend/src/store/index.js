import { configureStore } from '@reduxjs/toolkit';
import authReducer from './slices/authSlice';
import adminReducer from './slices/adminSlice';
import userMenuReducer from './slices/userMenuSlice';
import userReducer from './slices/userSlice';
import cartReducer from './slices/cartSlice';
import tablesReducer from './slices/tablesSlice';
import customersReducer from './slices/customersSlice';
import dishesReducer from './slices/dishesSlice';
import combosReducer from './slices/combosSlice';
import reservationsReducer from './slices/reservationsSlice';
import ordersReducer from './slices/ordersSlice';
import paymentsReducer from './slices/paymentsSlice';
import statisticsReducer from './slices/statisticsSlice';
import inventoryReducer from './slices/inventorySlice';

export default configureStore({
  reducer: {
    auth: authReducer,
    admin: adminReducer,
    userMenu: userMenuReducer,
    user: userReducer,
    cart: cartReducer,
    tables: tablesReducer,
    customers: customersReducer,
    dishes: dishesReducer,
    combos: combosReducer,
    reservations: reservationsReducer,
    orders: ordersReducer,
    payments: paymentsReducer,
    statistics: statisticsReducer,
    inventory: inventoryReducer,
  },
});

