'use client';

/**
 * Faucet Button Component
 * Button for claiming tokens from the faucet
 */

import { useState, useEffect } from 'react';

interface FaucetButtonProps {
    canClaim: boolean;
    nextClaimAt: string | null;
    claimAmount: string;
    onClaim: () => Promise<void>;
    isLoading?: boolean;
}

export function FaucetButton({
    canClaim,
    nextClaimAt,
    claimAmount,
    onClaim,
    isLoading,
}: FaucetButtonProps) {
    const [timeRemaining, setTimeRemaining] = useState('');

    useEffect(() => {
        if (!nextClaimAt || canClaim) {
            setTimeRemaining('');
            return;
        }

        const updateTimer = () => {
            const now = new Date();
            const unlock = new Date(nextClaimAt);
            const diff = unlock.getTime() - now.getTime();

            if (diff <= 0) {
                setTimeRemaining('');
                return;
            }

            const hours = Math.floor(diff / (1000 * 60 * 60));
            const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
            const seconds = Math.floor((diff % (1000 * 60)) / 1000);

            setTimeRemaining(`${hours}h ${minutes}m ${seconds}s`);
        };

        updateTimer();
        const interval = setInterval(updateTimer, 1000);

        return () => clearInterval(interval);
    }, [nextClaimAt, canClaim]);

    return (
        <div className="card text-center">
            <div className="text-4xl mb-3">💧</div>
            <h3 className="font-semibold text-lg mb-1">Daily Faucet</h3>
            <p className="text-sm text-gray-500 mb-4">
                Claim {claimAmount} sUSDT every 24 hours
            </p>

            {canClaim ? (
                <button
                    onClick={onClaim}
                    disabled={isLoading}
                    className="btn-primary w-full"
                >
                    {isLoading ? 'Claiming...' : `Claim ${claimAmount} sUSDT`}
                </button>
            ) : (
                <div>
                    <button disabled className="btn-secondary w-full mb-2">
                        Come Back Later
                    </button>
                    {timeRemaining && (
                        <p className="text-sm text-gray-500">
                            Next claim in: <span className="font-mono">{timeRemaining}</span>
                        </p>
                    )}
                </div>
            )}
        </div>
    );
}
