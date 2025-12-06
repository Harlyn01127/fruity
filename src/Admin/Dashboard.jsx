import { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { supabase } from '../supabase';
import Navbar from './Navbar';
import ProductManagement from './ProductManagement';
import OrderManagement from './OrderManagement';

const Dashboard = () => {
	const location = useLocation();
	const navigate = useNavigate();

	// Determine active view from URL
	const getActiveViewFromPath = () => {
		const path = location.pathname;
		if (path.includes('/products')) return 'products';
		if (path.includes('/orders')) return 'orders';
		return 'dashboard';
	};

	const [activeView, setActiveView] = useState(getActiveViewFromPath());
	const [collapsed, setCollapsed] = useState(false);
	const [mobileOpen, setMobileOpen] = useState(false);

	// Dashboard data
	const [stats, setStats] = useState({
		totalRevenue: 0,
		totalOrders: 0,
		pendingOrders: 0,
		totalProducts: 0,
		lowStockProducts: 0
	});
	const [recentOrders, setRecentOrders] = useState([]);
	const [loading, setLoading] = useState(true);

	// Update active view when route changes
	useEffect(() => {
		setActiveView(getActiveViewFromPath());
	}, [location.pathname]);

	// Fetch dashboard data
	useEffect(() => {
		if (activeView === 'dashboard') {
			fetchDashboardData();
		}
	}, [activeView]);

	const fetchDashboardData = async () => {
		try {
			setLoading(true);

			// Fetch orders
			const { data: orders, error: ordersError } = await supabase
				.from('orders')
				.select('*, order_items(*)');

			if (ordersError) throw ordersError;

			// Fetch products
			const { data: products, error: productsError } = await supabase
				.from('products')
				.select('*');

			if (productsError) throw productsError;

			// Calculate stats
			const totalRevenue = orders?.reduce((sum, order) => sum + (order.total_amount || 0), 0) || 0;
			const totalOrders = orders?.length || 0;
			const pendingOrders = orders?.filter(order => order.status === 'pending').length || 0;
			const totalProducts = products?.length || 0;
			const lowStockProducts = products?.filter(product => (product.stock || 0) < 10).length || 0;

			setStats({
				totalRevenue,
				totalOrders,
				pendingOrders,
				totalProducts,
				lowStockProducts
			});

			// Get recent orders (last 5)
			const recent = orders
				?.sort((a, b) => new Date(b.created_at) - new Date(a.created_at))
				.slice(0, 5) || [];
			setRecentOrders(recent);

		} catch (error) {
			console.error('Error fetching dashboard data:', error);
		} finally {
			setLoading(false);
		}
	};

	const handleLogout = () => {
		// Add your logout logic here (e.g., clear auth tokens)
		navigate('/');
	};

	// Get status badge styling
	const getStatusBadge = (status) => {
		const styles = {
			pending: { bg: 'bg-orange-100', text: 'text-orange-700', border: 'border-orange-300' },
			approved: { bg: 'bg-green-100', text: 'text-green-700', border: 'border-green-300' },
			cancelled: { bg: 'bg-red-100', text: 'text-red-700', border: 'border-red-300' }
		};
		return styles[status] || styles.pending;
	};

	return (
		<div className="min-h-screen bg-slate-50">
			<Navbar
				active={activeView}
				onNavigate={setActiveView}
				onLogout={handleLogout}
				collapsed={collapsed}
				onCollapsedChange={setCollapsed}
				mobileOpen={mobileOpen}
				onMobileClose={() => setMobileOpen(false)}
			/>

			{/* Mobile Header with Hamburger */}
			<div className="fixed top-0 right-0 left-0 z-20 flex h-16 items-center justify-between border-b border-slate-200 bg-white px-4 lg:hidden">
				<button
					onClick={() => setMobileOpen(true)}
					className="rounded-lg p-2 text-slate-600 hover:bg-slate-100"
				>
					<svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
						<path strokeLinecap="round" strokeLinejoin="round" d="M4 6h16M4 12h16M4 18h16" />
					</svg>
				</button>
				<h1 className="text-lg font-semibold text-slate-900">Admin Panel</h1>
				<div className="w-10" /> {/* Spacer for centering */}
			</div>

			{/* Main Content */}
			<main className={`transition-all duration-300 
				${collapsed ? 'lg:ml-16' : 'lg:ml-64'}
				pt-16 lg:pt-0
			`}>
				{activeView === 'dashboard' && (
					<div className="p-4 sm:p-6 lg:p-8">
						{/* Header */}
						<div className="mb-6 sm:mb-8">
							<h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900">Dashboard</h1>
							<p className="mt-1 text-sm sm:text-base text-slate-600">Overview of your store performance</p>
						</div>

						{loading ? (
							<div className="flex items-center justify-center py-12">
								<div className="text-slate-500">Loading dashboard...</div>
							</div>
						) : (
							<>
								{/* Stats Grid */}
								<div className="grid gap-4 sm:gap-6 grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 mb-6 sm:mb-8">
									{/* Total Revenue */}
									<div className="group relative overflow-hidden rounded-xl bg-gradient-to-br from-lime-500 to-lime-600 p-6 shadow-lg shadow-lime-500/20 transition-all hover:shadow-xl hover:shadow-lime-500/30">
										<div className="absolute -right-4 -top-4 h-24 w-24 rounded-full bg-white/10" />
										<div className="relative">
											<div className="flex items-center justify-between">
												<div className="rounded-lg bg-white/20 p-2.5">
													<svg className="h-6 w-6 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
														<path strokeLinecap="round" strokeLinejoin="round" d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
													</svg>
												</div>
											</div>
											<div className="mt-4">
												<p className="text-sm font-medium text-lime-100">Total Revenue</p>
												<p className="mt-1 text-2xl sm:text-3xl font-bold text-white">₱{Math.round(stats.totalRevenue).toLocaleString()}</p>
											</div>
										</div>
									</div>

									{/* Total Orders */}
									<div className="group relative overflow-hidden rounded-xl bg-white p-6 shadow-sm border border-slate-100 transition-all hover:shadow-md">
										<div className="flex items-center justify-between">
											<div className="rounded-lg bg-blue-50 p-2.5">
												<svg className="h-6 w-6 text-blue-600" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
													<path strokeLinecap="round" strokeLinejoin="round" d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z" />
												</svg>
											</div>
										</div>
										<div className="mt-4">
											<p className="text-sm font-medium text-slate-600">Total Orders</p>
											<p className="mt-1 text-2xl sm:text-3xl font-bold text-slate-900">{stats.totalOrders}</p>
										</div>
									</div>

									{/* Pending Orders */}
									<div className="group relative overflow-hidden rounded-xl bg-white p-6 shadow-sm border border-slate-100 transition-all hover:shadow-md">
										<div className="flex items-center justify-between">
											<div className="rounded-lg bg-orange-50 p-2.5">
												<svg className="h-6 w-6 text-orange-600" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
													<path strokeLinecap="round" strokeLinejoin="round" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
												</svg>
											</div>
										</div>
										<div className="mt-4">
											<p className="text-sm font-medium text-slate-600">Pending Orders</p>
											<p className="mt-1 text-2xl sm:text-3xl font-bold text-slate-900">{stats.pendingOrders}</p>
										</div>
									</div>

									{/* Total Products */}
									<div className="group relative overflow-hidden rounded-xl bg-white p-6 shadow-sm border border-slate-100 transition-all hover:shadow-md">
										<div className="flex items-center justify-between">
											<div className="rounded-lg bg-purple-50 p-2.5">
												<svg className="h-6 w-6 text-purple-600" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
													<path strokeLinecap="round" strokeLinejoin="round" d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
												</svg>
											</div>
										</div>
										<div className="mt-4">
											<p className="text-sm font-medium text-slate-600">Total Products</p>
											<p className="mt-1 text-2xl sm:text-3xl font-bold text-slate-900">{stats.totalProducts}</p>
											{stats.lowStockProducts > 0 && (
												<p className="mt-1 text-xs text-red-600 font-medium">{stats.lowStockProducts} low stock</p>
											)}
										</div>
									</div>
								</div>

								{/* Recent Orders */}
								<div className="rounded-xl bg-white shadow-sm border border-slate-100 overflow-hidden">
									<div className="border-b border-slate-100 px-4 sm:px-6 py-4">
										<div className="flex items-center justify-between">
											<div>
												<h2 className="text-lg font-semibold text-slate-900">Recent Orders</h2>
												<p className="mt-1 text-sm text-slate-500">Latest customer orders</p>
											</div>
											<button
												onClick={() => setActiveView('orders')}
												className="text-sm font-medium text-lime-600 hover:text-lime-700 transition-colors"
											>
												View all →
											</button>
										</div>
									</div>

									{recentOrders.length === 0 ? (
										<div className="px-4 sm:px-6 py-12 text-center">
											<svg className="mx-auto h-12 w-12 text-slate-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
												<path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
											</svg>
											<h3 className="mt-4 text-sm font-medium text-slate-900">No orders yet</h3>
											<p className="mt-1 text-sm text-slate-500">Orders will appear here when customers make purchases.</p>
										</div>
									) : (
										<div className="overflow-x-auto">
											<table className="w-full">
												<thead className="bg-slate-50 border-b border-slate-100">
													<tr>
														<th className="px-4 sm:px-6 py-3 text-left text-xs font-semibold text-slate-600 uppercase tracking-wider">Order ID</th>
														<th className="px-4 sm:px-6 py-3 text-left text-xs font-semibold text-slate-600 uppercase tracking-wider hidden sm:table-cell">Date</th>
														<th className="px-4 sm:px-6 py-3 text-left text-xs font-semibold text-slate-600 uppercase tracking-wider">Status</th>
														<th className="px-4 sm:px-6 py-3 text-right text-xs font-semibold text-slate-600 uppercase tracking-wider">Amount</th>
													</tr>
												</thead>
												<tbody className="divide-y divide-slate-100">
													{recentOrders.map((order) => {
														const statusStyle = getStatusBadge(order.status);
														return (
															<tr key={order.id} className="hover:bg-slate-50 transition-colors">
																<td className="px-4 sm:px-6 py-4 whitespace-nowrap">
																	<div className="text-sm font-medium text-slate-900">#{order.id.slice(0, 8).toUpperCase()}</div>
																	<div className="text-xs text-slate-500 sm:hidden">
																		{new Date(order.created_at).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
																	</div>
																</td>
																<td className="px-4 sm:px-6 py-4 whitespace-nowrap hidden sm:table-cell">
																	<div className="text-sm text-slate-600">
																		{new Date(order.created_at).toLocaleDateString('en-US', {
																			month: 'short',
																			day: 'numeric',
																			year: 'numeric'
																		})}
																	</div>
																</td>
																<td className="px-4 sm:px-6 py-4 whitespace-nowrap">
																	<span className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold ${statusStyle.bg} ${statusStyle.text} ${statusStyle.border}`}>
																		{order.status.charAt(0).toUpperCase() + order.status.slice(1)}
																	</span>
																</td>
																<td className="px-4 sm:px-6 py-4 whitespace-nowrap text-right">
																	<div className="text-sm font-semibold text-slate-900">₱{Math.round(order.total_amount).toLocaleString()}</div>
																</td>
															</tr>
														);
													})}
												</tbody>
											</table>
										</div>
									)}
								</div>
							</>
						)}
					</div>
				)}

				{activeView === 'products' && (
					<ProductManagement />
				)}

				{activeView === 'orders' && (
					<OrderManagement />
				)}
			</main>
		</div>
	);
};

export default Dashboard;

