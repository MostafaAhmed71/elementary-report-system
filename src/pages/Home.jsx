import React from 'react';
import { Link } from 'react-router-dom';
import { Shield, GraduationCap, Users, ChevronRight, BarChart3 } from 'lucide-react';

export default function Home() {
    return (
        <div className="min-h-screen flex flex-col items-center justify-center p-6 relative overflow-hidden font-sans">
            {/* Main Content Container */}
            <div className="glass-panel max-w-4xl w-full p-12 rounded-[40px] relative z-10 flex flex-col items-center text-center animate-fade-in">

                {/* Hero Icon */}
                <div className="w-24 h-24 rounded-[28px] bg-gradient-to-tr from-[#007AFF] to-[#5856D6] flex items-center justify-center shadow-lg shadow-blue-500/40 mb-8 transform hover:scale-105 transition-transform duration-300">
                    <BarChart3 size={48} className="text-white" />
                </div>

                <h1 className="text-5xl md:text-6xl font-extrabold text-[#1d1d1f] mb-4 tracking-tight">
                    نظام المتابعة
                </h1>
                <p className="text-xl text-[#86868b] max-w-2xl mb-12 font-medium leading-relaxed">
                    منصة متكاملة لإدارة السلوك والمواظبة، تربط بين الإدارة والمعلمين وأولياء الأمور لبيئة تعليمية أفضل.
                </p>

                {/* Portals Grid */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6 w-full">

                    {/* Admin Portal Card */}
                    <Link to="/admin" className="group">
                        <div className="bg-white/50 hover:bg-white/80 backdrop-blur-md p-8 rounded-[32px] border border-white/40 shadow-sm hover:shadow-xl transition-all duration-300 transform hover:-translate-y-1 h-full flex flex-col items-center">
                            <div className="w-16 h-16 rounded-2xl bg-blue-100 text-blue-600 flex items-center justify-center mb-6 group-hover:scale-110 transition-transform duration-300">
                                <Shield size={32} />
                            </div>
                            <h3 className="text-2xl font-bold text-[#1d1d1f] mb-2">الإدارة</h3>
                            <p className="text-[#86868b] text-sm mb-6">لوحة التحكم الشاملة</p>
                            <div className="mt-auto w-12 h-12 rounded-full bg-blue-600 text-white flex items-center justify-center opacity-0 group-hover:opacity-100 transform translate-y-4 group-hover:translate-y-0 transition-all duration-300">
                                <ChevronRight size={24} />
                            </div>
                        </div>
                    </Link>

                    {/* Teacher Portal Card */}
                    <Link to="/teacher" className="group">
                        <div className="bg-white/50 hover:bg-white/80 backdrop-blur-md p-8 rounded-[32px] border border-white/40 shadow-sm hover:shadow-xl transition-all duration-300 transform hover:-translate-y-1 h-full flex flex-col items-center">
                            <div className="w-16 h-16 rounded-2xl bg-indigo-100 text-indigo-600 flex items-center justify-center mb-6 group-hover:scale-110 transition-transform duration-300">
                                <GraduationCap size={32} />
                            </div>
                            <h3 className="text-2xl font-bold text-[#1d1d1f] mb-2">المعلم</h3>
                            <p className="text-[#86868b] text-sm mb-6">رصد الحضور والتقييم</p>
                            <div className="mt-auto w-12 h-12 rounded-full bg-indigo-600 text-white flex items-center justify-center opacity-0 group-hover:opacity-100 transform translate-y-4 group-hover:translate-y-0 transition-all duration-300">
                                <ChevronRight size={24} />
                            </div>
                        </div>
                    </Link>

                    {/* Guardian Portal Card */}
                    <Link to="/guardian" className="group">
                        <div className="bg-white/50 hover:bg-white/80 backdrop-blur-md p-8 rounded-[32px] border border-white/40 shadow-sm hover:shadow-xl transition-all duration-300 transform hover:-translate-y-1 h-full flex flex-col items-center">
                            <div className="w-16 h-16 rounded-2xl bg-green-100 text-green-600 flex items-center justify-center mb-6 group-hover:scale-110 transition-transform duration-300">
                                <Users size={32} />
                            </div>
                            <h3 className="text-2xl font-bold text-[#1d1d1f] mb-2">ولي الأمر</h3>
                            <p className="text-[#86868b] text-sm mb-6">متابعة الأبناء</p>
                            <div className="mt-auto w-12 h-12 rounded-full bg-green-600 text-white flex items-center justify-center opacity-0 group-hover:opacity-100 transform translate-y-4 group-hover:translate-y-0 transition-all duration-300">
                                <ChevronRight size={24} />
                            </div>
                        </div>
                    </Link>
                </div>

                <div className="mt-12 text-[#86868b] text-sm font-medium">
                    &copy; 2026 نظام المتابعة المدرسي. جميع الحقوق محفوظة.
                </div>
            </div>
        </div>
    );
}
