import React, { createContext, useContext, useState, useEffect } from 'react';
import { ref, push, set, onValue, remove } from 'firebase/database';
import { database } from '../config/firebase';
import { message } from 'antd';

const CartContext = createContext();

export const useCart = () => {
    const context = useContext(CartContext);
    if (!context) {
        throw new Error('useCart must be used within CartProvider');
    }
    return context;
};

export const CartProvider = ({ children, user }) => {
    const [cartItems, setCartItems] = useState([]);
    const [orders, setOrders] = useState([]);
    const [loading, setLoading] = useState(false);

    // Load cart items from Firebase
    useEffect(() => {
        if (!user) return;

        const cartRef = ref(database, `carts/${user.uid}`);
        const unsubscribe = onValue(cartRef, (snapshot) => {
            const data = snapshot.val();
            if (data) {
                const items = Object.keys(data).map(key => ({
                    id: key,
                    ...data[key]
                }));
                setCartItems(items);
            } else {
                setCartItems([]);
            }
        });

        return () => unsubscribe();
    }, [user]);

    // Load orders from Firebase
    useEffect(() => {
        if (!user) return;

        const ordersRef = ref(database, `orders/${user.uid}`);
        const unsubscribe = onValue(ordersRef, (snapshot) => {
            const data = snapshot.val();
            if (data) {
                const orderList = Object.keys(data).map(key => ({
                    id: key,
                    ...data[key]
                }));
                setOrders(orderList.sort((a, b) => new Date(b.date) - new Date(a.date)));
            } else {
                setOrders([]);
            }
        });

        return () => unsubscribe();
    }, [user]);

    // Add item to cart
    const addToCart = async (product) => {
        if (!user) {
            message.error('Please login first!');
            return;
        }

        setLoading(true);
        try {
            const cartRef = ref(database, `carts/${user.uid}`);
            const newItemRef = push(cartRef);

            await set(newItemRef, {
                productId: product.id,
                title: product.title,
                price: product.price,
                discountPercentage: product.discountPercentage,
                thumbnail: product.thumbnail,
                quantity: 1,
                addedAt: new Date().toISOString()
            });

            message.success('Product added to cart!');
        } catch (error) {
            console.error('Error adding to cart:', error);
            message.error('Failed to add to cart');
        } finally {
            setLoading(false);
        }
    };

    // Remove item from cart
    const removeFromCart = async (itemId) => {
        if (!user) return;

        try {
            const itemRef = ref(database, `carts/${user.uid}/${itemId}`);
            await remove(itemRef);
            message.success('Item removed from cart');
        } catch (error) {
            console.error('Error removing from cart:', error);
            message.error('Failed to remove item');
        }
    };

    // Update quantity
    const updateQuantity = async (itemId, quantity) => {
        if (!user || quantity < 1) return;

        try {
            const itemRef = ref(database, `carts/${user.uid}/${itemId}`);
            const item = cartItems.find(i => i.id === itemId);

            await set(itemRef, {
                ...item,
                quantity
            });
        } catch (error) {
            console.error('Error updating quantity:', error);
            message.error('Failed to update quantity');
        }
    };

    // Place order
    const placeOrder = async () => {
        if (!user || cartItems.length === 0) return;

        setLoading(true);
        try {
            const ordersRef = ref(database, `orders/${user.uid}`);
            const newOrderRef = push(ordersRef);

            const total = cartItems.reduce((sum, item) => {
                const finalPrice = item.price * (1 - item.discountPercentage / 100);
                return sum + (finalPrice * item.quantity);
            }, 0);

            await set(newOrderRef, {
                items: cartItems,
                total: total.toFixed(2),
                date: new Date().toISOString(),
                status: 'Processing'
            });

            // Clear cart
            const cartRef = ref(database, `carts/${user.uid}`);
            await remove(cartRef);

            message.success('Order placed successfully!');
            return true;
        } catch (error) {
            console.error('Error placing order:', error);
            message.error('Failed to place order');
            return false;
        } finally {
            setLoading(false);
        }
    };

    // Calculate total
    const getCartTotal = () => {
        return cartItems.reduce((sum, item) => {
            const finalPrice = item.price * (1 - item.discountPercentage / 100);
            return sum + (finalPrice * item.quantity);
        }, 0);
    };

    const value = {
        cartItems,
        orders,
        loading,
        addToCart,
        removeFromCart,
        updateQuantity,
        placeOrder,
        getCartTotal,
        cartCount: cartItems.length
    };

    return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
};