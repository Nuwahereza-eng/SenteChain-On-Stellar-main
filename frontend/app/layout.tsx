import type { Metadata } from 'next';
import '@/styles/globals.css';
import { AuthProvider } from '@/features/wallet/AuthContext';

export const metadata: Metadata = {
    title: 'SenteChain MiniApp',
    description: 'Mobile-first Web3 financial inclusion platform for Uganda',
    viewport: 'width=device-width, initial-scale=1, maximum-scale=1, user-scalable=no',
};

export default function RootLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    return (
        <html lang="en">
            <body className="min-h-screen bg-gray-50">
                <AuthProvider>
                    {children}
                </AuthProvider>
            </body>
        </html>
    );
}
