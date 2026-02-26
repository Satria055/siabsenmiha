<?php

namespace App\Http\Controllers;

use App\Models\Extracurricular;
use App\Models\User;
use App\Models\School;
use App\Models\Student;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage;
use Inertia\Inertia;

class ExtracurricularController extends Controller
{
    // =========================================================================
    // AUTHORIZATION HELPERS
    // =========================================================================

    /**
     * Pastikan User memiliki hak tulis (Admin/Yayasan).
     * Guru TIDAK BOLEH akses ini (untuk Create/Edit/Delete Master Ekskul).
     */
    private function checkWriteAccess($user)
    {
        if (!in_array($user->role, ['yayasan', 'admin_sekolah'])) {
            abort(403, 'Akses Ditolak: Anda hanya memiliki hak akses lihat (Read-Only).');
        }
    }

    /**
     * Pastikan User tidak mengakses data sekolah lain.
     */
    private function checkSchoolAccess($user, $schoolId)
    {
        if ($user->role !== 'yayasan' && $user->school_id != $schoolId) {
            abort(403, 'Akses ke data sekolah lain ditolak.');
        }
    }

    /**
     * Pastikan Guru adalah PEMBINA dari ekskul tersebut.
     * Admin/Yayasan otomatis lolos (Bypass).
     */
    private function ensureIsCoachOrAdmin($user, $extracurricular)
    {
        // 1. Admin & Yayasan Boleh Segalanya
        if (in_array($user->role, ['yayasan', 'admin_sekolah'])) {
            return;
        }

        // 2. Guru: Cek apakah terdaftar di tabel pivot 'extracurricular_user' (coaches)
        // Pastikan relasi 'coaches' ada di model Extracurricular
        $isCoach = $extracurricular->coaches()
            ->where('users.id', $user->id)
            ->exists();

        if (!$isCoach) {
            abort(403, 'Akses Ditolak: Anda bukan pembina ekstrakurikuler ini.');
        }
    }

    // =========================================================================
    // MAIN FEATURES
    // =========================================================================

    public function index(Request $request)
    {
        $user = Auth::user();
        
        // 1. Konteks Sekolah
        $schoolId = ($user->role === 'yayasan') ? $request->school_id : $user->school_id;

        $extracurriculars = collect(['data' => [], 'links' => [], 'total' => 0]);
        $teachers = [];

        if ($schoolId) {
            $query = Extracurricular::with(['coaches:id,name', 'schedules'])
                ->where('school_id', $schoolId);

            // [FILTER BARU] Pencarian Nama
            if ($request->search) {
                $query->where('name', 'like', '%'.$request->search.'%');
            }

            // [FILTER BARU] Logika Hak Akses Guru
            // Guru hanya boleh melihat ekskul dimana dia menjadi COACH.
            if ($user->role === 'guru') {
                $query->whereHas('coaches', function($q) use ($user) {
                    $q->where('users.id', $user->id);
                });
            }
            
            $extracurriculars = $query->latest()->paginate(10)->withQueryString();

            // Data Guru (Hanya untuk Dropdown di Modal Tambah/Edit - Akses Admin)
            if (in_array($user->role, ['yayasan', 'admin_sekolah'])) {
                $teachers = User::where('school_id', $schoolId)
                    ->where('role', 'guru')
                    ->select('id', 'name')
                    ->orderBy('name')
                    ->get();
            }
        }

        $schools = ($user->role === 'yayasan') 
            ? School::select('id', 'name')->orderBy('name')->get() 
            : [];

        return Inertia::render('Extracurriculars/Index', [
            'extracurriculars' => $extracurriculars,
            'teachers' => $teachers,
            'schools' => $schools,
            'filters' => [
                'search' => $request->search,
                'school_id' => $schoolId 
            ],
            // Flag Permission: Tombol Edit/Hapus/Tambah hanya untuk Admin
            'canEdit' => $schoolId && in_array($user->role, ['admin_sekolah', 'yayasan']),
        ]);
    }

    public function store(Request $request)
    {
        $this->checkWriteAccess($request->user()); // Hanya Admin

        // Paksa school_id jika bukan Yayasan
        if ($request->user()->role !== 'yayasan') {
            $request->merge(['school_id' => $request->user()->school_id]);
        }

        $validated = $request->validate([
            'school_id' => 'required|exists:schools,id',
            'name' => 'required|string|max:100',
            'code' => 'nullable|string|max:10',
            'description' => 'nullable|string',
            'logo' => 'nullable|image|max:2048',
            'is_active' => 'boolean',
            'coaches' => 'nullable|array',
            'schedules' => 'nullable|array',
            'schedules.*.day' => 'required|in:senin,selasa,rabu,kamis,jumat,sabtu,minggu',
            'schedules.*.start_time' => 'required',
            'schedules.*.end_time' => 'required',
            'schedules.*.location' => 'nullable|string',
        ]);

        DB::transaction(function () use ($request, $validated) {
            [$internalIds, $externalNames] = $this->splitCoaches($validated['coaches'] ?? []);

            $logoPath = $request->hasFile('logo') 
                ? $request->file('logo')->store('logos/extracurriculars', 'public') 
                : null;

            $ekskul = Extracurricular::create([
                'school_id' => $validated['school_id'],
                'name' => $validated['name'],
                'code' => $validated['code'],
                'description' => $validated['description'],
                'logo' => $logoPath,
                'is_active' => $validated['is_active'] ?? true,
                'external_coaches' => $externalNames,
            ]);

            $ekskul->coaches()->sync($internalIds);

            if (!empty($validated['schedules'])) {
                $ekskul->schedules()->createMany($validated['schedules']);
            }
        });

        return redirect()->back()->with('message', 'Ekstrakurikuler berhasil ditambahkan.');
    }

    public function update(Request $request, Extracurricular $extracurricular)
    {
        $this->checkWriteAccess($request->user()); // Hanya Admin
        $this->checkSchoolAccess($request->user(), $extracurricular->school_id);

        $validated = $request->validate([
            'name' => 'required|string|max:100',
            'code' => 'nullable|string|max:10',
            'description' => 'nullable|string',
            'logo' => 'nullable|image|max:2048',
            'is_active' => 'boolean',
            'coaches' => 'nullable|array',
            'schedules' => 'nullable|array',
            'schedules.*.day' => 'required|in:senin,selasa,rabu,kamis,jumat,sabtu,minggu',
            'schedules.*.start_time' => 'required',
            'schedules.*.end_time' => 'required',
        ]);

        DB::transaction(function () use ($request, $extracurricular, $validated) {
            [$internalIds, $externalNames] = $this->splitCoaches($validated['coaches'] ?? []);

            $dataToUpdate = [
                'name' => $validated['name'],
                'code' => $validated['code'],
                'description' => $validated['description'],
                'is_active' => $validated['is_active'],
                'external_coaches' => $externalNames,
            ];

            if ($request->hasFile('logo')) {
                if ($extracurricular->logo) Storage::disk('public')->delete($extracurricular->logo);
                $dataToUpdate['logo'] = $request->file('logo')->store('logos/extracurriculars', 'public');
            }

            $extracurricular->update($dataToUpdate);
            $extracurricular->coaches()->sync($internalIds);
            
            $extracurricular->schedules()->delete();
            if (!empty($validated['schedules'])) {
                $extracurricular->schedules()->createMany($validated['schedules']);
            }
        });

        return redirect()->back()->with('message', 'Data diperbarui.');
    }

    public function destroy(Request $request, Extracurricular $extracurricular)
    {
        $this->checkWriteAccess($request->user()); // Hanya Admin
        $this->checkSchoolAccess($request->user(), $extracurricular->school_id);

        if ($extracurricular->logo) {
            Storage::disk('public')->delete($extracurricular->logo);
        }
        
        $extracurricular->delete();

        return redirect()->back()->with('message', 'Ekstrakurikuler dihapus.');
    }

    // =========================================================================
    // FEATURE: MEMBER MANAGEMENT (GURU BOLEH AKSES JIKA PEMBINA)
    // =========================================================================

    public function editMembers(Request $request, Extracurricular $extracurricular)
    {
        $this->checkSchoolAccess($request->user(), $extracurricular->school_id);
        
        // [SECURITY] Cek apakah Guru ini berhak mengelola anggota ekskul ini
        $this->ensureIsCoachOrAdmin($request->user(), $extracurricular);

        $allStudents = Student::where('school_id', $extracurricular->school_id)
            ->with('classroom:id,name')
            ->select('id', 'name', 'classroom_id', 'nisn')
            ->orderBy('name')
            ->get();

        $currentMemberIds = $extracurricular->members()->pluck('students.id')->toArray();

        return Inertia::render('Extracurriculars/Members', [
            'extracurricular' => $extracurricular,
            'allStudents' => $allStudents,
            'currentMemberIds' => $currentMemberIds
        ]);
    }

    public function updateMembers(Request $request, Extracurricular $extracurricular)
    {
        $this->checkSchoolAccess($request->user(), $extracurricular->school_id);
        
        // [SECURITY] Cek hak akses
        $this->ensureIsCoachOrAdmin($request->user(), $extracurricular);

        $request->validate([
            'members' => 'array',
            'members.*' => 'exists:students,id',
        ]);

        $extracurricular->members()->sync($request->members ?? []);

        return redirect()->route('extracurriculars.index')
            ->with('message', 'Daftar anggota berhasil diperbarui.');
    }

    // =========================================================================
    // HELPERS
    // =========================================================================

    private function splitCoaches(array $inputs): array
    {
        $ids = [];
        $names = [];
        foreach ($inputs as $item) {
            if (is_numeric($item)) $ids[] = $item;
            else $names[] = $item;
        }
        return [$ids, $names];
    }
}