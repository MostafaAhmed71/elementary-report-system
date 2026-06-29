import React, { useEffect, useState } from 'react';
import { api } from '../services/api';
import Button from '../components/ui/Button';
import { Edit, Trash2, Plus, X, Check, School } from 'lucide-react';

export default function AdminClassesPage() {
    const [classes, setClasses] = useState([]);
    const [loading, setLoading] = useState(true);
    const [editingClassId, setEditingClassId] = useState(null);
    const [newClassName, setNewClassName] = useState('');
    const [isAddingClass, setIsAddingClass] = useState(false);
    const [newClassInput, setNewClassInput] = useState('');

    useEffect(() => {
        loadData();
    }, []);

    const loadData = async () => {
        const data = await api.getClasses();
        setClasses(data || []);
        setLoading(false);
    };

    const saveChanges = async (updatedClasses) => {
        setClasses(updatedClasses); // Optimistic UI
        await api.saveClasses(updatedClasses);
    };

    // --- Class Operations ---
    const handleAddClass = async () => {
        if (!newClassInput.trim()) return;
        const newClass = {
            id: `c-${Date.now()}`,
            name: newClassInput,
            sections: []
        };
        const updated = [...classes, newClass];
        await saveChanges(updated);
        setNewClassInput('');
        setIsAddingClass(false);
    };

    const handleDeleteClass = async (classId) => {
        if (!window.confirm('هل أنت متأكد من حذف هذا الصف؟ سيتم حذف جميع الفصول والطلاب المرتبطين به.')) return;
        const updated = classes.filter(c => c.id !== classId);
        await saveChanges(updated);
    };

    const startEditingClass = (cls) => {
        setEditingClassId(cls.id);
        setNewClassName(cls.name);
    };

    const saveClassEdit = async () => {
        const updated = classes.map(c =>
            c.id === editingClassId ? { ...c, name: newClassName } : c
        );
        await saveChanges(updated);
        setEditingClassId(null);
    };

    // --- Section Operations ---
    const handleAddSection = async (classId) => {
        const sectionName = prompt('أدخل اسم الفصل (مثلاً: أ، ب، ج):');
        if (!sectionName) return;

        const updated = classes.map(c => {
            if (c.id === classId) {
                return {
                    ...c,
                    sections: [...c.sections, { id: `s-${Date.now()}`, name: sectionName }]
                };
            }
            return c;
        });
        await saveChanges(updated);
    };

    const handleDeleteSection = async (classId, sectionId) => {
        if (!window.confirm('حذف هذا الفصل؟')) return;
        const updated = classes.map(c => {
            if (c.id === classId) {
                return {
                    ...c,
                    sections: c.sections.filter(s => s.id !== sectionId)
                };
            }
            return c;
        });
        await saveChanges(updated);
    };

    if (loading) return <div className="p-8 text-center text-gray-500">جاري التحميل...</div>;

    return (
        <div className="space-y-8 animate-fade-in">
            <div className="flex items-center justify-between">
                <div>
                    <h2 className="text-3xl font-bold text-[#1d1d1f]">إدارة الصفوف والفصول</h2>
                    <p className="text-[#86868b] mt-1">قم بإعداد الهيكل الدراسي (الصفوف 1-6 والفصول أ-د)</p>
                </div>

                {!isAddingClass ? (
                    <Button onClick={() => setIsAddingClass(true)} className="flex items-center gap-2 bg-[#007AFF] hover:bg-[#0056b3] text-white shadow-lg shadow-blue-500/30 border-0">
                        <Plus size={18} />
                        <span>إضافة صف جديد</span>
                    </Button>
                ) : (
                    <div className="flex items-center gap-2 bg-white/50 p-2 rounded-xl border border-blue-200">
                        <input
                            autoFocus
                            value={newClassInput}
                            onChange={(e) => setNewClassInput(e.target.value)}
                            placeholder="اسم الصف (مثلاً: الصف الرابع)"
                            className="bg-transparent px-3 py-1 outline-none text-[#1d1d1f] placeholder:text-gray-400"
                        />
                        <button onClick={handleAddClass} className="p-2 bg-[#007AFF] text-white rounded-lg hover:bg-blue-700 transition"><Check size={16} /></button>
                        <button onClick={() => setIsAddingClass(false)} className="p-2 text-red-500 hover:bg-red-50 rounded-lg transition"><X size={16} /></button>
                    </div>
                )}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {classes.map(cls => (
                    <div key={cls.id} className="glass-panel p-6 rounded-[28px] relative group hover:-translate-y-1 transition-all duration-300">
                        {/* Header */}
                        <div className="flex items-center justify-between border-b border-gray-200/50 pb-4 mb-4">
                            {editingClassId === cls.id ? (
                                <div className="flex items-center gap-2 w-full">
                                    <input
                                        value={newClassName}
                                        onChange={(e) => setNewClassName(e.target.value)}
                                        className="flex-1 bg-white/80 px-3 py-1 rounded-lg border focus:ring-2 ring-blue-500 outline-none"
                                    />
                                    <button onClick={saveClassEdit} className="text-green-600 p-1 hover:bg-green-50 rounded"><Check size={18} /></button>
                                    <button onClick={() => setEditingClassId(null)} className="text-red-500 p-1 hover:bg-red-50 rounded"><X size={18} /></button>
                                </div>
                            ) : (
                                <>
                                    <div className="flex items-center gap-3">
                                        <div className="w-10 h-10 rounded-xl bg-blue-50 text-[#007AFF] flex items-center justify-center">
                                            <School size={20} />
                                        </div>
                                        <h3 className="text-xl font-bold text-[#1d1d1f]">{cls.name}</h3>
                                    </div>
                                    <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                                        <button onClick={() => startEditingClass(cls)} className="p-2 text-gray-400 hover:text-[#007AFF] hover:bg-blue-50 rounded-full transition-colors"><Edit size={16} /></button>
                                        <button onClick={() => handleDeleteClass(cls.id)} className="p-2 text-gray-400 hover:text-[#FF3B30] hover:bg-red-50 rounded-full transition-colors"><Trash2 size={16} /></button>
                                    </div>
                                </>
                            )}
                        </div>

                        {/* Sections List */}
                        <div className="space-y-3">
                            <h4 className="text-xs font-bold text-[#86868b] uppercase tracking-wider">الفصول الدراسية</h4>
                            <div className="flex flex-wrap gap-2">
                                {cls.sections.map(sec => (
                                    <div key={sec.id} className="group/sec relative bg-white/60 hover:bg-white border border-white px-3 py-1.5 rounded-[12px] text-sm text-[#1d1d1f] font-medium flex items-center gap-2 shadow-sm transition-all">
                                        <span>{sec.name}</span>
                                        <button
                                            onClick={() => handleDeleteSection(cls.id, sec.id)}
                                            className="w-0 overflow-hidden group-hover/sec:w-4 text-red-400 hover:text-red-600 transition-all duration-300"
                                        >
                                            <X size={14} />
                                        </button>
                                    </div>
                                ))}
                                <button
                                    onClick={() => handleAddSection(cls.id)}
                                    className="px-3 py-1.5 rounded-[12px] border border-dashed border-indigo-300 text-indigo-500 hover:bg-indigo-50 hover:border-indigo-400 text-sm font-medium transition-colors"
                                >
                                    + إضافة
                                </button>
                            </div>
                        </div>
                    </div>
                ))}
            </div>

            {classes.length === 0 && (
                <div className="text-center py-20 text-gray-400">
                    <p>لا توجد صفوف مضافة حالياً.</p>
                    <p className="text-sm">ابدأ بإضافة صف جديد من الزر أعلاه.</p>
                </div>
            )}
        </div>
    );
}
