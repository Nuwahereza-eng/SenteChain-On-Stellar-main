'use client';

/**
 * Balance Display Component
 * Shows token balance with label
 */

interface BalanceDisplayProps {
    amount: string;
    symbol: string;
    label?: string;
    large?: boolean;
}

export function BalanceDisplay({
    amount,
    symbol,
    label,
    large = false
}: BalanceDisplayProps) {
    const formattedAmount = parseFloat(amount).toLocaleString(undefined, {
        minimumFractionDigits: 2,
        maximumFractionDigits: 6,
    });

    return (
        <div className="text-center">
            {label && (
                <p className="text-sm text-gray-500 mb-1">{label}</p>
            )}
            <div className={`font-bold ${large ? 'text-3xl' : 'text-xl'}`}>
                {formattedAmount}
                <span className="text-gray-400 ml-1 text-sm font-normal">
                    {symbol}
                </span>
            </div>
        </div>
    );
}
