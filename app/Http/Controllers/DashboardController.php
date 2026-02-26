<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use Inertia\Inertia;
use Illuminate\Support\Facades\Auth;
use App\Models\User;
use App\Models\Student;
use App\Models\School;
use App\Models\Schedule;
use App\Models\StudentAttendance;
use App\Models\AttendanceSummary; // <--- GUNAKAN INI
use App\Models\Permission;
use App\Models\StudentPermission;
use Carbon\Carbon;
use Illuminate\Support\Facades\DB;

class DashboardController extends Controller
{
    public function index()
    {
        $user = Auth::user();
        $role = $user->role;
        $today = Carbon::now()->format('Y-m-d');
        $dayName = strtolower(Carbon::now()->translatedFormat('l')); 

        // VALIDASI KEAMANAN
        if ($role !== 'yayasan' && !$user->school_id) {
            Auth::guard('web')->logout();
            return redirect()->route('login')->withErrors(['login_id' => 'Akun tanpa sekolah.']);
        }

        $data = [];

        switch ($role) {
            // =================================================================
            // 1. YAYASAN (HELICOPTER VIEW + COMPARISON CHART)
            // =================================================================
            case 'yayasan':
                $schools = School::withCount([
                    'students' => fn($q) => $q->where('status', 'active'),
                    'users as teachers_count' => fn($q) => $q->where('role', 'guru')
                ])->orderBy('name', 'asc')->get();

                // CHART: Perbandingan Kehadiran Hari Ini Antar Sekolah
                // Mengambil data real-time dari StudentAttendance hari ini
                $attendanceStats = DB::table('student_attendances')
                    ->select('school_id', DB::raw('count(*) as total_present'))
                    ->where('date', $today)
                    ->whereIn('status', ['H', 'T']) // Hadir & Terlambat
                    ->groupBy('school_id')
                    ->pluck('total_present', 'school_id');

                $chartLabels = [];
                $chartData = [];

                foreach ($schools as $school) {
                    $chartLabels[] = $school->name;
                    // Hitung Persentase: (Hadir / Total Siswa) * 100
                    $present = $attendanceStats[$school->id] ?? 0;
                    $total = $school->students_count > 0 ? $school->students_count : 1;
                    $chartData[] = round(($present / $total) * 100, 1);
                }

                $data = [
                    'total_schools'      => $schools->count(),
                    'total_students_all' => Student::where('status', 'active')->count(),
                    'total_teachers_all' => User::where('role', 'guru')->count(),
                    'schools_data'       => $schools,
                    // Data Grafik
                    'chart' => [
                        'labels' => $chartLabels,
                        'series' => $chartData
                    ]
                ];
                break;

            // =================================================================
            // 2. ADMIN SEKOLAH (OPERATIONAL + TREND CHART)
            // =================================================================
            case 'admin_sekolah':
                $schoolId = $user->school_id;

                // Hitung Angka Statis
                $totalStudents = Student::where('school_id', $schoolId)->where('status', 'active')->count();
                $totalTeachers = User::where('role', 'guru')->where(function($q) use ($schoolId) {
                        $q->where('school_id', $schoolId)
                          ->orWhereHas('schools', fn($sq) => $sq->where('school_id', $schoolId));
                    })->count();
                
                $presentToday = StudentAttendance::where('school_id', $schoolId)
                    ->where('date', $today)
                    ->whereIn('status', ['H', 'T']) 
                    ->count();

                // Pending Requests
                $pendingPermissions = Permission::whereHas('user', fn($q) => $q->where('school_id', $schoolId))
                    ->where('status', 'pending')->count();
                if (class_exists(StudentPermission::class)) {
                    $pendingPermissions += StudentPermission::where('school_id', $schoolId)
                        ->where('status', 'pending')->count();
                }

                // CHART: Tren Kehadiran 7 Hari Terakhir (Menggunakan Summary Table)
                $startDate = Carbon::now()->subDays(6);
                $endDate = Carbon::now();
                
                // Ambil data dari tabel SUMMARY (Sangat Cepat)
                $trends = AttendanceSummary::where('school_id', $schoolId)
                    ->where('summariable_type', Student::class) // Hanya Siswa
                    ->whereBetween('date', [$startDate->format('Y-m-d'), $endDate->format('Y-m-d')])
                    ->whereIn('status', ['H', 'T'])
                    ->selectRaw('date, count(*) as total')
                    ->groupBy('date')
                    ->orderBy('date')
                    ->pluck('total', 'date');

                // Format Data untuk ChartJS
                $trendLabels = [];
                $trendData = [];
                $period = \Carbon\CarbonPeriod::create($startDate, $endDate);

                foreach ($period as $dt) {
                    $dateKey = $dt->format('Y-m-d');
                    $trendLabels[] = $dt->translatedFormat('D, d M'); // Senin, 21 Jan
                    $trendData[] = $trends[$dateKey] ?? 0;
                }

                // Recent Activities (Live)
                $recentActivities = StudentAttendance::with(['student'])
                    ->where('school_id', $schoolId)
                    ->where('date', $today)
                    ->latest()
                    ->take(5)
                    ->get()
                    ->map(function($att) {
                        // Mapping status database (A/H/T) ke Label
                        $statusMap = ['H' => 'Hadir', 'T' => 'Terlambat', 'S' => 'Sakit', 'I' => 'Izin', 'A' => 'Alpha'];
                        $label = $statusMap[strtoupper($att->status)] ?? '-';
                        
                        return [
                            'id' => $att->id,
                            'name' => $att->student->name,
                            'desc' => "Melakukan presensi ($label)",
                            'time' => Carbon::parse($att->created_at)->format('H:i'),
                            'status' => strtolower($att->status) // untuk warna badge
                        ];
                    });

                $data = [
                    'total_teachers'        => $totalTeachers,
                    'total_students'        => $totalStudents,
                    'present_today'         => $presentToday,
                    'attendance_percentage' => $totalStudents > 0 ? round(($presentToday / $totalStudents) * 100) : 0,
                    'pending_requests'      => $pendingPermissions,
                    'recent_activities'     => $recentActivities,
                    // Data Grafik
                    'chart' => [
                        'labels' => $trendLabels,
                        'series' => $trendData
                    ]
                ];
                break;

            case 'guru':
                $schedules = Schedule::with(['classroom', 'subject', 'timeSlot'])
                    ->where('teacher_id', $user->id)
                    ->where('day', $dayName)
                    ->orderBy('time_slot_id') 
                    ->get();
                
                $data = ['schedules' => $schedules, 'today_label' => $dayName];
                break;

            case 'siswa':
                $data = ['message' => 'Selamat Belajar, ' . $user->name];
                break;
        }

        return Inertia::render('Dashboard', [
            'role' => $role,
            'stats' => $data,
            'school_name' => $user->school->name ?? 'Yayasan Pendidikan Mabadi\'ul Ihsan'
        ]);
    }
}