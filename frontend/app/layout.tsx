import type { Metadata } from 'next';
import { Inter } from 'next/font/google';
import './globals.css';

const inter = Inter({ subsets: ['latin'] });

export const metadata: Metadata = {
    title: 'Notice Management',
    description: 'Notice Management System',
};

import { Sidebar } from '@/components/Layout/Sidebar';
import { Header } from '@/components/Layout/Header';

export default function RootLayout({
    children,
}: Readonly<{
    children: React.ReactNode;
}>) {
    return (
        <html lang="en">
            <body className={inter.className}>
                <div className="flex min-h-screen bg-gray-50">
                    <Sidebar />
                    <div className="flex-1 flex flex-col ml-0 md:ml-64">
                        <Header />
                        <main className="p-8 flex-1 overflow-y-auto">{children}</main>
                    </div>
                </div>
            </body>
        </html>
    );
}
