import { useState } from 'react';
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, useForm, router } from '@inertiajs/react';
import Modal from '@/Components/Modal';
import InputLabel from '@/Components/InputLabel';
import TextInput from '@/Components/TextInput';
import InputError from '@/Components/InputError';
import SecondaryButton from '@/Components/SecondaryButton';
import PrimaryButton from '@/Components/PrimaryButton';
import { 
    FaPlus, FaTrash, FaCheckCircle, FaPowerOff, 
    FaCalendarCheck, FaInfoCircle, FaHistory 
} from 'react-icons/fa';
import Swal from 'sweetalert2';

export default function AcademicYearIndex({ years }) {
    const [showModal, setShowModal] = useState(false);
    
    const { data, setData, post, processing, errors, reset, clearErrors } = useForm({
        name: '', // ex: 2025/2026
        semester: 'ganjil',
    });

    const openModal = () => {
        setData({ name: '', semester: 'ganjil' });
        clearErrors();
        setShowModal(true);
    };

    const closeModal = () => {
        setShowModal(false);
        reset();
    };

    const submit = (e) => {
        e.preventDefault();
        post(route('academic-years.store'), {
            onSuccess: () => {
                closeModal();
                Swal.fire('Berhasil', 'Tahun Ajaran baru ditambahkan.', 'success');
            }
        });
    };

    const handleActivate = (year) => {
        Swal.fire({
            title: 'Aktifkan Tahun Ajaran?',
            text: `Sistem akan berpindah ke periode ${year.name} (${year.semester.toUpperCase()}). Data lama akan diarsipkan.`,
            icon: 'warning',
            showCancelButton: true,
            confirmButtonColor: '#3085d6',
            confirmButtonText: 'Ya, Aktifkan!',
            cancelButtonText: 'Batal'
        }).then((result) => {
            if (result.isConfirmed) {
                router.post(route('academic-years.activate', year.id));
            }
        });
    };

    const handleDelete = (id) => {
        Swal.fire({
            title: 'Hapus Data?',
            text: "Data tidak bisa dikembalikan.",
            icon: 'warning',
            showCancelButton: true,
            confirmButtonColor: '#d33',
            confirmButtonText: 'Ya, Hapus'
        }).then((result) => {
            if (result.isConfirmed) {
                router.delete(route('academic-years.destroy', id));
            }
        });
    };

    return (
        <AuthenticatedLayout
            header={<h2 className="font-semibold text-xl text-gray-800 leading-tight">Manajemen Tahun Ajaran</h2>}
        >
            <Head title="Tahun Ajaran" />

            <div className="space-y-6 mt-6">
                
                {/* 1. INFO BANNER (Full Width) */}
                <div className="bg-blue-50 border-l-4 border-blue-500 p-4 rounded-r-lg flex items-start gap-3 shadow-sm">
                    <FaInfoCircle className="text-blue-500 mt-1 text-lg flex-shrink-0" />
                    <div>
                        <h4 className="font-bold text-blue-800">Informasi Penting</h4>
                        <p className="text-sm text-blue-700 mt-1">
                            Hanya satu Tahun Ajaran yang boleh <strong>AKTIF</strong> dalam satu waktu. 
                            Mengaktifkan periode baru akan otomatis mengarsipkan periode sebelumnya (Data tidak hilang, hanya statusnya menjadi non-aktif).
                        </p>
                    </div>
                </div>

                {/* 2. CARD CONTENT (Tabel) */}
                <div className="bg-white overflow-hidden shadow-sm sm:rounded-lg border border-gray-100">
                    
                    {/* Header Card */}
                    <div className="px-6 py-4 border-b border-gray-100 flex flex-col md:flex-row justify-between items-center gap-4">
                        <h3 className="text-lg font-bold text-gray-800 flex items-center gap-2">
                            <FaHistory className="text-indigo-500" /> Daftar Periode Akademik
                        </h3>
                        <PrimaryButton onClick={openModal} className="gap-2 shadow-md">
                            <FaPlus /> Periode Baru
                        </PrimaryButton>
                    </div>

                    {/* Tabel Data */}
                    <div className="overflow-x-auto">
                        <table className="min-w-full divide-y divide-gray-200">
                            <thead className="bg-gray-50">
                                <tr>
                                    <th className="px-6 py-3 text-left text-xs font-bold text-gray-500 uppercase tracking-wider">Periode</th>
                                    <th className="px-6 py-3 text-left text-xs font-bold text-gray-500 uppercase tracking-wider">Semester</th>
                                    <th className="px-6 py-3 text-center text-xs font-bold text-gray-500 uppercase tracking-wider">Status</th>
                                    <th className="px-6 py-3 text-center text-xs font-bold text-gray-500 uppercase tracking-wider">Aksi</th>
                                </tr>
                            </thead>
                            <tbody className="bg-white divide-y divide-gray-200">
                                {years.map((year) => (
                                    <tr 
                                        key={year.id} 
                                        className={`transition-colors ${year.is_active ? 'bg-green-50/40' : 'hover:bg-gray-50'}`}
                                    >
                                        <td className="px-6 py-4 whitespace-nowrap">
                                            <div className="flex items-center gap-3">
                                                <div className={`p-2 rounded-full ${year.is_active ? 'bg-green-100 text-green-600' : 'bg-gray-100 text-gray-400'}`}>
                                                    <FaCalendarCheck />
                                                </div>
                                                <div className="text-sm font-bold text-gray-900">{year.name}</div>
                                            </div>
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap">
                                            <span className={`px-3 py-1 inline-flex text-xs font-bold rounded-full border ${
                                                year.semester === 'ganjil' 
                                                    ? 'bg-blue-50 text-blue-700 border-blue-200' 
                                                    : 'bg-purple-50 text-purple-700 border-purple-200'
                                            }`}>
                                                {year.semester.toUpperCase()}
                                            </span>
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap text-center">
                                            {year.is_active ? (
                                                <span className="px-3 py-1 inline-flex text-xs font-bold leading-5 rounded-full bg-green-100 text-green-800 border border-green-200 gap-1 items-center shadow-sm">
                                                    <FaCheckCircle /> SEDANG AKTIF
                                                </span>
                                            ) : (
                                                <span className="text-xs font-medium text-gray-400 bg-gray-100 px-3 py-1 rounded-full border border-gray-200">
                                                    Non-Aktif
                                                </span>
                                            )}
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap text-center text-sm font-medium">
                                            {!year.is_active ? (
                                                <div className="flex justify-center gap-3">
                                                    <button 
                                                        onClick={() => handleActivate(year)}
                                                        className="text-green-600 hover:text-green-900 bg-green-50 hover:bg-green-100 p-2 rounded-lg transition flex items-center gap-1 text-xs font-bold border border-green-200"
                                                        title="Aktifkan Periode Ini"
                                                    >
                                                        <FaPowerOff /> Aktifkan
                                                    </button>
                                                    <button 
                                                        onClick={() => handleDelete(year.id)}
                                                        className="text-red-500 hover:text-red-700 bg-red-50 hover:bg-red-100 p-2 rounded-lg transition border border-red-200"
                                                        title="Hapus Data"
                                                    >
                                                        <FaTrash />
                                                    </button>
                                                </div>
                                            ) : (
                                                <span className="text-green-600 text-xs italic font-semibold">
                                                    Current Session
                                                </span>
                                            )}
                                        </td>
                                    </tr>
                                ))}
                                {years.length === 0 && (
                                    <tr>
                                        <td colSpan="4" className="px-6 py-12 text-center text-gray-500 italic">
                                            <div className="flex flex-col items-center justify-center">
                                                <FaHistory className="text-4xl text-gray-200 mb-2"/>
                                                <p>Belum ada data Tahun Ajaran. Silakan buat baru.</p>
                                            </div>
                                        </td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>

            {/* Modal Tambah (Styling Form dirapikan) */}
            <Modal show={showModal} onClose={closeModal}>
                <div className="p-6">
                    <h2 className="text-lg font-bold text-gray-900 mb-4 border-b pb-2">Tambah Tahun Ajaran Baru</h2>
                    <form onSubmit={submit} className="space-y-4">
                        
                        <div>
                            <InputLabel value="Nama Periode (Contoh: 2025/2026)" />
                            <TextInput 
                                className="w-full mt-1 border-gray-300 focus:border-indigo-500 focus:ring-indigo-500 rounded-md shadow-sm" 
                                value={data.name} 
                                onChange={e => setData('name', e.target.value)} 
                                placeholder="2025/2026"
                                required 
                            />
                            <InputError message={errors.name} className="mt-1" />
                        </div>

                        <div>
                            <InputLabel value="Semester" />
                            <select 
                                className="w-full mt-1 border-gray-300 focus:border-indigo-500 focus:ring-indigo-500 rounded-md shadow-sm bg-white"
                                value={data.semester}
                                onChange={e => setData('semester', e.target.value)}
                            >
                                <option value="ganjil">Ganjil</option>
                                <option value="genap">Genap</option>
                            </select>
                            <InputError message={errors.semester} className="mt-1" />
                        </div>

                        <div className="flex justify-end gap-3 mt-6 pt-4 border-t border-gray-100">
                            <SecondaryButton onClick={closeModal}>Batal</SecondaryButton>
                            <PrimaryButton disabled={processing} className="gap-2">
                                <FaPlus /> Simpan Data
                            </PrimaryButton>
                        </div>
                    </form>
                </div>
            </Modal>
        </AuthenticatedLayout>
    );
}