'use client';

/**
 * Faucet Hook
 * Custom hook for faucet operations
 */

import { useState, useCallback } from 'react';
import { api } from '@/services/api';

interface FaucetState {
    canClaim: boolean;
    nextClaimAt: string | null;
    lastClaimAt: string | null;
    claimAmount: string;
    totalClaimed: string;
    claimCount: number;
}

export function useFaucet() {
    const [faucet, setFaucet] = useState<FaucetState | null>(null);
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const fetchFaucetStatus = useCallback(async () => {
        setIsLoading(true);
        setError(null);
        try {
            const response = await api.getFaucetStatus();
            if (response.data) {
                setFaucet(response.data);
            }
        } catch (err: any) {
            setError(err.message);
        } finally {
            setIsLoading(false);
        }
    }, []);

    const claim = useCallback(async () => {
        setIsLoading(true);
        setError(null);
        try {
            const response = await api.claimFaucet();
            await fetchFaucetStatus();
            return response.data;
        } catch (err: any) {
            setError(err.message);
            throw err;
        } finally {
            setIsLoading(false);
        }
    }, [fetchFaucetStatus]);

    return {
        faucet,
        isLoading,
        error,
        fetchFaucetStatus,
        claim,
    };
}
