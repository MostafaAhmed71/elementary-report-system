import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { api } from '../services/api';
import Button from '../components/ui/Button';
import Card from '../components/ui/Card';
import Input from '../components/ui/Input';
import { Save, ArrowRight } from 'lucide-react';

export default function AssessmentPage() {
    const { classId, sectionId } = useParams();
    const navigate = useNavigate();
    const [students, setStudents] = useState([]);
    const [loading, setLoading] = useState(true);
    const [className, setClassName] = useState('');
    const [assessments, setAssessments] = useState({});

    useEffect(() => {
        async function loadData() {
            try {
                const [studentsData, classesData] = await Promise.all([
                    api.getStudentsBySection(classId, sectionId),
                    api.getClasses()
                ]);

                setStudents(studentsData);

                // Resolve class name
                const cls = classesData.find(c => c.id === classId);
                setClassName(cls ? cls.name : classId);

                // Initialize empty assessments
                const initial = {};
                studentsData.forEach(s => {
                    initial[s.id] = { technical: 'excellent', behavioral: 'excellent', note: '' };
                });
                setAssessments(initial);
            } catch (error) {
                console.error("Error loading assessment data:", error);
            } finally {
                setLoading(false);
            }
        }
        loadData();
    }, [classId, sectionId]);

    const handleChange = (studentId, field, value) => {
        setAssessments(prev => ({
            ...prev,
            [studentId]: { ...prev[studentId], [field]: value }
        }));
    };

    const handleSubmit = async () => {
        const stored = localStorage.getItem('currentUser');
        const teacher = stored ? JSON.parse(stored) : { id: 'unknown' };

        const today = new Date().toISOString().split('T')[0];

        const promises = Object.entries(assessments).map(([studentId, data]) => {
            const student = students.find(s => s.id === studentId);
            const studentName = student ? student.name : 'Unknown';

            const p1 = api.saveAssessment(
                today, studentId, 'technical',
                data.technical, data.note,
                teacher.id, studentName, className
            );

            const p2 = api.saveAssessment(
                today, studentId, 'behavioral',
                data.behavioral, '',
                teacher.id, studentName, className
            );

            return Promise.all([p1, p2]);
        });

        await Promise.all(promises);
        alert('تم حفظ التقييمات بنجاح');
        navigate('/teacher');
    };

    if (loading) return <div className="p-8 text-center">جاري التحميل...</div>;

    return (
        <div className="space-y-6">
            <div className="flex items-center gap-4">
                <Button variant="ghost" onClick={() => navigate('/teacher')}>
                    <ArrowRight />
                </Button>
                <div>
                    <h2 className="text-2xl font-bold">تقييم المستوى الفني والسلوكي</h2>
                    <p className="text-gray-500 text-sm">الصف: {className}</p>
                </div>
            </div>

            <div className="space-y-4">
                {students.map(student => (
                    <Card key={student.id} className="p-4">
                        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                            <div className="font-bold text-lg min-w-[200px]">{student.name}</div>

                            <div className="flex-1 grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">المستوى الفني (أكاديمي)</label>
                                    <select
                                        className="w-full p-2 border rounded-md"
                                        value={assessments[student.id]?.technical}
                                        onChange={(e) => handleChange(student.id, 'technical', e.target.value)}
                                    >
                                        <option value="excellent">ممتاز</option>
                                        <option value="very_good">جيد جداً</option>
                                        <option value="good">جيد</option>
                                        <option value="average">متوسط</option>
                                        <option value="poor">ضعيف</option>
                                        <option value="weak">ضعيف جداً</option>
                                    </select>
                                </div>

                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">المستوى السلوكي (الانضباط)</label>
                                    <select
                                        className="w-full p-2 border rounded-md"
                                        value={assessments[student.id]?.behavioral}
                                        onChange={(e) => handleChange(student.id, 'behavioral', e.target.value)}
                                    >
                                        <option value="excellent">ممتاز</option>
                                        <option value="very_good">جيد جداً</option>
                                        <option value="good">جيد</option>
                                        <option value="average">متوسط</option>
                                        <option value="poor">ضعيف</option>
                                        <option value="weak">ضعيف جداً</option>
                                    </select>
                                </div>
                            </div>
                        </div>

                        <div className="mt-4">
                            <Input
                                placeholder="ملاحظات إضافية..."
                                value={assessments[student.id]?.note}
                                onChange={(e) => handleChange(student.id, 'note', e.target.value)}
                            />
                        </div>
                    </Card>
                ))}
            </div>

            <div className="flex justify-end sticky bottom-4">
                <Button onClick={handleSubmit} size="lg" className="flex items-center gap-2 shadow-lg">
                    <Save size={20} />
                    <span>حفظ التقييمات</span>
                </Button>
            </div>
        </div>
    );
}
