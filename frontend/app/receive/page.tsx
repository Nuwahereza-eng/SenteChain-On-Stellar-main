'use client';

/**
 * Receive Page
 * Display wallet address for receiving tokens
 */

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth, useWallet } from '@/features/wallet';
import { NavBar, LoadingSpinner } from '@/components';

export default function ReceivePage() {
    const router = useRouter();
    const { isAuthenticated, isLoading: authLoading } = useAuth();
    const { wallet, fetchBalance } = useWallet();
    const [copied, setCopied] = useState(false);

    useEffect(() => {
        if (!authLoading && !isAuthenticated) {
            router.push('/login');
        }
    }, [authLoading, isAuthenticated, router]);

    useEffect(() => {
        if (isAuthenticated && !wallet) {
            fetchBalance();
        }
    }, [isAuthenticated, wallet, fetchBalance]);

    const copyToClipboard = async () => {
        if (wallet) {
            await navigator.clipboard.writeText(wallet.stellarPublicKey);
            setCopied(true);
            setTimeout(() => setCopied(false), 2000);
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
                <h1 className="text-xl font-bold text-gray-900">Receive Tokens</h1>
                <p className="text-sm text-gray-500">Share your address to receive sUSDT</p>
            </header>

            {/* Content */}
            <div className="px-4 py-6">
                <div className="card text-center">
                    {/* QR Code placeholder */}
                    <div className="bg-gray-100 rounded-xl p-8 mb-4 mx-auto max-w-xs">
                        <div className="text-6xl">📱</div>
                        <p className="text-sm text-gray-500 mt-2">QR Code</p>
                    </div>

                    <p className="text-sm text-gray-500 mb-2">Your Wallet Address</p>

                    {wallet ? (
                        <>
                            <div className="bg-gray-50 rounded-lg p-3 mb-4">
                                <p className="font-mono text-xs break-all text-gray-700">
                                    {wallet.stellarPublicKey}
                                </p>
                            </div>

                            <button
                                onClick={copyToClipboard}
                                className="btn-primary w-full"
                            >
                                {copied ? '✓ Copied!' : 'Copy Address'}
                            </button>
                        </>
                    ) : (
                        <LoadingSpinner />
                    )}
                </div>

                {/* Info */}
                <div className="mt-4 p-4 bg-amber-50 rounded-xl">
                    <p className="text-sm text-amber-700">
                        <strong>Important:</strong> Only send Stellar assets to this address.
                        Sending other cryptocurrencies may result in permanent loss.
                    </p>
                </div>
            </div>

            <NavBar />
        </div>
    );
}
