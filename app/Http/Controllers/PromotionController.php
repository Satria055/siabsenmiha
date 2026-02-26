<?php

namespace App\Http\Controllers;

use App\Models\Student;
use App\Models\Classroom;
use App\Models\AcademicYear;
use App\Models\School;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Inertia\Inertia;
use Illuminate\Support\Facades\DB;

class PromotionController extends Controller
{
    public function index(Request $request)
    {
        $user = Auth::user();
        
        // 1. Logic Penentuan School ID (Kunci Utama)
        $activeSchoolId = null;
        $schools = [];

        if ($user->role === 'yayasan') {
            $schools = School::select('id', 'name')->orderBy('name')->get();
            // Ambil dari request filter jika ada
            if ($request->school_id) {
                $activeSchoolId = $request->school_id;
            }
        } else {
            // Admin Sekolah / Guru otomatis ke sekolahnya
            $activeSchoolId = $user->school_id;
        }

        // 2. Ambil Tahun Ajaran (Global)
        $academicYears = AcademicYear::orderBy('name', 'desc')->get();
        
        // 3. Ambil Kelas (HANYA jika School ID sudah terisi)
        $classrooms = [];
        if ($activeSchoolId) {
            $classrooms = Classroom::where('school_id', $activeSchoolId)
                ->with('academicYear')
                ->orderBy('grade_level')
                ->orderBy('name')
                ->get();
        }

        // 4. Ambil Siswa (HANYA jika Kelas Asal sudah terisi)
        $students = [];
        if ($request->source_classroom_id) {
            $students = Student::where('classroom_id', $request->source_classroom_id)
                ->where('status', 'active') // Hanya tampilkan siswa aktif
                ->orderBy('name')
                ->get();
        }

        return Inertia::render('Students/Promotion', [
            'schools' => $schools,
            'academicYears' => $academicYears,
            'classrooms' => $classrooms,
            'students' => $students,
            'filters' => [
                'school_id' => $activeSchoolId,
                'source_academic_year_id' => $request->source_academic_year_id,
                'source_classroom_id' => $request->source_classroom_id,
            ],
            'userRole' => $user->role
        ]);
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'student_ids' => 'required|array|min:1',
            'type' => 'required|in:promotion,graduation',
            
            // Data Asal (Untuk History)
            'source_classroom_id' => 'required|exists:classrooms,id',
            'source_academic_year_id' => 'required|exists:academic_years,id',
            
            // Data Tujuan (Wajib jika Kenaikan Kelas)
            'target_classroom_id' => 'required_if:type,promotion',
            'target_academic_year_id' => 'required_if:type,promotion',
        ]);

        DB::beginTransaction();
        try {
            $students = Student::whereIn('id', $validated['student_ids'])->get();
            $count = 0;

            foreach ($students as $student) {
                // A. SIMPAN RIWAYAT LAMA (Snapshot kelas asal)
                $student->historyClassrooms()->syncWithoutDetaching([
                    $validated['source_classroom_id'] => [
                        'academic_year_id' => $validated['source_academic_year_id'],
                        'status' => 'promoted' 
                    ]
                ]);

                // B. UPDATE STATUS BARU
                if ($validated['type'] === 'promotion') {
                    // --- NAIK KELAS ---
                    $student->classroom_id = $validated['target_classroom_id'];
                    $student->save();

                    // (Opsional) Catat start history di kelas baru
                    $student->historyClassrooms()->syncWithoutDetaching([
                        $validated['target_classroom_id'] => [
                            'academic_year_id' => $validated['target_academic_year_id'],
                            'status' => 'promoted'
                        ]
                    ]);

                } else {
                    // --- LULUS / ALUMNI ---
                    $student->status = 'graduated';
                    $student->classroom_id = null; // Lepas dari kelas aktif
                    $student->graduated_year = date('Y');
                    $student->save();
                }
                $count++;
            }

            DB::commit();
            return redirect()->back()->with('message', "Berhasil memproses {$count} siswa.");

        } catch (\Exception $e) {
            DB::rollBack();
            return redirect()->back()->with('error', 'Terjadi kesalahan sistem: ' . $e->getMessage());
        }
    }
}