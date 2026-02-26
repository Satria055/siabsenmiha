import React, { useState } from 'react';
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, router } from '@inertiajs/react';
import { 
    FaPlus, FaEye, FaCalendarDay, FaCheckCircle, FaClock, 
    FaChalkboardTeacher, FaBook, FaHistory, FaInfoCircle, FaArrowRight,
    FaTrash // [NEW] Import Icon Sampah
} from 'react-icons/fa';
import Pagination from '@/Components/Pagination'; 
import Modal from '@/Components/Modal'; 
import InputLabel from '@/Components/InputLabel'; 
import SecondaryButton from '@/Components/SecondaryButton';
import PrimaryButton from '@/Components/PrimaryButton';
import Select from 'react-select'; 
import Swal from 'sweetalert2'; // [NEW] Import SweetAlert

export default function JournalIndex({ journals, classrooms, todaySchedules }) {
    const [showModal, setShowModal] = useState(false);
    const [selectedClass, setSelectedClass] = useState('');

    const classOptions = classrooms.map(cls => ({
        value: cls.id,
        label: cls.name
    }));

    const customSelectStyles = {
        control: (base, state) => ({
            ...base,
            borderColor: state.isFocused ? '#6366f1' : '#d1d5db',
            borderRadius: '0.375rem',
            padding: '2px',
            boxShadow: state.isFocused ? '0 0 0 1px #6366f1' : null,
            '&:hover': { borderColor: '#6366f1' }
        }),
        menuPortal: base => ({ ...base, zIndex: 9999 }),
        menu: base => ({ ...base, zIndex: 9999 })
    };

    const handleCreateManual = () => {
        if (!selectedClass) return;
        router.get(route('journals.create'), { classroom_id: selectedClass });
    };

    const handleCardClick = (schedule) => {
        if (schedule.is_filled) return; 
        router.get(route('journals.create'), { 
            classroom_id: schedule.classroom_id,
            subject_id: schedule.subject_id,
            time_slot_id: schedule.time_slot_id
        });
    };

    // [NEW] Fungsi Hapus Jurnal
    const handleDelete = (id) => {
        Swal.fire({
            title: 'Hapus Jurnal?',
            text: "Data yang dihapus tidak dapat dikembalikan!",
            icon: 'warning',
            showCancelButton: true,
            confirmButtonColor: '#d33',
            cancelButtonColor: '#3085d6',
            confirmButtonText: 'Ya, Hapus!',
            cancelButtonText: 'Batal'
        }).then((result) => {
            if (result.isConfirmed) {
                router.delete(route('journals.destroy', id), {
                    onSuccess: () => Swal.fire('Terhapus!', 'Jurnal berhasil dihapus.', 'success')
                });
            }
        });
    };

    return (
        <AuthenticatedLayout header={<h2 className="font-semibold text-xl text-gray-800">Jurnal Mengajar</h2>}>
            <Head title="Jurnal Mengajar" />

            <div className="space-y-6 mt-6">
                
                {/* 1. INFO BANNER */}
                <div className="bg-indigo-50 border-l-4 border-indigo-500 p-4 rounded-r-lg flex items-start gap-3 shadow-sm">
                    <FaInfoCircle className="text-indigo-500 mt-1 text-lg flex-shrink-0" />
                    <div>
                        <h4 className="font-bold text-indigo-800">Agenda Guru Hari Ini</h4>
                        <p className="text-sm text-indigo-700 mt-1">
                            Silakan pilih jadwal di bawah untuk mengisi jurnal. Jika mengisi di luar jadwal (jam kosong/pengganti), gunakan tombol <strong>"Isi Manual"</strong>.
                        </p>
                    </div>
                </div>

                {/* 2. JADWAL HARI INI (GRID CARDS) */}
                {todaySchedules && todaySchedules.length > 0 && (
                    <div className="bg-white overflow-hidden shadow-sm sm:rounded-lg border border-gray-100">
                        <div className="px-6 py-4 border-b border-gray-100 bg-gray-50 flex items-center gap-2">
                            <FaCalendarDay className="text-indigo-600"/>
                            <h3 className="font-bold text-gray-800">Jadwal Mengajar Hari Ini</h3>
                        </div>
                        
                        <div className="p-6 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                            {todaySchedules.map((schedule) => (
                                <div 
                                    key={schedule.schedule_id}
                                    onClick={() => handleCardClick(schedule)}
                                    className={`
                                        relative border rounded-xl p-5 cursor-pointer transition-all duration-200
                                        ${schedule.is_filled 
                                            ? 'bg-green-50 border-green-200 opacity-90 cursor-default' 
                                            : 'bg-white border-gray-200 hover:border-indigo-500 hover:shadow-md hover:-translate-y-1'
                                        }
                                    `}
                                >
                                    <div className="flex justify-between items-start mb-3">
                                        <div className={`text-xs font-bold px-2 py-1 rounded border ${schedule.is_filled ? 'bg-green-100 text-green-700 border-green-200' : 'bg-gray-100 text-gray-600 border-gray-200'}`}>
                                            {schedule.time_range}
                                        </div>
                                        {schedule.is_filled && (
                                            <div className="flex items-center gap-1 text-xs font-bold text-green-600 bg-white px-2 py-1 rounded-full border border-green-200">
                                                <FaCheckCircle/> Selesai
                                            </div>
                                        )}
                                    </div>

                                    <div className="mb-4">
                                        <div className="flex items-center gap-2 mb-1">
                                            <FaChalkboardTeacher className="text-indigo-500"/>
                                            <h4 className="font-bold text-lg text-gray-800">{schedule.classroom_name}</h4>
                                        </div>
                                        <div className="flex items-center gap-2 text-sm text-gray-600">
                                            <FaBook className="text-orange-500"/>
                                            <span>{schedule.subject_name}</span>
                                        </div>
                                    </div>

                                    {!schedule.is_filled ? (
                                        <div className="mt-4 flex items-center justify-between text-sm font-bold text-indigo-600 border-t border-dashed border-gray-200 pt-3">
                                            <span>Isi Jurnal</span>
                                            <FaArrowRight />
                                        </div>
                                    ) : (
                                        <div className="mt-4 text-xs text-center text-green-600 font-medium border-t border-green-200 pt-3">
                                            Data tersimpan.
                                        </div>
                                    )}
                                </div>
                            ))}
                        </div>
                    </div>
                )}

                {/* 3. RIWAYAT JURNAL (TABLE) */}
                <div className="bg-white overflow-hidden shadow-sm sm:rounded-lg border border-gray-100">
                    <div className="px-6 py-4 border-b border-gray-100 flex justify-between items-center bg-gray-50">
                        <h3 className="font-bold text-gray-800 flex items-center gap-2">
                            <FaHistory className="text-gray-500"/> Riwayat Pengisian
                        </h3>
                        <button 
                            onClick={() => setShowModal(true)} 
                            className="text-sm font-bold text-indigo-600 hover:text-indigo-800 hover:bg-indigo-50 px-3 py-1.5 rounded transition flex items-center gap-1"
                        >
                            <FaPlus className="text-xs" /> Isi Manual
                        </button>
                    </div>

                    <div className="overflow-x-auto">
                        <table className="min-w-full divide-y divide-gray-200 text-sm">
                            <thead className="bg-gray-50/50">
                                <tr>
                                    <th className="px-6 py-3 text-left font-bold text-gray-500 uppercase tracking-wider">Tanggal & Waktu</th>
                                    <th className="px-6 py-3 text-left font-bold text-gray-500 uppercase tracking-wider">Kelas & Mapel</th>
                                    <th className="px-6 py-3 text-left font-bold text-gray-500 uppercase tracking-wider">Materi / Topik</th>
                                    <th className="px-6 py-3 text-center font-bold text-gray-500 uppercase tracking-wider">Aksi</th>
                                </tr>
                            </thead>
                            <tbody className="bg-white divide-y divide-gray-200">
                                {journals.data.map((journal) => (
                                    <tr key={journal.id} className="hover:bg-gray-50 transition-colors">
                                        <td className="px-6 py-4 whitespace-nowrap">
                                            <div className="font-bold text-gray-800">
                                                {new Date(journal.date).toLocaleDateString('id-ID', { weekday: 'short', day: 'numeric', month: 'short' })}
                                            </div>
                                            <div className="text-xs font-bold text-indigo-600 bg-indigo-50 px-2 py-0.5 rounded inline-block mt-1 border border-indigo-100">
                                                {journal.time_slot?.name}
                                            </div>
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap">
                                            <div className="font-bold text-gray-800 flex items-center gap-1">
                                                <FaChalkboardTeacher className="text-gray-400" /> {journal.classroom?.name}
                                            </div>
                                            <div className="text-xs text-gray-500 flex items-center gap-1 mt-0.5">
                                                <FaBook className="text-orange-400" /> {journal.subject?.name}
                                            </div>
                                        </td>
                                        <td className="px-6 py-4">
                                            <div className="text-gray-600 truncate max-w-xs">{journal.topic}</div>
                                        </td>
                                        <td className="px-6 py-4 text-center">
                                            <div className="flex items-center justify-center gap-2">
                                                {/* TOMBOL LIHAT BUKTI */}
                                                {journal.classroom_photo ? (
                                                    <a 
                                                        href={`/storage/${journal.classroom_photo}`} 
                                                        target="_blank" 
                                                        className="inline-flex items-center gap-1 text-xs font-bold text-blue-600 bg-blue-50 px-2 py-1.5 rounded border border-blue-200 hover:bg-blue-100 transition"
                                                        title="Lihat Foto"
                                                    >
                                                        <FaEye/> Lihat
                                                    </a>
                                                ) : <span className="text-gray-400 text-xs italic mr-2">No Foto</span>}

                                                {/* [NEW] TOMBOL HAPUS */}
                                                <button 
                                                    onClick={() => handleDelete(journal.id)} 
                                                    className="inline-flex items-center gap-1 text-xs font-bold text-red-600 bg-red-50 px-2 py-1.5 rounded border border-red-200 hover:bg-red-100 transition"
                                                    title="Hapus Jurnal"
                                                >
                                                    <FaTrash/>
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                                {journals.data.length === 0 && (
                                    <tr>
                                        <td colSpan="4" className="px-6 py-10 text-center text-gray-500 italic">
                                            Belum ada riwayat pengisian jurnal.
                                        </td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>
                    <div className="p-4 border-t border-gray-200">
                        <Pagination links={journals.links} />
                    </div>
                </div>
            </div>

            <Modal show={showModal} onClose={() => setShowModal(false)} maxWidth="md">
                <div className="p-6">
                    <h2 className="text-lg font-bold text-gray-900 mb-4 border-b pb-2">Pilih Kelas Manual</h2>
                    
                    <div className="mb-6">
                        <InputLabel value="Cari & Pilih Kelas" className="mb-1" />
                        <Select
                            options={classOptions}
                            value={classOptions.find(opt => opt.value === selectedClass)}
                            onChange={(option) => setSelectedClass(option ? option.value : '')}
                            placeholder="Ketik nama kelas (misal: XII IPA 1)..."
                            isClearable
                            isSearchable
                            menuPortalTarget={document.body}
                            styles={customSelectStyles}
                            className="text-sm"
                            noOptionsMessage={() => "Kelas tidak ditemukan"}
                        />
                        <p className="text-xs text-gray-500 mt-2 bg-yellow-50 p-2 rounded border border-yellow-100 text-justify">
                            <span className="font-bold text-yellow-700">Catatan:</span> Gunakan fitur ini jika Anda mengajar menggantikan guru lain atau jadwal tambahan di luar sistem.
                        </p>
                    </div>

                    <div className="flex justify-end gap-3 pt-4 border-t border-gray-100">
                        <SecondaryButton onClick={() => setShowModal(false)}>Batal</SecondaryButton>
                        <PrimaryButton onClick={handleCreateManual} disabled={!selectedClass} className="gap-2">
                            Lanjut <FaArrowRight />
                        </PrimaryButton>
                    </div>
                </div>
            </Modal>
        </AuthenticatedLayout>
    );
}