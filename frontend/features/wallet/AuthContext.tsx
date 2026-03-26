'use client';

/**
 * Auth Context
 * Manages authentication state across the app
 */

import {
    createContext,
    useContext,
    useState,
    useEffect,
    ReactNode,
} from 'react';
import { useRouter } from 'next/navigation';
import { api } from '@/services/api';

interface User {
    id: string;
    email: string | null;
    phone: string | null;
    stellarPublicKey: string;
}

interface AuthContextType {
    user: User | null;
    isLoading: boolean;
    isAuthenticated: boolean;
    login: (email: string | null, phone: string | null, password: string) => Promise<void>;
    register: (email: string | null, phone: string | null, password: string) => Promise<void>;
    logout: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
    const [user, setUser] = useState<User | null>(null);
    const [isLoading, setIsLoading] = useState(true);
    const router = useRouter();

    // Check for existing session on mount
    useEffect(() => {
        const checkAuth = async () => {
            const token = api.getToken();
            if (!token) {
                setIsLoading(false);
                return;
            }

            try {
                const response = await api.getProfile();
                if (response.data?.user) {
                    setUser(response.data.user);
                }
            } catch {
                api.setToken(null);
            } finally {
                setIsLoading(false);
            }
        };

        checkAuth();
    }, []);

    const login = async (email: string | null, phone: string | null, password: string) => {
        const response = await api.login(email, phone, password);
        if (response.data) {
            api.setToken(response.data.token);
            setUser(response.data.user);
            router.push('/dashboard');
        }
    };

    const register = async (email: string | null, phone: string | null, password: string) => {
        const response = await api.register(email, phone, password);
        if (response.data) {
            api.setToken(response.data.token);
            setUser(response.data.user);
            router.push('/dashboard');
        }
    };

    const logout = () => {
        api.setToken(null);
        setUser(null);
        router.push('/login');
    };

    return (
        <AuthContext.Provider
            value={{
                user,
                isLoading,
                isAuthenticated: !!user,
                login,
                register,
                logout,
            }}
        >
            {children}
        </AuthContext.Provider>
    );
}

export function useAuth() {
    const context = useContext(AuthContext);
    if (!context) {
        throw new Error('useAuth must be used within AuthProvider');
    }
    return context;
}
