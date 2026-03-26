/**
 * API Service
 * Handles all HTTP requests to the backend
 */

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001';

interface ApiResponse<T> {
    success: boolean;
    message?: string;
    data?: T;
}

class ApiService {
    private token: string | null = null;

    constructor() {
        // Load token from localStorage on client side
        if (typeof window !== 'undefined') {
            this.token = localStorage.getItem('token');
        }
    }

    setToken(token: string | null) {
        this.token = token;
        if (typeof window !== 'undefined') {
            if (token) {
                localStorage.setItem('token', token);
            } else {
                localStorage.removeItem('token');
            }
        }
    }

    getToken(): string | null {
        return this.token;
    }

    private async request<T>(
        endpoint: string,
        options: RequestInit = {}
    ): Promise<ApiResponse<T>> {
        const headers: Record<string, string> = {
            'Content-Type': 'application/json',
            ...((options.headers as Record<string, string>) || {}),
        };

        if (this.token) {
            headers['Authorization'] = `Bearer ${this.token}`;
        }

        const response = await fetch(`${API_URL}${endpoint}`, {
            ...options,
            headers,
        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.message || 'An error occurred');
        }

        return data;
    }

    // Auth endpoints
    async register(email: string | null, phone: string | null, password: string) {
        return this.request<{ user: any; token: string }>('/auth/register', {
            method: 'POST',
            body: JSON.stringify({ email, phone, password }),
        });
    }

    async login(email: string | null, phone: string | null, password: string) {
        return this.request<{ user: any; token: string }>('/auth/login', {
            method: 'POST',
            body: JSON.stringify({ email, phone, password }),
        });
    }

    async getProfile() {
        return this.request<{ user: any }>('/auth/me');
    }

    // Wallet endpoints
    async getBalance() {
        return this.request<{
            stellarPublicKey: string;
            accountExists: boolean;
            balances: { XLM: string; sUSDT: string };
        }>('/wallet/balance');
    }

    async sendTokens(toAddress: string, amount: number) {
        return this.request<{
            transactionId: string;
            txHash: string;
            from: string;
            to: string;
            amount: string;
            status: string;
        }>('/wallet/send', {
            method: 'POST',
            body: JSON.stringify({ toAddress, amount }),
        });
    }

    async getTransactions(limit = 20) {
        return this.request<{ transactions: any[] }>(`/wallet/transactions?limit=${limit}`);
    }

    // Vault endpoints
    async getVaultStatus() {
        return this.request<{
            totalLocked: string;
            deposits: any[];
        }>('/vault/status');
    }

    async deposit(amount: number, lockDays: number) {
        return this.request<{
            depositId: string;
            amount: string;
            unlockTime: string;
            lockDays: number;
            status: string;
        }>('/vault/deposit', {
            method: 'POST',
            body: JSON.stringify({ amount, lockDays }),
        });
    }

    async withdraw(depositId: string) {
        return this.request<{
            depositId: string;
            amount: string;
            status: string;
        }>('/vault/withdraw', {
            method: 'POST',
            body: JSON.stringify({ depositId }),
        });
    }

    // Faucet endpoints
    async getFaucetStatus() {
        return this.request<{
            canClaim: boolean;
            nextClaimAt: string | null;
            lastClaimAt: string | null;
            claimAmount: string;
            totalClaimed: string;
            claimCount: number;
        }>('/faucet/status');
    }

    async claimFaucet() {
        return this.request<{
            claimId: string;
            amount: string;
            claimedAt: string;
            nextClaimAt: string;
        }>('/faucet/claim', {
            method: 'POST',
        });
    }
}

export const api = new ApiService();
