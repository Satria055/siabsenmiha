<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;

class SchoolContextController extends Controller
{
    /**
     * Mengubah konteks sekolah aktif user
     */
    public function switch(Request $request)
    {
        $request->validate([
            'school_id' => 'required|exists:schools,id'
        ]);

        $user = Auth::user();

        // Security Check: Pastikan user memang terdaftar di sekolah tujuan
        // Kecuali Yayasan (Bebas pindah)
        if ($user->role !== 'yayasan' && !$user->hasAccessToSchool($request->school_id)) {
            abort(403, 'Anda tidak memiliki akses ke unit sekolah ini.');
        }

        // UPDATE DATABASE: Ubah 'Active School' user
        // Ini membuat semua Controller lama (Jadwal, Jurnal) otomatis membaca sekolah baru ini
        $user->school_id = $request->school_id;
        $user->save();

        return redirect()->back()->with('message', 'Berhasil berpindah Unit Sekolah.');
    }
}