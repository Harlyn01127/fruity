import { useState, useEffect } from 'react';
import { supabase } from '../supabase';
import Navbar from './Navbar';
import Swal from 'sweetalert2';

const Profile = () => {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);
    const [name, setName] = useState('');
    const [email, setEmail] = useState('');

    // Fetch user data
    useEffect(() => {
        const fetchUserData = async () => {
            try {
                setLoading(true);

                // Get current user from Supabase Auth
                const { data: { user: authUser }, error: authError } = await supabase.auth.getUser();

                if (authError) throw authError;

                if (authUser) {
                    setUser(authUser);
                    setEmail(authUser.email || '');

                    // Get name from user metadata
                    const userName = authUser.user_metadata?.name || authUser.user_metadata?.full_name;

                    if (userName) {
                        setName(userName);
                    } else {
                        // Try to fetch from users table if not in metadata
                        const { data: userData, error: userError } = await supabase
                            .from('users')
                            .select('name, full_name')
                            .eq('email', authUser.email)
                            .single();

                        if (!userError && userData) {
                            setName(userData.name || userData.full_name || '');
                        }
                    }
                }
            } catch (error) {
                console.error('Error fetching user data:', error);
                await Swal.fire({
                    icon: 'error',
                    title: 'Error',
                    text: 'Failed to load profile data',
                    confirmButtonColor: '#84cc16'
                });
            } finally {
                setLoading(false);
            }
        };

        fetchUserData();
    }, []);

    return (
        <div className="min-h-screen bg-slate-50">
            {/* Header */}
            <header className="sticky top-0 z-10 border-b border-slate-200 bg-white/80 backdrop-blur-sm">
                <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
                    <div className="flex h-16 items-center justify-between">
                        <h1 className="text-xl font-bold text-slate-900">Profile</h1>
                    </div>
                </div>
            </header>

            {/* Main Content */}
            <main className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8 pb-24">
                {loading ? (
                    <div className="flex items-center justify-center py-12">
                        <div className="text-center">
                            <div className="mx-auto h-12 w-12 animate-spin rounded-full border-4 border-lime-500 border-t-transparent"></div>
                            <p className="mt-4 text-slate-500">Loading profile...</p>
                        </div>
                    </div>
                ) : (
                    <div className="space-y-6">
                        {/* Profile Card */}
                        <div className="overflow-hidden rounded-lg bg-white shadow-sm border border-slate-100">
                            <div className="px-4 py-5 sm:p-6">
                                <h2 className="text-lg font-semibold text-slate-900 mb-4">Account Information</h2>

                                <div className="space-y-4">
                                    {/* Name */}
                                    <div>
                                        <label className="block text-sm font-medium text-slate-700 mb-1">
                                            Name
                                        </label>
                                        <div className="w-full px-4 py-3 border border-slate-300 rounded-lg bg-slate-50 text-slate-900">
                                            {name || 'Not provided'}
                                        </div>
                                    </div>

                                    {/* Email */}
                                    <div>
                                        <label className="block text-sm font-medium text-slate-700 mb-1">
                                            Email
                                        </label>
                                        <div className="w-full px-4 py-3 border border-slate-300 rounded-lg bg-slate-50 text-slate-900">
                                            {email || 'Not provided'}
                                        </div>
                                    </div>

                                    {/* User ID */}
                                    <div>
                                        <label className="block text-sm font-medium text-slate-700 mb-1">
                                            User ID
                                        </label>
                                        <div className="w-full px-4 py-3 border border-slate-300 rounded-lg bg-slate-50 text-slate-900 font-mono text-xs">
                                            {user?.id || 'Not available'}
                                        </div>
                                    </div>

                                    {/* Account Created */}
                                    {user?.created_at && (
                                        <div>
                                            <label className="block text-sm font-medium text-slate-700 mb-1">
                                                Account Created
                                            </label>
                                            <div className="w-full px-4 py-3 border border-slate-300 rounded-lg bg-slate-50 text-slate-900">
                                                {new Date(user.created_at).toLocaleDateString('en-US', {
                                                    year: 'numeric',
                                                    month: 'long',
                                                    day: 'numeric',
                                                    hour: '2-digit',
                                                    minute: '2-digit'
                                                })}
                                            </div>
                                        </div>
                                    )}
                                </div>
                            </div>
                        </div>

                        {/* Additional Info Card */}
                        <div className="overflow-hidden rounded-lg bg-white shadow-sm border border-slate-100">
                            <div className="px-4 py-5 sm:p-6">
                                <h2 className="text-lg font-semibold text-slate-900 mb-4">Account Status</h2>

                                <div className="space-y-3">
                                    <div className="flex items-center justify-between">
                                        <span className="text-sm text-slate-600">Email Verified</span>
                                        <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold ${user?.email_confirmed_at
                                            ? 'bg-green-100 text-green-700 border border-green-300'
                                            : 'bg-orange-100 text-orange-700 border border-orange-300'
                                            }`}>
                                            {user?.email_confirmed_at ? 'Verified' : 'Not Verified'}
                                        </span>
                                    </div>

                                    <div className="flex items-center justify-between">
                                        <span className="text-sm text-slate-600">Account Status</span>
                                        <span className="inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold bg-green-100 text-green-700 border border-green-300">
                                            Active
                                        </span>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                )}
            </main>

            {/* Mobile Bottom Navigation */}
            <Navbar />
        </div>
    );
};

export default Profile;
