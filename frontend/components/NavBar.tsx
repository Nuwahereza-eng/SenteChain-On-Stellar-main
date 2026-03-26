'use client';

/**
 * Navigation Bar Component
 * Bottom navigation for mobile-first design
 */

import Link from 'next/link';
import { usePathname } from 'next/navigation';

const navItems = [
    { href: '/dashboard', icon: '🏠', label: 'Home' },
    { href: '/send', icon: '📤', label: 'Send' },
    { href: '/receive', icon: '📥', label: 'Receive' },
    { href: '/savings', icon: '🏦', label: 'Savings' },
    { href: '/faucet', icon: '💧', label: 'Faucet' },
];

export function NavBar() {
    const pathname = usePathname();

    return (
        <nav className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-100 px-2 py-2 safe-area-bottom">
            <div className="flex justify-around items-center max-w-md mx-auto">
                {navItems.map((item) => {
                    const isActive = pathname === item.href;
                    return (
                        <Link
                            key={item.href}
                            href={item.href}
                            className={`flex flex-col items-center p-2 rounded-xl transition-colors ${isActive
                                    ? 'text-primary-600 bg-primary-50'
                                    : 'text-gray-400 hover:text-gray-600'
                                }`}
                        >
                            <span className="text-xl">{item.icon}</span>
                            <span className="text-xs mt-0.5">{item.label}</span>
                        </Link>
                    );
                })}
            </div>
        </nav>
    );
}
