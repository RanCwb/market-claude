import { create } from 'zustand';

interface CartItem {
  id: string;
  productId: string;
  quantity: number;
  product: {
    id: string;
    name: string;
    price: number;
    images: { url: string }[];
    store: { name: string; slug: string };
  };
}

interface CartState {
  items: CartItem[];
  total: number;
  itemCount: number;
  setCart: (cart: { items: CartItem[]; total: number }) => void;
  clearCart: () => void;
}

export const useCartStore = create<CartState>((set) => ({
  items: [],
  total: 0,
  itemCount: 0,

  setCart: (cart) =>
    set({
      items: cart.items,
      total: cart.total,
      itemCount: cart.items.reduce((sum, item) => sum + item.quantity, 0),
    }),

  clearCart: () => set({ items: [], total: 0, itemCount: 0 }),
}));
