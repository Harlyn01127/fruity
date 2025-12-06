import { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { supabase } from '../supabase';
import Navbar from './Navbar';
import Swal from 'sweetalert2';
import fruityLogo from '../assets/fruity.jpg';

// Add custom styles for hiding scrollbar
const styles = `
	.scrollbar-hide::-webkit-scrollbar {
		display: none;
	}
	.scrollbar-hide {
		-ms-overflow-style: none;
		scrollbar-width: none;
	}
`;

const Dashboard = () => {
	const [products, setProducts] = useState([]);
	const [loading, setLoading] = useState(true);
	const [searchQuery, setSearchQuery] = useState('');
	const [selectedCategory, setSelectedCategory] = useState('All');
	const [addingToCart, setAddingToCart] = useState(null);
	const [cartRefreshKey, setCartRefreshKey] = useState(0);
	const hasConfirmedRef = useRef(false);
	const navigate = useNavigate();

	// Category color mapping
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

	// Get stock status color
	const getStockColor = (stock) => {
		if (stock === 0) return 'text-red-600';
		if (stock < 10) return 'text-orange-600';
		return 'text-green-600';
	};

	// Fetch all products
	const fetchProducts = async () => {
		try {
			setLoading(true);
			const { data, error } = await supabase
				.from('products')
				.select('*')
				.order('created_at', { ascending: false });

			if (error) throw error;
			setProducts(data || []);
		} catch (error) {
			console.error('Error fetching products:', error);
		} finally {
			setLoading(false);
		}
	};

	useEffect(() => {
		fetchProducts();
	}, []);

	const confirmOrder = async (sessionId) => {
		try {
			const apiBaseUrl = import.meta.env.VITE_API_BASE_URL || 'http://localhost:4242';
			const response = await fetch(`${apiBaseUrl}/confirm-order`, {
				method: 'POST',
				headers: {
					'Content-Type': 'application/json',
				},
				body: JSON.stringify({ sessionId }),
			});

			if (!response.ok) {
				console.error('Failed to confirm order');
				return;
			}

			// Refresh cart count (cart was cleared by backend)
			setCartRefreshKey((prev) => prev + 1);

			await Swal.fire({
				icon: 'success',
				title: 'Payment Successful',
				text: 'Thank you for your order! Your payment has been processed.',
				confirmButtonColor: '#84cc16',
			});

			// Redirect to orders page to show the completed order
			navigate('/user/orders');
		} catch (error) {
			console.error('Error confirming order:', error);
		}
	};

	useEffect(() => {
		const params = new URLSearchParams(window.location.search);
		const sessionId = params.get('session_id');
		if (sessionId && !hasConfirmedRef.current) {
			hasConfirmedRef.current = true;
			confirmOrder(sessionId);
		}
	}, []);

	// Filter products based on search query and category
	const filteredProducts = products.filter(product => {
		const matchesSearch = product.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
			product.description.toLowerCase().includes(searchQuery.toLowerCase());
		const matchesCategory = selectedCategory === 'All' || product.category === selectedCategory;
		return matchesSearch && matchesCategory;
	});

	// Add to cart function
	const handleAddToCart = async (product) => {
		try {
			setAddingToCart(product.id);

			// Get current user
			const { data: { user } } = await supabase.auth.getUser();

			if (!user) {
				await Swal.fire({
					icon: 'warning',
					title: 'Please Login',
					text: 'You need to be logged in to add items to cart',
					confirmButtonColor: '#84cc16'
				});
				navigate('/');
				return;
			}

			// Check if product already in cart
			const { data: existingItem, error: checkError } = await supabase
				.from('cart')
				.select('*')
				.eq('user_id', user.id)
				.eq('product_id', product.id)
				.single();

			if (checkError && checkError.code !== 'PGRST116') {
				throw checkError;
			}

			if (existingItem) {
				// Update quantity if already in cart
				const newQuantity = existingItem.quantity + 1;

				if (newQuantity > product.stock) {
					await Swal.fire({
						icon: 'warning',
						title: 'Stock Limit',
						text: `Only ${product.stock} items available in stock`,
						confirmButtonColor: '#84cc16'
					});
					return;
				}

				const { error: updateError } = await supabase
					.from('cart')
					.update({ quantity: newQuantity })
					.eq('id', existingItem.id);

				if (updateError) throw updateError;
			} else {
				// Add new item to cart
				const { error: insertError } = await supabase
					.from('cart')
					.insert([{
						user_id: user.id,
						product_id: product.id,
						quantity: 1
					}]);

				if (insertError) throw insertError;
			}

			setCartRefreshKey((prev) => prev + 1);

			await Swal.fire({
				icon: 'success',
				title: 'Added to Cart!',
				text: `${product.name} has been added to your cart`,
				confirmButtonColor: '#84cc16',
				timer: 1500,
				showConfirmButton: false
			});
		} catch (error) {
			console.error('Error adding to cart:', error);
			await Swal.fire({
				icon: 'error',
				title: 'Error',
				text: 'Failed to add item to cart. Please try again.',
				confirmButtonColor: '#84cc16'
			});
		} finally {
			setAddingToCart(null);
		}
	};

	const handleLogout = () => {
		navigate('/');
	};

	return (
		<>
			<style>{styles}</style>
			<div className="min-h-screen bg-slate-50">
				{/* Header */}
				<header className="sticky top-0 z-10 border-b border-slate-200 bg-white/80 backdrop-blur-sm">
					<div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
						<div className="flex h-16 items-center justify-between">
							<div className="flex items-center gap-3">
								<img
									src={fruityLogo}
									alt="Fruity Logo"
									className="h-10 w-10 rounded-full object-cover"
								/>
								<h1 className="text-xl font-bold text-slate-900">Fruity</h1>
							</div>
							<button
								onClick={handleLogout}
								className="inline-flex items-center gap-2 rounded-lg bg-lime-500 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-lime-600"
							>
								<svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
									<path strokeLinecap="round" strokeLinejoin="round" d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
								</svg>
								Logout
							</button>
						</div>
					</div>
				</header>

				{/* Main Content */}
				<main className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8 pb-24">
					{/* Page Header */}
					<div className="mb-6">
						<h2 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">Products</h2>
						<p className="mt-1 text-sm text-slate-600 sm:text-base">Browse our collection of fresh products</p>
					</div>

					{/* Search Bar */}
					<div className="mb-4">
						<div className="relative">
							<div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3">
								<svg className="h-5 w-5 text-slate-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
									<path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
								</svg>
							</div>
							<input
								type="text"
								placeholder="Search products..."
								value={searchQuery}
								onChange={(e) => setSearchQuery(e.target.value)}
								className="w-full rounded-lg border border-slate-300 bg-white py-2.5 pl-10 pr-4 text-sm focus:border-lime-500 focus:outline-none focus:ring-2 focus:ring-lime-500/20"
							/>
						</div>
					</div>

					{/* Category Filters - Horizontal Scrollable */}
					{products.length > 0 && (
						<div className="mb-6 -mx-4 px-4 sm:mx-0 sm:px-0">
							<div className="flex gap-2 overflow-x-auto pb-2 scrollbar-hide">
								{['All', 'Fruit Juice', 'Smoothie', 'Detox', 'Energy Drink', 'Tea', 'Other'].map((category) => {
									const categoryColor = category !== 'All' ? getCategoryColor(category) : null;
									const isSelected = selectedCategory === category;
									const count = category === 'All'
										? products.length
										: products.filter(p => p.category === category).length;

									return (
										<button
											key={category}
											onClick={() => setSelectedCategory(category)}
											className={`inline-flex items-center whitespace-nowrap rounded-full border px-4 py-2 text-sm font-semibold transition-all flex-shrink-0 ${isSelected
												? category === 'All'
													? 'bg-lime-500 text-white border-lime-500 shadow-lg shadow-lime-500/30'
													: `${categoryColor.bg} ${categoryColor.text} ${categoryColor.border} shadow-md`
												: 'bg-white text-slate-600 border-slate-200 hover:border-slate-300 hover:bg-slate-50'
												}`}
										>
											{category}
											<span className={`ml-2 rounded-full px-2 py-0.5 text-xs ${isSelected ? 'bg-white/20' : 'bg-slate-100'
												}`}>
												{count}
											</span>
										</button>
									);
								})}
							</div>
						</div>
					)}

					{/* Products Grid */}
					{loading ? (
						<div className="flex items-center justify-center py-12">
							<div className="text-center">
								<div className="mx-auto h-12 w-12 animate-spin rounded-full border-4 border-lime-500 border-t-transparent"></div>
								<p className="mt-4 text-slate-500">Loading products...</p>
							</div>
						</div>
					) : filteredProducts.length === 0 ? (
						<div className="rounded-lg border-2 border-dashed border-slate-200 bg-white px-6 py-12 text-center">
							<svg className="mx-auto h-12 w-12 text-slate-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
								<path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
							</svg>
							<h3 className="mt-4 text-sm font-medium text-slate-900">
								{searchQuery || selectedCategory !== 'All' ? 'No products found' : 'No products available'}
							</h3>
							<p className="mt-1 text-sm text-slate-500">
								{searchQuery || selectedCategory !== 'All' ? 'Try adjusting your filters' : 'Check back later for new products'}
							</p>
						</div>
					) : (
						<div className="grid gap-3 grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
							{filteredProducts.map((product) => {
								const categoryColor = getCategoryColor(product.category);
								const stockColor = getStockColor(product.stock || 0);

								return (
									<div key={product.id} className="group overflow-hidden rounded-lg bg-white shadow-sm border border-slate-100 transition-all hover:shadow-md">
										{/* Product Image */}
										<div className="relative aspect-square overflow-hidden bg-slate-50">
											{product.image_url ? (
												<img
													src={product.image_url}
													alt={product.name}
													className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
												/>
											) : (
												<div className="flex h-full w-full items-center justify-center">
													<svg className="h-10 w-10 text-slate-300" fill="none" viewBox="0 0 24 24" stroke="currentColor">
														<path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
													</svg>
												</div>
											)}

											{/* Category Badge */}
											{product.category && (
												<div className="absolute top-1.5 left-1.5">
													<span className={`inline-flex items-center rounded-full border px-2 py-0.5 text-xs font-semibold ${categoryColor.bg} ${categoryColor.text} ${categoryColor.border}`}>
														{product.category}
													</span>
												</div>
											)}
										</div>

										{/* Product Info */}
										<div className="p-3">
											<h3 className="text-sm font-semibold text-slate-900 line-clamp-1">{product.name}</h3>
											<p className="mt-1 text-xs text-slate-600 line-clamp-2">{product.description}</p>

											{/* Stock Information */}
											<div className="mt-2 flex items-center gap-1">
												<svg className={`h-3 w-3 ${stockColor}`} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
													<path strokeLinecap="round" strokeLinejoin="round" d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
												</svg>
												<span className={`text-xs font-medium ${stockColor}`}>
													{product.stock === 0 ? 'Out of Stock' : `${product.stock} in stock`}
												</span>
											</div>

											<div className="mt-3 flex items-center justify-between gap-2">
												<p className="text-lg font-bold text-lime-600">₱{Math.round(product.price)}</p>
												<button
													onClick={() => handleAddToCart(product)}
													disabled={product.stock === 0 || addingToCart === product.id}
													className={`inline-flex items-center gap-1 rounded-lg px-3 py-1.5 text-xs font-medium text-white transition-all ${product.stock === 0 || addingToCart === product.id
														? 'bg-slate-300 cursor-not-allowed'
														: 'bg-lime-500 hover:bg-lime-600 hover:shadow-md hover:shadow-lime-500/30'
														}`}
												>
													{addingToCart === product.id ? (
														<>
															<svg className="h-3 w-3 animate-spin" fill="none" viewBox="0 0 24 24">
																<circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
																<path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
															</svg>
															Adding...
														</>
													) : (
														<>
															<svg className="h-3 w-3" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
																<path strokeLinecap="round" strokeLinejoin="round" d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z" />
															</svg>
															{product.stock === 0 ? 'Sold Out' : 'Add'}
														</>
													)}
												</button>
											</div>
										</div>
									</div>
								);
							})}
						</div>
					)}
				</main>

				{/* Mobile Bottom Navigation */}
				<Navbar refreshTrigger={cartRefreshKey} />
			</div>
		</>
	);
};

export default Dashboard;
