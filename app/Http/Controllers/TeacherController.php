<?php

namespace App\Http\Controllers;

use App\Models\User;
use App\Models\School;
use App\Models\Subject;
use App\Models\WorkShift;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Hash;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Facades\DB;
use App\Exports\TeachersExport;
use App\Imports\TeachersImport;
use Maatwebsite\Excel\Facades\Excel;

class TeacherController extends Controller
{
    public function index(Request $request)
    {
        $user = Auth::user();

        // 1. QUERY UTAMA DENGAN SCOPE
        $query = User::with(['school', 'subjects', 'workShift', 'schools']) 
            ->whereIn('role', ['guru', 'staff', 'admin_sekolah'])
            ->accessibleBy($user);

        // 2. Filter Spesifik Yayasan
        if ($request->school_id && $user->role === 'yayasan') {
             $query->where(function($q) use ($request) {
                $q->where('school_id', $request->school_id)
                  ->orWhereHas('schools', fn($sq) => $sq->where('school_id', $request->school_id));
             });
        }

        if ($request->search) {
            $query->where(function($q) use ($request) {
                $q->where('name', 'like', '%'.$request->search.'%')
                  ->orWhere('username', 'like', '%'.$request->search.'%')
                  ->orWhere('nipy', 'like', '%'.$request->search.'%');
            });
        }

        if ($request->role) $query->where('role', $request->role);

        // Data Dropdown
        $schools = ($user->role === 'yayasan') ? School::select('id', 'name')->get() : [];
        
        // Logic Mapel & Shift (Context Aware)
        $refSchoolId = ($user->role !== 'yayasan') ? $user->school_id : ($request->school_id ?? null);
        
        $masterSubjects = $refSchoolId ? Subject::where('school_id', $refSchoolId)->get() : Subject::all();
        $workShifts = $refSchoolId ? WorkShift::where('school_id', $refSchoolId)->get() : WorkShift::all();

        return Inertia::render('Teachers/Index', [
            'teachers' => $query->latest()->paginate(10)->withQueryString(),
            'schools' => $schools,
            'masterSubjects' => $masterSubjects, 
            'workShifts' => $workShifts,
            'filters' => $request->only(['search', 'role', 'school_id']), 
        ]);
    }

    public function store(Request $request)
    {
        // [FIX] Paksa School ID untuk Admin Sekolah SEBELUM Validasi
        if (Auth::user()->role !== 'yayasan') {
            $request->merge(['school_id' => Auth::user()->school_id]);
        }

        $validated = $request->validate([
            'name' => 'required|string|max:255',
            'username' => 'required|unique:users',
            'email' => 'required|email|unique:users',
            'password' => 'required|min:8',
            'school_id' => 'required|exists:schools,id', // Validasi ini akan lolos karena merge di atas
            'assigned_schools' => 'nullable|array',      
            'assigned_schools.*' => 'exists:schools,id',
            'nipy' => 'nullable|string|max:20',
            'role' => 'required|in:guru,staff,admin_sekolah', 
            'work_shift_id' => 'nullable|exists:work_shifts,id',
            'subjects' => 'nullable|array', 
            'photo' => 'nullable|image|max:2048',
        ]);

        DB::transaction(function() use ($request, $validated) {
            $photoPath = $request->hasFile('photo') ? $request->file('photo')->store('photos/teachers', 'public') : null;

            $user = User::create([
                'name' => $validated['name'],
                'username' => $validated['username'],
                'email' => $validated['email'],
                'password' => Hash::make($validated['password']),
                'school_id' => $validated['school_id'],
                'work_shift_id' => $request->work_shift_id,
                'nipy' => $validated['nipy'],
                'role' => $validated['role'],
                'photo' => $photoPath,
            ]);

            // Sync Sekolah (Pastikan Homebase selalu masuk)
            $schoolsToSync = $request->assigned_schools ?? [];
            if (!in_array($validated['school_id'], $schoolsToSync)) {
                $schoolsToSync[] = $validated['school_id'];
            }
            $user->schools()->sync($schoolsToSync);

            if ($request->has('subjects') && $validated['role'] === 'guru') {
                $user->subjects()->sync($request->subjects);
            }
        });

        return back()->with('message', 'Data Pegawai berhasil ditambahkan.');
    }

    public function update(Request $request, User $teacher)
    {
        // Cek Akses (Menggunakan Helper Model)
        if (Auth::user()->role !== 'yayasan' && !$teacher->canAccessSchool(Auth::user()->school_id)) {
            abort(403, 'Akses ditolak.');
        }

        // [FIX] Paksa School ID di Update juga agar validasi 'required' tetap lolos
        // Dan mencegah Admin Sekolah memindahkan guru ke sekolah lain secara paksa
        if (Auth::user()->role !== 'yayasan') {
            $request->merge(['school_id' => $teacher->school_id]); // Tetap di sekolah asalnya
        }

        $validated = $request->validate([
            'name' => 'required',
            'username' => ['required', Rule::unique('users')->ignore($teacher->id)],
            'email' => ['required', 'email', Rule::unique('users')->ignore($teacher->id)],
            'school_id' => 'required|exists:schools,id',
            'assigned_schools' => 'nullable|array', 
            'nipy' => 'nullable',
            'role' => 'required',
            'password' => 'nullable|min:8',
            'photo' => 'nullable|image|max:2048',
        ]);

        DB::transaction(function() use ($request, $teacher, $validated) {
            $dataToUpdate = $request->only(['name', 'username', 'email', 'work_shift_id', 'nipy', 'role']);
            
            // Hanya Yayasan yang boleh mengubah fisik kolom school_id
            if (Auth::user()->role === 'yayasan') {
                $dataToUpdate['school_id'] = $validated['school_id'];
            }
            
            if ($request->filled('password')) {
                $dataToUpdate['password'] = Hash::make($validated['password']);
            }
            if ($request->hasFile('photo')) {
                if ($teacher->photo) Storage::disk('public')->delete($teacher->photo);
                $dataToUpdate['photo'] = $request->file('photo')->store('photos/teachers', 'public');
            }

            $teacher->update($dataToUpdate);

            // LOGIC SYNC SCHOOLS
            if ($request->user()->role === 'yayasan') {
                $schoolsToSync = $request->assigned_schools ?? [];
                // Pastikan Homebase baru (jika berubah) tetap masuk ke tabel pivot
                $currentHomebase = $teacher->fresh()->school_id;
                if (!in_array($currentHomebase, $schoolsToSync)) {
                    $schoolsToSync[] = $currentHomebase;
                }
                $teacher->schools()->sync($schoolsToSync);
            } else {
                // Admin Sekolah: Pastikan guru tetap punya akses ke sekolah admin ini
                // (Self-healing jika relasi pivot terhapus tidak sengaja)
                $adminSchoolId = Auth::user()->school_id;
                if (!$teacher->schools()->where('school_id', $adminSchoolId)->exists()) {
                    $teacher->schools()->attach($adminSchoolId);
                }
            }

            // Sync Mapel
            if ($validated['role'] === 'guru') {
                $teacher->subjects()->sync($request->subjects ?? []);
            } else {
                $teacher->subjects()->detach(); 
            }
        });

        return back()->with('message', 'Data Pegawai berhasil diperbarui.');
    }

    public function destroy(User $teacher)
    {
        if (Auth::user()->role !== 'yayasan' && $teacher->school_id !== Auth::user()->school_id) {
            abort(403, 'Akses ditolak. Anda hanya dapat menghapus guru homebase sekolah Anda.');
        }

        if ($teacher->photo) Storage::disk('public')->delete($teacher->photo);
        $teacher->delete();
        return back()->with('message', 'Data Pegawai berhasil dihapus.');
    }
    
    public function show(User $teacher)
    {
        if (Auth::user()->role !== 'yayasan' && !$teacher->canAccessSchool(Auth::user()->school_id)) {
            abort(403);
        }

        $teacher->load(['school', 'subjects', 'documents', 'workShift', 'schools']);
        return Inertia::render('Teachers/Show', ['teacher' => $teacher]);
    }

    public function export(Request $request)
    {
        $schoolId = (Auth::user()->role === 'yayasan') ? $request->school_id : Auth::user()->school_id;
        return Excel::download(new TeachersExport($schoolId), 'Data_Pegawai.xlsx');
    }

    public function import(Request $request)
    {
        $request->validate(['file' => 'required|mimes:xlsx,xls,csv']);
        $targetSchoolId = (Auth::user()->role === 'yayasan') ? $request->school_id : Auth::user()->school_id;
        
        Excel::import(new TeachersImport($targetSchoolId), $request->file('file'));
        return back()->with('message', 'Data pegawai berhasil diimport.');
    }
}