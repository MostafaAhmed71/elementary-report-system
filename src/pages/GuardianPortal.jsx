import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Card from '../components/ui/Card';
import Input from '../components/ui/Input';
import Button from '../components/ui/Button';
import { Search } from 'lucide-react';

export default function GuardianPortal() {
    const [guardianId, setGuardianId] = useState('');
    const navigate = useNavigate();

    const handleSearch = (e) => {
        e.preventDefault();
        if (guardianId.trim()) {
            navigate(`/guardian/report/${guardianId}`);
        }
    };

    return (
        <div className="flex justify-center items-center min-h-[60vh]">
            <Card className="w-full max-w-md p-8 shadow-xl">
                <div className="text-center mb-8">
                    <h1 className="text-2xl font-bold text-gray-800 mb-2">متابعة الطالب</h1>
                    <p className="text-gray-500">أدخل رقم الهوية للاستعلام عن حالة الطالب</p>
                </div>

                <form onSubmit={handleSearch} className="space-y-4">
                    <Input
                        label="رقم الهوية"
                        placeholder="أدخل رقم الهوية هنا..."
                        value={guardianId}
                        onChange={(e) => setGuardianId(e.target.value)}
                        required
                        className="text-center text-lg"
                    />

                    <Button variant="primary" size="lg" className="w-full flex items-center justify-center gap-2">
                        <Search size={20} />
                        <span>عرض التقرير</span>
                    </Button>
                </form>
            </Card>
        </div>
    );
}
