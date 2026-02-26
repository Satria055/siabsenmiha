import { useState } from 'react';
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, useForm, router, usePage } from '@inertiajs/react';
import Modal from '@/Components/Modal';
import InputLabel from '@/Components/InputLabel';
import SecondaryButton from '@/Components/SecondaryButton';
import PrimaryButton from '@/Components/PrimaryButton';
import InputError from '@/Components/InputError';
import { FaTrash, FaPlus, FaFilter, FaEdit, FaBuilding, FaLock } from 'react-icons/fa';
import Swal from 'sweetalert2';
import Select from 'react-select'; // [FIX] Import React Select

export default function ScheduleIndex({ schedules, classrooms, subjects, teachers, timeSlots, filters, schools, canFilterSchool }) {
    const { auth } = usePage().props;
    const isYayasan = auth.user.role === 'yayasan';

    const [showModal, setShowModal] = useState(false);
    const [isEditing, setIsEditing] = useState(false);
    
    // State Filter Halaman
    const [filterClass, setFilterClass] = useState(filters.classroom_id || '');
    const [filterDay, setFilterDay] = useState(filters.day || '');
    const [filterSchool, setFilterSchool] = useState(filters.school_id || '');

    // Form State
    const { data, setData, post, put, processing, errors, reset, clearErrors } = useForm({
        id: '', 
        school_id: filters.school_id || '',
        classroom_id: '',
        subject_id: '',
        teacher_id: '',
        time_slot_id: '',
        day: 'senin',
    });

    // --- PREPARE OPTIONS UNTUK REACT-SELECT ---
    const classroomOptions = classrooms.map(c => ({ value: c.id, label: c.name }));
    const subjectOptions = subjects.map(s => ({ value: s.id, label: s.name }));
    
    // [FIX] Logika Filter Guru Berdasarkan Mapel (Mengambil dari relasi yang dikirim Controller)
    // Sekarang mengambil dari `selectedSubject.teachers`
    const selectedSubject = subjects.find(s => s.id === data.subject_id);
    const filteredTeacherOptions = selectedSubject?.teachers 
        ? selectedSubject.teachers.map(t => ({ value: t.id, label: t.name }))
        : [];

    // --- HANDLERS ---

    const openCreateModal = () => {
        setIsEditing(false);
        setData({
            id: '',
            school_id: filterSchool,
            classroom_id: filterClass || '', 
            subject_id: '',
            teacher_id: '',
            time_slot_id: '',
            day: filterDay || 'senin',
        });
        clearErrors();
        setShowModal(true);
    };

    const openEditModal = (sch) => {
        setIsEditing(true);
        setData({
            id: sch.id,
            school_id: sch.school_id,
            classroom_id: sch.classroom_id,
            subject_id: sch.subject_id,
            teacher_id: sch.teacher_id,
            time_slot_id: sch.time_slot_id,
            day: sch.day,
        });
        clearErrors();
        setShowModal(true);
    };

    const closeModal = () => { setShowModal(false); reset(); };

    const submit = (e) => {
        e.preventDefault();
        if (isEditing) {
            put(route('schedules.update', data.id), { onSuccess: () => closeModal() });
        } else {
            post(route('schedules.store'), { onSuccess: () => closeModal() });
        }
    };

    const deleteSchedule = (id) => {
        Swal.fire({
            title: 'Hapus Jadwal?', icon: 'warning', showCancelButton: true, confirmButtonColor: '#d33', confirmButtonText: 'Ya'
        }).then((res) => { if(res.isConfirmed) router.delete(route('schedules.destroy', id)); });
    };

    const handleFilter = () => {
        router.get(route('schedules.index'), { 
            school_id: filterSchool,
            classroom_id: filterClass, 
            day: filterDay 
        }, { preserveState: true });
    };

    const handleSchoolChange = (e) => {
        const newSchoolId = e.target.value;
        setFilterSchool(newSchoolId);
        setFilterClass(''); 
        
        router.get(route('schedules.index'), { 
            school_id: newSchoolId,
            classroom_id: '', 
            day: filterDay 
        }, { preserveState: true });
    };

    // Custom Style untuk React Select agar mirip Input Text biasa
    const selectStyles = {
        control: (base) => ({
            ...base,
            borderColor: '#d1d5db',
            borderRadius: '0.375rem',
            paddingTop: '1px',
            paddingBottom: '1px',
            '&:hover': { borderColor: '#a5b4fc' }
        })
    };

    return (
        <AuthenticatedLayout header={<h2 className="font-semibold text-xl text-gray-800">Jadwal Pelajaran</h2>}>
            <Head title="Jadwal Pelajaran" />

            <div className="bg-white overflow-hidden shadow-sm sm:rounded-lg mt-6">
                
                {/* Header & Filters */}
                <div className="p-6 border-b border-gray-200 flex flex-col md:flex-row justify-between gap-4 items-end">
                    
                    <div className="flex flex-wrap gap-3 items-end w-full md:w-auto">
                        {/* 1. Filter Sekolah */}
                        {canFilterSchool && (
                            <div className="w-full md:w-48">
                                <InputLabel value="Filter Sekolah" className="flex items-center gap-1 mb-1" />
                                <div className="relative">
                                    <FaBuilding className="absolute left-3 top-3 text-gray-400 text-xs"/>
                                    <select 
                                        className="pl-8 border-gray-300 rounded text-sm w-full focus:ring-indigo-500" 
                                        value={filterSchool} 
                                        onChange={handleSchoolChange}
                                    >
                                        {schools.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
                                    </select>
                                </div>
                            </div>
                        )}

                        {/* 2. Filter Kelas */}
                        <div className="w-full md:w-40">
                            <InputLabel value="Filter Kelas" className="mb-1" />
                            <select 
                                className="border-gray-300 rounded text-sm w-full focus:ring-indigo-500" 
                                value={filterClass} 
                                onChange={(e) => setFilterClass(e.target.value)}
                            >
                                <option value="">Semua Kelas</option>
                                {classrooms.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                            </select>
                        </div>

                        {/* 3. Filter Hari */}
                        <div className="w-full md:w-32">
                            <InputLabel value="Filter Hari" className="mb-1" />
                            <select 
                                className="border-gray-300 rounded text-sm w-full focus:ring-indigo-500" 
                                value={filterDay} 
                                onChange={(e) => setFilterDay(e.target.value)}
                            >
                                <option value="">Semua Hari</option>
                                {['senin','selasa','rabu','kamis','jumat','sabtu','minggu'].map(d => <option key={d} value={d}>{d.toUpperCase()}</option>)}
                            </select>
                        </div>

                        <SecondaryButton onClick={handleFilter} className="h-[38px]"><FaFilter className="mr-1"/> Filter</SecondaryButton>
                    </div>
                    
                    {!isYayasan ? (
                        <div className="flex items-end">
                            <PrimaryButton onClick={openCreateModal} className="gap-2 h-[38px]"><FaPlus /> Tambah Jadwal</PrimaryButton>
                        </div>
                    ) : (
                        <div className="flex items-center gap-2 text-xs text-gray-500 bg-gray-100 px-3 py-2 rounded h-[38px]">
                            <FaLock /> Mode Monitoring (Read-Only)
                        </div>
                    )}
                </div>

                {/* Tabel Jadwal */}
                <div className="overflow-x-auto">
                    <table className="min-w-full divide-y divide-gray-200">
                        <thead className="bg-gray-50">
                            <tr>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Hari & Jam</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Kelas</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Mapel & Guru</th>
                                {!isYayasan && <th className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase">Aksi</th>}
                            </tr>
                        </thead>
                        <tbody className="bg-white divide-y divide-gray-200">
                            {schedules.map((sch) => (
                                <tr key={sch.id} className="hover:bg-gray-50 transition-colors">
                                    <td className="px-6 py-4 whitespace-nowrap">
                                        <div className="text-sm font-bold text-gray-900 uppercase">{sch.day}</div>
                                        <div className="text-xs text-blue-600 bg-blue-50 px-2 py-1 rounded inline-block mt-1">
                                            {sch.time_slot?.name} ({sch.time_slot?.start_time.substring(0,5)} - {sch.time_slot?.end_time.substring(0,5)})
                                        </div>
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap">
                                        <span className="text-sm font-bold text-gray-700 bg-gray-100 px-2 py-1 rounded border border-gray-200">
                                            {sch.classroom?.name}
                                        </span>
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap">
                                        <div className="text-sm font-medium text-gray-900">{sch.subject?.name}</div>
                                        <div className="text-xs text-gray-500 italic">{sch.teacher?.name}</div>
                                    </td>
                                    {!isYayasan && (
                                        <td className="px-6 py-4 whitespace-nowrap text-center">
                                            <button onClick={() => openEditModal(sch)} className="text-indigo-600 hover:text-indigo-900 mx-2 p-1 hover:bg-indigo-50 rounded transition">
                                                <FaEdit />
                                            </button>
                                            <button onClick={() => deleteSchedule(sch.id)} className="text-red-600 hover:text-red-900 mx-2 p-1 hover:bg-red-50 rounded transition">
                                                <FaTrash />
                                            </button>
                                        </td>
                                    )}
                                </tr>
                            ))}
                            {schedules.length === 0 && <tr><td colSpan={isYayasan ? 3 : 4} className="text-center p-8 text-gray-500 italic">Tidak ada data jadwal untuk filter ini.</td></tr>}
                        </tbody>
                    </table>
                </div>
            </div>

            {/* Modal Form */}
            <Modal show={showModal} onClose={closeModal}>
                <div className="p-6">
                    <h2 className="text-lg font-medium text-gray-900 border-b pb-2 mb-4">
                        {isEditing ? 'Edit Jadwal Pelajaran' : 'Tambah Jadwal Pelajaran'}
                    </h2>
                    
                    <form onSubmit={submit} className="grid grid-cols-1 gap-4">
                        <div className="grid grid-cols-2 gap-4">
                            <div>
                                <InputLabel value="Hari" />
                                <select className="w-full border-gray-300 rounded mt-1 shadow-sm" value={data.day} onChange={e => setData('day', e.target.value)} required>
                                    {['senin','selasa','rabu','kamis','jumat','sabtu','minggu'].map(d => <option key={d} value={d}>{d.toUpperCase()}</option>)}
                                </select>
                            </div>
                            <div>
                                <InputLabel value="Jam Ke-" />
                                <select className="w-full border-gray-300 rounded mt-1 shadow-sm" value={data.time_slot_id} onChange={e => setData('time_slot_id', e.target.value)} required>
                                    <option value="">-- Pilih Jam --</option>
                                    {timeSlots.map(t => <option key={t.id} value={t.id}>{t.name} ({t.start_time.substring(0,5)})</option>)}
                                </select>
                                <InputError message={errors.time_slot_id} className="mt-1" />
                            </div>
                        </div>

                        {/* [FIX] Ganti HTML Select dengan React Select */}
                        <div>
                            <InputLabel value="Kelas" />
                            <Select
                                options={classroomOptions}
                                value={classroomOptions.find(opt => opt.value === data.classroom_id)}
                                onChange={opt => setData('classroom_id', opt ? opt.value : '')}
                                placeholder="-- Cari Kelas --"
                                styles={selectStyles}
                                isClearable
                            />
                            <InputError message={errors.classroom_id} className="mt-1" />
                        </div>

                        <div className="grid grid-cols-2 gap-4">
                            <div>
                                <InputLabel value="Mata Pelajaran" />
                                <Select
                                    options={subjectOptions}
                                    value={subjectOptions.find(opt => opt.value === data.subject_id)}
                                    onChange={opt => {
                                        // Reset Guru jika Mapel berubah
                                        setData(prev => ({...prev, subject_id: opt ? opt.value : '', teacher_id: ''}));
                                    }}
                                    placeholder="-- Cari Mapel --"
                                    styles={selectStyles}
                                    isClearable
                                />
                                <InputError message={errors.subject_id} className="mt-1" />
                            </div>
                            
                            <div>
                                <InputLabel value="Guru Pengajar" />
                                <Select
                                    options={filteredTeacherOptions}
                                    value={filteredTeacherOptions.find(opt => opt.value === data.teacher_id)}
                                    onChange={opt => setData('teacher_id', opt ? opt.value : '')}
                                    placeholder={data.subject_id ? "-- Cari Guru --" : "(Pilih Mapel Dulu)"}
                                    isDisabled={!data.subject_id}
                                    styles={selectStyles}
                                    noOptionsMessage={() => "Guru tidak ditemukan untuk mapel ini"}
                                    isClearable
                                />
                                <InputError message={errors.teacher_id} className="mt-1" />
                            </div>
                        </div>

                        <div className="flex justify-end gap-3 mt-4 pt-4 border-t border-gray-100">
                            <SecondaryButton onClick={closeModal}>Batal</SecondaryButton>
                            <PrimaryButton disabled={processing}>Simpan Data</PrimaryButton>
                        </div>
                    </form>
                </div>
            </Modal>
        </AuthenticatedLayout>
    );
}