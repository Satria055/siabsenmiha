import React, { useState } from 'react';
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, useForm, router } from '@inertiajs/react';
import Select from 'react-select';
import { 
    FaUsers, FaBroom, FaSave, FaChalkboardTeacher, FaCalendarDay,
    FaCheckCircle, FaTimesCircle, FaTrash, FaExclamationTriangle, FaBell,
    FaUserInjured, FaEnvelopeOpenText, FaUserTimes
} from 'react-icons/fa';
import Swal from 'sweetalert2';
import PrimaryButton from '@/Components/PrimaryButton';

export default function HomeroomDashboard({ 
    classroom, students, organization, picket, activeYear, 
    todayAttendance, pendingViolations 
}) {
    const [activeTab, setActiveTab] = useState('organization');

    // --- SETUP DROPDOWN SISWA ---
    const studentOptions = (students || []).map(s => ({ value: s.id, label: s.name }));

    // --- LOGIC ORGANIZATION ---
    const rolesList = [ 'Ketua Kelas', 'Wakil Ketua', 'Sekretaris 1', 'Sekretaris 2', 'Bendahara 1', 'Bendahara 2', 'Seksi Keamanan', 'Seksi Kebersihan', 'Seksi Kerohanian' ];
    const initialOrgState = rolesList.map(role => {
        const exist = organization.find(o => o.role === role);
        return { role: role, student_id: exist ? exist.student_id : null };
    });
    const { data: orgData, setData: setOrgData, post: postOrg, processing: processingOrg } = useForm({ classroom_id: classroom.id, positions: initialOrgState });

    const handleOrgChange = (role, selectedOption) => {
        const newPositions = orgData.positions.map(p => p.role === role ? { ...p, student_id: selectedOption ? selectedOption.value : null } : p);
        setOrgData('positions', newPositions);
    };
    const submitOrg = (e) => { e.preventDefault(); postOrg(route('homeroom.organization.update'), { onSuccess: () => Swal.fire('Berhasil', 'Struktur disimpan', 'success') }); };

    // --- LOGIC PICKET ---
    const days = ['senin', 'selasa', 'rabu', 'kamis', 'jumat', 'sabtu'];
    const initialPicketState = days.map(day => ({ day: day, student_ids: (picket[day] || []).map(p => p.student_id) }));
    const { data: picketData, setData: setPicketData, post: postPicket, processing: processingPicket } = useForm({ classroom_id: classroom.id, schedules: initialPicketState });

    const getPicketValue = (day) => {
        const currentSchedule = picketData.schedules.find(s => s.day === day);
        const currentIds = currentSchedule ? currentSchedule.student_ids : [];
        return currentIds.map(id => studentOptions.find(opt => String(opt.value) === String(id))).filter(Boolean);
    };
    const handlePicketChange = (day, selectedOptions) => {
        const ids = selectedOptions ? selectedOptions.map(opt => opt.value) : [];
        const newSchedules = picketData.schedules.map(s => s.day === day ? { ...s, student_ids: ids } : s);
        setPicketData('schedules', newSchedules);
    };
    const submitPicket = (e) => { e.preventDefault(); postPicket(route('homeroom.picket.update'), { onSuccess: () => Swal.fire('Berhasil', 'Jadwal disimpan', 'success') }); };

    // --- LOGIC APPROVAL ---
    const handleReview = (violationId, action) => {
        let title = action === 'approve' ? 'Setujui Laporan?' : (action === 'reject' ? 'Tolak Laporan?' : 'Hapus Laporan?');
        let confirmBtn = action === 'approve' ? '#10b981' : '#ef4444';
        
        Swal.fire({
            title: title,
            text: action === 'approve' ? "Poin akan dicatat dan notifikasi WA dikirim ke orang tua." : "Data akan dihapus/ditolak.",
            icon: 'question',
            showCancelButton: true,
            confirmButtonColor: confirmBtn,
            confirmButtonText: 'Ya, Lanjutkan'
        }).then((result) => {
            if (result.isConfirmed) {
                router.post(route('homeroom.violation.review', violationId), { action }, {
                    onSuccess: () => Swal.fire('Berhasil', 'Aksi berhasil dilakukan.', 'success')
                });
            }
        });
    };

    return (
        <AuthenticatedLayout header={<h2 className="font-semibold text-xl text-gray-800">Manajemen Kelas {classroom.name}</h2>}>
            <Head title={`Wali Kelas ${classroom.name}`} />

            <div className="w-full px-4 sm:px-6 lg:px-8 py-8 space-y-6">
                
                {/* 1. HEADER INFO & ATTENDANCE */}
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                    <div className="bg-indigo-600 rounded-xl shadow-lg p-6 text-white relative overflow-hidden lg:col-span-1">
                        <div className="relative z-10">
                            <h3 className="text-2xl font-bold flex items-center gap-2"><FaChalkboardTeacher /> Kelas {classroom.name}</h3>
                            <p className="opacity-90 mt-2 text-sm">Tahun Ajaran: {activeYear.name}</p>
                            <p className="opacity-90 text-sm">Total Siswa: {students.length} Orang</p>
                        </div>
                        <FaChalkboardTeacher className="absolute -right-6 -bottom-6 text-9xl text-white opacity-10" />
                    </div>

                    <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 lg:col-span-2">
                        <h4 className="font-bold text-gray-700 mb-4 flex items-center gap-2"><FaCheckCircle className="text-green-500" /> Absensi Hari Ini</h4>
                        <div className="grid grid-cols-4 gap-2 text-center">
                            <div className="bg-green-50 p-2 rounded border border-green-100"><div className="text-2xl font-bold text-green-600">{todayAttendance.H}</div><div className="text-xs font-bold text-green-500">HADIR</div></div>
                            <div className="bg-blue-50 p-2 rounded border border-blue-100"><div className="text-2xl font-bold text-blue-600">{todayAttendance.S}</div><div className="text-xs font-bold text-blue-500">SAKIT</div></div>
                            <div className="bg-yellow-50 p-2 rounded border border-yellow-100"><div className="text-2xl font-bold text-yellow-600">{todayAttendance.I}</div><div className="text-xs font-bold text-yellow-500">IZIN</div></div>
                            <div className="bg-red-50 p-2 rounded border border-red-100"><div className="text-2xl font-bold text-red-600">{todayAttendance.A}</div><div className="text-xs font-bold text-red-500">ALPHA</div></div>
                        </div>
                    </div>
                </div>

                {/* 2. SECTION APPROVAL (FITUR BARU) */}
                {pendingViolations.length > 0 ? (
                    <div className="bg-white rounded-xl shadow-lg border-l-4 border-orange-500 overflow-hidden mb-8 animate-pulse-slow">
                        <div className="p-4 bg-orange-50 border-b border-orange-100 flex justify-between items-center">
                            <h3 className="font-bold text-orange-800 flex items-center gap-2">
                                <FaBell className="text-orange-600 animate-bounce" /> Butuh Persetujuan ({pendingViolations.length})
                            </h3>
                            <span className="text-xs bg-white px-2 py-1 rounded border border-orange-200 text-orange-600 font-bold">Priority</span>
                        </div>
                        <div className="divide-y divide-gray-100">
                            {pendingViolations.map((v) => (
                                <div key={v.id} className="p-4 flex flex-col md:flex-row justify-between items-start md:items-center gap-4 hover:bg-orange-50/50 transition">
                                    <div>
                                        <div className="flex items-center gap-2 mb-1">
                                            <span className="font-bold text-gray-800">{v.student?.name}</span>
                                            <span className={`text-[10px] px-2 py-0.5 rounded-full uppercase font-bold text-white ${v.points < 0 ? 'bg-red-500' : 'bg-green-500'}`}>
                                                {v.category} ({v.points})
                                            </span>
                                        </div>
                                        <p className="text-sm text-gray-600 font-medium">"{v.violation_name}"</p>
                                        <p className="text-xs text-gray-400 mt-1">Pelapor: {v.reporter?.name} &bull; {v.date}</p>
                                    </div>
                                    <div className="flex items-center gap-2">
                                        <button onClick={() => handleReview(v.id, 'approve')} className="px-3 py-1.5 bg-green-600 text-white rounded-lg text-xs font-bold hover:bg-green-700 flex items-center gap-1">
                                            <FaCheckCircle /> Setujui
                                        </button>
                                        <button onClick={() => handleReview(v.id, 'reject')} className="px-3 py-1.5 bg-gray-600 text-white rounded-lg text-xs font-bold hover:bg-gray-700 flex items-center gap-1">
                                            <FaTimesCircle /> Tolak
                                        </button>
                                        <button onClick={() => handleReview(v.id, 'delete')} className="p-2 text-red-400 hover:text-red-600 transition">
                                            <FaTrash />
                                        </button>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                ) : (
                    <div className="bg-green-50 rounded-lg p-4 text-center border border-green-200 text-green-700 text-sm">
                        <FaCheckCircle className="inline mr-2"/> Tidak ada laporan pending. Semua aman.
                    </div>
                )}

                {/* 3. TABS MANAJEMEN KELAS */}
                <div className="bg-white shadow rounded-lg overflow-hidden flex border-b border-gray-200">
                    <button onClick={() => setActiveTab('organization')} className={`flex-1 py-4 text-center font-bold text-sm flex items-center justify-center gap-2 transition-colors ${activeTab === 'organization' ? 'bg-indigo-50 text-indigo-700 border-b-2 border-indigo-600' : 'text-gray-500 hover:bg-gray-50'}`}>
                        <FaUsers /> Struktur Organisasi
                    </button>
                    <button onClick={() => setActiveTab('picket')} className={`flex-1 py-4 text-center font-bold text-sm flex items-center justify-center gap-2 transition-colors ${activeTab === 'picket' ? 'bg-indigo-50 text-indigo-700 border-b-2 border-indigo-600' : 'text-gray-500 hover:bg-gray-50'}`}>
                        <FaBroom /> Jadwal Piket
                    </button>
                </div>

                <div className="bg-white shadow rounded-lg p-6 min-h-[500px]">
                    {activeTab === 'organization' && (
                        <form onSubmit={submitOrg} className="max-w-4xl mx-auto">
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
                                {orgData.positions.map((pos) => (
                                    <div key={pos.role} className="bg-gray-50 p-4 rounded-lg border border-gray-200">
                                        <label className="block text-xs font-bold text-gray-500 uppercase mb-2 tracking-wider">{pos.role}</label>
                                        <Select options={studentOptions} value={studentOptions.find(opt => opt.value === pos.student_id)} onChange={(opt) => handleOrgChange(pos.role, opt)} placeholder={`Pilih ${pos.role}...`} isClearable className="text-sm" />
                                    </div>
                                ))}
                            </div>
                            <div className="flex justify-end border-t pt-4"><PrimaryButton disabled={processingOrg} className="gap-2"><FaSave /> Simpan Struktur</PrimaryButton></div>
                        </form>
                    )}

                    {activeTab === 'picket' && (
                        <form onSubmit={submitPicket}>
                            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
                                {days.map((day) => (
                                    <div key={day} className="bg-white border border-gray-200 rounded-xl shadow-sm overflow-hidden flex flex-col h-full">
                                        <div className="bg-gray-50 px-4 py-3 border-b border-gray-200 flex items-center gap-2 font-bold text-gray-700 uppercase"><FaCalendarDay className="text-indigo-500"/> {day}</div>
                                        <div className="p-4 flex-1">
                                            <Select isMulti options={studentOptions} value={getPicketValue(day)} onChange={(opts) => handlePicketChange(day, opts)} placeholder={`Petugas ${day}...`} className="text-sm" menuPortalTarget={document.body} styles={{ control: (base) => ({ ...base, minHeight: '80px', alignItems: 'start' }), menuPortal: base => ({ ...base, zIndex: 9999 }) }} />
                                        </div>
                                    </div>
                                ))}
                            </div>
                            <div className="flex justify-end border-t pt-4"><PrimaryButton disabled={processingPicket} className="gap-2"><FaSave /> Simpan Jadwal Piket</PrimaryButton></div>
                        </form>
                    )}
                </div>
            </div>
        </AuthenticatedLayout>
    );
}