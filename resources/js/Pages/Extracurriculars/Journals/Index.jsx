import React from 'react';
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, Link, usePage } from '@inertiajs/react';
import { 
    FaPlus, FaCalendarAlt, FaClock, FaMapMarkerAlt, 
    FaEye, FaArrowLeft, FaChartBar, FaFileExport 
} from 'react-icons/fa';
import Pagination from '@/Components/Pagination';
import Swal from 'sweetalert2';

export default function JournalIndex({ extracurricular, journals }) {
    
    /**
     * Handle Cetak Laporan
     * Memunculkan Modal Filter Tanggal & Format
     */
    const handlePrint = () => {
        // Default tanggal: Awal bulan s/d Hari ini
        const now = new Date();
        const firstDay = new Date(now.getFullYear(), now.getMonth(), 1).toISOString().slice(0, 10);
        const today = now.toISOString().slice(0, 10);

        Swal.fire({
            title: '<h3 class="text-lg font-bold">Cetak Rekap Absensi</h3>',
            html: `
                <div class="flex flex-col gap-4 text-left p-2">
                    <div>
                        <label class="block text-sm font-semibold text-gray-700 mb-1">Dari Tanggal</label>
                        <input type="date" id="swal-start" class="w-full border-gray-300 rounded-md shadow-sm focus:ring-indigo-500 focus:border-indigo-500" value="${firstDay}">
                    </div>
                    <div>
                        <label class="block text-sm font-semibold text-gray-700 mb-1">Sampai Tanggal</label>
                        <input type="date" id="swal-end" class="w-full border-gray-300 rounded-md shadow-sm focus:ring-indigo-500 focus:border-indigo-500" value="${today}">
                    </div>
                    <div>
                        <label class="block text-sm font-semibold text-gray-700 mb-1">Format Laporan</label>
                        <select id="swal-format" class="w-full border-gray-300 rounded-md shadow-sm focus:ring-indigo-500 focus:border-indigo-500">
                            <option value="excel">Excel Spreadsheet (.xlsx)</option>
                            <option value="pdf">Dokumen PDF (.pdf)</option>
                        </select>
                    </div>
                </div>
            `,
            showCancelButton: true,
            confirmButtonText: '<i class="fa fa-print"></i> Download',
            confirmButtonColor: '#4f46e5', // Indigo-600
            cancelButtonText: 'Batal',
            focusConfirm: false,
            preConfirm: () => {
                return {
                    start_date: document.getElementById('swal-start').value,
                    end_date: document.getElementById('swal-end').value,
                    format: document.getElementById('swal-format').value
                }
            }
        }).then((result) => {
            if (result.isConfirmed) {
                const { start_date, end_date, format } = result.value;
                
                // Redirect ke Route Export di Tab Baru
                const url = route('extracurriculars.report', { 
                    extracurricular: extracurricular.id,
                    start_date, 
                    end_date, 
                    format 
                });
                
                window.open(url, '_blank');
            }
        });
    };

    return (
        <AuthenticatedLayout header={<h2 className="font-semibold text-xl text-gray-800">Riwayat Jurnal Ekskul</h2>}>
            <Head title={`Jurnal ${extracurricular.name}`} />

            <div className="py-6 max-w-7xl mx-auto sm:px-6 lg:px-8">
                
                {/* --- HEADER ACTIONS --- */}
                <div className="flex flex-col md:flex-row justify-between items-center mb-6 gap-4">
                    {/* Tombol Kembali */}
                    <Link 
                        href={route('extracurriculars.index')} 
                        className="text-gray-500 hover:text-gray-700 flex items-center gap-2 transition-colors"
                    >
                        <FaArrowLeft /> Kembali ke Daftar Ekskul
                    </Link>

                    {/* Group Tombol Aksi */}
                    <div className="flex gap-3">
                        {/* Tombol Cetak Laporan */}
                        <button 
                            onClick={handlePrint}
                            className="bg-white border border-gray-300 text-gray-700 hover:bg-gray-50 px-4 py-2 rounded-lg flex items-center gap-2 text-sm font-bold shadow-sm transition-all"
                        >
                            <FaFileExport className="text-green-600" /> Rekap Absensi
                        </button>

                        {/* Tombol Tambah Kegiatan */}
                        <Link 
                            href={route('extracurriculars.journals.create', extracurricular.id)}
                            className="bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded-lg flex items-center gap-2 text-sm font-bold shadow transition-colors"
                        >
                            <FaPlus /> Catat Kegiatan Baru
                        </Link>
                    </div>
                </div>

                {/* --- CONTENT CARD --- */}
                <div className="bg-white overflow-hidden shadow-sm sm:rounded-lg border border-gray-100">
                    <div className="p-6 border-b border-gray-200 bg-gray-50">
                        <div className="flex items-center gap-3">
                            <div className="bg-indigo-100 p-2 rounded text-indigo-600">
                                <FaChartBar />
                            </div>
                            <div>
                                <h3 className="text-lg font-bold text-gray-800">{extracurricular.name}</h3>
                                <p className="text-sm text-gray-500">Daftar riwayat kegiatan, latihan, dan absensi anggota.</p>
                            </div>
                        </div>
                    </div>

                    <div className="overflow-x-auto">
                        <table className="min-w-full divide-y divide-gray-200">
                            <thead className="bg-white">
                                <tr>
                                    <th className="px-6 py-3 text-left text-xs font-bold text-gray-500 uppercase tracking-wider">Waktu Kegiatan</th>
                                    <th className="px-6 py-3 text-left text-xs font-bold text-gray-500 uppercase tracking-wider">Aktivitas / Materi</th>
                                    <th className="px-6 py-3 text-left text-xs font-bold text-gray-500 uppercase tracking-wider">Lokasi</th>
                                    <th className="px-6 py-3 text-left text-xs font-bold text-gray-500 uppercase tracking-wider">Penginput</th>
                                    <th className="px-6 py-3 text-center text-xs font-bold text-gray-500 uppercase tracking-wider">Foto</th>
                                </tr>
                            </thead>
                            <tbody className="bg-white divide-y divide-gray-200">
                                {journals.data.map((journal) => (
                                    <tr key={journal.id} className="hover:bg-gray-50 transition-colors">
                                        <td className="px-6 py-4 whitespace-nowrap">
                                            <div className="text-sm font-bold text-gray-900 flex items-center gap-2">
                                                <FaCalendarAlt className="text-gray-400"/> 
                                                {new Date(journal.date).toLocaleDateString('id-ID', { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' })}
                                            </div>
                                            <div className="text-xs text-indigo-600 flex items-center gap-2 mt-1 font-medium">
                                                <FaClock className="text-indigo-400"/>
                                                {journal.start_time.substring(0,5)} - {journal.end_time.substring(0,5)}
                                            </div>
                                        </td>
                                        <td className="px-6 py-4">
                                            <div className="text-sm text-gray-900 font-medium line-clamp-2" title={journal.activity}>
                                                {journal.activity}
                                            </div>
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">
                                            <div className="flex items-center gap-2">
                                                <FaMapMarkerAlt className="text-gray-400"/> {journal.location || '-'}
                                            </div>
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">
                                            <span className="bg-gray-100 text-gray-700 px-2 py-1 rounded text-xs border">
                                                {journal.created_by?.name || 'Admin'}
                                            </span>
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap text-center">
                                            {journal.photo ? (
                                                <a 
                                                    href={`/storage/${journal.photo}`} 
                                                    target="_blank" 
                                                    className="inline-flex items-center gap-1 text-blue-600 hover:text-blue-800 text-xs font-bold border border-blue-200 bg-blue-50 px-2 py-1 rounded hover:bg-blue-100 transition"
                                                >
                                                    <FaEye/> Lihat
                                                </a>
                                            ) : (
                                                <span className="text-gray-300 text-xs italic">-</span>
                                            )}
                                        </td>
                                    </tr>
                                ))}
                                {journals.data.length === 0 && (
                                    <tr>
                                        <td colSpan="5" className="text-center p-12">
                                            <div className="flex flex-col items-center justify-center text-gray-400">
                                                <FaChartBar className="text-4xl mb-2 text-gray-200" />
                                                <p className="text-sm font-medium">Belum ada kegiatan tercatat.</p>
                                                <p className="text-xs">Silakan catat kegiatan baru untuk memulai.</p>
                                            </div>
                                        </td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>

                    {/* Pagination */}
                    {journals.links && journals.links.length > 3 && (
                        <div className="p-4 border-t border-gray-200 bg-gray-50">
                            <Pagination links={journals.links} />
                        </div>
                    )}
                </div>
            </div>
        </AuthenticatedLayout>
    );
}