import React from 'react';
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, useForm } from '@inertiajs/react';
import InputLabel from '@/Components/InputLabel';
import TextInput from '@/Components/TextInput';
import PrimaryButton from '@/Components/PrimaryButton';
import SecondaryButton from '@/Components/SecondaryButton';
import InputError from '@/Components/InputError';
import { 
    FaChalkboardTeacher, FaClock, FaCheckCircle, FaCamera, 
    FaBookOpen, FaUserGraduate, FaSave, FaArrowLeft, FaStickyNote,
    FaInfoCircle, FaCalendarDay
} from 'react-icons/fa';
import Swal from 'sweetalert2';

export default function JournalCreate({ classroom, students, subjects, timeSlots, prefilled }) {
    const { data, setData, post, processing, errors } = useForm({
        classroom_id: classroom.id,
        subject_id: prefilled?.subject_id || '', 
        time_slot_id: prefilled?.time_slot_id || '', 
        topic: '',
        notes: '',
        classroom_photo: null,
        students: students
    });

    const handleStatusChange = (index, newStatus) => {
        const updated = [...data.students];
        if (updated[index].is_locked) return; 
        updated[index].status = newStatus;
        setData('students', updated);
    };

    const submit = (e) => {
        e.preventDefault();
        
        if(!data.time_slot_id) {
            Swal.fire('Peringatan', 'Jam Pelajaran belum dipilih!', 'warning');
            return;
        }

        Swal.fire({
            title: 'Simpan Jurnal?',
            text: "Pastikan data absensi dan foto bukti sudah sesuai.",
            icon: 'question',
            showCancelButton: true,
            confirmButtonText: 'Ya, Simpan',
            confirmButtonColor: '#4f46e5',
            cancelButtonText: 'Batal'
        }).then((result) => {
            if (result.isConfirmed) {
                post(route('journals.store'), {
                    forceFormData: true, 
                    onSuccess: () => Swal.fire('Sukses', 'Jurnal berhasil disimpan!', 'success')
                });
            }
        });
    };

    // Style warna tombol absensi
    const getStatusColor = (status) => {
        switch(status) {
            case 'H': return 'bg-green-100 text-green-700 border-green-200 ring-green-200 peer-checked:bg-green-600 peer-checked:text-white peer-checked:border-green-600';
            case 'S': return 'bg-blue-100 text-blue-700 border-blue-200 ring-blue-200 peer-checked:bg-blue-600 peer-checked:text-white peer-checked:border-blue-600';
            case 'I': return 'bg-purple-100 text-purple-700 border-purple-200 ring-purple-200 peer-checked:bg-purple-600 peer-checked:text-white peer-checked:border-purple-600';
            case 'A': return 'bg-red-100 text-red-700 border-red-200 ring-red-200 peer-checked:bg-red-600 peer-checked:text-white peer-checked:border-red-600';
            default: return 'bg-gray-50 text-gray-400 border-gray-200';
        }
    };

    // --- KOMPONEN INPUT ABSENSI (REUSABLE) ---
    const AttendanceOptions = ({ student, index }) => (
        <div className="flex justify-center gap-2">
            {['H', 'S', 'I', 'A'].map(opt => (
                <label key={opt} className={`
                    cursor-pointer w-10 h-10 flex items-center justify-center rounded-lg text-sm font-bold border transition-all shadow-sm select-none
                    ${student.status === opt 
                        ? getStatusColor(opt) + ' ring-2 shadow-md scale-105' 
                        : 'bg-white text-gray-400 border-gray-200 hover:bg-gray-50 hover:border-gray-300'}
                    ${student.is_locked && student.status !== opt ? 'opacity-30 cursor-not-allowed bg-gray-100' : ''}
                `}>
                    <input 
                        type="radio" 
                        name={`status-${student.student_id}`} // Nama unik per siswa
                        className="sr-only peer"
                        checked={student.status === opt}
                        onChange={() => handleStatusChange(index, opt)}
                        disabled={student.is_locked}
                    />
                    {opt}
                </label>
            ))}
        </div>
    );

    return (
        <AuthenticatedLayout header={<h2 className="font-semibold text-xl text-gray-800">Input Jurnal Mengajar</h2>}>
            <Head title={`Input Jurnal ${classroom.name}`} />

            {/* [FIX] Container Wrapper disamakan persis dengan Index.jsx (Hapus max-w-7xl dan px-4) */}
            <div className="space-y-6 mt-6 pb-24">
                
                <form onSubmit={submit} encType="multipart/form-data" className="space-y-6">
                    
                    {/* BAGIAN 1: FORM DATA UTAMA */}
                    <div className="bg-white overflow-hidden shadow-sm sm:rounded-lg border border-gray-100">
                        {/* Header Section sama persis dengan Index.jsx */}
                        <div className="px-6 py-4 border-b border-gray-100 bg-gray-50 flex items-center justify-between">
                            <h3 className="font-bold text-gray-800 flex items-center gap-2">
                                <FaCalendarDay className="text-indigo-600"/>
                                <span>Detail Pembelajaran</span>
                            </h3>
                            <span className="text-xs font-bold bg-indigo-100 text-indigo-700 px-3 py-1 rounded-full border border-indigo-200">
                                Kelas: {classroom.name}
                            </span>
                        </div>

                        <div className="p-6 grid grid-cols-1 md:grid-cols-2 gap-6">
                            {/* KIRI: Mapel & Waktu */}
                            <div className="space-y-4">
                                <div>
                                    <InputLabel value="Mata Pelajaran" className="mb-1" />
                                    <div className="relative">
                                        <FaBookOpen className="absolute left-3 top-3 text-gray-400" />
                                        <select 
                                            className="w-full border-gray-300 rounded-md pl-10 shadow-sm focus:ring-indigo-500"
                                            value={data.subject_id}
                                            onChange={e => setData('subject_id', e.target.value)}
                                        >
                                            <option value="">-- Pilih Mapel --</option>
                                            {subjects.map(s => (
                                                <option key={s.id} value={s.id}>{s.name}</option>
                                            ))}
                                        </select>
                                    </div>
                                    <InputError message={errors.subject_id} className="mt-1" />
                                </div>

                                <div>
                                    <InputLabel value="Jam Pelajaran" className="mb-1" />
                                    <div className="relative">
                                        <FaClock className="absolute left-3 top-3 text-gray-400" />
                                        <select 
                                            className="w-full border-gray-300 rounded-md pl-10 shadow-sm focus:ring-indigo-500"
                                            value={data.time_slot_id}
                                            onChange={e => setData('time_slot_id', e.target.value)}
                                        >
                                            <option value="">-- Pilih Jam --</option>
                                            {timeSlots.map(slot => (
                                                <option key={slot.id} value={slot.id}>
                                                    {slot.name} ({slot.start_time.substring(0,5)} - {slot.end_time.substring(0,5)})
                                                </option>
                                            ))}
                                        </select>
                                    </div>
                                    <InputError message={errors.time_slot_id} className="mt-1" />
                                </div>
                            </div>

                            {/* KANAN: Topik & Foto */}
                            <div className="space-y-4">
                                <div>
                                    <InputLabel value="Topik / Materi" className="mb-1" />
                                    <div className="relative">
                                        <FaStickyNote className="absolute left-3 top-3 text-gray-400" />
                                        <TextInput 
                                            className="w-full pl-10" 
                                            value={data.topic} 
                                            onChange={e => setData('topic', e.target.value)} 
                                            placeholder="Contoh: Bab 2 - Persamaan Kuadrat"
                                        />
                                    </div>
                                    <InputError message={errors.topic} className="mt-1" />
                                </div>

                                <div>
                                    <InputLabel value="Foto Bukti Kelas (Wajib)" className="mb-1" />
                                    <div className="mt-1 flex justify-center px-6 pt-5 pb-6 border-2 border-gray-300 border-dashed rounded-md bg-gray-50 hover:bg-gray-100 transition cursor-pointer relative group">
                                        <div className="space-y-1 text-center">
                                            <FaCamera className="mx-auto h-8 w-8 text-gray-400 group-hover:text-indigo-500 transition" />
                                            <div className="text-sm text-gray-600">
                                                <label className="font-medium text-indigo-600 hover:text-indigo-500 focus-within:outline-none cursor-pointer">
                                                    <span>Upload Foto</span>
                                                    <input 
                                                        type="file" 
                                                        className="sr-only" 
                                                        onChange={e => setData('classroom_photo', e.target.files[0])}
                                                        accept="image/*"
                                                    />
                                                </label>
                                            </div>
                                            <p className="text-xs text-gray-500">Max 8MB</p>
                                            {data.classroom_photo && (
                                                <p className="text-xs font-bold text-green-600 mt-2 bg-green-50 py-1 px-2 rounded border border-green-200">
                                                    ✓ {data.classroom_photo.name}
                                                </p>
                                            )}
                                        </div>
                                    </div>
                                    <InputError message={errors.classroom_photo} className="mt-1" />
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* BAGIAN 2: ABSENSI SISWA */}
                    <div className="bg-white overflow-hidden shadow-sm sm:rounded-lg border border-gray-100">
                        <div className="px-6 py-4 border-b border-gray-100 bg-gray-50 flex items-center justify-between">
                            <h3 className="font-bold text-gray-800 flex items-center gap-2">
                                <FaCheckCircle className="text-green-600"/> 
                                <span>Absensi Siswa</span>
                            </h3>
                            <span className="text-xs font-bold bg-white text-gray-600 px-3 py-1 rounded-full border border-gray-200 shadow-sm">
                                <FaUserGraduate className="inline mr-1"/> {data.students.length} Siswa
                            </span>
                        </div>

                        {/* --- VIEW DESKTOP (TABLE) --- */}
                        <div className="hidden md:block overflow-x-auto">
                            <table className="min-w-full divide-y divide-gray-200 text-sm">
                                <thead className="bg-gray-50/50">
                                    <tr>
                                        <th className="px-6 py-3 text-left font-bold text-gray-500 uppercase tracking-wider w-1/3">Nama Siswa</th>
                                        <th className="px-6 py-3 text-left font-bold text-gray-500 uppercase tracking-wider w-1/3">Catatan Satpam</th>
                                        <th className="px-6 py-3 text-center font-bold text-gray-500 uppercase tracking-wider w-1/3">Status Kehadiran</th>
                                    </tr>
                                </thead>
                                <tbody className="bg-white divide-y divide-gray-200">
                                    {data.students.map((student, index) => (
                                        <tr key={student.student_id} className="hover:bg-gray-50 transition-colors">
                                            <td className="px-6 py-4 whitespace-nowrap">
                                                <div className="font-bold text-gray-800">{student.name}</div>
                                                <div className="text-xs text-gray-500">{student.nis || '-'}</div>
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap">
                                                {student.gate_note ? (
                                                    <span className={`px-2 py-1 rounded text-xs font-bold border flex items-center gap-1 w-fit ${student.gate_note.includes('Gate') ? 'bg-red-50 text-red-600 border-red-200' : 'bg-orange-50 text-orange-600 border-orange-200'}`}>
                                                        <FaInfoCircle size={10}/> {student.gate_note}
                                                    </span>
                                                ) : <span className="text-gray-300 text-xs italic">-</span>}
                                            </td>
                                            <td className="px-6 py-4 text-center">
                                                <AttendanceOptions student={student} index={index} />
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>

                        {/* --- VIEW MOBILE (CARDS) --- */}
                        <div className="md:hidden bg-gray-50 p-4 space-y-4">
                            {data.students.map((student, index) => (
                                <div key={student.student_id} className="bg-white p-4 rounded-xl shadow-sm border border-gray-200">
                                    <div className="flex justify-between items-start mb-3">
                                        <div>
                                            <div className="font-bold text-gray-800 text-sm">{student.name}</div>
                                            <div className="text-xs text-gray-500">{student.nis || '-'}</div>
                                        </div>
                                        {student.gate_note && (
                                            <span className={`px-2 py-1 rounded-[4px] text-[10px] font-bold border ${student.gate_note.includes('Gate') ? 'bg-red-50 text-red-600 border-red-200' : 'bg-orange-50 text-orange-600 border-orange-200'}`}>
                                                {student.gate_note}
                                            </span>
                                        )}
                                    </div>
                                    <div className="pt-3 border-t border-gray-100">
                                        <AttendanceOptions student={student} index={index} />
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>

                    {/* ACTIONS (STICKY BOTTOM ON MOBILE) */}
                    <div className="fixed bottom-0 left-0 right-0 bg-white p-4 border-t border-gray-200 md:static md:bg-transparent md:border-0 md:p-0 z-20 flex justify-between items-center gap-3 shadow-[0_-4px_6px_-1px_rgba(0,0,0,0.1)] md:shadow-none">
                        <SecondaryButton onClick={() => window.history.back()} className="gap-2 flex-1 md:flex-none justify-center h-12 md:h-10">
                            <FaArrowLeft /> Batal
                        </SecondaryButton>
                        <PrimaryButton disabled={processing} className="px-6 h-12 md:h-10 text-sm md:text-base gap-2 shadow-md flex-1 md:flex-none justify-center">
                            <FaSave /> Simpan Jurnal
                        </PrimaryButton>
                    </div>
                </form>
            </div>
        </AuthenticatedLayout>
    );
}