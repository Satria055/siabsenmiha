<?php

namespace App\Http\Controllers;

use App\Models\Schedule;
use App\Models\Classroom;
use App\Models\Subject;
use App\Models\User;
use App\Models\TimeSlot;
use App\Models\School;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Validation\Rule;
use Inertia\Inertia;

class ScheduleController extends Controller
{
    public function index(Request $request)
    {
        $user = Auth::user();
        
        if ($user->role === 'yayasan') {
            $schoolId = $request->school_id ? (int)$request->school_id : (School::first()->id ?? null);
        } else {
            $schoolId = $user->school_id;
        }

        if (!$schoolId) {
            return Inertia::render('Schedules/Index', [
                'schedules' => [],
                'classrooms' => [], 'subjects' => [], 'teachers' => [], 'timeSlots' => [], 'schools' => [],
                'filters' => $request->only(['classroom_id', 'day', 'school_id']),
            ]);
        }

        $query = Schedule::with(['classroom', 'subject', 'teacher', 'timeSlot'])
            ->where('school_id', $schoolId);

        if ($request->classroom_id) $query->where('classroom_id', $request->classroom_id);
        if ($request->day) $query->where('day', $request->day);

        $schedules = $query->orderByRaw("FIELD(day, 'senin', 'selasa', 'rabu', 'kamis', 'jumat', 'sabtu', 'minggu')")
            ->orderBy('classroom_id')->orderBy('time_slot_id')->get();

        // Data Master Dropdown
        $classrooms = Classroom::where('school_id', $schoolId)->select('id', 'name')->orderBy('name')->get();
        
        // [FIX UTAMA] Eager Load 'teachers' agar frontend bisa filter guru berdasarkan mapel
        $subjects = Subject::with('teachers:id,name') 
            ->where('school_id', $schoolId)
            ->select('id', 'name')
            ->orderBy('name')
            ->get();
        
        // [LOGIC CROSS-SCHOOL TEACHER] - Tetap dipertahankan untuk referensi
        $teachers = User::where(function($q) use ($schoolId) {
                $q->where('school_id', $schoolId) 
                  ->orWhereHas('schools', function($sq) use ($schoolId) {
                      $sq->where('school_id', $schoolId);
                  });
            })
            ->where('role', 'guru')
            ->select('id', 'name')
            ->orderBy('name')
            ->get();
        
        $timeSlots = TimeSlot::where('school_id', $schoolId)->where('is_break', false)->orderBy('start_time')->get();

        $schoolsList = ($user->role === 'yayasan') ? School::select('id', 'name')->get() : [];

        return Inertia::render('Schedules/Index', [
            'schedules' => $schedules,
            'classrooms' => $classrooms,
            'subjects' => $subjects, // Sekarang berisi relasi teachers
            'teachers' => $teachers,
            'timeSlots' => $timeSlots,
            'schools' => $schoolsList,
            'filters' => ['classroom_id' => $request->classroom_id, 'day' => $request->day, 'school_id' => $schoolId],
            'canFilterSchool' => $user->role === 'yayasan'
        ]);
    }

    public function store(Request $request)
    {
        if ($request->user()->role === 'yayasan') abort(403);
        $schoolId = Auth::user()->school_id;

        $request->validate([
            'classroom_id' => ['required', Rule::exists('classrooms', 'id')->where('school_id', $schoolId)],
            'subject_id' => ['required', Rule::exists('subjects', 'id')->where('school_id', $schoolId)],
            'time_slot_id' => ['required', Rule::exists('time_slots', 'id')->where('school_id', $schoolId)],
            'day' => 'required|in:senin,selasa,rabu,kamis,jumat,sabtu,minggu',
            
            'teacher_id' => [
                'required',
                function ($attribute, $value, $fail) use ($schoolId) {
                    $teacher = User::find($value);
                    if (!$teacher) return $fail('Guru tidak ditemukan.');
                    
                    $isAssigned = ($teacher->school_id == $schoolId) || 
                                  $teacher->schools()->where('school_id', $schoolId)->exists();
                    
                    if (!$isAssigned) $fail('Guru ini tidak terdaftar di unit sekolah Anda.');
                },
            ],
        ]);

        // Cek Bentrok Kelas
        $clashClass = Schedule::where('school_id', $schoolId)
            ->where('classroom_id', $request->classroom_id)->where('day', $request->day)
            ->where('time_slot_id', $request->time_slot_id)->exists();
        if ($clashClass) return back()->withErrors(['time_slot_id' => 'Kelas ini sudah terisi jadwal pada jam tersebut.']);

        // Cek Bentrok Guru
        $clashTeacher = Schedule::where('school_id', $schoolId)
            ->where('teacher_id', $request->teacher_id)->where('day', $request->day)
            ->where('time_slot_id', $request->time_slot_id)->exists();
        if ($clashTeacher) return back()->withErrors(['teacher_id' => 'Guru ini sedang mengajar di kelas lain.']);

        Schedule::create([
            'school_id' => $schoolId,
            'classroom_id' => $request->classroom_id,
            'subject_id' => $request->subject_id,
            'teacher_id' => $request->teacher_id,
            'time_slot_id' => $request->time_slot_id,
            'day' => $request->day,
        ]);

        return back()->with('message', 'Jadwal berhasil ditambahkan.');
    }

    public function update(Request $request, Schedule $schedule)
    {
        if ($request->user()->role === 'yayasan') abort(403);
        if ($schedule->school_id != $request->user()->school_id) abort(403);

        $schoolId = $request->user()->school_id;

        $request->validate([
            'classroom_id' => ['required', Rule::exists('classrooms', 'id')->where('school_id', $schoolId)],
            'subject_id' => ['required', Rule::exists('subjects', 'id')->where('school_id', $schoolId)],
            'time_slot_id' => ['required', Rule::exists('time_slots', 'id')->where('school_id', $schoolId)],
            'day' => 'required|in:senin,selasa,rabu,kamis,jumat,sabtu,minggu',
            'teacher_id' => [
                'required',
                function ($attribute, $value, $fail) use ($schoolId) {
                    $teacher = User::find($value);
                    if (!$teacher) return $fail('Guru tidak ditemukan.');
                    $isAssigned = ($teacher->school_id == $schoolId) || $teacher->schools()->where('school_id', $schoolId)->exists();
                    if (!$isAssigned) $fail('Guru ini tidak terdaftar di unit sekolah Anda.');
                },
            ],
        ]);

        // Cek Bentrok (Exclude ID Sendiri)
        $clashClass = Schedule::where('school_id', $schoolId)
            ->where('classroom_id', $request->classroom_id)->where('day', $request->day)
            ->where('time_slot_id', $request->time_slot_id)->where('id', '!=', $schedule->id)->exists();
        if ($clashClass) return back()->withErrors(['time_slot_id' => 'Bentrok! Kelas ini sudah ada jadwal.']);

        $clashTeacher = Schedule::where('school_id', $schoolId)
            ->where('teacher_id', $request->teacher_id)->where('day', $request->day)
            ->where('time_slot_id', $request->time_slot_id)->where('id', '!=', $schedule->id)->exists();
        if ($clashTeacher) return back()->withErrors(['teacher_id' => 'Guru ini bentrok dengan kelas lain.']);

        $schedule->update([
            'classroom_id' => $request->classroom_id,
            'subject_id'   => $request->subject_id,
            'teacher_id'   => $request->teacher_id,
            'time_slot_id' => $request->time_slot_id,
            'day'          => $request->day,
        ]);

        return back()->with('message', 'Jadwal berhasil diperbarui.');
    }

    public function destroy(Request $request, Schedule $schedule)
    {
        if ($request->user()->role === 'yayasan') abort(403);
        if ($schedule->school_id != $request->user()->school_id) abort(403);
        
        $schedule->delete();
        return back()->with('message', 'Jadwal berhasil dihapus.');
    }
}