import { db } from './firebase';
import { collection, getDocs, doc, setDoc, deleteDoc, query, where, writeBatch } from 'firebase/firestore';

// Initial Data Defaults (Used only for seeding if empty, but for Firestore we usually check differently)
// We will keep the seeding logic simple: if no classes found, create default structure.

const createSections = () => [
    { id: `s-${Math.random()}`, name: 'أ' },
    { id: `s-${Math.random()}`, name: 'ب' },
    { id: `s-${Math.random()}`, name: 'ج' },
    { id: `s-${Math.random()}`, name: 'د' }
];

const DEFAULT_CLASSES = [
    { id: 'c1', name: 'الصف الأول', sections: createSections() },
    { id: 'c2', name: 'الصف الثاني', sections: createSections() },
    { id: 'c3', name: 'الصف الثالث', sections: createSections() },
    { id: 'c4', name: 'الصف الرابع', sections: createSections() },
    { id: 'c5', name: 'الصف الخامس', sections: createSections() },
    { id: 'c6', name: 'الصف السادس', sections: createSections() },
];

// Helper to seed data - REMOVED per user request
// const seedClassesIfEmpty = async () => { ... };

// API Service
export const api = {
    // --- Classes Management ---
    getClasses: async () => {
        try {
            // DIRECT FETCH - No auto-seeding
            const classesRef = collection(db, 'classes');
            const snapshot = await getDocs(classesRef);
            return snapshot.docs.map(d => d.data());
        } catch (error) {
            console.error("Error fetching classes:", error);
            return [];
        }
    },

    saveClasses: async (newClasses) => {
        // Warning: This full rewrite approach is inefficient for Firestore but keeping 
        // signature compatible with previous simple implementation for now.
        // For a real app, we should use specific add/update/delete methods.
        // However, to satisfy the "saveClasses(newClasses)" signature which replaces everything:
        // We will try to update individual docs. 
        // CAUTION: This expects the UI to handle state, and we just sync state.

        try {
            const batch = writeBatch(db);

            // Get existing to know what to delete? 
            // For simplicity in this transition: 
            // We'll just upsert all providing classes.
            // Deletion handling is tricky with this "saveAll" pattern without fetching all first.
            // So we will assume the User UI logic calls specific delete methods? 
            // Actually, in the UI code: "handleDeleteClass" calls "saveChanges(updated)".

            // So we DO need to sync fully.
            // 1. Fetch all existing IDs
            const snapshot = await getDocs(collection(db, 'classes'));
            const existingIds = new Set(snapshot.docs.map(d => d.id));
            const newIds = new Set(newClasses.map(c => c.id));

            // 2. Delete removed
            snapshot.docs.forEach((docSnap) => {
                if (!newIds.has(docSnap.id)) {
                    batch.delete(docSnap.ref);
                }
            });

            // 3. Upsert new/updated
            newClasses.forEach(c => {
                const docRef = doc(db, 'classes', c.id);
                batch.set(docRef, c);
            });

            await batch.commit();
            return { success: true };
        } catch (error) {
            console.error("Error saving classes:", error);
            return { success: false };
        }
    },

    // --- Students Management ---
    getStudents: async () => {
        try {
            const snapshot = await getDocs(collection(db, 'students'));
            return snapshot.docs.map(d => d.data());
        } catch (error) {
            console.error("Error fetching students:", error);
            return [];
        }
    },

    saveStudents: async (newStudents) => {
        try {
            const batch = writeBatch(db);
            const snapshot = await getDocs(collection(db, 'students'));
            const existingIds = new Set(snapshot.docs.map(d => d.id));
            const newIds = new Set(newStudents.map(s => s.id));

            let opCount = 0;
            let currentBatch = writeBatch(db);

            const commitBatch = async () => {
                await currentBatch.commit();
                currentBatch = writeBatch(db);
                opCount = 0;
            };

            // Deletes
            for (const docSnap of snapshot.docs) {
                if (!newIds.has(docSnap.id)) {
                    currentBatch.delete(docSnap.ref);
                    opCount++;
                    if (opCount >= 400) await commitBatch();
                }
            }

            // Upserts
            for (const s of newStudents) {
                const docRef = doc(db, 'students', s.id);
                currentBatch.set(docRef, s);
                opCount++;
                if (opCount >= 400) await commitBatch();
            }

            if (opCount > 0) await commitBatch();

            return { success: true };
        } catch (error) {
            console.error("Error saving students:", error);
            return { success: false };
        }
    },

    getStudentsByGuardianId: async (guardianId) => {
        // Since we are not strictly using guardianId user accounts yet, 
        // we might be searching by National ID which is passed as guardianId by the Guardian Login Page
        // Based on "StudentReportPage", it takes "guardianId" param.
        // In "GuardianLoginPage" (previous context check needed but unavailable), 
        // usually it passes the input ID.
        // Let's assume the user enters National ID to login.
        try {
            // Search by nationalId
            const q = query(
                collection(db, 'students'),
                where('nationalId', '==', guardianId)
            );
            const snapshot = await getDocs(q);
            return snapshot.docs.map(d => d.data());
        } catch (error) {
            console.error("Error fetching students by guardian:", error);
            return [];
        }
    },

    updateStudent: async (student) => {
        try {
            await setDoc(doc(db, 'students', student.id), student);
            return { success: true };
        } catch (error) {
            console.error("Error updating student:", error);
            return { success: false };
        }
    },

    deleteStudent: async (studentId) => {
        try {
            await deleteDoc(doc(db, 'students', studentId));
            return { success: true };
        } catch (error) {
            console.error("Error deleting student:", error);
            return { success: false };
        }
    },

    getStudentsBySection: async (classId, sectionId) => {
        try {
            const q = query(
                collection(db, 'students'),
                where('classId', '==', classId),
                where('sectionId', '==', sectionId)
            );
            const snapshot = await getDocs(q);
            return snapshot.docs.map(d => d.data());
        } catch (error) {
            console.error("Error fetching students by section:", error);
            return [];
        }
    },

    // --- Attendance ---
    saveAttendance: async (date, classId, sectionId, records) => {
        try {
            const batch = writeBatch(db);
            const dateStr = date; // ensure string format

            // We store attendance as individual documents or a daily doc?
            // "records" is array of { studentId, status }.
            // Let's store each record as a doc so we can query by student easily.
            // ID format: att-{date}-{studentId}

            records.forEach(r => {
                const docId = `att-${dateStr}-${r.studentId}`;
                const docRef = doc(db, 'attendance', docId);
                batch.set(docRef, {
                    ...r,
                    date: dateStr,
                    classId,
                    sectionId,
                    timestamp: new Date().toISOString()
                });
            });

            await batch.commit();
            return { success: true };
        } catch (error) {
            console.error("Error saving attendance:", error);
            return { success: false };
        }
    },

    getAttendanceReport: async (studentId) => {
        try {
            // Query all attendance docs for this student
            const q = query(
                collection(db, 'attendance'),
                where('studentId', '==', studentId)
            );
            const snapshot = await getDocs(q);
            return snapshot.docs.map(d => d.data());
        } catch (error) {
            console.error("Error fetching attendance:", error);
            return [];
        }
    },

    getDailyAttendance: async (dateStr) => {
        try {
            const q = query(
                collection(db, 'attendance'),
                where('date', '==', dateStr)
            );
            const snapshot = await getDocs(q);
            return snapshot.docs.map(d => d.data());
        } catch (error) {
            console.error("Error fetching daily attendance:", error);
            return [];
        }
    },

    // --- Assessments ---
    // --- Assessments ---
    saveAssessment: async (date, studentId, type, rating, note, teacherId, studentName, className) => {
        try {
            const id = `ass-${Date.now()}-${Math.floor(Math.random() * 1000)}`;
            await setDoc(doc(db, 'assessments', id), {
                id, date, studentId, type, rating, note,
                teacherId, studentName, className, // Metadata for reporting
                timestamp: new Date().toISOString()
            });
            return { success: true };
        } catch (error) {
            console.error("Error saving assessment:", error);
            return { success: false };
        }
    },

    getStudentAssessments: async (studentId) => {
        try {
            const q = query(
                collection(db, 'assessments'),
                where('studentId', '==', studentId)
            );
            const snapshot = await getDocs(q);
            return snapshot.docs.map(d => d.data());
        } catch (error) {
            console.error("Error fetching assessments:", error);
            return [];
        }
    },

    getTeacherAssessments: async (teacherId) => {
        try {
            const q = query(
                collection(db, 'assessments'),
                where('teacherId', '==', teacherId)
            );
            const snapshot = await getDocs(q);
            return snapshot.docs.map(d => d.data());
        } catch (error) {
            console.error("Error fetching teacher assessments:", error);
            return [];
        }
    },

    deleteAssessment: async (id) => {
        try {
            await deleteDoc(doc(db, 'assessments', id));
            return { success: true };
        } catch (error) {
            console.error("Error deleting assessment:", error);
            return { success: false };
        }
    },

    updateAssessment: async (id, data) => {
        try {
            await setDoc(doc(db, 'assessments', id), data, { merge: true });
            return { success: true };
        } catch (error) {
            console.error("Error updating assessment:", error);
            return { success: false };
        }
    },

    // --- Teachers ---
    saveTeacher: async (teacherProfile) => {
        try {
            // Use ID from profile or generate one
            const docId = teacherProfile.id || `t-${Date.now()}`;
            const docRef = doc(db, 'teachers', docId);
            await setDoc(docRef, { ...teacherProfile, id: docId });
            return { success: true };
        } catch (error) {
            console.error("Error saving teacher:", error);
            return { success: false };
        }
    },

    // --- System ---
    clearDatabase: async () => {
        try {
            const batch = writeBatch(db);
            const collections = ['students', 'classes', 'attendance', 'assessments'];

            for (const colName of collections) {
                const snapshot = await getDocs(collection(db, colName));
                snapshot.forEach(doc => batch.delete(doc.ref));
            }

            await batch.commit();
            return { success: true };
        } catch (error) {
            console.error("Error clearing database:", error);
            return { success: false, error };
        }
    }
};
