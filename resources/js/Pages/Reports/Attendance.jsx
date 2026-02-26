import { useState } from 'react';
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, router } from '@inertiajs/react';
import { 
    FaFilter, FaUserClock, FaEye, FaTimes, 
    FaFileExcel, FaFilePdf, FaBuilding, FaCalendarAlt 
} from 'react-icons/fa';
import PrimaryButton from '@/Components/PrimaryButton';
import SecondaryButton from '@/Components/SecondaryButton';
import Modal from '@/Components/Modal';
import Pagination from '@/Components/Pagination';

export default function AttendanceReport({ reportData, grandTotal, schools, filters, canFilterSchool }) {
    
    // State Filter
    const [month, setMonth] = useState(filters.month);
    const [year, setYear] = useState(filters.year);
    const [schoolId, setSchoolId] = useState(filters.school_id || '');

    // State Modal
    const [showDetailModal, setShowDetailModal] = useState(false);
    const [selectedEmployee, setSelectedEmployee] = useState(null);

    // --- HANDLERS ---
    const handleFilter = (e) => {
        e.preventDefault();
        router.get(route('reports.attendance'), { month, year, school_id: schoolId }, { preserveState: true, replace: true });
    };

    const getMonthName = (m) => {
        const date = new Date();
        date.setMonth(m - 1);
        return date.toLocaleString('id-ID', { month: 'long' });
    };

    const handleExport = (type) => {
        const url = route(type === 'excel' ? 'reports.export.excel' : 'reports.export.pdf', {
            month, year, school_id: schoolId
        });
        window.open(url, '_blank');
    };

    const openDetail = (emp) => {
        setSelectedEmployee(emp);
        setShowDetailModal(true);
    };

    // --- LOGIKA KALENDER (DESAIN LAMA) ---
    const getStatusStyle = (code) => {
        switch (code) {
            case 'H': return 'bg-green-100 text-green-700 border-green-300';
            case 'T': return 'bg-yellow-100 text-yellow-700 border-yellow-300';
            case 'S': return 'bg-blue-100 text-blue-700 border-blue-300';
            case 'I': 
            case 'C': return 'bg-purple-100 text-purple-700 border-purple-300';
            case 'A': return 'bg-red-100 text-red-700 border-red-300';
            case 'L': return 'bg-gray-200 text-gray-500 border-gray-300';
            default: return 'bg-gray-50 text-gray-400 border-gray-200';
        }
    };

    // Menghitung hari pertama bulan ini jatuh di hari apa untuk spacer grid
    const firstDayIndex = new Date(year, month - 1, 1).getDay(); 
    const emptySlots = Array.from({ length: firstDayIndex }); 

    const employees = reportData.data || [];

    return (
        <AuthenticatedLayout
            header={<h2 className="font-semibold text-xl text-gray-800 leading-tight print:hidden">Laporan Rekapitulasi Absensi</h2>}
        >
            <Head title="Laporan Absensi" />

            <div className="bg-white overflow-hidden shadow-sm sm:rounded-lg mt-6">
                
                {/* HEADER & FILTER */}
                <div className="p-6 border-b border-gray-200 flex flex-col md:flex-row justify-between items-center gap-4">
                    <div>
                        <h3 className="text-lg font-bold text-gray-900">
                            {canFilterSchool 
                                ? (schools.find(s => String(s.id) === String(schoolId))?.name || 'Semua Sekolah') 
                                : 'Data Absensi Pegawai'}
                        </h3>
                        <p className="text-sm text-gray-500 flex items-center gap-2 mt-1">
                            <FaCalendarAlt /> Periode: <span className="font-semibold">{getMonthName(month)} {year}</span>
                        </p>
                    </div>
                    
                    <div className="flex gap-2">
                        <button onClick={() => handleExport('excel')} className="flex items-center gap-2 px-4 py-2 bg-green-600 hover:bg-green-700 text-white rounded-md text-xs font-bold uppercase transition shadow-sm">
                            <FaFileExcel size={14} /> Cetak Excel
                        </button>
                        <button onClick={() => handleExport('pdf')} className="flex items-center gap-2 px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded-md text-xs font-bold uppercase transition shadow-sm">
                            <FaFilePdf size={14} /> Cetak PDF
                        </button>
                    </div>
                </div>

                <form onSubmit={handleFilter} className="p-6 border-b border-gray-200 flex flex-col md:flex-row items-end gap-4 bg-gray-50">
                    {canFilterSchool && (
                        <div className="w-full md:w-64">
                            <label className="block text-xs font-bold text-gray-700 mb-1 uppercase">Unit Sekolah</label>
                            <div className="relative">
                                <FaBuilding className="absolute left-3 top-3 text-gray-400" />
                                <select className="pl-9 w-full border-gray-300 rounded-md text-sm shadow-sm" value={schoolId} onChange={e => setSchoolId(e.target.value)}>
                                    {schools.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
                                </select>
                            </div>
                        </div>
                    )}
                    <div className="w-full md:w-48">
                        <label className="block text-xs font-bold text-gray-700 mb-1 uppercase">Bulan</label>
                        <select className="w-full border-gray-300 rounded-md text-sm shadow-sm" value={month} onChange={e => setMonth(e.target.value)}>
                            {Array.from({length: 12}, (_, i) => i + 1).map(m => <option key={m} value={m}>{getMonthName(m)}</option>)}
                        </select>
                    </div>
                    <div className="w-full md:w-32">
                        <label className="block text-xs font-bold text-gray-700 mb-1 uppercase">Tahun</label>
                        <select className="w-full border-gray-300 rounded-md text-sm shadow-sm" value={year} onChange={e => setYear(e.target.value)}>
                            {[2025, 2026, 2027].map(y => <option key={y} value={y}>{y}</option>)}
                        </select>
                    </div>
                    <div className="w-full md:w-auto">
                        <PrimaryButton type="submit" className="h-[38px] w-full md:w-auto justify-center gap-2">
                            <FaFilter /> Tampilkan
                        </PrimaryButton>
                    </div>
                </form>

                <div className="p-6">
                    {/* STATISTIK CARDS */}
                    <div className="grid grid-cols-2 md:grid-cols-5 gap-4 mb-8">
                        <div className="bg-green-50 p-4 rounded-lg border border-green-200 text-center">
                            <div className="text-2xl font-bold text-green-800">{grandTotal?.hadir || 0}</div>
                            <div className="text-xs font-bold text-green-600 uppercase tracking-wider mt-1">Hadir</div>
                        </div>
                        <div className="bg-yellow-50 p-4 rounded-lg border border-yellow-200 text-center">
                            <div className="text-2xl font-bold text-yellow-800">{grandTotal?.terlambat || 0}</div>
                            <div className="text-xs font-bold text-yellow-600 uppercase tracking-wider mt-1">Terlambat</div>
                        </div>
                        <div className="bg-blue-50 p-4 rounded-lg border border-blue-200 text-center">
                            <div className="text-2xl font-bold text-blue-800">{grandTotal?.sakit || 0}</div>
                            <div className="text-xs font-bold text-blue-600 uppercase tracking-wider mt-1">Sakit</div>
                        </div>
                         <div className="bg-purple-50 p-4 rounded-lg border border-purple-200 text-center">
                            <div className="text-2xl font-bold text-purple-800">{(grandTotal?.izin || 0) + (grandTotal?.cuti || 0)}</div>
                            <div className="text-xs font-bold text-purple-600 uppercase tracking-wider mt-1">Izin / Cuti</div>
                        </div>
                        <div className="bg-red-50 p-4 rounded-lg border border-red-200 text-center">
                            <div className="text-2xl font-bold text-red-800">{grandTotal?.alpha || 0}</div>
                            <div className="text-xs font-bold text-red-600 uppercase tracking-wider mt-1">Alpha</div>
                        </div>
                    </div>

                    {/* TABEL DATA */}
                    <div className="overflow-x-auto border rounded-lg">
                        <table className="min-w-full divide-y divide-gray-200 text-sm">
                            <thead className="bg-gray-50">
                                <tr>
                                    <th className="px-6 py-3 text-left font-medium text-gray-500 uppercase tracking-wider">Nama Pegawai</th>
                                    <th className="px-3 py-3 text-center font-bold text-green-700 bg-green-50 border-l border-r border-green-100">H</th>
                                    <th className="px-3 py-3 text-center font-bold text-blue-700 bg-blue-50 border-r border-blue-100">S</th>
                                    <th className="px-3 py-3 text-center font-bold text-purple-700 bg-purple-50 border-r border-purple-100">I</th>
                                    <th className="px-3 py-3 text-center font-bold text-purple-700 bg-purple-50 border-r border-purple-100">C</th>
                                    <th className="px-3 py-3 text-center font-bold text-red-700 bg-red-50 border-r border-red-100">A</th>
                                    <th className="px-3 py-3 text-center font-bold text-yellow-700 bg-yellow-50 border-r border-yellow-100">Telat</th>
                                    <th className="px-6 py-3 text-center font-medium text-gray-500 uppercase tracking-wider">Detail</th>
                                </tr>
                            </thead>
                            <tbody className="bg-white divide-y divide-gray-200">
                                {employees.map((emp) => (
                                    <tr key={emp.user_id} className="hover:bg-gray-50">
                                        <td className="px-6 py-4 whitespace-nowrap">
                                            <div className="font-bold text-gray-900">{emp.name}</div>
                                            <div className="text-xs text-gray-500">{emp.nipy || '-'}</div>
                                        </td>
                                        <td className="px-3 py-4 text-center font-bold text-green-700 bg-green-50/30 border-l border-r border-gray-100">{emp.stats.hadir}</td>
                                        <td className="px-3 py-4 text-center font-medium text-blue-700 border-r border-gray-100">{emp.stats.sakit}</td>
                                        <td className="px-3 py-4 text-center font-medium text-purple-700 border-r border-gray-100">{emp.stats.izin}</td>
                                        <td className="px-3 py-4 text-center font-medium text-purple-700 border-r border-gray-100">{emp.stats.cuti}</td>
                                        <td className="px-3 py-4 text-center font-bold text-red-600 bg-red-50/30 border-r border-gray-100">{emp.stats.alpha}</td>
                                        <td className="px-3 py-4 text-center font-medium text-yellow-700 border-r border-gray-100">
                                            {emp.stats.terlambat_kali > 0 ? (
                                                <span className="text-xs bg-yellow-100 px-2 py-1 rounded-full">{emp.stats.terlambat_kali}x</span>
                                            ) : '-'}
                                        </td>
                                        <td className="px-6 py-4 text-center">
                                            <button onClick={() => openDetail(emp)} className="text-indigo-600 hover:text-indigo-900 bg-indigo-50 p-2 rounded-full transition">
                                                <FaEye size={16} />
                                            </button>
                                        </td>
                                    </tr>
                                ))}
                                {employees.length === 0 && (
                                    <tr><td colSpan="8" className="text-center py-10 text-gray-500 italic">Tidak ada data untuk periode ini.</td></tr>
                                )}
                            </tbody>
                        </table>
                    </div>

                    {/* PAGINATION */}
                    <div className="mt-4">
                        <Pagination links={reportData.links} />
                    </div>
                </div>
            </div>

            {/* MODAL DETAIL: GRID KALENDER (REVERTED DESIGN) */}
            <Modal show={showDetailModal} onClose={() => setShowDetailModal(false)}>
                <div className="p-6">
                    <div className="flex justify-between items-center mb-4 border-b pb-3">
                        <div>
                            <h2 className="text-lg font-bold text-gray-900 flex items-center gap-2">
                                <FaUserClock className="text-indigo-600" /> Detail: {selectedEmployee?.name}
                            </h2>
                            <p className="text-xs text-gray-500 mt-1">Periode: {getMonthName(month)} {year}</p>
                        </div>
                        <button onClick={() => setShowDetailModal(false)} className="text-gray-400 hover:text-red-500 transition">
                            <FaTimes size={20} />
                        </button>
                    </div>

                    {/* KALENDER GRID */}
                    <div className="bg-gray-100 p-3 rounded-lg border border-gray-200">
                        {/* Header Hari */}
                        <div className="grid grid-cols-7 gap-1 text-center mb-2">
                            {['Min','Sen','Sel','Rab','Kam','Jum','Sab'].map((d, i) => (
                                <div key={i} className={`text-[10px] font-bold uppercase ${i===0 ? 'text-red-500' : 'text-gray-500'}`}>{d}</div>
                            ))}
                        </div>

                        {/* Isi Tanggal */}
                        <div className="grid grid-cols-7 gap-1">
                            {/* Empty Slots untuk perataan hari pertama */}
                            {emptySlots.map((_, i) => <div key={`empty-${i}`} className="h-10"></div>)}

                            {/* Data Harian */}
                            {selectedEmployee?.daily_log.map((log) => (
                                <div 
                                    key={log.date} 
                                    className={`
                                        rounded border flex flex-col justify-center items-center h-10 w-full text-xs shadow-sm transition hover:opacity-80
                                        ${getStatusStyle(log.code)}
                                    `}
                                    title={`Tanggal ${log.date}: ${log.status}`}
                                >
                                    <span className="font-bold">{log.date}</span>
                                    <span className="font-bold text-[9px]">{log.code}</span>
                                </div>
                            ))}
                        </div>
                    </div>

                    {/* Legenda Warna */}
                    <div className="mt-4 flex flex-wrap gap-3 text-[10px] text-gray-600 justify-center">
                        <span className="flex items-center gap-1"><div className="w-3 h-3 bg-green-100 border border-green-300"></div> Hadir</span>
                        <span className="flex items-center gap-1"><div className="w-3 h-3 bg-yellow-100 border border-yellow-300"></div> Telat</span>
                        <span className="flex items-center gap-1"><div className="w-3 h-3 bg-blue-100 border border-blue-300"></div> Sakit</span>
                        <span className="flex items-center gap-1"><div className="w-3 h-3 bg-purple-100 border border-purple-300"></div> Izin/Cuti</span>
                        <span className="flex items-center gap-1"><div className="w-3 h-3 bg-red-100 border border-red-300"></div> Alpha</span>
                    </div>

                    <div className="mt-6 flex justify-end">
                        <SecondaryButton onClick={() => setShowDetailModal(false)}>Tutup</SecondaryButton>
                    </div>
                </div>
            </Modal>
        </AuthenticatedLayout>
    );
}