import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { supabase } from '../supabase';
import Navbar from './Navbar';
import Swal from 'sweetalert2';

const Order = () => {
    const [orders, setOrders] = useState([]);
    const [loading, setLoading] = useState(true);
    const navigate = useNavigate();

    // Fetch orders with order items and product details
    const fetchOrders = async () => {
        try {
            setLoading(true);
            const { data: { user } } = await supabase.auth.getUser();

            if (!user) {
                navigate('/');
                return;
            }

            // Fetch orders
            const { data: ordersData, error: ordersError } = await supabase
                .from('orders')
                .select('*')
                .eq('user_id', user.id)
                .order('created_at', { ascending: false });

            if (ordersError) throw ordersError;

            // Fetch order items with product details for each order
            const ordersWithItems = await Promise.all(
                (ordersData || []).map(async (order) => {
                    const { data: itemsData, error: itemsError } = await supabase
                        .from('order_items')
                        .select(`
                            *,
                            products (
                                id,
                                name,
                                description,
                                image_url,
                                category
                            )
                        `)
                        .eq('order_id', order.id);

                    if (itemsError) {
                        console.error('Error fetching order items:', itemsError);
                        return { ...order, items: [] };
                    }

                    return { ...order, items: itemsData || [] };
                })
            );

            setOrders(ordersWithItems);
        } catch (error) {
            console.error('Error fetching orders:', error);
            await Swal.fire({
                icon: 'error',
                title: 'Error',
                text: 'Failed to load orders',
                confirmButtonColor: '#84cc16'
            });
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchOrders();
    }, []);

    const handleBackToDashboard = () => {
        navigate('/user');
    };

    // Get status color (aligned with admin OrderManagement)
    const getStatusColor = (status) => {
        switch (status?.toLowerCase()) {
            case 'approved':
            case 'completed':
                return { bg: 'bg-green-100', text: 'text-green-700', border: 'border-green-300' };
            case 'pending':
                return { bg: 'bg-orange-100', text: 'text-orange-700', border: 'border-orange-300' };
            case 'cancelled':
                return { bg: 'bg-red-100', text: 'text-red-700', border: 'border-red-300' };
            default:
                return { bg: 'bg-slate-100', text: 'text-slate-700', border: 'border-slate-300' };
        }
    };

    // Get category color
    const getCategoryColor = (category) => {
        const colors = {
            'Fruit Juice': { bg: 'bg-orange-100', text: 'text-orange-700', border: 'border-orange-300' },
            'Smoothie': { bg: 'bg-purple-100', text: 'text-purple-700', border: 'border-purple-300' },
            'Detox': { bg: 'bg-green-100', text: 'text-green-700', border: 'border-green-300' },
            'Energy Drink': { bg: 'bg-red-100', text: 'text-red-700', border: 'border-red-300' },
            'Tea': { bg: 'bg-amber-100', text: 'text-amber-700', border: 'border-amber-300' },
            'Other': { bg: 'bg-slate-100', text: 'text-slate-700', border: 'border-slate-300' }
        };
        return colors[category] || colors['Other'];
    };

    // Format date
    const formatDate = (dateString) => {
        const date = new Date(dateString);
        return date.toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'short',
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        });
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
                            <h1 className="text-xl font-bold text-slate-900">My Orders</h1>
                        </div>
                        <div className="flex items-center gap-2">
                            <div className="flex items-center gap-1.5 rounded-full bg-lime-100 px-3 py-1.5">
                                <svg className="h-4 w-4 text-lime-600" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                                    <path strokeLinecap="round" strokeLinejoin="round" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                                </svg>
                                <span className="text-sm font-semibold text-lime-700">{orders.length}</span>
                            </div>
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
                            <p className="mt-4 text-slate-500">Loading orders...</p>
                        </div>
                    </div>
                ) : orders.length === 0 ? (
                    <div className="rounded-lg border-2 border-dashed border-slate-200 bg-white px-6 py-12 text-center">
                        <svg className="mx-auto h-16 w-16 text-slate-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                        </svg>
                        <h3 className="mt-4 text-lg font-medium text-slate-900">No orders yet</h3>
                        <p className="mt-2 text-sm text-slate-500">Start shopping to see your orders here!</p>
                        <button
                            onClick={handleBackToDashboard}
                            className="mt-6 inline-flex items-center gap-2 rounded-lg bg-lime-500 px-6 py-3 text-sm font-medium text-white hover:bg-lime-600 transition-colors"
                        >
                            <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                                <path strokeLinecap="round" strokeLinejoin="round" d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z" />
                            </svg>
                            Start Shopping
                        </button>
                    </div>
                ) : (
                    <div className="space-y-4">
                        {orders.map((order) => {
                            const statusColor = getStatusColor(order.status);
                            return (
                                <div key={order.id} className="overflow-hidden rounded-lg border border-slate-200 bg-white shadow-sm">
                                    {/* Order Header */}
                                    <div className="border-b border-slate-100 bg-slate-50 px-4 py-3 sm:px-6">
                                        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                                            <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:gap-4">
                                                <div>
                                                    <p className="text-xs text-slate-500">Order ID</p>
                                                    <p className="font-mono text-sm font-medium text-slate-900">#{order.id.slice(0, 8)}</p>
                                                </div>
                                                <div className="hidden h-8 w-px bg-slate-200 sm:block"></div>
                                                <div>
                                                    <p className="text-xs text-slate-500">Date</p>
                                                    <p className="text-sm font-medium text-slate-900">{formatDate(order.created_at)}</p>
                                                </div>
                                            </div>
                                            <div className="flex items-center gap-3">
                                                <span className={`inline-flex items-center rounded-full border px-3 py-1 text-xs font-semibold ${statusColor.bg} ${statusColor.text} ${statusColor.border}`}>
                                                    {order.status.charAt(0).toUpperCase() + order.status.slice(1)}
                                                </span>
                                            </div>
                                        </div>
                                    </div>

                                    {/* Order Items */}
                                    <div className="divide-y divide-slate-100">
                                        {order.items.map((item) => {
                                            const categoryColor = getCategoryColor(item.products?.category);
                                            return (
                                                <div key={item.id} className="p-4 sm:p-6">
                                                    <div className="flex gap-4">
                                                        {/* Product Image */}
                                                        <div className="h-16 w-16 flex-shrink-0 overflow-hidden rounded-lg bg-slate-50 sm:h-20 sm:w-20">
                                                            {item.products?.image_url ? (
                                                                <img
                                                                    src={item.products.image_url}
                                                                    alt={item.products.name}
                                                                    className="h-full w-full object-cover"
                                                                />
                                                            ) : (
                                                                <div className="flex h-full w-full items-center justify-center">
                                                                    <svg className="h-6 w-6 text-slate-300 sm:h-8 sm:w-8" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                                                                    </svg>
                                                                </div>
                                                            )}
                                                        </div>

                                                        {/* Product Details */}
                                                        <div className="flex flex-1 flex-col justify-between">
                                                            <div>
                                                                <div className="flex items-start justify-between gap-2">
                                                                    <div className="flex-1">
                                                                        <h3 className="font-semibold text-slate-900 text-sm sm:text-base">{item.products?.name || 'Product'}</h3>
                                                                        {item.products?.description && (
                                                                            <p className="mt-1 text-xs text-slate-600 line-clamp-1 sm:text-sm">{item.products.description}</p>
                                                                        )}
                                                                        {/* Category Badge */}
                                                                        {item.products?.category && (
                                                                            <div className="mt-2">
                                                                                <span className={`inline-flex items-center rounded-full border px-2 py-0.5 text-xs font-semibold ${categoryColor.bg} ${categoryColor.text} ${categoryColor.border}`}>
                                                                                    {item.products.category}
                                                                                </span>
                                                                            </div>
                                                                        )}
                                                                    </div>
                                                                </div>
                                                            </div>

                                                            <div className="mt-2 flex items-center justify-between">
                                                                {/* Quantity */}
                                                                <div className="flex items-center gap-2">
                                                                    <span className="text-xs text-slate-500 sm:text-sm">Qty:</span>
                                                                    <span className="font-medium text-slate-900 text-sm sm:text-base">{item.quantity}</span>
                                                                </div>

                                                                {/* Price */}
                                                                <div className="text-right">
                                                                    <p className="text-base font-bold text-lime-600 sm:text-lg">₱{Math.round(item.line_total)}</p>
                                                                    <p className="text-xs text-slate-500">₱{Math.round(item.unit_price)} each</p>
                                                                </div>
                                                            </div>
                                                        </div>
                                                    </div>
                                                </div>
                                            );
                                        })}
                                    </div>

                                    {/* Order Total */}
                                    <div className="border-t border-slate-200 bg-slate-50 px-4 py-4 sm:px-6">
                                        <div className="flex items-center justify-between">
                                            <span className="text-sm font-semibold text-slate-900 sm:text-base">Order Total</span>
                                            <span className="text-xl font-bold text-lime-600 sm:text-2xl">₱{Math.round(order.total_amount)}</span>
                                        </div>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                )}
            </main>

            {/* Mobile Bottom Navigation */}
            <Navbar />
        </div>
    );
};

export default Order;
