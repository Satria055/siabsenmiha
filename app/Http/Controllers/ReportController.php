<?php

namespace App\Http\Controllers;

use App\Models\User;
use App\Models\School;
use App\Models\AcademicYear;
use App\Models\TeachingJournal;
use App\Models\AttendanceSummary;
use Illuminate\Http\Request;
use Carbon\Carbon;
use Inertia\Inertia;
use Illuminate\Support\Facades\Auth;
use Barryvdh\DomPDF\Facade\Pdf;
use Maatwebsite\Excel\Facades\Excel;
use App\Exports\AttendanceExport;
use Illuminate\Pagination\LengthAwarePaginator;

class ReportController extends Controller
{
    /**
     * =========================================================================
     * LAPORAN 1: ABSENSI KEHADIRAN (OPTIMIZED)
     * =========================================================================
     */
    public function index(Request $request)
    {
        $data = $this->getReportData($request);
        
        $allReportData = $data['reportData'];
        $grandTotal = $data['grandTotal'];

        // Manual Pagination untuk Array
        $page = LengthAwarePaginator::resolveCurrentPage();
        $perPage = 10;
        $offset = ($page - 1) * $perPage;
        $currentItems = array_slice($allReportData, $offset, $perPage);
        
        $paginatedReport = new LengthAwarePaginator(
            $currentItems, 
            count($allReportData), 
            $perPage, 
            $page, 
            ['path' => $request->url(), 'query' => $request->query()]
        );

        return Inertia::render('Reports/Attendance', [
            'reportData' => $paginatedReport,
            'grandTotal' => $grandTotal,
            'schools' => School::select('id', 'name')->get(),
            'academicYears' => AcademicYear::orderBy('created_at', 'desc')->get(),
            'filters' => [
                'month' => $data['month'], 
                'year' => $data['year'], 
                'school_id' => $data['schoolId'],
                'academic_year_id' => $data['academicYearId']
            ],
            'canFilterSchool' => Auth::user()->role === 'yayasan'
        ]);
    }

    public function exportPdf(Request $request)
    {
        $data = $this->getReportData($request);
        $school = School::find($data['schoolId']);
        $acYearName = AcademicYear::find($data['academicYearId'])?->name ?? 'Unknown';

        $pdf = Pdf::loadView('reports.attendance_pdf', [
            'data' => $data['reportData'],
            'month' => $data['month'],
            'year' => $data['year'],
            'school' => $school,
            'academic_year_name' => $acYearName,
            'daysInMonth' => $data['daysInMonth']
        ])->setPaper('a4', 'landscape');

        return $pdf->download('Laporan_Absensi_'. $data['month'] .'-'. $data['year'] .'.pdf');
    }

    public function exportExcel(Request $request)
    {
        $data = $this->getReportData($request);
        $school = School::find($data['schoolId']);

        return Excel::download(new AttendanceExport(
            $data['reportData'], 
            $data['month'], 
            $data['year'],
            $school,
            $data['daysInMonth']
        ), 'Laporan_Absensi.xlsx');
    }

    /**
     * LOGIC UTAMA (REFACTORED - READ ONLY SUMMARY)
     */
    private function getReportData(Request $request)
    {
        $user = Auth::user();
        $month = (int) ($request->month ?? Carbon::now()->month);
        $year = (int) ($request->year ?? Carbon::now()->year);
        
        // 1. Filter Sekolah
        $schoolId = $request->school_id ? (int)$request->school_id : null;
        if (in_array($user->role, ['admin_sekolah', 'guru', 'staff'])) {
            $schoolId = $user->school_id;
        }
        if (!$schoolId && $user->role === 'yayasan') {
            $firstSchool = School::orderBy('id', 'asc')->first();
            $schoolId = $firstSchool ? $firstSchool->id : null;
        }

        $activeYear = AcademicYear::where('is_active', true)->first();
        $academicYearId = $request->academic_year_id 
            ? (int)$request->academic_year_id 
            : ($activeYear ? $activeYear->id : null);

        // 2. Ambil List Pegawai (Homebase + Tamu)
        $usersQuery = User::whereIn('role', ['guru', 'staff'])
            ->where(function($q) use ($schoolId) {
                $q->where('school_id', $schoolId)
                  ->orWhereHas('schools', function($sq) use ($schoolId) {
                      $sq->where('school_id', $schoolId);
                  });
            })
            ->orderBy('name');

        if (in_array($user->role, ['guru', 'staff'])) {
            $usersQuery->where('id', $user->id);
        }

        $employees = $usersQuery->get();

        // 3. AMBIL DATA DARI TABEL SUMMARY (Optimized Query)
        // Tidak lagi load relasi 'attendances' yang berat. Cukup baca 'AttendanceSummary'.
        $summaries = AttendanceSummary::where('summariable_type', User::class)
            ->whereIn('summariable_id', $employees->pluck('id'))
            ->whereMonth('date', $month)
            ->whereYear('date', $year)
            ->where('school_id', $schoolId) 
            ->get()
            ->groupBy('summariable_id');

        $reportData = [];
        $daysInMonth = Carbon::createFromDate($year, $month)->daysInMonth;
        
        $grandTotal = ['hadir' => 0, 'sakit' => 0, 'izin' => 0, 'cuti' => 0, 'alpha' => 0, 'terlambat' => 0];

        foreach ($employees as $emp) {
            $stats = ['hadir' => 0, 'sakit' => 0, 'izin' => 0, 'cuti' => 0, 'alpha' => 0, 'terlambat_kali' => 0, 'terlambat_menit' => 0];
            $dailyLog = [];
            
            // Map summary pegawai ini, jadikan tanggal sebagai Key untuk akses O(1)
            $empSummaries = $summaries->get($emp->id, collect())->keyBy('date');

            for ($d = 1; $d <= $daysInMonth; $d++) {
                $dateStr = sprintf('%04d-%02d-%02d', $year, $month, $d);
                $rec = $empSummaries->get($dateStr); // Ambil dari hasil query summary

                $code = '-'; 
                $status = '-';

                if ($rec) {
                    $code = $rec->status; // Values: H, S, I, A, T, L, C
                    
                    // Logic Mapping Status ke Statistik
                    if ($code === 'H') { 
                        $status = 'Hadir'; 
                        $stats['hadir']++; 
                    } 
                    elseif ($code === 'T') { 
                        $status = 'Terlambat (' . $rec->late_minutes . 'm)';
                        $stats['terlambat_kali']++; 
                        $stats['terlambat_menit'] += $rec->late_minutes;
                        $stats['hadir']++; // Terlambat tetap dihitung sebagai kehadiran
                    }
                    elseif ($code === 'S') { $status = 'Sakit'; $stats['sakit']++; }
                    elseif ($code === 'I') { $status = 'Izin'; $stats['izin']++; }
                    elseif ($code === 'C') { $status = 'Cuti'; $stats['cuti']++; }
                    elseif ($code === 'A') { $status = 'Alpha'; $stats['alpha']++; }
                    elseif ($code === 'L') { $status = 'Libur'; }
                }

                $dailyLog[] = ['date' => $d, 'code' => $code, 'status' => $status];
            }

            // Update Grand Total
            $grandTotal['hadir'] += $stats['hadir'];
            $grandTotal['sakit'] += $stats['sakit'];
            $grandTotal['izin'] += $stats['izin'];
            $grandTotal['cuti'] += $stats['cuti'];
            $grandTotal['alpha'] += $stats['alpha'];
            $grandTotal['terlambat'] += $stats['terlambat_kali'];

            $reportData[] = [
                'user_id' => $emp->id,
                'name' => $emp->name,
                'nipy' => $emp->nipy,
                'stats' => $stats,
                'daily_log' => $dailyLog
            ];
        }

        return [
            'reportData' => $reportData,
            'grandTotal' => $grandTotal,
            'month' => $month,
            'year' => $year,
            'schoolId' => $schoolId,
            'academicYearId' => $academicYearId,
            'daysInMonth' => $daysInMonth
        ];
    }

    /**
     * =========================================================================
     * LAPORAN 2: JURNAL MENGAJAR (DIPERBAIKI / AUTO-FIX)
     * =========================================================================
     */
    public function teachingJournal(Request $request)
    {
        $user = Auth::user();
        
        $schoolId = $request->school_id ?? $user->school_id;
        if ($user->role === 'yayasan' && !$request->school_id) {
             $firstSchool = School::first();
             $schoolId = $firstSchool ? $firstSchool->id : null;
        }

        $teacherId = $request->teacher_id;
        if ($user->role === 'guru') {
            $teacherId = $user->id;
        }

        $startDate = $request->start_date ?? Carbon::now()->startOfMonth()->format('Y-m-d');
        $endDate = $request->end_date ?? Carbon::now()->endOfMonth()->format('Y-m-d');

        $query = TeachingJournal::with(['classroom', 'subject', 'user'])
            ->where('school_id', $schoolId)
            ->whereBetween('date', [$startDate, $endDate]);

        if ($teacherId) {
            $query->where('user_id', $teacherId);
        }

        // --- 1. HITUNG SUMMARY (PERBAIKAN LOGIKA) ---
        $summaryQuery = clone $query;
        $allJournals = $summaryQuery->select('id', 'start_time', 'end_time')->get();

        $summary = [
            'total_meet' => $allJournals->count(),
            'total_minutes' => 0,
            'total_jp' => 0,
        ];

        foreach ($allJournals as $journal) {
            $start = Carbon::parse($journal->start_time);
            $end = Carbon::parse($journal->end_time);
            
            // [FIX UTAMA] Hitung selisih dalam menit secara ABSOLUT (Mutlak)
            // Ini akan mengubah -80 menjadi 80 secara otomatis
            $minutes = abs($end->diffInMinutes($start));
            
            $summary['total_minutes'] += $minutes;
        }
        
        $summary['total_jp'] = $summary['total_minutes'] > 0 
            ? round($summary['total_minutes'] / 40, 1) 
            : 0;

        // --- 2. EXPORT PDF (FIX TAMPILAN) ---
        if ($request->has('export') && $request->export === 'pdf') {
             $fullJournals = $query->orderBy('date', 'desc')->get();
             
             // [FIX] Bersihkan data agar di PDF jamnya terlihat benar (07:20 - 08:40)
             $fullJournals->transform(function ($item) {
                 if ($item->start_time > $item->end_time) {
                     $temp = $item->start_time;
                     $item->start_time = $item->end_time;
                     $item->end_time = $temp;
                 }
                 return $item;
             });

             $teacher = $teacherId ? User::find($teacherId) : null;
             $school = School::find($schoolId);
             
             $pdf = Pdf::loadView('exports.teaching_journal_recap', [
                 'journals' => $fullJournals,
                 'summary' => $summary,
                 'teacher' => $teacher,
                 'school' => $school,
                 'startDate' => $startDate,
                 'endDate' => $endDate
             ])->setPaper('a4', 'portrait');
             
             return $pdf->stream('Rekap_Mengajar.pdf');
        }

        // --- 3. TABLE DATA (FIX TAMPILAN WEBSITE) ---
        $journals = $query->orderBy('date', 'desc')
                          ->orderBy('start_time', 'asc')
                          ->paginate(15)
                          ->withQueryString();

        // [FIX] Bersihkan data di Paginator agar tampilan tabel website tidak terbalik
        $journals->getCollection()->transform(function ($item) {
            if ($item->start_time > $item->end_time) {
                // Swap visual saja untuk tampilan
                $temp = $item->start_time;
                $item->start_time = $item->end_time;
                $item->end_time = $temp;
            }
            return $item;
        });

        $teachers = User::where('role', 'guru')
            ->where(function($q) use ($schoolId) {
                $q->where('school_id', $schoolId)
                  ->orWhereHas('schools', function($sq) use ($schoolId) {
                      $sq->where('school_id', $schoolId);
                  });
            })
            ->select('id', 'name')
            ->orderBy('name')
            ->get();

        $schools = [];
        if ($user->role === 'yayasan') {
            $schools = School::select('id', 'name')->orderBy('id')->get();
        }

        return Inertia::render('Reports/TeachingJournal', [
            'journals' => $journals,
            'summary' => $summary,
            'teachers' => $teachers,
            'schools' => $schools,
            'filters' => [
                'start_date' => $startDate,
                'end_date' => $endDate,
                'teacher_id' => $teacherId,
                'school_id' => $schoolId
            ],
            'canFilterSchool' => $user->role === 'yayasan',
            'canFilterTeacher' => in_array($user->role, ['yayasan', 'admin_sekolah'])
        ]);
    }
    
}