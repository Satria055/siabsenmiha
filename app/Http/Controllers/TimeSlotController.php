<?php

namespace App\Http\Controllers;

use App\Models\TimeSlot;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Inertia\Inertia;

class TimeSlotController extends Controller
{
    public function index()
    {
        $user = Auth::user();
        
        $timeSlots = TimeSlot::where('school_id', $user->school_id)
            ->orderBy('start_time')
            ->get(); 

        return Inertia::render('TimeSlots/Index', [
            'timeSlots' => $timeSlots
        ]);
    }

    public function store(Request $request)
    {
        $user = Auth::user();

        if ($user->role !== 'yayasan' && !$user->school_id) {
            return redirect()->back()->withErrors(['msg' => 'Akun Anda tidak terikat dengan sekolah manapun.']);
        }

        $request->validate([
            'name' => 'required|string|max:50',
            'start_time' => 'required|date_format:H:i',
            'end_time' => 'required|date_format:H:i|after:start_time',
            'is_break' => 'boolean',
        ]);

        $targetSchoolId = ($user->role === 'yayasan' && $request->school_id) 
            ? $request->school_id 
            : $user->school_id;

        TimeSlot::create([
            'school_id' => $targetSchoolId,
            'name' => $request->name,
            'start_time' => $request->start_time,
            'end_time' => $request->end_time,
            'is_break' => $request->is_break ?? false,
        ]);

        return redirect()->back()->with('message', 'Jam pembelajaran berhasil ditambahkan.');
    }

    // [FIX] Perhatikan variabel $timeslot (huruf kecil semua) agar cocok dengan Route Resource
    public function update(Request $request, TimeSlot $timeslot)
    {
        $user = $request->user();
        
        if ($user->role !== 'yayasan') {
            
            // 1. Casting ke Integer
            $scheduleSchoolId = (int) $timeslot->school_id;
            $userSchoolId = (int) $user->school_id;

            // 2. SELF-HEALING:
            // Jika ID null/0 (data corrupt), klaim kepemilikan.
            // Karena sekarang Binding sudah benar, $timeslot->exists pasti true,
            // jadi save() akan melakukan UPDATE (aman), bukan INSERT.
            if ($scheduleSchoolId === 0) {
                $timeslot->school_id = $user->school_id;
                $timeslot->save(); 
                
                $scheduleSchoolId = $userSchoolId; 
            }

            // 3. Cek Akses
            if ($scheduleSchoolId !== $userSchoolId) {
                abort(403, "Akses Ditolak. Jadwal ini milik Sekolah ID: $scheduleSchoolId");
            }
        }

        $validated = $request->validate([
            'name' => 'required|string|max:50',
            'start_time' => 'required|date_format:H:i',
            'end_time' => 'required|date_format:H:i|after:start_time',
            'is_break' => 'boolean',
        ]);

        $timeslot->update($validated);

        return redirect()->back()->with('message', 'Jam pembelajaran berhasil diperbarui.');
    }

    // [FIX] Variabel $timeslot (huruf kecil semua)
    public function destroy(Request $request, TimeSlot $timeslot)
    {
        $user = $request->user();

        if ($user->role !== 'yayasan') {
            $scheduleSchoolId = (int) $timeslot->school_id;
            
            if ($scheduleSchoolId !== 0 && $scheduleSchoolId !== (int)$user->school_id) {
                abort(403, 'Anda tidak memiliki akses ke data unit sekolah lain.');
            }
        }
        
        $timeslot->delete();
        return redirect()->back()->with('message', 'Jam pembelajaran berhasil dihapus.');
    }
}