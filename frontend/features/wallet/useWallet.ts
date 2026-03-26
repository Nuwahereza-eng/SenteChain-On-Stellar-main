'use client';

/**
 * Wallet Hook
 * Custom hook for wallet operations
 */

import { useState, useCallback } from 'react';
import { api } from '@/services/api';

interface WalletState {
    stellarPublicKey: string;
    accountExists: boolean;
    balances: {
        XLM: string;
        sUSDT: string;
    };
}

export function useWallet() {
    const [wallet, setWallet] = useState<WalletState | null>(null);
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const fetchBalance = useCallback(async () => {
        setIsLoading(true);
        setError(null);
        try {
            const response = await api.getBalance();
            if (response.data) {
                setWallet(response.data);
            }
        } catch (err: any) {
            setError(err.message);
        } finally {
            setIsLoading(false);
        }
    }, []);

    const sendTokens = useCallback(async (toAddress: string, amount: number) => {
        setIsLoading(true);
        setError(null);
        try {
            const response = await api.sendTokens(toAddress, amount);
            // Refresh balance after sending
            await fetchBalance();
            return response.data;
        } catch (err: any) {
            setError(err.message);
            throw err;
        } finally {
            setIsLoading(false);
        }
    }, [fetchBalance]);

    return {
        wallet,
        isLoading,
        error,
        fetchBalance,
        sendTokens,
    };
}
