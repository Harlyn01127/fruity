import { useState } from 'react';
import { supabase } from '../supabase';

const Login = ({ onSuccess }) => {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [showPassword, setShowPassword] = useState(false);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setLoading(true);

        try {
            const cleanedEmail = email.trim();
            const finalEmail = cleanedEmail.includes('@') ? cleanedEmail : `${cleanedEmail}@example.com`;

            const { data, error: signInError } = await supabase.auth.signInWithPassword({
                email: finalEmail,
                password,
            });

            if (signInError) {
                if (signInError.message && signInError.message.toLowerCase().includes('email not confirmed')) {
                    const { data: userRow } = await supabase
                        .from('users')
                        .select('role')
                        .eq('email', finalEmail)
                        .single();

                    const role = userRow?.role || 'user';

                    if (onSuccess) {
                        onSuccess({
                            user: {
                                email: finalEmail,
                                user_metadata: { role },
                            },
                        });
                    }
                    return;
                }

                throw signInError;
            }

            const { data: userRow } = await supabase
                .from('users')
                .select('role')
                .eq('email', finalEmail)
                .single();

            const role = userRow?.role || 'user';

            if (onSuccess) {
                onSuccess({
                    ...data,
                    role,
                    user: {
                        ...(data?.user || {}),
                        user_metadata: {
                            ...(data?.user?.user_metadata || {}),
                            role,
                        },
                    },
                });
            }
        } catch (err) {
            setError(err.message || 'Something went wrong. Please try again.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <form onSubmit={handleSubmit} className="space-y-4">
            {error && (
                <p className="text-sm text-red-600 bg-red-50 border border-red-100 px-3 py-2 rounded-lg">
                    {error}
                </p>
            )}

            <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                    Email Address
                </label>
                <input
                    type="text"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:border-orange-500 focus:outline-none transition-colors"
                    placeholder="you@example.com"
                    required
                />
            </div>

            <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                    Password
                </label>
                <div className="relative">
                    <input
                        type={showPassword ? "text" : "password"}
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:border-lime-500 focus:outline-none transition-colors pr-12"
                        placeholder="••••••••"
                        required
                    />
                    <button
                        type="button"
                        onClick={() => setShowPassword(!showPassword)}
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-700 transition-colors"
                    >
                        {showPassword ? (
                            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l3.59 3.59m0 0A9.953 9.953 0 0112 5c4.478 0 8.268 2.943 9.543 7a10.025 10.025 0 01-4.132 5.411m0 0L21 21" />
                            </svg>
                        ) : (
                            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                            </svg>
                        )}
                    </button>
                </div>
            </div>

            <button
                type="submit"
                disabled={loading}
                className="w-full bg-lime-500 text-white py-3 rounded-xl font-semibold text-lg hover:bg-lime-600 hover:shadow-lg transition-all duration-300 disabled:opacity-60 disabled:hover:shadow-none"
            >
                {loading ? 'Signing In…' : 'Sign In'}
            </button>
        </form>
    );
};

export default Login;

