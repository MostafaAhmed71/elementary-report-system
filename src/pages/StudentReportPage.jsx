import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { api } from '../services/api';
import Card from '../components/ui/Card';
import Button from '../components/ui/Button';
import { ArrowLeft, User, Calendar, Activity, ClipboardList, UserCheck } from 'lucide-react';

export default function StudentReportPage() {
    const { guardianId } = useParams();
    const [students, setStudents] = useState([]);
    const [classes, setClasses] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        async function loadData() {
            const [studentsData, classesData] = await Promise.all([
                api.getStudentsByGuardianId(guardianId),
                api.getClasses() // Fetch classes map
            ]);
            setStudents(studentsData);
            setClasses(classesData);
            setLoading(false);
        }
        loadData();
    }, [guardianId]);

    if (loading) return <div className="p-8 text-center animate-pulse">جاري التحميل...</div>;

    if (students.length === 0) {
        return (
            <div className="text-center p-8">
                <h2 className="text-xl font-bold text-red-500 mb-4">لم يتم العثور على بيانات</h2>
                <p className="text-gray-600 mb-6">رقم الهوية الذي أدخلته غير مرتبط بأي طلاب في النظام.</p>
                <Link to="/guardian">
                    <Button variant="outline">محاولة مرة أخرى</Button>
                </Link>
            </div>
        );
    }

    return (
        <div className="space-y-8 animate-fade-in">
            <div className="flex items-center justify-between">
                <h2 className="text-2xl font-bold text-indigo-700">تقارير الطلاب</h2>
                <Link to="/guardian">
                    <Button variant="outline" size="sm" className="gap-2">
                        <span>بحث جديد</span>
                        <ArrowLeft size={16} />
                    </Button>
                </Link>
            </div>

            {students.map(student => (
                <StudentCard key={student.id} student={student} classes={classes} />
            ))}
        </div>
    );
}

function StudentCard({ student, classes }) {
    const [attendance, setAttendance] = useState([]);
    const [assessments, setAssessments] = useState([]);
    const [expanded, setExpanded] = useState(false);

    useEffect(() => {
        // Load student details
        api.getAttendanceReport(student.id).then(setAttendance);
        api.getStudentAssessments(student.id).then(setAssessments);
    }, [student.id]);

    // Helpers to resolve names
    const getClassName = (id) => classes.find(c => c.id === id)?.name || 'غير معروف';
    const getSectionName = (cId, sId) => {
        const c = classes.find(x => x.id === cId);
        return c?.sections.find(x => x.id === sId)?.name || '-';
    };

    // Calculations
    const presentCount = attendance.filter(r => r.status === 'present').length;
    const absentCount = attendance.filter(r => r.status === 'absent').length;
    const lateCount = attendance.filter(r => r.status === 'late').length;

    return (
        <Card className="hover:shadow-lg transition-shadow border-t-4 border-indigo-500">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div className="flex items-center gap-4">
                    <div className="w-16 h-16 bg-indigo-100 rounded-full flex items-center justify-center text-indigo-600">
                        <User size={32} />
                    </div>
                    <div>
                        <h3 className="text-xl font-bold">{student.name}</h3>
                        <p className="text-sm text-gray-500">
                            الصف: <span className="font-bold text-indigo-600">{getClassName(student.classId)}</span> -
                            الفصل: <span className="font-bold text-indigo-600">{getSectionName(student.classId, student.sectionId)}</span>
                        </p>
                    </div>
                </div>

                <div className="flex gap-4 text-center">
                    <div className="bg-green-50 p-2 rounded-lg min-w-[80px]">
                        <div className="text-2xl font-bold text-green-600">{presentCount}</div>
                        <div className="text-xs text-green-800">حضور</div>
                    </div>
                    <div className="bg-red-50 p-2 rounded-lg min-w-[80px]">
                        <div className="text-2xl font-bold text-red-600">{absentCount}</div>
                        <div className="text-xs text-red-800">غياب</div>
                    </div>
                    <div className="bg-yellow-50 p-2 rounded-lg min-w-[80px]">
                        <div className="text-2xl font-bold text-yellow-600">{lateCount}</div>
                        <div className="text-xs text-yellow-800">تأخر</div>
                    </div>
                </div>
            </div>

            <div className="mt-6 border-t pt-4">
                <Button variant="ghost" onClick={() => setExpanded(!expanded)} className="w-full">
                    {expanded ? 'إخفاء التفاصيل' : 'عرض التفاصيل الكاملة'}
                </Button>

                {expanded && (
                    <div className="mt-4 grid md:grid-cols-2 gap-6 animate-fadeIn">
                        <div>
                            <h4 className="font-bold flex items-center gap-2 mb-3 text-indigo-700">
                                <Calendar size={18} />
                                <span>سجل الغياب الأخير</span>
                            </h4>
                            {attendance.length > 0 ? (
                                <ul className="space-y-2 text-sm">
                                    {attendance.slice(-5).reverse().map((r, i) => (
                                        <li key={i} className="flex justify-between border-b pb-1">
                                            <span>{r.date}</span>
                                            <span className={r.status === 'absent' ? 'text-red-500 font-bold' : 'text-gray-600'}>
                                                {r.status === 'absent' ? 'غائب' : r.status === 'late' ? 'متأخر' : 'حاضر'}
                                            </span>
                                        </li>
                                    ))}
                                </ul>
                            ) : <p className="text-sm text-gray-400">لا يوجد سجلات غياب.</p>}
                        </div>

                        <div className="md:col-span-2 grid md:grid-cols-2 gap-6">
                            {/* Behavioral Section */}
                            <div>
                                <h4 className="font-bold flex items-center gap-2 mb-3 text-orange-600 border-b-2 border-orange-100 pb-2">
                                    <UserCheck size={18} />
                                    <span>التقييم السلوكي</span>
                                </h4>
                                {assessments.filter(a => a.type === 'behavioral').length > 0 ? (
                                    <ul className="space-y-3">
                                        {assessments.filter(a => a.type === 'behavioral').slice(-5).reverse().map((r, i) => (
                                            <AssessmentItem key={i} assessment={r} color="orange" />
                                        ))}
                                    </ul>
                                ) : <p className="text-sm text-gray-400">لا يوجد تقييمات سلوكية.</p>}
                            </div>

                            {/* Technical Section */}
                            <div>
                                <h4 className="font-bold flex items-center gap-2 mb-3 text-emerald-600 border-b-2 border-emerald-100 pb-2">
                                    <Activity size={18} />
                                    <span>المستوى الدراسي</span>
                                </h4>
                                {assessments.filter(a => a.type === 'technical').length > 0 ? (
                                    <ul className="space-y-3">
                                        {assessments.filter(a => a.type === 'technical').slice(-5).reverse().map((r, i) => (
                                            <AssessmentItem key={i} assessment={r} color="emerald" />
                                        ))}
                                    </ul>
                                ) : <p className="text-sm text-gray-400">لا يوجد تقييمات دراسية.</p>}
                            </div>
                        </div>
                    </div>
                )}
            </div>
        </Card>
    );
}

const RATING_TRANSLATIONS = {
    'excellent': 'ممتاز',
    'very_good': 'جيد جداً',
    'good': 'جيد',
    'average': 'متوسط',
    'poor': 'ضعيف',
    'weak': 'ضعيف',

    // Fallback for capitalized
    'Excellent': 'ممتاز',
    'Very Good': 'جيد جداً',
    'Good': 'جيد',
    'Average': 'متوسط',
    'Poor': 'ضعيف',
    'Weak': 'ضعيف'
};

function AssessmentItem({ assessment, color }) {
    // Translate rating
    const ratingAr = RATING_TRANSLATIONS[assessment.rating] || assessment.rating;

    // Choose color styles based on prop
    const bgClass = color === 'orange' ? 'bg-orange-50' : 'bg-emerald-50';
    const textClass = color === 'orange' ? 'text-orange-700' : 'text-emerald-700';
    const borderClass = color === 'orange' ? 'border-orange-200' : 'border-emerald-200';

    return (
        <li className={`p-4 rounded-xl border ${borderClass} ${bgClass} relative overflow-hidden transition-all hover:shadow-md`}>
            <div className="flex justify-between items-center mb-2 z-10 relative">
                <span className={`font-bold text-lg ${textClass}`}>{ratingAr}</span>
                <span className="text-gray-400 text-xs font-mono">{assessment.date}</span>
            </div>

            {assessment.note && (
                <div className="mt-2 text-sm text-gray-600 bg-white/60 p-2 rounded-lg border border-black/5 italic flex gap-2 items-start">
                    <ClipboardList size={14} className="mt-1 shrink-0 opacity-50" />
                    <span>{assessment.note}</span>
                </div>
            )}
        </li>
    );
}
