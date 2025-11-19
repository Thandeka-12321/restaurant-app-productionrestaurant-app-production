import create from 'zustand';

const useOrderStore = create((set) => ({
  orders: [],
  currentOrder: null,
  isLoading: false,
  error: null,

  setOrders: (orders) => set({ orders }),
  setCurrentOrder: (order) => set({ currentOrder: order }),
  setIsLoading: (loading) => set({ isLoading: loading }),
  setError: (error) => set({ error }),

  addOrder: (order) =>
    set((state) => ({
      orders: [order, ...state.orders],
      currentOrder: order
    })),

  updateOrderStatus: (orderId, status) =>
    set((state) => ({
      orders: state.orders.map((order) =>
        order._id === orderId ? { ...order, status } : order
      ),
      currentOrder:
        state.currentOrder?._id === orderId
          ? { ...state.currentOrder, status }
          : state.currentOrder
    }))
}));

export default useOrderStore;
