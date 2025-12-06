import { useState, useEffect } from 'react';
import { supabase } from '../supabase';
import Swal from 'sweetalert2';

const styles = `
	.scrollbar-hide::-webkit-scrollbar {
		display: none;
	}
	.scrollbar-hide {
		-ms-overflow-style: none;
		scrollbar-width: none;
	}
`;

const OrderManagement = () => {
	const [orders, setOrders] = useState([]);
	const [loading, setLoading] = useState(true);
	const [selectedStatus, setSelectedStatus] = useState('All');

	// Fetch orders with user and order items data
	const fetchOrders = async () => {
		try {
			setLoading(true);
			const { data, error } = await supabase
				.from('orders')
				.select(`
					*,
					order_items (
						*,
						products (
							name,
							image_url
						)
					)
				`)
				.order('created_at', { ascending: false });

			if (error) throw error;
			setOrders(data || []);
		} catch (error) {
			console.error('Error fetching orders:', error);
			await Swal.fire({
				icon: 'error',
				title: 'Error!',
				text: 'Failed to load orders. Please try again.',
				confirmButtonColor: '#84cc16'
			});
		} finally {
			setLoading(false);
		}
	};

	useEffect(() => {
		fetchOrders();
	}, []);

	// Approve order
	const handleApprove = async (orderId) => {
		const result = await Swal.fire({
			title: 'Approve Order?',
			text: 'This will mark the order as approved.',
			icon: 'question',
			showCancelButton: true,
			confirmButtonColor: '#84cc16',
			cancelButtonColor: '#64748b',
			confirmButtonText: 'Yes, approve it!',
			cancelButtonText: 'Cancel'
		});

		if (!result.isConfirmed) return;

		try {
			const { error } = await supabase
				.from('orders')
				.update({ status: 'approved' })
				.eq('id', orderId);

			if (error) throw error;

			await Swal.fire({
				icon: 'success',
				title: 'Approved!',
				text: 'Order has been approved successfully.',
				confirmButtonColor: '#84cc16',
				timer: 2000
			});

			fetchOrders();
		} catch (error) {
			console.error('Error approving order:', error);
			await Swal.fire({
				icon: 'error',
				title: 'Error!',
				text: 'Failed to approve order. Please try again.',
				confirmButtonColor: '#84cc16'
			});
		}
	};

	// Cancel order
	const handleCancel = async (orderId) => {
		const result = await Swal.fire({
			title: 'Cancel Order?',
			text: 'This will mark the order as cancelled.',
			icon: 'warning',
			showCancelButton: true,
			confirmButtonColor: '#ef4444',
			cancelButtonColor: '#64748b',
			confirmButtonText: 'Yes, cancel it!',
			cancelButtonText: 'Go back'
		});

		if (!result.isConfirmed) return;

		try {
			const { error } = await supabase
				.from('orders')
				.update({ status: 'cancelled' })
				.eq('id', orderId);

			if (error) throw error;

			await Swal.fire({
				icon: 'success',
				title: 'Cancelled!',
				text: 'Order has been cancelled successfully.',
				confirmButtonColor: '#84cc16',
				timer: 2000
			});

			fetchOrders();
		} catch (error) {
			console.error('Error cancelling order:', error);
			await Swal.fire({
				icon: 'error',
				title: 'Error!',
				text: 'Failed to cancel order. Please try again.',
				confirmButtonColor: '#84cc16'
			});
		}
	};

	// Delete order
	const handleDelete = async (orderId) => {
		const result = await Swal.fire({
			title: 'Are you sure?',
			text: "You won't be able to revert this!",
			icon: 'warning',
			showCancelButton: true,
			confirmButtonColor: '#ef4444',
			cancelButtonColor: '#64748b',
			confirmButtonText: 'Yes, delete it!',
			cancelButtonText: 'Cancel'
		});

		if (!result.isConfirmed) return;

		try {
			// Delete order items first (foreign key constraint)
			const { error: itemsError } = await supabase
				.from('order_items')
				.delete()
				.eq('order_id', orderId);

			if (itemsError) throw itemsError;

			// Then delete the order
			const { error: orderError } = await supabase
				.from('orders')
				.delete()
				.eq('id', orderId);

			if (orderError) throw orderError;

			await Swal.fire({
				icon: 'success',
				title: 'Deleted!',
				text: 'Order has been deleted.',
				confirmButtonColor: '#84cc16',
				timer: 2000
			});

			fetchOrders();
		} catch (error) {
			console.error('Error deleting order:', error);
			await Swal.fire({
				icon: 'error',
				title: 'Error!',
				text: 'Failed to delete order. Please try again.',
				confirmButtonColor: '#84cc16'
			});
		}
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

	// Filter orders by status
	const filteredOrders = selectedStatus === 'All'
		? orders
		: orders.filter(order => order.status === selectedStatus.toLowerCase());

	// Calculate total items in an order
	const getTotalItems = (orderItems) => {
		return orderItems?.reduce((sum, item) => sum + item.quantity, 0) || 0;
	};

	return (
		<>
			<style>{styles}</style>
			<div className="p-4 sm:p-6 lg:p-8">
				{/* Header */}
				<div className="mb-6">
					<h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">Orders</h1>
					<p className="mt-1 text-sm text-slate-500">Manage customer orders and approvals</p>
				</div>

				{/* Status Filters */}
				{orders.length > 0 && (
					<div className="mb-6 -mx-4 px-4 sm:mx-0 sm:px-0">
						<div className="flex gap-2 overflow-x-auto pb-2 scrollbar-hide">
							{['All', 'Pending', 'Approved', 'Cancelled'].map((status) => {
								const isSelected = selectedStatus === status;
								const count = status === 'All'
									? orders.length
									: orders.filter(o => o.status === status.toLowerCase()).length;

								return (
									<button
										key={status}
										onClick={() => setSelectedStatus(status)}
										className={`inline-flex items-center whitespace-nowrap rounded-full border px-4 py-2 text-sm font-semibold transition-all flex-shrink-0 ${isSelected
											? 'bg-lime-500 text-white border-lime-500 shadow-lg shadow-lime-500/30'
											: 'bg-white text-slate-600 border-slate-200 hover:border-slate-300 hover:bg-slate-50'
											}`}
									>
										{status}
										<span className={`ml-2 rounded-full px-2 py-0.5 text-xs ${isSelected ? 'bg-white/20' : 'bg-slate-100'
											}`}
										>
											{count}
										</span>
									</button>
								);
							})}
						</div>
					</div>
				)}

				{/* Orders List */}
				{loading ? (
					<div className="flex items-center justify-center py-12">
						<div className="text-slate-500">Loading orders...</div>
					</div>
				) : orders.length === 0 ? (
					<div className="rounded-lg border-2 border-dashed border-slate-200 bg-slate-50 px-6 py-12 text-center">
						<svg className="mx-auto h-12 w-12 text-slate-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
							<path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
						</svg>
						<h3 className="mt-4 text-sm font-medium text-slate-900">No orders</h3>
						<p className="mt-1 text-sm text-slate-500">Orders will appear here when customers make purchases.</p>
					</div>
				) : filteredOrders.length === 0 ? (
					<div className="rounded-lg border-2 border-dashed border-slate-200 bg-white px-6 py-12 text-center">
						<svg className="mx-auto h-12 w-12 text-slate-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
							<path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
						</svg>
						<h3 className="mt-4 text-sm font-medium text-slate-900">No {selectedStatus.toLowerCase()} orders</h3>
						<p className="mt-1 text-sm text-slate-500">Try selecting a different status filter.</p>
					</div>
				) : (
					<div className="space-y-4">
						{filteredOrders.map((order) => {
							const statusStyle = getStatusBadge(order.status);
							const totalItems = getTotalItems(order.order_items);

							return (
								<div key={order.id} className="overflow-hidden rounded-xl bg-white shadow-sm border border-slate-100 transition-all hover:shadow-md">
									{/* Order Header */}
									<div className="border-b border-slate-100 bg-slate-50 px-4 sm:px-6 py-4">
										<div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
											<div className="flex-1">
												<div className="flex items-center gap-3 flex-wrap">
													<h3 className="text-sm font-semibold text-slate-900">
														Order #{order.id.slice(0, 8).toUpperCase()}
													</h3>
													<span className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold ${statusStyle.bg} ${statusStyle.text} ${statusStyle.border}`}>
														{order.status.charAt(0).toUpperCase() + order.status.slice(1)}
													</span>
												</div>
												<div className="mt-1 flex flex-col sm:flex-row sm:items-center gap-1 sm:gap-4 text-xs text-slate-500">
													<span className="flex items-center gap-1">
														<svg className="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
															<path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
														</svg>
														User ID: {order.user_id?.slice(0, 8) || 'Unknown'}
													</span>
													<span className="hidden sm:inline text-slate-300">•</span>
													<span className="flex items-center gap-1">
														<svg className="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
															<path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
														</svg>
														{new Date(order.created_at).toLocaleDateString('en-US', {
															month: 'short',
															day: 'numeric',
															year: 'numeric',
															hour: '2-digit',
															minute: '2-digit'
														})}
													</span>
												</div>
											</div>
											<div className="text-left sm:text-right">
												<div className="text-xl font-bold text-lime-600">₱{Math.round(order.total_amount)}</div>
												<div className="text-xs text-slate-500">{totalItems} {totalItems === 1 ? 'item' : 'items'}</div>
											</div>
										</div>
									</div>

									{/* Order Items */}
									<div className="px-4 sm:px-6 py-4">
										<div className="space-y-3">
											{order.order_items?.map((item, index) => (
												<div key={index} className="flex items-center gap-3">
													{item.products?.image_url && (
														<img
															src={item.products.image_url}
															alt={item.products.name}
															className="h-12 w-12 rounded-lg object-cover bg-slate-100"
														/>
													)}
													<div className="flex-1 min-w-0">
														<p className="text-sm font-medium text-slate-900 truncate">
															{item.products?.name || 'Product'}
														</p>
														<p className="text-xs text-slate-500">
															Qty: {item.quantity} × ₱{Math.round(item.unit_price)}
														</p>
													</div>
													<div className="text-sm font-semibold text-slate-900">
														₱{Math.round(item.line_total)}
													</div>
												</div>
											))}
										</div>
									</div>

									{/* Order Actions */}
									<div className="border-t border-slate-100 bg-slate-50 px-4 sm:px-6 py-3">
										<div className="flex gap-2 justify-end">
											{order.status === 'pending' && (
												<button
													onClick={() => handleApprove(order.id)}
													className="inline-flex items-center gap-1.5 rounded-lg bg-lime-500 px-4 py-2 text-sm font-medium text-white transition-all hover:bg-lime-600 hover:shadow-lg shadow-lime-500/30"
												>
													<svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
														<path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
													</svg>
													Approve
												</button>
											)}
											{(order.status === 'pending' || order.status === 'approved') && (
												<button
													onClick={() => handleCancel(order.id)}
													className="inline-flex items-center gap-1.5 rounded-lg bg-orange-50 px-4 py-2 text-sm font-medium text-orange-600 transition-all hover:bg-orange-100"
												>
													<svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
														<path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
													</svg>
													Cancel
												</button>
											)}
											<button
												onClick={() => handleDelete(order.id)}
												className="inline-flex items-center gap-1.5 rounded-lg bg-red-50 px-4 py-2 text-sm font-medium text-red-600 transition-all hover:bg-red-100"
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
			</div>
		</>
	);
};

export default OrderManagement;
