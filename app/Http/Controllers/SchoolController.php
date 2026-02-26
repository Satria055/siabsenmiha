<?php

namespace App\Http\Controllers;

use App\Models\School;
use Illuminate\Http\Request;
use Illuminate\Support\Str;
use Inertia\Inertia;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Facades\Auth;

class SchoolController extends Controller
{
    /**
     * Menampilkan daftar sekolah.
     */
    public function index(Request $request)
    {
        $user = Auth::user();
        $query = School::query();

        // [SECURITY] Admin Sekolah hanya melihat sekolahnya sendiri
        if ($user->role === 'admin_sekolah') {
            $query->where('id', $user->school_id);
        }

        if ($request->search) {
            $query->where('name', 'like', '%'.$request->search.'%');
        }

        return Inertia::render('Schools/Index', [
            'schools' => $query->latest()->paginate(10)->withQueryString(),
            'filters' => $request->only(['search']),
            // Hanya Yayasan yang boleh Create/Delete
            'canCreate' => $user->role === 'yayasan', 
        ]);
    }

    /**
     * Halaman Edit / Detail Sekolah (Full Page)
     */
    public function edit(School $school)
    {
        $user = Auth::user();

        // [SECURITY] Cegah akses lintas sekolah via URL
        if ($user->role !== 'yayasan' && $user->school_id !== $school->id) {
            abort(403, 'Anda tidak memiliki akses ke pengaturan sekolah ini.');
        }

        return Inertia::render('Schools/Edit', [
            'school' => $school
        ]);
    }

    /**
     * Simpan Data Baru (Hanya Yayasan)
     */
    public function store(Request $request)
    {
        abort_if(Auth::user()->role !== 'yayasan', 403, 'Hanya Yayasan yang dapat menambah lembaga.');

        $validated = $request->validate([
            'name' => 'required|string|max:255',
            'level' => 'required|in:yayasan,tk,sd,smp,sma,smk,md,pondok',
            'address' => 'nullable|string',
            'logo' => 'nullable|image|mimes:jpg,jpeg,png|max:2048',
            
            'latitude' => 'required|numeric|between:-90,90',
            'longitude' => 'required|numeric|between:-180,180',
            'radius_meters' => 'nullable|integer|min:10|max:1000',

            'start_time' => 'required|date_format:H:i', 
            'end_time' => 'required|date_format:H:i',
            'late_tolerance_minutes' => 'required|integer|min:0',
        ]);

        $validated['slug'] = Str::slug($validated['name']);
        
        if (empty($validated['radius_meters'])) {
            $validated['radius_meters'] = 50; 
        }

        if ($request->hasFile('logo')) {
            $validated['logo'] = $request->file('logo')->store('logos', 'public');
        }

        School::create($validated);

        return back()->with('message', 'Data sekolah berhasil ditambahkan.');
    }

    /**
     * Update Data Sekolah
     */
    public function update(Request $request, School $school)
    {
        $user = Auth::user();

        // [SECURITY] Validasi Kepemilikan
        abort_if(
            $user->role !== 'yayasan' && $user->school_id !== $school->id,
            403,
            'Anda tidak berhak mengubah pengaturan sekolah ini.'
        );

        $validated = $request->validate([
            'name' => 'required|string|max:255',
            'level' => 'required|in:yayasan,tk,sd,smp,sma,smk,md,pondok',
            'address' => 'nullable|string',
            'logo' => 'nullable|image|mimes:jpg,jpeg,png|max:2048',
            
            'latitude' => 'required|numeric|between:-90,90',
            'longitude' => 'required|numeric|between:-180,180',
            'radius_meters' => 'nullable|integer|min:10|max:1000',

            'start_time' => 'required|date_format:H:i',
            'end_time' => 'required|date_format:H:i',
            'late_tolerance_minutes' => 'required|integer|min:0',
        ]);

        if ($request->name !== $school->name) {
            $validated['slug'] = Str::slug($validated['name']);
        }
        
        if ($request->hasFile('logo')) {
            if ($school->logo && Storage::disk('public')->exists($school->logo)) {
                Storage::disk('public')->delete($school->logo);
            }
            $validated['logo'] = $request->file('logo')->store('logos', 'public');
        }

        $school->update($validated);

        return back()->with('message', 'Pengaturan sekolah berhasil diperbarui.');
    }

    /**
     * Hapus Data (Hanya Yayasan)
     */
    public function destroy(School $school)
    {
        abort_if(Auth::user()->role !== 'yayasan', 403, 'Hanya Yayasan yang dapat menghapus lembaga.');

        if ($school->logo && Storage::disk('public')->exists($school->logo)) {
            Storage::disk('public')->delete($school->logo);
        }

        $school->delete();

        return redirect()->route('schools.index')->with('message', 'Data sekolah berhasil dihapus.');
    }
}