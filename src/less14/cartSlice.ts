import { createSlice, type PayloadAction } from "@reduxjs/toolkit";

export interface CartItem{
    id: number;
    name: string;
    price: number;
}

export interface CartState{
    items: CartItem[];
    total: number;
}

const initialState: CartState = {
    items: [],
    total: 0
};

const calculateTotal = (items: CartItem[]): number => {
    const sum = items.reduce((acc, item) => acc + item.price, 0);
    return Math.round(sum * 100) / 100;
}

export const cartSlice = createSlice({
    name: 'cart',
    initialState,
    reducers: {
        addItem: (state, action: PayloadAction<CartItem>) => {
            if (state.items.some(item => item.id === action.payload.id)) return;

            state.items.push(action.payload);
            state.total = calculateTotal(state.items);
        },
        removeItem: (state, action: PayloadAction<number>) => {
            state.items = state.items.filter(item => item.id !== action.payload);
            state.total = calculateTotal(state.items);
        },
        clearCart: () => initialState
    }
});

export const { addItem, removeItem, clearCart } = cartSlice.actions;
export default cartSlice.reducer;
