import React, { useState, useEffect } from 'react';
import { api } from '../services/api';
import { useNavigate } from 'react-router-dom';
import Button from '../components/ui/Button';
import Card from '../components/ui/Card';
import { Save, User, Check, BookOpen } from 'lucide-react';

export default function TeacherSignupPage() {
    const navigate = useNavigate();
    const [name, setName] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [classes, setClasses] = useState([]);
    const [loading, setLoading] = useState(true);

    // Structure: { "classId": ["sectionId1", "sectionId2"] }
    const [selectedMapping, setSelectedMapping] = useState({});

    useEffect(() => {
        api.getClasses().then(data => {
            setClasses(data);
            setLoading(false);
        });
    }, []);

    const toggleSection = (classId, sectionId) => {
        setSelectedMapping(prev => {
            const currentSections = prev[classId] || [];
            if (currentSections.includes(sectionId)) {
                // Remove
                const updated = currentSections.filter(id => id !== sectionId);
                return { ...prev, [classId]: updated };
            } else {
                // Add
                return { ...prev, [classId]: [...currentSections, sectionId] };
            }
        });
    };

    const handleSubmit = async () => {
        if (!name.trim() || !email.trim() || !password.trim()) {
            return alert('يرجى ملء جميع البيانات (الاسم، البريد الإلكتروني، كلمة المرور)');
        }

        // Transform mapping to stored format
        const assignedClasses = Object.entries(selectedMapping).flatMap(([classId, sections]) => {
            return sections.map(sectionId => ({ classId, sectionId }));
        });

        if (assignedClasses.length === 0) return alert('يرجى اختيار صف واحد على الأقل');

        const teacherProfile = {
            id: 't-' + Date.now(),
            name,
            email,
            password, // In a real app, hash this!
            assignments: assignedClasses
        };

        // Save to DB (mock function call, will implement in api next)
        await api.saveTeacher(teacherProfile);

        // Login physically
        localStorage.setItem('currentUser', JSON.stringify({ role: 'teacher', ...teacherProfile }));

        navigate('/teacher');
    };

    if (loading) return <div className="p-10 text-center animate-pulse">جاري تحميل الصفوف...</div>;

    return (
        <div className="min-h-screen flex items-center justify-center p-4 bg-gray-50/50">
            <Card className="max-w-4xl w-full animate-enter">
                <div className="mb-8 text-center">
                    <div className="w-20 h-20 bg-indigo-100 rounded-full flex items-center justify-center mx-auto mb-4 text-indigo-600 shadow-lg shadow-indigo-200">
                        <User size={40} />
                    </div>
                    <h1 className="text-3xl font-bold text-gray-800">حساب معلم جديد</h1>
                    <p className="text-gray-500 mt-2">أدخل بياناتك واختر الفصول التي تقوم بتدريسها</p>
                </div>

                <div className="space-y-8">
                    {/* Personal Info */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div className="space-y-2">
                            <label className="block font-bold text-gray-700">الاسم الكامل</label>
                            <input
                                type="text"
                                value={name}
                                onChange={e => setName(e.target.value)}
                                className="input-field"
                                placeholder="مثال: أستاذ محمد أحمد"
                            />
                        </div>
                        <div className="space-y-2">
                            <label className="block font-bold text-gray-700">البريد الإلكتروني</label>
                            <input
                                type="email"
                                value={email}
                                onChange={e => setEmail(e.target.value)}
                                className="input-field"
                                placeholder="teacher@school.com"
                            />
                        </div>
                        <div className="space-y-2 md:col-span-2">
                            <label className="block font-bold text-gray-700">كلمة المرور</label>
                            <input
                                type="password"
                                value={password}
                                onChange={e => setPassword(e.target.value)}
                                className="input-field"
                                placeholder="••••••••"
                            />
                        </div>
                    </div>

                    {/* Class Selection */}
                    <div className="space-y-4">
                        <label className="block font-bold text-gray-700 flex items-center gap-2">
                            <BookOpen size={20} />
                            <span>اختيار الفصول المسندة</span>
                        </label>

                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                            {classes.map((cls, idx) => (
                                <div
                                    key={cls.id}
                                    className={`glass-panel p-4 rounded-2xl hover:border-indigo-300 transition-colors animate-scale stagger-${(idx % 5) + 1}`}
                                >
                                    <h3 className="font-bold text-indigo-700 mb-3 border-b pb-2">{cls.name}</h3>
                                    <div className="flex flex-wrap gap-2">
                                        {cls.sections.map(sec => {
                                            const isSelected = selectedMapping[cls.id]?.includes(sec.id);
                                            return (
                                                <button
                                                    key={sec.id}
                                                    onClick={() => toggleSection(cls.id, sec.id)}
                                                    className={`
                                                         relative px-3 py-1.5 rounded-lg text-sm font-bold transition-all border
                                                         ${isSelected
                                                            ? 'bg-indigo-600 text-white border-indigo-600 shadow-md shadow-indigo-200 scale-105'
                                                            : 'bg-white/50 text-gray-500 border-gray-200 hover:border-gray-300 hover:bg-white'
                                                        }
                                                     `}
                                                >
                                                    {isSelected && <Check size={12} className="absolute -top-1 -right-1 bg-white text-indigo-600 rounded-full p-0.5 border border-indigo-600" />}
                                                    فصل {sec.name}
                                                </button>
                                            );
                                        })}
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>

                    <Button onClick={handleSubmit} size="lg" className="w-full h-14 text-lg hover-glow shadow-xl shadow-indigo-500/20">
                        <Save size={24} className="ml-2" />
                        إنشاء الحساب والدخول
                    </Button>

                    <div className="text-center pt-4 border-t border-gray-100">
                        <p className="text-gray-500 text-sm">
                            لديك حساب بالفعل؟{' '}
                            <button onClick={() => navigate('/login')} className="text-indigo-600 font-bold hover:underline">
                                تسجيل الدخول
                            </button>
                        </p>
                    </div>
                </div>
            </Card>
        </div>
    );
}
