<?php

namespace App\Http\Controllers;

use App\Models\Subject;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Inertia\Inertia;

class SubjectController extends Controller
{
    public function index(Request $request)
    {
        // Ambil mapel milik sekolah user yang sedang login
        $user = Auth::user();
        $query = Subject::where('school_id', $user->school_id);

        if ($request->search) {
            $query->where('name', 'like', '%'.$request->search.'%')
                  ->orWhere('code', 'like', '%'.$request->search.'%');
        }

        $subjects = $query->latest()->paginate(10);

        return Inertia::render('Subjects/Index', [
            'subjects' => $subjects,
            'filters' => $request->only(['search']),
        ]);
    }

    public function store(Request $request)
    {
        $user = Auth::user();

        $request->validate([
            'name' => 'required|string|max:255',
            'code' => 'nullable|string|max:20',
        ]);

        Subject::create([
            'school_id' => $user->school_id, // Otomatis set ID sekolah
            'name' => $request->name,
            'code' => $request->code,
        ]);

        return redirect()->back()->with('message', 'Mata pelajaran berhasil ditambahkan.');
    }

    public function update(Request $request, Subject $subject)
    {
        // Pastikan user hanya bisa edit mapel sekolahnya sendiri (Security)
        if ($subject->school_id !== Auth::user()->school_id) {
            abort(403);
        }

        $validated = $request->validate([
            'name' => 'required|string|max:255',
            'code' => 'nullable|string|max:20',
        ]);

        $subject->update($validated);

        return redirect()->back()->with('message', 'Mata pelajaran berhasil diperbarui.');
    }

    public function destroy(Subject $subject)
    {
        if ($subject->school_id !== Auth::user()->school_id) {
            abort(403);
        }

        $subject->delete();
        return redirect()->back()->with('message', 'Mata pelajaran berhasil dihapus.');
    }
}