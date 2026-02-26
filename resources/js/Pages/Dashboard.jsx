import React from 'react';
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, Link } from '@inertiajs/react';
import { 
    FaBuilding, FaUserTie, FaUsers, FaChalkboardTeacher, 
    FaCalendarCheck, FaSchool, FaClock, FaCheckCircle, 
    FaChartPie, FaBell, FaArrowRight, FaClipboardCheck,
    FaQrcode, FaChartLine
} from 'react-icons/fa';

// --- CHART JS IMPORTS ---
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  Title,
  Tooltip,
  Legend,
  Filler
} from 'chart.js';
import { Line, Bar } from 'react-chartjs-2';

// Register ChartJS
ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  Title,
  Tooltip,
  Legend,
  Filler
);

// --- SUB-COMPONENTS ---

const WelcomeBanner = ({ user, roleLabel }) => (
    <div className="bg-gradient-to-r from-indigo-700 to-indigo-500 rounded-xl shadow-lg p-8 mb-8 text-white relative overflow-hidden">
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
                <h3 className="text-3xl font-extrabold tracking-tight">Halo, {user.name}</h3>
                <p className="text-indigo-100 mt-2 text-base font-medium opacity-90">
                    Selamat datang di Panel Kontrol <span className="bg-white/20 px-2 py-0.5 rounded text-sm uppercase tracking-wider mx-1">{roleLabel}</span>
                </p>
            </div>
            <div className="bg-white/10 backdrop-blur-md px-5 py-3 rounded-lg border border-white/20 text-center min-w-[180px]">
                <span className="block text-xs uppercase tracking-wider opacity-75 mb-1">Hari Ini</span>
                <span className="block text-xl font-bold font-mono">
                    {new Date().toLocaleDateString('id-ID', { weekday: 'long', day: 'numeric', month: 'short' })}
                </span>
            </div>
        </div>
        <div className="absolute top-0 right-0 w-64 h-64 bg-white opacity-5 rounded-full blur-3xl -mr-16 -mt-16 pointer-events-none"></div>
    </div>
);

// --- CHART COMPONENT: ADMIN SEKOLAH (LINE) ---
const AttendanceTrendChart = ({ labels, data }) => {
    const options = {
        responsive: true,
        plugins: {
            legend: { display: false },
            title: { display: false },
        },
        scales: {
            y: { beginAtZero: true, grid: { color: '#f3f4f6' } },
            x: { grid: { display: false } }
        },
        elements: {
            line: { tension: 0.4 } // Smooth curves
        }
    };

    const chartData = {
        labels,
        datasets: [
            {
                label: 'Siswa Hadir',
                data: data,
                borderColor: 'rgb(79, 70, 229)', // Indigo 600
                backgroundColor: 'rgba(79, 70, 229, 0.1)',
                fill: true,
                pointBackgroundColor: '#fff',
                pointBorderColor: 'rgb(79, 70, 229)',
                pointRadius: 4,
            },
        ],
    };

    return <Line options={options} data={chartData} />;
};

// --- CHART COMPONENT: YAYASAN (BAR) ---
const SchoolComparisonChart = ({ labels, data }) => {
    const options = {
        responsive: true,
        plugins: {
            legend: { display: false },
            tooltip: {
                callbacks: {
                    label: function(context) {
                        return context.parsed.y + '% Kehadiran';
                    }
                }
            }
        },
        scales: {
            y: { 
                beginAtZero: true, 
                max: 100,
                grid: { color: '#f3f4f6' } 
            },
            x: { grid: { display: false } }
        },
        borderRadius: 6,
    };

    const chartData = {
        labels,
        datasets: [
            {
                label: '% Kehadiran',
                data: data,
                backgroundColor: 'rgba(59, 130, 246, 0.8)', // Blue 500
            },
        ],
    };

    return <Bar options={options} data={chartData} />;
};

// --- UTILS COMPONENT ---
const AdminStatCard = ({ title, value, subtitle, icon, colorClass, bgClass }) => (
    <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200 flex items-center gap-5 transition hover:-translate-y-1 hover:shadow-md">
        <div className={`w-14 h-14 rounded-full flex items-center justify-center text-2xl ${bgClass} ${colorClass}`}>
            {icon}
        </div>
        <div>
            <p className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-1">{title}</p>
            <h4 className="text-3xl font-bold text-gray-900 leading-none">{value}</h4>
            {subtitle && <p className={`text-xs mt-2 font-medium ${colorClass}`}>{subtitle}</p>}
        </div>
    </div>
);

const SchoolUnitCard = ({ school }) => (
    <div className="bg-white rounded-xl shadow-sm border border-gray-200 hover:shadow-md hover:border-indigo-300 transition-all duration-300 group overflow-hidden flex flex-col h-full">
        <div className="p-6 flex-1">
            <div className="flex items-start justify-between mb-4">
                <div className="w-12 h-12 rounded-lg bg-indigo-50 text-indigo-600 flex items-center justify-center text-xl group-hover:scale-110 transition-transform">
                    <FaSchool />
                </div>
                <div className="px-3 py-1 bg-green-50 text-green-700 border border-green-100 rounded-full text-[10px] font-bold uppercase tracking-wider">Aktif</div>
            </div>
            <h4 className="text-lg font-bold text-gray-900 mb-1 group-hover:text-indigo-700 transition-colors line-clamp-1">{school.name}</h4>
            <div className="grid grid-cols-2 gap-3 mt-4">
                <div className="bg-blue-50 rounded-lg p-3 border border-blue-100">
                    <div className="flex items-center gap-2 text-blue-600 mb-1"><FaUsers size={12} /><span className="text-[10px] font-bold uppercase">Siswa</span></div>
                    <span className="text-xl font-bold text-gray-800">{school.students_count}</span>
                </div>
                <div className="bg-purple-50 rounded-lg p-3 border border-purple-100">
                    <div className="flex items-center gap-2 text-purple-600 mb-1"><FaChalkboardTeacher size={12} /><span className="text-[10px] font-bold uppercase">Guru</span></div>
                    <span className="text-xl font-bold text-gray-800">{school.teachers_count}</span>
                </div>
            </div>
        </div>
        <div className="bg-gray-50 px-6 py-3 border-t border-gray-100 flex justify-end items-center">
            <Link href={route('schools.edit', school.id)} className="text-xs font-bold text-indigo-600 flex items-center gap-1 cursor-pointer group-hover:underline hover:text-indigo-800 transition-colors">
                Lihat Detail <FaArrowRight size={10} />
            </Link>
        </div>
    </div>
);

export default function Dashboard({ auth, stats, role }) {
    const { user } = auth;
    const roleLabels = { 'yayasan': 'Administrator Yayasan', 'admin_sekolah': 'Admin Unit Sekolah', 'guru': 'Guru Pengajar', 'siswa': 'Siswa', 'staff': 'Staff TU' };

    // --- VIEW: YAYASAN ---
    const renderYayasan = () => (
        <div className="space-y-8">
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* Stats Cards */}
                <div className="lg:col-span-2 grid grid-cols-1 sm:grid-cols-3 gap-6">
                    <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-200 flex flex-col justify-between">
                        <div><p className="text-gray-500 text-xs font-bold uppercase mb-1">Total Unit</p><h3 className="text-4xl font-bold text-gray-900">{stats.total_schools}</h3></div>
                        <div className="self-end w-10 h-10 bg-indigo-50 text-indigo-600 rounded-full flex items-center justify-center"><FaBuilding /></div>
                    </div>
                    <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-200 flex flex-col justify-between">
                        <div><p className="text-gray-500 text-xs font-bold uppercase mb-1">Total Siswa</p><h3 className="text-4xl font-bold text-gray-900">{stats.total_students_all}</h3></div>
                        <div className="self-end w-10 h-10 bg-blue-50 text-blue-600 rounded-full flex items-center justify-center"><FaUsers /></div>
                    </div>
                    <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-200 flex flex-col justify-between">
                        <div><p className="text-gray-500 text-xs font-bold uppercase mb-1">Total Guru</p><h3 className="text-4xl font-bold text-gray-900">{stats.total_teachers_all}</h3></div>
                        <div className="self-end w-10 h-10 bg-purple-50 text-purple-600 rounded-full flex items-center justify-center"><FaUserTie /></div>
                    </div>
                </div>

                {/* CHART: School Comparison */}
                <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
                    <h4 className="font-bold text-gray-800 mb-4 flex items-center gap-2 text-sm uppercase">
                        <FaChartPie className="text-indigo-600"/> Absensi Hari Ini (%)
                    </h4>
                    <div className="h-40">
                        <SchoolComparisonChart labels={stats.chart?.labels || []} data={stats.chart?.series || []} />
                    </div>
                </div>
            </div>

            <div>
                <h3 className="text-lg font-bold text-gray-800 mb-6 flex items-center gap-2 border-b border-gray-100 pb-2">
                    <FaSchool className="text-indigo-600" /> Daftar Unit Sekolah
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {stats.schools_data?.map(school => <SchoolUnitCard key={school.id} school={school} />)}
                </div>
            </div>
        </div>
    );

    // --- VIEW: ADMIN SEKOLAH ---
    const renderAdminSekolah = () => (
        <div className="space-y-8">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                <AdminStatCard title="Total Siswa" value={stats.total_students} icon={<FaUsers />} colorClass="text-blue-600" bgClass="bg-blue-50" />
                <AdminStatCard title="Kehadiran" value={`${stats.attendance_percentage}%`} subtitle={`${stats.present_today} hadir hari ini`} icon={<FaChartPie />} colorClass="text-emerald-600" bgClass="bg-emerald-50" />
                <AdminStatCard title="Total Guru" value={stats.total_teachers} icon={<FaChalkboardTeacher />} colorClass="text-purple-600" bgClass="bg-purple-50" />
                
                {/* Pending Request */}
                <div className={`p-6 rounded-xl shadow-sm border flex items-center gap-5 transition hover:-translate-y-1 ${stats.pending_requests > 0 ? 'bg-orange-50 border-orange-200' : 'bg-white border-gray-200'}`}>
                    <div className={`w-14 h-14 rounded-full flex items-center justify-center text-2xl ${stats.pending_requests > 0 ? 'bg-orange-100 text-orange-600 animate-pulse' : 'bg-gray-100 text-gray-400'}`}><FaBell /></div>
                    <div>
                        <p className={`text-xs font-bold uppercase tracking-wider mb-1 ${stats.pending_requests > 0 ? 'text-orange-800' : 'text-gray-400'}`}>Butuh Approval</p>
                        <h4 className={`text-3xl font-bold leading-none ${stats.pending_requests > 0 ? 'text-orange-700' : 'text-gray-900'}`}>{stats.pending_requests}</h4>
                        <Link href={route('permissions.index')} className="text-xs underline mt-2 block hover:text-indigo-600 font-bold">Lihat Pengajuan</Link>
                    </div>
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                {/* CHART: Weekly Trend */}
                <div className="lg:col-span-2 bg-white rounded-xl shadow-sm border border-gray-200 p-6">
                    <div className="flex justify-between items-center mb-6">
                        <h4 className="font-bold text-gray-800 flex items-center gap-2">
                            <FaChartLine className="text-indigo-600" /> Tren Kehadiran Siswa (7 Hari)
                        </h4>
                    </div>
                    <div className="h-64 w-full">
                        <AttendanceTrendChart labels={stats.chart?.labels || []} data={stats.chart?.series || []} />
                    </div>
                </div>

                {/* Quick Shortcuts & Live Activity */}
                <div className="space-y-6">
                     <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
                        <h4 className="font-bold text-gray-800 mb-4 border-b border-gray-100 pb-2">Akses Cepat</h4>
                        <div className="space-y-3">
                            <Link href={route('gate.scan')} className="block w-full text-left px-4 py-3 bg-indigo-50 hover:bg-indigo-100 text-indigo-700 rounded-lg text-sm font-bold transition flex justify-between items-center group shadow-sm border border-indigo-100">
                                <div className="flex items-center gap-2"><FaQrcode /><span>Scan Gate / Masuk</span></div><FaArrowRight className="group-hover:translate-x-1 transition-transform" />
                            </Link>
                            <Link href={route('reports.attendance')} className="block w-full text-left px-4 py-3 bg-white hover:bg-gray-50 text-gray-700 rounded-lg text-sm font-bold transition flex justify-between items-center group shadow-sm border border-gray-200">
                                <span>Laporan Harian</span> <FaArrowRight className="group-hover:translate-x-1 transition-transform" />
                            </Link>
                        </div>
                    </div>

                    <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
                        <div className="px-6 py-3 border-b border-gray-100 bg-gray-50 flex justify-between items-center">
                            <h4 className="font-bold text-gray-800 text-sm">Presensi Terkini</h4>
                            <span className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></span>
                        </div>
                        <div className="divide-y divide-gray-50">
                            {stats.recent_activities?.map((act, idx) => (
                                <div key={idx} className="px-6 py-3 hover:bg-gray-50 transition flex justify-between items-center">
                                    <div>
                                        <div className="font-bold text-gray-800 text-xs">{act.name}</div>
                                        <div className="text-[10px] text-gray-500">{act.desc}</div>
                                    </div>
                                    <span className="text-xs font-mono font-bold text-gray-600">{act.time}</span>
                                </div>
                            ))}
                            {(!stats.recent_activities || stats.recent_activities.length === 0) && (
                                <div className="p-4 text-center text-gray-400 text-xs italic">Belum ada data.</div>
                            )}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );

    // --- VIEW: GURU ---
    const renderGuru = () => (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            <div className="lg:col-span-2 space-y-6">
                <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
                    <div className="px-6 py-5 border-b border-gray-100 bg-gray-50/50 flex justify-between items-center">
                        <h3 className="font-bold text-gray-800 flex items-center gap-2"><FaCalendarCheck className="text-indigo-600"/> Jadwal Mengajar</h3>
                        <span className="text-xs font-bold bg-indigo-100 text-indigo-700 px-3 py-1 rounded-full uppercase tracking-wider">{stats.today_label}</span>
                    </div>
                    <div className="p-6">
                        {stats.schedules && stats.schedules.length > 0 ? (
                            <div className="space-y-4">
                                {stats.schedules.map((sch, index) => (
                                    <div key={sch.id} className="flex items-start gap-4">
                                        <div className="flex flex-col items-center pt-1">
                                            <div className="w-3 h-3 bg-indigo-500 rounded-full ring-4 ring-indigo-50"></div>
                                            {index !== stats.schedules.length - 1 && <div className="w-0.5 h-full bg-gray-200 my-1"></div>}
                                        </div>
                                        <div className="flex-1 bg-white border border-gray-200 rounded-xl p-4 hover:border-indigo-300 hover:shadow-sm transition-all group">
                                            <div className="flex justify-between items-start mb-2">
                                                <div className="flex items-center gap-2 text-indigo-700 font-bold text-sm"><FaClock className="text-indigo-400" />{sch.time_slot?.start_time.substring(0,5)} - {sch.time_slot?.end_time.substring(0,5)}</div>
                                                <span className="text-[10px] font-bold bg-gray-100 text-gray-500 px-2 py-1 rounded border border-gray-200 uppercase">{sch.time_slot?.name}</span>
                                            </div>
                                            <h4 className="font-bold text-gray-800 text-lg group-hover:text-indigo-600 transition">{sch.subject?.name}</h4>
                                            <div className="flex items-center gap-2 text-sm text-gray-500 mt-1"><FaChalkboardTeacher /> Kelas: <span className="text-gray-900 font-medium">{sch.classroom?.name}</span></div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        ) : (
                            <div className="flex flex-col items-center justify-center py-12 text-center bg-gray-50/50 rounded-lg border border-dashed border-gray-200">
                                <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mb-3"><FaCheckCircle className="text-green-600 text-2xl" /></div>
                                <h4 className="text-gray-900 font-bold">Bebas Tugas</h4>
                                <p className="text-gray-500 text-sm mt-1">Tidak ada jadwal mengajar tercatat hari ini.</p>
                            </div>
                        )}
                    </div>
                </div>
            </div>
            <div className="space-y-6">
                <div className="bg-gradient-to-br from-indigo-600 to-purple-700 rounded-xl shadow-lg p-6 text-white relative overflow-hidden">
                    <h4 className="font-bold text-lg mb-2 relative z-10">Motto Hari Ini</h4>
                    <p className="text-indigo-100 italic text-sm relative z-10 font-medium leading-relaxed">"Pendidikan adalah senjata paling mematikan di dunia, karena dengan pendidikan, Anda dapat mengubah dunia."</p>
                    <p className="text-right text-xs mt-4 font-bold opacity-80 relative z-10">- Nelson Mandela</p>
                    <div className="absolute top-0 right-0 w-32 h-32 bg-white opacity-10 rounded-full blur-2xl -mr-10 -mt-10"></div>
                </div>
                <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
                   <h4 className="font-bold text-gray-800 mb-4 flex items-center gap-2 border-b border-gray-100 pb-2"><FaUserTie className="text-indigo-600"/> Profil Pegawai</h4>
                   <ul className="space-y-4 text-sm">
                       <li className="flex justify-between items-center"><span className="text-gray-500">NIPY</span><span className="font-bold text-gray-800 bg-gray-50 px-2 py-1 rounded">{user.nipy || '-'}</span></li>
                       <li className="flex justify-between items-start"><span className="text-gray-500">Unit Sekolah</span><span className="font-bold text-gray-800 text-right max-w-[150px] leading-tight">{auth.school?.name}</span></li>
                       <li className="flex justify-between items-center pt-2"><span className="text-gray-500">Status</span><span className="bg-green-100 text-green-700 px-3 py-1 rounded-full text-[10px] font-bold flex items-center gap-1 uppercase tracking-wide"><span className="w-1.5 h-1.5 bg-green-500 rounded-full animate-pulse"></span> Aktif</span></li>
                   </ul>
                </div>
            </div>
        </div>
    );

    return (
        <AuthenticatedLayout header={<h2 className="font-semibold text-xl text-gray-800 leading-tight">Dashboard Overview</h2>}>
            <Head title="Dashboard" />
            <div className="mt-6 mb-12">
                <WelcomeBanner user={user} roleLabel={roleLabels[role] || role} />
                <div className="animate-fade-in-up">
                    {role === 'yayasan' && renderYayasan()}
                    {role === 'admin_sekolah' && renderAdminSekolah()}
                    {role === 'guru' && renderGuru()}
                    {role === 'siswa' && (
                        <div className="bg-white p-12 rounded-xl shadow-sm text-center border border-gray-200">
                            <div className="w-24 h-24 bg-blue-50 rounded-full flex items-center justify-center mx-auto mb-6"><FaUsers className="text-blue-500 text-4xl" /></div>
                            <h3 className="text-2xl font-bold text-gray-800">Panel Siswa</h3>
                            <p className="text-gray-500 mt-2 max-w-md mx-auto">Selamat belajar! Silakan akses menu Jadwal Pelajaran atau Riwayat Absensi melalui sidebar di sebelah kiri.</p>
                        </div>
                    )}
                </div>
            </div>
        </AuthenticatedLayout>
    );
}