import React, { useEffect, useState } from 'react';
import Card from '../components/ui/Card';
import { Users, ClipboardList, AlertCircle, CheckCircle } from 'lucide-react';
import { api } from '../services/api';

export default function AdminDashboard() {
    const [stats, setStats] = useState({
        students: 0,
        classes: 0,
        attendance: 0,
        absence: 0
    });
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        loadStats();
    }, []);

    const loadStats = async () => {
        try {
            // Get today's date in YYYY-MM-DD format
            const today = new Date().toISOString().split('T')[0];

            // Fetch real data
            const [students, classes, todayAttendance] = await Promise.all([
                api.getStudents(),
                api.getClasses(),
                api.getDailyAttendance(today)
            ]);

            const totalStudents = students?.length || 0;

            // Calculate Stats
            const presentCount = todayAttendance.filter(r => r.status === 'present' || r.status === 'late').length;
            const absentCount = todayAttendance.filter(r => r.status === 'absent').length;

            // If no attendance taken yet, show 0% or maybe wait? 
            // If we have total students, and some records, we can calc rate.
            // If no records, rate is 0%.

            // Note: This rate is based on "Recorded" attendance. 
            // If you want rate based on TOTAL students, use totalStudents as denominator?
            // Usually simpler: (Present / Total Students) * 100

            let attendanceRate = 0;
            if (totalStudents > 0) {
                // Determine denominator: Total students in DB or Total students who have attendance recorded?
                // Usually for a daily report "Presence Rate", it's Present / Total Active Students.
                attendanceRate = Math.round((presentCount / totalStudents) * 100);
            }

            setStats({
                students: totalStudents,
                classes: classes?.length || 0,
                attendance: Math.round(attendanceRate) + '%',
                absence: absentCount
            });
        } catch (error) {
            console.error("Failed to load dashboard stats", error);
        } finally {
            setLoading(false);
        }
    };

    const handleClearDatabase = async () => {
        if (window.confirm('تحذير خطير: هل أنت متأكد من رغبتك في حذف جميع البيانات من النظام؟ لا يمكن التراجع عن هذا الإجراء.')) {
            const secret = prompt('للتأكيد، اكتب "حذف" في المربع أدناه:');
            if (secret === 'حذف') {
                const res = await api.clearDatabase();
                if (res.success) {
                    alert('تم حذف جميع البيانات بنجاح.');
                    window.location.reload();
                } else {
                    alert('حدث خطأ أثناء الحذف.');
                }
            }
        }
    };

    return (
        <div className="space-y-6 animate-fade-in">
            <div className="flex justify-between items-center">
                <h2 className="text-2xl font-bold text-gray-800">لوحة التحكم</h2>
            </div>

            {/* Stats Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                <StatCard
                    title="إجمالي الطلاب"
                    value={loading ? "..." : stats.students}
                    icon={Users}
                    color="bg-indigo-500"
                />
                <StatCard
                    title="نسبة الحضور اليوم"
                    value={loading ? "..." : "%-"}
                    icon={CheckCircle}
                    color="bg-emerald-500"
                />
                <StatCard
                    title="حالات الغياب"
                    value={loading ? "..." : stats.absence}
                    icon={AlertCircle}
                    color="bg-red-500"
                />
                <StatCard
                    title="الفصول الدراسية"
                    value={loading ? "..." : stats.classes}
                    icon={ClipboardList}
                    color="bg-amber-500"
                />
            </div>

            <div className="grid lg:grid-cols-2 gap-6">
                <Card className="h-64 flex items-center justify-center bg-gray-50 border-dashed">
                    <span className="text-gray-400">مخطط بياني للحضور الأسبوعي (قريباً)</span>
                </Card>
                <Card className="h-64 flex items-center justify-center bg-gray-50 border-dashed">
                    <span className="text-gray-400">أحدث التنبيهات السلوكية (قريباً)</span>
                </Card>
            </div>

            {/* System Actions */}
            <div className="mt-8 pt-8 border-t">
                <h3 className="text-lg font-bold text-red-600 mb-4">منطقة الخطر</h3>
                <button
                    onClick={handleClearDatabase}
                    className="bg-white border border-red-200 text-red-600 hover:bg-red-50 font-bold py-3 px-6 rounded-xl shadow-sm transition-colors flex items-center gap-2"
                >
                    <AlertCircle size={20} />
                    حذف جميع البيانات (تصفير النظام)
                </button>
            </div>
        </div>
    );
}

function StatCard({ title, value, icon: Icon, color }) {
    return (
        <Card className="p-6 flex items-center justify-between">
            <div>
                <p className="text-gray-500 text-sm mb-1">{title}</p>
                <h3 className="text-2xl font-bold text-gray-800">{value}</h3>
            </div>
            <div className={`w-12 h-12 rounded-full ${color} text-white flex items-center justify-center shadow-lg`}>
                <Icon size={24} />
            </div>
        </Card>
    );
}
