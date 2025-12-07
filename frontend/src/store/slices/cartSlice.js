import { createSlice } from '@reduxjs/toolkit';

// Load cart from localStorage
const loadCartFromStorage = () => {
  try {
    const cartData = localStorage.getItem('cart');
    if (cartData) {
      return JSON.parse(cartData);
    }
  } catch (error) {
    console.error('Error loading cart from localStorage:', error);
  }
  return { items: [] };
};

// Save cart to localStorage
const saveCartToStorage = (cart) => {
  try {
    localStorage.setItem('cart', JSON.stringify(cart));
  } catch (error) {
    console.error('Error saving cart to localStorage:', error);
  }
};

const cartSlice = createSlice({
  name: 'cart',
  initialState: loadCartFromStorage(),
  reducers: {
    addToCart: (state, action) => {
      const { item_id, item_type, item_name, unit_price, image_url } = action.payload;
      const existingItem = state.items.find(
        item => item.item_id === item_id && item.item_type === item_type
      );

      if (existingItem) {
        existingItem.quantity += 1;
        existingItem.subtotal = Number(existingItem.quantity) * Number(existingItem.unit_price);
      } else {
        state.items.push({
          id: Date.now(),
          item_id,
          item_type,
          item_name,
          unit_price: Number(unit_price),
          quantity: 1,
          subtotal: Number(unit_price),
          image_url: image_url || null,
        });
      }
      saveCartToStorage(state);
    },
    removeFromCart: (state, action) => {
      state.items = state.items.filter(item => item.id !== action.payload);
      saveCartToStorage(state);
    },
    updateQuantity: (state, action) => {
      const { id, quantity } = action.payload;
      const item = state.items.find(item => item.id === id);
      if (item) {
        if (quantity <= 0) {
          state.items = state.items.filter(item => item.id !== id);
        } else {
          item.quantity = Number(quantity);
          item.subtotal = Number(item.quantity) * Number(item.unit_price);
        }
      }
      saveCartToStorage(state);
    },
    clearCart: (state) => {
      state.items = [];
      saveCartToStorage(state);
    },
  },
});

export const { addToCart, removeFromCart, updateQuantity, clearCart } = cartSlice.actions;

export const selectCartItems = (state) => state.cart.items;
export const selectCartTotal = (state) => {
  return state.cart.items.reduce((sum, item) => {
    const subtotal = typeof item.subtotal === 'number' ? item.subtotal : Number(item.subtotal) || 0;
    return sum + subtotal;
  }, 0);
};
export const selectCartItemCount = (state) => {
  return state.cart.items.reduce((sum, item) => sum + item.quantity, 0);
};

export default cartSlice.reducer;

