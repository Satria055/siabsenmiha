import { useState } from 'react';
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, useForm, router } from '@inertiajs/react';
import Modal from '@/Components/Modal';
import InputLabel from '@/Components/InputLabel';
import TextInput from '@/Components/TextInput';
import InputError from '@/Components/InputError';
import SecondaryButton from '@/Components/SecondaryButton';
import PrimaryButton from '@/Components/PrimaryButton';
import { FaEdit, FaTrash, FaPlus, FaClock, FaCoffee, FaSearch, FaListUl } from 'react-icons/fa';
import Swal from 'sweetalert2';

export default function TimeSlotIndex({ timeSlots }) {
    const [showModal, setShowModal] = useState(false);
    const [isEditing, setIsEditing] = useState(false);
    const [search, setSearch] = useState('');
    
    // State Form
    const { data, setData, post, put, processing, errors, reset, clearErrors } = useForm({
        id: '',
        name: '', 
        start_time: '',
        end_time: '',
        is_break: false,
    });

    // --- LOGIC SEARCH (CLIENT SIDE) ---
    // Filter data langsung di browser agar instan (karena data jam biasanya < 20 baris)
    const filteredSlots = timeSlots.filter(slot => 
        slot.name.toLowerCase().includes(search.toLowerCase()) ||
        slot.start_time.includes(search) ||
        slot.end_time.includes(search)
    );

    // --- HANDLERS ---

    const openCreateModal = () => {
        setIsEditing(false);
        setData({ id: '', name: '', start_time: '', end_time: '', is_break: false });
        clearErrors();
        setShowModal(true);
    };

    const openEditModal = (slot) => {
        setIsEditing(true);
        setData({
            id: slot.id,
            name: slot.name,
            start_time: slot.start_time.substring(0, 5),
            end_time: slot.end_time.substring(0, 5),
            is_break: Boolean(slot.is_break),
        });
        clearErrors();
        setShowModal(true);
    };

    const closeModal = () => { setShowModal(false); reset(); };

    const submit = (e) => {
        e.preventDefault();
        const options = { onSuccess: () => closeModal() };
        isEditing ? put(route('timeslots.update', data.id), options) : post(route('timeslots.store'), options);
    };

    const deleteSlot = (slot) => {
        Swal.fire({
            title: 'Hapus Jam?', 
            text: `Jadwal "${slot.name}" akan dihapus permanen.`, 
            icon: 'warning', 
            showCancelButton: true, 
            confirmButtonColor: '#d33', 
            confirmButtonText: 'Ya, Hapus'
        }).then((res) => { 
            if(res.isConfirmed) router.delete(route('timeslots.destroy', slot.id)); 
        });
    };

    return (
        <AuthenticatedLayout header={<h2 className="font-semibold text-xl text-gray-800">Manajemen Jam Pembelajaran</h2>}>
            <Head title="Jam Pembelajaran" />

            {/* CONTAINER UTAMA */}
            <div className="bg-white overflow-hidden shadow-sm sm:rounded-lg mt-6">
                
                {/* 1. HEADER UTAMA (Total Data & Tombol Tambah) */}
                <div className="p-6 border-b border-gray-200 flex flex-col md:flex-row justify-between items-center gap-4">
                    <div className="text-gray-600 text-sm">
                        Total Sesi Terjadwal: <span className="font-bold text-gray-900">{timeSlots.length} Sesi</span>
                    </div>
                    <PrimaryButton onClick={openCreateModal} className="gap-2">
                        <FaPlus /> Tambah Jam
                    </PrimaryButton>
                </div>

                {/* 2. FILTER BAR (Background Abu-abu) */}
                <div className="p-6 border-b border-gray-200 flex flex-col md:flex-row justify-between items-center gap-4 bg-gray-50">
                    <div className="flex items-center gap-2 w-full md:w-auto">
                        {/* Area Filter Tambahan (Jika Ada) */}
                    </div>

                    {/* SEARCH BAR */}
                    <div className="relative w-full md:w-80">
                        <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                            <FaSearch className="text-gray-400" />
                        </div>
                        <input
                            type="text"
                            className="block w-full pl-10 pr-3 py-2 border border-gray-300 rounded-md leading-5 bg-white placeholder-gray-500 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm transition duration-150 ease-in-out"
                            placeholder="Cari Jam / Waktu..."
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                        />
                    </div>
                </div>

                {/* 3. TABEL DATA (Full Width) */}
                <div className="overflow-x-auto">
                    <table className="min-w-full divide-y divide-gray-200">
                        <thead className="bg-gray-50">
                            <tr>
                                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider w-1/3">
                                    Nama Sesi
                                </th>
                                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                    Durasi Waktu
                                </th>
                                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                    Kategori
                                </th>
                                <th scope="col" className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider w-32">
                                    Aksi
                                </th>
                            </tr>
                        </thead>
                        <tbody className="bg-white divide-y divide-gray-200">
                            {filteredSlots.map((slot) => (
                                <tr key={slot.id} className={`hover:bg-gray-50 transition-colors ${slot.is_break ? 'bg-orange-50/30' : ''}`}>
                                    
                                    {/* Nama Sesi */}
                                    <td className="px-6 py-4 whitespace-nowrap">
                                        <div className="flex items-center gap-3">
                                            <div className={`flex-shrink-0 h-9 w-9 rounded-lg flex items-center justify-center border ${slot.is_break ? 'bg-orange-100 text-orange-600 border-orange-200' : 'bg-indigo-100 text-indigo-600 border-indigo-200'}`}>
                                                {slot.is_break ? <FaCoffee size={16}/> : <FaListUl size={16}/>}
                                            </div>
                                            <div className="font-bold text-sm text-gray-900">{slot.name}</div>
                                        </div>
                                    </td>

                                    {/* Waktu */}
                                    <td className="px-6 py-4 whitespace-nowrap">
                                        <div className="flex items-center gap-2 text-sm text-gray-700 font-mono bg-gray-100 px-3 py-1 rounded w-fit border border-gray-200">
                                            <FaClock className="text-gray-400" size={12}/>
                                            {slot.start_time.substring(0, 5)} - {slot.end_time.substring(0, 5)}
                                        </div>
                                    </td>

                                    {/* Kategori */}
                                    <td className="px-6 py-4 whitespace-nowrap">
                                        {slot.is_break ? (
                                            <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-bold bg-orange-100 text-orange-800 border border-orange-200">
                                                ISTIRAHAT
                                            </span>
                                        ) : (
                                            <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-bold bg-blue-100 text-blue-800 border border-blue-200">
                                                PELAJARAN (KBM)
                                            </span>
                                        )}
                                    </td>

                                    {/* Aksi */}
                                    <td className="px-6 py-4 whitespace-nowrap text-center text-sm font-medium">
                                        <div className="flex justify-center gap-2">
                                            <button 
                                                onClick={() => openEditModal(slot)} 
                                                className="text-indigo-600 hover:text-indigo-900 p-2 hover:bg-indigo-50 rounded-full transition"
                                                title="Edit"
                                            >
                                                <FaEdit size={18}/>
                                            </button>
                                            <button 
                                                onClick={() => deleteSlot(slot)} 
                                                className="text-red-600 hover:text-red-900 p-2 hover:bg-red-50 rounded-full transition"
                                                title="Hapus"
                                            >
                                                <FaTrash size={18}/>
                                            </button>
                                        </div>
                                    </td>
                                </tr>
                            ))}
                            {filteredSlots.length === 0 && (
                                <tr>
                                    <td colSpan="4" className="text-center p-8 text-gray-500 italic">
                                        <div className="flex flex-col items-center justify-center">
                                            <FaClock className="text-4xl text-gray-300 mb-3" />
                                            <p className="text-base font-medium">Data tidak ditemukan.</p>
                                            <p className="text-sm mt-1 text-gray-400">Belum ada jadwal yang sesuai pencarian.</p>
                                        </div>
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>

                {/* Footer / Pagination Placeholder (Opsional jika ingin konsisten garis bawah) */}
                <div className="border-t border-gray-200 p-4 bg-gray-50 rounded-b-lg"></div>
            </div>

            {/* MODAL FORM */}
            <Modal show={showModal} onClose={closeModal}>
                <div className="p-6">
                    <div className="flex justify-between items-center mb-6 border-b pb-4">
                        <h2 className="text-lg font-medium text-gray-900">
                            {isEditing ? 'Edit Jam Pelajaran' : 'Tambah Jam Pelajaran'}
                        </h2>
                    </div>

                    <form onSubmit={submit} className="space-y-5">
                        <div>
                            <InputLabel htmlFor="name" value="Nama Sesi" />
                            <TextInput 
                                id="name" 
                                type="text" 
                                className="mt-1 block w-full" 
                                value={data.name} 
                                onChange={(e) => setData('name', e.target.value)} 
                                placeholder="Contoh: Jam Ke-1" 
                                required 
                                isFocused 
                            />
                            <InputError message={errors.name} className="mt-2" />
                        </div>
                        
                        <div className="grid grid-cols-2 gap-4">
                            <div>
                                <InputLabel htmlFor="start_time" value="Waktu Mulai" />
                                <TextInput 
                                    id="start_time" 
                                    type="time" 
                                    className="mt-1 block w-full" 
                                    value={data.start_time} 
                                    onChange={(e) => setData('start_time', e.target.value)} 
                                    required 
                                />
                            </div>
                            <div>
                                <InputLabel htmlFor="end_time" value="Waktu Selesai" />
                                <TextInput 
                                    id="end_time" 
                                    type="time" 
                                    className="mt-1 block w-full" 
                                    value={data.end_time} 
                                    onChange={(e) => setData('end_time', e.target.value)} 
                                    required 
                                />
                                <InputError message={errors.end_time} className="mt-2" />
                            </div>
                        </div>

                        {/* Checkbox Kustom */}
                        <div className="bg-gray-50 p-4 rounded-lg border border-gray-200">
                            <label className="flex items-center cursor-pointer">
                                <div className="relative">
                                    <input 
                                        type="checkbox" 
                                        className="sr-only" 
                                        checked={data.is_break}
                                        onChange={(e) => setData('is_break', e.target.checked)} 
                                    />
                                    {/* Track */}
                                    <div className={`block w-10 h-6 rounded-full transition-colors ${data.is_break ? 'bg-orange-500' : 'bg-gray-300'}`}></div>
                                    {/* Dot */}
                                    <div className={`absolute left-1 top-1 bg-white w-4 h-4 rounded-full transition-transform ${data.is_break ? 'transform translate-x-4' : ''}`}></div>
                                </div>
                                <div className="ml-3 font-medium text-gray-700">
                                    Set sebagai Jam Istirahat
                                </div>
                            </label>
                            <p className="text-xs text-gray-500 mt-2 ml-1">
                                Jika aktif, sesi ini tidak akan dihitung sebagai jam efektif belajar (KBM).
                            </p>
                        </div>

                        <div className="flex justify-end gap-3 mt-8 pt-4 border-t border-gray-100">
                            <SecondaryButton onClick={closeModal}>Batal</SecondaryButton>
                            <PrimaryButton disabled={processing} className="gap-2">
                                {isEditing ? <FaEdit /> : <FaPlus />}
                                {isEditing ? 'Simpan Perubahan' : 'Simpan'}
                            </PrimaryButton>
                        </div>
                    </form>
                </div>
            </Modal>
        </AuthenticatedLayout>
    );
}