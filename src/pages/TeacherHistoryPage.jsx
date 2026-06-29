import React, { useEffect, useState } from 'react';
import { api } from '../services/api';
import Card from '../components/ui/Card';
import Button from '../components/ui/Button';
import { Trash2, Edit2, Check, X, Filter } from 'lucide-react';

export default function TeacherHistoryPage() {
    const [assessments, setAssessments] = useState([]);
    const [loading, setLoading] = useState(true);
    const [editingId, setEditingId] = useState(null);
    // Edit state
    const [editForm, setEditForm] = useState({ rating: '', note: '' });

    useEffect(() => {
        loadHistory();
    }, []);

    const loadHistory = async () => {
        const stored = localStorage.getItem('currentUser');
        if (stored) {
            const user = JSON.parse(stored);
            const data = await api.getTeacherAssessments(user.id);
            // Sort by date desc
            data.sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));
            setAssessments(data);
        }
        setLoading(false);
    };

    const handleDelete = async (id) => {
        if (window.confirm('هل أنت متأكد من حذف هذا التقييم؟')) {
            await api.deleteAssessment(id);
            setAssessments(prev => prev.filter(a => a.id !== id));
        }
    };

    const startEdit = (record) => {
        setEditingId(record.id);
        setEditForm({ rating: record.rating, note: record.note || '' });
    };

    const cancelEdit = () => {
        setEditingId(null);
        setEditForm({ rating: '', note: '' });
    };

    const saveEdit = async (id) => {
        await api.updateAssessment(id, editForm);
        setAssessments(prev => prev.map(a => a.id === id ? { ...a, ...editForm } : a));
        setEditingId(null);
    };

    if (loading) return <div className="p-8 text-center">جاري تحميل السجل...</div>;

    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between">
                <h2 className="text-2xl font-bold text-gray-800">سجل التقييمات السابقة</h2>
                {/* Could add filters here later */}
            </div>

            {assessments.length === 0 ? (
                <div className="text-center p-12 bg-white rounded-3xl border border-dashed border-gray-300">
                    <p className="text-gray-400">لا يوجد تقييمات مسجلة بعد.</p>
                </div>
            ) : (
                <div className="grid gap-4">
                    {assessments.map((record) => (
                        <Card key={record.id} className="p-4 flex flex-col md:flex-row md:items-center justify-between gap-4 transition-all hover:bg-gray-50">

                            {/* Record Info */}
                            <div className="flex-1">
                                <div className="flex items-center gap-3 mb-1">
                                    <span className={`px-2 py-0.5 rounded text-xs font-bold ${record.type === 'technical' ? 'bg-emerald-100 text-emerald-700' : 'bg-orange-100 text-orange-700'
                                        }`}>
                                        {record.type === 'technical' ? 'فني' : 'سلوكي'}
                                    </span>
                                    <span className="text-sm text-gray-400 font-mono">{record.date}</span>
                                </div>
                                <h3 className="font-bold text-gray-800">{record.studentName || 'طالب غير معروف'}</h3>
                                <p className="text-xs text-gray-500">الفصل: {record.className || '-'}</p>
                            </div>

                            {/* Rating Display / Edit */}
                            <div className="flex-1 md:text-center">
                                {editingId === record.id ? (
                                    <select
                                        className="p-2 border rounded-lg w-full md:w-auto"
                                        value={editForm.rating}
                                        onChange={e => setEditForm({ ...editForm, rating: e.target.value })}
                                    >
                                        <option value="excellent">ممتاز</option>
                                        <option value="very_good">جيد جداً</option>
                                        <option value="good">جيد</option>
                                        <option value="average">متوسط</option>
                                        <option value="poor">ضعيف</option>
                                        <option value="weak">ضعيف جداً</option>
                                    </select>
                                ) : (
                                    <span className="font-bold text-lg text-indigo-700">
                                        {{
                                            'excellent': 'ممتاز',
                                            'very_good': 'جيد جداً',
                                            'good': 'جيد',
                                            'average': 'متوسط',
                                            'poor': 'ضعيف',
                                            'weak': 'ضعيف جداً',
                                        }[record.rating] || record.rating}
                                    </span>
                                )}
                            </div>

                            {/* Note Display / Edit */}
                            <div className="flex-1">
                                {editingId === record.id ? (
                                    <input
                                        type="text"
                                        className="w-full p-2 border rounded-lg text-sm"
                                        value={editForm.note}
                                        onChange={e => setEditForm({ ...editForm, note: e.target.value })}
                                        placeholder="ملاحظات..."
                                    />
                                ) : (
                                    record.note && (
                                        <div className="text-sm text-gray-500 bg-white p-2 rounded border border-gray-100">
                                            {record.note}
                                        </div>
                                    )
                                )}
                            </div>

                            {/* Actions */}
                            <div className="flex items-center gap-2">
                                {editingId === record.id ? (
                                    <>
                                        <Button size="sm" onClick={() => saveEdit(record.id)} className="bg-green-600 hover:bg-green-700">
                                            <Check size={16} />
                                        </Button>
                                        <Button size="sm" variant="ghost" onClick={cancelEdit}>
                                            <X size={16} />
                                        </Button>
                                    </>
                                ) : (
                                    <>
                                        <Button size="sm" variant="ghost" className="text-gray-400 hover:text-indigo-600" onClick={() => startEdit(record)}>
                                            <Edit2 size={16} />
                                        </Button>
                                        <Button size="sm" variant="ghost" className="text-gray-400 hover:text-red-600" onClick={() => handleDelete(record.id)}>
                                            <Trash2 size={16} />
                                        </Button>
                                    </>
                                )}
                            </div>
                        </Card>
                    ))}
                </div>
            )}
        </div>
    );
}
