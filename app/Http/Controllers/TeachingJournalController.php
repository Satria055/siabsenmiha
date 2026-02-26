<?php

namespace App\Http\Controllers;

use App\Models\TeachingJournal;
use App\Models\TeachingJournalDetail;
use App\Models\Classroom;
use App\Models\Student;
use App\Models\StudentAttendance;
use App\Models\AcademicYear;
use App\Models\TimeSlot;
use App\Models\Schedule;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Auth;
use Illuminate\Validation\Rule;
use Carbon\Carbon;
use Inertia\Inertia;

class TeachingJournalController extends Controller
{
    public function index(Request $request)
    {
        $user = $request->user();
        
        // 1. DATA JADWAL HARI INI
        $todaySchedules = [];
        if ($user->role === 'guru') {
            $dayMap = [0 => 'minggu', 1 => 'senin', 2 => 'selasa', 3 => 'rabu', 4 => 'kamis', 5 => 'jumat', 6 => 'sabtu'];
            $todayName = $dayMap[Carbon::now()->dayOfWeek];

            // Eager load untuk performa
            $schedules = Schedule::with(['classroom', 'subject', 'timeSlot'])
                ->where('teacher_id', $user->id)
                ->where('day', $todayName)
                ->orderBy('time_slot_id')
                ->get();

            $todayJournals = TeachingJournal::where('teacher_id', $user->id)
                ->whereDate('date', Carbon::today())
                ->get()
                ->keyBy(fn($item) => $item->time_slot_id . '-' . $item->classroom_id);

            $todaySchedules = $schedules->map(function ($schedule) use ($todayJournals) {
                $key = $schedule->time_slot_id . '-' . $schedule->classroom_id;
                return [
                    'schedule_id' => $schedule->id,
                    'classroom_id' => $schedule->classroom_id,
                    'classroom_name' => $schedule->classroom->name,
                    'subject_id' => $schedule->subject_id,
                    'subject_name' => $schedule->subject->name,
                    'time_slot_id' => $schedule->time_slot_id,
                    'time_range' => Carbon::parse($schedule->timeSlot->start_time)->format('H:i') . ' - ' . Carbon::parse($schedule->timeSlot->end_time)->format('H:i'),
                    'is_filled' => $todayJournals->has($key),
                ];
            });
        }

        // 2. DATA RIWAYAT JURNAL
        $query = TeachingJournal::with(['classroom', 'subject', 'timeSlot', 'teacher']) 
            ->where('academic_year_id', AcademicYear::where('is_active', true)->value('id'))
            ->latest();

        if ($user->role === 'guru') {
            $query->where('teacher_id', $user->id);
        } elseif ($user->role === 'admin_sekolah') {
            $query->where('school_id', $user->school_id);
        } elseif ($user->role === 'yayasan' && $request->school_id) {
            $query->where('school_id', $request->school_id);
        }

        if ($request->teacher_id) $query->where('teacher_id', $request->teacher_id);
        if ($request->date) $query->whereDate('date', $request->date);

        $classrooms = ($user->role === 'admin_sekolah') 
            ? Classroom::where('school_id', $user->school_id)->orderBy('name')->select('id', 'name')->get() 
            : [];

        return Inertia::render('Journals/Index', [
            'todaySchedules' => $todaySchedules,
            'journals' => $query->paginate(10)->withQueryString(),
            'classrooms' => $classrooms,
            'filters' => $request->only(['teacher_id', 'date']),
        ]);
    }

    public function create(Request $request)
    {
        $user = $request->user();
        
        if (!$request->classroom_id) return back()->with('error', 'Pilih kelas terlebih dahulu.');

        $classroom = Classroom::findOrFail($request->classroom_id);
        
        if ($user->role === 'guru' && !$user->canAccessSchool($classroom->school_id)) {
            abort(403, 'Anda tidak terdaftar sebagai pengajar di unit sekolah ini.');
        }
        if ($user->role === 'admin_sekolah' && $user->school_id !== $classroom->school_id) {
            abort(403, 'Kelas ini bukan milik sekolah Anda.');
        }
        
        $timeSlots = TimeSlot::where('school_id', $classroom->school_id)
            ->where('is_break', false)
            ->orderBy('start_time')
            ->get();

        $subjects = $user->subjects; 
        $students = Student::where('classroom_id', $classroom->id)->orderBy('name')->get();
        
        $gateLogs = StudentAttendance::where('classroom_id', $classroom->id)
                    ->where('date', now()->format('Y-m-d'))
                    ->get()->keyBy('student_id');

        $attendanceList = $students->map(function($student) use ($gateLogs) {
            $status = 'H'; 
            $locked = false;
            $note = '';

            if (isset($gateLogs[$student->id])) {
                $log = $gateLogs[$student->id];
                if (in_array($log->status, ['S', 'I'])) {
                    $status = $log->status;
                    $locked = true; 
                    $note = ($status == 'S' ? 'Sakit' : 'Izin') . ' (Gate)';
                } elseif ($log->status == 'T') {
                    $note = 'Terlambat check-in: ' . \Carbon\Carbon::parse($log->check_in_time)->format('H:i');
                }
            } else {
                $status = 'A';
                $note = 'Belum scan gate';
            }

            return [
                'student_id' => $student->id,
                'name' => $student->name,
                'status' => $status,
                'is_locked' => $locked,
                'gate_note' => $note
            ];
        });

        return Inertia::render('Journals/Create', [
            'classroom' => $classroom,
            'students' => $attendanceList,
            'subjects' => $subjects,
            'timeSlots' => $timeSlots,
            'prefilled' => $request->only(['subject_id', 'time_slot_id'])
        ]);
    }

    public function store(Request $request)
    {
        $user = $request->user();

        // 1. Validasi Classroom
        $request->validate(['classroom_id' => 'required|exists:classrooms,id']);
        $classroom = Classroom::find($request->classroom_id);
        $targetSchoolId = $classroom->school_id;

        // 2. Validasi Input Lainnya
        $validated = $request->validate([
            'classroom_id' => 'required',
            'subject_id' => ['required', Rule::exists('subjects', 'id')->where('school_id', $targetSchoolId)],
            'time_slot_id' => ['required', Rule::exists('time_slots', 'id')->where('school_id', $targetSchoolId)],
            'topic' => 'required|string',
            'classroom_photo' => 'nullable|image|max:8192',
            'students' => 'required|array',
        ]);

        // [SECURITY: DUPLICATE CHECK] 
        // Mencegah Guru mengisi 2x untuk Kelas, Mapel, dan Jam yang sama DI HARI INI
        $isDuplicate = TeachingJournal::where('teacher_id', $user->id)
            ->where('classroom_id', $validated['classroom_id'])
            ->where('subject_id', $validated['subject_id'])
            ->where('time_slot_id', $validated['time_slot_id'])
            ->whereDate('date', Carbon::today()) // Cek tanggal hari ini
            ->exists();

        if ($isDuplicate) {
            return back()->withErrors(['time_slot_id' => 'Jurnal untuk mapel dan jam ini sudah diisi hari ini.']);
        }

        DB::transaction(function() use ($request, $validated, $user, $targetSchoolId) {
            $slot = TimeSlot::find($validated['time_slot_id']);
            $activeYear = AcademicYear::where('is_active', true)->first();

            $startTime = $slot->start_time;
            $endTime = $slot->end_time;

            if ($startTime > $endTime) {
                $startTime = $slot->end_time;
                $endTime = $slot->start_time;
            }

            $photoPath = null;
            if ($request->hasFile('classroom_photo')) {
                $photoPath = $request->file('classroom_photo')->store('journals', 'public');
            }

            $journal = TeachingJournal::create([
                'school_id' => $targetSchoolId,
                'academic_year_id' => $activeYear->id,
                'classroom_id' => $validated['classroom_id'],
                
                'teacher_id' => $user->id,
                'user_id' => $user->id,
                
                'subject_id' => $validated['subject_id'],
                'time_slot_id' => $validated['time_slot_id'],
                'date' => now(), // [SECURITY] Memaksa tanggal server (Tidak bisa Backdate)
                'start_time' => $startTime,
                'end_time' => $endTime,
                'topic' => $validated['topic'],
                'notes' => $request->notes,
                'classroom_photo' => $photoPath,
            ]);

            foreach ($validated['students'] as $studentData) {
                TeachingJournalDetail::create([
                    'teaching_journal_id' => $journal->id,
                    'student_id' => $studentData['student_id'],
                    'status' => $studentData['status'],
                ]);
            }
        });

        return redirect()->route('journals.index')->with('success', 'Jurnal berhasil disimpan.');
    }

    public function destroy(TeachingJournal $journal)
    {
        $user = Auth::user();

        if ($user->role === 'guru' && $journal->teacher_id !== $user->id) {
            abort(403, 'Anda tidak berhak menghapus jurnal ini.');
        }
        if ($user->role === 'admin_sekolah' && $journal->school_id !== $user->school_id) {
            abort(403, 'Anda tidak memiliki akses ke sekolah ini.');
        }

        if ($journal->classroom_photo && \Illuminate\Support\Facades\Storage::disk('public')->exists($journal->classroom_photo)) {
            \Illuminate\Support\Facades\Storage::disk('public')->delete($journal->classroom_photo);
        }

        $journal->delete();

        return back()->with('success', 'Jurnal berhasil dihapus.');
    }
}