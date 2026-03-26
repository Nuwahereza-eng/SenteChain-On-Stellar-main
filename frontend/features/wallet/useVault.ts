'use client';

/**
 * Vault Hook
 * Custom hook for vault operations
 */

import { useState, useCallback } from 'react';
import { api } from '@/services/api';

interface Deposit {
    id: string;
    amount: string;
    unlockTime: string;
    isUnlocked: boolean;
    timeRemaining: number;
    createdAt: string;
}

interface VaultState {
    totalLocked: string;
    deposits: Deposit[];
}

export function useVault() {
    const [vault, setVault] = useState<VaultState | null>(null);
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const fetchVaultStatus = useCallback(async () => {
        setIsLoading(true);
        setError(null);
        try {
            const response = await api.getVaultStatus();
            if (response.data) {
                setVault(response.data);
            }
        } catch (err: any) {
            setError(err.message);
        } finally {
            setIsLoading(false);
        }
    }, []);

    const deposit = useCallback(async (amount: number, lockDays: number) => {
        setIsLoading(true);
        setError(null);
        try {
            const response = await api.deposit(amount, lockDays);
            await fetchVaultStatus();
            return response.data;
        } catch (err: any) {
            setError(err.message);
            throw err;
        } finally {
            setIsLoading(false);
        }
    }, [fetchVaultStatus]);

    const withdraw = useCallback(async (depositId: string) => {
        setIsLoading(true);
        setError(null);
        try {
            const response = await api.withdraw(depositId);
            await fetchVaultStatus();
            return response.data;
        } catch (err: any) {
            setError(err.message);
            throw err;
        } finally {
            setIsLoading(false);
        }
    }, [fetchVaultStatus]);

    return {
        vault,
        isLoading,
        error,
        fetchVaultStatus,
        deposit,
        withdraw,
    };
}
