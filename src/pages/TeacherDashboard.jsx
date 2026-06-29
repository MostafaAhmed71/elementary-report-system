import React, { useEffect, useState } from 'react';
import { api } from '../services/api';
import Card from '../components/ui/Card';
import Button from '../components/ui/Button';
import { Users, ClipboardList, CheckSquare } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

export default function TeacherDashboard() {
    const [classes, setClasses] = useState([]);
    const [loading, setLoading] = useState(true);
    const [currentUser, setCurrentUser] = useState(null);
    const navigate = useNavigate();

    useEffect(() => {
        const userStr = localStorage.getItem('currentUser');
        if (userStr) {
            setCurrentUser(JSON.parse(userStr));
        }

        async function loadClasses() {
            const data = await api.getClasses();
            setClasses(data);
            setLoading(false);
        }
        loadClasses();
    }, []);

    if (loading) return <div className="p-8 text-center animate-pulse">جاري التحميل...</div>;

    // Filter Logic
    let displayedClasses = classes;

    if (currentUser?.assignments && currentUser.role === 'teacher') {
        // Teacher has specific assignments
        // Assignments format: [{ classId, sectionId }, ...]
        // We need to filter the Classes structure to only include relevant sections
        displayedClasses = classes.map(cls => {
            // Find sections for this class in assignments
            const allowedSections = currentUser.assignments
                .filter(a => a.classId === cls.id)
                .map(a => a.sectionId);

            if (allowedSections.length === 0) return null; // Skip class if no sections assigned

            return {
                ...cls,
                // Only show assigned sections
                sections: cls.sections.filter(sec => allowedSections.includes(sec.id))
            };
        }).filter(Boolean); // Remove nulls
    }

    if (displayedClasses.length === 0) {
        return (
            <div className="text-center p-10">
                <h2 className="text-xl font-bold text-gray-800">لا توجد فصول مسندة إليك</h2>
                <p className="text-gray-500 mb-4">يرجى التأكد من تسجيل الدخول بحساب معلم صحيح</p>
                <Button onClick={() => navigate('/signup/teacher')}>إنشاء حساب معلم جديد</Button>
            </div>
        );
    }

    return (
        <div className="space-y-6 animate-enter">
            <div className="flex items-center justify-between">
                <div>
                    <h2 className="text-2xl font-bold text-gray-800">اختر الفصل والمادة</h2>
                    {currentUser && <p className="text-gray-500">مرحباً، {currentUser.name}</p>}
                </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {displayedClasses.map((cls) => (
                    <div key={cls.id} className="space-y-4 animate-enter stagger-1">
                        <h3 className="tex-lg font-bold text-indigo-700 border-b pb-2 flex items-center gap-2">
                            <span className="w-2 h-8 bg-indigo-600 rounded-full inline-block"></span>
                            {cls.name}
                        </h3>
                        {cls.sections.map((section) => (
                            <Card key={section.id} className="p-4 hover:border-indigo-300 transition-colors hover-glow">
                                <div className="flex justify-between items-center mb-4">
                                    <span className="font-bold text-lg">فصل {section.name}</span>
                                    <div className="bg-indigo-50 text-indigo-600 p-2 rounded-full">
                                        <Users size={20} />
                                    </div>
                                </div>

                                <div className="grid grid-cols-2 gap-2">
                                    <Button
                                        variant="primary"
                                        size="sm"
                                        className="w-full flex items-center gap-1"
                                        onClick={() => navigate(`/teacher/attendance/${cls.id}/${section.id}`)}
                                    >
                                        <CheckSquare size={16} />
                                        <span>رصد الغياب</span>
                                    </Button>
                                    <Button
                                        variant="secondary"
                                        size="sm"
                                        className="w-full flex items-center gap-1"
                                        onClick={() => navigate(`/teacher/assessment/${cls.id}/${section.id}`)}
                                    >
                                        <ClipboardList size={16} />
                                        <span>التقييم</span>
                                    </Button>
                                </div>
                            </Card>
                        ))}
                    </div>
                ))}
            </div >
        </div >
    );
}
