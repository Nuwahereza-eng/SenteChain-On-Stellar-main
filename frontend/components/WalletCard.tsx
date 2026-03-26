'use client';

/**
 * Wallet Card Component
 * Displays user's wallet address and balance overview
 */

import { useState } from 'react';

interface WalletCardProps {
    publicKey: string;
    balances: {
        XLM: string;
        sUSDT: string;
    };
    onRefresh?: () => void;
}

export function WalletCard({ publicKey, balances, onRefresh }: WalletCardProps) {
    const [copied, setCopied] = useState(false);

    const truncateAddress = (address: string) => {
        return `${address.slice(0, 8)}...${address.slice(-8)}`;
    };

    const copyToClipboard = async () => {
        await navigator.clipboard.writeText(publicKey);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
    };

    return (
        <div className="card bg-gradient-to-br from-primary-600 to-primary-700 text-white">
            <div className="flex justify-between items-start mb-4">
                <div>
                    <p className="text-primary-100 text-sm">Wallet Address</p>
                    <button
                        onClick={copyToClipboard}
                        className="flex items-center gap-2 hover:opacity-80 transition-opacity"
                    >
                        <span className="font-mono text-sm">{truncateAddress(publicKey)}</span>
                        <span className="text-xs">
                            {copied ? '✓ Copied!' : '📋'}
                        </span>
                    </button>
                </div>
                {onRefresh && (
                    <button
                        onClick={onRefresh}
                        className="p-2 hover:bg-white/10 rounded-lg transition-colors"
                    >
                        🔄
                    </button>
                )}
            </div>

            <div className="space-y-2">
                <div className="flex justify-between items-center">
                    <span className="text-primary-100">sUSDT</span>
                    <span className="text-2xl font-bold">
                        {parseFloat(balances.sUSDT).toLocaleString()}
                    </span>
                </div>
                <div className="flex justify-between items-center text-sm">
                    <span className="text-primary-200">XLM</span>
                    <span className="text-primary-100">
                        {parseFloat(balances.XLM).toFixed(2)}
                    </span>
                </div>
            </div>
        </div>
    );
}
