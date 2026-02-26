import { useState } from 'react';
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, useForm, router, usePage } from '@inertiajs/react';
import Modal from '@/Components/Modal';
import InputLabel from '@/Components/InputLabel';
import TextInput from '@/Components/TextInput';
import InputError from '@/Components/InputError';
import SecondaryButton from '@/Components/SecondaryButton';
import PrimaryButton from '@/Components/PrimaryButton';
import { 
    FaEdit, FaTrash, FaPlus, FaSearch, 
    FaChalkboardTeacher, FaExclamationTriangle, 
    FaSort, FaSortUp, FaSortDown, FaChevronLeft, FaChevronRight
} from 'react-icons/fa';
import Swal from 'sweetalert2';

// Terima prop baru: takenTeacherIds
export default function ClassroomIndex({ classrooms, schools, teachers, takenTeacherIds, hasActiveYear, activeYearName, filters }) {
    const { auth } = usePage().props;
    const isYayasan = auth.user.role === 'yayasan';

    const [showModal, setShowModal] = useState(false);
    const [isEditing, setIsEditing] = useState(false);
    
    // Simpan ID guru awal saat edit (agar tidak kedisable sendiri)
    const [currentEditingTeacherId, setCurrentEditingTeacherId] = useState(null);

    // State Filter
    const [search, setSearch] = useState(filters.search || '');
    const currentSort = filters.sort || 'name';
    const currentDirection = filters.direction || 'asc';

    const { data, setData, post, put, processing, errors, reset, clearErrors } = useForm({
        id: '',
        school_id: isYayasan ? '' : auth.user.school_id,
        name: '', 
        grade_level: '', 
        teacher_id: '', 
    });

    const filteredTeachers = data.school_id 
        ? teachers.filter(t => String(t.school_id) === String(data.school_id)) 
        : [];

    // --- HANDLERS ---

    const reloadData = (params) => {
        router.get(route('classrooms.index'), { 
            search, sort: currentSort, direction: currentDirection, ...params 
        }, { preserveState: true, replace: true });
    };

    const handleSearch = (e) => { e.preventDefault(); reloadData({ search }); };

    const handleSort = (field) => {
        let newDirection = 'asc';
        if (currentSort === field) newDirection = currentDirection === 'asc' ? 'desc' : 'asc';
        reloadData({ sort: field, direction: newDirection });
    };

    const SortIcon = ({ field }) => {
        if (currentSort !== field) return <FaSort className="text-gray-300 ml-1 inline" />;
        return currentDirection === 'asc' ? <FaSortUp className="text-indigo-600 ml-1 inline" /> : <FaSortDown className="text-indigo-600 ml-1 inline" />;
    };

    const openCreateModal = () => {
        if (!hasActiveYear) {
            Swal.fire('Akses Ditolak!', 'Tahun Ajaran belum aktif.', 'error');
            return;
        }
        setIsEditing(false);
        setCurrentEditingTeacherId(null); // Reset saat create
        setData({ 
            id: '', 
            school_id: isYayasan ? '' : auth.user.school_id,
            name: '', 
            grade_level: '', 
            teacher_id: '' 
        });
        clearErrors();
        setShowModal(true);
    };

    const openEditModal = (cls) => {
        setIsEditing(true);
        // Simpan guru yang sedang menjabat di kelas ini (agar tidak kena disable logic)
        setCurrentEditingTeacherId(cls.teacher_id); 
        setData({
            id: cls.id,
            school_id: cls.school_id,
            name: cls.name,
            grade_level: cls.grade_level,
            teacher_id: cls.teacher_id || ''
        });
        clearErrors();
        setShowModal(true);
    };

    const closeModal = () => { setShowModal(false); reset(); };

    const submit = (e) => {
        e.preventDefault();
        if (isEditing) {
            put(route('classrooms.update', data.id), { onSuccess: () => closeModal() });
        } else {
            post(route('classrooms.store'), { onSuccess: () => closeModal() });
        }
    };

    const handleDelete = (id) => {
        Swal.fire({
            title: 'Hapus Kelas?',
            text: "Data siswa akan terdampak.",
            icon: 'warning',
            showCancelButton: true,
            confirmButtonColor: '#d33',
            confirmButtonText: 'Ya, Hapus'
        }).then((result) => {
            if (result.isConfirmed) router.delete(route('classrooms.destroy', id));
        });
    };

    return (
        <AuthenticatedLayout header={<h2 className="font-semibold text-xl text-gray-800">Manajemen Kelas</h2>}>
            <Head title="Data Kelas" />

            <div className="bg-white overflow-hidden shadow-sm sm:rounded-lg mt-6">
                
                {/* HEADER & FILTER (Sama seperti sebelumnya) */}
                <div className="p-6 border-b border-gray-200 flex flex-col md:flex-row justify-between items-center gap-4">
                    <div className="text-gray-600 text-sm">
                        {hasActiveYear ? (
                             <span>Periode: <span className="font-bold text-green-600">{activeYearName}</span> | Total: <span className="font-bold">{classrooms.total}</span></span>
                        ) : (
                             <span className="text-red-500 font-bold flex items-center gap-2"><FaExclamationTriangle/> Tahun Ajaran Belum Aktif</span>
                        )}
                    </div>
                    <PrimaryButton onClick={openCreateModal} className="gap-2" disabled={!hasActiveYear}><FaPlus /> Tambah Kelas</PrimaryButton>
                </div>

                <div className="p-6 border-b border-gray-200 bg-gray-50 flex justify-end">
                    <form onSubmit={handleSearch} className="flex gap-2 w-full md:w-auto">
                        <TextInput placeholder="Cari Nama Kelas..." value={search} onChange={e => setSearch(e.target.value)} className="text-sm w-full md:w-64" />
                        <SecondaryButton type="submit"><FaSearch/></SecondaryButton>
                    </form>
                </div>

                {/* TABEL DATA */}
                <div className="overflow-x-auto">
                    <table className="min-w-full divide-y divide-gray-200">
                        <thead className="bg-gray-50">
                            <tr>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase cursor-pointer hover:bg-gray-100" onClick={() => handleSort('name')}>Nama Kelas <SortIcon field="name"/></th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase cursor-pointer hover:bg-gray-100" onClick={() => handleSort('grade_level')}>Tingkat <SortIcon field="grade_level"/></th>
                                {isYayasan && <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Unit Sekolah</th>}
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Wali Kelas</th>
                                <th className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase">Aksi</th>
                            </tr>
                        </thead>
                        <tbody className="bg-white divide-y divide-gray-200">
                            {classrooms.data.map((cls) => (
                                <tr key={cls.id} className="hover:bg-gray-50">
                                    <td className="px-6 py-4 text-sm font-bold text-gray-900">{cls.name}</td>
                                    <td className="px-6 py-4"><span className="bg-indigo-100 text-indigo-700 text-xs px-2 py-1 rounded-full font-bold border border-indigo-200">Level {cls.grade_level}</span></td>
                                    {isYayasan && <td className="px-6 py-4 text-sm text-gray-600">{cls.school?.name}</td>}
                                    <td className="px-6 py-4 text-sm text-gray-600">
                                        {cls.teacher ? <div className="flex items-center gap-2"><FaChalkboardTeacher className="text-gray-400"/>{cls.teacher.name}</div> : <span className="text-red-400 italic text-xs">Belum diset</span>}
                                    </td>
                                    <td className="px-6 py-4 text-center">
                                        <button onClick={() => openEditModal(cls)} className="text-indigo-600 hover:text-indigo-900 mx-2"><FaEdit size={16}/></button>
                                        <button onClick={() => handleDelete(cls.id)} className="text-red-600 hover:text-red-900 mx-2"><FaTrash size={16}/></button>
                                    </td>
                                </tr>
                            ))}
                            {classrooms.data.length === 0 && <tr><td colSpan={isYayasan ? 5 : 4} className="text-center p-8 text-gray-500 italic">Data tidak ditemukan.</td></tr>}
                        </tbody>
                    </table>
                </div>

                {/* PAGINATION */}
                {classrooms.links && classrooms.links.length > 3 && (
                    <div className="p-4 border-t border-gray-200 flex gap-1 justify-center flex-wrap bg-white">
                        {classrooms.links.map((link, index) => {
                            const isPrevious =
                                link.label === "Previous" || link.label === "pagination.previous";
                            const isNext =
                                link.label === "Next" || link.label === "pagination.next";

                            return (
                                <button
                                    key={index}
                                    onClick={() =>
                                        link.url &&
                                        router.get(link.url, {
                                            search,
                                            sort: currentSort,
                                            direction: currentDirection,
                                        })
                                    }
                                    disabled={!link.url}
                                    className={`px-3 py-2 rounded-md text-sm flex items-center justify-center transition-colors
                                        ${
                                            link.active
                                                ? "bg-indigo-600 text-white shadow"
                                                : "bg-white border border-gray-300 text-gray-700 hover:bg-gray-50"
                                        }
                                        ${!link.url && "opacity-50 cursor-not-allowed"}
                                    `}
                                >
                                    {isPrevious ? (
                                        <FaChevronLeft />
                                    ) : isNext ? (
                                        <FaChevronRight />
                                    ) : (
                                        <span
                                            dangerouslySetInnerHTML={{ __html: link.label }}
                                        />
                                    )}
                                </button>
                            );
                        })}
                    </div>
                )}

            </div>

            {/* MODAL FORM */}
            <Modal show={showModal} onClose={closeModal}>
                <div className="p-6">
                    <div className="flex justify-between items-center mb-4 pb-4 border-b">
                        <h2 className="text-lg font-medium text-gray-900">{isEditing ? 'Edit Data Kelas' : 'Tambah Kelas Baru'}</h2>
                        {!isEditing && <span className="text-xs bg-green-100 text-green-800 px-2 py-1 rounded font-bold border border-green-200">{activeYearName}</span>}
                    </div>

                    <form onSubmit={submit} className="space-y-4">
                        {isYayasan && (
                            <div>
                                <InputLabel value="Unit Sekolah" />
                                <select className="w-full border-gray-300 rounded mt-1 shadow-sm focus:ring-indigo-500" value={data.school_id} onChange={e => setData(prev => ({ ...prev, school_id: e.target.value, teacher_id: '' }))} disabled={isEditing}>
                                    <option value="">-- Pilih Sekolah --</option>
                                    {schools.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
                                </select>
                                <InputError message={errors.school_id} className="mt-1" />
                            </div>
                        )}

                        <div className="grid grid-cols-2 gap-4">
                            <div>
                                <InputLabel value="Nama Kelas" />
                                <TextInput className="w-full mt-1" value={data.name} onChange={e => setData('name', e.target.value)} placeholder="Contoh: VII A" required />
                                <InputError message={errors.name} className="mt-1" />
                            </div>
                            <div>
                                <InputLabel value="Tingkat (Angka)" />
                                <TextInput type="number" className="w-full mt-1" value={data.grade_level} onChange={e => setData('grade_level', e.target.value)} placeholder="7" required />
                                <InputError message={errors.grade_level} className="mt-1" />
                            </div>
                        </div>

                        {/* --- DROPDOWN WALI KELAS DENGAN FILTER 'TAKEN' --- */}
                        <div>
                            <InputLabel value="Wali Kelas" />
                            <select 
                                className={`w-full border-gray-300 rounded mt-1 shadow-sm focus:ring-indigo-500 ${!data.school_id ? 'bg-gray-100' : ''}`}
                                value={data.teacher_id}
                                onChange={e => setData('teacher_id', e.target.value)}
                                disabled={!data.school_id}
                            >
                                <option value="">-- Pilih Wali Kelas --</option>
                                {filteredTeachers.length > 0 ? (
                                    filteredTeachers.map(t => {
                                        // Cek apakah guru ini sudah diambil?
                                        const isTaken = takenTeacherIds.includes(t.id);
                                        // Cek apakah ini guru yang SEDANG menjabat di kelas ini (saat edit)?
                                        const isCurrent = t.id === currentEditingTeacherId;
                                        
                                        // Guru disable jika: Sudah diambil DAN Bukan guru saat ini
                                        const isDisabled = isTaken && !isCurrent;

                                        return (
                                            <option 
                                                key={t.id} 
                                                value={t.id} 
                                                disabled={isDisabled}
                                                className={isDisabled ? 'text-gray-400 bg-gray-100' : ''}
                                            >
                                                {t.name} {isDisabled ? '(Sudah jadi wali kelas)' : ''}
                                            </option>
                                        );
                                    })
                                ) : (
                                    <option disabled>{data.school_id ? 'Tidak ada data guru' : 'Pilih sekolah dahulu'}</option>
                                )}
                            </select>
                            <InputError message={errors.teacher_id} className="mt-1" />
                        </div>

                        <div className="flex justify-end gap-3 mt-6 pt-4 border-t">
                            <SecondaryButton onClick={closeModal}>Batal</SecondaryButton>
                            <PrimaryButton disabled={processing}>Simpan</PrimaryButton>
                        </div>
                    </form>
                </div>
            </Modal>
        </AuthenticatedLayout>
    );
}