import create from 'zustand';
import AsyncStorage from '@react-native-community/async-storage';

const useCartStore = create((set, get) => ({
  items: [],
  initialized: false,

  // Initialize from AsyncStorage
  initialize: async () => {
    try {
      const savedCart = await AsyncStorage.getItem('cart');
      if (savedCart) {
        set({ items: JSON.parse(savedCart), initialized: true });
      } else {
        set({ initialized: true });
      }
    } catch (error) {
      console.error('Failed to load cart:', error);
      set({ initialized: true });
    }
  },

  // Save to AsyncStorage
  _saveCart: async (items) => {
    try {
      await AsyncStorage.setItem('cart', JSON.stringify(items));
    } catch (error) {
      console.error('Failed to save cart:', error);
    }
  },

  // Add item to cart
  addItem: async (item, modifiers = {}) => {
    set((state) => {
      const existingIndex = state.items.findIndex(
        (cartItem) =>
          cartItem.itemId === item._id && JSON.stringify(cartItem.modifiers) === JSON.stringify(modifiers)
      );

      let newItems;
      if (existingIndex > -1) {
        newItems = [...state.items];
        newItems[existingIndex].quantity += 1;
      } else {
        newItems = [
          ...state.items,
          {
            itemId: item._id,
            name: item.name,
            price: item.price,
            image: item.images?.[0]?.url,
            quantity: 1,
            modifiers
          }
        ];
      }

      get()._saveCart(newItems);
      return { items: newItems };
    });
  },

  // Remove item from cart
  removeItem: async (itemId, modifiers = {}) => {
    set((state) => {
      const newItems = state.items.filter(
        (item) =>
          !(item.itemId === itemId && JSON.stringify(item.modifiers) === JSON.stringify(modifiers))
      );

      get()._saveCart(newItems);
      return { items: newItems };
    });
  },

  // Update quantity
  updateQuantity: async (itemId, quantity, modifiers = {}) => {
    set((state) => {
      const newItems = state.items.map((item) =>
        item.itemId === itemId && JSON.stringify(item.modifiers) === JSON.stringify(modifiers)
          ? { ...item, quantity: Math.max(0, quantity) }
          : item
      );

      const filteredItems = newItems.filter((item) => item.quantity > 0);
      get()._saveCart(filteredItems);
      return { items: filteredItems };
    });
  },

  // Clear cart
  clearCart: async () => {
    try {
      await AsyncStorage.removeItem('cart');
      set({ items: [] });
    } catch (error) {
      console.error('Failed to clear cart:', error);
    }
  },

  // Get cart totals
  getCartTotals: () => {
    const state = get();
    const subtotal = state.items.reduce((sum, item) => sum + item.price * item.quantity, 0);
    const tax = Math.round(subtotal * 0.1 * 100) / 100;
    const deliveryFee = subtotal > 50 ? 0 : 4.99;
    const total = Math.round((subtotal + tax + deliveryFee) * 100) / 100;

    return { subtotal, tax, deliveryFee, total };
  }
}));

export default useCartStore;
