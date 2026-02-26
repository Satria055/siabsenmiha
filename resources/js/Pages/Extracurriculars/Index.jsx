import { useState } from 'react';
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, useForm, router, usePage, Link } from '@inertiajs/react';
import Modal from '@/Components/Modal';
import InputLabel from '@/Components/InputLabel';
import TextInput from '@/Components/TextInput';
import InputError from '@/Components/InputError';
import SecondaryButton from '@/Components/SecondaryButton';
import PrimaryButton from '@/Components/PrimaryButton';
import CreatableSelect from 'react-select/creatable';
import { 
    FaEdit, FaTrash, FaPlus, FaSearch, FaRunning, 
    FaClock, FaUsers, FaTimes, FaBuilding, FaBook, FaUserGraduate 
} from 'react-icons/fa';
import Swal from 'sweetalert2';

export default function ExtracurricularIndex({ extracurriculars, teachers, schools, filters, canEdit }) {
    const { auth } = usePage().props;
    const isYayasan = auth.user.role === 'yayasan';

    // --- STATE ---
    const [search, setSearch] = useState(filters.search || '');
    const [filterSchool, setFilterSchool] = useState(filters.school_id || '');
    const [showModal, setShowModal] = useState(false);
    const [isEditing, setIsEditing] = useState(false);

    // --- FORM DATA ---
    const { data, setData, post, processing, errors, clearErrors } = useForm({
        id: '',
        school_id: isYayasan ? '' : auth.user.school_id,
        name: '', code: '', description: '', logo: null, is_active: true,
        coaches: [], schedules: [] 
    });

    const teacherOptions = teachers.map(t => ({ value: t.id, label: t.name }));
    const dayOptions = ['senin', 'selasa', 'rabu', 'kamis', 'jumat', 'sabtu', 'minggu'];

    // --- HANDLERS ---
    const handleSearch = (e) => {
        e.preventDefault();
        router.get(route('extracurriculars.index'), { search, school_id: filterSchool }, { preserveState: true });
    };

    const handleDelete = (id) => {
        Swal.fire({
            title: 'Hapus Ekskul?', text: "Data anggota & jadwal akan terhapus.", icon: 'warning',
            showCancelButton: true, confirmButtonColor: '#d33', confirmButtonText: 'Ya, Hapus'
        }).then((res) => {
            if (res.isConfirmed) router.delete(route('extracurriculars.destroy', id));
        });
    };

    const openCreateModal = () => {
        if (isYayasan && !filterSchool) {
            Swal.fire('Pilih Sekolah', 'Silakan pilih unit sekolah terlebih dahulu.', 'warning');
            return;
        }
        setIsEditing(false);
        setData({
            id: '', school_id: isYayasan ? filterSchool : auth.user.school_id,
            name: '', code: '', description: '', logo: null, is_active: true,
            coaches: [], schedules: [{ day: 'sabtu', start_time: '15:00', end_time: '17:00', location: 'Lapangan Sekolah' }]
        });
        clearErrors();
        setShowModal(true);
    };

    const openEditModal = (ekskul) => {
        setIsEditing(true);
        const mixedCoaches = [...ekskul.coaches.map(c => c.id), ...(ekskul.external_coaches || [])];
        setData({
            id: ekskul.id, school_id: ekskul.school_id,
            name: ekskul.name, code: ekskul.code || '', description: ekskul.description || '',
            logo: null, is_active: Boolean(ekskul.is_active),
            coaches: mixedCoaches, 
            schedules: ekskul.schedules.length > 0 ? ekskul.schedules : [{ day: 'sabtu', start_time: '', end_time: '', location: '' }],
            _method: 'PUT'
        });
        clearErrors();
        setShowModal(true);
    };

    const submit = (e) => {
        e.preventDefault();
        const routeName = isEditing ? 'extracurriculars.update' : 'extracurriculars.store';
        const routeParam = isEditing ? data.id : undefined;
        post(route(routeName, routeParam), { onSuccess: () => setShowModal(false) });
    };

    // Helper Jadwal
    const addScheduleRow = () => setData('schedules', [...data.schedules, { day: 'sabtu', start_time: '', end_time: '', location: '' }]);
    const removeScheduleRow = (i) => { const n = [...data.schedules]; n.splice(i, 1); setData('schedules', n); };
    const updateSchedule = (i, f, v) => { const n = [...data.schedules]; n[i][f] = v; setData('schedules', n); };

    return (
        <AuthenticatedLayout header={<h2 className="font-semibold text-xl text-gray-800">Ekstrakurikuler</h2>}>
            <Head title="Ekstrakurikuler" />

            <div className="bg-white overflow-hidden shadow-sm sm:rounded-lg mt-6">
                
                {/* HEADER & ACTIONS */}
                <div className="p-6 border-b border-gray-200 flex justify-between items-center gap-4">
                    <div className="text-gray-600 text-sm">
                        {extracurriculars.data ? (
                            <>Total: <span className="font-bold">{extracurriculars.total}</span></>
                        ) : (<span className="text-gray-400 italic">Sekolah belum dipilih</span>)}
                    </div>
                    {canEdit && (
                        <PrimaryButton onClick={openCreateModal} className="gap-2"><FaPlus /> Tambah Ekskul</PrimaryButton>
                    )}
                </div>

                {/* FILTER */}
                <div className="p-6 bg-gray-50 flex flex-wrap gap-4 items-center justify-between border-b border-gray-200">
                     {isYayasan && (
                        <select className="border-gray-300 rounded text-sm shadow-sm focus:ring-indigo-500 w-full md:w-64"
                            value={filterSchool}
                            onChange={e => {
                                setFilterSchool(e.target.value);
                                router.get(route('extracurriculars.index'), { search, school_id: e.target.value }, { preserveState: true });
                            }}>
                            <option value="">-- Pilih Unit Sekolah --</option>
                            {schools.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
                        </select>
                     )}
                     {extracurriculars.data && (
                        <form onSubmit={handleSearch} className="flex gap-2 w-full md:w-auto ml-auto">
                            <TextInput placeholder="Cari Nama Ekskul..." value={search} onChange={e => setSearch(e.target.value)} className="text-sm w-full md:w-64" />
                            <SecondaryButton type="submit"><FaSearch/></SecondaryButton>
                        </form>
                     )}
                </div>

                {/* CARD GRID */}
                {!extracurriculars.data ? (
                    <div className="p-16 text-center text-gray-400">
                        <FaBuilding className="text-6xl mb-4 mx-auto text-gray-200" />
                        <h3 className="text-lg font-medium">Pilih Sekolah Terlebih Dahulu</h3>
                    </div>
                ) : (
                    <>
                        <div className="p-6 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                            {extracurriculars.data.map((ekskul) => (
                                <div key={ekskul.id} className="border border-gray-200 rounded-lg p-5 hover:shadow-md transition bg-white relative group">
                                    <div className="flex items-start gap-4 mb-4">
                                        <div className="w-16 h-16 rounded-lg bg-gray-100 flex items-center justify-center overflow-hidden border shrink-0">
                                            {ekskul.logo ? <img src={`/storage/${ekskul.logo}`} className="w-full h-full object-cover"/> : <FaRunning className="text-3xl text-gray-400"/>}
                                        </div>
                                        <div className="flex-1 min-w-0">
                                            <h3 className="font-bold text-lg text-gray-800 truncate" title={ekskul.name}>{ekskul.name}</h3>
                                            <span className={`text-[10px] px-2 py-0.5 rounded font-bold uppercase ${ekskul.is_active ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                                                {ekskul.is_active ? 'Aktif' : 'Non-Aktif'}
                                            </span>
                                        </div>
                                    </div>

                                    {/* Pembina */}
                                    <div className="mb-3 text-sm text-gray-600">
                                        <div className="flex items-center gap-2 font-semibold mb-1 text-gray-700"><FaUsers className="text-indigo-500"/> Pembina:</div>
                                        <div className="flex flex-wrap gap-1">
                                            {ekskul.coaches.map(c => <span key={`int-${c.id}`} className="bg-indigo-50 text-indigo-700 px-2 py-0.5 rounded text-xs border border-indigo-100">{c.name}</span>)}
                                            {ekskul.external_coaches?.map((n, i) => <span key={`ext-${i}`} className="bg-orange-50 text-orange-700 px-2 py-0.5 rounded text-xs border border-orange-100">{n}</span>)}
                                            {ekskul.coaches.length === 0 && (!ekskul.external_coaches || ekskul.external_coaches.length === 0) && <span className="text-gray-400 italic text-xs">Belum ada pembina</span>}
                                        </div>
                                    </div>

                                    {/* Jadwal */}
                                    <div className="text-sm text-gray-600">
                                        <div className="flex items-center gap-2 font-semibold mb-1 text-gray-700"><FaClock className="text-orange-500"/> Jadwal:</div>
                                        {ekskul.schedules.length > 0 ? (
                                            <ul className="space-y-1">
                                                {ekskul.schedules.map((sch, i) => (
                                                    <li key={i} className="flex items-center gap-2 text-xs">
                                                        <span className="capitalize font-medium w-12 text-gray-800">{sch.day}</span>
                                                        <span className="bg-gray-100 px-1.5 rounded text-gray-600">{sch.start_time.substring(0,5)} - {sch.end_time.substring(0,5)}</span>
                                                    </li>
                                                ))}
                                            </ul>
                                        ) : <span className="text-gray-400 italic text-xs">Jadwal belum diatur</span>}
                                    </div>

                                    {/* ACTION BUTTONS (HOVER) */}
                                    <div className="absolute top-4 right-4 flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                                        <Link href={route('extracurriculars.members.edit', ekskul.id)} className="p-2 bg-indigo-50 text-indigo-600 rounded-full hover:bg-indigo-100 shadow-sm transition" title="Anggota">
                                            <FaUserGraduate />
                                        </Link>
                                        <Link href={route('extracurriculars.journals.index', ekskul.id)} className="p-2 bg-green-50 text-green-600 rounded-full hover:bg-green-100 shadow-sm transition" title="Jurnal">
                                            <FaBook />
                                        </Link>
                                        {canEdit && (
                                            <>
                                                <button onClick={() => openEditModal(ekskul)} className="p-2 bg-blue-50 text-blue-600 rounded-full hover:bg-blue-100 shadow-sm transition"><FaEdit /></button>
                                                <button onClick={() => handleDelete(ekskul.id)} className="p-2 bg-red-50 text-red-600 rounded-full hover:bg-red-100 shadow-sm transition"><FaTrash /></button>
                                            </>
                                        )}
                                    </div>
                                </div>
                            ))}
                        </div>
                        
                        {/* Pagination */}
                        {extracurriculars.links && extracurriculars.links.length > 3 && (
                            <div className="p-4 border-t border-gray-200 flex justify-center">
                                {extracurriculars.links.map((link, i) => (
                                    <button key={i} onClick={() => link.url && router.get(link.url)} disabled={!link.url || link.active} 
                                        className={`mx-1 px-3 py-1 rounded text-sm ${link.active ? 'bg-indigo-600 text-white' : 'bg-white border text-gray-700'}`}
                                        dangerouslySetInnerHTML={{ __html: link.label }} />
                                ))}
                            </div>
                        )}
                    </>
                )}
            </div>

            {/* MODAL FORM */}
            <Modal show={showModal} onClose={() => setShowModal(false)} maxWidth="2xl">
                <div className="p-6">
                    <h2 className="text-lg font-bold text-gray-900 mb-4 pb-2 border-b">{isEditing ? 'Edit Ekskul' : 'Tambah Ekskul'}</h2>
                    <form onSubmit={submit} className="space-y-6">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div className="col-span-2 md:col-span-1">
                                <InputLabel value="Nama Ekskul" />
                                <TextInput className="w-full mt-1" value={data.name} onChange={e => setData('name', e.target.value)} required placeholder="Contoh: Badminton" />
                                <InputError message={errors.name} />
                            </div>
                            <div>
                                <InputLabel value="Kode Singkatan" />
                                <TextInput className="w-full mt-1" value={data.code} onChange={e => setData('code', e.target.value)} placeholder="Contoh: BDTON" />
                            </div>
                            <div className="col-span-2">
                                <InputLabel value="Deskripsi Singkat" />
                                <textarea className="w-full border-gray-300 rounded mt-1 shadow-sm focus:ring-indigo-500 text-sm" rows="2" value={data.description} onChange={e => setData('description', e.target.value)}></textarea>
                            </div>
                            <div className="col-span-2 md:col-span-1">
                                <InputLabel value="Logo (Opsional)" />
                                <input type="file" className="mt-1 text-sm file:mr-4 file:py-2 file:px-4 file:rounded-full file:bg-indigo-50 file:text-indigo-700" 
                                    onChange={e => setData('logo', e.target.files[0])} accept="image/*" />
                            </div>
                            <div className="flex items-center mt-6">
                                <label className="flex items-center gap-2 cursor-pointer select-none">
                                    <input type="checkbox" className="rounded text-indigo-600 focus:ring-indigo-500" checked={data.is_active} onChange={e => setData('is_active', e.target.checked)} />
                                    <span className="text-sm font-medium text-gray-700">Status Aktif</span>
                                </label>
                            </div>
                        </div>

                        {/* Dropdown Pembina */}
                        <div className="border-t pt-4">
                            <InputLabel value="Pembina (Internal & Eksternal)" className="mb-2" />
                            <CreatableSelect 
                                isMulti options={teacherOptions}
                                value={data.coaches.map(c => {
                                    if (typeof c === 'number' || !isNaN(Number(c))) {
                                        const found = teacherOptions.find(t => t.value === Number(c));
                                        return found || { value: c, label: `ID: ${c}` };
                                    }
                                    return { value: c, label: c };
                                })}
                                onChange={(selected) => setData('coaches', selected ? selected.map(s => s.value) : [])}
                                placeholder="Pilih Guru atau Ketik Nama..."
                                className="text-sm"
                                formatCreateLabel={(inputValue) => `Tambah Pelatih Luar: "${inputValue}"`}
                                menuPortalTarget={document.body} 
                                styles={{ menuPortal: (base) => ({ ...base, zIndex: 9999 }) }}
                                menuPosition="fixed"
                            />
                        </div>

                        {/* Jadwal Dinamis */}
                        <div className="border-t pt-4 bg-gray-50 p-4 rounded-lg">
                            <div className="flex justify-between items-center mb-2">
                                <InputLabel value="Jadwal Latihan" />
                                <button type="button" onClick={addScheduleRow} className="text-xs flex items-center gap-1 text-indigo-600 font-bold hover:underline"><FaPlus/> Tambah</button>
                            </div>
                            {data.schedules.map((sch, i) => (
                                <div key={i} className="flex gap-2 mb-2 items-center">
                                    <select className="border-gray-300 rounded text-xs w-24 h-9" value={sch.day} onChange={e => updateSchedule(i, 'day', e.target.value)}>{dayOptions.map(d => <option key={d} value={d} className="capitalize">{d}</option>)}</select>
                                    <input type="time" className="border-gray-300 rounded text-xs h-9" value={sch.start_time} onChange={e => updateSchedule(i, 'start_time', e.target.value)} required />
                                    <span className="text-gray-400">-</span>
                                    <input type="time" className="border-gray-300 rounded text-xs h-9" value={sch.end_time} onChange={e => updateSchedule(i, 'end_time', e.target.value)} required />
                                    <input type="text" className="border-gray-300 rounded text-xs flex-1 h-9" placeholder="Lokasi" value={sch.location} onChange={e => updateSchedule(i, 'location', e.target.value)} />
                                    <button type="button" onClick={() => removeScheduleRow(i)} className="text-red-500 hover:text-red-700 p-1 border rounded h-9 w-9 flex justify-center items-center bg-white"><FaTimes /></button>
                                </div>
                            ))}
                        </div>

                        <div className="flex justify-end gap-3 border-t pt-4">
                            <SecondaryButton onClick={() => setShowModal(false)}>Batal</SecondaryButton>
                            <PrimaryButton disabled={processing}>Simpan</PrimaryButton>
                        </div>
                    </form>
                </div>
            </Modal>
        </AuthenticatedLayout>
    );
}