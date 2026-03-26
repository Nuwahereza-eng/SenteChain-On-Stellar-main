'use client';

/**
 * Login Page
 * User authentication with email or phone
 */

import { useState } from 'react';
import Link from 'next/link';
import { useAuth } from '@/features/wallet';

export default function LoginPage() {
    const { login } = useAuth();
    const [loginType, setLoginType] = useState<'email' | 'phone'>('email');
    const [email, setEmail] = useState('');
    const [phone, setPhone] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const [isLoading, setIsLoading] = useState(false);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError('');
        setIsLoading(true);

        try {
            await login(
                loginType === 'email' ? email : null,
                loginType === 'phone' ? phone : null,
                password
            );
        } catch (err: any) {
            setError(err.message || 'Login failed');
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="min-h-screen flex flex-col justify-center px-4 py-8">
            <div className="max-w-sm mx-auto w-full">
                {/* Logo */}
                <div className="text-center mb-8">
                    <div className="text-5xl mb-2">🔗</div>
                    <h1 className="text-2xl font-bold text-gray-900">SenteChain</h1>
                    <p className="text-gray-500 mt-1">Web3 Financial Inclusion</p>
                </div>

                {/* Login Form */}
                <div className="card">
                    <h2 className="text-xl font-semibold mb-6">Welcome Back</h2>

                    {/* Toggle */}
                    <div className="flex bg-gray-100 rounded-lg p-1 mb-6">
                        <button
                            onClick={() => setLoginType('email')}
                            className={`flex-1 py-2 rounded-md text-sm font-medium transition-colors ${loginType === 'email'
                                    ? 'bg-white shadow text-gray-900'
                                    : 'text-gray-500'
                                }`}
                        >
                            Email
                        </button>
                        <button
                            onClick={() => setLoginType('phone')}
                            className={`flex-1 py-2 rounded-md text-sm font-medium transition-colors ${loginType === 'phone'
                                    ? 'bg-white shadow text-gray-900'
                                    : 'text-gray-500'
                                }`}
                        >
                            Phone
                        </button>
                    </div>

                    <form onSubmit={handleSubmit} className="space-y-4">
                        {loginType === 'email' ? (
                            <div>
                                <label className="label">Email</label>
                                <input
                                    type="email"
                                    value={email}
                                    onChange={(e) => setEmail(e.target.value)}
                                    placeholder="you@example.com"
                                    className="input"
                                    required
                                />
                            </div>
                        ) : (
                            <div>
                                <label className="label">Phone Number</label>
                                <input
                                    type="tel"
                                    value={phone}
                                    onChange={(e) => setPhone(e.target.value)}
                                    placeholder="+256..."
                                    className="input"
                                    required
                                />
                            </div>
                        )}

                        <div>
                            <label className="label">Password</label>
                            <input
                                type="password"
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                placeholder="••••••••"
                                className="input"
                                required
                            />
                        </div>

                        {error && (
                            <p className="text-sm text-error bg-red-50 p-3 rounded-lg">
                                {error}
                            </p>
                        )}

                        <button
                            type="submit"
                            disabled={isLoading}
                            className="btn-primary w-full"
                        >
                            {isLoading ? 'Signing in...' : 'Sign In'}
                        </button>
                    </form>

                    <p className="text-center text-sm text-gray-500 mt-6">
                        Don't have an account?{' '}
                        <Link href="/register" className="text-primary-600 font-medium">
                            Sign up
                        </Link>
                    </p>
                </div>
            </div>
        </div>
    );
}
