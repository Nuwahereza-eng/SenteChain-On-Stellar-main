'use client';

/**
 * Faucet Page
 * Claim free tokens every 24 hours
 */

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth, useFaucet, useWallet } from '@/features/wallet';
import { FaucetButton, NavBar, LoadingSpinner } from '@/components';

export default function FaucetPage() {
    const router = useRouter();
    const { isAuthenticated, isLoading: authLoading } = useAuth();
    const { faucet, isLoading, fetchFaucetStatus, claim } = useFaucet();
    const { fetchBalance } = useWallet();
    const [success, setSuccess] = useState(false);
    const [error, setError] = useState('');

    useEffect(() => {
        if (!authLoading && !isAuthenticated) {
            router.push('/login');
        }
    }, [authLoading, isAuthenticated, router]);

    useEffect(() => {
        if (isAuthenticated) {
            fetchFaucetStatus();
        }
    }, [isAuthenticated, fetchFaucetStatus]);

    const handleClaim = async () => {
        setError('');
        setSuccess(false);
        try {
            await claim();
            setSuccess(true);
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
                <h1 className="text-xl font-bold text-gray-900">Token Faucet</h1>
                <p className="text-sm text-gray-500">Free testnet tokens every 24 hours</p>
            </header>

            {/* Content */}
            <div className="px-4 py-6 space-y-4">
                {/* Messages */}
                {success && (
                    <div className="card bg-green-50 border-green-100">
                        <div className="flex items-center gap-2 text-green-700">
                            <span>✓</span>
                            <span className="font-medium">Tokens claimed successfully!</span>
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

                {/* Faucet Card */}
                {faucet ? (
                    <FaucetButton
                        canClaim={faucet.canClaim}
                        nextClaimAt={faucet.nextClaimAt}
                        claimAmount={faucet.claimAmount}
                        onClaim={handleClaim}
                        isLoading={isLoading}
                    />
                ) : (
                    <div className="card flex justify-center py-8">
                        <LoadingSpinner />
                    </div>
                )}

                {/* Stats */}
                {faucet && (
                    <div className="card">
                        <h3 className="font-semibold mb-3">Your Faucet Stats</h3>
                        <div className="grid grid-cols-2 gap-4">
                            <div className="bg-gray-50 rounded-lg p-3 text-center">
                                <p className="text-2xl font-bold text-primary-600">
                                    {faucet.claimCount}
                                </p>
                                <p className="text-xs text-gray-500">Total Claims</p>
                            </div>
                            <div className="bg-gray-50 rounded-lg p-3 text-center">
                                <p className="text-2xl font-bold text-primary-600">
                                    {parseFloat(faucet.totalClaimed).toLocaleString()}
                                </p>
                                <p className="text-xs text-gray-500">sUSDT Claimed</p>
                            </div>
                        </div>
                    </div>
                )}

                {/* Info */}
                <div className="p-4 bg-blue-50 rounded-xl">
                    <p className="text-sm text-blue-700">
                        <strong>About the Faucet:</strong> This is a testnet faucet for
                        development purposes. You can claim {faucet?.claimAmount || '100'} sUSDT
                        tokens every 24 hours for free.
                    </p>
                </div>
            </div>

            <NavBar />
        </div>
    );
}
