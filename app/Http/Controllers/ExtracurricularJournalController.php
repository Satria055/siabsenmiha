<?php

namespace App\Http\Controllers;

use App\Models\Extracurricular;
use App\Models\ExtracurricularJournal;
use App\Models\ExtracurricularJournalDetail;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\DB;
use Inertia\Inertia;

class ExtracurricularJournalController extends Controller
{
    /**
     * Helper Security: Cek apakah user berhak mengakses jurnal ekskul ini.
     */
    private function ensureIsCoachOrAdmin($user, $extracurricular)
    {
        // 1. Admin & Yayasan Boleh Segalanya
        if (in_array($user->role, ['yayasan', 'admin_sekolah'])) {
            return;
        }

        // 2. Guru: Cek apakah dia Pembina
        $isCoach = $extracurricular->coaches()
            ->where('users.id', $user->id)
            ->exists();

        if (!$isCoach) {
            abort(403, 'Akses Ditolak: Anda tidak terdaftar sebagai pembina ekskul ini.');
        }
    }

    /**
     * Halaman Riwayat Jurnal
     */
    public function index(Request $request, Extracurricular $extracurricular)
    {
        $this->ensureIsCoachOrAdmin(Auth::user(), $extracurricular);

        // Query Jurnal milik Ekskul ini
        $journals = ExtracurricularJournal::with(['createdBy'])
            ->where('extracurricular_id', $extracurricular->id)
            ->latest()
            ->paginate(10);

        return Inertia::render('Extracurriculars/Journals/Index', [
            'extracurricular' => $extracurricular,
            'journals' => $journals,
        ]);
    }

    /**
     * Form Input Jurnal Baru
     */
    public function create(Request $request, Extracurricular $extracurricular)
    {
        $this->ensureIsCoachOrAdmin(Auth::user(), $extracurricular);

        // Ambil Anggota Ekskul (Pivot Table) untuk Absensi
        $members = $extracurricular->members()
            ->with('classroom')
            ->orderBy('name')
            ->get()
            ->map(function ($student) {
                return [
                    'student_id' => $student->id,
                    'name' => $student->name,
                    'classroom' => $student->classroom->name ?? '-',
                    'status' => 'H', // Default Hadir
                ];
            });

        return Inertia::render('Extracurriculars/Journals/Create', [
            'extracurricular' => $extracurricular,
            'students' => $members,
        ]);
    }

    /**
     * Simpan Data
     */
    public function store(Request $request, Extracurricular $extracurricular)
    {
        $this->ensureIsCoachOrAdmin(Auth::user(), $extracurricular);

        $validated = $request->validate([
            'date' => 'required|date',
            'start_time' => 'required',
            'end_time' => 'required',
            'activity' => 'required|string',
            'location' => 'nullable|string',
            'photo' => 'nullable|image|max:3072', // Max 3MB
            'students' => 'required|array', // Array Absensi
            'students.*.student_id' => 'required|exists:students,id',
            'students.*.status' => 'required|in:H,S,I,A',
        ]);

        DB::transaction(function () use ($request, $validated, $extracurricular) {
            // 1. Upload Foto (Jika ada)
            $photoPath = null;
            if ($request->hasFile('photo')) {
                $photoPath = $request->file('photo')->store('journals_ekskul', 'public');
            }

            // 2. Simpan Header Jurnal
            // NOTE: user_id diisi Auth::id(). 
            // Jika Guru Luar yang mengajar, Admin yang input -> user_id = ID Admin.
            // Ini sesuai requirement agar tercatat SIAPA yang input ke sistem.
            $journal = ExtracurricularJournal::create([
                'extracurricular_id' => $extracurricular->id,
                'user_id' => Auth::id(), 
                'date' => $validated['date'],
                'start_time' => $validated['start_time'],
                'end_time' => $validated['end_time'],
                'activity' => $validated['activity'],
                'location' => $validated['location'],
                'photo' => $photoPath,
            ]);

            // 3. Simpan Detail Absensi Siswa
            foreach ($validated['students'] as $studentData) {
                ExtracurricularJournalDetail::create([
                    'extracurricular_journal_id' => $journal->id,
                    'student_id' => $studentData['student_id'],
                    'status' => $studentData['status'],
                ]);
            }
        });

        return redirect()->route('extracurriculars.journals.index', $extracurricular->id)
            ->with('message', 'Jurnal kegiatan berhasil disimpan.');
    }
}