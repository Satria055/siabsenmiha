import React, { useState } from 'react';
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, router, usePage } from '@inertiajs/react';
import { 
    FaPrint, FaSearch, FaFilter, FaClock, FaChalkboardTeacher, 
    FaCalendarAlt, FaSpinner, FaFilePdf, FaBuilding, FaUserTie
} from 'react-icons/fa';
import PrimaryButton from '@/Components/PrimaryButton';
import Pagination from '@/Components/Pagination'; // Import Pagination Baru

export default function TeachingJournalReport({ journals, summary, teachers, schools, filters, canFilterSchool, canFilterTeacher }) {
    const { auth } = usePage().props;
    
    // State Filters
    const [values, setValues] = useState({
        start_date: filters.start_date || '',
        end_date: filters.end_date || '',
        teacher_id: filters.teacher_id || '',
        school_id: filters.school_id || ''
    });

    const [isLoadingTeachers, setIsLoadingTeachers] = useState(false);

    // Helper: Format Tanggal Indonesia
    const formatDateIndo = (dateStr) => {
        if (!dateStr) return '-';
        return new Date(dateStr).toLocaleDateString('id-ID', { 
            weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' 
        });
    };

    // --- HANDLE CHANGE INTERAKTIF ---
    const handleChange = (e) => {
        const { name, value } = e.target;
        const newValues = { ...values, [name]: value };

        // Logic Reload Guru saat Ganti Sekolah
        if (name === 'school_id') {
            newValues.teacher_id = ''; 
            setIsLoadingTeachers(true);
            router.get(route('reports.teaching-journal'), newValues, {
                preserveState: true, preserveScroll: true, only: ['teachers'], replace: true,
                onFinish: () => setIsLoadingTeachers(false)
            });
        }
        setValues(newValues);
    };

    // Handle Filter Tombol
    const handleFilter = (e) => {
        e.preventDefault();
        router.get(route('reports.teaching-journal'), values, { preserveState: true, replace: true });
    };

    // Handle Print
    const handlePrint = () => {
        const url = route('reports.teaching-journal', { ...values, export: 'pdf' });
        window.open(url, '_blank');
    };

    // Get Active School Name for Header
    const activeSchoolName = schools.find(s => String(s.id) === String(values.school_id))?.name || 'Semua Sekolah';

    // Data Jurnal sekarang ada di journals.data (karena Pagination)
    const journalList = journals.data || [];

    return (
        <AuthenticatedLayout header={<h2 className="font-semibold text-xl text-gray-800 leading-tight">Laporan Kinerja Mengajar</h2>}>
            <Head title="Laporan Jurnal Mengajar" />

            <div className="bg-white overflow-hidden shadow-sm sm:rounded-lg mt-6">
                
                {/* 1. HEADER UTAMA (INFO & EXPORT) */}
                <div className="p-6 border-b border-gray-200 flex flex-col md:flex-row justify-between items-center gap-4">
                    <div>
                        <h3 className="text-lg font-bold text-gray-900 flex items-center gap-2">
                            {canFilterSchool ? activeSchoolName : 'Data Jurnal Mengajar'}
                        </h3>
                        <p className="text-sm text-gray-500 flex items-center gap-2 mt-1">
                            <FaCalendarAlt /> Periode: 
                            <span className="font-semibold text-gray-700">
                                {formatDateIndo(values.start_date)} - {formatDateIndo(values.end_date)}
                            </span>
                        </p>
                    </div>
                    
                    <button 
                        onClick={handlePrint} 
                        className="flex items-center gap-2 px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded-md text-xs font-bold uppercase tracking-wider transition shadow-sm"
                    >
                        <FaFilePdf size={14} /> Cetak PDF
                    </button>
                </div>

                {/* 2. FILTER BAR */}
                <form onSubmit={handleFilter} className="p-6 border-b border-gray-200 bg-gray-50 grid grid-cols-1 md:grid-cols-12 gap-4 items-end">
                    
                    {/* Filter Sekolah */}
                    {canFilterSchool && (
                        <div className="md:col-span-3">
                            <label className="text-xs font-bold text-gray-700 uppercase block mb-1">Unit Sekolah</label>
                            <div className="relative">
                                <FaBuilding className="absolute left-3 top-3 text-gray-400" />
                                <select 
                                    name="school_id"
                                    className="pl-9 w-full border-gray-300 rounded-md text-sm shadow-sm focus:ring-indigo-500" 
                                    value={values.school_id} 
                                    onChange={handleChange}
                                >
                                    <option value="">-- Pilih Sekolah --</option>
                                    {schools.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
                                </select>
                            </div>
                        </div>
                    )}

                    {/* Filter Guru */}
                    {canFilterTeacher && (
                        <div className="md:col-span-3">
                            <label className="text-xs font-bold text-gray-700 uppercase block mb-1 flex justify-between">
                                Nama Guru
                                {isLoadingTeachers && <FaSpinner className="animate-spin text-indigo-500"/>}
                            </label>
                            <div className="relative">
                                <FaUserTie className="absolute left-3 top-3 text-gray-400" />
                                <select 
                                    name="teacher_id"
                                    className={`pl-9 w-full border-gray-300 rounded-md text-sm shadow-sm focus:ring-indigo-500 ${isLoadingTeachers ? 'bg-gray-100' : ''}`}
                                    value={values.teacher_id} 
                                    onChange={handleChange}
                                    disabled={isLoadingTeachers || (canFilterSchool && !values.school_id)}
                                >
                                    <option value="">Semua Guru</option>
                                    {teachers.map(t => <option key={t.id} value={t.id}>{t.name}</option>)}
                                </select>
                            </div>
                        </div>
                    )}

                    {/* Filter Tanggal */}
                    <div className="md:col-span-2">
                        <label className="text-xs font-bold text-gray-700 uppercase block mb-1">Dari Tanggal</label>
                        <input 
                            type="date" name="start_date" 
                            value={values.start_date} onChange={handleChange}
                            className="w-full border-gray-300 rounded-md text-sm shadow-sm" 
                        />
                    </div>
                    <div className="md:col-span-2">
                        <label className="text-xs font-bold text-gray-700 uppercase block mb-1">Sampai Tanggal</label>
                        <input 
                            type="date" name="end_date" 
                            value={values.end_date} onChange={handleChange}
                            className="w-full border-gray-300 rounded-md text-sm shadow-sm" 
                        />
                    </div>
                    
                    {/* Tombol Tampilkan */}
                    <div className="md:col-span-2">
                        <PrimaryButton type="submit" className="w-full justify-center h-[38px] gap-2">
                            <FaFilter /> Tampilkan
                        </PrimaryButton>
                    </div>
                </form>

                {/* 3. KONTEN UTAMA */}
                <div className="p-6">
                    
                    {/* SUMMARY CARDS */}
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
                        <div className="bg-blue-50 p-4 rounded-lg border border-blue-200 text-center flex flex-col items-center justify-center">
                            <span className="block text-3xl font-bold text-blue-800">{summary.total_meet}</span>
                            <span className="text-[10px] uppercase font-bold text-blue-600 tracking-wider mt-1 flex items-center gap-1">
                                <FaChalkboardTeacher /> Total Pertemuan
                            </span>
                        </div>
                        <div className="bg-green-50 p-4 rounded-lg border border-green-200 text-center flex flex-col items-center justify-center">
                            <span className="block text-3xl font-bold text-green-800">{summary.total_minutes}</span>
                            <span className="text-[10px] uppercase font-bold text-green-600 tracking-wider mt-1 flex items-center gap-1">
                                <FaClock /> Menit Mengajar
                            </span>
                        </div>
                        <div className="bg-purple-50 p-4 rounded-lg border border-purple-200 text-center flex flex-col items-center justify-center">
                            <span className="block text-3xl font-bold text-purple-800">{summary.total_jp}</span>
                            <span className="text-[10px] uppercase font-bold text-purple-600 tracking-wider mt-1 flex items-center gap-1">
                                <FaClock /> Estimasi JP (40m)
                            </span>
                        </div>
                    </div>

                    {/* TABEL DATA */}
                    <div className="overflow-x-auto border rounded-lg">
                        <table className="min-w-full divide-y divide-gray-200 text-sm">
                            <thead className="bg-gray-50">
                                <tr>
                                    <th className="px-6 py-3 text-left text-xs font-bold text-gray-500 uppercase tracking-wider">Tanggal & Waktu</th>
                                    <th className="px-6 py-3 text-left text-xs font-bold text-gray-500 uppercase tracking-wider">Guru Pengajar</th>
                                    <th className="px-6 py-3 text-left text-xs font-bold text-gray-500 uppercase tracking-wider">Kelas & Mapel</th>
                                    <th className="px-6 py-3 text-left text-xs font-bold text-gray-500 uppercase tracking-wider">Materi / Aktivitas</th>
                                </tr>
                            </thead>
                            <tbody className="bg-white divide-y divide-gray-200">
                                {journalList.map((journal) => (
                                    <tr key={journal.id} className="hover:bg-gray-50 transition-colors">
                                        <td className="px-6 py-4 whitespace-nowrap">
                                            <div className="text-sm font-bold text-gray-900">
                                                {formatDateIndo(journal.date)}
                                            </div>
                                            <div className="text-xs font-bold text-indigo-600 bg-indigo-50 px-2 py-0.5 rounded inline-block mt-1 border border-indigo-100">
                                                {journal.start_time.substring(0,5)} - {journal.end_time.substring(0,5)}
                                            </div>
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap">
                                            <div className="font-bold text-gray-800">{journal.user?.name}</div>
                                            <div className="text-xs text-gray-500">NIPY: {journal.user?.nipy || '-'}</div>
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap">
                                            <div className="font-bold text-gray-800">{journal.subject?.name}</div>
                                            <div className="text-xs text-gray-500 flex items-center gap-1">
                                                <FaChalkboardTeacher /> {journal.classroom?.name}
                                            </div>
                                        </td>
                                        <td className="px-6 py-4 text-gray-600 truncate max-w-xs" title={journal.activity}>
                                            {journal.activity}
                                        </td>
                                    </tr>
                                ))}
                                {journalList.length === 0 && (
                                    <tr>
                                        <td colSpan="4" className="px-6 py-10 text-center text-gray-500 italic bg-gray-50/50">
                                            Tidak ada data jurnal mengajar pada periode ini.
                                        </td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>

                    {/* PAGINATION LINK */}
                    <div className="mt-4">
                        <Pagination links={journals.links} />
                    </div>
                </div>

            </div>
        </AuthenticatedLayout>
    );
}