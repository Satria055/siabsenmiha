import { useState, useMemo } from 'react';
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, router } from '@inertiajs/react';
import { 
    FaFilter, FaFileExcel, FaFilePdf, FaBuilding, FaCalendarAlt, 
    FaChalkboardTeacher, FaEye, FaTimes, FaUserGraduate 
} from 'react-icons/fa';
import PrimaryButton from '@/Components/PrimaryButton';
import SecondaryButton from '@/Components/SecondaryButton';
import Modal from '@/Components/Modal';
import Pagination from '@/Components/Pagination';

export default function StudentAttendanceReport({ reportData, grandTotal, schools, classrooms, filters, canFilterSchool }) {
    
    const [month, setMonth] = useState(filters.month);
    const [year, setYear] = useState(filters.year);
    const [schoolId, setSchoolId] = useState(filters.school_id || '');
    const [classroomId, setClassroomId] = useState(filters.classroom_id || '');

    const [showDetailModal, setShowDetailModal] = useState(false);
    const [selectedStudent, setSelectedStudent] = useState(null);

    // Ambil data siswa (handle Pagination vs Array)
    const students = reportData.data ? reportData.data : reportData;

    // Hitung Grand Total
    const totals = useMemo(() => {
        if (grandTotal) return grandTotal;
        return students.reduce((acc, curr) => {
            acc.hadir += curr.stats.hadir;
            acc.sakit += curr.stats.sakit;
            acc.izin += curr.stats.izin;
            acc.alpha += curr.stats.alpha;
            acc.terlambat += curr.stats.terlambat_kali;
            return acc;
        }, { hadir: 0, sakit: 0, izin: 0, alpha: 0, terlambat: 0 });
    }, [students, grandTotal]);

    const handleFilter = (e) => {
        e.preventDefault();
        router.get(route('reports.students'), { 
            month, year, school_id: schoolId, classroom_id: classroomId 
        }, { preserveState: true, replace: true });
    };

    const getMonthName = (m) => {
        const date = new Date();
        date.setMonth(m - 1);
        return date.toLocaleString('id-ID', { month: 'long' });
    };

    const handleExport = (type) => {
        const url = route(type === 'excel' ? 'reports.students.excel' : 'reports.students.pdf', {
            month, year, school_id: schoolId, classroom_id: classroomId
        });
        window.open(url, '_blank');
    };

    // --- LOGIKA KALENDER ---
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

    const firstDayIndex = new Date(year, month - 1, 1).getDay(); 
    const emptySlots = Array.from({ length: firstDayIndex }); 

    return (
        <AuthenticatedLayout header={<h2 className="font-semibold text-xl text-gray-800 leading-tight">Laporan Absensi Siswa</h2>}>
            <Head title="Laporan Siswa" />

            <div className="bg-white overflow-hidden shadow-sm sm:rounded-lg mt-6">
                
                {/* HEADER & FILTER */}
                <div className="p-6 border-b border-gray-200 flex flex-col md:flex-row justify-between items-center gap-4">
                    <div>
                        <h3 className="text-lg font-bold text-gray-900 flex items-center gap-2">
                            {classroomId ? (classrooms.find(c => String(c.id) === String(classroomId))?.name || 'Kelas Tidak Ditemukan') : 'Pilih Kelas Terlebih Dahulu'}
                        </h3>
                        <p className="text-sm text-gray-500 flex items-center gap-2 mt-1">
                            <FaCalendarAlt /> {getMonthName(month)} {year}
                        </p>
                    </div>
                    <div className="flex gap-2">
                        <button onClick={() => handleExport('excel')} className="flex items-center gap-2 px-4 py-2 bg-green-600 hover:bg-green-700 text-white rounded-md text-xs font-bold uppercase shadow-sm transition"><FaFileExcel /> Cetak Excel</button>
                        <button onClick={() => handleExport('pdf')} className="flex items-center gap-2 px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded-md text-xs font-bold uppercase shadow-sm transition"><FaFilePdf /> Cetak PDF</button>
                    </div>
                </div>

                <form onSubmit={handleFilter} className="p-6 border-b border-gray-200 bg-gray-50 grid grid-cols-1 md:grid-cols-12 gap-4 items-end">
                    {canFilterSchool && (
                        <div className="md:col-span-3">
                            <label className="text-xs font-bold text-gray-700 uppercase block mb-1">Sekolah</label>
                            <div className="relative">
                                <FaBuilding className="absolute left-3 top-3 text-gray-400" />
                                <select className="pl-9 w-full border-gray-300 rounded-md text-sm shadow-sm" value={schoolId} onChange={e => setSchoolId(e.target.value)}>
                                    {schools.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
                                </select>
                            </div>
                        </div>
                    )}
                    <div className="md:col-span-3">
                        <label className="text-xs font-bold text-gray-700 uppercase block mb-1">Kelas</label>
                        <div className="relative">
                            <FaChalkboardTeacher className="absolute left-3 top-3 text-gray-400" />
                            <select className="pl-9 w-full border-gray-300 rounded-md text-sm shadow-sm" value={classroomId} onChange={e => setClassroomId(e.target.value)}>
                                <option value="">-- Pilih Kelas --</option>
                                {classrooms.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                            </select>
                        </div>
                    </div>
                    <div className="md:col-span-2">
                        <label className="text-xs font-bold text-gray-700 uppercase block mb-1">Bulan</label>
                        <select className="w-full border-gray-300 rounded-md text-sm shadow-sm" value={month} onChange={e => setMonth(e.target.value)}>
                            {Array.from({length: 12}, (_, i) => i + 1).map(m => <option key={m} value={m}>{getMonthName(m)}</option>)}
                        </select>
                    </div>
                    <div className="md:col-span-2">
                        <label className="text-xs font-bold text-gray-700 uppercase block mb-1">Tahun</label>
                        <select className="w-full border-gray-300 rounded-md text-sm shadow-sm" value={year} onChange={e => setYear(e.target.value)}>
                            {[2025, 2026, 2027].map(y => <option key={y} value={y}>{y}</option>)}
                        </select>
                    </div>
                    <div className="md:col-span-2">
                        <PrimaryButton type="submit" className="w-full justify-center h-[38px] gap-2"><FaFilter /> Filter</PrimaryButton>
                    </div>
                </form>

                {/* TABEL DATA */}
                <div className="p-6">
                    <div className="grid grid-cols-2 md:grid-cols-5 gap-3 mb-6">
                        <div className="bg-green-50 p-3 rounded border border-green-200 text-center">
                            <span className="block text-xl font-bold text-green-800">{totals.hadir}</span>
                            <span className="text-[10px] uppercase font-bold text-green-600">Hadir</span>
                        </div>
                        <div className="bg-yellow-50 p-3 rounded border border-yellow-200 text-center">
                            <span className="block text-xl font-bold text-yellow-800">{totals.terlambat}</span>
                            <span className="text-[10px] uppercase font-bold text-yellow-600">Terlambat</span>
                        </div>
                        <div className="bg-blue-50 p-3 rounded border border-blue-200 text-center">
                            <span className="block text-xl font-bold text-blue-800">{totals.sakit}</span>
                            <span className="text-[10px] uppercase font-bold text-blue-600">Sakit</span>
                        </div>
                        <div className="bg-purple-50 p-3 rounded border border-purple-200 text-center">
                            <span className="block text-xl font-bold text-purple-800">{totals.izin}</span>
                            <span className="text-[10px] uppercase font-bold text-purple-600">Izin</span>
                        </div>
                        <div className="bg-red-50 p-3 rounded border border-red-200 text-center">
                            <span className="block text-xl font-bold text-red-800">{totals.alpha}</span>
                            <span className="text-[10px] uppercase font-bold text-red-600">Alpha</span>
                        </div>
                    </div>

                    <div className="overflow-x-auto border rounded-lg">
                        <table className="min-w-full divide-y divide-gray-200 text-sm">
                            <thead className="bg-gray-50">
                                <tr>
                                    <th className="px-6 py-3 text-left font-bold text-gray-500 uppercase">Siswa</th>
                                    <th className="px-2 py-3 text-center font-bold text-green-700 bg-green-50 border-l border-r border-green-100">H</th>
                                    <th className="px-2 py-3 text-center font-bold text-blue-700 bg-blue-50 border-r border-blue-100">S</th>
                                    <th className="px-2 py-3 text-center font-bold text-purple-700 bg-purple-50 border-r border-purple-100">I</th>
                                    <th className="px-2 py-3 text-center font-bold text-red-700 bg-red-50 border-r border-red-100">A</th>
                                    <th className="px-2 py-3 text-center font-bold text-yellow-700 bg-yellow-50 border-r border-yellow-100">Telat</th>
                                    <th className="px-4 py-3 text-center font-bold text-gray-500">Detail</th>
                                </tr>
                            </thead>
                            <tbody className="bg-white divide-y divide-gray-200">
                                {students.map((student) => (
                                    <tr key={student.student_id} className="hover:bg-gray-50 transition-colors">
                                        <td className="px-6 py-3 whitespace-nowrap">
                                            <div className="font-bold text-gray-900">{student.name}</div>
                                            <div className="text-xs text-gray-500">{student.nis}</div>
                                        </td>
                                        <td className="px-2 py-3 text-center font-bold text-green-700 bg-green-50/30 border-l border-r border-gray-100">{student.stats.hadir}</td>
                                        <td className="px-2 py-3 text-center text-blue-700 border-r border-gray-100">{student.stats.sakit}</td>
                                        <td className="px-2 py-3 text-center text-purple-700 border-r border-gray-100">{student.stats.izin}</td>
                                        <td className="px-2 py-3 text-center font-bold text-red-600 bg-red-50/30 border-r border-gray-100">{student.stats.alpha}</td>
                                        <td className="px-2 py-3 text-center text-yellow-700 border-r border-gray-100">
                                            {student.stats.terlambat_kali > 0 ? (
                                                <span className="bg-yellow-100 text-yellow-800 px-2 py-0.5 rounded-full text-[10px] font-bold">
                                                    {student.stats.terlambat_kali}x
                                                </span>
                                            ) : '-'}
                                        </td>
                                        <td className="px-4 py-3 text-center">
                                            <button onClick={() => { setSelectedStudent(student); setShowDetailModal(true); }} className="text-indigo-600 hover:bg-indigo-50 p-2 rounded-full transition-colors">
                                                <FaEye />
                                            </button>
                                        </td>
                                    </tr>
                                ))}
                                {students.length === 0 && (
                                    <tr><td colSpan="7" className="text-center py-8 text-gray-400 italic">Tidak ada data untuk periode ini.</td></tr>
                                )}
                            </tbody>
                        </table>
                    </div>

                    {reportData.links && (
                        <div className="mt-4">
                            <Pagination links={reportData.links} />
                        </div>
                    )}
                </div>
            </div>

            {/* MODAL DETAIL: GRID KALENDER */}
            <Modal show={showDetailModal} onClose={() => setShowDetailModal(false)}>
                <div className="p-6">
                    <div className="flex justify-between items-center mb-4 border-b pb-3">
                        <div>
                            <h2 className="text-lg font-bold text-gray-900 flex items-center gap-2">
                                <FaUserGraduate className="text-gray-400" /> {selectedStudent?.name}
                            </h2>
                            <p className="text-xs text-gray-500 mt-1">{selectedStudent?.nis} - {selectedStudent?.classroom}</p>
                        </div>
                        <button onClick={() => setShowDetailModal(false)} className="text-gray-400 hover:text-red-500 transition">
                            <FaTimes size={20} />
                        </button>
                    </div>
                    
                    <div className="bg-gray-100 p-3 rounded-lg border border-gray-200">
                        <div className="grid grid-cols-7 gap-1 text-center mb-2">
                            {['Min','Sen','Sel','Rab','Kam','Jum','Sab'].map((d,i) => (
                                <div key={i} className={`text-[10px] font-bold uppercase ${i===0?'text-red-500':'text-gray-500'}`}>{d}</div>
                            ))}
                        </div>
                        <div className="grid grid-cols-7 gap-1">
                            {emptySlots.map((_, i) => <div key={`empty-${i}`} className="h-10"></div>)}
                            {selectedStudent?.daily_log.map((log) => (
                                <div 
                                    key={log.date} 
                                    className={`
                                        rounded border flex flex-col justify-center items-center h-10 w-full text-xs shadow-sm transition hover:opacity-80
                                        ${getStatusStyle(log.code)}
                                    `}
                                    title={`Tanggal ${log.date}: ${log.status}`}
                                >
                                    <span className="font-bold">{log.date}</span>
                                    <span className="text-[9px]">{log.code}</span>
                                </div>
                            ))}
                        </div>
                    </div>
                    
                    <div className="mt-4 flex justify-end">
                        <SecondaryButton onClick={() => setShowDetailModal(false)}>Tutup</SecondaryButton>
                    </div>
                </div>
            </Modal>
        </AuthenticatedLayout>
    );
}