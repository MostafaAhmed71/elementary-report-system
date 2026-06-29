import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { api } from '../services/api';
import { collection, query, where, getDocs } from 'firebase/firestore';
import { db } from '../services/firebase'; // Direct db access for login query
import Card from '../components/ui/Card';
import Button from '../components/ui/Button';
import { Lock, User, Key, ArrowRight, Loader2 } from 'lucide-react';

export default function StaffLoginPage() {
    const navigate = useNavigate();
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    const handleLogin = async (e) => {
        e.preventDefault();
        setError('');
        setLoading(true);

        try {
            await new Promise(r => setTimeout(r, 800)); // Fake network delay

            // 1. Check Admin (Hardcoded Email)
            if (email === 'admin@school.com' && password === '123') {
                localStorage.setItem('currentUser', JSON.stringify({ role: 'admin', name: 'المدير العام' }));
                navigate('/admin');
                return;
            }

            // 2. Check Teacher (Email & Password)
            const q = query(
                collection(db, 'teachers'),
                where('email', '==', email),
                where('password', '==', password)
            );
            const snapshot = await getDocs(q);

            if (!snapshot.empty) {
                const teacherData = snapshot.docs[0].data();
                localStorage.setItem('currentUser', JSON.stringify({ role: 'teacher', ...teacherData }));
                navigate('/teacher');
                return;
            }

            // Failed
            setError('البريد الإلكتروني أو كلمة المرور غير صحيحة');

        } catch (err) {
            console.error(err);
            setError('حدث خطأ أثناء تسجيل الدخول');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen flex items-center justify-center p-4 bg-gradient-to-br from-indigo-50 to-purple-50">
            <Card className="max-w-md w-full animate-enter p-8 border-t-8 border-indigo-600">
                <div className="text-center mb-8">
                    <div className="w-20 h-20 bg-indigo-100 rounded-[28px] flex items-center justify-center mx-auto mb-6 text-indigo-600 shadow-xl shadow-indigo-200 rotate-3 transition-transform hover:rotate-6">
                        <Lock size={40} />
                    </div>
                    <h1 className="text-3xl font-bold mb-2 text-gray-800">تسجيل الدخول</h1>
                    <p className="text-gray-500">أدخل البريد الإلكتروني وكلمة المرور للمتابعة</p>
                </div>

                <form onSubmit={handleLogin} className="space-y-6">
                    <div className="space-y-2">
                        <label className="text-sm font-bold text-gray-700">البريد الإلكتروني</label>
                        <div className="relative">
                            <User className="absolute right-4 top-3.5 text-gray-400" size={20} />
                            <input
                                type="email"
                                value={email}
                                onChange={e => setEmail(e.target.value)}
                                className="input-field pr-12"
                                placeholder="name@school.com"
                                required
                            />
                        </div>
                    </div>

                    <div className="space-y-2">
                        <label className="text-sm font-bold text-gray-700">كلمة المرور</label>
                        <div className="relative">
                            <Key className="absolute right-4 top-3.5 text-gray-400" size={20} />
                            <input
                                type="password"
                                value={password}
                                onChange={e => setPassword(e.target.value)}
                                className="input-field pr-12"
                                placeholder="••••••••"
                                required
                            />
                        </div>
                    </div>

                    {error && (
                        <div className="p-3 bg-red-50 text-red-600 text-sm rounded-xl border border-red-100 animate-slide-up flex items-center gap-2">
                            <span className="w-1.5 h-1.5 bg-red-500 rounded-full inline-block"></span>
                            {error}
                        </div>
                    )}

                    <Button type="submit" disabled={loading} size="lg" className="w-full h-12 shadow-lg hover-glow">
                        {loading ? <Loader2 className="animate-spin" /> : 'تسجيل الدخول الآمن'}
                    </Button>
                </form>

                <div className="mt-8 pt-6 border-t border-gray-100 text-center space-y-4">
                    <Link to="/signup/teacher" className="text-indigo-600 font-bold hover:underline text-sm block">
                        تسجيل حساب معلم جديد؟
                    </Link>

                    <Link to="/" className="text-gray-400 text-sm hover:text-gray-600 flex items-center justify-center gap-2">
                        <ArrowRight size={14} />
                        العودة لبوابة ولي الأمر
                    </Link>
                </div>
            </Card>
        </div>
    );
}
