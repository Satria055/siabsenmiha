<?php

namespace App\Http\Controllers;

use App\Models\StudentPermission;
use App\Models\Student;
use App\Models\StudentAttendance;
use App\Models\AcademicYear;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;
use Inertia\Inertia;
use App\Notifications\NewStudentPermissionNotification;

class StudentPermissionController extends Controller
{
    /**
     * Simpan Pengajuan Izin
     */
    public function store(Request $request)
    {
        $validated = $request->validate([
            'student_id' => 'required|exists:students,id',
            'type' => 'required|in:S,I',
            'reason' => 'required|string',
            'days' => 'required|integer|min:1', 
            'file' => 'nullable|image|max:2048', 
        ]);

        $student = Student::findOrFail($validated['student_id']);
        $activeYear = AcademicYear::where('is_active', true)->first();
        
        $filePath = null;
        if ($request->hasFile('file')) {
            $filePath = $request->file('file')->store('permissions', 'public');
        }

        // Create Permission
        $permission = StudentPermission::create([
            'student_id' => $student->id,
            'school_id' => $student->school_id,
            'academic_year_id' => $activeYear->id,
            'date' => now(), 
            'type' => $validated['type'],
            'reason' => $validated['reason'],
            'file_proof' => $filePath,
            'status' => 'pending' 
        ]);

        // [LOGIC NOTIFIKASI KE WALI KELAS]
        $classroom = $student->classroom;
        if ($classroom && $classroom->teacher) {
            $classroom->teacher->notify(new NewStudentPermissionNotification($permission, $student->name));
        }

        return back()->with('success', 'Pengajuan izin berhasil dikirim. Menunggu persetujuan Wali Kelas.');
    }

    /**
     * Approve/Reject Izin (Hanya untuk Wali Kelas)
     */
    public function update(Request $request, StudentPermission $permission)
    {
        $user = $request->user();
        $studentClassroom = $permission->student->classroom;
        
        if ($studentClassroom->teacher_id !== $user->id && $user->role !== 'yayasan') {
            abort(403, 'Anda bukan Wali Kelas dari siswa ini.');
        }

        $validated = $request->validate([
            'status' => 'required|in:approved,rejected',
        ]);

        $permission->update([
            'status' => $validated['status'],
            'approved_by' => $user->id,
            'approved_at' => now(),
        ]);

        if ($validated['status'] === 'approved') {
            StudentAttendance::updateOrCreate(
                [
                    'student_id' => $permission->student_id,
                    'date' => $permission->date, 
                ],
                [
                    'school_id' => $permission->school_id,
                    'classroom_id' => $studentClassroom->id,
                    'academic_year_id' => $permission->academic_year_id,
                    'status' => $permission->type, 
                    'check_in_time' => null, 
                ]
            );
        }

        return back()->with('success', 'Status izin berhasil diperbarui.');
    }
}