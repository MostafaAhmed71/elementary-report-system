import React, { useState, useEffect } from 'react';
import { Link, Outlet, useLocation } from 'react-router-dom';
import { LayoutDashboard, Users, UserCheck, ClipboardList, Menu, X, ChevronRight, Bell, History } from 'lucide-react';
import Button from '../components/ui/Button';

export default function DashboardLayout({ role = 'admin' }) {
    const [sidebarOpen, setSidebarOpen] = useState(true);
    const location = useLocation();
    const [currentUser, setCurrentUser] = useState({ name: 'المستخدم', role: role === 'admin' ? 'مدير' : 'معلم' });

    useEffect(() => {
        const stored = localStorage.getItem('currentUser');
        if (stored) {
            const parsed = JSON.parse(stored);
            setCurrentUser({
                name: parsed.name || 'المستخدم',
                role: parsed.role === 'admin' ? 'مسؤول النظام' : 'معلم الفصل'
            });
        }
    }, [role]);

    // Responsive Sidebar Logic
    useEffect(() => {
        const handleResize = () => {
            if (window.innerWidth < 1024) setSidebarOpen(false);
            else setSidebarOpen(true);
        };
        window.addEventListener('resize', handleResize);
        handleResize(); // Init
        return () => window.removeEventListener('resize', handleResize);
    }, []);

    const adminLinks = [
        { label: 'لوحة التحكم', path: '/admin', icon: LayoutDashboard },
        { label: 'الطلاب', path: '/admin/students', icon: Users },
        { label: 'الفصول', path: '/admin/classes', icon: ClipboardList },
    ];

    const teacherLinks = [
        { label: 'الرئيسية', path: '/teacher', icon: LayoutDashboard },
        { label: 'الحضور', path: '/teacher/attendance', icon: UserCheck },
        { label: 'التقييم', path: '/teacher/assessment', icon: ClipboardList },
        { label: 'السجلات السابقة', path: '/teacher/history', icon: History },
    ];

    const links = role === 'admin' ? adminLinks : teacherLinks;

    return (
        <div className="flex h-screen overflow-hidden relative font-sans">
            {/* Background is handled by body mesh gradient in index.css */}

            {/* Floating Glass Dock (Sidebar) */}
            <aside
                className={`glass-dock transition-all duration-500 cubic-bezier(0.34, 1.56, 0.64, 1) flex flex-col ${sidebarOpen ? 'w-[280px]' : 'w-[88px]'} h-full z-40 relative backdrop-blur-2xl`}
            >
                <div className="p-8 pb-4 flex items-center justify-between">
                    <div className={`flex items-center gap-3 transition-opacity duration-300 ${sidebarOpen ? 'opacity-100' : 'opacity-0 hidden'}`}>
                        {/* iOS Style App Icon */}
                        <div className="w-10 h-10 rounded-[12px] bg-gradient-to-br from-[#007AFF] to-[#5856D6] flex items-center justify-center text-white font-bold text-lg shadow-lg shadow-blue-500/30">
                            {role === 'admin' ? 'A' : 'T'}
                        </div>
                        <h2 className="font-bold text-xl tracking-tight text-[#1d1d1f]">
                            نظام المتابعة
                        </h2>
                    </div>
                    <button
                        onClick={() => setSidebarOpen(!sidebarOpen)}
                        className="p-2 rounded-full hover:bg-black/5 text-[#86868b] transition-colors"
                    >
                        {sidebarOpen ? <X size={22} /> : <Menu size={22} />}
                    </button>
                </div>

                <nav className="flex-1 px-4 py-4 flex flex-col gap-3 overflow-y-auto">
                    {links.map((link) => {
                        const Icon = link.icon;
                        const isActive = location.pathname === link.path;

                        return (
                            <Link
                                key={link.path}
                                to={link.path}
                                className={`flex items-center gap-4 p-3.5 rounded-[18px] transition-all duration-200 group relative
                  ${isActive ? 'bg-white/80 shadow-md text-[#007AFF]' : 'text-[#86868b] hover:bg-white/40 hover:text-[#1d1d1f]'}
                  ${!sidebarOpen ? 'justify-center aspect-square' : ''}`}
                            >
                                <Icon size={24} className={`relative z-10 transition-transform duration-300 ${isActive ? 'scale-100' : 'group-hover:scale-105'}`} />
                                <span className={`relative z-10 font-bold text-[15px] ${sidebarOpen ? 'block' : 'hidden'}`}>{link.label}</span>
                                {isActive && !sidebarOpen && <div className="absolute right-2 top-1/2 -translate-y-1/2 w-1.5 h-1.5 rounded-full bg-[#007AFF]"></div>}
                            </Link>
                        )
                    })}
                </nav>

                <div className="p-6">
                    <Link to="/login" replace>
                        <button className={`w-full flex items-center gap-3 p-4 rounded-[20px] bg-red-50/50 hover:bg-red-50 text-[#FF3B30] hover:text-red-600 transition-all ${!sidebarOpen ? 'justify-center aspect-square p-0' : ''}`}>
                            <div className="bg-red-100 p-2 rounded-full"><ChevronRight size={18} className={sidebarOpen ? "rotate-180" : ""} /></div>
                            <span className={`font-medium ${sidebarOpen ? 'block' : 'hidden'}`}>خروج</span>
                        </button>
                    </Link>
                </div>
            </aside>

            {/* Main Content Area */}
            <main className="flex-1 overflow-auto flex flex-col w-full relative z-10">
                {/* Transparent / Blur Header */}
                <header className="px-10 py-6 flex items-center justify-between sticky top-0 z-20 transition-all duration-300">
                    <div>
                        {/* Dynamic Greeting */}
                        <h1 className="text-3xl font-extrabold text-[#1d1d1f] drop-shadow-sm tracking-tight">
                            {role === 'admin' ? 'لوحة الإدارة' : 'مرحباً، أيها المعلم'}
                        </h1>
                        <p className="text-[#86868b] font-medium mt-1">
                            {new Date().toLocaleDateString('ar-EG', { weekday: 'long', day: 'numeric', month: 'long' })}
                        </p>
                    </div>

                    <div className="flex items-center gap-5">
                        <button className="p-3 rounded-full bg-white/50 backdrop-blur-md hover:bg-white/80 transition-colors shadow-sm text-[#007AFF]">
                            <Bell size={20} />
                        </button>

                        <div className="h-8 w-[1px] bg-black/10"></div>

                        <div className="flex items-center gap-3 pl-2">
                            <div className="text-right hidden md:block">
                                <p className="text-sm font-bold text-[#1d1d1f]">{currentUser.name}</p>
                                <p className="text-xs text-[#86868b]">{currentUser.role}</p>
                            </div>
                            <div className="w-12 h-12 rounded-full bg-gradient-to-tr from-[#007AFF] to-[#5AC8FA] p-[2px] shadow-lg">
                                <img
                                    src={`https://api.dicebear.com/7.x/avataaars/svg?seed=${role}`}
                                    className="w-full h-full rounded-full bg-white border-2 border-white"
                                    alt="User"
                                />
                            </div>
                        </div>
                    </div>
                </header>

                <div className="p-10 mx-auto w-full max-w-[1600px] animate-fade-in pb-24">
                    <Outlet />
                </div>
            </main>
        </div>
    );
}
