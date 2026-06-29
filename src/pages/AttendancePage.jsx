import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { api } from '../services/api';
import Button from '../components/ui/Button';
import { Save, ArrowRight, Check, X, Clock, Calendar, Users } from 'lucide-react';

export default function AttendancePage() {
    const { classId, sectionId } = useParams();
    const navigate = useNavigate();
    const [students, setStudents] = useState([]);
    const [className, setClassName] = useState('');
    const [sectionName, setSectionName] = useState('');
    const [loading, setLoading] = useState(true);
    const [attendance, setAttendance] = useState({}); // { studentId: 'present' | 'absent' | 'late' }
    const [today] = useState(new Date().toISOString().split('T')[0]);

    useEffect(() => {
        async function loadData() {
            try {
                // Fetch students and all classes to resolve names
                const [studentsData, classesData] = await Promise.all([
                    api.getStudentsBySection(classId, sectionId),
                    api.getClasses()
                ]);

                setStudents(studentsData);

                // Initialize attendance with 'present' by default
                const initialAttendance = {};
                studentsData.forEach(s => initialAttendance[s.id] = 'present');
                setAttendance(initialAttendance);

                // Resolve Names
                const cls = classesData.find(c => c.id === classId);
                const sec = cls?.sections.find(s => s.id === sectionId);
                setClassName(cls?.name || classId);
                setSectionName(sec?.name || sectionId);

            } catch (err) {
                console.error(err);
            } finally {
                setLoading(false);
            }
        }
        loadData();
    }, [classId, sectionId]);

    const handleStatusChange = (studentId, status) => {
        setAttendance(prev => ({ ...prev, [studentId]: status }));
    };

    const handleMarkAll = (status) => {
        const newAttendance = {};
        students.forEach(s => newAttendance[s.id] = status);
        setAttendance(newAttendance);
    };

    const handleSubmit = async () => {
        const records = Object.entries(attendance).map(([studentId, status]) => ({
            studentId,
            status
        }));
        await api.saveAttendance(today, classId, sectionId, records);
        alert('تم حفظ الحضور بنجاح');
        navigate('/teacher');
    };

    // Smart Stats
    const stats = {
        total: students.length,
        present: Object.values(attendance).filter(s => s === 'present').length,
        absent: Object.values(attendance).filter(s => s === 'absent').length,
        late: Object.values(attendance).filter(s => s === 'late').length,
    };

    if (loading) return <div className="p-8 text-center animate-pulse">جاري التحميل...</div>;

    return (
        <div className="space-y-6 pb-24 animate-fade-in">
            {/* Header */}
            <div className="glass-panel sticky top-4 z-40 p-4 rounded-[20px] shadow-sm flex flex-col md:flex-row items-center justify-between gap-4 backdrop-blur-xl bg-white/80 border border-white/40">
                <div className="flex items-center gap-4 w-full md:w-auto">
                    <Button variant="ghost" onClick={() => navigate('/teacher')} className="hover:bg-gray-100 rounded-full w-10 h-10 p-0 flex items-center justify-center">
                        <ArrowRight size={20} />
                    </Button>
                    <div>
                        <h2 className="text-xl font-bold text-gray-800">تسجيل الحضور</h2>
                        <div className="flex items-center gap-2 text-sm text-gray-500">
                            <span className="font-semibold text-indigo-600">{className}</span>
                            <span>•</span>
                            <span className="font-semibold text-indigo-600">فصل {sectionName}</span>
                            <span>•</span>
                            <span className="flex items-center gap-1"><Calendar size={14} /> {today}</span>
                        </div>
                    </div>
                </div>

                {/* Quick Actions */}
                <div className="flex gap-2">
                    <button onClick={() => handleMarkAll('present')} className="text-xs font-bold text-green-600 bg-green-50 hover:bg-green-100 px-3 py-1.5 rounded-lg transition">تحديد الكل حاضر</button>
                    <button onClick={() => handleMarkAll('absent')} className="text-xs font-bold text-red-600 bg-red-50 hover:bg-red-100 px-3 py-1.5 rounded-lg transition">تحديد الكل غائب</button>
                </div>
            </div>

            {/* Stats Summary */}
            <div className="grid grid-cols-4 gap-3">
                <div className="bg-white/60 p-3 rounded-2xl text-center shadow-sm">
                    <span className="text-xs text-gray-500 block mb-1">الطلاب</span>
                    <span className="text-lg font-bold text-gray-800">{stats.total}</span>
                </div>
                <div className="bg-green-50/80 p-3 rounded-2xl text-center shadow-sm ring-1 ring-green-100">
                    <span className="text-xs text-green-700 block mb-1">حضور</span>
                    <span className="text-lg font-bold text-green-700">{stats.present}</span>
                </div>
                <div className="bg-red-50/80 p-3 rounded-2xl text-center shadow-sm ring-1 ring-red-100">
                    <span className="text-xs text-red-700 block mb-1">غياب</span>
                    <span className="text-lg font-bold text-red-700">{stats.absent}</span>
                </div>
                <div className="bg-yellow-50/80 p-3 rounded-2xl text-center shadow-sm ring-1 ring-yellow-100">
                    <span className="text-xs text-yellow-700 block mb-1">تأخر</span>
                    <span className="text-lg font-bold text-yellow-700">{stats.late}</span>
                </div>
            </div>

            {/* Student List */}
            <div className="space-y-3">
                {students.map(student => {
                    const status = attendance[student.id];
                    return (
                        <div
                            key={student.id}
                            className={`glass-panel p-4 rounded-[20px] flex md:items-center justify-between gap-4 transition-all duration-300
                                ${status === 'absent' ? 'ring-2 ring-red-100 bg-red-50/30' : ''}
                            `}
                        >
                            <div className="flex items-center gap-4">
                                <div className={`w-12 h-12 rounded-full flex items-center justify-center font-bold text-lg transition-colors
                                    ${status === 'present' ? 'bg-green-100 text-green-600' : ''}
                                    ${status === 'absent' ? 'bg-red-100 text-red-600' : ''}
                                    ${status === 'late' ? 'bg-yellow-100 text-yellow-600' : ''}
                                `}>
                                    {student.name.charAt(0)}
                                </div>
                                <div>
                                    <h3 className="font-bold text-gray-800 text-lg">{student.name}</h3>
                                    <span className="text-xs text-gray-400">#{student.id.slice(-4)}</span>
                                </div>
                            </div>

                            {/* Toggles */}
                            <div className="flex bg-gray-100/50 p-1 rounded-xl">
                                <button
                                    onClick={() => handleStatusChange(student.id, 'present')}
                                    className={`relative flex items-center gap-2 px-4 py-2 rounded-[10px] text-sm font-bold transition-all
                                        ${status === 'present' ? 'bg-white text-green-600 shadow-sm ring-1 ring-black/5' : 'text-gray-500 hover:bg-white/50'}
                                    `}
                                >
                                    <Check size={16} />
                                    <span className="hidden md:inline">حاضر</span>
                                </button>
                                <button
                                    onClick={() => handleStatusChange(student.id, 'absent')}
                                    className={`relative flex items-center gap-2 px-4 py-2 rounded-[10px] text-sm font-bold transition-all
                                        ${status === 'absent' ? 'bg-white text-red-600 shadow-sm ring-1 ring-black/5' : 'text-gray-500 hover:bg-white/50'}
                                    `}
                                >
                                    <X size={16} />
                                    <span className="hidden md:inline">غائب</span>
                                </button>
                                <button
                                    onClick={() => handleStatusChange(student.id, 'late')}
                                    className={`relative flex items-center gap-2 px-4 py-2 rounded-[10px] text-sm font-bold transition-all
                                        ${status === 'late' ? 'bg-white text-yellow-600 shadow-sm ring-1 ring-black/5' : 'text-gray-500 hover:bg-white/50'}
                                    `}
                                >
                                    <Clock size={16} />
                                    <span className="hidden md:inline">تأخر</span>
                                </button>
                            </div>
                        </div>
                    );
                })}
            </div>

            {/* Submit Dock - Sticky Bottom */}
            <div className="fixed bottom-6 left-0 right-0 px-4 flex justify-center z-50">
                <button
                    onClick={handleSubmit}
                    className="bg-indigo-600 hover:bg-indigo-700 text-white shadow-2xl shadow-indigo-600/40 
                    font-bold text-lg px-8 py-4 rounded-[28px] flex items-center gap-3 transition-transform hover:scale-105 active:scale-95 w-full max-w-md justify-center border border-indigo-500"
                >
                    <Save size={24} />
                    <span>حفظ سجل الحضور اليوم</span>
                </button>
            </div>
        </div>
    );
}
