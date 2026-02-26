<?php

namespace App\Http\Controllers;

use App\Models\Student;
use App\Models\StudentViolation;
use App\Models\AcademicYear;
use App\Models\Classroom;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Inertia\Inertia;
use Illuminate\Support\Facades\Storage;

class CounselingController extends Controller
{
    /**
     * DASHBOARD BK & LIST HISTORY
     */
    public function index(Request $request)
    {
        $user = Auth::user();
        $activeYear = AcademicYear::where('is_active', true)->first();

        // Query Data
        $query = StudentViolation::with(['student.classroom', 'reporter', 'validator'])
            ->where('academic_year_id', $activeYear->id)
            ->latest();

        // Guru hanya melihat laporannya sendiri (kecuali role BK/Admin)
        // Jika Anda punya role khusus 'guru_bk', tambahkan pengecekan di sini
        if ($user->role === 'guru' && !$request->has('all')) {
            $query->where('reporter_id', $user->id);
        }

        return Inertia::render('Counseling/Index', [
            'violations' => $query->paginate(10)->withQueryString(),
        ]);
    }

    /**
     * FORM LAPOR (FULL WIDTH UI PREPARATION)
     */
    public function create()
    {
        $user = Auth::user();
        
        // Ambil Data Kelas untuk Dropdown Berjenjang
        $classrooms = Classroom::where('school_id', $user->school_id)
            ->orderBy('grade_level')
            ->orderBy('name')
            ->select('id', 'name')
            ->get();

        return Inertia::render('Counseling/Create', [
            'classrooms' => $classrooms,
        ]);
    }

    /**
     * API: AMBIL SISWA BERDASARKAN KELAS
     */
    public function getStudents(Request $request)
    {
        if (!$request->classroom_id) return response()->json([]);

        $students = Student::where('classroom_id', $request->classroom_id)
            ->where('status', 'active')
            ->orderBy('name')
            ->select('id', 'name', 'nis')
            ->get()
            ->map(fn($s) => [
                'value' => $s->id,
                'label' => $s->name . ' (' . ($s->nis ?? '-') . ')'
            ]);
            
        return response()->json($students);
    }

    /**
     * SIMPAN LAPORAN (LOGIKA POIN MINUS/PLUS)
     */
    public function store(Request $request)
    {
        $request->validate([
            'student_id' => 'required|exists:students,id',
            'violation_name' => 'required|string|max:255',
            'category' => 'required|in:ringan,sedang,berat,prestasi',
            'points' => 'required|integer|min:1', // Input user selalu positif (misal: 10)
            'date' => 'required|date',
            'note' => 'nullable|string',
            'evidence_photo' => 'nullable|image|max:2048' // Max 2MB
        ]);

        $user = Auth::user();
        $activeYear = AcademicYear::where('is_active', true)->first();
        
        // 1. Handle Upload Foto
        $photoPath = null;
        if ($request->hasFile('evidence_photo')) {
            $photoPath = $request->file('evidence_photo')->store('evidence', 'public');
        }

        // 2. Logika Poin (+/-)
        // Jika Kategori Prestasi -> Plus
        // Jika Kategori Lainnya -> Minus
        $finalPoints = $request->points;
        if ($request->category !== 'prestasi') {
            $finalPoints = -abs($request->points); // Paksa jadi negatif
        } else {
            $finalPoints = abs($request->points); // Paksa jadi positif
        }

        // 3. Simpan Data (Status: PENDING agar diperiksa Wali Kelas)
        StudentViolation::create([
            'school_id' => $user->school_id,
            'academic_year_id' => $activeYear->id,
            'student_id' => $request->student_id,
            'reporter_id' => $user->id,
            'violation_name' => $request->violation_name,
            'category' => $request->category,
            'points' => $finalPoints,
            'date' => $request->date,
            'note' => $request->note,
            'evidence_photo' => $photoPath,
            'status' => 'pending', 
        ]);

        return redirect()->route('counseling.index')->with('message', 'Laporan berhasil dikirim dan menunggu persetujuan Wali Kelas.');
    }
    
    // Method destroy violation jika diperlukan
    public function destroy(StudentViolation $violation)
    {
        $user = Auth::user();
        if ($user->role === 'guru' && $violation->reporter_id !== $user->id) {
             abort(403);
        }
        $violation->delete();
        return back()->with('message', 'Laporan dihapus.');
    }
}