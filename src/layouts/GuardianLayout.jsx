import React from 'react';
import { Outlet, Link } from 'react-router-dom';

export default function GuardianLayout() {
    return (
        <div className="min-h-screen bg-gray-50 flex flex-col">
            <header className="bg-white shadow-sm py-4 px-6 sticky top-0 z-10">
                <div className="container mx-auto flex items-center justify-between">
                    <Link to="/" className="text-xl font-bold text-indigo-600">نظام المتابعة - ولي الأمر</Link>
                    <Link to="/" className="text-sm text-gray-500 hover:text-indigo-600">الرئيسية</Link>
                </div>
            </header>

            <main className="flex-1 container mx-auto p-4 md:p-6 w-full max-w-4xl">
                <Outlet />
            </main>

            <footer className="bg-white border-t py-4 text-center text-sm text-gray-400 mt-auto">
                &copy; {new Date().getFullYear()} نظام المتابعة. جميع الحقوق محفوظة.
            </footer>
        </div>
    );
}
