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
    FaPlus, FaCheck, FaTimes, FaFileAlt, FaTrash, FaEdit, 
    FaCalendarAlt, FaUserTie, FaInfoCircle, FaSearch, FaFilter 
} from 'react-icons/fa';
import Swal from 'sweetalert2';
import Select from 'react-select'; // IMPORT LIBRARY PENCARIAN SELECT

export default function PermissionIndex({ permissions, filters, is_admin, teachers }) {
    const { auth } = usePage().props;
    const [showModal, setShowModal] = useState(false);
    const [isEditing, setIsEditing] = useState(false);

    // State Filter
    const [search, setSearch] = useState(filters.search || '');
    const [dateFilter, setDateFilter] = useState(filters.date || '');
    const [statusFilter, setStatusFilter] = useState(filters.status || '');

    // --- SETUP OPSI SELECT GURU (Format React-Select) ---
    const teacherOptions = teachers ? teachers.map(t => ({
        value: t.id,
        label: `${t.name} - ${t.nipy || 'Non NIPY'}`
    })) : [];

    // --- FORM DATA ---
    const { data, setData, post, processing, errors, reset, clearErrors } = useForm({
        id: '',
        user_id: '', 
        date: '',
        type: 'sakit',
        reason: '',
        status: 'pending',
        admin_note: '',
        proof_file: null,
        _method: 'POST'
    });

    // --- FUNGSI SEARCH / FILTER ---
    // Dipanggil saat tombol Search diklik atau Filter berubah
    const handleFilter = (e) => {
        if(e) e.preventDefault();
        router.get(route('permissions.index'), { 
            search: search,
            date: dateFilter,
            status: statusFilter
        }, { 
            preserveState: true, 
            replace: true 
        });
    };

    // --- HANDLER MODAL ---
    const openCreateModal = () => {
        setIsEditing(false);
        reset();
        setData({
            id: '', user_id: '', date: new Date().toISOString().split('T')[0],
            type: 'sakit', reason: '', status: is_admin ? 'approved' : 'pending', 
            admin_note: '', proof_file: null, _method: 'POST'
        });
        clearErrors();
        setShowModal(true);
    };

    const openEditModal = (perm) => {
        setIsEditing(true);
        setData({
            id: perm.id,
            user_id: perm.user_id,
            date: perm.date,
            type: perm.type,
            reason: perm.reason,
            status: perm.status,
            admin_note: perm.admin_note || '',
            proof_file: null, 
            _method: 'PUT' 
        });
        clearErrors();
        setShowModal(true);
    };

    const submitForm = (e) => {
        e.preventDefault();
        const url = isEditing ? route('permissions.update', data.id) : route('permissions.store');
        post(url, {
            onSuccess: () => {
                setShowModal(false);
                reset();
                Swal.fire('Berhasil', isEditing ? 'Data diperbarui' : 'Data disimpan', 'success');
            }
        });
    };

    // --- HANDLER LAINNYA ---
    const deletePermission = (id) => {
        Swal.fire({
            title: 'Hapus Data?', text: "Data akan dihapus permanen.", icon: 'warning',
            showCancelButton: true, confirmButtonColor: '#d33', confirmButtonText: 'Ya, Hapus!'
        }).then((result) => {
            if (result.isConfirmed) router.delete(route('permissions.destroy', id));
        });
    };

    const handleQuickApproval = (permission, status) => {
        const actionText = status === 'approved' ? 'Setujui' : 'Tolak';
        Swal.fire({
            title: `${actionText} Izin ini?`,
            text: status === 'rejected' ? 'Berikan alasan penolakan:' : 'Pastikan data valid.',
            icon: 'question',
            input: status === 'rejected' ? 'text' : undefined,
            showCancelButton: true,
            confirmButtonColor: status === 'approved' ? '#3085d6' : '#d33',
            confirmButtonText: `Ya, ${actionText}`,
            preConfirm: (inputValue) => inputValue
        }).then((result) => {
            if (result.isConfirmed) {
                const note = status === 'rejected' ? result.value : '';
                router.patch(route('permissions.updateStatus', permission.id), { status, admin_note: note }, {
                    onSuccess: () => Swal.fire('Berhasil', `Status diubah`, 'success')
                });
            }
        });
    };

    // Helper UI
    const getStatusBadge = (status) => {
        switch(status) {
            case 'approved': return <span className="bg-green-100 text-green-800 text-xs px-2 py-1 rounded-full font-bold flex items-center gap-1 w-fit border border-green-200"><FaCheck/> Disetujui</span>;
            case 'rejected': return <span className="bg-red-100 text-red-800 text-xs px-2 py-1 rounded-full font-bold flex items-center gap-1 w-fit border border-red-200"><FaTimes/> Ditolak</span>;
            default: return <span className="bg-yellow-100 text-yellow-800 text-xs px-2 py-1 rounded-full font-bold flex items-center gap-1 w-fit border border-yellow-200"><FaInfoCircle/> Menunggu</span>;
        }
    };

    const getTypeLabel = (type) => {
        const map = { 'sakit': 'Sakit (S)', 'izin': 'Izin (I)', 'cuti': 'Cuti (C)' };
        return map[type] || type.toUpperCase();
    };

    return (
        <AuthenticatedLayout header={<h2 className="font-semibold text-xl text-gray-800">Manajemen Izin & Cuti</h2>}>
            <Head title="Izin & Cuti" />

            <div className="bg-white overflow-hidden shadow-sm sm:rounded-lg mt-6">
                
                {/* 1. HEADER UTAMA */}
                <div className="p-6 border-b border-gray-200 flex flex-col md:flex-row justify-between items-center gap-4">
                    <div className="text-gray-600 text-sm">
                        Total Permintaan Izin: <span className="font-bold text-gray-900">{permissions.total}</span>
                    </div>
                    <PrimaryButton onClick={openCreateModal} className="gap-2">
                        <FaPlus /> {is_admin ? 'Input Izin Pegawai' : 'Ajukan Izin Baru'}
                    </PrimaryButton>
                </div>

                {/* 2. FILTER BAR (Background Abu-abu) */}
                <div className="p-6 border-b border-gray-200 flex flex-col md:flex-row justify-between items-center gap-4 bg-gray-50">
                    {/* Left: Filter Dropdowns */}
                    <div className="flex flex-wrap items-center gap-2 w-full md:w-auto">
                        <select 
                            className="border-gray-300 rounded text-sm w-full md:w-40 shadow-sm focus:ring-indigo-500"
                            value={statusFilter}
                            onChange={e => { setStatusFilter(e.target.value); handleFilter(); }} // Auto filter on change
                        >
                            <option value="">Semua Status</option>
                            <option value="pending">Menunggu</option>
                            <option value="approved">Disetujui</option>
                            <option value="rejected">Ditolak</option>
                        </select>

                        <input 
                            type="date" 
                            className="border-gray-300 rounded text-sm w-full md:w-auto shadow-sm focus:ring-indigo-500"
                            value={dateFilter}
                            onChange={e => { setDateFilter(e.target.value); handleFilter(); }} // Auto filter on change
                        />
                        
                        <SecondaryButton onClick={handleFilter} className="hidden md:inline-flex">
                            <FaFilter className="mr-1"/> Filter
                        </SecondaryButton>
                    </div>

                    {/* Right: Search */}
                    <div className="flex items-center gap-2 w-full md:w-auto">
                        <form onSubmit={handleFilter} className="flex gap-2 w-full">
                            <TextInput 
                                placeholder="Cari Nama Pegawai..." 
                                value={search}
                                onChange={e => setSearch(e.target.value)}
                                className="text-sm w-full md:w-64"
                            />
                            <SecondaryButton type="submit"><FaSearch/></SecondaryButton>
                        </form>
                    </div>
                </div>

                {/* 3. TABEL DATA (Full Width) */}
                <div className="overflow-x-auto">
                    <table className="min-w-full divide-y divide-gray-200">
                        <thead className="bg-gray-50">
                            <tr>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Tanggal & Tipe</th>
                                {is_admin && <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Nama Pegawai</th>}
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Alasan & Bukti</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Status</th>
                                <th className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase">Aksi</th>
                            </tr>
                        </thead>
                        <tbody className="bg-white divide-y divide-gray-200">
                            {permissions.data.map((perm) => (
                                <tr key={perm.id} className="hover:bg-gray-50">
                                    <td className="px-6 py-4 whitespace-nowrap">
                                        <div className="flex flex-col">
                                            <span className="font-bold text-gray-800 flex items-center gap-2 text-sm">
                                                <FaCalendarAlt className="text-gray-400"/> 
                                                {new Date(perm.date).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' })}
                                            </span>
                                            <span className={`mt-1 text-[10px] font-bold px-2 py-0.5 rounded w-fit uppercase tracking-wider ${perm.type === 'sakit' ? 'bg-red-50 text-red-600' : 'bg-blue-50 text-blue-600'}`}>
                                                {getTypeLabel(perm.type)}
                                            </span>
                                        </div>
                                    </td>
                                    
                                    {is_admin && (
                                        <td className="px-6 py-4 whitespace-nowrap">
                                            <div className="flex items-center">
                                                <div className="flex-shrink-0 h-8 w-8 bg-indigo-50 rounded-full flex items-center justify-center text-indigo-500 border border-indigo-100">
                                                    <FaUserTie />
                                                </div>
                                                <div className="ml-3">
                                                    <div className="text-sm font-medium text-gray-900">{perm.user.name}</div>
                                                    <div className="text-xs text-gray-500">{perm.school?.name}</div>
                                                </div>
                                            </div>
                                        </td>
                                    )}

                                    <td className="px-6 py-4">
                                        <div className="max-w-xs">
                                            <p className="text-sm text-gray-700 italic">"{perm.reason}"</p>
                                            {perm.admin_note && (
                                                <div className="mt-1 text-xs text-red-600 bg-red-50 p-1.5 rounded border border-red-100">
                                                    <strong>Note:</strong> {perm.admin_note}
                                                </div>
                                            )}
                                            {perm.proof_file && (
                                                <a href={`/storage/${perm.proof_file}`} target="_blank" className="inline-flex items-center gap-1 text-indigo-600 text-xs font-bold hover:underline mt-1 bg-indigo-50 px-2 py-0.5 rounded">
                                                    <FaFileAlt /> Lihat Bukti
                                                </a>
                                            )}
                                        </div>
                                    </td>

                                    <td className="px-6 py-4 whitespace-nowrap">
                                        {getStatusBadge(perm.status)}
                                    </td>

                                    <td className="px-6 py-4 whitespace-nowrap text-center text-sm font-medium">
                                        <div className="flex justify-center gap-2">
                                            {(is_admin || perm.status === 'pending') && (
                                                <button onClick={() => openEditModal(perm)} className="text-blue-600 hover:text-blue-800 p-2 hover:bg-blue-50 rounded-full transition" title="Edit">
                                                    <FaEdit size={16}/>
                                                </button>
                                            )}
                                            
                                            {/* TOMBOL APPROVAL UNTUK ADMIN */}
                                            {is_admin && perm.status === 'pending' && (
                                                <>
                                                    <button onClick={() => handleQuickApproval(perm, 'approved')} className="text-green-600 hover:text-green-800 p-2 hover:bg-green-50 rounded-full transition" title="Setujui">
                                                        <FaCheck size={16}/>
                                                    </button>
                                                    <button onClick={() => handleQuickApproval(perm, 'rejected')} className="text-red-600 hover:text-red-800 p-2 hover:bg-red-50 rounded-full transition" title="Tolak">
                                                        <FaTimes size={16}/>
                                                    </button>
                                                </>
                                            )}

                                            {(is_admin || perm.status === 'pending') && (
                                                <button onClick={() => deletePermission(perm.id)} className="text-red-500 hover:text-red-700 p-2 hover:bg-red-50 rounded-full transition" title="Hapus">
                                                    <FaTrash size={16}/>
                                                </button>
                                            )}
                                        </div>
                                    </td>
                                </tr>
                            ))}
                            {permissions.data.length === 0 && (
                                <tr>
                                    <td colSpan={is_admin ? 6 : 5} className="text-center p-8 text-gray-500 italic">
                                        <div className="flex flex-col items-center justify-center">
                                            <FaFileAlt className="text-4xl text-gray-300 mb-3" />
                                            <p className="text-base font-medium">Tidak ada data izin.</p>
                                        </div>
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>

                {/* 4. PAGINATION */}
                {permissions.links && permissions.links.length > 3 && (
                    <div className="p-4 border-t border-gray-200 flex gap-1 justify-center flex-wrap bg-white">
                        {permissions.links.map((link, index) => (
                            <button
                                key={index}
                                onClick={() => link.url && router.get(link.url)}
                                disabled={!link.url || link.active}
                                dangerouslySetInnerHTML={{ __html: link.label }}
                                className={`px-3 py-1 rounded text-sm transition-colors ${
                                    link.active 
                                        ? 'bg-indigo-600 text-white shadow' 
                                        : 'bg-white border border-gray-300 text-gray-700 hover:bg-gray-50'
                                } ${!link.url && 'opacity-50 cursor-not-allowed'}`}
                            />
                        ))}
                    </div>
                )}
            </div>

            {/* --- MODAL FORM --- */}
            <Modal show={showModal} onClose={() => setShowModal(false)}>
                <div className="p-6">
                    <h2 className="text-lg font-medium text-gray-900 mb-4 pb-2 border-b">
                        {isEditing ? 'Edit Data Izin' : 'Input Data Izin'}
                    </h2>
                    <form onSubmit={submitForm}>
                        
                        {/* INPUT: PILIH PEGAWAI (Khusus Admin) */}
                        {is_admin && (
                            <div className="mb-4">
                                <InputLabel value="Pilih Pegawai" />
                                <Select
                                    className="mt-1"
                                    options={teacherOptions}
                                    value={teacherOptions.find(option => option.value === data.user_id)}
                                    onChange={(selected) => setData('user_id', selected ? selected.value : '')}
                                    placeholder="Ketik Nama Pegawai..."
                                    isClearable
                                    isDisabled={isEditing} 
                                    required
                                    styles={{ control: (base) => ({ ...base, borderColor: '#d1d5db', borderRadius: '0.375rem' }) }}
                                />
                                <InputError message={errors.user_id} />
                            </div>
                        )}

                        <div className="grid grid-cols-2 gap-4 mb-4">
                            <div>
                                <InputLabel value="Tanggal" />
                                <TextInput type="date" className="w-full mt-1" value={data.date} onChange={e => setData('date', e.target.value)} required />
                                <InputError message={errors.date} />
                            </div>
                            <div>
                                <InputLabel value="Jenis" />
                                <select className="w-full mt-1 border-gray-300 rounded-md shadow-sm focus:ring-indigo-500" value={data.type} onChange={e => setData('type', e.target.value)}>
                                    <option value="sakit">Sakit</option>
                                    <option value="izin">Izin</option>
                                    <option value="cuti">Cuti</option>
                                </select>
                            </div>
                        </div>

                        <div className="mb-4">
                            <InputLabel value="Alasan" />
                            <textarea className="w-full mt-1 border-gray-300 rounded-md shadow-sm focus:ring-indigo-500" rows="3" value={data.reason} onChange={e => setData('reason', e.target.value)} required></textarea>
                            <InputError message={errors.reason} />
                        </div>

                        {is_admin && (
                            <div className="mb-4 p-4 bg-gray-50 rounded border border-gray-200">
                                <InputLabel value="Status & Catatan Admin" />
                                <div className="grid grid-cols-2 gap-4 mt-2">
                                    <select className="w-full border-gray-300 rounded-md shadow-sm" value={data.status} onChange={e => setData('status', e.target.value)}>
                                        <option value="pending">Menunggu</option>
                                        <option value="approved">Disetujui</option>
                                        <option value="rejected">Ditolak</option>
                                    </select>
                                    <TextInput placeholder="Catatan (Opsional)" value={data.admin_note} onChange={e => setData('admin_note', e.target.value)} />
                                </div>
                            </div>
                        )}

                        <div className="mb-4">
                            <InputLabel value={isEditing ? "Ganti Bukti (Opsional)" : "Upload Bukti (Opsional)"} />
                            <input type="file" className="w-full mt-1 text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-xs file:font-semibold file:bg-indigo-50 file:text-indigo-700 hover:file:bg-indigo-100" onChange={e => setData('proof_file', e.target.files[0])} accept="image/*,application/pdf" />
                            <InputError message={errors.proof_file} />
                        </div>

                        <div className="flex justify-end gap-3 mt-6 pt-4 border-t">
                            <SecondaryButton onClick={() => setShowModal(false)}>Batal</SecondaryButton>
                            <PrimaryButton disabled={processing}>Simpan Data</PrimaryButton>
                        </div>
                    </form>
                </div>
            </Modal>
        </AuthenticatedLayout>
    );
}