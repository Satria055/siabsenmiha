<?php

namespace App\Http\Controllers;

use App\Models\Student;
use App\Models\School;
use App\Models\Classroom;
use App\Models\AcademicYear;
use App\Models\StudentAttendance;
use Illuminate\Http\Request;
use Carbon\Carbon;
use Inertia\Inertia;
use Illuminate\Support\Facades\Auth;
use Barryvdh\DomPDF\Facade\Pdf;
use App\Exports\StudentAttendanceExport;
use Maatwebsite\Excel\Facades\Excel;

class StudentReportController extends Controller
{
    public function index(Request $request)
    {
        $data = $this->getReportData($request);
        
        $academicYears = AcademicYear::orderBy('created_at', 'desc')->get();
        
        $classrooms = [];
        if ($data['schoolId']) {
            $classrooms = Classroom::where('school_id', $data['schoolId'])->orderBy('name')->get();
        }

        return Inertia::render('Reports/StudentAttendance', [
            'reportData' => $data['reportData'],
            'schools' => School::select('id', 'name')->get(),
            'classrooms' => $classrooms, 
            'academicYears' => $academicYears,
            'filters' => [
                'month' => $data['month'], 
                'year' => $data['year'], 
                'school_id' => $data['schoolId'],
                'classroom_id' => $data['classroomId'],
                'academic_year_id' => $data['academicYearId']
            ],
            'canFilterSchool' => Auth::user()->role === 'yayasan'
        ]);
    }

    public function exportPdf(Request $request)
    {
        // Set Locale ke Indonesia untuk tanggal surat
        Carbon::setLocale('id');
        
        $data = $this->getReportData($request);
        
        if (empty($data['reportData'])) {
            return redirect()->back()->with('error', 'Tidak ada data untuk diexport.');
        }

        $school = School::find($data['schoolId']);
        // [UPDATE] Load relasi teacher (Wali Kelas)
        $classroom = Classroom::with('teacher')->find($data['classroomId']);
        $acYearName = AcademicYear::find($data['academicYearId'])?->name ?? '-';

        $pdf = Pdf::loadView('reports.student_attendance_pdf', [
            'data' => $data['reportData'],
            'month' => $data['month'],
            'year' => $data['year'],
            'school' => $school,
            'classroom' => $classroom,
            'teacher' => $classroom ? $classroom->teacher : null, // Kirim data guru
            'academic_year_name' => $acYearName,
            'daysInMonth' => $data['daysInMonth'],
            'date_print' => Carbon::now()->isoFormat('D MMMM Y') // Format: 22 Januari 2026
        ])->setPaper('a4', 'landscape');

        $fileName = 'Absensi_Siswa_'. ($classroom ? $classroom->name . '_' : '') . $data['month'] .'-'. $data['year'] .'.pdf';
        return $pdf->download($fileName);
    }

    public function exportExcel(Request $request)
    {
        Carbon::setLocale('id');

        $data = $this->getReportData($request);
        
        if (empty($data['reportData'])) {
            return redirect()->back()->with('error', 'Tidak ada data untuk diexport.');
        }

        $school = School::find($data['schoolId']);
        // [UPDATE] Load relasi teacher
        $classroom = Classroom::with('teacher')->find($data['classroomId']);
        
        $fileName = 'Absensi_Siswa_'. ($classroom ? $classroom->name . '_' : '') . $data['month'] .'-'. $data['year'] .'.xlsx';

        return Excel::download(new StudentAttendanceExport(
            $data['reportData'],
            $data['month'],
            $data['year'],
            $school,
            $classroom,
            $classroom ? $classroom->teacher : null, // Kirim data guru ke Export Class
            $data['daysInMonth']
        ), $fileName);
    }

    /**
     * LOGIC UTAMA (REAL TIME DATA)
     */
    private function getReportData(Request $request)
    {
        $user = Auth::user();
        
        $month = (int) ($request->month ?? Carbon::now()->month);
        $year = (int) ($request->year ?? Carbon::now()->year);
        
        $schoolId = $request->school_id ? (int)$request->school_id : null;
        if (in_array($user->role, ['admin_sekolah', 'guru', 'staff'])) {
            $schoolId = $user->school_id;
        }
        if (!$schoolId && $user->role === 'yayasan') {
            $firstSchool = School::orderBy('id', 'asc')->first();
            $schoolId = $firstSchool ? $firstSchool->id : null;
        }

        $classroomId = $request->classroom_id ? (int)$request->classroom_id : null;
        if (!$classroomId && $schoolId) {
            $firstClass = Classroom::where('school_id', $schoolId)->orderBy('name')->first();
            $classroomId = $firstClass ? $firstClass->id : null;
        }

        $activeYear = AcademicYear::where('is_active', true)->first();
        $academicYearId = $request->academic_year_id 
            ? (int)$request->academic_year_id 
            : ($activeYear ? $activeYear->id : null);

        if (!$classroomId) {
            return [
                'reportData' => [], 'month' => $month, 'year' => $year,
                'schoolId' => $schoolId, 'classroomId' => null,
                'academicYearId' => $academicYearId, 'daysInMonth' => 30
            ];
        }

        $students = Student::where('school_id', $schoolId)
            ->where('classroom_id', $classroomId)
            ->with(['classroom']) 
            ->orderBy('name')
            ->get();
        
        $attendances = StudentAttendance::whereIn('student_id', $students->pluck('id'))
            ->whereMonth('date', $month)
            ->whereYear('date', $year)
            ->get()
            ->groupBy('student_id');

        $reportData = [];
        $daysInMonth = Carbon::createFromDate($year, $month)->daysInMonth;
        
        foreach ($students as $student) {
            $stats = ['hadir' => 0, 'sakit' => 0, 'izin' => 0, 'alpha' => 0, 'terlambat_kali' => 0];
            $dailyLog = [];
            
            $studentAttendances = $attendances->get($student->id, collect())->keyBy('date');
            
            for ($d = 1; $d <= $daysInMonth; $d++) {
                $dateStr = sprintf('%04d-%02d-%02d', $year, $month, $d);
                $rec = $studentAttendances->get($dateStr); 

                $code = '-'; 
                $status = '-';
                
                if ($rec) {
                    $code = $rec->status; 
                    
                    if ($code === 'H') { $status = 'Hadir'; $stats['hadir']++; }
                    elseif ($code === 'T') { $status = 'Terlambat'; $stats['terlambat_kali']++; $stats['hadir']++; }
                    elseif ($code === 'S') { $status = 'Sakit'; $stats['sakit']++; }
                    elseif ($code === 'I') { $status = 'Izin'; $stats['izin']++; }
                    elseif ($code === 'A') { $status = 'Alpha'; $stats['alpha']++; }
                    elseif ($code === 'L') { $status = 'Libur'; }
                }

                $dailyLog[] = ['date' => $d, 'code' => $code, 'status' => $status];
            }

            $reportData[] = [
                'student_id' => $student->id,
                'name' => $student->name,
                'nis' => $student->nis ?? '-',
                'classroom' => $student->classroom->name,
                'stats' => $stats,
                'daily_log' => $dailyLog
            ];
        }

        return [
            'reportData' => $reportData,
            'month' => $month, 'year' => $year,
            'schoolId' => $schoolId, 'classroomId' => $classroomId,
            'academicYearId' => $academicYearId, 'daysInMonth' => $daysInMonth
        ];
    }
}