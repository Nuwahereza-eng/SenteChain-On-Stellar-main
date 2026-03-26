'use client';

/**
 * Savings Page
 * Time-locked savings vault
 */

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth, useWallet, useVault } from '@/features/wallet';
import { SavingsVaultCard, NavBar, LoadingSpinner } from '@/components';

export default function SavingsPage() {
    const router = useRouter();
    const { isAuthenticated, isLoading: authLoading } = useAuth();
    const { wallet, fetchBalance } = useWallet();
    const { vault, isLoading, fetchVaultStatus, deposit, withdraw } = useVault();

    const [amount, setAmount] = useState('');
    const [lockDays, setLockDays] = useState('30');
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');

    useEffect(() => {
        if (!authLoading && !isAuthenticated) {
            router.push('/login');
        }
    }, [authLoading, isAuthenticated, router]);

    useEffect(() => {
        if (isAuthenticated) {
            fetchVaultStatus();
            fetchBalance();
        }
    }, [isAuthenticated, fetchVaultStatus, fetchBalance]);

    const handleDeposit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError('');
        setSuccess('');

        const numAmount = parseFloat(amount);
        if (isNaN(numAmount) || numAmount <= 0) {
            setError('Please enter a valid amount');
            return;
        }

        try {
            await deposit(numAmount, parseInt(lockDays));
            setAmount('');
            setSuccess('Deposit successful!');
            fetchBalance();
        } catch (err: any) {
            setError(err.message);
        }
    };

    const handleWithdraw = async (depositId: string) => {
        setError('');
        setSuccess('');
        try {
            await withdraw(depositId);
            setSuccess('Withdrawal successful!');
            fetchBalance();
        } catch (err: any) {
            setError(err.message);
        }
    };

    if (authLoading || !isAuthenticated) {
        return (
            <div className="min-h-screen flex items-center justify-center">
                <LoadingSpinner size="lg" />
            </div>
        );
    }

    return (
        <div className="min-h-screen pb-20 bg-gray-50">
            {/* Header */}
            <header className="bg-white px-4 pt-12 pb-4 border-b border-gray-100">
                <h1 className="text-xl font-bold text-gray-900">Savings Vault</h1>
                <p className="text-sm text-gray-500">Lock tokens to save for the future</p>
            </header>

            {/* Content */}
            <div className="px-4 py-6 space-y-4">
                {/* Messages */}
                {success && (
                    <div className="card bg-green-50 border-green-100">
                        <div className="flex items-center gap-2 text-green-700">
                            <span>✓</span>
                            <span className="font-medium">{success}</span>
                        </div>
                    </div>
                )}
                {error && (
                    <div className="card bg-red-50 border-red-100">
                        <div className="flex items-center gap-2 text-red-700">
                            <span>✗</span>
                            <span className="font-medium">{error}</span>
                        </div>
                    </div>
                )}

                {/* Vault Status */}
                {vault && (
                    <SavingsVaultCard
                        totalLocked={vault.totalLocked}
                        deposits={vault.deposits}
                        onWithdraw={handleWithdraw}
                        isLoading={isLoading}
                    />
                )}

                {/* Deposit Form */}
                <div className="card">
                    <h3 className="font-semibold mb-4">New Deposit</h3>
                    <form onSubmit={handleDeposit} className="space-y-4">
                        <div>
                            <label className="label">Amount (sUSDT)</label>
                            <input
                                type="number"
                                value={amount}
                                onChange={(e) => setAmount(e.target.value)}
                                placeholder="0.00"
                                step="0.000001"
                                min="0"
                                className="input"
                                disabled={isLoading}
                            />
                            {wallet && (
                                <p className="text-xs text-gray-500 mt-1">
                                    Available: {parseFloat(wallet.balances.XLM).toLocaleString()} XLM
                                </p>
                            )}
                        </div>

                        <div>
                            <label className="label">Lock Period</label>
                            <select
                                value={lockDays}
                                onChange={(e) => setLockDays(e.target.value)}
                                className="input"
                                disabled={isLoading}
                            >
                                <option value="7">7 days</option>
                                <option value="30">30 days</option>
                                <option value="90">90 days</option>
                                <option value="180">180 days</option>
                                <option value="365">365 days</option>
                            </select>
                        </div>

                        <button
                            type="submit"
                            disabled={isLoading || !amount}
                            className="btn-primary w-full"
                        >
                            {isLoading ? 'Processing...' : 'Lock Tokens'}
                        </button>
                    </form>
                </div>

                {/* Info */}
                <div className="p-4 bg-purple-50 rounded-xl">
                    <p className="text-sm text-purple-700">
                        <strong>How it works:</strong> Your tokens are locked in a smart contract
                        until the unlock date. You cannot withdraw early.
                    </p>
                </div>
            </div>

            <NavBar />
        </div>
    );
}
