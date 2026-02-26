import React, { useState } from 'react';
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, useForm, Link } from '@inertiajs/react';
import Select from 'react-select';
import axios from 'axios';
import PrimaryButton from '@/Components/PrimaryButton';
import { FaSave, FaArrowLeft, FaChalkboardTeacher, FaUser, FaSpinner, FaCamera, FaExclamationCircle } from 'react-icons/fa';

export default function CounselingCreate({ classrooms }) {
    const { data, setData, post, processing, errors } = useForm({
        classroom_id: '', 
        student_id: '',
        violation_name: '', // Manual Input
        category: 'ringan',
        points: '', // Manual Input
        date: new Date().toISOString().split('T')[0],
        note: '',
        evidence_photo: null // File Upload
    });

    const [students, setStudents] = useState([]);
    const [isLoadingStudents, setIsLoadingStudents] = useState(false);

    const categoryOptions = [
        { value: 'ringan', label: 'Pelanggaran Ringan (Poin -)' },
        { value: 'sedang', label: 'Pelanggaran Sedang (Poin -)' },
        { value: 'berat', label: 'Pelanggaran Berat (Poin -)' },
        { value: 'prestasi', label: 'Prestasi Siswa (Poin +)' },
    ];

    const handleClassChange = async (option) => {
        const classId = option ? option.value : '';
        setData(prev => ({ ...prev, classroom_id: classId, student_id: '' })); 
        setStudents([]);
        if (classId) {
            setIsLoadingStudents(true);
            try {
                const response = await axios.get(route('api.students.by-class'), { params: { classroom_id: classId } });
                setStudents(response.data);
            } catch (error) { console.error(error); } finally { setIsLoadingStudents(false); }
        }
    };

    const submit = (e) => {
        e.preventDefault();
        post(route('counseling.store'));
    };

    const classOptions = classrooms.map(c => ({ value: c.id, label: c.name }));

    return (
        <AuthenticatedLayout header={<h2 className="font-semibold text-xl text-gray-800 leading-tight">Lapor Pelanggaran / Prestasi</h2>}>
            <Head title="Input Laporan" />

            {/* FULL WIDTH CONTAINER */}
            <div className="w-full px-4 sm:px-6 lg:px-8 py-8">
                <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
                    
                    <div className="p-6 border-b border-gray-200 bg-gray-50 flex justify-between items-center">
                        <h3 className="font-bold text-gray-800 flex items-center gap-2">
                            <FaExclamationCircle className="text-red-500"/> Form Laporan Baru
                        </h3>
                        <Link href={route('counseling.index')} className="text-gray-500 hover:text-gray-700 font-bold text-sm flex items-center gap-1">
                            <FaArrowLeft /> Kembali
                        </Link>
                    </div>

                    <form onSubmit={submit} className="p-6 grid grid-cols-1 lg:grid-cols-2 gap-8">
                        
                        {/* KOLOM KIRI: Identitas */}
                        <div className="space-y-6">
                            <div>
                                <label className="block font-bold text-xs text-gray-700 uppercase mb-2">Pilih Kelas</label>
                                <Select options={classOptions} onChange={handleClassChange} placeholder="Pilih Kelas..." className="text-sm" />
                            </div>
                            <div>
                                <label className="block font-bold text-xs text-gray-700 uppercase mb-2 flex items-center gap-1">
                                    Nama Siswa {isLoadingStudents && <FaSpinner className="animate-spin text-indigo-500"/>}
                                </label>
                                <Select
                                    options={students}
                                    value={students.find(s => s.value === data.student_id)}
                                    onChange={(opt) => setData('student_id', opt ? opt.value : '')}
                                    placeholder={data.classroom_id ? "Cari siswa..." : "Pilih kelas dulu"}
                                    isDisabled={!data.classroom_id}
                                    className="text-sm"
                                />
                                {errors.student_id && <p className="text-red-500 text-xs mt-1">{errors.student_id}</p>}
                            </div>
                            
                            <div>
                                <label className="block font-bold text-xs text-gray-700 uppercase mb-2">Tanggal Kejadian</label>
                                <input type="date" value={data.date} onChange={e => setData('date', e.target.value)}
                                    className="w-full border-gray-300 rounded-lg shadow-sm focus:ring-indigo-500 focus:border-indigo-500 text-sm" />
                            </div>

                             <div>
                                <label className="block font-bold text-xs text-gray-700 uppercase mb-2 flex items-center gap-1">
                                    <FaCamera /> Foto Bukti (Opsional)
                                </label>
                                <input type="file" onChange={e => setData('evidence_photo', e.target.files[0])}
                                    className="w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-xs file:font-semibold file:bg-indigo-50 file:text-indigo-700 hover:file:bg-indigo-100"/>
                                {errors.evidence_photo && <p className="text-red-500 text-xs mt-1">{errors.evidence_photo}</p>}
                            </div>
                        </div>

                        {/* KOLOM KANAN: Detail Pelanggaran */}
                        <div className="space-y-6">
                             <div>
                                <label className="block font-bold text-xs text-gray-700 uppercase mb-2">Kategori</label>
                                <div className="grid grid-cols-2 gap-3">
                                    {categoryOptions.map(cat => (
                                        <div key={cat.value} 
                                            onClick={() => setData('category', cat.value)}
                                            className={`cursor-pointer border rounded-lg p-3 text-center text-sm font-bold transition
                                                ${data.category === cat.value 
                                                    ? (cat.value === 'prestasi' ? 'bg-green-100 border-green-500 text-green-700' : 'bg-red-100 border-red-500 text-red-700') 
                                                    : 'bg-white border-gray-200 hover:bg-gray-50'
                                                }
                                            `}
                                        >
                                            {cat.label}
                                        </div>
                                    ))}
                                </div>
                            </div>

                            <div>
                                <label className="block font-bold text-xs text-gray-700 uppercase mb-2">Nama Pelanggaran / Prestasi</label>
                                <input type="text" value={data.violation_name} onChange={e => setData('violation_name', e.target.value)}
                                    placeholder={data.category === 'prestasi' ? "Contoh: Juara 1 Lomba..." : "Contoh: Merokok di kantin..."}
                                    className="w-full border-gray-300 rounded-lg shadow-sm focus:ring-indigo-500 focus:border-indigo-500 text-sm" />
                                {errors.violation_name && <p className="text-red-500 text-xs mt-1">{errors.violation_name}</p>}
                            </div>

                            <div>
                                <label className="block font-bold text-xs text-gray-700 uppercase mb-2">
                                    Bobot Poin {data.category !== 'prestasi' ? '(Akan otomatis menjadi minus)' : '(Poin plus)'}
                                </label>
                                <input type="number" value={data.points} onChange={e => setData('points', e.target.value)}
                                    placeholder="Contoh: 10, 50, 100" min="1"
                                    className="w-full border-gray-300 rounded-lg shadow-sm focus:ring-indigo-500 focus:border-indigo-500 text-sm" />
                                {errors.points && <p className="text-red-500 text-xs mt-1">{errors.points}</p>}
                            </div>

                            <div>
                                <label className="block font-bold text-xs text-gray-700 uppercase mb-2">Catatan Kronologi</label>
                                <textarea value={data.note} onChange={e => setData('note', e.target.value)} rows="3"
                                    className="w-full border-gray-300 rounded-lg shadow-sm focus:ring-indigo-500 focus:border-indigo-500 text-sm"></textarea>
                            </div>
                        </div>

                        {/* SUBMIT BUTTON */}
                        <div className="lg:col-span-2 border-t pt-6 flex justify-end">
                            <PrimaryButton disabled={processing} className="px-8 py-3 text-base shadow-lg shadow-indigo-200">
                                <FaSave className="mr-2"/> Kirim Laporan
                            </PrimaryButton>
                        </div>
                    </form>
                </div>
            </div>
        </AuthenticatedLayout>
    );
}