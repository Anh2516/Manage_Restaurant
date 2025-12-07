import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import api from '../../api/axios';

export const getUserDishes = createAsyncThunk(
  'userMenu/getDishes',
  async () => {
    const response = await api.get('/user/menu/dishes');
    return response.data;
  }
);

export const getUserCombos = createAsyncThunk(
  'userMenu/getCombos',
  async () => {
    const response = await api.get('/user/menu/combos');
    return response.data;
  }
);

export const getComboDetail = createAsyncThunk(
  'userMenu/getComboDetail',
  async (id) => {
    const response = await api.get(`/user/menu/combos/${id}`);
    return response.data;
  }
);

const userMenuSlice = createSlice({
  name: 'userMenu',
  initialState: {
    dishes: [],
    combos: [],
    selectedCombo: null,
    loading: false,
    error: null,
  },
  reducers: {
    clearSelectedCombo: (state) => {
      state.selectedCombo = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(getUserDishes.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(getUserDishes.fulfilled, (state, action) => {
        state.loading = false;
        state.dishes = action.payload;
      })
      .addCase(getUserDishes.rejected, (state, action) => {
        state.loading = false;
        state.error = action.error.message;
      })
      .addCase(getUserCombos.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(getUserCombos.fulfilled, (state, action) => {
        state.loading = false;
        state.combos = action.payload;
      })
      .addCase(getUserCombos.rejected, (state, action) => {
        state.loading = false;
        state.error = action.error.message;
      })
      .addCase(getComboDetail.fulfilled, (state, action) => {
        state.selectedCombo = action.payload;
      });
  },
});

export const { clearSelectedCombo } = userMenuSlice.actions;
export default userMenuSlice.reducer;

