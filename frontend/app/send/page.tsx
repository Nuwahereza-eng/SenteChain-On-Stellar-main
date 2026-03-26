'use client';

/**
 * Send Page
 * Send tokens to another address
 */

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth, useWallet } from '@/features/wallet';
import { SendForm, NavBar, LoadingSpinner } from '@/components';

export default function SendPage() {
    const router = useRouter();
    const { isAuthenticated, isLoading: authLoading } = useAuth();
    const { wallet, isLoading, fetchBalance, sendTokens } = useWallet();
    const [success, setSuccess] = useState(false);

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

    const handleSend = async (toAddress: string, amount: number) => {
        await sendTokens(toAddress, amount);
        setSuccess(true);
        setTimeout(() => setSuccess(false), 3000);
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
                <h1 className="text-xl font-bold text-gray-900">Send Tokens</h1>
                <p className="text-sm text-gray-500">Transfer sUSDT to any Stellar address</p>
            </header>

            {/* Content */}
            <div className="px-4 py-6">
                {success && (
                    <div className="card bg-green-50 border-green-100 mb-4">
                        <div className="flex items-center gap-2 text-green-700">
                            <span>✓</span>
                            <span className="font-medium">Transaction successful!</span>
                        </div>
                    </div>
                )}

                <div className="card">
                    {wallet ? (
                        <SendForm
                            onSend={handleSend}
                            maxAmount={parseFloat(wallet.balances.XLM)}
                            isLoading={isLoading}
                        />
                    ) : (
                        <div className="flex justify-center py-8">
                            <LoadingSpinner />
                        </div>
                    )}
                </div>

                {/* Info */}
                <div className="mt-4 p-4 bg-blue-50 rounded-xl">
                    <p className="text-sm text-blue-700">
                        <strong>Note:</strong> The recipient must have a Stellar account.
                        Transactions are processed on the Stellar testnet.
                    </p>
                </div>
            </div>

            <NavBar />
        </div>
    );
}
