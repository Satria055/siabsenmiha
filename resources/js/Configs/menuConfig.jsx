import { 
    FaChalkboardTeacher, 
    FaBuilding, 
    FaUserTie, 
    FaUsers, 
    FaCalendarAlt, 
    FaClipboardCheck, 
    FaBookOpen, 
    FaClock,
    FaFileAlt,
    FaFileMedical,
    FaCheckSquare,
    FaEdit,
    FaUserShield,
    FaCalendarCheck,
    FaQrcode,
    FaUserGraduate,
    FaRunning,
    FaExchangeAlt,
    // Icon Grouping
    FaDatabase,      
    FaChartBar,      
    FaGraduationCap,
    FaClipboardList,
    FaUserCheck,
    FaGavel
} from "react-icons/fa";
import { MdDashboard } from "react-icons/md";

// [MODIFIED] Parameter sekarang menerima object 'user' (bukan hanya string role)
export const getMenus = (user) => {
    
    // Safety check: jika user null atau string (support legacy), handle gracefully
    const role = typeof user === 'string' ? user : (user?.role || '');
    const isHomeroom = user?.is_homeroom || false; // Ambil flag dari props User

    // --- 1. ITEM MENU UMUM (Reusable) ---
    const menuDashboard = { label: 'Dashboard', route: 'dashboard', icon: <MdDashboard /> };
    const menuPosSatpam = { label: 'Scan Gerbang', route: 'gate.scan', icon: <FaQrcode /> };
    const menuDataLembaga = { label: 'Data Lembaga', route: 'schools.index', icon: <FaBuilding /> };
    const menuJadwal = { label: 'Jadwal Pelajaran', route: 'schedules.index', icon: <FaCalendarAlt /> };
    const menuEkskul = { label: 'Ekstrakurikuler', route: 'extracurriculars.index', icon: <FaRunning /> };

    // --- 2. KONFIGURASI PER ROLE (GROUPING) ---

    // =========================================================================
    // ROLE: YAYASAN (SUPER ADMIN)
    // =========================================================================
    const yayasanMenus = [
        menuDashboard,
        
        {
            label: 'Akademik',
            icon: <FaGraduationCap />, 
            children: [
                menuDataLembaga,
                { label: 'Tahun Ajaran', route: 'academic-years.index', icon: <FaCalendarCheck /> },
                { label: 'Aturan Jam Kerja', route: 'work-shifts.index', icon: <FaClock /> },
                menuEkskul,
                { label: 'Kenaikan & Lulus', route: 'promotion.index', icon: <FaExchangeAlt /> },
                { label: 'Manajemen Admin', route: 'admins.index', icon: <FaUserShield /> },
            ]
        },

        {
            label: 'Data Master',
            icon: <FaDatabase />,
            children: [
                { label: 'Data Pegawai', route: 'teachers.index', icon: <FaUserTie /> },
                { label: 'Data Siswa', route: 'students.index', icon: <FaUsers /> },
            ]
        },

        {
            label: 'Operasional',
            icon: <FaClipboardList />,
            children: [
                menuPosSatpam, 
                menuJadwal, 
                { label: 'Approval Izin', route: 'permissions.index', icon: <FaCheckSquare /> },
                { label: 'Absensi Manual', route: 'attendance.manual.index', icon: <FaEdit /> },
                { label: 'Bimbingan Konseling', route: 'counseling.index', icon: <FaGavel /> },
            ]
        },

        {
            label: 'Laporan',
            icon: <FaChartBar />,
            children: [
                { label: 'Laporan Pegawai', route: 'reports.attendance', icon: <FaClipboardCheck /> },
                { label: 'Laporan Mengajar', route: 'reports.teaching-journal', icon: <FaChalkboardTeacher /> }, 
                { label: 'Laporan Siswa', route: 'reports.students', icon: <FaUserGraduate /> },
            ]
        }
    ];

    // =========================================================================
    // ROLE: ADMIN SEKOLAH
    // =========================================================================
    const adminSekolahMenus = [
        menuDashboard,

        {
            label: 'Data Master',
            icon: <FaDatabase />,
            children: [
                menuDataLembaga,
                { label: 'Data Pegawai', route: 'teachers.index', icon: <FaUserTie /> },
                { label: 'Data Siswa', route: 'students.index', icon: <FaUsers /> },
                { label: 'Data Kelas', route: 'classrooms.index', icon: <FaChalkboardTeacher /> },
                { label: 'Data Mapel', route: 'subjects.index', icon: <FaBookOpen /> },
            ]
        },

        {
            label: 'Akademik',
            icon: <FaGraduationCap />,
            children: [
                { label: 'Jam Pembelajaran', route: 'timeslots.index', icon: <FaClock /> },
                menuEkskul,
                menuJadwal,
                { label: 'Kenaikan & Lulus', route: 'promotion.index', icon: <FaExchangeAlt /> },
                { label: 'Bimbingan Konseling', route: 'counseling.index', icon: <FaGavel /> },
            ]
        },

        {
            label: 'Presensi & Laporan',
            icon: <FaClipboardCheck />,
            children: [
                menuPosSatpam,
                { label: 'Approval Izin', route: 'permissions.index', icon: <FaCheckSquare /> },
                { label: 'Laporan Pegawai', route: 'reports.attendance', icon: <FaFileAlt /> },
                { label: 'Laporan Mengajar', route: 'reports.teaching-journal', icon: <FaChalkboardTeacher /> },
                { label: 'Laporan Siswa', route: 'reports.students', icon: <FaUserGraduate /> },
            ]
        }
    ];

    // =========================================================================
    // ROLE: GURU (DYNAMIC)
    // =========================================================================
    
    // Menu dasar guru
    let guruMenus = [
        menuDashboard,
        menuPosSatpam, 
        { label: 'Absensi Masuk', route: 'attendance.create', icon: <FaClipboardCheck /> },
        { label: 'Pengajuan Izin', route: 'permissions.index', icon: <FaFileAlt /> },
        { label: 'Bimbingan Konseling', route: 'counseling.index', icon: <FaGavel /> },
        
        { label: 'Input Jurnal', route: 'journals.index', icon: <FaBookOpen /> },
        { label: 'Laporan Kinerja', route: 'reports.teaching-journal', icon: <FaChartBar /> },
        
        menuEkskul,
    ];

    // [LOGIC KUNCI] Jika user adalah Wali Kelas, sisipkan menu "Wali Kelas"
    if (isHomeroom) {
        // Kita masukkan sebelum menu Ekstrakurikuler (index ke-6)
        guruMenus.splice(6, 0, { 
            label: 'Wali Kelas', 
            route: 'homeroom.index', 
            icon: <FaUserCheck /> 
        });
    }

    // =========================================================================
    // STAFF & SISWA
    // =========================================================================

    const staffMenus = [
        menuDashboard,
        menuPosSatpam, 
        { label: 'Absensi Masuk', route: 'attendance.create', icon: <FaClipboardCheck /> },
        { label: 'Pengajuan Izin', route: 'permissions.index', icon: <FaFileAlt /> },
    ];

    const siswaMenus = [
        menuDashboard,
        { label: 'Jadwal Saya', route: 'schedules.my', icon: <FaCalendarAlt /> },
        menuEkskul,
        { label: 'Riwayat Absensi', route: 'attendance.history', icon: <FaClipboardCheck /> },
        { label: 'Ajukan Izin', route: 'my-permission.create', icon: <FaFileMedical /> },
    ];

    // --- SWITCHER UTAMA --- //
    switch (role) {
        case 'yayasan': return yayasanMenus;
        case 'admin_sekolah': return adminSekolahMenus;
        case 'guru': return guruMenus;
        case 'staff': return staffMenus;
        case 'siswa': return siswaMenus;
        default: return [menuDashboard];
    }
};