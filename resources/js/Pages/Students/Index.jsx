import { useState, useEffect } from 'react';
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
    FaEdit, FaTrash, FaPlus, FaUserGraduate, FaSearch, 
    FaIdCard, FaRedo, FaPrint, FaCheckCircle, FaTimesCircle, 
    FaUpload, FaDownload, FaCheckSquare, FaChevronLeft, FaChevronRight,
    FaWhatsapp 
} from 'react-icons/fa';
import Swal from 'sweetalert2';

export default function StudentIndex({ students, schools, classrooms, filters }) {
    const { auth } = usePage().props;
    const isYayasan = auth.user.role === 'yayasan';

    // --- STATE MANAGEMENT ---
    const [search, setSearch] = useState(filters.search || '');
    const [filterClass, setFilterClass] = useState(filters.classroom_id || '');
    const [filterSchool, setFilterSchool] = useState(filters.school_id || '');

    const [showModal, setShowModal] = useState(false);
    const [isEditing, setIsEditing] = useState(false);
    const [showImportModal, setShowImportModal] = useState(false);

    // State untuk Bulk Delete (Hapus Masal)
    const [selectedIds, setSelectedIds] = useState([]);

    // --- FORM DATA (UPDATED) ---
    // [FIX] Menambahkan parent_phone ke useForm
    const { data, setData, post, processing, errors, reset, clearErrors } = useForm({
        id: '',
        school_id: isYayasan ? '' : auth.user.school_id,
        classroom_id: '',
        name: '', nisn: '', nis: '', gender: 'L', 
        phone: '', 
        parent_phone: '', // <--- NEW FIELD
        address: '', photo: null, _method: 'POST' 
    });

    const classroomOptions = classrooms.map(c => ({ value: c.id, label: c.name }));

    // Reset seleksi ketika pindah halaman/filter berubah
    useEffect(() => {
        setSelectedIds([]);
    }, [students.data]);

    // --- LOGIKA BULK DELETE ---
    const handleSelectAll = (e) => {
        if (e.target.checked) {
            const allIds = students.data.map(s => s.id);
            setSelectedIds(allIds);
        } else {
            setSelectedIds([]);
        }
    };

    const handleSelectOne = (id) => {
        if (selectedIds.includes(id)) {
            setSelectedIds(selectedIds.filter(itemId => itemId !== id));
        } else {
            setSelectedIds([...selectedIds, id]);
        }
    };

    const handleBulkDelete = () => {
        Swal.fire({
            title: `Hapus ${selectedIds.length} Siswa?`, 
            text: "Data yang dihapus tidak dapat dikembalikan (Termasuk Nilai & Absensi).", 
            icon: 'warning', 
            showCancelButton: true, 
            confirmButtonColor: '#d33', 
            confirmButtonText: 'Ya, Hapus Semua!',
            cancelButtonText: 'Batal'
        }).then((res) => { 
            if(res.isConfirmed) {
                router.post(route('students.bulk-destroy'), { 
                    ids: selectedIds 
                }, {
                    onSuccess: () => {
                        setSelectedIds([]);
                        Swal.fire('Terhapus!', 'Data siswa berhasil dihapus.', 'success');
                    }
                }); 
            }
        });
    };

    // --- HANDLERS LAINNYA ---

    const submit = (e) => {
        e.preventDefault();
        const routeName = isEditing ? 'students.update' : 'students.store';
        const routeParam = isEditing ? data.id : undefined;
        post(route(routeName, routeParam), { onSuccess: () => closeModal() });
    };

    const handleSearch = (e) => {
        e.preventDefault();
        router.get(route('students.index'), { search, classroom_id: filterClass, school_id: filterSchool }, { preserveState: true });
    };

    const handleExport = () => {
        const url = route('students.export', { school_id: isYayasan ? filterSchool : undefined, classroom_id: filterClass });
        window.open(url, '_blank');
    };

    const handleBulkPrint = () => {
        if (!filterClass) {
            Swal.fire('Pilih Kelas Dulu', 'Silakan filter data berdasarkan kelas untuk mencetak massal.', 'info');
            return;
        }
        const url = route('students.print-bulk', { classroom_id: filterClass });
        window.open(url, '_blank');
    };

    const regenerateQr = (student) => {
        Swal.fire({
            title: 'Reset QR Code?',
            text: "QR Code lama tidak akan berfungsi lagi.",
            icon: 'warning',
            showCancelButton: true,
            confirmButtonText: 'Ya, Reset!',
        }).then((result) => {
            if (result.isConfirmed) {
                router.post(route('students.regenerate-qr', student.id), {}, {
                    onSuccess: () => Swal.fire('Berhasil', 'QR Code diperbarui', 'success')
                });
            }
        });
    };

    const deleteStudent = (student) => {
        Swal.fire({
            title: 'Hapus Siswa?', 
            text: `${student.name} akan dihapus permanen.`, 
            icon: 'warning', 
            showCancelButton: true, 
            confirmButtonColor: '#d33', 
            confirmButtonText: 'Ya, Hapus'
        }).then((res) => { 
            if(res.isConfirmed) router.delete(route('students.destroy', student.id)); 
        });
    };

    // --- MODAL CONTROLS (UPDATED) ---

    const openCreateModal = () => {
        setIsEditing(false);
        // [FIX] Reset parent_phone
        setData({ 
            id: '', school_id: isYayasan ? '' : auth.user.school_id, classroom_id: filterClass || '', 
            name: '', nisn: '', nis: '', gender: 'L', 
            phone: '', parent_phone: '', // Reset field baru
            address: '', photo: null, _method: 'POST' 
        });
        clearErrors();
        setShowModal(true);
    };

    const openEditModal = (student) => {
        setIsEditing(true);
        // [FIX] Load parent_phone dari data siswa
        setData({
            id: student.id, school_id: student.school_id, classroom_id: student.classroom_id, 
            name: student.name, nisn: student.nisn, nis: student.nis || '',
            gender: student.gender, 
            phone: student.phone || '', 
            parent_phone: student.parent_phone || '', // Load data existing
            address: student.address || '', photo: null, _method: 'PUT'
        });
        clearErrors();
        setShowModal(true);
    };

    const closeModal = () => { setShowModal(false); reset(); };

    return (
        <AuthenticatedLayout header={<h2 className="font-semibold text-xl text-gray-800">Data Siswa</h2>}>
            <Head title="Data Siswa" />

            <div className="bg-white overflow-hidden shadow-sm sm:rounded-lg mt-6 relative">
                
                {/* FLOATING BULK ACTION */}
                {selectedIds.length > 0 && (
                    <div className="absolute top-0 left-0 right-0 z-20 bg-red-50 p-4 border-b border-red-200 flex justify-between items-center animate-fade-in-down">
                        <div className="flex items-center gap-2 text-red-700 font-bold">
                            <FaCheckSquare /> {selectedIds.length} Siswa Dipilih
                        </div>
                        <button 
                            onClick={handleBulkDelete}
                            className="bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded shadow-sm text-sm font-bold flex items-center gap-2 transition"
                        >
                            <FaTrash /> Hapus Terpilih
                        </button>
                    </div>
                )}

                {/* HEADER & ACTIONS */}
                <div className={`p-6 border-b border-gray-200 flex flex-col md:flex-row justify-between items-center gap-4 ${selectedIds.length > 0 ? 'mt-14' : ''}`}>
                    <div className="text-gray-600 text-sm">
                        Total Siswa: <span className="font-bold">{students.total}</span>
                    </div>
                    
                    <div className="flex flex-wrap gap-2 justify-end">
                        <button onClick={handleExport} className="flex items-center gap-2 px-3 py-2 bg-green-600 hover:bg-green-700 text-white rounded text-xs font-bold transition shadow-sm">
                            <FaDownload /> Export
                        </button>
                        <button onClick={() => setShowImportModal(true)} className="flex items-center gap-2 px-3 py-2 bg-teal-600 hover:bg-teal-700 text-white rounded text-xs font-bold transition shadow-sm">
                            <FaUpload /> Import
                        </button>
                        
                        {filterClass && (
                            <button 
                                onClick={handleBulkPrint} 
                                className="inline-flex items-center px-4 py-2 bg-purple-600 border border-transparent rounded-md font-semibold text-xs text-white uppercase tracking-widest hover:bg-purple-700 transition shadow-sm"
                                title="Cetak Kartu Seluruh Siswa di Kelas Ini"
                            >
                                <FaPrint className="mr-2"/> Cetak ID Kelas
                            </button>
                        )}
                        
                        <PrimaryButton onClick={openCreateModal} className="gap-2"><FaPlus /> Tambah</PrimaryButton>
                    </div>
                </div>

                {/* FILTER BAR */}
                <div className="p-6 bg-gray-50 flex flex-wrap gap-4 items-center justify-between border-b border-gray-200">
                     <div className="flex flex-wrap gap-2 w-full md:w-auto">
                        {isYayasan && (
                            <select 
                                className="border-gray-300 rounded text-sm shadow-sm focus:ring-indigo-500"
                                value={filterSchool}
                                onChange={e => {
                                    setFilterSchool(e.target.value);
                                    setFilterClass('');
                                    router.get(route('students.index'), { search, school_id: e.target.value, classroom_id: '' }, { preserveState: true });
                                }}
                            >
                                <option value="">Semua Sekolah</option>
                                {schools.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
                            </select>
                        )}
                        <select 
                            className="border-gray-300 rounded text-sm shadow-sm focus:ring-indigo-500 min-w-[200px]" 
                            value={filterClass} 
                            onChange={e => {
                                setFilterClass(e.target.value);
                                router.get(route('students.index'), { search, classroom_id: e.target.value, school_id: filterSchool }, { preserveState: true });
                            }}
                        >
                            <option value="">-- Semua Kelas --</option>
                            {classrooms.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                        </select>
                     </div>
                     <div className="flex gap-2 w-full md:w-auto">
                        <form onSubmit={handleSearch} className="flex gap-2 w-full">
                            <TextInput placeholder="Cari Nama / NISN..." value={search} onChange={e => setSearch(e.target.value)} className="text-sm w-full md:w-64" />
                            <SecondaryButton type="submit"><FaSearch/></SecondaryButton>
                        </form>
                     </div>
                </div>

                {/* === TABEL DATA === */}
                <div className="overflow-x-auto">
                    <table className="min-w-full divide-y divide-gray-200">
                        <thead className="bg-gray-50">
                            <tr>
                                <th className="px-6 py-3 text-left w-10">
                                    <input 
                                        type="checkbox" 
                                        className="rounded border-gray-300 text-indigo-600 shadow-sm focus:border-indigo-300 focus:ring focus:ring-indigo-200 focus:ring-opacity-50 cursor-pointer"
                                        onChange={handleSelectAll}
                                        checked={students.data.length > 0 && selectedIds.length === students.data.length}
                                    />
                                </th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Siswa</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Kelas</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Identitas & QR</th>
                                <th className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase">Aksi</th>
                            </tr>
                        </thead>
                        <tbody className="bg-white divide-y divide-gray-200">
                            {students.data.map((student) => (
                                <tr key={student.id} className={`hover:bg-gray-50 transition-colors ${selectedIds.includes(student.id) ? 'bg-blue-50' : ''}`}>
                                    <td className="px-6 py-4">
                                        <input 
                                            type="checkbox" 
                                            className="rounded border-gray-300 text-indigo-600 shadow-sm focus:border-indigo-300 focus:ring focus:ring-indigo-200 focus:ring-opacity-50 cursor-pointer"
                                            onChange={() => handleSelectOne(student.id)}
                                            checked={selectedIds.includes(student.id)}
                                        />
                                    </td>
                                    <td className="px-6 py-4">
                                        <div className="flex items-center">
                                            <div className="flex-shrink-0 h-10 w-10 rounded-full overflow-hidden bg-gray-200 border border-gray-300">
                                                {student.photo ? (
                                                    <img src={`/storage/${student.photo}`} className="h-full w-full object-cover"/>
                                                ) : <div className="flex items-center justify-center h-full text-gray-400"><FaUserGraduate /></div>}
                                            </div>
                                            <div className="ml-4">
                                                <div className="text-sm font-medium text-gray-900">{student.name}</div>
                                                <div className="text-xs text-gray-500">{student.school?.name}</div>
                                            </div>
                                        </div>
                                    </td>
                                    <td className="px-6 py-4">
                                        <span className={`text-xs px-2 py-1 rounded-full font-bold ${student.classroom ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-500'}`}>
                                            {student.classroom?.name || 'Belum Masuk Kelas'}
                                        </span>
                                    </td>
                                    <td className="px-6 py-4 text-sm text-gray-600">
                                        <div className="font-mono font-bold text-gray-800">{student.nisn}</div>
                                        <div className="text-xs mt-1 flex items-center gap-1">
                                            {student.qr_code ? (
                                                <span className="text-green-600 flex items-center gap-1 font-semibold"><FaCheckCircle className="text-xs"/> Ready</span>
                                            ) : (
                                                <span className="text-red-500 flex items-center gap-1 font-semibold"><FaTimesCircle className="text-xs"/> Missing</span>
                                            )}
                                        </div>
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap text-center text-sm font-medium">
                                        <div className="flex justify-center gap-2">
                                            <a href={route('students.print-card', student.id)} target="_blank" className="text-purple-600 hover:text-purple-900 p-2 bg-purple-50 rounded-full hover:bg-purple-100 transition" title="Cetak ID"><FaIdCard /></a>
                                            <button onClick={() => regenerateQr(student)} className="text-orange-600 hover:text-orange-900 p-2 bg-orange-50 rounded-full hover:bg-orange-100 transition" title="Reset QR"><FaRedo /></button>
                                            <button onClick={() => router.get(route('students.show', student.id))} className="text-gray-600 hover:text-gray-900 p-2 bg-gray-50 rounded-full hover:bg-gray-200 transition" title="Detail"><FaSearch /></button>
                                            <button onClick={() => openEditModal(student)} className="text-blue-600 hover:text-blue-900 p-2 bg-blue-50 rounded-full hover:bg-blue-100 transition" title="Edit"><FaEdit /></button>
                                            <button onClick={() => deleteStudent(student)} className="text-red-600 hover:text-red-900 p-2 bg-red-50 rounded-full hover:bg-red-100 transition" title="Hapus"><FaTrash /></button>
                                        </div>
                                    </td>
                                </tr>
                            ))}
                            {students.data.length === 0 && (
                                <tr><td colSpan="5" className="text-center p-8 text-gray-500 italic">Data siswa tidak ditemukan.</td></tr>
                            )}
                        </tbody>
                    </table>
                </div>
                
                {/* --- PAGINATION --- */}
                {students.links && students.links.length > 3 && (
                    <div className="p-4 border-t border-gray-200 flex gap-1 justify-center flex-wrap bg-gray-50">
                        {students.links.map((link, index) => {
                            let label = link.label;
                            const strLabel = String(label).toLowerCase();

                            if (strLabel.includes('previous') || strLabel.includes('laquo')) label = <FaChevronLeft className="w-3 h-3" />;
                            else if (strLabel.includes('next') || strLabel.includes('raquo')) label = <FaChevronRight className="w-3 h-3" />;
                            else label = <span dangerouslySetInnerHTML={{ __html: link.label }} />;

                            return (
                                <button
                                    key={index}
                                    onClick={() => link.url && router.get(link.url)}
                                    disabled={!link.url || link.active}
                                    className={`px-3 py-1.5 rounded text-sm flex items-center justify-center transition-colors 
                                        ${link.active ? 'bg-indigo-600 text-white shadow' : 'bg-white border border-gray-300 text-gray-700 hover:bg-gray-50'} 
                                        ${!link.url ? 'opacity-50 cursor-not-allowed' : ''}
                                    `}
                                >
                                    {label}
                                </button>
                            );
                        })}
                    </div>
                )}
            </div>

            {/* MODAL FORM (Create/Edit) */}
            <Modal show={showModal} onClose={closeModal}>
                <div className="p-6">
                    <h2 className="text-lg font-medium text-gray-900 mb-4 border-b pb-2">{isEditing ? 'Edit Data Siswa' : 'Tambah Siswa Baru'}</h2>
                    <form onSubmit={submit} className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div className="col-span-2">
                            <InputLabel value="Kelas" />
                            <Select
                                options={classroomOptions}
                                value={classroomOptions.find(opt => opt.value === data.classroom_id)}
                                onChange={(val) => setData('classroom_id', val ? val.value : '')}
                                placeholder="-- Cari / Pilih Kelas --"
                                isClearable
                                isSearchable
                                className="mt-1"
                                styles={{ control: (base) => ({ ...base, borderColor: '#d1d5db', borderRadius: '0.375rem', fontSize: '0.875rem' }) }}
                            />
                            <InputError message={errors.classroom_id} className="mt-1"/>
                        </div>
                        <div className="col-span-2">
                            <InputLabel value="Nama Lengkap" />
                            <TextInput className="w-full mt-1" value={data.name} onChange={e => setData('name', e.target.value)} required />
                            <InputError message={errors.name} className="mt-1"/>
                        </div>
                        <div>
                            <InputLabel value="NISN" />
                            <TextInput className="w-full mt-1" value={data.nisn} onChange={e => setData('nisn', e.target.value)} required />
                            <InputError message={errors.nisn} className="mt-1"/>
                        </div>
                        <div>
                            <InputLabel value="NIS Lokal" />
                            <TextInput className="w-full mt-1" value={data.nis} onChange={e => setData('nis', e.target.value)} />
                        </div>
                        <div>
                            <InputLabel value="Jenis Kelamin" />
                            <select className="w-full border-gray-300 rounded mt-1 shadow-sm focus:ring-indigo-500" value={data.gender} onChange={e => setData('gender', e.target.value)}>
                                <option value="L">Laki-laki</option>
                                <option value="P">Perempuan</option>
                            </select>
                        </div>
                        
                        {/* [UPDATE] Field Nomor HP dipisah agar jelas */}
                        <div>
                            <InputLabel value="No. HP Siswa" />
                            <TextInput className="w-full mt-1" value={data.phone} onChange={e => setData('phone', e.target.value)} placeholder="08..." />
                        </div>
                        
                        {/* [BARU] Input khusus untuk WA Notifikasi */}
                        <div className="bg-green-50 p-2 rounded border border-green-200">
                            <InputLabel value="No. HP Ortu (Notif WA)" className="flex items-center gap-1 text-green-800 font-bold" />
                            <div className="flex items-center gap-2 mt-1">
                                <FaWhatsapp className="text-green-600 text-lg" />
                                <TextInput 
                                    className="w-full border-green-300 focus:border-green-500 focus:ring-green-500" 
                                    value={data.parent_phone} 
                                    onChange={e => setData('parent_phone', e.target.value)} 
                                    placeholder="0812..." 
                                />
                            </div>
                            <p className="text-[10px] text-green-600 mt-1">*Wajib diisi agar notifikasi masuk/pulang terkirim.</p>
                        </div>

                        <div className="col-span-2">
                            <InputLabel value="Alamat Lengkap" />
                            <textarea className="w-full border-gray-300 rounded mt-1 shadow-sm focus:ring-indigo-500" rows="2" value={data.address} onChange={e => setData('address', e.target.value)}></textarea>
                        </div>
                        <div className="col-span-2 flex justify-end gap-3 mt-4 pt-4 border-t border-gray-100">
                            <SecondaryButton onClick={closeModal}>Batal</SecondaryButton>
                            <PrimaryButton disabled={processing}>Simpan Data</PrimaryButton>
                        </div>
                    </form>
                </div>
            </Modal>

            {/* IMPORT MODAL */}
            <ImportModal show={showImportModal} onClose={() => setShowImportModal(false)} title="Import Data Siswa" routeName="students.import" schools={schools} isYayasan={isYayasan} sampleLink="/template/template_siswa.xlsx" />

        </AuthenticatedLayout>
    );
}