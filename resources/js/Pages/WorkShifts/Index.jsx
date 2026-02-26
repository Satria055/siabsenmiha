import { useState } from 'react';
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, useForm, router } from '@inertiajs/react';
import Modal from '@/Components/Modal';
import InputLabel from '@/Components/InputLabel';
import TextInput from '@/Components/TextInput';
import InputError from '@/Components/InputError';
import SecondaryButton from '@/Components/SecondaryButton';
import PrimaryButton from '@/Components/PrimaryButton';
import { FaPlus, FaEdit, FaTrash, FaClock } from 'react-icons/fa';
import Swal from 'sweetalert2';

export default function WorkShiftIndex({ workShifts, schools, filters }) {
    const [showModal, setShowModal] = useState(false);
    const [isEditing, setIsEditing] = useState(false);
    const [filterSchool, setFilterSchool] = useState(filters.school_id || '');

    const { data, setData, post, put, processing, errors, reset, clearErrors } = useForm({
        id: '',
        school_id: '',
        name: '',
        start_time: '07:00',
        end_time: '14:00',
        allowed_min: '06:00',
        late_threshold: '',   
    });

    const handleFilter = (e) => {
        setFilterSchool(e.target.value);
        router.get(route('work-shifts.index'), { school_id: e.target.value }, { preserveState: true });
    };

    const openCreateModal = () => {
        setIsEditing(false);
        setData({
            id: '',
            school_id: filterSchool || '', 
            name: '',
            start_time: '07:00',
            end_time: '14:00',
            allowed_min: '06:00',
            late_threshold: '',
        });
        clearErrors();
        setShowModal(true);
    };

    // --- PERBAIKAN DI SINI ---
    const openEditModal = (shift) => {
        setIsEditing(true);
        setData({
            id: shift.id,
            school_id: shift.school_id,
            name: shift.name,
            // Potong string agar formatnya HH:mm (hapus detik :00)
            start_time: shift.start_time?.substring(0, 5) || '', 
            end_time: shift.end_time?.substring(0, 5) || '',
            allowed_min: shift.allowed_min?.substring(0, 5) || '',
            late_threshold: shift.late_threshold ? shift.late_threshold.substring(0, 5) : '',
        });
        clearErrors();
        setShowModal(true);
    };

    const closeModal = () => { setShowModal(false); reset(); };

    const submit = (e) => {
        e.preventDefault();
        if (isEditing) {
            put(route('work-shifts.update', data.id), { onSuccess: () => closeModal() });
        } else {
            post(route('work-shifts.store'), { onSuccess: () => closeModal() });
        }
    };

    const deleteShift = (id) => {
        Swal.fire({
            title: 'Hapus Jam Kerja?',
            text: "User yang menggunakan shift ini akan kehilangan jadwalnya.",
            icon: 'warning',
            showCancelButton: true,
            confirmButtonColor: '#d33',
            confirmButtonText: 'Ya, Hapus'
        }).then((result) => {
            if (result.isConfirmed) router.delete(route('work-shifts.destroy', id));
        });
    };

    return (
        <AuthenticatedLayout header={<h2 className="font-semibold text-xl text-gray-800">Aturan Jam Kerja Pegawai</h2>}>
            <Head title="Jam Kerja" />

            <div className="bg-white overflow-hidden shadow-sm sm:rounded-lg mt-6">
                <div className="p-6 border-b border-gray-200 flex flex-col md:flex-row justify-between items-center gap-4">
                    {/* Filter Sekolah */}
                    <select 
                        className="border-gray-300 rounded text-sm w-full md:w-64"
                        value={filterSchool}
                        onChange={handleFilter}
                    >
                        <option value="">Semua Sekolah</option>
                        {schools.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
                    </select>

                    <PrimaryButton onClick={openCreateModal} className="gap-2">
                        <FaPlus /> Tambah Baru
                    </PrimaryButton>
                </div>

                <div className="overflow-x-auto">
                    <table className="min-w-full divide-y divide-gray-200">
                        <thead className="bg-gray-50">
                            <tr>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Nama Shift</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Unit Sekolah</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Jam Kerja</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Batas Absen</th>
                                <th className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase">Aksi</th>
                            </tr>
                        </thead>
                        <tbody className="bg-white divide-y divide-gray-200">
                            {workShifts.map((shift) => (
                                <tr key={shift.id} className="hover:bg-gray-50">
                                    <td className="px-6 py-4 font-bold text-gray-800">{shift.name}</td>
                                    <td className="px-6 py-4 text-sm text-gray-600">{shift.school?.name}</td>
                                    <td className="px-6 py-4">
                                        <div className="flex items-center gap-2 text-sm">
                                            <span className="bg-green-100 text-green-800 px-2 py-1 rounded font-mono">
                                                {shift.start_time.substring(0,5)}
                                            </span>
                                            <span>s/d</span>
                                            <span className="bg-red-100 text-red-800 px-2 py-1 rounded font-mono">
                                                {shift.end_time.substring(0,5)}
                                            </span>
                                        </div>
                                    </td>
                                    <td className="px-6 py-4 text-xs text-gray-500">
                                        <div>Buka: {shift.allowed_min.substring(0,5)}</div>
                                        {shift.late_threshold && (
                                            <div className="text-red-500">Telat {shift.late_threshold.substring(0,5)}</div>
                                        )}
                                    </td>
                                    <td className="px-6 py-4 text-center">
                                        <button onClick={() => openEditModal(shift)} className="text-indigo-600 hover:text-indigo-900 mx-2" title="Edit"><FaEdit /></button>
                                        <button onClick={() => deleteShift(shift.id)} className="text-red-600 hover:text-red-900 mx-2" title="Hapus"><FaTrash /></button>
                                    </td>
                                </tr>
                            ))}
                            {workShifts.length === 0 && (
                                <tr><td colSpan="5" className="text-center p-4 text-gray-500">Belum ada aturan jam kerja.</td></tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </div>

            {/* Modal Form */}
            <Modal show={showModal} onClose={closeModal}>
                <div className="p-6">
                    <h2 className="text-lg font-medium text-gray-900 mb-4">{isEditing ? 'Edit Jam Kerja' : 'Buat Jam Kerja Baru'}</h2>
                    <form onSubmit={submit} className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        
                        <div className="md:col-span-2">
                            <InputLabel value="Unit Sekolah" />
                            <select 
                                className="w-full border-gray-300 rounded mt-1" 
                                value={data.school_id} 
                                onChange={e => setData('school_id', e.target.value)} 
                                required
                            >
                                <option value="">-- Pilih Sekolah --</option>
                                {schools.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
                            </select>
                            <InputError message={errors.school_id} />
                        </div>

                        <div className="md:col-span-2">
                            <InputLabel value="Nama Shift (Cth: Guru Reguler)" />
                            <TextInput className="w-full mt-1" value={data.name} onChange={e => setData('name', e.target.value)} required />
                            <InputError message={errors.name} />
                        </div>

                        <div>
                            <InputLabel value="Jam Masuk (Wajib Hadir)" />
                            <TextInput type="time" className="w-full mt-1" value={data.start_time} onChange={e => setData('start_time', e.target.value)} required />
                        </div>

                        <div>
                            <InputLabel value="Jam Pulang" />
                            <TextInput type="time" className="w-full mt-1" value={data.end_time} onChange={e => setData('end_time', e.target.value)} required />
                        </div>

                        <div>
                            <InputLabel value="Absen Dibuka Mulai" />
                            <TextInput type="time" className="w-full mt-1" value={data.allowed_min} onChange={e => setData('allowed_min', e.target.value)} required />
                            <p className="text-xs text-gray-500 mt-1">Pegawai tidak bisa absen sebelum jam ini.</p>
                        </div>

                        <div>
                            <InputLabel value="Batas Toleransi (Opsional)" />
                            <TextInput type="time" className="w-full mt-1" value={data.late_threshold} onChange={e => setData('late_threshold', e.target.value)} />
                            <p className="text-xs text-gray-500 mt-1">Lewat jam ini dianggap TERLAMBAT.</p>
                        </div>

                        <div className="md:col-span-2 flex justify-end gap-3 mt-4">
                            <SecondaryButton onClick={closeModal}>Batal</SecondaryButton>
                            <PrimaryButton disabled={processing}>Simpan</PrimaryButton>
                        </div>
                    </form>
                </div>
            </Modal>
        </AuthenticatedLayout>
    );
}