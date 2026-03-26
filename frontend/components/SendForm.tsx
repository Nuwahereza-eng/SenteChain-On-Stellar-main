'use client';

/**
 * Send Form Component
 * Form for sending tokens to another address
 */

import { useState } from 'react';

interface SendFormProps {
    onSend: (toAddress: string, amount: number) => Promise<void>;
    maxAmount?: number;
    isLoading?: boolean;
}

export function SendForm({ onSend, maxAmount = 0, isLoading }: SendFormProps) {
    const [toAddress, setToAddress] = useState('');
    const [amount, setAmount] = useState('');
    const [error, setError] = useState('');

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError('');

        // Validation
        if (!toAddress || toAddress.length !== 56) {
            setError('Please enter a valid Stellar address (56 characters)');
            return;
        }

        const numAmount = parseFloat(amount);
        if (isNaN(numAmount) || numAmount <= 0) {
            setError('Please enter a valid amount');
            return;
        }

        if (numAmount > maxAmount) {
            setError('Insufficient balance');
            return;
        }

        try {
            await onSend(toAddress, numAmount);
            setToAddress('');
            setAmount('');
        } catch (err: any) {
            setError(err.message);
        }
    };

    return (
        <form onSubmit={handleSubmit} className="space-y-4">
            <div>
                <label className="label">Recipient Address</label>
                <input
                    type="text"
                    value={toAddress}
                    onChange={(e) => setToAddress(e.target.value)}
                    placeholder="G..."
                    className="input font-mono text-sm"
                    disabled={isLoading}
                />
            </div>

            <div>
                <label className="label">Amount (sUSDT)</label>
                <div className="relative">
                    <input
                        type="number"
                        value={amount}
                        onChange={(e) => setAmount(e.target.value)}
                        placeholder="0.00"
                        step="0.000001"
                        min="0"
                        className="input pr-16"
                        disabled={isLoading}
                    />
                    <button
                        type="button"
                        onClick={() => setAmount(maxAmount.toString())}
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-primary-600 font-medium"
                    >
                        MAX
                    </button>
                </div>
                <p className="text-xs text-gray-500 mt-1">
                    Available: {maxAmount.toLocaleString()} sUSDT
                </p>
            </div>

            {error && (
                <p className="text-sm text-error bg-red-50 p-3 rounded-lg">
                    {error}
                </p>
            )}

            <button
                type="submit"
                disabled={isLoading || !toAddress || !amount}
                className="btn-primary w-full"
            >
                {isLoading ? 'Sending...' : 'Send Tokens'}
            </button>
        </form>
    );
}
