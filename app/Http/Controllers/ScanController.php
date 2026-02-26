<?php

namespace App\Http\Controllers;

use App\Models\Student;
use App\Models\StudentAttendance;
use App\Models\School;
use App\Models\AcademicYear;
use Illuminate\Http\Request;
use Carbon\Carbon;
use Illuminate\Support\Facades\Storage;
use App\Jobs\SendWhatsappNotification;

class ScanController extends Controller
{
    public function store(Request $request)
    {
        $request->validate([
            'qr_code' => 'required|string',
            'mode' => 'required|in:in,out',
            'school_id' => 'nullable|exists:schools,id'
        ]);

        // 1. Cari Siswa Berdasarkan QR Code
        $student = Student::with(['school', 'classroom'])
            ->where('qr_code', $request->qr_code)
            ->first();

        if (!$student) {
            return response()->json(['status' => 'error', 'message' => 'QR Code tidak dikenali.'], 404);
        }

        // [SECURITY MULTI-TENANT] 
        if ($request->school_id && $student->school_id != $request->school_id) {
            return response()->json([
                'status' => 'error', 
                'message' => 'Siswa beda sekolah! Harap scan di gerbang ' . $student->school->name
            ], 403);
        }

        // VALIDASI: Siswa harus punya kelas
        if (!$student->classroom_id) {
            return response()->json(['status' => 'error', 'message' => 'Siswa belum terdaftar di kelas manapun.'], 400);
        }

        $activeYear = AcademicYear::where('is_active', true)->first();
        if (!$activeYear) {
            return response()->json(['status' => 'error', 'message' => 'Tahun ajaran aktif tidak ditemukan.'], 500);
        }

        $today = Carbon::now()->format('Y-m-d');
        $now = Carbon::now();
        
        // [UX] Siapkan URL Foto
        $photoUrl = $student->photo ? asset('storage/' . $student->photo) : null;

        // =====================================================================
        // LOGIC 1: ABSEN MASUK
        // =====================================================================
        if ($request->mode === 'in') {
            
            $attendance = StudentAttendance::firstOrCreate(
                ['student_id' => $student->id, 'date' => $today],
                [
                    'school_id' => $student->school_id,
                    'classroom_id' => $student->classroom_id,
                    'academic_year_id' => $activeYear->id,
                    'status' => 'A' // Default Alpha sebelum diupdate jam masuk
                ]
            );

            // Cek Double Scan Masuk
            if ($attendance->check_in_time) {
                return response()->json([
                    'status' => 'warning',
                    'message' => 'Sudah scan masuk sebelumnya.',
                    'student_name' => $student->name,
                    'student_photo' => $photoUrl,
                    'classroom' => $student->classroom->name,
                    'keterangan' => 'DUPLIKAT MASUK',
                    'mode_label' => 'ABSEN MASUK',
                    'time' => $attendance->check_in_time
                ]);
            }

            // Logic Keterlambatan
            $school = $student->school;
            $startTime = $school->start_time ?? '07:00:00';
            $scheduleStart = Carbon::parse($today . ' ' . $startTime);
            
            $tolerance = $school->late_tolerance_minutes ?? 0;
            $lateThreshold = $scheduleStart->copy()->addMinutes($tolerance);

            $status = 'H'; 
            $keterangan = 'TEPAT WAKTU';
            $lateMessage = '';

            if ($now->greaterThan($lateThreshold)) {
                $status = 'T'; 
                $diff = $now->diffInMinutes($scheduleStart);
                $keterangan = "TERLAMBAT ($diff m)";
                $lateMessage = "Terlambat $diff menit.";
            }

            $attendance->update([
                'check_in_time' => $now->format('H:i:s'),
                'status' => $status
            ]);

            // [QUEUE] Kirim WA Masuk (Background Process)
            // Dispatch job ke antrian agar tidak membuat loading scan lama
            SendWhatsappNotification::dispatch($student, 'IN', $now->format('H:i'), $lateMessage);

            return response()->json([
                'status' => $status === 'T' ? 'warning' : 'success',
                'message' => 'Berhasil Absen Masuk',
                'student_name' => $student->name,
                'student_photo' => $photoUrl,
                'classroom' => $student->classroom->name,
                'keterangan' => $keterangan,
                'mode_label' => 'ABSEN MASUK',
                'time' => $now->format('H:i:s')
            ]);
        }

        // =====================================================================
        // LOGIC 2: ABSEN PULANG
        // =====================================================================
        if ($request->mode === 'out') {
            $attendance = StudentAttendance::where('student_id', $student->id)
                            ->where('date', $today)
                            ->first();

            // Validasi: Harus absen masuk dulu baru bisa pulang
            if (!$attendance) {
                return response()->json(['status' => 'error', 'message' => 'Siswa belum absen masuk hari ini!'], 400);
            }

            // Cek Double Scan Pulang
            if ($attendance->check_out_time) {
                return response()->json([
                    'status' => 'warning',
                    'message' => 'Sudah scan pulang sebelumnya.',
                    'student_name' => $student->name,
                    'student_photo' => $photoUrl,
                    'classroom' => $student->classroom->name,
                    'keterangan' => 'DUPLIKAT PULANG',
                    'mode_label' => 'ABSEN PULANG',
                    'time' => $attendance->check_out_time
                ]);
            }

            // Update jam pulang
            $attendance->update(['check_out_time' => $now->format('H:i:s')]);

            // [QUEUE] Kirim WA Pulang (Background Process)
            SendWhatsappNotification::dispatch($student, 'OUT', $now->format('H:i'));

            return response()->json([
                'status' => 'success',
                'message' => 'Berhasil Absen Pulang',
                'student_name' => $student->name,
                'student_photo' => $photoUrl,
                'classroom' => $student->classroom->name,
                'keterangan' => 'PULANG',
                'mode_label' => 'ABSEN PULANG',
                'time' => $now->format('H:i:s')
            ]);
        }
    }
}