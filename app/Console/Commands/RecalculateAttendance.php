<?php

namespace App\Console\Commands;

use Illuminate\Console\Command;
use App\Models\User;
use App\Models\Student;
use App\Models\Attendance;
use App\Models\StudentAttendance;
use App\Models\AttendanceSummary;
use App\Models\AcademicYear;
use App\Models\School; 
use Carbon\Carbon;

class RecalculateAttendance extends Command
{
    protected $signature = 'attendance:recalculate {date? : Format Y-m-d, default today} {--all : Recalculate everything (Heavy!)}';
    protected $description = 'Menghitung ulang rekap absensi harian ke tabel summary';

    public function handle()
    {
        $dateInput = $this->argument('date') ?? Carbon::now()->format('Y-m-d');
        
        // Mode --all: Loop dari awal tahun ajaran sampai hari ini
        if ($this->option('all')) {
            $activeYear = AcademicYear::where('is_active', true)->first();
            if (!$activeYear) {
                $this->error('Tahun ajaran aktif tidak ditemukan!');
                return;
            }

            // Asumsi start date tahun ajaran, atau fallback ke 6 bulan lalu jika null
            $startDate = $activeYear->start_date ? Carbon::parse($activeYear->start_date) : Carbon::now()->subMonths(6);
            $endDate = Carbon::now();

            $this->info("Recalculating ALL from {$startDate->format('Y-m-d')} to {$endDate->format('Y-m-d')}...");

            while ($startDate->lte($endDate)) {
                $this->calculateDay($startDate->copy(), $activeYear);
                $startDate->addDay();
            }
        } else {
            // Mode Harian (Single Date)
            $targetDate = Carbon::parse($dateInput);
            $activeYear = AcademicYear::where('is_active', true)->first();
            
            if (!$activeYear) {
                $this->error('Tidak ada Tahun Ajaran aktif.');
                return;
            }

            $this->calculateDay($targetDate, $activeYear);
        }

        $this->info('Selesai!');
    }

    private function calculateDay($date, $year)
    {
        $this->info("Memproses tanggal: " . $date->format('Y-m-d'));
        
        // 1. PROSES SISWA
        $this->processStudents($date, $year);

        // 2. PROSES GURU/PEGAWAI
        $this->processEmployees($date, $year);
    }

    private function processStudents($date, $year)
    {
        $students = Student::where('status', 'aktif')->get();
        $isWeekend = $date->isWeekend();

        foreach ($students as $student) {
            $status = 'A'; // Default Alpha
            $in = null; $out = null; $late = 0;

            // Cek Data Absensi Harian
            $log = StudentAttendance::where('student_id', $student->id)
                ->where('date', $date->format('Y-m-d'))
                ->first();

            if ($log) {
                $status = $log->status; 
                $in = $log->check_in_time;
                $out = $log->check_out_time;
            } else {
                if ($isWeekend) $status = 'L';
            }

            // Simpan ke Summary
            AttendanceSummary::updateOrCreate(
                [
                    'summariable_id' => $student->id,
                    'summariable_type' => Student::class,
                    'date' => $date->format('Y-m-d'),
                ],
                [
                    'school_id' => $student->school_id,
                    'academic_year_id' => $year->id,
                    'status' => $status,
                    'check_in' => $in,
                    'check_out' => $out,
                    'late_minutes' => 0, 
                ]
            );
        }
    }

    private function processEmployees($date, $year)
    {
        $employees = User::whereIn('role', ['guru', 'staff', 'admin_sekolah'])->get();
        $isWeekend = $date->isWeekend();

        foreach ($employees as $emp) {
            $status = 'A'; // Default Alpha
            $in = null; $out = null; $late = 0;

            // 1. Cek Absensi Finger/GPS
            $att = Attendance::where('user_id', $emp->id)
                ->where('date', $date->format('Y-m-d'))
                ->first();

            if ($att) {
                $in = $att->check_in_time;
                $out = $att->check_out_time;
                $late = $att->late_minutes;
                
                if ($att->status_in === 'terlambat') {
                    $status = 'T';
                } else {
                    $status = 'H';
                }
            } else {
                // 2. PERBAIKAN DI SINI: Cek Izin/Cuti menggunakan kolom 'date'
                $perm = $emp->permissions()
                    ->where('status', 'approved')
                    ->whereDate('date', $date->format('Y-m-d')) // <--- GANTI DARI start_date/end_date
                    ->first();

                if ($perm) {
                    // Mapping tipe izin: sakit -> S, izin -> I, cuti -> C
                    $status = strtoupper(substr($perm->type, 0, 1)); 
                } else {
                    if ($isWeekend) $status = 'L';
                }
            }

            AttendanceSummary::updateOrCreate(
                [
                    'summariable_id' => $emp->id,
                    'summariable_type' => User::class,
                    'date' => $date->format('Y-m-d'),
                ],
                [
                    'school_id' => $emp->school_id,
                    'academic_year_id' => $year->id,
                    'status' => $status,
                    'check_in' => $in,
                    'check_out' => $out,
                    'late_minutes' => $late,
                ]
            );
        }
    }
}