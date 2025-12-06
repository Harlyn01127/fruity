import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import heroImage from '../assets/juice_hero.png';
import greenJuice from '../assets/green_juice.png';
import citrusJuice from '../assets/citrus_juice.png';
import berryJuice from '../assets/berry_juice.png';
import fruityLogo from '../assets/fruity.jpg';
import fruity1Logo from '../assets/fruity1.png';
import Login from '../Authentication/Login';
import Register from '../Authentication/Register';

const LandingPage = () => {
    const [showLoginModal, setShowLoginModal] = useState(false);
    const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
    const [authMode, setAuthMode] = useState('login');
    const navigate = useNavigate();

    return (
        <div className="min-h-screen bg-white text-slate-900">
            {/* Header */}
            <header className="fixed top-0 left-0 right-0 z-50 bg-white/95 backdrop-blur-sm border-b border-lime-100">
                <nav className="container mx-auto px-6 lg:px-12 py-5">
                    <div className="flex items-center justify-between">
                        {/* Logo */}
                        <div className="flex items-center gap-2">
                            <img
                                src={fruityLogo}
                                alt="Fruity Logo"
                                className="w-10 h-10 rounded-full object-cover"
                            />
                            <span className="text-2xl font-light tracking-tight bg-gradient-to-r from-lime-600 to-emerald-600 bg-clip-text text-transparent">
                                FRUITY
                            </span>
                        </div>

                        {/* Desktop Navigation */}
                        <div className="hidden md:flex items-center gap-10">
                            <a href="#home" className="text-sm text-slate-600 hover:text-slate-900 transition-colors tracking-wide">
                                HOME
                            </a>
                            <a href="#menu" className="text-sm text-slate-600 hover:text-slate-900 transition-colors tracking-wide">
                                MENU
                            </a>
                            <a href="#about" className="text-sm text-slate-600 hover:text-slate-900 transition-colors tracking-wide">
                                ABOUT
                            </a>
                        </div>

                        {/* Right Side - Login & Mobile Menu */}
                        <div className="flex items-center gap-4">
                            <button
                                onClick={() => {
                                    setAuthMode('login');
                                    setShowLoginModal(true);
                                }}
                                className="bg-lime-500 text-white px-6 py-2 text-sm tracking-wide hover:bg-lime-600 transition-colors"
                            >
                                LOGIN
                            </button>

                            {/* Mobile Menu Button */}
                            <button
                                onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                                className="md:hidden p-2 text-slate-700 hover:text-slate-900"
                            >
                                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    {mobileMenuOpen ? (
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M6 18L18 6M6 6l12 12" />
                                    ) : (
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4 6h16M4 12h16M4 18h16" />
                                    )}
                                </svg>
                            </button>
                        </div>
                    </div>

                    {/* Mobile Menu */}
                    {mobileMenuOpen && (
                        <div className="md:hidden mt-6 pb-4 border-t border-lime-100 pt-6">
                            <div className="flex flex-col gap-5">
                                <a href="#home" className="text-sm text-slate-600 hover:text-slate-900 transition-colors tracking-wide">
                                    HOME
                                </a>
                                <a href="#menu" className="text-sm text-slate-600 hover:text-slate-900 transition-colors tracking-wide">
                                    MENU
                                </a>
                                <a href="#about" className="text-sm text-slate-600 hover:text-slate-900 transition-colors tracking-wide">
                                    ABOUT
                                </a>
                            </div>
                        </div>
                    )}
                </nav>
            </header>

            {/* Hero Section */}
            <section id="home" className="pt-20 pb-16 sm:pt-24 sm:pb-20 bg-white">
                <div className="container mx-auto px-6 lg:px-12">
                    <div className="grid md:grid-cols-2 gap-16 items-center">
                        {/* Left Content */}
                        <div className="space-y-8">
                            <h1 className="text-5xl sm:text-6xl lg:text-7xl font-light text-slate-900 leading-tight tracking-tight">
                                Pure.
                                <span className="block text-emerald-600">
                                    Fresh.
                                </span>
                                <span className="block">
                                    Juice.
                                </span>
                            </h1>
                            <p className="text-lg text-slate-500 leading-relaxed max-w-md font-light">
                                Cold-pressed daily from organic fruits. No additives, no preservatives. Just pure nutrition in every bottle.
                            </p>
                            <div className="flex flex-col sm:flex-row gap-4 pt-4">
                                <button className="bg-lime-500 text-white px-8 py-3.5 text-sm tracking-wide hover:bg-lime-600 transition-colors">
                                    ORDER NOW
                                </button>
                                <button className="border-2 border-lime-500 text-lime-600 px-8 py-3.5 text-sm tracking-wide hover:bg-lime-500 hover:text-white transition-colors">
                                    VIEW MENU
                                </button>
                            </div>
                        </div>

                        {/* Right Image */}
                        <div className="relative">
                            <img
                                src={heroImage}
                                alt="Fresh Juice"
                                className="w-full h-auto object-cover"
                            />
                        </div>
                    </div>
                </div>
            </section>

            {/* Features Section */}
            <section className="py-20 sm:py-28 bg-slate-50">
                <div className="container mx-auto px-6 lg:px-12">
                    <div className="grid sm:grid-cols-3 gap-12">
                        {/* Feature 1 */}
                        <div className="text-center space-y-4">
                            <div className="w-12 h-12 mx-auto flex items-center justify-center">
                                <span className="text-4xl">🥬</span>
                            </div>
                            <h3 className="text-sm font-medium text-slate-900 tracking-wide uppercase">Organic</h3>
                            <p className="text-slate-500 text-sm leading-relaxed font-light">
                                100% certified organic fruits and vegetables sourced from local farms
                            </p>
                        </div>

                        {/* Feature 2 */}
                        <div className="text-center space-y-4">
                            <div className="w-12 h-12 mx-auto flex items-center justify-center">
                                <span className="text-4xl">❄️</span>
                            </div>
                            <h3 className="text-sm font-medium text-slate-900 tracking-wide uppercase">Cold-Pressed</h3>
                            <p className="text-slate-500 text-sm leading-relaxed font-light">
                                Preserves maximum nutrients and enzymes for optimal health benefits
                            </p>
                        </div>

                        {/* Feature 3 */}
                        <div className="text-center space-y-4">
                            <div className="w-12 h-12 mx-auto flex items-center justify-center">
                                <span className="text-4xl">🌱</span>
                            </div>
                            <h3 className="text-sm font-medium text-slate-900 tracking-wide uppercase">No Additives</h3>
                            <p className="text-slate-500 text-sm leading-relaxed font-light">
                                Pure juice with zero added sugars, preservatives, or artificial ingredients
                            </p>
                        </div>
                    </div>
                </div>
            </section>

            {/* Products Preview Section */}
            <section id="menu" className="py-20 sm:py-28 bg-white">
                <div className="container mx-auto px-6 lg:px-12">
                    <div className="text-center mb-16">
                        <h2 className="text-4xl sm:text-5xl font-light text-slate-900 mb-4 tracking-tight">
                            Our Menu
                        </h2>
                        <p className="text-slate-500 font-light">
                            Handcrafted daily with love
                        </p>
                    </div>

                    <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-8">
                        {[
                            { name: 'Green Detox', price: '$8.50', desc: 'Kale, spinach, cucumber, apple, lemon', image: greenJuice },
                            { name: 'Citrus Burst', price: '$7.50', desc: 'Orange, grapefruit, lemon, ginger', image: citrusJuice },
                            { name: 'Berry Bliss', price: '$9.00', desc: 'Strawberry, blueberry, raspberry, apple', image: berryJuice },
                        ].map((product, index) => (
                            <div
                                key={index}
                                className="group bg-white overflow-hidden transition-all duration-300 hover:shadow-lg"
                            >
                                <div className="aspect-square overflow-hidden bg-gradient-to-br from-slate-50 to-slate-100">
                                    <img
                                        src={product.image}
                                        alt={product.name}
                                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                                    />
                                </div>
                                <div className="p-6 space-y-3">
                                    <div className="flex items-baseline justify-between">
                                        <h3 className="text-lg font-medium text-slate-900">{product.name}</h3>
                                        <span className="text-lg font-light text-lime-600">{product.price}</span>
                                    </div>
                                    <p className="text-slate-500 text-sm font-light leading-relaxed">{product.desc}</p>
                                    <button className="w-full bg-lime-500 text-white py-2.5 text-sm tracking-wide hover:bg-lime-600 transition-colors mt-4">
                                        ADD TO CART
                                    </button>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            {/* Footer */}
            <footer className="bg-slate-50 border-t border-slate-100 py-12">
                <div className="container mx-auto px-6 lg:px-12">
                    <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-10 mb-10">
                        {/* Company Info */}
                        <div>
                            <span className="text-xl font-light tracking-tight text-slate-900 mb-4 block">FRESH</span>
                            <p className="text-slate-500 text-sm leading-relaxed font-light">
                                Bringing you the purest cold-pressed juices since 2025.
                            </p>
                        </div>

                        {/* Quick Links */}
                        <div>
                            <h4 className="text-xs font-medium text-slate-900 mb-4 tracking-widest uppercase">Menu</h4>
                            <ul className="space-y-2.5">
                                <li>
                                    <a href="#home" className="text-slate-500 hover:text-slate-900 transition-colors text-sm font-light">
                                        Home
                                    </a>
                                </li>
                                <li>
                                    <a href="#menu" className="text-slate-500 hover:text-slate-900 transition-colors text-sm font-light">
                                        Menu
                                    </a>
                                </li>
                                <li>
                                    <a href="#about" className="text-slate-500 hover:text-slate-900 transition-colors text-sm font-light">
                                        About
                                    </a>
                                </li>
                            </ul>
                        </div>

                        {/* Customer Service */}
                        <div>
                            <h4 className="text-xs font-medium text-slate-900 mb-4 tracking-widest uppercase">Support</h4>
                            <ul className="space-y-2.5">
                                <li>
                                    <a href="#" className="text-slate-500 hover:text-slate-900 transition-colors text-sm font-light">
                                        Delivery
                                    </a>
                                </li>
                                <li>
                                    <a href="#" className="text-slate-500 hover:text-slate-900 transition-colors text-sm font-light">
                                        FAQ
                                    </a>
                                </li>
                                <li>
                                    <a href="#" className="text-slate-500 hover:text-slate-900 transition-colors text-sm font-light">
                                        Contact
                                    </a>
                                </li>
                            </ul>
                        </div>

                        {/* Contact */}
                        <div>
                            <h4 className="text-xs font-medium text-slate-900 mb-4 tracking-widest uppercase">Visit</h4>
                            <ul className="space-y-2.5 text-slate-500 text-sm font-light">
                                <li>hello@fresh.co</li>
                                <li>(555) 123-4567</li>
                                <li>123 Green St, CA</li>
                            </ul>
                        </div>
                    </div>

                    {/* Bottom Bar */}
                    <div className="border-t border-slate-200 pt-8 text-center">
                        <p className="text-xs text-slate-400 font-light tracking-wide">&copy; 2025 FRESH. All rights reserved.</p>
                    </div>
                </div>
            </footer>

            {/* Login/Register Modal */}
            {showLoginModal && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/20 backdrop-blur-sm">
                    <div className="bg-white shadow-2xl w-full max-w-md overflow-hidden">
                        {/* Modal Header */}
                        <div className="px-8 pt-8 pb-6 border-b border-slate-100 bg-white">
                            <div className="flex items-center justify-between">
                                <div className="flex items-center gap-3">
                                    <img
                                        src={fruity1Logo}
                                        alt="Fruity Logo"
                                        className="w-12 h-12 rounded-full object-cover shadow-lg"
                                    />
                                    <h3 className="text-xl font-light text-slate-900 tracking-tight">
                                        {authMode === 'login' ? 'Welcome Back' : 'Join Fresh'}
                                    </h3>
                                </div>
                                <button
                                    onClick={() => setShowLoginModal(false)}
                                    className="text-slate-400 hover:text-slate-700 transition-colors"
                                >
                                    ✕
                                </button>
                            </div>
                        </div>

                        {/* Modal Body */}
                        <div className="p-8">
                            {/* Tab Switcher */}
                            <div className="flex gap-2 mb-8 bg-slate-50 p-1">
                                <button
                                    onClick={() => setAuthMode('login')}
                                    className={`flex-1 py-2.5 px-4 text-sm font-light tracking-wide transition-all ${authMode === 'login'
                                        ? 'bg-lime-500 text-white'
                                        : 'text-slate-600 hover:text-slate-900'
                                        }`}
                                >
                                    LOGIN
                                </button>
                                <button
                                    onClick={() => setAuthMode('register')}
                                    className={`flex-1 py-2.5 px-4 text-sm font-light tracking-wide transition-all ${authMode === 'register'
                                        ? 'bg-lime-500 text-white'
                                        : 'text-slate-600 hover:text-slate-900'
                                        }`}
                                >
                                    REGISTER
                                </button>
                            </div>

                            {/* Form */}
                            {authMode === 'login' ? (
                                <Login
                                    onSuccess={(data) => {
                                        const detectedRole =
                                            data?.role ||
                                            data?.user?.role ||
                                            data?.user_metadata?.role ||
                                            data?.user?.user_metadata?.role ||
                                            'user';

                                        if (detectedRole === 'admin') {
                                            navigate('/admin');
                                        } else {
                                            navigate('/user');
                                        }

                                        setShowLoginModal(false);
                                    }}
                                />
                            ) : (
                                <Register onSuccess={() => setShowLoginModal(false)} />
                            )}
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default LandingPage;
