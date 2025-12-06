import { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { supabase } from '../supabase';

const Navbar = ({ refreshTrigger }) => {
    const [activeTab, setActiveTab] = useState('home');
    const [cartCount, setCartCount] = useState(0);
    const navigate = useNavigate();
    const location = useLocation();

    // Update active tab based on current route
    useEffect(() => {
        const path = location.pathname;
        if (path === '/user' || path === '/user/') {
            setActiveTab('home');
        } else if (path.includes('/cart')) {
            setActiveTab('cart');
        } else if (path.includes('/orders')) {
            setActiveTab('orders');
        } else if (path.includes('/profile')) {
            setActiveTab('profile');
        }
    }, [location.pathname]);

    // Fetch cart count
    const fetchCartCount = async () => {
        try {
            const { data: { user } } = await supabase.auth.getUser();

            if (!user) return;

            const { data, error } = await supabase
                .from('cart')
                .select('id')
                .eq('user_id', user.id);

            if (error) throw error;

            // Count number of unique products (not quantity)
            setCartCount(data?.length || 0);
        } catch (error) {
            console.error('Error fetching cart count:', error);
        }
    };

    useEffect(() => {
        fetchCartCount();

        // Set up real-time subscription for cart changes
        const channel = supabase
            .channel('cart-changes')
            .on('postgres_changes',
                { event: '*', schema: 'public', table: 'cart' },
                () => {
                    fetchCartCount();
                }
            )
            .subscribe();

        return () => {
            supabase.removeChannel(channel);
        };
    }, []);

    useEffect(() => {
        if (refreshTrigger === undefined) return;
        fetchCartCount();
    }, [refreshTrigger]);

    const handleNavigation = (id) => {
        setActiveTab(id);

        switch (id) {
            case 'home':
                navigate('/user');
                break;
            case 'cart':
                navigate('/user/cart');
                break;
            case 'orders':
                navigate('/user/orders');
                break;
            case 'profile':
                navigate('/user/profile');
                break;
            default:
                break;
        }
    };

    const navItems = [
        {
            id: 'home',
            label: 'Home',
            icon: (
                <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
                </svg>
            )
        },
        {
            id: 'cart',
            label: 'Cart',
            icon: (
                <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z" />
                </svg>
            ),
            badge: cartCount
        },
        {
            id: 'orders',
            label: 'Orders',
            icon: (
                <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-3 7h3m-3 4h3m-6-4h.01M9 16h.01" />
                </svg>
            )
        },
        {
            id: 'profile',
            label: 'Profile',
            icon: (
                <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                </svg>
            )
        }
    ];

    return (
        <nav className="fixed bottom-0 left-0 right-0 z-50 border-t border-slate-200 bg-white shadow-lg">
            <div className="mx-auto max-w-lg">
                <div className="flex items-center justify-around">
                    {navItems.map((item) => (
                        <button
                            key={item.id}
                            onClick={() => handleNavigation(item.id)}
                            className={`relative flex flex-1 flex-col items-center gap-1 py-3 transition-all ${activeTab === item.id
                                ? 'text-lime-500'
                                : 'text-slate-500 hover:text-slate-700'
                                }`}
                        >
                            {/* Icon */}
                            <div className="relative">
                                {item.icon}
                                {/* Badge */}
                                {item.badge > 0 && (
                                    <span className="absolute -right-2 -top-1 flex h-5 w-5 items-center justify-center rounded-full bg-lime-500 text-xs font-bold text-white">
                                        {item.badge}
                                    </span>
                                )}
                            </div>

                            {/* Label */}
                            <span className={`text-xs font-medium ${activeTab === item.id ? 'font-semibold' : ''
                                }`}>
                                {item.label}
                            </span>

                            {/* Active Indicator */}
                            {activeTab === item.id && (
                                <div className="absolute bottom-0 left-1/2 h-1 w-12 -translate-x-1/2 rounded-t-full bg-lime-500" />
                            )}
                        </button>
                    ))}
                </div>
            </div>
        </nav>
    );
};

export default Navbar;
