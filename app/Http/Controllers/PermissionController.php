<?php

namespace App\Http\Controllers;

use App\Models\Permission;
use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Inertia\Inertia;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Facades\Notification;
use Illuminate\Support\Facades\Log; // [PENTING] Import Log Facade
use Illuminate\Support\Facades\DB;
use App\Notifications\NewEmployeePermissionNotification;

class PermissionController extends Controller
{
    /**
     * Menampilkan Daftar Izin
     */
    public function index(Request $request)
    {
        $user = Auth::user();
        $query = Permission::with(['user', 'school'])->latest();

        if ($user->role === 'guru') {
            $query->where('user_id', $user->id);
        } elseif ($user->role === 'admin_sekolah') {
            $query->where('school_id', $user->school_id);
        } elseif ($user->role === 'yayasan' && $request->school_id) {
            $query->where('school_id', $request->school_id);
        }

        if ($request->date) $query->where('date', $request->date);
        if ($request->status) $query->where('status', $request->status);
        if ($request->search) {
            $query->whereHas('user', function($q) use ($request) {
                $q->where('name', 'like', '%'.$request->search.'%')
                  ->orWhere('nipy', 'like', '%'.$request->search.'%');
            });
        }

        $teachers = [];
        if ($user->role !== 'guru') {
            $teacherQuery = User::where('role', 'guru');
            if ($user->role === 'admin_sekolah') $teacherQuery->where('school_id', $user->school_id);
            $teachers = $teacherQuery->select('id', 'name', 'nipy')->orderBy('name')->get();
        }

        return Inertia::render('Permissions/Index', [
            'permissions' => $query->paginate(10)->withQueryString(), 
            'teachers' => $teachers, 
            'filters' => $request->only(['school_id', 'date', 'status', 'search']),
            'is_admin' => in_array($user->role, ['admin_sekolah', 'yayasan'])
        ]);
    }

    /**
     * Menyimpan Pengajuan Izin Baru (Guru / Admin)
     */
    public function store(Request $request)
    {
        $user = Auth::user();
        $isAdmin = in_array($user->role, ['admin_sekolah', 'yayasan']);

        $request->validate([
            'user_id' => $isAdmin ? 'required|exists:users,id' : 'nullable', 
            'date' => 'required|date',
            'type' => 'required|in:sakit,izin,cuti',
            'reason' => 'required|string|max:500',
            'status' => $isAdmin ? 'required|in:pending,approved,rejected' : 'nullable', 
            'proof_file' => 'nullable|image|mimes:jpg,jpeg,png,pdf|max:2048',
        ]);

        $targetUserId = $isAdmin ? $request->user_id : $user->id;
        $targetUser = User::find($targetUserId);

        $filePath = null;
        if ($request->hasFile('proof_file')) {
            $filePath = $request->file('proof_file')->store('permissions', 'public');
        }

        $permission = Permission::create([
            'user_id' => $targetUserId,
            'school_id' => $targetUser->school_id, 
            'date' => $request->date,
            'type' => $request->type,
            'reason' => $request->reason,
            'proof_file' => $filePath,
            'status' => $isAdmin ? $request->status : 'pending', 
            'admin_note' => $isAdmin ? $request->admin_note : null,
        ]);

        // [LOGIC NOTIFIKASI DENGAN DEBUGGING LENGKAP]
        if (!$isAdmin) {
            // Log awal proses
            Log::info("--- MULAI PROSES NOTIFIKASI IZIN PEGAWAI ---");
            Log::info("Pengirim: " . $user->name . " (ID: " . $user->id . ")");
            Log::info("Sekolah Target ID: " . $targetUser->school_id);

            // Cari Penerima (Admin Yayasan ATAU Admin Sekolah terkait)
            $recipients = User::where('role', 'yayasan')
                ->orWhere(function($q) use ($targetUser) {
                    $q->where('role', 'admin_sekolah')
                      ->where('school_id', $targetUser->school_id);
                })
                ->get();

            Log::info("Jumlah Penerima Ditemukan: " . $recipients->count());

            if ($recipients->isNotEmpty()) {
                foreach ($recipients as $recipient) {
                    Log::info(" - Target Penerima: " . $recipient->name . " (Role: " . $recipient->role . ")");
                }

                try {
                    Notification::send($recipients, new NewEmployeePermissionNotification($permission, $user->name));
                    Log::info("STATUS: Notifikasi BERHASIL dikirim ke antrean/database.");
                } catch (\Exception $e) {
                    Log::error("ERROR KIRIM NOTIFIKASI: " . $e->getMessage());
                }
            } else {
                Log::warning("PERINGATAN: Tidak ada user Admin Yayasan atau Admin Sekolah (ID: ".$targetUser->school_id.") yang ditemukan di database.");
            }
            Log::info("--- SELESAI PROSES NOTIFIKASI ---");
        }

        return redirect()->back()->with('message', 'Data izin berhasil disimpan.');
    }

    public function update(Request $request, Permission $permission)
    {
        $user = Auth::user();
        $isAdmin = in_array($user->role, ['admin_sekolah', 'yayasan']);

        if (!$isAdmin && $permission->status !== 'pending') abort(403, 'Tidak dapat mengedit data yang sudah diproses.');

        $request->validate([
            'date' => 'required|date',
            'type' => 'required|in:sakit,izin,cuti',
            'reason' => 'required|string|max:500',
            'status' => $isAdmin ? 'required|in:pending,approved,rejected' : 'nullable',
            'proof_file' => 'nullable|image|mimes:jpg,jpeg,png,pdf|max:2048',
        ]);

        $dataToUpdate = [
            'date' => $request->date,
            'type' => $request->type,
            'reason' => $request->reason,
        ];

        if ($isAdmin) {
            $dataToUpdate['status'] = $request->status;
            $dataToUpdate['admin_note'] = $request->admin_note;
            if ($request->user_id) $dataToUpdate['user_id'] = $request->user_id;
        }

        if ($request->hasFile('proof_file')) {
            if ($permission->proof_file && Storage::disk('public')->exists($permission->proof_file)) {
                Storage::disk('public')->delete($permission->proof_file);
            }
            $dataToUpdate['proof_file'] = $request->file('proof_file')->store('permissions', 'public');
        }

        $permission->update($dataToUpdate);

        return redirect()->back()->with('message', 'Data izin berhasil diperbarui.');
    }

    public function updateStatus(Request $request, Permission $permission)
    {
        if (!in_array(Auth::user()->role, ['yayasan', 'admin_sekolah'])) abort(403);

        $permission->update([
            'status' => $request->status,
            'admin_note' => $request->admin_note
        ]);

        return redirect()->back()->with('message', 'Status pengajuan berhasil diperbarui.');
    }
    
    public function destroy(Permission $permission)
    {
        $user = Auth::user();
        if ($user->role === 'guru' && $permission->status !== 'pending') {
             return redirect()->back()->with('error', 'Data yang sudah diproses tidak bisa dihapus.');
        }
        
        // 1. Hapus File Bukti (Jika ada)
        if ($permission->proof_file && Storage::disk('public')->exists($permission->proof_file)) {
            Storage::disk('public')->delete($permission->proof_file);
        }
        // Cari semua notifikasi yang data JSON-nya mengandung permission_id ini
        DB::table('notifications')
            ->where('type', 'App\Notifications\NewEmployeePermissionNotification')
            ->whereJsonContains('data->permission_id', $permission->id)
            ->delete();

        // 2. Hapus Data Izin
        $permission->delete();

        return redirect()->back()->with('message', 'Data izin dan notifikasinya berhasil dihapus.');
    }
}