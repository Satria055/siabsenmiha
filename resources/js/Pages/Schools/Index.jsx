import { useState } from 'react';
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, useForm, router } from '@inertiajs/react';
import Modal from '@/Components/Modal';
import InputLabel from '@/Components/InputLabel';
import TextInput from '@/Components/TextInput';
import InputError from '@/Components/InputError';
import SecondaryButton from '@/Components/SecondaryButton';
import PrimaryButton from '@/Components/PrimaryButton';
import { 
    FaEdit, FaTrash, FaPlus, FaBuilding, FaMapMarkerAlt, 
    FaCrosshairs, FaSearch, FaClock, FaChevronLeft, FaChevronRight
} from 'react-icons/fa';
import Swal from 'sweetalert2';

export default function SchoolIndex({ schools, filters, canCreate }) {
    const [showModal, setShowModal] = useState(false);
    const [isEditing, setIsEditing] = useState(false);
    const [search, setSearch] = useState(filters?.search || '');

    const { data, setData, post, processing, errors, reset, clearErrors } = useForm({
        id: '',
        name: '',
        level: 'smp',
        address: '',
        latitude: '',
        longitude: '',
        radius_meters: 50,
        // FIELD JAM & TOLERANSI
        start_time: '07:00',
        end_time: '14:00',
        late_tolerance_minutes: 15,
        
        logo: null,     
        _method: 'POST' 
    });

    const handleSearch = (e) => {
        e.preventDefault();
        router.get(route('schools.index'), { search }, { preserveState: true });
    };

    const getCurrentLocation = () => {
        if (navigator.geolocation) {
            navigator.geolocation.getCurrentPosition(
                (position) => {
                    setData(prev => ({
                        ...prev,
                        latitude: position.coords.latitude,
                        longitude: position.coords.longitude
                    }));
                    Swal.fire({ icon: 'success', title: 'Lokasi Ditemukan', timer: 1000, showConfirmButton: false });
                },
                () => Swal.fire('Error', 'Gagal mengambil lokasi.', 'error')
            );
        } else {
            Swal.fire('Error', 'Browser tidak mendukung Geolocation.', 'error');
        }
    };

    const openCreateModal = () => {
        setIsEditing(false);
        setData({ 
            id: '', name: '', level: 'smp', address: '', 
            latitude: '', longitude: '', radius_meters: 50,
            start_time: '07:00', end_time: '14:00', late_tolerance_minutes: 15,
            logo: null,
            _method: 'POST' 
        });
        clearErrors();
        setShowModal(true);
    };

    const openEditModal = (school) => {
        setIsEditing(true);
        setData({
            id: school.id,
            name: school.name,
            level: school.level,
            address: school.address || '',
            latitude: school.latitude || '',
            longitude: school.longitude || '',
            radius_meters: school.radius_meters || 50,
            // Format H:i (5 karakter) untuk input type="time"
            start_time: school.start_time ? school.start_time.substring(0,5) : '07:00',
            end_time: school.end_time ? school.end_time.substring(0,5) : '14:00',
            late_tolerance_minutes: school.late_tolerance_minutes || 15,
            
            logo: null,    
            _method: 'PUT' 
        });
        clearErrors();
        setShowModal(true);
    };

    const closeModal = () => { setShowModal(false); reset(); };

    const submit = (e) => {
        e.preventDefault();
        if (isEditing) {
            post(route('schools.update', data.id), { onSuccess: () => closeModal() });
        } else {
            post(route('schools.store'), { onSuccess: () => closeModal() });
        }
    };

    const deleteSchool = (school) => {
        Swal.fire({
            title: 'Hapus?', text: `Hapus ${school.name}?`, icon: 'warning', showCancelButton: true, confirmButtonColor: '#d33', confirmButtonText: 'Ya'
        }).then((res) => { if(res.isConfirmed) router.delete(route('schools.destroy', school.id)); });
    };

    return (
        <AuthenticatedLayout header={<h2 className="font-semibold text-xl text-gray-800">Pengaturan Lembaga</h2>}>
            <Head title="Data Lembaga" />

            <div className="bg-white overflow-hidden shadow-sm sm:rounded-lg mt-6">
                <div className="p-6 border-b border-gray-200 flex flex-col md:flex-row justify-between items-center gap-4">
                    <form onSubmit={handleSearch} className="flex gap-2 w-full md:w-auto">
                        <TextInput placeholder="Cari..." value={search} onChange={e => setSearch(e.target.value)} className="text-sm w-full md:w-64" />
                        <SecondaryButton type="submit"><FaSearch/></SecondaryButton>
                    </form>
                    
                    {/* HANYA YAYASAN YANG BISA TAMBAH */}
                    {canCreate && (
                        <PrimaryButton onClick={openCreateModal} className="gap-2"><FaPlus /> Tambah Lembaga</PrimaryButton>
                    )}
                </div>

                <div className="overflow-x-auto">
                    <table className="min-w-full divide-y divide-gray-200">
                        <thead className="bg-gray-50">
                            <tr>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Logo</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Nama Lembaga</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Aturan Jam</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Lokasi</th>
                                <th className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase">Aksi</th>
                            </tr>
                        </thead>
                        <tbody className="bg-white divide-y divide-gray-200">
                            {schools.data.map((school) => (
                                <tr key={school.id} className="hover:bg-gray-50">
                                    <td className="px-6 py-4 whitespace-nowrap text-center">
                                        {school.logo ? (
                                            <img src={`/storage/${school.logo}`} alt="Logo" className="h-10 w-10 object-contain mx-auto" />
                                        ) : (
                                            <div className="h-10 w-10 bg-gray-100 rounded-full flex items-center justify-center text-gray-400 mx-auto"><FaBuilding /></div>
                                        )}
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap">
                                        <div className="text-sm font-bold text-gray-900">{school.name}</div>
                                        <span className={`px-2 inline-flex text-[10px] font-semibold rounded-full ${school.level === 'yayasan' ? 'bg-purple-100 text-purple-800' : 'bg-green-100 text-green-800'}`}>
                                            {school.level.toUpperCase()}
                                        </span>
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">
                                        <div className="flex flex-col gap-1">
                                            <span className="flex items-center gap-1 text-green-700 font-bold"><FaClock size={10}/> Masuk: {school.start_time?.substring(0,5)}</span>
                                            <span className="flex items-center gap-1 text-red-700 font-bold"><FaClock size={10}/> Pulang: {school.end_time?.substring(0,5)}</span>
                                            <span className="text-xs text-gray-400">Toleransi: {school.late_tolerance_minutes} mnt</span>
                                        </div>
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                        {school.latitude ? (
                                            <div className="flex items-center gap-1 text-green-600"><FaMapMarkerAlt /> <span>Aktif</span></div>
                                        ) : (
                                            <span className="text-red-400 text-xs italic">Belum disetting</span>
                                        )}
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap text-center text-sm font-medium">
                                        {/* SEMUA BOLEH EDIT (TAPI DIBATASI BACKEND) */}
                                        <button onClick={() => openEditModal(school)} className="text-indigo-600 hover:text-indigo-900 mx-2 p-2 rounded-full hover:bg-indigo-50 transition" title="Edit Pengaturan">
                                            <FaEdit size={16} />
                                        </button>
                                        
                                        {/* HANYA YAYASAN YANG BOLEH HAPUS */}
                                        {canCreate && (
                                            <button onClick={() => deleteSchool(school)} className="text-red-600 hover:text-red-900 mx-2 p-2 rounded-full hover:bg-red-50 transition" title="Hapus">
                                                <FaTrash size={16} />
                                            </button>
                                        )}
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
                
                {/* Pagination */}
                {schools.links && schools.links.length > 3 && (
                    <div className="p-4 border-t border-gray-200 flex gap-1 justify-center">
                        {schools.links.map((link, index) => {
                            const isPrevious = link.label.includes('Previous') || link.label.includes('&laquo;');
                            const isNext = link.label.includes('Next') || link.label.includes('&raquo;');

                            return (
                                <button
                                    key={index}
                                    onClick={() => link.url && router.get(link.url, {}, { preserveState: true })}
                                    disabled={!link.url || link.active}
                                    className={`px-3 py-2 rounded-md text-sm flex items-center justify-center transition
                                        ${link.active ? "bg-indigo-600 text-white" : "bg-white border border-gray-300 text-gray-700 hover:bg-gray-100"}
                                        ${!link.url && "opacity-50 cursor-not-allowed"}
                                    `}
                                >
                                    {isPrevious ? <FaChevronLeft className="w-3 h-3" /> : 
                                     isNext ? <FaChevronRight className="w-3 h-3" /> : 
                                     <span dangerouslySetInnerHTML={{ __html: link.label }} />}
                                </button>
                            );
                        })}
                    </div>
                )}

            </div>

            <Modal show={showModal} onClose={closeModal}>
                <div className="p-6">
                    <h2 className="text-lg font-medium text-gray-900 border-b pb-2 mb-4">{isEditing ? 'Edit Data Lembaga' : 'Tambah Lembaga Baru'}</h2>
                    
                    <form onSubmit={submit}>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                            {/* KIRI: Data Dasar */}
                            <div className="space-y-4">
                                <div className="p-3 bg-indigo-50 border border-indigo-100 rounded">
                                    <InputLabel value="Logo Sekolah" />
                                    <input type="file" className="mt-1 block w-full text-xs text-gray-500 file:mr-2 file:py-1 file:px-3 file:rounded-full file:border-0 file:text-xs file:font-semibold file:bg-indigo-200 file:text-indigo-700 hover:file:bg-indigo-300" onChange={e => setData('logo', e.target.files[0])} accept="image/*"/>
                                    <InputError message={errors.logo} />
                                </div>
                                <div>
                                    <InputLabel htmlFor="name" value="Nama Lembaga" />
                                    <TextInput id="name" type="text" className="mt-1 block w-full" value={data.name} onChange={(e) => setData('name', e.target.value)} required />
                                    <InputError message={errors.name} />
                                </div>
                                <div>
                                    <InputLabel htmlFor="level" value="Jenjang" />
                                    <select id="level" className="mt-1 block w-full border-gray-300 rounded-md shadow-sm focus:ring-indigo-500" value={data.level} onChange={(e) => setData('level', e.target.value)}>
                                        <option value="yayasan">Yayasan</option>
                                        <option value="tk">TK</option>
                                        <option value="sd">SD / MI</option>
                                        <option value="smp">SMP / MTs</option>
                                        <option value="sma">SMA / MA</option>
                                        <option value="smk">SMK</option>
                                        <option value="md">Madin</option>
                                        <option value="pondok">Pondok</option>
                                    </select>
                                </div>
                                <div>
                                    <InputLabel htmlFor="address" value="Alamat" />
                                    <TextInput id="address" type="text" className="mt-1 block w-full" value={data.address} onChange={(e) => setData('address', e.target.value)} />
                                </div>
                            </div>

                            {/* KANAN: Pengaturan Teknis */}
                            <div className="space-y-4">
                                {/* ATURAN JAM */}
                                <div className="bg-orange-50 p-3 rounded border border-orange-100">
                                    <h4 className="text-xs font-bold text-orange-800 uppercase mb-2 flex items-center gap-1"><FaClock/> Aturan Jam Siswa</h4>
                                    <div className="grid grid-cols-2 gap-2">
                                        <div>
                                            <InputLabel value="Jam Masuk" className="text-xs"/>
                                            <TextInput type="time" className="block w-full text-sm" value={data.start_time} onChange={e => setData('start_time', e.target.value)} />
                                        </div>
                                        <div>
                                            <InputLabel value="Jam Pulang" className="text-xs"/>
                                            <TextInput type="time" className="block w-full text-sm" value={data.end_time} onChange={e => setData('end_time', e.target.value)} />
                                        </div>
                                        <div className="col-span-2">
                                            <InputLabel value="Toleransi Terlambat (Menit)" className="text-xs"/>
                                            <TextInput type="number" className="block w-full text-sm" value={data.late_tolerance_minutes} onChange={e => setData('late_tolerance_minutes', e.target.value)} />
                                        </div>
                                    </div>
                                </div>

                                {/* ATURAN LOKASI */}
                                <div className="bg-blue-50 p-3 rounded border border-blue-100">
                                    <div className="flex justify-between items-center mb-2">
                                        <h4 className="text-xs font-bold text-blue-800 uppercase flex items-center gap-1"><FaMapMarkerAlt/> Koordinat Absensi</h4>
                                        <button type="button" onClick={getCurrentLocation} className="text-[10px] bg-blue-200 text-blue-800 px-2 py-0.5 rounded hover:bg-blue-300 flex items-center gap-1">
                                            <FaCrosshairs /> Lokasi Saya
                                        </button>
                                    </div>
                                    <div className="grid grid-cols-2 gap-2">
                                        <TextInput placeholder="Latitude" className="block w-full text-xs" value={data.latitude} onChange={e => setData('latitude', e.target.value)} />
                                        <TextInput placeholder="Longitude" className="block w-full text-xs" value={data.longitude} onChange={e => setData('longitude', e.target.value)} />
                                        <div className="col-span-2 flex items-center gap-2">
                                            <InputLabel value="Radius (m):" className="text-xs"/>
                                            <TextInput type="number" className="block w-20 text-xs" value={data.radius_meters} onChange={e => setData('radius_meters', e.target.value)} />
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>

                        <div className="mt-6 flex justify-end gap-3 pt-4 border-t border-gray-100">
                            <SecondaryButton onClick={closeModal}>Batal</SecondaryButton>
                            <PrimaryButton disabled={processing}>Simpan Data</PrimaryButton>
                        </div>
                    </form>
                </div>
            </Modal>
        </AuthenticatedLayout>
    );
}