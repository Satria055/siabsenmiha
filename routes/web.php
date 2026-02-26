<?php

use Illuminate\Support\Facades\Route;
use Inertia\Inertia;
use App\Models\School;

// --- AUTH & PROFILE ---
use App\Http\Controllers\ProfileController;

// --- CORE CONTROLLERS ---
use App\Http\Controllers\SchoolController;
use App\Http\Controllers\TeacherController;
use App\Http\Controllers\StudentController;
use App\Http\Controllers\ClassroomController;
use App\Http\Controllers\SubjectController;
use App\Http\Controllers\TimeSlotController;
use App\Http\Controllers\ScheduleController;
use App\Http\Controllers\AcademicYearController;
use App\Http\Controllers\AdminController;
use App\Http\Controllers\WorkShiftController;
use App\Http\Controllers\SchoolContextController;
use App\Http\Controllers\DashboardController;

// --- OPERATIONAL CONTROLLERS ---
use App\Http\Controllers\AttendanceController;
use App\Http\Controllers\ScanController; 
use App\Http\Controllers\PermissionController;
use App\Http\Controllers\DocumentController;
use App\Http\Controllers\TeachingJournalController;
use App\Http\Controllers\StudentPermissionController;
use App\Http\Controllers\PromotionController;
use App\Http\Controllers\HomeroomController;
use App\Http\Controllers\CounselingController;

// --- REPORT CONTROLLERS ---
use App\Http\Controllers\ReportController;
use App\Http\Controllers\StudentReportController;

// --- EXTRACURRICULAR CONTROLLERS ---
use App\Http\Controllers\ExtracurricularController;
use App\Http\Controllers\ExtracurricularJournalController;
use App\Http\Controllers\ExtracurricularReportController;

/*
|--------------------------------------------------------------------------
| Web Routes
|--------------------------------------------------------------------------
*/

Route::get('/', function () {
    return redirect()->route('login');
});

Route::middleware(['auth', 'verified'])->group(function () {
    
    // DASHBOARD UTAMA
    Route::get('/dashboard', [DashboardController::class, 'index'])->name('dashboard');
    // MARK NOTIFICATION AS READ
    Route::post('/notifications/mark-read', function (Illuminate\Http\Request $request) {
        $request->user()->unreadNotifications->markAsRead();
        return back();
    })->name('notifications.markRead');
    // MANAJEMEN PROFIL
    Route::get('/profile', [ProfileController::class, 'edit'])->name('profile.edit');
    Route::patch('/profile', [ProfileController::class, 'update'])->name('profile.update');
    Route::delete('/profile', [ProfileController::class, 'destroy'])->name('profile.destroy');

    // =========================================================================
    // 1. UTILITIES (Switch Sekolah & Global Actions)
    // =========================================================================
    Route::middleware(['role:yayasan,admin_sekolah,guru,staff'])->group(function () {
        Route::post('/switch-school', [SchoolContextController::class, 'switch'])->name('school.switch');
        Route::resource('permissions', PermissionController::class);
    });

    // =========================================================================
    // 2. ABSENSI MANDIRI (SCAN MASUK)
    // =========================================================================
    Route::middleware(['role:admin_sekolah,guru,staff'])->group(function () {
        Route::get('/attendance/create', [AttendanceController::class, 'create'])->name('attendance.create');
        Route::post('/attendance/store', [AttendanceController::class, 'store'])->name('attendance.store');
    });

    // =========================================================================
    // 3. POS SATPAM / GATE SCAN (Umum untuk Pegawai)
    // =========================================================================
    Route::middleware(['role:yayasan,admin_sekolah,guru,staff'])->group(function () {
        Route::get('/gate-scan', function () {
            $user = auth()->user();
            $schoolId = $user->school_id;
            $schoolName = $user->school->name ?? 'Unit Sekolah';

            if ($user->role === 'yayasan' && !$schoolId) {
                $firstSchool = School::first();
                if ($firstSchool) {
                    $schoolId = $firstSchool->id;
                    $schoolName = $firstSchool->name . ' (Mode Yayasan)';
                }
            }

            return Inertia::render('Attendance/GateScan', [
                'school_id' => $schoolId,
                'school_name' => $schoolName
            ]);
        })->name('gate.scan');

        Route::post('/api/gate-scan', [ScanController::class, 'store'])->name('api.gate.scan');
    });

    // =========================================================================
    // 4. KHUSUS YAYASAN (SUPER ADMIN)
    // =========================================================================
    Route::middleware(['role:yayasan'])->group(function () {
        Route::resource('work-shifts', WorkShiftController::class);
        Route::resource('admins', AdminController::class);
        
        Route::resource('academic-years', AcademicYearController::class)->except(['create', 'edit', 'show']);
        Route::post('academic-years/{id}/activate', [AcademicYearController::class, 'setActive'])->name('academic-years.activate');
        
        Route::get('/attendance/manual', [AttendanceController::class, 'indexManual'])->name('attendance.manual.index');
        Route::post('/attendance/manual', [AttendanceController::class, 'storeManual'])->name('attendance.manual.store');
    });

    // =========================================================================
    // 5. MANAJEMEN DATA (YAYASAN & ADMIN SEKOLAH)
    // =========================================================================
    Route::middleware(['role:yayasan,admin_sekolah'])->group(function () {
        // Sekolah
        Route::resource('schools', SchoolController::class);

        // --- GURU ---
        Route::get('/teachers/export', [TeacherController::class, 'export'])->name('teachers.export');
        Route::post('/teachers/import', [TeacherController::class, 'import'])->name('teachers.import');
        Route::resource('teachers', TeacherController::class)->parameters(['teachers' => 'teacher']);

        // --- SISWA ---
        Route::post('/students/bulk-destroy', [StudentController::class, 'bulkDestroy'])->name('students.bulk-destroy');
        Route::get('/students/export', [StudentController::class, 'export'])->name('students.export');
        Route::post('/students/import', [StudentController::class, 'import'])->name('students.import');
        Route::get('/students/print-bulk', [StudentController::class, 'printClassCards'])->name('students.print-bulk'); 

        Route::resource('students', StudentController::class)->parameters(['students' => 'student']);
        
        Route::post('/students/{student}/regenerate-qr', [StudentController::class, 'regenerateQr'])->name('students.regenerate-qr');
        Route::get('/students/{student}/print-card', [StudentController::class, 'printCard'])->name('students.print-card');

        // Akademik
        Route::resource('classrooms', ClassroomController::class);
        Route::resource('schedules', ScheduleController::class)->except(['create', 'edit', 'show']);
        Route::resource('subjects', SubjectController::class)->except(['create', 'edit', 'show']);
        Route::resource('timeslots', TimeSlotController::class)->except(['create', 'edit', 'show']);
        
        // Dokumen & Izin
        Route::post('/documents', [DocumentController::class, 'store'])->name('documents.store');
        Route::delete('/documents/{document}', [DocumentController::class, 'destroy'])->name('documents.destroy');
        Route::patch('/permissions/{permission}/status', [PermissionController::class, 'updateStatus'])->name('permissions.updateStatus');
        
        // Kenaikan Kelas
        Route::get('/promotion', [PromotionController::class, 'index'])->name('promotion.index');
        Route::post('/promotion', [PromotionController::class, 'store'])->name('promotion.store');

        // Laporan
        Route::get('/reports/attendance', [ReportController::class, 'index'])->name('reports.attendance');
        Route::get('/reports/attendance/export/excel', [ReportController::class, 'exportExcel'])->name('reports.export.excel');
        Route::get('/reports/attendance/export/pdf', [ReportController::class, 'exportPdf'])->name('reports.export.pdf');
        
        Route::get('/reports/students', [StudentReportController::class, 'index'])->name('reports.students');
        Route::get('/reports/students/export/excel', [StudentReportController::class, 'exportExcel'])->name('reports.students.excel');
        Route::get('/reports/students/export/pdf', [StudentReportController::class, 'exportPdf'])->name('reports.students.pdf');
    });

    // =========================================================================
    // 6. EKSTRAKURIKULER
    // =========================================================================
    Route::resource('extracurriculars', ExtracurricularController::class)
        ->middleware(['role:yayasan,admin_sekolah,guru,siswa']);

    Route::middleware(['role:yayasan,admin_sekolah,guru'])->group(function() {
        Route::get('/extracurriculars/{extracurricular}/members', [ExtracurricularController::class, 'editMembers'])
            ->name('extracurriculars.members.edit');
        Route::post('/extracurriculars/{extracurricular}/members', [ExtracurricularController::class, 'updateMembers'])
            ->name('extracurriculars.members.update');

        Route::get('/extracurriculars/{extracurricular}/journals', [ExtracurricularJournalController::class, 'index'])
            ->name('extracurriculars.journals.index');
        Route::get('/extracurriculars/{extracurricular}/journals/create', [ExtracurricularJournalController::class, 'create'])
            ->name('extracurriculars.journals.create');
        Route::post('/extracurriculars/{extracurricular}/journals', [ExtracurricularJournalController::class, 'store'])
            ->name('extracurriculars.journals.store');
        
        Route::get('/extracurriculars/{extracurricular}/report', [ExtracurricularReportController::class, 'export'])
            ->name('extracurriculars.report');
            
        Route::get('/reports/teaching-journal', [ReportController::class, 'teachingJournal'])
            ->name('reports.teaching-journal');
    });

    // =========================================================================
    // 7. GURU (AKADEMIK KHUSUS)
    // =========================================================================
    Route::middleware(['role:guru'])->group(function () {
        Route::get('/journals', [TeachingJournalController::class, 'index'])->name('journals.index');
        Route::get('/journals/create', [TeachingJournalController::class, 'create'])->name('journals.create');
        Route::post('/journals', [TeachingJournalController::class, 'store'])->name('journals.store');
        Route::delete('/journals/{journal}', [TeachingJournalController::class, 'destroy'])->name('journals.destroy');
        Route::get('/homeroom', [HomeroomController::class, 'index'])->name('homeroom.index');
        Route::post('/homeroom/organization', [HomeroomController::class, 'updateOrganization'])->name('homeroom.organization.update');
        Route::post('/homeroom/picket', [HomeroomController::class, 'updatePicket'])->name('homeroom.picket.update');

        Route::post('/homeroom/violation/{violation}', [HomeroomController::class, 'reviewViolation'])->name('homeroom.violation.review');

        Route::put('/student-permissions/{permission}', [StudentPermissionController::class, 'update'])->name('student-permissions.update');
    });

    // =========================================================================
    // 9. BIMBINGAN KONSELING (BK) - [MODUL BARU]
    // =========================================================================
    Route::middleware(['role:yayasan,admin_sekolah,guru'])->group(function () {
        
        // Dashboard & Pelaporan
        Route::get('/counseling', [CounselingController::class, 'index'])->name('counseling.index');
        Route::get('/counseling/create', [CounselingController::class, 'create'])->name('counseling.create');
        Route::post('/counseling', [CounselingController::class, 'store'])->name('counseling.store');
        Route::delete('/counseling/{violation}', [CounselingController::class, 'destroy'])->name('counseling.destroy');

        // Master Data Jenis Pelanggaran (Akses UI dihandle di Controller)
        Route::get('/counseling/types', [CounselingController::class, 'violationTypes'])->name('counseling.types.index');
        Route::post('/counseling/types', [CounselingController::class, 'storeType'])->name('counseling.types.store');
        Route::delete('/counseling/types/{type}', [CounselingController::class, 'destroyType'])->name('counseling.types.destroy');

        // Validasi / Approval (Admin Only)
        Route::patch('/counseling/{violation}/status', [CounselingController::class, 'updateStatus'])->name('counseling.update-status');
        Route::get('/api/students-by-class', [CounselingController::class, 'getStudents'])->name('api.students.by-class');
    });

    // =========================================================================
    // 8. SISWA
    // =========================================================================
    Route::middleware(['role:siswa'])->group(function () {
        Route::get('/schedules/my', function() { return Inertia::render('Dashboard'); })->name('schedules.my');
        Route::get('/attendance/history', function() { return Inertia::render('Dashboard'); })->name('attendance.history');
        
        Route::get('/my-permission/create', function() {
            return Inertia::render('Permissions/CreateStudent', [
                'student' => auth()->user()->student 
            ]);
        })->name('my-permission.create');
        
        Route::post('/student-permissions', [StudentPermissionController::class, 'store'])->name('student-permissions.store');
    });
});

require __DIR__.'/auth.php';