'use client';

/**
 * Register Page
 * New user registration with automatic wallet creation
 */

import { useState } from 'react';
import Link from 'next/link';
import { useAuth } from '@/features/wallet';

export default function RegisterPage() {
    const { register } = useAuth();
    const [registerType, setRegisterType] = useState<'email' | 'phone'>('email');
    const [email, setEmail] = useState('');
    const [phone, setPhone] = useState('');
    const [password, setPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [error, setError] = useState('');
    const [isLoading, setIsLoading] = useState(false);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError('');

        if (password !== confirmPassword) {
            setError('Passwords do not match');
            return;
        }

        if (password.length < 6) {
            setError('Password must be at least 6 characters');
            return;
        }

        setIsLoading(true);

        try {
            await register(
                registerType === 'email' ? email : null,
                registerType === 'phone' ? phone : null,
                password
            );
        } catch (err: any) {
            setError(err.message || 'Registration failed');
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

                {/* Register Form */}
                <div className="card">
                    <h2 className="text-xl font-semibold mb-2">Create Account</h2>
                    <p className="text-sm text-gray-500 mb-6">
                        Your crypto wallet will be created automatically
                    </p>

                    {/* Toggle */}
                    <div className="flex bg-gray-100 rounded-lg p-1 mb-6">
                        <button
                            onClick={() => setRegisterType('email')}
                            className={`flex-1 py-2 rounded-md text-sm font-medium transition-colors ${registerType === 'email'
                                    ? 'bg-white shadow text-gray-900'
                                    : 'text-gray-500'
                                }`}
                        >
                            Email
                        </button>
                        <button
                            onClick={() => setRegisterType('phone')}
                            className={`flex-1 py-2 rounded-md text-sm font-medium transition-colors ${registerType === 'phone'
                                    ? 'bg-white shadow text-gray-900'
                                    : 'text-gray-500'
                                }`}
                        >
                            Phone
                        </button>
                    </div>

                    <form onSubmit={handleSubmit} className="space-y-4">
                        {registerType === 'email' ? (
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
                                placeholder="At least 6 characters"
                                className="input"
                                required
                            />
                        </div>

                        <div>
                            <label className="label">Confirm Password</label>
                            <input
                                type="password"
                                value={confirmPassword}
                                onChange={(e) => setConfirmPassword(e.target.value)}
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
                            {isLoading ? 'Creating wallet...' : 'Create Account'}
                        </button>
                    </form>

                    <p className="text-center text-sm text-gray-500 mt-6">
                        Already have an account?{' '}
                        <Link href="/login" className="text-primary-600 font-medium">
                            Sign in
                        </Link>
                    </p>
                </div>

                {/* Info */}
                <p className="text-xs text-center text-gray-400 mt-4 px-4">
                    By creating an account, you agree to our Terms of Service.
                    A Stellar wallet will be created automatically for you.
                </p>
            </div>
        </div>
    );
}
