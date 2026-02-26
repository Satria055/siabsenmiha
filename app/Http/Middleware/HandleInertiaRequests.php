<?php

namespace App\Http\Middleware;

use Illuminate\Http\Request;
use Inertia\Middleware;
use App\Models\AcademicYear;
use App\Models\School;
use App\Models\Classroom; // [NEW] Import Classroom

class HandleInertiaRequests extends Middleware
{
    protected $rootView = 'app';

    public function share(Request $request): array
    {
        $user = $request->user();
        
        // 1. Current Context
        $currentSchool = null;
        if ($user && $user->school) {
            $currentSchool = [
                'id' => $user->school->id,
                'name' => $user->school->name,
                'logo' => $user->school->logo ? '/storage/' . $user->school->logo : null, 
            ];
        }

        // 2. Data User
        $accessibleSchools = [];
        $notificationsData = []; 
        $unreadCount = 0; 

        if ($user) {
            // A. Switcher Sekolah
            if ($user->role === 'yayasan') {
                $accessibleSchools = School::select('id', 'name', 'logo')
                    ->orderBy('id')->get()->toArray();
            } else {
                $schoolIds = $user->schools()->pluck('schools.id')->toArray();
                if ($user->school_id && !in_array($user->school_id, $schoolIds)) {
                    $schoolIds[] = $user->school_id;
                }
                $accessibleSchools = School::whereIn('id', $schoolIds)
                    ->select('id', 'name', 'logo')
                    ->orderBy('id')->get()->toArray();
            }

            // B. Notifikasi
            $allNotifs = $user->notifications()->latest()->take(10)->get();
            $unreadCount = $allNotifs->whereNull('read_at')->count();

            $notificationsData = $allNotifs->map(function ($n) {
                return [
                    'id' => $n->id,
                    'data' => $n->data,
                    'created_at_human' => $n->created_at->diffForHumans(),
                    'read_at' => $n->read_at, 
                ];
            });
        }

        // 3. Data Global Lainnya
        $activeYear = AcademicYear::where('is_active', true)->first();

        return [
            ...parent::share($request),
            'auth' => [
                'user' => $user,
                'school' => $currentSchool,
                'accessible_schools' => $accessibleSchools,
                
                // [NEW] Flag Khusus Wali Kelas
                // Mengecek apakah User ini terdaftar sebagai wali kelas di Tahun Ajaran Aktif
                'is_homeroom' => $user && $user->role === 'guru'
                    ? Classroom::where('teacher_id', $user->id)
                        ->whereHas('academicYear', fn($q) => $q->where('is_active', true))
                        ->exists()
                    : false,

                'notification_list' => $notificationsData, 
                'unread_count' => $unreadCount,
            ],
            'academic_year' => $activeYear ? [
                'id' => $activeYear->id,
                'name' => $activeYear->name,
                'semester' => ucfirst($activeYear->semester),
                'display' => $activeYear->name . ' (' . ucfirst($activeYear->semester) . ')'
            ] : null,
            'flash' => [
                'message' => fn () => $request->session()->get('message'),
                'error' => fn () => $request->session()->get('error'),
            ],
        ];
    }
}