<?php

namespace App\Http\Controllers;

use App\Models\WorkShift;
use App\Models\School;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Inertia\Inertia;

class WorkShiftController extends Controller
{
    public function index(Request $request)
    {
        // Hanya Yayasan yang boleh akses menu ini
        if (Auth::user()->role !== 'yayasan') abort(403);

        $query = WorkShift::with('school');

        if ($request->school_id) {
            $query->where('school_id', $request->school_id);
        }

        $workShifts = $query->latest()->get(); 
        $schools = School::select('id', 'name')->orderBy('name')->get();

        return Inertia::render('WorkShifts/Index', [
            'workShifts' => $workShifts,
            'schools' => $schools,
            'filters' => $request->only(['school_id']),
        ]);
    }

    public function store(Request $request)
    {
        if (Auth::user()->role !== 'yayasan') abort(403);

        $request->validate([
            'school_id' => 'required|exists:schools,id',
            'name' => 'required|string|max:50',
            'start_time' => 'required|date_format:H:i',
            'end_time' => 'required|date_format:H:i|after:start_time',
            'allowed_min' => 'required|date_format:H:i|before:start_time',
            'late_threshold' => 'nullable|date_format:H:i|after:start_time',
        ]);

        WorkShift::create($request->all());

        return redirect()->back()->with('message', 'Jam kerja berhasil ditambahkan.');
    }

    // --- PERBAIKAN UTAMA DI SINI ---
    public function update(Request $request, $id) // Gunakan $id manual agar lebih aman
    {
        if (Auth::user()->role !== 'yayasan') abort(403);
        
        // Cari manual berdasarkan ID untuk memastikan record ditemukan
        $workShift = WorkShift::findOrFail($id);

        $validated = $request->validate([
            'school_id' => 'required|exists:schools,id',
            'name' => 'required|string|max:50',
            'start_time' => 'required|date_format:H:i',
            'end_time' => 'required|date_format:H:i|after:start_time',
            'allowed_min' => 'required|date_format:H:i|before:start_time',
            // PENTING: Field ini sebelumnya tertinggal, makanya tidak ter-update
            'late_threshold' => 'nullable|date_format:H:i|after:start_time', 
        ]);

        $workShift->update($validated);

        return redirect()->back()->with('message', 'Jam kerja berhasil diperbarui.');
    }

    public function destroy($id)
    {
        if (Auth::user()->role !== 'yayasan') abort(403);
        
        $workShift = WorkShift::findOrFail($id);
        $workShift->delete();
        
        return redirect()->back()->with('message', 'Jam kerja berhasil dihapus.');
    }
}