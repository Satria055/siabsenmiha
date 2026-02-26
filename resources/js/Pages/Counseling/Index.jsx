import React, { useState } from 'react';
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, Link, router, usePage } from '@inertiajs/react';
import { 
    FaPlus, FaSearch, FaFilter, FaCheckCircle, FaTimesCircle, 
    FaExclamationTriangle, FaTrash, FaGavel, FaUserClock, FaBell, FaInfoCircle
} from 'react-icons/fa';
import Pagination from '@/Components/Pagination';
import Swal from 'sweetalert2';

// Tambahkan default value filters = {} untuk mencegah error 'reading status of undefined'
export default function CounselingIndex({ violations, stats, filters = {}, canValidate }) {
    const { auth } = usePage().props;
    const [statusFilter, setStatusFilter] = useState(filters.status || '');

    // Handle Filter Change
    const handleFilterChange = (val) => {
        setStatusFilter(val);
        router.get(route('counseling.index'), { status: val }, { preserveState: true, replace: true });
    };

    // Handle Validasi (Approve/Reject) khusus untuk Admin/Yayasan di halaman ini
    const handleValidation = (id, newStatus) => {
        const action = newStatus === 'approved' ? 'Setujui' : 'Tolak';
        const color = newStatus === 'approved' ? '#10b981' : '#ef4444';

        Swal.fire({
            title: `${action} Laporan?`,
            text: `Anda akan me-${action.toLowerCase()} laporan pelanggaran ini.`,
            icon: 'question',
            showCancelButton: true,
            confirmButtonColor: color,
            confirmButtonText: `Ya, ${action}`,
            cancelButtonText: 'Batal'
        }).then((result) => {
            if (result.isConfirmed) {
                router.patch(route('counseling.update-status', id), { status: newStatus }, {
                    onSuccess: () => Swal.fire('Berhasil', 'Status laporan diperbarui.', 'success')
                });
            }
        });
    };

    // Handle Delete
    const handleDelete = (id) => {
        Swal.fire({
            title: 'Hapus Laporan?',
            text: "Data yang dihapus tidak dapat dikembalikan.",
            icon: 'warning',
            showCancelButton: true,
            confirmButtonColor: '#d33',
            confirmButtonText: 'Ya, Hapus'
        }).then((result) => {
            if (result.isConfirmed) {
                router.delete(route('counseling.destroy', id), {
                    onSuccess: () => Swal.fire('Terhapus', 'Laporan berhasil dihapus.', 'success')
                });
            }
        });
    };

    // Helper Status Badge
    const getStatusBadge = (status) => {
        switch(status) {
            case 'approved': return <span className="px-2 py-1 bg-green-100 text-green-700 rounded-full text-xs font-bold flex items-center gap-1 w-fit"><FaCheckCircle/> Disetujui</span>;
            case 'rejected': return <span className="px-2 py-1 bg-red-100 text-red-700 rounded-full text-xs font-bold flex items-center gap-1 w-fit"><FaTimesCircle/> Ditolak</span>;
            default: return <span className="px-2 py-1 bg-yellow-100 text-yellow-700 rounded-full text-xs font-bold flex items-center gap-1 w-fit"><FaUserClock/> Menunggu</span>;
        }
    };

    // Helper Kategori Badge
    const getCategoryBadge = (category) => {
        switch(category) {
            case 'berat': return <span className="text-[10px] uppercase font-bold text-red-600 bg-red-100 px-2 py-0.5 rounded">Berat</span>;
            case 'sedang': return <span className="text-[10px] uppercase font-bold text-orange-600 bg-orange-100 px-2 py-0.5 rounded">Sedang</span>;
            case 'ringan': return <span className="text-[10px] uppercase font-bold text-blue-600 bg-blue-100 px-2 py-0.5 rounded">Ringan</span>;
            case 'prestasi': return <span className="text-[10px] uppercase font-bold text-green-600 bg-green-100 px-2 py-0.5 rounded">Prestasi</span>;
            default: return <span className="text-[10px] uppercase font-bold text-gray-600 bg-gray-100 px-2 py-0.5 rounded">-</span>;
        }
    };

    return (
        <AuthenticatedLayout header={<h2 className="font-semibold text-xl text-gray-800 leading-tight">Bimbingan Konseling</h2>}>
            <Head title="Bimbingan Konseling" />

            <div className="py-6 space-y-6">
                
                {/* 1. STATS CARDS */}
                {stats && (
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6 animate-fade-in-up">
                        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200 flex items-center justify-between">
                            <div>
                                <p className="text-gray-500 text-xs font-bold uppercase">Total Kasus</p>
                                <h3 className="text-3xl font-bold text-gray-800">{stats.total_cases || 0}</h3>
                            </div>
                            <div className="w-12 h-12 bg-indigo-50 text-indigo-600 rounded-lg flex items-center justify-center text-xl"><FaExclamationTriangle /></div>
                        </div>
                        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200 flex items-center justify-between">
                            <div>
                                <p className="text-gray-500 text-xs font-bold uppercase">Menunggu Validasi</p>
                                <h3 className="text-3xl font-bold text-yellow-600">{stats.pending || 0}</h3>
                            </div>
                            <div className="w-12 h-12 bg-yellow-50 text-yellow-600 rounded-lg flex items-center justify-center text-xl"><FaUserClock /></div>
                        </div>
                        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200 flex items-center justify-between">
                            <div>
                                <p className="text-gray-500 text-xs font-bold uppercase">Pelanggaran Terbanyak</p>
                                <h3 className="text-lg font-bold text-red-600 truncate max-w-[150px]" title={stats.top_violation}>{stats.top_violation || '-'}</h3>
                            </div>
                            <div className="w-12 h-12 bg-red-50 text-red-600 rounded-lg flex items-center justify-center text-xl"><FaGavel /></div>
                        </div>
                    </div>
                )}

                {/* 2. TOOLBAR & FILTER */}
                <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-200 flex flex-col md:flex-row justify-between items-center gap-4">
                    <div className="flex gap-2">
                        <Link href={route('counseling.create')} className="px-4 py-2 bg-indigo-600 text-white rounded-lg text-sm font-bold hover:bg-indigo-700 flex items-center gap-2 transition shadow-lg shadow-indigo-200">
                            <FaPlus /> Lapor Pelanggaran
                        </Link>
                    </div>

                    <div className="flex items-center gap-2 w-full md:w-auto">
                        <FaFilter className="text-gray-400" />
                        <select 
                            value={statusFilter}
                            onChange={(e) => handleFilterChange(e.target.value)}
                            className="border-gray-300 rounded-lg text-sm focus:ring-indigo-500 focus:border-indigo-500 w-full md:w-48"
                        >
                            <option value="">Semua Status</option>
                            <option value="pending">Menunggu</option>
                            <option value="approved">Disetujui</option>
                            <option value="rejected">Ditolak</option>
                        </select>
                    </div>
                </div>

                {/* 3. TABLE LIST */}
                <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
                    <div className="overflow-x-auto">
                        <table className="min-w-full divide-y divide-gray-200">
                            <thead className="bg-gray-50">
                                <tr>
                                    <th className="px-6 py-3 text-left text-xs font-bold text-gray-500 uppercase tracking-wider">Tanggal</th>
                                    <th className="px-6 py-3 text-left text-xs font-bold text-gray-500 uppercase tracking-wider">Siswa</th>
                                    <th className="px-6 py-3 text-left text-xs font-bold text-gray-500 uppercase tracking-wider">Pelanggaran & Poin</th>
                                    <th className="px-6 py-3 text-left text-xs font-bold text-gray-500 uppercase tracking-wider">Pelapor</th>
                                    <th className="px-6 py-3 text-left text-xs font-bold text-gray-500 uppercase tracking-wider">Status</th>
                                    <th className="px-6 py-3 text-right text-xs font-bold text-gray-500 uppercase tracking-wider">Aksi</th>
                                </tr>
                            </thead>
                            <tbody className="bg-white divide-y divide-gray-200">
                                {violations.data.map((item) => (
                                    <tr key={item.id} className="hover:bg-gray-50 transition">
                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">
                                            {new Date(item.date).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' })}
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap">
                                            <div className="text-sm font-bold text-gray-900">{item.student?.name}</div>
                                            <div className="text-xs text-gray-500">{item.student?.classroom?.name}</div>
                                        </td>
                                        <td className="px-6 py-4">
                                            <div className="flex items-start gap-2">
                                                <div className="flex-1">
                                                    <div className="text-sm font-medium text-gray-900 flex items-center gap-2">
                                                        {item.violation_name}
                                                        {getCategoryBadge(item.category)}
                                                    </div>
                                                    {item.note && <div className="text-xs text-gray-400 italic mt-1 max-w-xs truncate">"{item.note}"</div>}
                                                </div>
                                                <div className={`text-sm font-bold ${item.points > 0 ? 'text-green-600' : 'text-red-600'}`}>
                                                    {item.points > 0 ? '+' : ''}{item.points}
                                                </div>
                                            </div>
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">
                                            {item.reporter?.name}
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap">
                                            {getStatusBadge(item.status)}
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                                            <div className="flex justify-end gap-2">
                                                {/* VALIDATION BUTTONS (ADMIN ONLY) */}
                                                {canValidate && item.status === 'pending' && (
                                                    <>
                                                        <button onClick={() => handleValidation(item.id, 'approved')} className="text-green-600 hover:text-green-900" title="Setujui">
                                                            <FaCheckCircle size={18} />
                                                        </button>
                                                        <button onClick={() => handleValidation(item.id, 'rejected')} className="text-red-600 hover:text-red-900" title="Tolak">
                                                            <FaTimesCircle size={18} />
                                                        </button>
                                                    </>
                                                )}

                                                {/* DELETE BUTTON (OWNER / ADMIN) */}
                                                {((canValidate) || (item.reporter_id === auth.user.id && item.status === 'pending')) && (
                                                    <button onClick={() => handleDelete(item.id)} className="text-gray-400 hover:text-red-600 transition ml-2">
                                                        <FaTrash />
                                                    </button>
                                                )}
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                                {violations.data.length === 0 && (
                                    <tr>
                                        <td colSpan="6" className="px-6 py-10 text-center text-gray-500 italic">
                                            <div className="flex flex-col items-center justify-center">
                                                <FaInfoCircle className="text-gray-300 text-4xl mb-2" />
                                                <p>Tidak ada data pelanggaran ditemukan.</p>
                                            </div>
                                        </td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>
                    <div className="p-4 border-t border-gray-200">
                        <Pagination links={violations.links} />
                    </div>
                </div>
            </div>
        </AuthenticatedLayout>
    );
}