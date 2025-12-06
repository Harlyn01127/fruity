import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { supabase } from '../supabase';
import Navbar from './Navbar';
import Swal from 'sweetalert2';

const AddToCart = () => {
    const [cartItems, setCartItems] = useState([]);
    const [loading, setLoading] = useState(true);
    const [processingCheckout, setProcessingCheckout] = useState(false);
    const navigate = useNavigate();

    // Fetch cart items with product details
    const fetchCartItems = async () => {
        try {
            setLoading(true);
            const { data: { user } } = await supabase.auth.getUser();

            if (!user) {
                navigate('/');
                return;
            }

            const { data, error } = await supabase
                .from('cart')
                .select(`
					id,
					quantity,
					product_id,
					products (
						id,
						name,
						description,
						price,
						image_url,
						stock,
						category
					)
				`)
                .eq('user_id', user.id)
                .order('created_at', { ascending: false });

            if (error) throw error;
            setCartItems(data || []);
        } catch (error) {
            console.error('Error fetching cart items:', error);
            await Swal.fire({
                icon: 'error',
                title: 'Error',
                text: 'Failed to load cart items',
                confirmButtonColor: '#84cc16'
            });
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchCartItems();
    }, []);

    // Update quantity with optimistic UI update
    const updateQuantity = async (cartId, newQuantity, stock) => {
        if (newQuantity < 1) return;
        if (newQuantity > stock) {
            await Swal.fire({
                icon: 'warning',
                title: 'Stock Limit',
                text: `Only ${stock} items available in stock`,
                confirmButtonColor: '#84cc16'
            });
            return;
        }

        // Optimistic update - update UI immediately
        setCartItems(prevItems =>
            prevItems.map(item =>
                item.id === cartId ? { ...item, quantity: newQuantity } : item
            )
        );

        // Update database in background
        try {
            const { error } = await supabase
                .from('cart')
                .update({ quantity: newQuantity })
                .eq('id', cartId);

            if (error) {
                // Revert on error
                fetchCartItems();
                throw error;
            }
        } catch (error) {
            console.error('Error updating quantity:', error);
            await Swal.fire({
                icon: 'error',
                title: 'Error',
                text: 'Failed to update quantity',
                confirmButtonColor: '#84cc16'
            });
        }
    };

    // Remove item from cart
    const removeItem = async (cartId) => {
        const result = await Swal.fire({
            title: 'Remove Item?',
            text: "Are you sure you want to remove this item from your cart?",
            icon: 'warning',
            showCancelButton: true,
            confirmButtonColor: '#84cc16',
            cancelButtonColor: '#ef4444',
            confirmButtonText: 'Yes, remove it',
            cancelButtonText: 'Cancel'
        });

        if (!result.isConfirmed) return;

        try {
            const { error } = await supabase
                .from('cart')
                .delete()
                .eq('id', cartId);

            if (error) throw error;

            await Swal.fire({
                icon: 'success',
                title: 'Removed!',
                text: 'Item removed from cart',
                confirmButtonColor: '#84cc16',
                timer: 1500,
                showConfirmButton: false
            });

            fetchCartItems();
        } catch (error) {
            console.error('Error removing item:', error);
            await Swal.fire({
                icon: 'error',
                title: 'Error',
                text: 'Failed to remove item',
                confirmButtonColor: '#84cc16'
            });
        }
    };

    // Calculate total
    const calculateTotal = () => {
        return cartItems.reduce((total, item) => {
            return total + (item.products.price * item.quantity);
        }, 0);
    };

    // Calculate total quantity
    const getTotalQuantity = () => {
        return cartItems.reduce((sum, item) => sum + item.quantity, 0);
    };

    const handleBackToDashboard = () => {
        navigate('/user');
    };

    const handleCheckout = async () => {
        if (cartItems.length === 0) {
            await Swal.fire({
                icon: 'warning',
                title: 'Cart is empty',
                text: 'Please add items to your cart before checking out',
                confirmButtonColor: '#84cc16'
            });
            return;
        }

        try {
            setProcessingCheckout(true);
            const apiBaseUrl = import.meta.env.VITE_API_BASE_URL || 'http://localhost:4242';

            const { data: { user } } = await supabase.auth.getUser();
            if (!user) {
                await Swal.fire({
                    icon: 'warning',
                    title: 'Please Login',
                    text: 'You need to be logged in to checkout',
                    confirmButtonColor: '#84cc16'
                });
                setProcessingCheckout(false);
                navigate('/');
                return;
            }

            const response = await fetch(`${apiBaseUrl}/create-checkout-session`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                    userId: user.id,
                    items: cartItems.map((item) => ({
                        id: item.products.id,
                        name: item.products.name,
                        quantity: item.quantity,
                        price: item.products.price
                    })),
                    successUrl: `${window.location.origin}/user`,
                    cancelUrl: window.location.href
                })
            });

            if (!response.ok) {
                throw new Error('Failed to initiate checkout');
            }

            const data = await response.json();

            if (data.url) {
                window.location.href = data.url;
                return;
            }

            await Swal.fire({
                icon: 'error',
                title: 'Error',
                text: 'Payment session could not be created',
                confirmButtonColor: '#84cc16'
            });
        } catch (error) {
            console.error('Error during checkout:', error);
            await Swal.fire({
                icon: 'error',
                title: 'Error',
                text: 'Failed to start payment. Please try again.',
                confirmButtonColor: '#84cc16'
            });
        } finally {
            setProcessingCheckout(false);
        }
    };

    return (
        <div className="min-h-screen bg-slate-50 pb-24">
            {/* Header */}
            <header className="sticky top-0 z-10 border-b border-slate-200 bg-white/80 backdrop-blur-sm">
                <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
                    <div className="flex h-16 items-center justify-between">
                        <div className="flex items-center gap-3">
                            <button
                                onClick={handleBackToDashboard}
                                className="flex h-10 w-10 items-center justify-center rounded-lg bg-slate-100 hover:bg-slate-200 transition-colors"
                            >
                                <svg className="h-5 w-5 text-slate-700" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                                    <path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" />
                                </svg>
                            </button>
                            <h1 className="text-xl font-bold text-slate-900">Shopping Cart</h1>
                        </div>
                        <div className="flex items-center gap-2">
                            <div className="flex items-center gap-1.5 rounded-full bg-lime-100 px-3 py-1.5">
                                <svg className="h-4 w-4 text-lime-600" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                                    <path strokeLinecap="round" strokeLinejoin="round" d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z" />
                                </svg>
                                <span className="text-sm font-semibold text-lime-700">{cartItems.length}</span>
                            </div>
                            <span className="text-sm font-medium text-slate-600">{getTotalQuantity()} total items</span>
                        </div>
                    </div>
                </div>
            </header>

            {/* Main Content */}
            <main className="mx-auto max-w-4xl px-4 py-6 sm:px-6 lg:px-8">
                {loading ? (
                    <div className="flex items-center justify-center py-12">
                        <div className="text-center">
                            <div className="mx-auto h-12 w-12 animate-spin rounded-full border-4 border-lime-500 border-t-transparent"></div>
                            <p className="mt-4 text-slate-500">Loading cart...</p>
                        </div>
                    </div>
                ) : cartItems.length === 0 ? (
                    <div className="rounded-lg border-2 border-dashed border-slate-200 bg-white px-6 py-12 text-center">
                        <svg className="mx-auto h-16 w-16 text-slate-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z" />
                        </svg>
                        <h3 className="mt-4 text-lg font-medium text-slate-900">Your cart is empty</h3>
                        <p className="mt-2 text-sm text-slate-500">Add some products to get started!</p>
                        <button
                            onClick={handleBackToDashboard}
                            className="mt-6 inline-flex items-center gap-2 rounded-lg bg-lime-500 px-6 py-3 text-sm font-medium text-white hover:bg-lime-600 transition-colors"
                        >
                            <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                                <path strokeLinecap="round" strokeLinejoin="round" d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
                            </svg>
                            Continue Shopping
                        </button>
                    </div>
                ) : (
                    <div className="space-y-4">
                        {/* Cart Items */}
                        <div className="space-y-3">
                            {cartItems.map((item) => (
                                <div key={item.id} className="overflow-hidden rounded-lg border border-slate-200 bg-white shadow-sm">
                                    <div className="flex gap-4 p-4">
                                        {/* Product Image */}
                                        <div className="h-24 w-24 flex-shrink-0 overflow-hidden rounded-lg bg-slate-50">
                                            {item.products.image_url ? (
                                                <img
                                                    src={item.products.image_url}
                                                    alt={item.products.name}
                                                    className="h-full w-full object-cover"
                                                />
                                            ) : (
                                                <div className="flex h-full w-full items-center justify-center">
                                                    <svg className="h-8 w-8 text-slate-300" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                                                    </svg>
                                                </div>
                                            )}
                                        </div>

                                        {/* Product Details */}
                                        <div className="flex flex-1 flex-col justify-between">
                                            <div>
                                                <div className="flex items-start justify-between">
                                                    <div className="flex-1">
                                                        <h3 className="font-semibold text-slate-900">{item.products.name}</h3>
                                                        <p className="mt-1 text-sm text-slate-600 line-clamp-2">{item.products.description}</p>

                                                        {/* Category and Stock Info */}
                                                        <div className="mt-2 flex items-center gap-2 flex-wrap">
                                                            {/* Category Badge */}
                                                            {item.products.category && (
                                                                <span className={`inline-flex items-center rounded-full border px-2 py-0.5 text-xs font-semibold ${item.products.category === 'Fruit Juice' ? 'bg-orange-100 text-orange-700 border-orange-300' :
                                                                    item.products.category === 'Smoothie' ? 'bg-purple-100 text-purple-700 border-purple-300' :
                                                                        item.products.category === 'Detox' ? 'bg-green-100 text-green-700 border-green-300' :
                                                                            item.products.category === 'Energy Drink' ? 'bg-red-100 text-red-700 border-red-300' :
                                                                                item.products.category === 'Tea' ? 'bg-amber-100 text-amber-700 border-amber-300' :
                                                                                    'bg-slate-100 text-slate-700 border-slate-300'
                                                                    }`}>
                                                                    {item.products.category}
                                                                </span>
                                                            )}

                                                            {/* Stock Info */}
                                                            <span className={`inline-flex items-center gap-1 text-xs font-medium ${item.products.stock === 0 ? 'text-red-600' :
                                                                item.products.stock < 10 ? 'text-orange-600' :
                                                                    'text-green-600'
                                                                }`}>
                                                                <svg className="h-3 w-3" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                                                                    <path strokeLinecap="round" strokeLinejoin="round" d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
                                                                </svg>
                                                                {item.products.stock === 0 ? 'Out of Stock' : `${item.products.stock} in stock`}
                                                            </span>
                                                        </div>
                                                    </div>
                                                    <button
                                                        onClick={() => removeItem(item.id)}
                                                        className="ml-4 rounded-lg p-1.5 text-slate-400 hover:bg-red-50 hover:text-red-600 transition-colors"
                                                    >
                                                        <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                                                            <path strokeLinecap="round" strokeLinejoin="round" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                                                        </svg>
                                                    </button>
                                                </div>
                                            </div>

                                            <div className="flex items-center justify-between">
                                                {/* Quantity Controls */}
                                                <div className="flex items-center gap-3">
                                                    <button
                                                        onClick={() => updateQuantity(item.id, item.quantity - 1, item.products.stock)}
                                                        disabled={item.quantity <= 1}
                                                        className="flex h-8 w-8 items-center justify-center rounded-lg border border-slate-300 bg-white text-slate-700 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50 transition-colors"
                                                    >
                                                        <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                                                            <path strokeLinecap="round" strokeLinejoin="round" d="M20 12H4" />
                                                        </svg>
                                                    </button>
                                                    <span className="w-12 text-center font-medium text-slate-900">{item.quantity}</span>
                                                    <button
                                                        onClick={() => updateQuantity(item.id, item.quantity + 1, item.products.stock)}
                                                        disabled={item.quantity >= item.products.stock}
                                                        className="flex h-8 w-8 items-center justify-center rounded-lg border border-slate-300 bg-white text-slate-700 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50 transition-colors"
                                                    >
                                                        <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                                                            <path strokeLinecap="round" strokeLinejoin="round" d="M12 4v16m8-8H4" />
                                                        </svg>
                                                    </button>
                                                </div>

                                                {/* Price */}
                                                <div className="text-right">
                                                    <p className="text-lg font-bold text-lime-600">₱{Math.round(item.products.price * item.quantity)}</p>
                                                    <p className="text-xs text-slate-500">₱{Math.round(item.products.price)} each</p>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>

                        {/* Cart Summary */}
                        <div className="rounded-lg border border-slate-200 bg-white p-6 shadow-sm">
                            <h2 className="text-lg font-semibold text-slate-900">Order Summary</h2>
                            <div className="mt-4 space-y-2">
                                <div className="flex justify-between text-sm">
                                    <span className="text-slate-600">Subtotal ({getTotalQuantity()} items)</span>
                                    <span className="font-medium text-slate-900">₱{Math.round(calculateTotal())}</span>
                                </div>
                                <div className="flex justify-between text-sm">
                                    <span className="text-slate-600">Shipping</span>
                                    <span className="font-medium text-slate-900">Free</span>
                                </div>
                                <div className="border-t border-slate-200 pt-2">
                                    <div className="flex justify-between">
                                        <span className="text-base font-semibold text-slate-900">Total</span>
                                        <span className="text-xl font-bold text-lime-600">₱{Math.round(calculateTotal())}</span>
                                    </div>
                                </div>
                            </div>
                            <button
                                onClick={handleCheckout}
                                disabled={processingCheckout || cartItems.length === 0}
                                className="mt-6 w-full rounded-lg bg-lime-500 px-6 py-3 text-sm font-medium text-white hover:bg-lime-600 transition-colors shadow-lg shadow-lime-500/30 disabled:opacity-50 disabled:cursor-not-allowed"
                            >
                                {processingCheckout ? 'Processing...' : 'Proceed to Checkout'}
                            </button>
                            <button
                                onClick={handleBackToDashboard}
                                className="mt-3 w-full rounded-lg border border-slate-300 bg-white px-6 py-3 text-sm font-medium text-slate-700 hover:bg-slate-50 transition-colors"
                            >
                                Continue Shopping
                            </button>
                        </div>
                    </div>
                )}
            </main>

            {/* Mobile Bottom Navigation */}
            <Navbar />
        </div>
    );
};

export default AddToCart;
