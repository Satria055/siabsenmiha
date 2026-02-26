import React from 'react';
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, useForm, Link } from '@inertiajs/react';
import InputLabel from '@/Components/InputLabel';
import TextInput from '@/Components/TextInput';
import PrimaryButton from '@/Components/PrimaryButton';
import SecondaryButton from '@/Components/SecondaryButton';
import InputError from '@/Components/InputError';
import { FaRunning, FaCamera, FaCheckCircle, FaArrowLeft } from 'react-icons/fa';
import Swal from 'sweetalert2';

export default function JournalCreate({ extracurricular, students }) {
    // Setup Form Default
    const { data, setData, post, processing, errors } = useForm({
        date: new Date().toISOString().split('T')[0], // Hari ini
        start_time: '15:00', 
        end_time: '17:00',
        activity: '',
        location: 'Lapangan Sekolah',
        photo: null,
        students: students // Data siswa dari controller
    });

    // Ubah status kehadiran (H/S/I/A)
    const handleStatusChange = (index, newStatus) => {
        const updated = [...data.students];
        updated[index].status = newStatus;
        setData('students', updated);
    };

    const submit = (e) => {
        e.preventDefault();
        
        Swal.fire({
            title: 'Simpan Jurnal?',
            text: "Pastikan data kegiatan dan absensi sudah benar.",
            icon: 'question',
            showCancelButton: true,
            confirmButtonText: 'Ya, Simpan',
            confirmButtonColor: '#4f46e5'
        }).then((result) => {
            if (result.isConfirmed) {
                post(route('extracurriculars.journals.store', extracurricular.id), {
                    forceFormData: true,
                    onSuccess: () => Swal.fire('Berhasil', 'Jurnal tersimpan!', 'success')
                });
            }
        });
    };

    // Helper warna status
    const getStatusColor = (status) => {
        switch(status) {
            case 'H': return 'bg-green-100 text-green-800 border-green-200';
            case 'S': return 'bg-blue-100 text-blue-800 border-blue-200';
            case 'I': return 'bg-yellow-100 text-yellow-800 border-yellow-200';
            case 'A': return 'bg-red-100 text-red-800 border-red-200';
            default: return 'bg-gray-100';
        }
    };

    return (
        <AuthenticatedLayout header={<h2 className="font-semibold text-xl text-gray-800">Jurnal Ekskul</h2>}>
            <Head title={`Jurnal ${extracurricular.name}`} />

            <div className="py-6 max-w-7xl mx-auto sm:px-6 lg:px-8">
                <Link href={route('extracurriculars.index')} className="text-gray-500 hover:text-gray-700 flex items-center gap-2 mb-4">
                    <FaArrowLeft /> Kembali ke Daftar Ekskul
                </Link>

                <form onSubmit={submit} encType="multipart/form-data">
                    
                    {/* INFO KEGIATAN */}
                    <div className="bg-white p-6 shadow sm:rounded-lg mb-6">
                        <div className="flex items-center gap-3 mb-4 border-b pb-2">
                            <div className="bg-indigo-100 p-2 rounded-lg">
                                <FaRunning className="text-indigo-600 text-xl" />
                            </div>
                            <div>
                                <h3 className="text-lg font-bold text-gray-800">{extracurricular.name}</h3>
                                <p className="text-xs text-gray-500">Catat kegiatan dan absensi anggota</p>
                            </div>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <div>
                                <InputLabel value="Tanggal Kegiatan" />
                                <TextInput type="date" className="w-full mt-1" value={data.date} onChange={e => setData('date', e.target.value)} required />
                                <InputError message={errors.date} className="mt-1" />
                            </div>
                            <div className="flex gap-4">
                                <div className="w-1/2">
                                    <InputLabel value="Jam Mulai" />
                                    <TextInput type="time" className="w-full mt-1" value={data.start_time} onChange={e => setData('start_time', e.target.value)} required />
                                </div>
                                <div className="w-1/2">
                                    <InputLabel value="Jam Selesai" />
                                    <TextInput type="time" className="w-full mt-1" value={data.end_time} onChange={e => setData('end_time', e.target.value)} required />
                                </div>
                            </div>
                            <div className="md:col-span-2">
                                <InputLabel value="Materi / Aktivitas Latihan" />
                                <TextInput className="w-full mt-1" value={data.activity} onChange={e => setData('activity', e.target.value)} placeholder="Contoh: Latihan Fisik & Strategi Penyerangan" required />
                                <InputError message={errors.activity} className="mt-1" />
                            </div>
                            <div className="md:col-span-2">
                                <InputLabel value="Lokasi" />
                                <TextInput className="w-full mt-1" value={data.location} onChange={e => setData('location', e.target.value)} placeholder="Lapangan Utama / Aula" />
                            </div>
                            <div className="md:col-span-2">
                                <InputLabel value="Foto Dokumentasi (Opsional)" />
                                <div className="mt-1 flex items-center justify-center px-6 pt-5 pb-6 border-2 border-gray-300 border-dashed rounded-md bg-gray-50 hover:bg-gray-100 cursor-pointer">
                                    <div className="space-y-1 text-center">
                                        <FaCamera className="mx-auto h-12 w-12 text-gray-400" />
                                        <div className="text-sm text-gray-600">
                                            <label className="font-medium text-indigo-600 hover:text-indigo-500 focus-within:outline-none cursor-pointer">
                                                <span>Upload Foto</span>
                                                <input type="file" className="sr-only" onChange={e => setData('photo', e.target.files[0])} accept="image/*" />
                                            </label>
                                        </div>
                                        {data.photo && <p className="text-sm font-bold text-green-600 mt-2">Terpilih: {data.photo.name}</p>}
                                    </div>
                                </div>
                                <InputError message={errors.photo} className="mt-1" />
                            </div>
                        </div>
                    </div>

                    {/* DAFTAR ABSENSI ANGGOTA */}
                    <div className="bg-white p-6 shadow sm:rounded-lg">
                        <div className="flex items-center justify-between mb-4">
                            <h3 className="text-lg font-bold text-gray-800 flex items-center gap-2">
                                <FaCheckCircle className="text-green-600"/> Absensi Anggota
                            </h3>
                            <span className="text-xs font-bold bg-indigo-50 text-indigo-700 px-3 py-1 rounded-full">
                                Total: {data.students.length} Anggota
                            </span>
                        </div>

                        <div className="overflow-x-auto border rounded-lg">
                            <table className="min-w-full divide-y divide-gray-200">
                                <thead className="bg-gray-50">
                                    <tr>
                                        <th className="px-4 py-3 text-left text-xs font-bold text-gray-500 uppercase">Nama Siswa</th>
                                        <th className="px-4 py-3 text-left text-xs font-bold text-gray-500 uppercase">Kelas</th>
                                        <th className="px-4 py-3 text-center text-xs font-bold text-gray-500 uppercase">Status Kehadiran</th>
                                    </tr>
                                </thead>
                                <tbody className="bg-white divide-y divide-gray-200">
                                    {data.students.map((student, index) => (
                                        <tr key={student.student_id} className="hover:bg-gray-50">
                                            <td className="px-4 py-2 text-sm font-medium text-gray-900">{student.name}</td>
                                            <td className="px-4 py-2 text-xs text-gray-500">{student.classroom}</td>
                                            <td className="px-4 py-2 text-center">
                                                <div className="flex justify-center gap-1">
                                                    {['H', 'S', 'I', 'A'].map(opt => (
                                                        <label key={opt} className={`
                                                            cursor-pointer w-8 h-8 flex items-center justify-center rounded text-xs font-bold border transition-all select-none
                                                            ${student.status === opt ? getStatusColor(opt) + ' ring-2 ring-indigo-300' : 'bg-white text-gray-400 hover:bg-gray-100'}
                                                        `}>
                                                            <input type="radio" className="sr-only" checked={student.status === opt} onChange={() => handleStatusChange(index, opt)} />
                                                            {opt}
                                                        </label>
                                                    ))}
                                                </div>
                                            </td>
                                        </tr>
                                    ))}
                                    {data.students.length === 0 && (
                                        <tr><td colSpan="3" className="text-center p-4 text-gray-400">Belum ada anggota terdaftar di ekskul ini.</td></tr>
                                    )}
                                </tbody>
                            </table>
                        </div>
                    </div>

                    <div className="flex justify-end gap-3 mt-6">
                        <SecondaryButton onClick={() => window.history.back()}>Batal</SecondaryButton>
                        <PrimaryButton disabled={processing} className="px-6">Simpan Jurnal</PrimaryButton>
                    </div>
                </form>
            </div>
        </AuthenticatedLayout>
    );
}