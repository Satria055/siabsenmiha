<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Student;
use App\Models\StudentAttendance;
use App\Models\AcademicYear;
use App\Models\School; // Import Model School
use Carbon\Carbon;
use Illuminate\Http\Request;

class ScanController extends Controller
{
    public function store(Request $request)
    {
        $request->validate([
            'qr_code' => 'required|string',
            'school_id' => 'required|exists:schools,id',
            'mode' => 'required|in:IN,OUT' // Validasi Mode
        ]);

        $now = Carbon::now();
        $date = $now->toDateString();
        $time = $now->toTimeString();

        // 1. Cari Data Siswa & Sekolah
        $student = Student::where('qr_code', $request->qr_code)
            ->where('school_id', $request->school_id)
            ->with('classroom')
            ->first();

        if (!$student) {
            return response()->json(['status' => 'error', 'message' => 'QR Code tidak dikenali!'], 404);
        }

        // 2. Ambil Setting Jam Sekolah
        $school = School::find($request->school_id);
        
        // 3. Cek Tahun Ajaran
        $activeYear = AcademicYear::where('is_active', true)->first();
        if (!$activeYear) {
            return response()->json(['status' => 'error', 'message' => 'Tahun ajaran belum aktif!'], 400);
        }

        // 4. Cari Record Absensi Hari Ini
        $attendance = StudentAttendance::firstOrCreate(
            ['student_id' => $student->id, 'date' => $date],
            [
                'school_id' => $student->school_id,
                'academic_year_id' => $activeYear->id,
                'classroom_id' => $student->classroom_id,
                'status' => 'A' // Default Alpha
            ]
        );

        // ==========================================
        // LOGIKA SCAN MASUK (IN)
        // ==========================================
        if ($request->mode === 'IN') {
            
            // Cek apakah sudah absen masuk sebelumnya?
            if (!is_null($attendance->check_in_time)) {
                return response()->json([
                    'status' => 'warning',
                    'message' => "Siswa {$student->name} SUDAH absen masuk pada jam {$attendance->check_in_time}."
                ]);
            }

            // Hitung Keterlambatan berdasarkan Setting Sekolah
            // Format jam di database: '07:00:00'
            $jamMasuk = Carbon::parse($date . ' ' . $school->start_time);
            $toleransi = $school->late_tolerance_minutes ?? 15;
            $batasTelat = $jamMasuk->copy()->addMinutes($toleransi);

            $status = $now->greaterThan($batasTelat) ? 'T' : 'H';
            $keterangan = $status === 'T' ? 'TERLAMBAT' : 'TEPAT WAKTU';

            $attendance->update([
                'check_in_time' => $time,
                'status' => $status
            ]);

            return response()->json([
                'status' => 'success',
                'mode' => 'IN',
                'mode_label' => 'DATANG',
                'student_name' => $student->name,
                'classroom' => $student->classroom->name ?? '-',
                'time' => $time,
                'keterangan' => $keterangan
            ]);
        }

        // ==========================================
        // LOGIKA SCAN PULANG (OUT)
        // ==========================================
        if ($request->mode === 'OUT') {

            // Cek apakah sudah absen masuk?
            if (is_null($attendance->check_in_time)) {
                return response()->json([
                    'status' => 'warning',
                    'message' => "Gagal! Siswa ini belum melakukan absen MASUK hari ini."
                ]);
            }

            // Cek apakah sudah absen pulang?
            if (!is_null($attendance->check_out_time)) {
                return response()->json([
                    'status' => 'warning',
                    'message' => "Siswa ini SUDAH absen pulang pada jam {$attendance->check_out_time}."
                ]);
            }

            // Cek Jam Pulang Cepat (Opsional - Bisa diaktifkan jika ketat)
            $jamPulang = Carbon::parse($date . ' ' . $school->end_time);
            $keteranganPulang = 'PULANG';
            
            if ($now->lessThan($jamPulang)) {
                // Jika ingin memblokir pulang cepat, uncomment ini:
                // return response()->json(['status' => 'error', 'message' => 'Belum waktunya pulang!']);
                
                // Atau hanya beri label 'PULANG CEPAT'
                $keteranganPulang = 'PULANG CEPAT';
            }

            $attendance->update([
                'check_out_time' => $time
            ]);

            return response()->json([
                'status' => 'success',
                'mode' => 'OUT',
                'mode_label' => 'PULANG',
                'student_name' => $student->name,
                'classroom' => $student->classroom->name ?? '-',
                'time' => $time,
                'keterangan' => $keteranganPulang
            ]);
        }
    }
}