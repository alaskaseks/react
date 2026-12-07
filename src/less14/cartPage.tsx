import type React from "react"
import { useDispatch, useSelector } from "react-redux";
import { type AppDispatch, type RootState } from "./store.js";
import { addItem, clearCart, removeItem } from "./cartSlice.js";
import type { CartItem } from "./cartSlice.js";

const products: CartItem[] = [
    { id: 1, name: "Keyboard", price: 49.99 },
    { id: 2, name: "Mouse", price: 19.99 },
    { id: 3, name: "Monitor", price: 199.5 },
    { id: 4, name: "Headphones", price: 79 }
];

const buttonClass = "bg-blue-500 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded disabled:opacity-50 disabled:cursor-not-allowed";

const CartPage: React.FC = () => {
    const { items, total } = useSelector((state: RootState) => state.cart);
    const dispatch = useDispatch<AppDispatch>();

    return(
        <div className="max-w-4xl mx-auto p-4 grid grid-cols-1 md:grid-cols-2 gap-8">
            <section>
                <h2 className="text-xl font-bold mb-2">Products</h2>
                <div className="flex flex-col gap-2">
                    {products.map(product => {
                        const inCart = items.some(item => item.id === product.id);

                        return(
                            <div key={product.id} className="flex items-center justify-between border-2 border-black rounded p-3">
                                <span>{product.name} - ${product.price}</span>
                                <button className={buttonClass} disabled={inCart} onClick={() => dispatch(addItem(product))}>
                                    {inCart ? "In cart" : "Add"}
                                </button>
                            </div>
                        )
                    })}
                </div>
            </section>

            <section>
                <h2 className="text-xl font-bold mb-2">Cart</h2>
                {items.length === 0 && <p>The cart is empty</p>}
                <div className="flex flex-col gap-2">
                    {items.map(item => (
                        <div key={item.id} className="flex items-center justify-between border-2 border-black rounded p-3">
                            <span>{item.name} - ${item.price}</span>
                            <button
                                className="bg-red-800 hover:bg-red-900 text-white font-bold py-2 px-4 rounded"
                                onClick={() => dispatch(removeItem(item.id))}
                            >
                                Remove
                            </button>
                        </div>
                    ))}
                </div>
                <p className="text-xl font-bold mt-4">Total: ${total.toFixed(2)}</p>
                <button className={`${buttonClass} mt-2`} disabled={items.length === 0} onClick={() => dispatch(clearCart())}>
                    Clear cart
                </button>

                <h3 className="font-bold mt-6 mb-1">Store state</h3>
                <pre className="bg-gray-100 text-black p-3 rounded text-sm overflow-auto">
                    {JSON.stringify({ items, total }, null, 2)}
                </pre>
            </section>
        </div>
    )
}

export default CartPage