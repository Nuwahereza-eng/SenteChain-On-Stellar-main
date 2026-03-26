'use client';

/**
 * Dashboard Page
 * Main overview with wallet balance and quick actions
 */

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { useAuth, useWallet } from '@/features/wallet';
import { WalletCard, LoadingSpinner } from '@/components';
import { NavBar } from '@/components';

export default function DashboardPage() {
    const router = useRouter();
    const { user, isAuthenticated, isLoading: authLoading, logout } = useAuth();
    const { wallet, isLoading: walletLoading, fetchBalance } = useWallet();

    useEffect(() => {
        if (!authLoading && !isAuthenticated) {
            router.push('/login');
        }
    }, [authLoading, isAuthenticated, router]);

    useEffect(() => {
        if (isAuthenticated) {
            fetchBalance();
        }
    }, [isAuthenticated, fetchBalance]);

    if (authLoading || !isAuthenticated) {
        return (
            <div className="min-h-screen flex items-center justify-center">
                <LoadingSpinner size="lg" />
            </div>
        );
    }

    const quickActions = [
        { href: '/send', icon: '📤', label: 'Send', color: 'bg-blue-50' },
        { href: '/receive', icon: '📥', label: 'Receive', color: 'bg-green-50' },
        { href: '/savings', icon: '🏦', label: 'Save', color: 'bg-purple-50' },
        { href: '/faucet', icon: '💧', label: 'Faucet', color: 'bg-amber-50' },
    ];

    return (
        <div className="min-h-screen pb-20">
            {/* Header */}
            <header className="bg-primary-600 text-white px-4 pt-12 pb-8">
                <div className="flex justify-between items-center mb-6">
                    <div>
                        <p className="text-primary-200 text-sm">Welcome back</p>
                        <p className="font-semibold">{user?.email || user?.phone}</p>
                    </div>
                    <button
                        onClick={logout}
                        className="p-2 hover:bg-white/10 rounded-lg transition-colors"
                    >
                        🚪
                    </button>
                </div>
            </header>

            {/* Wallet Card */}
            <div className="px-4 -mt-4">
                {walletLoading || !wallet ? (
                    <div className="card flex items-center justify-center h-32">
                        <LoadingSpinner />
                    </div>
                ) : (
                    <WalletCard
                        publicKey={wallet.stellarPublicKey}
                        balances={wallet.balances}
                        onRefresh={fetchBalance}
                    />
                )}
            </div>

            {/* Quick Actions */}
            <div className="px-4 mt-6">
                <h3 className="font-semibold text-gray-900 mb-3">Quick Actions</h3>
                <div className="grid grid-cols-4 gap-3">
                    {quickActions.map((action) => (
                        <Link
                            key={action.href}
                            href={action.href}
                            className={`${action.color} rounded-xl p-3 text-center hover:scale-105 transition-transform`}
                        >
                            <span className="text-2xl">{action.icon}</span>
                            <p className="text-xs font-medium text-gray-700 mt-1">
                                {action.label}
                            </p>
                        </Link>
                    ))}
                </div>
            </div>

            {/* Info Cards */}
            <div className="px-4 mt-6 space-y-3">
                <div className="card flex items-center gap-3">
                    <div className="text-2xl">🌍</div>
                    <div>
                        <p className="font-medium text-sm">Built for Uganda</p>
                        <p className="text-xs text-gray-500">Financial inclusion on Stellar</p>
                    </div>
                </div>

                <div className="card flex items-center gap-3">
                    <div className="text-2xl">🔒</div>
                    <div>
                        <p className="font-medium text-sm">Secure Savings</p>
                        <p className="text-xs text-gray-500">Lock tokens with time-lock vault</p>
                    </div>
                </div>
            </div>

            <NavBar />
        </div>
    );
}
