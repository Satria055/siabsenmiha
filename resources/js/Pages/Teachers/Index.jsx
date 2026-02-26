import { useState } from 'react';
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, useForm, router, usePage } from '@inertiajs/react';
import Modal from '@/Components/Modal';
import ImportModal from '@/Components/ImportModal';
import InputLabel from '@/Components/InputLabel';
import TextInput from '@/Components/TextInput';
import InputError from '@/Components/InputError';
import SecondaryButton from '@/Components/SecondaryButton';
import PrimaryButton from '@/Components/PrimaryButton';
import Select from 'react-select'; 
import { 
    FaEdit, FaTrash, FaPlus, FaUserTie, FaIdCard, FaEye, FaSearch,
    FaFileExcel, FaUpload, FaDownload, FaChevronLeft, FaChevronRight, FaBuilding
} from 'react-icons/fa';
import Swal from 'sweetalert2';

export default function TeacherIndex({ teachers, schools, masterSubjects, workShifts, filters }) {
    const { auth } = usePage().props;
    const isYayasan = auth.user.role === 'yayasan';

    // --- STATE MANAGEMENT ---
    const [showModal, setShowModal] = useState(false);
    const [isEditing, setIsEditing] = useState(false);
    const [showImportModal, setShowImportModal] = useState(false);
    
    const [search, setSearch] = useState(filters.search || '');
    const [roleFilter, setRoleFilter] = useState(filters.role || '');
    const [schoolFilter, setSchoolFilter] = useState(filters.school_id || '');
    
    // --- FORM DATA ---
    const { data, setData, post, processing, errors, reset, clearErrors } = useForm({
        id: '', name: '', username: '', email: '', password: '', nipy: '',
        school_id: isYayasan ? '' : auth.user.school_id, // Default ke sekolah admin
        assigned_schools: [], 
        work_shift_id: '', role: 'guru', subjects: [],
        photo: null, _method: 'POST'
    });

    const schoolOptions = schools.map(s => ({ value: s.id, label: s.name }));

    // --- HANDLERS ---

    const onSchoolFilterChange = (e) => {
        const val = e.target.value;
        setSchoolFilter(val);
        router.get(route('teachers.index'), { 
            search, role: roleFilter, school_id: val 
        }, { preserveState: true, replace: true });
    };

    const handleSearch = (e) => {
        e.preventDefault();
        router.get(route('teachers.index'), { 
            search, role: roleFilter, school_id: schoolFilter 
        }, { preserveState: true, replace: true });
    };

    const onRoleFilterChange = (e) => {
        const val = e.target.value;
        setRoleFilter(val);
        router.get(route('teachers.index'), { 
            search, role: val, school_id: schoolFilter 
        }, { preserveState: true, replace: true });
    };

    const handleExport = () => {
        const url = route('teachers.export', { 
            school_id: isYayasan ? schoolFilter : undefined 
        });
        window.open(url, '_blank');
    };

    // --- MODAL & FORM ACTIONS ---

    const openCreateModal = () => {
        setIsEditing(false);
        setData({ 
            id: '', name: '', username: '', email: '', password: '', nipy: '', 
            school_id: isYayasan ? '' : auth.user.school_id, 
            assigned_schools: [], 
            role: 'guru', work_shift_id: '', subjects: [], 
            photo: null, _method: 'POST'
        });
        clearErrors();
        setShowModal(true);
    };

    const openEditModal = (teacher) => {
        setIsEditing(true);
        const currentSubjectIds = teacher.subjects ? teacher.subjects.map(s => s.id) : [];
        const currentAssignedSchoolIds = teacher.schools ? teacher.schools.map(s => s.id) : [];

        setData({
            id: teacher.id, name: teacher.name, username: teacher.username || '', 
            email: teacher.email, password: '', nipy: teacher.nipy || '', 
            school_id: teacher.school_id || '', 
            assigned_schools: currentAssignedSchoolIds, 
            work_shift_id: teacher.work_shift_id || '', 
            role: teacher.role, subjects: currentSubjectIds, photo: null, _method: 'PUT'
        });
        clearErrors();
        setShowModal(true);
    };

    const closeModal = () => {
        setShowModal(false);
        reset();
    };

    const submit = (e) => {
        e.preventDefault();
        const routeName = isEditing ? 'teachers.update' : 'teachers.store';
        const routeParam = isEditing ? data.id : undefined;
        post(route(routeName, routeParam), { onSuccess: () => closeModal() });
    };

    const deleteTeacher = (teacher) => {
        Swal.fire({
            title: 'Hapus Pegawai?', text: `Data ${teacher.name} akan dihapus.`, icon: 'warning',
            showCancelButton: true, confirmButtonColor: '#d33', confirmButtonText: 'Ya, Hapus!'
        }).then((result) => {
            if (result.isConfirmed) router.delete(route('teachers.destroy', teacher.id));
        });
    };

    const handleSubjectChange = (e) => {
        const id = parseInt(e.target.value);
        if (e.target.checked) setData('subjects', [...data.subjects, id]);
        else setData('subjects', data.subjects.filter(sid => sid !== id));
    };

    // Filter shift agar hanya muncul shift milik sekolah terkait (atau semua jika yayasan pilih sekolah)
    const targetSchoolId = isYayasan ? data.school_id : auth.user.school_id;
    const filteredShifts = workShifts.filter(ws => !targetSchoolId || ws.school_id == targetSchoolId);

    return (
        <AuthenticatedLayout header={<h2 className="font-semibold text-xl text-gray-800 leading-tight">Data Guru & Pegawai</h2>}>
            <Head title="Data Guru" />

            <div className="bg-white overflow-hidden shadow-sm sm:rounded-lg mt-6">
                
                {/* --- HEADER ACTIONS --- */}
                <div className="p-6 border-b border-gray-200 flex flex-col md:flex-row justify-between items-center gap-4">
                    <div className="text-gray-600 text-sm">
                        Total Pegawai: <span className="font-bold">{teachers.total}</span>
                    </div>
                    
                    <div className="flex flex-wrap gap-2 justify-end">
                        <button onClick={handleExport} className="flex items-center gap-2 px-3 py-2 bg-green-600 hover:bg-green-700 text-white rounded text-xs font-bold transition shadow-sm">
                            <FaDownload /> Export Excel
                        </button>
                        <button onClick={() => setShowImportModal(true)} className="flex items-center gap-2 px-3 py-2 bg-teal-600 hover:bg-teal-700 text-white rounded text-xs font-bold transition shadow-sm">
                            <FaUpload /> Import Excel
                        </button>

                        <PrimaryButton onClick={openCreateModal} className="gap-2">
                            <FaPlus /> Tambah Pegawai
                        </PrimaryButton>
                    </div>
                </div>
                
                {/* --- FILTER BAR --- */}
                <div className="p-6 border-b border-gray-200 flex flex-col md:flex-row justify-between items-center gap-4 bg-gray-50">
                    <div className="flex flex-wrap items-center gap-2 w-full md:w-auto">
                        {isYayasan && (
                            <select value={schoolFilter} onChange={onSchoolFilterChange} className="border-gray-300 rounded-md shadow-sm text-sm focus:ring-indigo-500">
                                <option value="">Semua Unit Sekolah</option>
                                {schools.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
                            </select>
                        )}
                        <select value={roleFilter} onChange={onRoleFilterChange} className="border-gray-300 rounded-md shadow-sm text-sm focus:ring-indigo-500">
                            <option value="">Semua Jabatan</option>
                            <option value="guru">Guru</option>
                            <option value="staff">Staff TU / Yayasan</option>
                            <option value="admin_sekolah">Admin Sekolah</option>
                        </select>
                    </div>
                    <form onSubmit={handleSearch} className="flex gap-2 w-full md:w-auto">
                        <TextInput type="text" className="w-full text-sm" placeholder="Cari Nama / NIPY..." value={search} onChange={(e) => setSearch(e.target.value)} />
                        <SecondaryButton type="submit"><FaSearch /></SecondaryButton>
                    </form>
                </div>

                {/* --- TABLE DATA --- */}
                <div className="overflow-x-auto">
                    <table className="min-w-full divide-y divide-gray-200">
                        <thead className="bg-gray-50">
                            <tr>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Nama & NIPY</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Unit Sekolah</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Jabatan & Shift</th>
                                <th className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase">Aksi</th>
                            </tr>
                        </thead>
                        <tbody className="bg-white divide-y divide-gray-200">
                            {teachers.data.map((t) => (
                                <tr key={t.id} className="hover:bg-gray-50">
                                    <td className="px-6 py-4 flex items-center">
                                        <div className="h-10 w-10 rounded-full bg-gray-100 overflow-hidden border shrink-0">
                                            {t.photo ? <img src={`/storage/${t.photo}`} className="h-full w-full object-cover"/> : <FaUserTie className="text-lg text-gray-400 m-auto mt-2"/>}
                                        </div>
                                        <div className="ml-4">
                                            <div className="text-sm font-medium text-gray-900">{t.name}</div>
                                            <div className="text-xs text-gray-500"><FaIdCard className="inline mr-1"/>{t.nipy || '-'}</div>
                                        </div>
                                    </td>
                                    <td className="px-6 py-4 text-sm text-gray-600">
                                        <div className="font-bold">{t.school?.name || <span className="text-red-500 italic">No Unit</span>}</div>
                                        {t.schools && t.schools.length > 1 && (
                                            <div className="text-xs text-indigo-600 mt-1 flex items-center gap-1">
                                                <FaBuilding /> +{t.schools.length - 1} Sekolah Lain
                                            </div>
                                        )}
                                    </td>
                                    <td className="px-6 py-4 text-sm">
                                        <span className={`px-2 py-0.5 rounded text-xs font-bold block w-fit mb-1 ${
                                            t.role === 'admin_sekolah' ? 'bg-red-100 text-red-700' : 
                                            t.role === 'staff' ? 'bg-green-100 text-green-700' : 'bg-blue-100 text-blue-700'
                                        }`}>
                                            {t.role.toUpperCase()}
                                        </span>
                                        {t.work_shift ? (
                                            <span className="text-xs text-gray-500">Shift: {t.work_shift.name}</span>
                                        ) : <span className="text-xs text-yellow-600">Non-Shift</span>}
                                    </td>
                                    <td className="px-6 py-4 text-center">
                                        <div className="flex justify-center items-center gap-2">
                                            <button onClick={() => router.get(route('teachers.show', t.id))} className="text-blue-600 hover:text-blue-900 bg-blue-50 p-2 rounded-full transition" title="Detail"><FaEye/></button>
                                            <button onClick={() => openEditModal(t)} className="text-indigo-600 hover:text-indigo-900 bg-indigo-50 p-2 rounded-full transition" title="Edit"><FaEdit/></button>
                                            <button onClick={() => deleteTeacher(t)} className="text-red-600 hover:text-red-900 bg-red-50 p-2 rounded-full transition" title="Hapus"><FaTrash/></button>
                                        </div>
                                    </td>
                                </tr>
                            ))}
                            {teachers.data.length === 0 && (
                                <tr><td colSpan="4" className="text-center p-8 text-gray-500 italic">Data pegawai tidak ditemukan.</td></tr>
                            )}
                        </tbody>
                    </table>
                </div>

                {/* --- PAGINATION (CONSISTENT ARROWS) --- */}
                {teachers.links && teachers.links.length > 3 && (
                    <div className="p-4 border-t border-gray-200 flex gap-1 justify-center flex-wrap bg-gray-50">
                        {teachers.links.map((link, index) => {
                            let label = link.label;
                            // [FIX] Konsistensi Arrow Pagination
                            const strLabel = String(label).toLowerCase();

                            if (strLabel.includes('&laquo;') || strLabel.includes('previous')) {
                                label = <FaChevronLeft className="w-3 h-3" />;
                            } 
                            else if (strLabel.includes('&raquo;') || strLabel.includes('next')) {
                                label = <FaChevronRight className="w-3 h-3" />;
                            } 
                            else {
                                label = <span dangerouslySetInnerHTML={{ __html: link.label }}></span>;
                            }

                            return (
                                <button
                                    key={index}
                                    onClick={() => link.url && router.get(link.url, {}, { preserveState: true })}
                                    disabled={!link.url || link.active}
                                    className={`h-8 min-w-[2rem] px-3 rounded-md text-sm flex items-center justify-center transition
                                        ${link.active ? "bg-indigo-600 text-white" : "bg-white border border-gray-300 text-gray-700 hover:bg-gray-100"}
                                        ${!link.url && "opacity-50 cursor-not-allowed"}
                                    `}
                                >
                                    {label}
                                </button>
                            );
                        })}
                    </div>
                )}
            </div>

            {/* --- MODAL FORM CREATE/EDIT --- */}
            <Modal show={showModal} onClose={closeModal}>
                <div className="p-6">
                    <h2 className="text-lg font-medium text-gray-900 mb-4 border-b pb-2">{isEditing ? 'Edit Data Pegawai' : 'Tambah Pegawai'}</h2>
                    
                    <div className="max-h-[75vh] overflow-y-auto pr-2 custom-scrollbar">
                        <form onSubmit={submit} className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            
                            <div className="md:col-span-2">
                                <InputLabel value="Unit Sekolah Induk (Homebase)" />
                                {isYayasan ? (
                                    // Dropdown Hanya Untuk Yayasan
                                    <select className="mt-1 block w-full border-gray-300 rounded-md shadow-sm focus:ring-indigo-500" value={data.school_id} onChange={(e) => setData('school_id', e.target.value)} required>
                                        <option value="">-- Pilih Sekolah Utama --</option>
                                        {schools.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
                                    </select>
                                ) : (
                                    // Admin Sekolah: Tampilkan Nama Sekolah Saja (Read Only)
                                    <div className="mt-1 block w-full p-2 bg-gray-100 border border-gray-300 rounded-md text-gray-600 font-bold flex items-center gap-2">
                                        <FaBuilding className="text-gray-400" />
                                        {auth.user.school?.name || 'Sekolah Anda'}
                                    </div>
                                )}
                                <InputError message={errors.school_id} />
                            </div>

                            {/* Penugasan Sekolah Tambahan (Hanya Yayasan) */}
                            {isYayasan && (
                                <div className="md:col-span-2 p-4 bg-indigo-50 border border-indigo-100 rounded-lg">
                                    <InputLabel value="Penugasan Lintas Sekolah (Akses Tambahan)" className="mb-2 text-indigo-800" />
                                    <Select
                                        isMulti
                                        options={schoolOptions}
                                        value={schoolOptions.filter(opt => data.assigned_schools.includes(opt.value))}
                                        onChange={(selected) => setData('assigned_schools', selected ? selected.map(s => s.value) : [])}
                                        placeholder="Pilih sekolah tambahan..."
                                        className="text-sm"
                                        menuPortalTarget={document.body} 
                                        styles={{ menuPortal: (base) => ({ ...base, zIndex: 9999 }) }}
                                        menuPosition="fixed" 
                                    />
                                </div>
                            )}

                            <div className="md:col-span-2">
                                <InputLabel value="Jadwal Jam Kerja (Shift)" />
                                <select className="mt-1 block w-full border-gray-300 rounded-md shadow-sm focus:ring-indigo-500" value={data.work_shift_id} onChange={(e) => setData('work_shift_id', e.target.value)}>
                                    <option value="">-- Pilih Jam Kerja --</option>
                                    {filteredShifts.map(ws => (
                                        <option key={ws.id} value={ws.id}>{ws.name} ({ws.start_time.substring(0,5)} - {ws.end_time.substring(0,5)})</option>
                                    ))}
                                </select>
                                <InputError message={errors.work_shift_id} />
                            </div>

                            <div className="md:col-span-2">
                                <InputLabel value="Jabatan / Role" />
                                <select className="mt-1 block w-full border-gray-300 rounded-md bg-yellow-50 shadow-sm focus:ring-yellow-500" value={data.role} onChange={(e) => setData('role', e.target.value)} required>
                                    <option value="guru">Guru Pengajar (Wajib Absen & Mengajar)</option>
                                    <option value="staff">Staff TU / Yayasan (Hanya Absen)</option>
                                    <option value="admin_sekolah">Admin Sekolah</option>
                                </select>
                                <InputError message={errors.role} />
                            </div>

                            {/* Mapel (Hanya Guru) */}
                            {data.role === 'guru' && (
                                <div className="md:col-span-2 mb-2 border p-4 rounded-lg bg-gray-50">
                                    <InputLabel value="Mata Pelajaran (Centang)" className="mb-2" />
                                    <div className="grid grid-cols-2 gap-2 max-h-40 overflow-y-auto custom-scrollbar">
                                        {masterSubjects.length > 0 ? masterSubjects.map((subj) => (
                                            <div key={subj.id} className="flex items-center">
                                                <input type="checkbox" id={`subj_${subj.id}`} value={subj.id} checked={data.subjects.includes(subj.id)} onChange={handleSubjectChange} className="rounded text-indigo-600 focus:ring-indigo-500" />
                                                <label htmlFor={`subj_${subj.id}`} className="ml-2 text-sm">{subj.name}</label>
                                            </div>
                                        )) : <p className="text-xs text-gray-500 italic">Belum ada mapel di sekolah ini.</p>}
                                    </div>
                                </div>
                            )}

                            <div><InputLabel value="Nama Lengkap" /><TextInput className="w-full" value={data.name} onChange={e => setData('name', e.target.value)} required /></div>
                            <div><InputLabel value="NIPY" /><TextInput className="w-full" value={data.nipy} onChange={e => setData('nipy', e.target.value)} /></div>
                            <div><InputLabel value="Username" /><TextInput className="w-full" value={data.username} onChange={e => setData('username', e.target.value)} required /></div>
                            <div><InputLabel value="Email" /><TextInput type="email" className="w-full" value={data.email} onChange={e => setData('email', e.target.value)} required /></div>
                            
                            <div className="md:col-span-2">
                                <InputLabel value={isEditing ? "Password (Opsional)" : "Password"} />
                                <TextInput type="password" className="w-full" value={data.password} onChange={e => setData('password', e.target.value)} required={!isEditing} placeholder={isEditing ? "Kosongkan jika tidak diubah" : ""} />
                            </div>

                            <div className="md:col-span-2 flex justify-end gap-3 mt-4 pt-4 border-t border-gray-100">
                                <SecondaryButton onClick={closeModal}>Batal</SecondaryButton>
                                <PrimaryButton disabled={processing}>Simpan</PrimaryButton>
                            </div>
                        </form>
                    </div>
                </div>
            </Modal>

            {/* --- MODAL IMPORT EXCEL --- */}
            <ImportModal 
                show={showImportModal} 
                onClose={() => setShowImportModal(false)}
                title="Import Data Pegawai"
                routeName="teachers.import"
                schools={schools}
                isYayasan={isYayasan}
                sampleLink="/template/template_pegawai.xlsx"
            />
        </AuthenticatedLayout>
    );
}