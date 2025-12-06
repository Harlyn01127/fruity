import { useState, useEffect } from 'react';
import { supabase } from '../supabase';
import Swal from 'sweetalert2';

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

const ProductManagement = () => {
	const [products, setProducts] = useState([]);
	const [loading, setLoading] = useState(true);
	const [showModal, setShowModal] = useState(false);
	const [editingProduct, setEditingProduct] = useState(null);
	const [selectedCategory, setSelectedCategory] = useState('All');
	const [formData, setFormData] = useState({
		name: '',
		description: '',
		price: '',
		image_url: '',
		category: '',
		stock: ''
	});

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

	// Fetch products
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

	// Handle form input
	const handleInputChange = (e) => {
		const { name, value } = e.target;
		setFormData(prev => ({
			...prev,
			[name]: value
		}));
	};

	// Add or update product
	const handleSubmit = async (e) => {
		e.preventDefault();

		try {
			if (editingProduct) {
				// Update existing product
				const { error } = await supabase
					.from('products')
					.update({
						name: formData.name,
						description: formData.description,
						price: parseFloat(formData.price),
						image_url: formData.image_url,
						category: formData.category,
						stock: parseInt(formData.stock)
					})
					.eq('id', editingProduct.id);

				if (error) throw error;

				await Swal.fire({
					icon: 'success',
					title: 'Updated!',
					text: 'Product has been updated successfully.',
					confirmButtonColor: '#84cc16',
					timer: 2000
				});
			} else {
				// Add new product
				// Get current authenticated user
				const { data: { user } } = await supabase.auth.getUser();

				const { error } = await supabase
					.from('products')
					.insert([{
						name: formData.name,
						description: formData.description,
						price: parseFloat(formData.price),
						image_url: formData.image_url,
						category: formData.category,
						stock: parseInt(formData.stock),
						created_by: user?.id  // Track who created this product
					}]);

				if (error) throw error;

				await Swal.fire({
					icon: 'success',
					title: 'Added!',
					text: 'Product has been added successfully.',
					confirmButtonColor: '#84cc16',
					timer: 2000
				});
			}

			// Reset form and close modal
			setFormData({ name: '', description: '', price: '', image_url: '', category: '', stock: '' });
			setEditingProduct(null);
			setShowModal(false);
			fetchProducts();
		} catch (error) {
			console.error('Error saving product:', error);
			await Swal.fire({
				icon: 'error',
				title: 'Error!',
				text: 'Error saving product. Please try again.',
				confirmButtonColor: '#84cc16'
			});
		}
	};

	// Delete product
	const handleDelete = async (id) => {
		const result = await Swal.fire({
			title: 'Are you sure?',
			text: "You won't be able to revert this!",
			icon: 'warning',
			showCancelButton: true,
			confirmButtonColor: '#84cc16',
			cancelButtonColor: '#ef4444',
			confirmButtonText: 'Yes, delete it!',
			cancelButtonText: 'Cancel'
		});

		if (!result.isConfirmed) return;

		try {
			const { error } = await supabase
				.from('products')
				.delete()
				.eq('id', id);

			if (error) throw error;

			await Swal.fire({
				icon: 'success',
				title: 'Deleted!',
				text: 'Product has been deleted.',
				confirmButtonColor: '#84cc16',
				timer: 2000
			});

			fetchProducts();
		} catch (error) {
			console.error('Error deleting product:', error);
			await Swal.fire({
				icon: 'error',
				title: 'Error!',
				text: 'Error deleting product. Please try again.',
				confirmButtonColor: '#84cc16'
			});
		}
	};

	// Open modal for editing
	const handleEdit = (product) => {
		setEditingProduct(product);
		setFormData({
			name: product.name,
			description: product.description,
			price: product.price.toString(),
			image_url: product.image_url,
			category: product.category || '',
			stock: product.stock?.toString() || '0'
		});
		setShowModal(true);
	};

	// Open modal for adding
	const handleAdd = () => {
		setEditingProduct(null);
		setFormData({ name: '', description: '', price: '', image_url: '', category: '', stock: '' });
		setShowModal(true);
	};

	// Filter products based on selected category
	const filteredProducts = selectedCategory === 'All'
		? products
		: products.filter(product => product.category === selectedCategory);

	return (
		<>
			<style>{styles}</style>
			<div className="p-4 sm:p-6 lg:p-8">
				{/* Header */}
				<div className="mb-6 flex items-center justify-between">
					<div>
						<h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">Products</h1>
						<p className="mt-1 text-sm text-slate-500">Manage your product inventory</p>
					</div>
					{products.length > 0 && (
						<button
							onClick={handleAdd}
							className="inline-flex items-center gap-2 rounded-lg bg-lime-500 px-4 py-2 text-sm font-medium text-white shadow-lg shadow-lime-500/30 transition-all hover:bg-lime-600 hover:shadow-xl"
						>
							<svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
								<path strokeLinecap="round" strokeLinejoin="round" d="M12 4v16m8-8H4" />
							</svg>
							Add Product
						</button>
					)}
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
						<div className="text-slate-500">Loading products...</div>
					</div>
				) : products.length === 0 ? (
					<div className="rounded-lg border-2 border-dashed border-slate-200 bg-slate-50 px-6 py-12 text-center">
						<svg className="mx-auto h-12 w-12 text-slate-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
							<path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
						</svg>
						<h3 className="mt-4 text-sm font-medium text-slate-900">No products</h3>
						<p className="mt-1 text-sm text-slate-500">Get started by adding your first product.</p>
						<button
							onClick={handleAdd}
							className="mt-4 inline-flex items-center gap-2 rounded-lg bg-lime-500 px-4 py-2 text-sm font-medium text-white hover:bg-lime-600"
						>
							<svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
								<path strokeLinecap="round" strokeLinejoin="round" d="M12 4v16m8-8H4" />
							</svg>
							Add Product
						</button>
					</div>
				) : filteredProducts.length === 0 ? (
					<div className="rounded-lg border-2 border-dashed border-slate-200 bg-white px-6 py-12 text-center">
						<svg className="mx-auto h-12 w-12 text-slate-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
							<path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
						</svg>
						<h3 className="mt-4 text-sm font-medium text-slate-900">No products in this category</h3>
						<p className="mt-1 text-sm text-slate-500">Try selecting a different category or add new products.</p>
					</div>
				) : (
					<div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
						{filteredProducts.map((product) => {
							const categoryColor = getCategoryColor(product.category);
							const stockColor = getStockColor(product.stock || 0);

							return (
								<div key={product.id} className="group overflow-hidden rounded-xl bg-white shadow-sm border border-slate-100 transition-all hover:shadow-md">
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
												<svg className="h-12 w-12 text-slate-300" fill="none" viewBox="0 0 24 24" stroke="currentColor">
													<path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
												</svg>
											</div>
										)}

										{/* Category Badge */}
										{product.category && (
											<div className="absolute top-2 left-2">
												<span className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold ${categoryColor.bg} ${categoryColor.text} ${categoryColor.border}`}>
													{product.category}
												</span>
											</div>
										)}
									</div>

									{/* Product Info */}
									<div className="p-4">
										<h3 className="font-semibold text-slate-900 line-clamp-1">{product.name}</h3>
										<p className="mt-1 text-xs text-slate-500 line-clamp-2">{product.description}</p>
										<p className="mt-3 text-xl font-bold text-lime-600">₱{Math.round(product.price)}</p>

										{/* Stock Information */}
										<div className="mt-2 flex items-center gap-1.5">
											<svg className={`h-4 w-4 ${stockColor}`} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
												<path strokeLinecap="round" strokeLinejoin="round" d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
											</svg>
											<span className={`text-sm font-medium ${stockColor}`}>
												{product.stock === 0 ? 'Out of Stock' : `${product.stock} in stock`}
											</span>
										</div>

										{/* Actions */}
										<div className="mt-4 flex gap-2">
											<button
												onClick={() => handleEdit(product)}
												className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-lg bg-slate-100 px-3 py-2 text-sm font-medium text-slate-700 transition-all hover:bg-slate-200"
											>
												<svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
													<path strokeLinecap="round" strokeLinejoin="round" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
												</svg>
												Edit
											</button>
											<button
												onClick={() => handleDelete(product.id)}
												className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-lg bg-red-50 px-3 py-2 text-sm font-medium text-red-600 transition-all hover:bg-red-100"
											>
												<svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
													<path strokeLinecap="round" strokeLinejoin="round" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
												</svg>
												Delete
											</button>
										</div>
									</div>
								</div>
							);
						})}
					</div>
				)}

				{/* Modal */}
				{showModal && (
					<div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
						<div className="w-full max-w-md rounded-lg bg-white shadow-xl">
							{/* Modal Header */}
							<div className="flex items-center justify-between border-b border-slate-200 px-6 py-4">
								<h2 className="text-lg font-semibold text-slate-900">
									{editingProduct ? 'Edit Product' : 'Add Product'}
								</h2>
								<button
									onClick={() => {
										setShowModal(false);
										setEditingProduct(null);
										setFormData({ name: '', description: '', price: '', image_url: '', category: '', stock: '' });
									}}
									className="rounded-lg p-1 text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-600"
								>
									<svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
										<path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
									</svg>
								</button>
							</div>

							{/* Modal Body */}
							<form onSubmit={handleSubmit} className="p-6">
								<div className="space-y-4">
									{/* Name */}
									<div>
										<label className="block text-sm font-medium text-slate-700">Product Name</label>
										<input
											type="text"
											name="name"
											value={formData.name}
											onChange={handleInputChange}
											required
											className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-lime-500 focus:outline-none focus:ring-2 focus:ring-lime-500/20"
											placeholder="e.g., Green Detox Juice"
										/>
									</div>

									{/* Description */}
									<div>
										<label className="block text-sm font-medium text-slate-700">Description</label>
										<textarea
											name="description"
											value={formData.description}
											onChange={handleInputChange}
											required
											rows="3"
											className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-lime-500 focus:outline-none focus:ring-2 focus:ring-lime-500/20"
											placeholder="Describe your product..."
										/>
									</div>

									{/* Price */}
									<div>
										<label className="block text-sm font-medium text-slate-700">Price (₱)</label>
										<input
											type="number"
											name="price"
											value={formData.price}
											onChange={handleInputChange}
											required
											step="1"
											min="0"
											className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-lime-500 focus:outline-none focus:ring-2 focus:ring-lime-500/20"
											placeholder="100"
										/>
									</div>

									{/* Category */}
									<div>
										<label className="block text-sm font-medium text-slate-700">Category</label>
										<select
											name="category"
											value={formData.category}
											onChange={handleInputChange}
											required
											className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-lime-500 focus:outline-none focus:ring-2 focus:ring-lime-500/20"
										>
											<option value="">Select a category</option>
											<option value="Fruit Juice">Fruit Juice</option>
											<option value="Smoothie">Smoothie</option>
											<option value="Detox">Detox</option>
											<option value="Energy Drink">Energy Drink</option>
											<option value="Tea">Tea</option>
											<option value="Other">Other</option>
										</select>
									</div>

									{/* Image URL */}
									<div>
										<label className="block text-sm font-medium text-slate-700">Image URL</label>
										<input
											type="url"
											name="image_url"
											value={formData.image_url}
											onChange={handleInputChange}
											required
											className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-lime-500 focus:outline-none focus:ring-2 focus:ring-lime-500/20"
											placeholder="https://example.com/image.jpg"
										/>
									</div>

									{/* Stock */}
									<div>
										<label className="block text-sm font-medium text-slate-700">Stock</label>
										<input
											type="number"
											name="stock"
											value={formData.stock}
											onChange={handleInputChange}
											required
											step="1"
											min="0"
											className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-lime-500 focus:outline-none focus:ring-2 focus:ring-lime-500/20"
											placeholder="50"
										/>
									</div>
								</div>

								{/* Modal Actions */}
								<div className="mt-6 flex gap-3">
									<button
										type="button"
										onClick={() => {
											setShowModal(false);
											setEditingProduct(null);
											setFormData({ name: '', description: '', price: '', image_url: '', category: '', stock: '' });
										}}
										className="flex-1 rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50"
									>
										Cancel
									</button>
									<button
										type="submit"
										className="flex-1 rounded-lg bg-lime-500 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-lime-600"
									>
										{editingProduct ? 'Update' : 'Add'} Product
									</button>
								</div>
							</form>
						</div>
					</div>
				)}
			</div>
		</>
	);
};

export default ProductManagement;
