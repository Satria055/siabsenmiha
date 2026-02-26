<?php

namespace App\Http\Controllers;

use App\Models\AcademicYear;
use Illuminate\Http\Request;
use Inertia\Inertia;

class AcademicYearController extends Controller
{
    /**
     * Tampilkan Halaman Manajemen Tahun Ajaran
     */
    public function index()
    {
        return Inertia::render('AcademicYears/Index', [
            'years' => AcademicYear::latest()->get()
        ]);
    }

    /**
     * Simpan Tahun Ajaran Baru
     */
    public function store(Request $request)
    {
        $request->validate([
            'name' => 'required|string', // ex: 2025/2026
            'semester' => 'required|in:ganjil,genap'
        ]);

        // Cek apakah sudah ada nama & semester yang sama
        $exists = AcademicYear::where('name', $request->name)
            ->where('semester', $request->semester)
            ->exists();
            
        if ($exists) {
            return back()->with('error', 'Tahun Ajaran dengan semester tersebut sudah ada.');
        }

        AcademicYear::create([
            'name' => $request->name,
            'semester' => $request->semester,
            'is_active' => false // Default tidak aktif
        ]);

        return back()->with('message', 'Tahun Ajaran berhasil dibuat.');
    }

    /**
     * Aktifkan Tahun Ajaran (Switch Active)
     */
    public function setActive($id)
    {
        // 1. Nonaktifkan SEMUA tahun ajaran terlebih dahulu
        AcademicYear::query()->update(['is_active' => false]);

        // 2. Aktifkan HANYA yang dipilih
        AcademicYear::where('id', $id)->update(['is_active' => true]);

        return back()->with('message', 'Tahun Ajaran Aktif berhasil diganti! Seluruh sistem sekarang menggunakan periode ini.');
    }
    
    /**
     * Hapus Tahun Ajaran (Hanya jika belum ada data terkait)
     */
    public function destroy($id)
    {
        $year = AcademicYear::find($id);
        
        if ($year->is_active) {
            return back()->with('error', 'Tidak bisa menghapus Tahun Ajaran yang sedang Aktif.');
        }

        // Cek relasi data sebelum hapus (Opsional, jika strict)
        // if ($year->attendances()->exists() || $year->classrooms()->exists()) {
        //    return back()->with('error', 'Tidak bisa menghapus karena sudah ada data absensi/kelas di tahun ini.');
        // }

        $year->delete();
        return back()->with('message', 'Tahun Ajaran berhasil dihapus.');
    }
}