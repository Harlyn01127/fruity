import { useNavigate, useLocation } from 'react-router-dom';

const navItems = [
	{
		id: 'dashboard',
		label: 'Dashboard',
		route: '/admin/dashboard',
		icon: (
			<svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
				<path strokeLinecap="round" strokeLinejoin="round" d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
			</svg>
		)
	},
	{
		id: 'products',
		label: 'Products',
		route: '/admin/products',
		icon: (
			<svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
				<path strokeLinecap="round" strokeLinejoin="round" d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
			</svg>
		)
	},
	{
		id: 'orders',
		label: 'Orders',
		route: '/admin/orders',
		icon: (
			<svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
				<path strokeLinecap="round" strokeLinejoin="round" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
			</svg>
		)
	},
];

const Navbar = ({ active = 'dashboard', onNavigate, onLogout, collapsed = false, onCollapsedChange, mobileOpen = false, onMobileClose }) => {
	const navigate = useNavigate();
	const location = useLocation();

	const handleNavigate = (item) => {
		// Navigate to the route
		navigate(item.route);

		// Also call the onNavigate callback if provided
		if (onNavigate) {
			onNavigate(item.id);
		}

		// Close mobile menu after navigation
		if (onMobileClose) {
			onMobileClose();
		}
	};

	const handleLogout = () => {
		if (onLogout) {
			onLogout();
		}
	};

	const toggleCollapsed = () => {
		if (onCollapsedChange) {
			onCollapsedChange(!collapsed);
		}
	};

	return (
		<>
			{/* Mobile Overlay */}
			{mobileOpen && (
				<div
					className="fixed inset-0 z-30 bg-black/50 lg:hidden"
					onClick={onMobileClose}
				/>
			)}

			{/* Sidebar */}
			<aside className={`fixed left-0 top-0 z-40 h-screen bg-slate-800 border-r border-lime-500/30 transition-all duration-300 
				${collapsed ? 'w-16' : 'w-64'}
				${mobileOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}
			`}>
				<div className="flex h-full flex-col">
					{/* Header */}
					<div className="flex h-16 items-center justify-between border-b border-lime-500/30 px-4">
						{!collapsed && (
							<h2 className="text-sm font-semibold tracking-tight text-lime-400">
								ADMIN PANEL
							</h2>
						)}
						<button
							onClick={toggleCollapsed}
							className="hidden lg:block rounded-md p-1.5 text-lime-400 transition-all duration-300 hover:bg-lime-500/10 hover:scale-110"
						>
							<svg
								className={`h-4 w-4 transition-transform duration-300 ${collapsed ? 'rotate-180' : 'rotate-0'}`}
								fill="none"
								viewBox="0 0 24 24"
								stroke="currentColor"
								strokeWidth="2"
							>
								<path strokeLinecap="round" strokeLinejoin="round" d="M11 19l-7-7 7-7m8 14l-7-7 7-7" />
							</svg>
						</button>
						{/* Mobile Close Button */}
						<button
							onClick={onMobileClose}
							className="lg:hidden rounded-md p-1.5 text-lime-400 transition-all duration-300 hover:bg-lime-500/10"
						>
							<svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
								<path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
							</svg>
						</button>
					</div>

					{/* Navigation */}
					<nav className="flex-1 space-y-1 p-3">
						{navItems.map((item) => (
							<button
								key={item.id}
								onClick={() => handleNavigate(item)}
								className={`flex w-full items-center gap-3 rounded-lg px-3 py-3 text-sm font-medium transition-all duration-200 ${active === item.id
									? 'bg-lime-500 text-white shadow-lg shadow-lime-500/30'
									: 'text-lime-400 hover:bg-lime-500/10'
									}`}
								title={collapsed ? item.label : undefined}
							>
								{item.icon}
								{!collapsed && <span className="tracking-wide">{item.label}</span>}
							</button>
						))}
					</nav>

					{/* Logout Button */}
					<div className="border-t border-lime-500/30 p-3">
						<button
							onClick={handleLogout}
							className="flex w-full items-center gap-3 rounded-lg px-3 py-3 text-sm font-medium text-lime-400 transition-all duration-200 hover:bg-lime-500/10"
							title={collapsed ? 'Logout' : undefined}
						>
							<svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
								<path strokeLinecap="round" strokeLinejoin="round" d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
							</svg>
							{!collapsed && <span className="tracking-wide">Logout</span>}
						</button>
					</div>
				</div>
			</aside>
		</>
	);
};

export default Navbar;
