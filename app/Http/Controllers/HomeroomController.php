<?php

namespace App\Http\Controllers;

use App\Models\Classroom;
use App\Models\ClassOrganization;
use App\Models\ClassPicketSchedule;
use App\Models\AcademicYear;
use App\Models\Student;
use App\Models\StudentAttendance;
use App\Models\StudentViolation;
use App\Services\WhatsappService; // Pastikan Service ini ada di App/Services
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Inertia\Inertia;
use Illuminate\Support\Facades\DB;

class HomeroomController extends Controller
{
    public function index()
    {
        $user = Auth::user();
        $activeYear = AcademicYear::where('is_active', true)->first();

        // 1. Cek Kelas Binaan
        $classroom = Classroom::where('teacher_id', $user->id)
            ->where('school_id', $user->school_id)
            ->first();

        if (!$classroom) {
            return Inertia::render('Homeroom/EmptyState', [
                'message' => 'Anda tidak tercatat sebagai Wali Kelas di Tahun Ajaran aktif ini.'
            ]);
        }

        // 2. Ambil Siswa
        $students = Student::where('classroom_id', $classroom->id)
            ->where('status', 'active') 
            ->orderBy('name')
            ->select('id', 'name')
            ->get();
        
        $studentIds = $students->pluck('id');

        // --- FITUR BARU: LIST PELANGGARAN PENDING ---
        // Hanya tampilkan yang statusnya 'pending' agar Wali Kelas notice
        $pendingViolations = StudentViolation::with(['student', 'reporter'])
            ->whereIn('student_id', $studentIds)
            ->where('academic_year_id', $activeYear->id)
            ->where('status', 'pending')
            ->orderBy('date', 'desc')
            ->get();

        // Data Lain
        $todayAttendance = $this->getTodayAttendance($classroom->id);
        $organization = ClassOrganization::where('classroom_id', $classroom->id)->where('academic_year_id', $activeYear->id)->get();
        $picket = ClassPicketSchedule::where('classroom_id', $classroom->id)->where('academic_year_id', $activeYear->id)->get()->groupBy('day'); 

        return Inertia::render('Homeroom/Dashboard', [
            'classroom' => $classroom,
            'students' => $students,
            'organization' => $organization,
            'picket' => $picket,
            'activeYear' => $activeYear,
            'todayAttendance' => $todayAttendance,
            'pendingViolations' => $pendingViolations // Kirim data pending
        ]);
    }

    /**
     * ACTION: Review Pelanggaran (Approve/Reject/Delete)
     */
    public function reviewViolation(Request $request, StudentViolation $violation)
    {
        $request->validate([
            'action' => 'required|in:approve,reject,delete'
        ]);

        $user = Auth::user();

        // Security: Pastikan User adalah Wali Kelas siswa tersebut
        $isHomeroom = $violation->student->classroom->teacher_id === $user->id;
        // Admin sekolah juga boleh approve
        if (!$isHomeroom && $user->role !== 'admin_sekolah' && $user->role !== 'yayasan') {
            abort(403, 'Akses ditolak. Anda bukan Wali Kelas siswa ini.');
        }

        if ($request->action === 'delete') {
            $violation->delete();
            return back()->with('message', 'Laporan pelanggaran dihapus.');
        }

        if ($request->action === 'reject') {
            $violation->update([
                'status' => 'rejected', 
                'validator_id' => $user->id
            ]);
            return back()->with('message', 'Laporan ditolak.');
        }

        // --- APPROVE & NOTIFIKASI WHATSAPP ---
        if ($request->action === 'approve') {
            DB::transaction(function() use ($violation, $user) {
                // 1. Update Status
                $violation->update([
                    'status' => 'approved',
                    'validator_id' => $user->id
                ]);

                // 2. Kirim Notifikasi WA ke Orang Tua
                $student = $violation->student;
                $targetWa = $student->whatsapp_target; // Menggunakan Accessor di Model Student

                if ($targetWa) {
                    $kategoriLabel = ucfirst($violation->category);
                    $poinLabel = $violation->points > 0 ? "+{$violation->points}" : "{$violation->points}";
                    
                    $msg = "*LAPORAN SEKOLAH*\n\n";
                    $msg .= "Yth. Wali Murid, Ananda *{$student->name}*\n";
                    $msg .= "Tercatat dalam laporan: *{$violation->violation_name}*\n";
                    $msg .= "Kategori: {$kategoriLabel}\n";
                    $msg .= "Poin: {$poinLabel}\n\n";
                    $msg .= "Laporan ini telah diverifikasi oleh Wali Kelas.";
                    
                    WhatsappService::send($targetWa, $msg);
                }
            });

            return back()->with('message', 'Laporan disetujui & notifikasi terkirim.');
        }
    }

    private function getTodayAttendance($classroomId) {
        $stats = StudentAttendance::where('classroom_id', $classroomId)
            ->whereDate('date', now())
            ->selectRaw('status, count(*) as total')
            ->groupBy('status')
            ->pluck('total', 'status')
            ->toArray();
            
        return [
            'H' => ($stats['H'] ?? 0) + ($stats['T'] ?? 0),
            'S' => $stats['S'] ?? 0,
            'I' => $stats['I'] ?? 0,
            'A' => $stats['A'] ?? 0,
        ];
    }
    
    // ... method updateOrganization & updatePicket tetap sama ...
    public function updateOrganization(Request $request)
    {
        // (Isi sama seperti file sebelumnya, tidak ada perubahan logika)
        $request->validate(['classroom_id' => 'required', 'positions' => 'required|array']);
        $activeYear = AcademicYear::where('is_active', true)->first();
        $user = Auth::user();
        DB::transaction(function() use ($request, $activeYear, $user) {
            ClassOrganization::where('classroom_id', $request->classroom_id)->where('academic_year_id', $activeYear->id)->delete();
            foreach ($request->positions as $pos) {
                if (!$pos['student_id']) continue;
                ClassOrganization::create([
                    'school_id' => $user->school_id, 'academic_year_id' => $activeYear->id,
                    'classroom_id' => $request->classroom_id, 'student_id' => $pos['student_id'], 'role' => $pos['role']
                ]);
            }
        });
        return back()->with('success', 'Struktur organisasi diperbarui.');
    }

    public function updatePicket(Request $request)
    {
        // (Isi sama seperti file sebelumnya, tidak ada perubahan logika)
        $request->validate(['classroom_id' => 'required', 'schedules' => 'required|array']);
        $activeYear = AcademicYear::where('is_active', true)->first();
        $user = Auth::user();
        DB::transaction(function() use ($request, $activeYear, $user) {
            ClassPicketSchedule::where('classroom_id', $request->classroom_id)->where('academic_year_id', $activeYear->id)->delete();
            foreach ($request->schedules as $item) {
                foreach ($item['student_ids'] as $studentId) {
                    ClassPicketSchedule::create([
                        'school_id' => $user->school_id, 'academic_year_id' => $activeYear->id,
                        'classroom_id' => $request->classroom_id, 'student_id' => $studentId, 'day' => $item['day']
                    ]);
                }
            }
        });
        return back()->with('success', 'Jadwal piket diperbarui.');
    }
}