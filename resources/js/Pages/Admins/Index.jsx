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
    FaEdit, FaTrash, FaPlus, FaUserShield, FaSearch, 
    FaLock, FaShieldAlt, FaInfoCircle, FaCamera 
} from 'react-icons/fa';
import Swal from 'sweetalert2';

export default function AdminIndex({ admins, filters }) {
    const { auth } = usePage().props; 

    const [showModal, setShowModal] = useState(false);
    const [isEditing, setIsEditing] = useState(false);
    const [search, setSearch] = useState(filters.search || '');
    
    const { data, setData, post, processing, errors, reset, clearErrors } = useForm({
        id: '',
        name: '',
        username: '',
        email: '',
        password: '',
        photo: null,
        _method: 'POST'
    });

    const handleSearch = (e) => {
        e.preventDefault();
        router.get(route('admins.index'), { search }, { preserveState: true, replace: true });
    };

    const openCreateModal = () => {
        setIsEditing(false);
        setData({ id: '', name: '', username: '', email: '', password: '', photo: null, _method: 'POST' });
        clearErrors();
        setShowModal(true);
    };

    const openEditModal = (admin) => {
        setIsEditing(true);
        setData({
            id: admin.id,
            name: admin.name,
            username: admin.username,
            email: admin.email,
            password: '',
            photo: null,
            _method: 'PUT'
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
        const routeName = isEditing ? 'admins.update' : 'admins.store';
        const routeParam = isEditing ? data.id : undefined;
        
        post(route(routeName, routeParam), {
            onSuccess: () => {
                closeModal();
                Swal.fire('Berhasil', isEditing ? 'Data admin diperbarui.' : 'Admin baru ditambahkan.', 'success');
            }
        });
    };

    const deleteAdmin = (admin) => {
        Swal.fire({
            title: 'Hapus Admin?',
            text: `Akun ${admin.name} akan dihapus permanen.`,
            icon: 'warning',
            showCancelButton: true,
            confirmButtonColor: '#d33',
            confirmButtonText: 'Ya, Hapus!'
        }).then((result) => {
            if (result.isConfirmed) {
                router.delete(route('admins.destroy', admin.id));
            }
        });
    };

    return (
        <AuthenticatedLayout
            header={<h2 className="font-semibold text-xl text-gray-800 leading-tight">Manajemen Admin Yayasan</h2>}
        >
            <Head title="Data Admin" />

            <div className="space-y-6 mt-6">
                
                {/* 1. INFO BANNER */}
                <div className="bg-red-50 border-l-4 border-red-500 p-4 rounded-r-lg flex items-start gap-3 shadow-sm">
                    <FaInfoCircle className="text-red-500 mt-1 text-lg flex-shrink-0" />
                    <div>
                        <h4 className="font-bold text-red-800">Kontrol Akses Administrator</h4>
                        <p className="text-sm text-red-700 mt-1">
                            <strong>Super Admin</strong> memiliki akses mutlak dan tidak dapat dihapus. 
                            Pastikan hanya memberikan akses Admin kepada personel yang terpercaya.
                        </p>
                    </div>
                </div>

                {/* 2. CARD CONTENT */}
                <div className="bg-white overflow-hidden shadow-sm sm:rounded-lg border border-gray-100">
                    
                    {/* Header Card: Judul Kiri, Aksi Kanan */}
                    <div className="p-6 border-b border-gray-200 flex flex-col md:flex-row justify-between items-center gap-4">
                        <h3 className="text-lg font-bold text-gray-800 flex items-center gap-2">
                            <FaUserShield className="text-red-600" /> Daftar Administrator
                        </h3>

                        <div className="flex flex-col md:flex-row gap-3 w-full md:w-auto">
                            {/* Form Pencarian */}
                            <form onSubmit={handleSearch} className="relative">
                                <span className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                                    <FaSearch className="text-gray-400" />
                                </span>
                                <input
                                    type="text"
                                    className="pl-9 w-full md:w-64 border-gray-300 rounded-md text-sm focus:ring-red-500 focus:border-red-500 shadow-sm"
                                    placeholder="Cari nama / email..."
                                    value={search}
                                    onChange={(e) => setSearch(e.target.value)}
                                />
                            </form>

                            {/* Tombol Tambah (Di Kanan) */}
                            <PrimaryButton onClick={openCreateModal} className="gap-2 bg-red-600 hover:bg-red-700 shadow-md justify-center">
                                <FaPlus /> Tambah Admin
                            </PrimaryButton>
                        </div>
                    </div>

                    {/* Tabel Data */}
                    <div className="overflow-x-auto">
                        <table className="min-w-full divide-y divide-gray-200">
                            <thead className="bg-gray-50">
                                <tr>
                                    <th className="px-6 py-3 text-left text-xs font-bold text-gray-500 uppercase tracking-wider">Profil Admin</th>
                                    <th className="px-6 py-3 text-left text-xs font-bold text-gray-500 uppercase tracking-wider">Kredensial</th>
                                    <th className="px-6 py-3 text-center text-xs font-bold text-gray-500 uppercase tracking-wider">Status & Aksi</th>
                                </tr>
                            </thead>
                            <tbody className="bg-white divide-y divide-gray-200">
                                {admins.data.map((admin) => {
                                    const isSuperAdmin = admin.id === 1 || admin.username === 'admin_yayasan';
                                    const isMyself = admin.id === auth.user.id;
                                    const isProtected = isSuperAdmin || isMyself;

                                    return (
                                        <tr key={admin.id} className="hover:bg-gray-50 transition-colors">
                                            <td className="px-6 py-4 whitespace-nowrap">
                                                <div className="flex items-center">
                                                    <div className={`h-10 w-10 rounded-full flex items-center justify-center overflow-hidden border-2 shrink-0 ${isSuperAdmin ? 'border-yellow-400 bg-yellow-50' : 'border-red-100 bg-red-50'}`}>
                                                        {admin.photo ? (
                                                            <img src={`/storage/${admin.photo}`} className="h-full w-full object-cover"/>
                                                        ) : (
                                                            <FaUserShield className={`text-lg ${isSuperAdmin ? 'text-yellow-600' : 'text-red-500'}`}/>
                                                        )}
                                                    </div>
                                                    <div className="ml-4">
                                                        <div className="text-sm font-bold text-gray-900 flex items-center gap-2">
                                                            {admin.name} 
                                                            {isMyself && <span className="text-[10px] bg-gray-100 text-gray-600 px-1.5 py-0.5 rounded border">(Saya)</span>}
                                                        </div>
                                                        <div className="flex mt-1">
                                                            {isSuperAdmin ? (
                                                                <span className="text-[10px] px-2 py-0.5 rounded-full bg-yellow-100 text-yellow-800 border border-yellow-200 font-bold flex items-center gap-1">
                                                                    <FaShieldAlt /> SUPER ADMIN
                                                                </span>
                                                            ) : (
                                                                <span className="text-[10px] px-2 py-0.5 rounded-full bg-red-100 text-red-700 border border-red-200 font-bold">
                                                                    ADMIN PUSAT
                                                                </span>
                                                            )}
                                                        </div>
                                                    </div>
                                                </div>
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap">
                                                <div className="text-sm text-gray-900 font-medium">{admin.username}</div>
                                                <div className="text-xs text-gray-500">{admin.email}</div>
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap text-center">
                                                <div className="flex justify-center items-center gap-2">
                                                    <button 
                                                        onClick={() => openEditModal(admin)} 
                                                        className="p-2 text-indigo-600 hover:bg-indigo-50 rounded-full transition" 
                                                        title="Edit Data"
                                                    >
                                                        <FaEdit size={16}/>
                                                    </button>

                                                    {!isProtected ? (
                                                        <button 
                                                            onClick={() => deleteAdmin(admin)} 
                                                            className="p-2 text-red-600 hover:bg-red-50 rounded-full transition" 
                                                            title="Hapus Admin"
                                                        >
                                                            <FaTrash size={16}/>
                                                        </button>
                                                    ) : (
                                                        <span 
                                                            className="p-2 text-gray-300 cursor-not-allowed" 
                                                            title={isSuperAdmin ? "Super Admin dilindungi" : "Tidak bisa menghapus akun sendiri"}
                                                        >
                                                            {isSuperAdmin ? <FaLock size={14} /> : <FaTrash size={16} />}
                                                        </span>
                                                    )}
                                                </div>
                                            </td>
                                        </tr>
                                    );
                                })}
                                {admins.data.length === 0 && (
                                    <tr>
                                        <td colSpan="3" className="text-center py-8 text-gray-500 italic">
                                            Tidak ada data admin ditemukan.
                                        </td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>

            {/* MODAL FORM */}
            <Modal show={showModal} onClose={closeModal}>
                <div className="p-6">
                    <h2 className="text-lg font-bold text-gray-900 mb-4 border-b pb-2 flex items-center gap-2">
                        {isEditing ? <FaEdit className="text-indigo-600" /> : <FaPlus className="text-red-600" />}
                        {isEditing ? 'Edit Admin Yayasan' : 'Tambah Admin Baru'}
                    </h2>
                    
                    <form onSubmit={submit} className="space-y-4">
                        {/* Upload Foto */}
                        <div className="p-4 bg-gray-50 rounded-lg border border-gray-200 border-dashed text-center">
                            <InputLabel value="Foto Profil (Opsional)" className="mb-2" />
                            <div className="flex justify-center">
                                <label className="cursor-pointer bg-white border border-gray-300 rounded-md px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 shadow-sm flex items-center gap-2 transition">
                                    <FaCamera /> Pilih Foto
                                    <input 
                                        type="file" 
                                        className="hidden"
                                        onChange={e => setData('photo', e.target.files[0])} 
                                        accept="image/*"
                                    />
                                </label>
                            </div>
                            {data.photo && <p className="text-xs text-green-600 mt-2">File terpilih: {data.photo.name}</p>}
                            <InputError message={errors.photo} className="mt-1"/>
                        </div>

                        <div>
                            <InputLabel value="Nama Lengkap" />
                            <TextInput 
                                className="w-full mt-1 border-gray-300 focus:border-red-500 focus:ring-red-500 rounded-md shadow-sm" 
                                value={data.name} 
                                onChange={e => setData('name', e.target.value)} 
                                placeholder="Contoh: Budi Santoso"
                                required 
                            />
                            <InputError message={errors.name} />
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div>
                                <InputLabel value="Username Login" />
                                <TextInput 
                                    className="w-full mt-1 border-gray-300 focus:border-red-500 focus:ring-red-500 rounded-md shadow-sm" 
                                    value={data.username} 
                                    onChange={e => setData('username', e.target.value)} 
                                    placeholder="user_admin"
                                    required 
                                />
                                <InputError message={errors.username} />
                            </div>
                            <div>
                                <InputLabel value="Email Aktif" />
                                <TextInput 
                                    type="email" 
                                    className="w-full mt-1 border-gray-300 focus:border-red-500 focus:ring-red-500 rounded-md shadow-sm" 
                                    value={data.email} 
                                    onChange={e => setData('email', e.target.value)} 
                                    placeholder="admin@sekolah.com"
                                    required 
                                />
                                <InputError message={errors.email} />
                            </div>
                        </div>

                        <div>
                            <InputLabel value={isEditing ? "Password (Kosongkan jika tidak ubah)" : "Password"} />
                            <TextInput 
                                type="password" 
                                className="w-full mt-1 border-gray-300 focus:border-red-500 focus:ring-red-500 rounded-md shadow-sm" 
                                value={data.password} 
                                onChange={e => setData('password', e.target.value)} 
                                required={!isEditing} 
                                placeholder="••••••••"
                            />
                            <InputError message={errors.password} />
                        </div>

                        <div className="flex justify-end gap-3 mt-6 pt-4 border-t border-gray-100">
                            <SecondaryButton onClick={closeModal}>Batal</SecondaryButton>
                            <PrimaryButton className="bg-red-600 hover:bg-red-700 gap-2" disabled={processing}>
                                {isEditing ? 'Simpan Perubahan' : 'Simpan Admin'}
                            </PrimaryButton>
                        </div>
                    </form>
                </div>
            </Modal>
        </AuthenticatedLayout>
    );
}