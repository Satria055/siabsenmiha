<?php

namespace App\Http\Controllers;

use App\Models\Classroom;
use App\Models\School;
use App\Models\User;
use App\Models\AcademicYear;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Validation\ValidationException;
use Inertia\Inertia;

class ClassroomController extends Controller
{
    public function index(Request $request)
    {
        $user = Auth::user();
        $activeYear = AcademicYear::where('is_active', true)->first();

        // Query Dasar
        $query = Classroom::with(['school', 'teacher', 'academicYear']);
        
        if ($activeYear) {
            $query->where('academic_year_id', $activeYear->id);
        } else {
            $query->whereNull('id');
        }

        if ($user->role !== 'yayasan') {
            $query->where('school_id', $user->school_id);
        }

        // Search & Sort
        if ($request->search) {
            $query->where(function($q) use ($request) {
                $q->where('name', 'like', '%'.$request->search.'%')
                  ->orWhere('grade_level', 'like', '%'.$request->search.'%');
            });
        }

        $sortField = $request->input('sort', 'name'); 
        $sortDirection = $request->input('direction', 'asc');
        $allowedSorts = ['name', 'grade_level'];
        if (!in_array($sortField, $allowedSorts)) $sortField = 'name';
        if (!in_array($sortDirection, ['asc', 'desc'])) $sortDirection = 'asc';
        
        $query->orderBy($sortField, $sortDirection);

        $classrooms = $query->paginate(10)->withQueryString();

        // Data Pendukung
        $schools = [];
        if ($user->role === 'yayasan') {
            $schools = School::select('id', 'name')->orderBy('name')->get();
        } else {
            $schools = School::where('id', $user->school_id)->select('id', 'name')->get();
        }
        
        $teacherQuery = User::where('role', 'guru');
        if ($user->role !== 'yayasan') {
            // Tampilkan Guru Homebase + Guru Tamu
            $teacherQuery->where(function($q) use ($user) {
                $q->where('school_id', $user->school_id)
                  ->orWhereHas('schools', function($sq) use ($user) {
                      $sq->where('school_id', $user->school_id);
                  });
            });
        }
        $teachers = $teacherQuery->select('id', 'name', 'school_id')->orderBy('name')->get();

        $takenTeacherIds = [];
        if ($activeYear) {
            $takenTeacherIds = Classroom::where('academic_year_id', $activeYear->id)
                ->whereNotNull('teacher_id')
                ->pluck('teacher_id')
                ->toArray();
        }

        return Inertia::render('Classrooms/Index', [
            'classrooms' => $classrooms,
            'schools' => $schools,
            'teachers' => $teachers,
            'takenTeacherIds' => $takenTeacherIds, 
            'hasActiveYear' => (bool) $activeYear, 
            'activeYearName' => $activeYear ? $activeYear->name : '-',
            'filters' => $request->only(['search', 'sort', 'direction']),
        ]);
    }

    public function store(Request $request)
    {
        $activeYear = AcademicYear::where('is_active', true)->first();
        if (!$activeYear) return redirect()->back()->with('error', 'Gagal: Tahun Ajaran belum aktif.');

        if ($request->user()->role !== 'yayasan') {
            $request->merge(['school_id' => $request->user()->school_id]);
        }

        $validated = $request->validate([
            'school_id' => 'required|exists:schools,id',
            'name' => 'required|string|max:50',
            'grade_level' => 'required|integer', 
            'teacher_id' => 'nullable|exists:users,id',
        ]);

        if ($validated['teacher_id']) {
            $isTaken = Classroom::where('academic_year_id', $activeYear->id)
                ->where('teacher_id', $validated['teacher_id'])
                ->exists();

            if ($isTaken) {
                throw ValidationException::withMessages([
                    'teacher_id' => 'Guru ini sudah menjadi wali kelas di kelas lain pada tahun ajaran aktif.'
                ]);
            }
        }

        Classroom::create([
            'academic_year_id' => $activeYear->id,
            'school_id' => $validated['school_id'],
            'name' => $validated['name'],
            'grade_level' => $validated['grade_level'],
            'teacher_id' => $validated['teacher_id'],
        ]);

        return redirect()->back()->with('message', 'Data kelas berhasil ditambahkan.');
    }

    public function update(Request $request, Classroom $classroom)
    {
        // [SECURITY FIX] Cek Kepemilikan Kelas
        if (Auth::user()->role !== 'yayasan' && $classroom->school_id !== Auth::user()->school_id) {
            abort(403, 'Akses ditolak.');
        }

        $currentClassYearId = $classroom->academic_year_id;

        $validated = $request->validate([
            'school_id' => 'required|exists:schools,id',
            'name' => 'required|string|max:50',
            'grade_level' => 'required|integer',
            'teacher_id' => 'nullable|exists:users,id',
        ]);

        if ($validated['teacher_id']) {
            $isTaken = Classroom::where('academic_year_id', $currentClassYearId)
                ->where('teacher_id', $validated['teacher_id'])
                ->where('id', '!=', $classroom->id) 
                ->exists();

            if ($isTaken) {
                throw ValidationException::withMessages([
                    'teacher_id' => 'Guru ini sudah menjadi wali kelas di kelas lain.'
                ]);
            }
        }

        $classroom->update($validated);

        return redirect()->back()->with('message', 'Data kelas berhasil diperbarui.');
    }

    public function destroy(Classroom $classroom)
    {
        // [SECURITY FIX] Cek Kepemilikan Kelas
        if (Auth::user()->role !== 'yayasan' && $classroom->school_id !== Auth::user()->school_id) {
            abort(403, 'Akses ditolak.');
        }

        if ($classroom->students()->exists()) {
             return redirect()->back()->with('error', 'Gagal: Masih ada siswa di dalam kelas ini.');
        }

        $classroom->delete();
        return redirect()->back()->with('message', 'Data kelas berhasil dihapus.');
    }
}