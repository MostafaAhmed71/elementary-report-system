import React, { useState, useEffect } from 'react';
import { api } from '../services/api';
import * as XLSX from 'xlsx';
import { Upload, FileSpreadsheet, Search, Filter, Trash2, UserPlus } from 'lucide-react';
import Button from '../components/ui/Button';

export default function AdminStudentsPage() {
    const [students, setStudents] = useState([]);
    const [classes, setClasses] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');

    useEffect(() => {
        loadData();
    }, []);

    const loadData = async () => {
        const [studentsData, classesData] = await Promise.all([
            api.getStudents(),
            api.getClasses()
        ]);
        setStudents(studentsData || []);
        setClasses(classesData || []);
        setLoading(false);
    };

    const handleFileUpload = (e) => {
        const file = e.target.files[0];
        if (!file) return;

        const reader = new FileReader();
        reader.onload = (evt) => {
            const bstr = evt.target.result;
            const wb = XLSX.read(bstr, { type: 'binary' });
            const wsname = wb.SheetNames[0];
            const ws = wb.Sheets[wsname];
            const data = XLSX.utils.sheet_to_json(ws);
            processImportData(data);
        };
        reader.readAsBinaryString(file);
    };

    const processImportData = async (data) => {
        // Mappings
        const sectionMap = {
            1: 'أ', '1': 'أ',
            2: 'ب', '2': 'ب',
            3: 'ج', '3': 'ج',
            4: 'د', '4': 'د'
        };

        const classMapKeywords = {
            'اول': 'الصف الأول', 'أول': 'الصف الأول', 'اولى': 'الصف الأول',
            'ثاني': 'الصف الثاني', 'ثانيه': 'الصف الثاني',
            'ثالث': 'الصف الثالث',
            'رابع': 'الصف الرابع',
            'خامس': 'الصف الخامس',
            'سادس': 'الصف السادس'
        };

        // Normalize Alef for robust comparison
        const normalize = (str) => String(str).replace(/[أإآ]/g, 'ا').trim();

        let newStudents = [];
        let updatedClasses = [...classes];
        let skippedCount = 0;

        data.forEach(row => {
            // Flexible Column Names
            const name = row['الاسم'] || row['اسم الطالب'] || row['name'];
            const rawClass = row['الصف'] || row['class'];
            const rawSection = row['الفصل'] || row['section'];
            const nationalId = row['رقم الهوية'] || row['الهوية'] || row['nationalId'] || row['id'];

            if (!name || !rawClass || !rawSection) {
                skippedCount++;
                return;
            }

            // 1. Resolve Class Name
            let targetClassName = String(rawClass).trim();
            const normalizedRawClass = normalize(targetClassName);

            // Check keywords with normalization
            for (const [key, val] of Object.entries(classMapKeywords)) {
                if (normalizedRawClass.includes(normalize(key))) {
                    targetClassName = val;
                    break;
                }
            }

            // Find Class Object
            let classObj = updatedClasses.find(c => c.name.trim() === targetClassName);

            // If not found, ignore row
            if (!classObj) {
                console.warn(`Class not found: ${rawClass} (mapped to ${targetClassName})`);
                skippedCount++;
                return;
            }

            // 2. Resolve Section Name
            // Map 1 -> 'أ', etc.
            let targetSectionName = sectionMap[rawSection] || String(rawSection).trim();

            // Find Section Object
            let sectionObj = classObj.sections.find(s => s.name.trim() === targetSectionName);

            // Auto-create section if it helps? 
            // The user says "Sections are A, B, C, D", let's assuming they exist or we fail gracefully.
            // If the section doesn't exist in the class (e.g. they only added 'أ' but student is 'ب'), 
            // we should probably skip or alert. For now, skip to be safe.
            if (!sectionObj) {
                console.warn(`Section not found: ${rawSection} (mapped to ${targetSectionName}) in class ${targetClassName}`);
                skippedCount++;
                return;
            }

            newStudents.push({
                id: `st-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
                name: String(name).trim(),
                classId: classObj.id,
                sectionId: sectionObj.id,
                nationalId: nationalId ? String(nationalId).trim() : '',
                guardianId: 'default-guardian'
            });
        });

        if (newStudents.length > 0) {
            const combinedStudents = [...students, ...newStudents];
            await api.saveStudents(combinedStudents);
            setStudents(combinedStudents);

            let message = `تم استيراد ${newStudents.length} طالب بنجاح!`;
            if (skippedCount > 0) message += `\n(تم تجاهل ${skippedCount} صفوف لعدم تطابق بيانات الصف أو الفصل)`;
            alert(message);
        } else {
            alert('لم يتم استيراد أي بيانات. تأكد من صحة أسماء الصفوف (أول، ثاني...) وأرقام الفصول (1، 2...).');
        }
    };

    const handleDeleteStudent = async (studentId) => {
        if (!window.confirm("حذف الطالب؟")) return;

        // Optimistic UI update
        const updated = students.filter(s => s.id !== studentId);
        setStudents(updated);

        // API Call
        await api.deleteStudent(studentId);
    };

    // Edit Logic
    const [editingStudent, setEditingStudent] = useState(null);

    const handleUpdateStudent = async (updatedStudent) => {
        // Optimistic UI update
        const updatedList = students.map(s => s.id === updatedStudent.id ? updatedStudent : s);
        setStudents(updatedList);
        setEditingStudent(null);

        // API Call
        await api.updateStudent(updatedStudent);
    };

    // Helper to get names
    const getClassName = (id) => classes.find(c => c.id === id)?.name || 'غير معروف';
    const getSectionName = (cId, sId) => {
        const c = classes.find(x => x.id === cId);
        return c?.sections.find(x => x.id === sId)?.name || '-';
    };

    const filteredStudents = students.filter(s => s.name.includes(searchTerm) || s.nationalId?.includes(searchTerm));

    return (
        <div className="space-y-8 animate-fade-in relative">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                    <h2 className="text-3xl font-bold text-[#1d1d1f]">قائمة الطلاب</h2>
                    <p className="text-[#86868b] mt-1">{students.length} طالب مسجل</p>
                </div>

                <div className="flex gap-3">
                    <label className="flex items-center gap-2 bg-green-600 hover:bg-green-700 text-white px-5 py-2.5 rounded-[18px] cursor-pointer shadow-lg shadow-green-600/20 transition-all transform hover:-translate-y-0.5">
                        <FileSpreadsheet size={20} />
                        <span className="font-bold text-sm">استيراد Excel</span>
                        <input type="file" accept=".xlsx, .xls" className="hidden" onChange={handleFileUpload} />
                    </label>
                </div>
            </div>

            {/* Filters */}
            <div className="glass-panel p-4 rounded-[24px] flex items-center gap-4">
                <div className="relative flex-1">
                    <Search className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400" size={20} />
                    <input
                        type="text"
                        placeholder="بحث بالاسم أو رقم الهوية..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="w-full bg-white/50 border border-gray-200 rounded-[16px] py-3 pr-12 pl-4 outline-none focus:ring-2 ring-blue-500/50 transition-all"
                    />
                </div>
            </div>

            {/* Students List */}
            <div className="glass-panel overflow-x-auto rounded-[28px]">
                <table className="w-full">
                    <thead className="bg-gray-50/50 border-b border-gray-200/50">
                        <tr>
                            <th className="px-6 py-4 text-right text-xs font-bold text-gray-500 uppercase tracking-wider">الاسم</th>
                            <th className="px-6 py-4 text-right text-xs font-bold text-gray-500 uppercase tracking-wider">رقم الهوية</th>
                            <th className="px-6 py-4 text-right text-xs font-bold text-gray-500 uppercase tracking-wider">الصف</th>
                            <th className="px-6 py-4 text-right text-xs font-bold text-gray-500 uppercase tracking-wider">الفصل</th>
                            <th className="px-6 py-4 text-center text-xs font-bold text-gray-500 uppercase tracking-wider">إجراءات</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-200/50">
                        {filteredStudents.length > 0 ? (
                            filteredStudents.map(student => (
                                <tr key={student.id} className="hover:bg-blue-50/30 transition-colors">
                                    <td className="px-6 py-4 whitespace-nowrap">
                                        <div className="flex items-center">
                                            <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-blue-100 to-blue-50 text-blue-600 flex items-center justify-center font-bold text-xs ml-3">
                                                {student.name.charAt(0)}
                                            </div>
                                            <div className="text-sm font-bold text-[#1d1d1f]">{student.name}</div>
                                        </div>
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 font-mono">
                                        {student.nationalId || '-'}
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-700">
                                        <span className="bg-indigo-50 text-indigo-700 px-3 py-1 rounded-full text-xs font-bold">
                                            {getClassName(student.classId)}
                                        </span>
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-700">
                                        <span className="bg-orange-50 text-orange-700 px-3 py-1 rounded-full text-xs font-bold">
                                            {getSectionName(student.classId, student.sectionId)}
                                        </span>
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap text-center">
                                        <div className="flex justify-center gap-2">
                                            <button
                                                onClick={() => setEditingStudent(student)}
                                                className="text-blue-500 hover:text-blue-700 p-2 hover:bg-blue-50 rounded-full transition"
                                                title="تعديل"
                                            >
                                                <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M17 3a2.828 2.828 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5L17 3z"></path></svg>
                                            </button>
                                            <button
                                                onClick={() => handleDeleteStudent(student.id)}
                                                className="text-red-400 hover:text-red-600 p-2 hover:bg-red-50 rounded-full transition"
                                                title="حذف"
                                            >
                                                <Trash2 size={18} />
                                            </button>
                                        </div>
                                    </td>
                                </tr>
                            ))
                        ) : (
                            <tr>
                                <td colSpan="5" className="px-6 py-12 text-center text-gray-400">
                                    لا توجد بيانات مطابقة للبحث
                                </td>
                            </tr>
                        )}
                    </tbody>
                </table>
            </div>

            {/* Edit Modal */}
            {editingStudent && (
                <div className="fixed inset-0 bg-black/30 backdrop-blur-sm z-50 flex items-center justify-center p-4">
                    <div className="bg-white rounded-[24px] shadow-2xl w-full max-w-lg p-6 animate-scale-in">
                        <h3 className="text-xl font-bold mb-4">تعديل بيانات الطالب</h3>

                        <div className="space-y-4">
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">الاسم</label>
                                <input
                                    type="text"
                                    value={editingStudent.name}
                                    onChange={(e) => setEditingStudent({ ...editingStudent, name: e.target.value })}
                                    className="w-full border rounded-lg p-2"
                                />
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">الصف</label>
                                <select
                                    value={editingStudent.classId}
                                    onChange={(e) => setEditingStudent({ ...editingStudent, classId: e.target.value, sectionId: '' })}
                                    className="w-full border rounded-lg p-2"
                                >
                                    <option value="">اختر الصف</option>
                                    {classes.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                                </select>
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">الفصل</label>
                                <select
                                    value={editingStudent.sectionId}
                                    onChange={(e) => setEditingStudent({ ...editingStudent, sectionId: e.target.value })}
                                    className="w-full border rounded-lg p-2"
                                >
                                    <option value="">اختر الفصل</option>
                                    {classes.find(c => c.id === editingStudent.classId)?.sections.map(s => (
                                        <option key={s.id} value={s.id}>{s.name}</option>
                                    ))}
                                </select>
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">رقم الهوية</label>
                                <input
                                    type="text"
                                    value={editingStudent.nationalId}
                                    onChange={(e) => setEditingStudent({ ...editingStudent, nationalId: e.target.value })}
                                    className="w-full border rounded-lg p-2"
                                />
                            </div>
                        </div>

                        <div className="flex justify-end gap-3 mt-6">
                            <button onClick={() => setEditingStudent(null)} className="px-4 py-2 text-gray-500 hover:bg-gray-100 rounded-lg">إلغاء</button>
                            <button
                                onClick={() => handleUpdateStudent(editingStudent)}
                                className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
                            >
                                حفظ التغييرات
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
