import React from 'react';
import GuardianPortal from '../pages/GuardianPortal';
import { Link } from 'react-router-dom';
import { Lock } from 'lucide-react';

export default function GuardianWrapper() {
    return (
        <div className="relative">
            {/* Guardian Portal is the Main Content */}
            <GuardianPortal />

            {/* Subtle Staff Login Link in Footer Area */}
            <div className="fixed bottom-4 left-4 z-50 opacity-50 hover:opacity-100 transition-opacity">
                <Link to="/login" className="flex items-center gap-2 text-xs text-gray-500 bg-white/50 px-3 py-1.5 rounded-full backdrop-blur-sm hover:bg-white/80 transition-colors">
                    <Lock size={12} />
                    <span>دخول الموظفين</span>
                </Link>
            </div>
        </div>
    );
}
