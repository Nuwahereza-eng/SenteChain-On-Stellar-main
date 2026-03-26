'use client';

/**
 * Savings Vault Card Component
 * Displays savings vault status and deposits
 */

interface Deposit {
    id: string;
    amount: string;
    unlockTime: string;
    isUnlocked: boolean;
    timeRemaining: number;
}

interface SavingsVaultCardProps {
    totalLocked: string;
    deposits: Deposit[];
    onWithdraw?: (depositId: string) => Promise<void>;
    isLoading?: boolean;
}

export function SavingsVaultCard({
    totalLocked,
    deposits,
    onWithdraw,
    isLoading,
}: SavingsVaultCardProps) {
    const formatDate = (dateStr: string) => {
        return new Date(dateStr).toLocaleDateString('en-US', {
            month: 'short',
            day: 'numeric',
            year: 'numeric',
        });
    };

    return (
        <div className="card">
            <div className="flex justify-between items-center mb-4">
                <h3 className="font-semibold text-lg">Savings Vault</h3>
                <span className="text-2xl">🔒</span>
            </div>

            <div className="bg-gray-50 rounded-xl p-4 mb-4">
                <p className="text-sm text-gray-500">Total Locked</p>
                <p className="text-2xl font-bold text-primary-600">
                    {parseFloat(totalLocked).toLocaleString()} sUSDT
                </p>
            </div>

            {deposits.length > 0 ? (
                <div className="space-y-3">
                    <p className="text-sm font-medium text-gray-600">Your Deposits</p>
                    {deposits.map((deposit) => (
                        <div
                            key={deposit.id}
                            className="flex items-center justify-between p-3 bg-gray-50 rounded-lg"
                        >
                            <div>
                                <p className="font-medium">
                                    {parseFloat(deposit.amount).toLocaleString()} sUSDT
                                </p>
                                <p className="text-xs text-gray-500">
                                    {deposit.isUnlocked
                                        ? 'Ready to withdraw'
                                        : `Unlocks ${formatDate(deposit.unlockTime)}`}
                                </p>
                            </div>
                            {deposit.isUnlocked && onWithdraw && (
                                <button
                                    onClick={() => onWithdraw(deposit.id)}
                                    disabled={isLoading}
                                    className="btn-primary text-sm py-2"
                                >
                                    Withdraw
                                </button>
                            )}
                            {!deposit.isUnlocked && (
                                <span className="text-sm text-gray-400">
                                    {deposit.timeRemaining}d left
                                </span>
                            )}
                        </div>
                    ))}
                </div>
            ) : (
                <p className="text-sm text-gray-500 text-center py-4">
                    No active deposits. Start saving today!
                </p>
            )}
        </div>
    );
}
