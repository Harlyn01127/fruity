import { Routes, Route } from 'react-router-dom';
import LandingPage from './LandingPage/LandingPage';
import AdminDashboard from './Admin/Dashboard';
import UserDashboard from './User/Dashboard';
import AddToCart from './User/AddToCart';
import Order from './User/Order';
import Profile from './User/Profile';

function App() {
	return (
		<Routes>
			<Route path="/" element={<LandingPage />} />
			<Route path="/admin" element={<AdminDashboard />} />
			<Route path="/admin/dashboard" element={<AdminDashboard />} />
			<Route path="/admin/products" element={<AdminDashboard />} />
			<Route path="/admin/orders" element={<AdminDashboard />} />
			<Route path="/user" element={<UserDashboard />} />
			<Route path="/user/cart" element={<AddToCart />} />
			<Route path="/user/orders" element={<Order />} />
			<Route path="/user/profile" element={<Profile />} />
		</Routes>
	);
}

export default App;
