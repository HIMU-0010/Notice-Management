"use client"

import { Bell } from 'lucide-react';
import Image from 'next/image';
import { useEffect, useState } from 'react';

export function Header() {
    const [currentDate, setCurrentDate] = useState('');

    useEffect(() => {
        const formatDate = () => {
            const now = new Date();
            const day = now.getDate();
            const month = now.toLocaleString('en-US', { month: 'long' });
            const year = now.getFullYear();
            return `${day} ${month}, ${year}`;
        };
        setCurrentDate(formatDate());
    }, []);

    return (
        <header className="h-16 bg-white border-b flex items-center justify-between px-8 sticky top-0 z-10">
            <div>
                <h2 className="text-gray-800 font-medium">Good Afternoon, Miraz</h2>
                <p className="text-xs text-gray-500">{currentDate || 'Loading...'}</p>
            </div>
            <div className="flex items-center gap-4">
                <button className="p-2 text-gray-400 hover:text-gray-600 relative">
                    <Bell className="w-5 h-5" />
                    <span className="absolute top-2 right-2 w-2 h-2 bg-red-500 rounded-full border border-white"></span>
                </button>
                <div className="flex items-center gap-3 border-l pl-4">
                    <div className="text-right hidden sm:block">
                        <p className="text-sm font-medium text-gray-900">Miraz Kamal</p>
                        <p className="text-xs text-gray-500">Hr</p>
                    </div>
                    <div className="w-10 h-10 rounded-full bg-gray-200 overflow-hidden">
                        {/* Placeholder for user avatar */}
                        <div className="w-full h-full bg-green-500 flex items-center justify-center text-white font-bold">
                            M
                        </div>
                    </div>
                </div>
            </div>
        </header>
    );
}
