<?php

namespace App\Http\Controllers;

use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Illuminate\Support\Facades\Storage;

class AdminController extends Controller
{
    /**
     * Menampilkan Daftar Admin Yayasan
     */
    public function index(Request $request)
    {
        $query = User::where('role', 'yayasan');

        if ($request->search) {
            $query->where(function($q) use ($request) {
                $q->where('name', 'like', '%'.$request->search.'%')
                  ->orWhere('username', 'like', '%'.$request->search.'%')
                  ->orWhere('email', 'like', '%'.$request->search.'%');
            });
        }

        $admins = $query->latest()->paginate(10);

        return Inertia::render('Admins/Index', [
            'admins' => $admins,
            'filters' => $request->only(['search']),
        ]);
    }

    /**
     * Simpan Admin Baru
     */
    public function store(Request $request)
    {
        $validated = $request->validate([
            'name' => 'required|string|max:255',
            'username' => 'required|string|max:255|unique:users',
            'email' => 'required|email|max:255|unique:users',
            'password' => 'required|string|min:8',
            'photo' => 'nullable|image|mimes:jpg,jpeg,png|max:2048',
        ]);

        $photoPath = null;
        if ($request->hasFile('photo')) {
            $photoPath = $request->file('photo')->store('photos/admins', 'public');
        }

        User::create([
            'name' => $validated['name'],
            'username' => $validated['username'],
            'email' => $validated['email'],
            'password' => Hash::make($validated['password']),
            'school_id' => 1, // OTOMATIS KE KANTOR PUSAT YAYASAN (ID 1)
            'role' => 'yayasan', // OTOMATIS ROLE YAYASAN
            'nipy' => '-', // Tidak butuh NIPY
            'work_shift_id' => null, // Tidak butuh Shift
            'photo' => $photoPath,
        ]);

        return redirect()->back()->with('message', 'Admin Yayasan berhasil ditambahkan.');
    }

    /**
     * Update Data Admin
     */
    public function update(Request $request, User $admin)
    {
        $validated = $request->validate([
            'name' => 'required|string|max:255',
            'username' => ['required', 'string', Rule::unique('users')->ignore($admin->id)],
            'email' => ['required', 'email', Rule::unique('users')->ignore($admin->id)],
            'password' => 'nullable|string|min:8',
            'photo' => 'nullable|image|mimes:jpg,jpeg,png|max:2048',
        ]);

        $dataToUpdate = [
            'name' => $validated['name'],
            'username' => $validated['username'],
            'email' => $validated['email'],
        ];

        if ($request->filled('password')) {
            $dataToUpdate['password'] = Hash::make($validated['password']);
        }

        if ($request->hasFile('photo')) {
            if ($admin->photo && Storage::disk('public')->exists($admin->photo)) {
                Storage::disk('public')->delete($admin->photo);
            }
            $dataToUpdate['photo'] = $request->file('photo')->store('photos/admins', 'public');
        }

        $admin->update($dataToUpdate);

        return redirect()->back()->with('message', 'Data Admin berhasil diperbarui.');
    }

    /**
     * Hapus Admin
     */
    public function destroy(User $admin)
    {
        $currentUserId = auth()->id();

        // 1. CEGAH MENGHAPUS DIRI SENDIRI
        if ($admin->id === $currentUserId) {
            return redirect()->back()->with('error', 'Anda sedang login menggunakan akun ini. Tidak dapat dihapus.');
        }
        // ID 1 adalah "Kantor Pusat Yayasan" di tabel schools, 
        // tapi kita asumsikan user admin pertama yang kita buat (ID 1 atau username tertentu) adalah Super Admin.
        // Mari kita kunci berdasarkan Username 'admin_yayasan' atau ID pengguna tertentu (misal ID 1).
        if ($admin->id === 1 || $admin->username === 'admin_yayasan') {
            return redirect()->back()->with('error', 'Akun Super Admin (Prioritas) tidak boleh dihapus demi keamanan sistem.');
        }

        if ($admin->photo && Storage::disk('public')->exists($admin->photo)) {
            Storage::disk('public')->delete($admin->photo);
        }
        
        $admin->delete();
        return redirect()->back()->with('message', 'Admin berhasil dihapus.');
    }
}