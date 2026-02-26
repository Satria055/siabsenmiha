<?php

namespace App\Http\Controllers;

use App\Models\Attendance;
use App\Models\WorkShift;
use App\Models\User;
use App\Models\AcademicYear;
use App\Services\Attendance\GeofencingService;
use Carbon\Carbon;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Inertia\Inertia;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;

class AttendanceController extends Controller
{
    protected $geoService;

    // Inject Service
    public function __construct(GeofencingService $geoService)
    {
        $this->geoService = $geoService;
    }

    public function create()
    {
        $user = Auth::user();
        
        if (!$user->school_id) {
            return redirect()->route('dashboard')->with('error', 'Akun tidak terhubung dengan sekolah.');
        }

        $myShift = WorkShift::find($user->work_shift_id);
        if (!$myShift) {
             return redirect()->route('dashboard')->with('error', 'Jadwal Shift Anda belum diatur.');
        }

        return Inertia::render('Attendance/Create', [
            'school' => $user->school,
            'todayAttendance' => Attendance::where('user_id', $user->id)
                ->where('date', Carbon::today())
                ->first(),
            'myShift' => $myShift,
            'serverTime' => Carbon::now()->format('H:i:s')
        ]);
    }

    public function store(Request $request)
    {
        $request->validate([
            'latitude' => 'required|numeric',
            'longitude' => 'required|numeric',
            'photo' => 'required|string', 
        ]);

        $activeYear = AcademicYear::where('is_active', true)->first();
        if (!$activeYear) return back()->with('error', 'Tahun Ajaran belum aktif.');

        $user = $request->user();

        // 1. DETEKSI LOKASI (Menggunakan Service)
        $detectedSchool = $this->geoService->findValidSchoolLocation(
            $user, 
            $request->latitude, 
            $request->longitude
        );

        if (!$detectedSchool) {
            return back()->with('error', "Gagal! Anda berada di luar jangkauan semua sekolah terdaftar.");
        }

        // 2. PROSES LOGIKA ABSEN
        return $this->processAttendanceLog($user, $detectedSchool, $activeYear, $request);
    }

    /**
     * Private Method: Menangani logika jam masuk/pulang
     */
    private function processAttendanceLog($user, $school, $year, $request)
    {
        $now = Carbon::now();
        $today = $now->toDateString();
        $currentTime = $now->format('H:i:s');
        
        $shift = WorkShift::find($user->work_shift_id);
        if (!$shift) return back()->with('error', 'Shift tidak ditemukan.');

        $attendance = Attendance::where('user_id', $user->id)->where('date', $today)->first();

        // --- SKENARIO MASUK ---
        if (!$attendance) {
            if ($currentTime < $shift->allowed_min) {
                return back()->with('error', "Absen belum dibuka. Dimulai pukul {$shift->allowed_min}");
            }

            $lateMinutes = 0;
            $shiftStart = Carbon::parse($today . ' ' . $shift->start_time);
            
            if ($now->greaterThan($shiftStart)) {
                $lateMinutes = $shiftStart->diffInMinutes($now);
            }

            $photoPath = $this->uploadBase64($request->photo, 'in', $user->id);

            Attendance::create([
                'academic_year_id' => $year->id,
                'user_id' => $user->id,
                'school_id' => $school->id, // Sekolah hasil deteksi
                'work_shift_id' => $shift->id,
                'date' => $today,
                'check_in_time' => $currentTime,
                'status_in' => $lateMinutes > 0 ? 'terlambat' : 'tepat_waktu',
                'late_minutes' => $lateMinutes,
                'photo_in' => $photoPath,
                'lat_in' => $request->latitude,
                'long_in' => $request->longitude,
            ]);

            $msg = $lateMinutes > 0 ? " (Terlambat {$lateMinutes} menit)" : " (Tepat Waktu)";
            return back()->with('message', "Absen Masuk di {$school->name} Berhasil!{$msg}");
        }

        // --- SKENARIO PULANG ---
        elseif (is_null($attendance->check_out_time)) {
            $shiftEnd = Carbon::parse($today . ' ' . $shift->end_time);
            if ($now->lessThan($shiftEnd)) {
                return back()->with('error', "Belum waktunya pulang! ({$shift->end_time}).");
            }

            $photoPath = $this->uploadBase64($request->photo, 'out', $user->id);

            $attendance->update([
                'check_out_time' => $currentTime,
                'photo_out' => $photoPath,
                'lat_out' => $request->latitude,
                'long_out' => $request->longitude,
            ]);

            return back()->with('message', 'Absen Pulang Berhasil. Hati-hati di jalan!');
        }

        return back()->with('error', 'Anda sudah menyelesaikan absensi hari ini.');
    }

    public function indexManual(Request $request)
    {
        // Menggunakan SCOPE AccessibleBy agar logic konsisten
        $employees = User::whereIn('role', ['guru', 'staff'])
            ->accessibleBy(Auth::user()) // <--- Clean Code
            ->orderBy('name')
            ->get(['id', 'name', 'nipy', 'role']);

        return Inertia::render('Attendance/Manual', [
            'employees' => $employees,
            'flash' => session('message')
        ]);
    }

    public function storeManual(Request $request)
    {
        $request->validate([
            'user_id' => 'required|exists:users,id',
            'date' => 'required|date',
            'check_in_time' => 'required',
            'check_out_time' => 'nullable',
            'note' => 'nullable|string',
        ]);

        $activeYear = AcademicYear::where('is_active', true)->first();
        if (!$activeYear) return back()->with('error', 'Tahun Ajaran belum aktif.');

        $targetUser = User::findOrFail($request->user_id);
        $currentUser = Auth::user();

        // Cek Akses menggunakan Helper Model
        if (!$targetUser->canAccessSchool($currentUser->school_id) && $currentUser->role !== 'yayasan') {
             return back()->with('error', 'Gagal: Pegawai ini tidak terdaftar di sekolah Anda.');
        }

        $shift = WorkShift::find($targetUser->work_shift_id);
        if (!$shift) return back()->with('error', 'Pegawai ini belum memiliki Shift Kerja.');

        // Logic Hitung Terlambat
        $lateMinutes = 0;
        $inputCheckIn = Carbon::parse($request->date . ' ' . $request->check_in_time);
        $shiftStart = Carbon::parse($request->date . ' ' . $shift->start_time);

        if ($inputCheckIn->greaterThan($shiftStart)) {
            $lateMinutes = $shiftStart->diffInMinutes($inputCheckIn);
        }

        // Tentukan School ID
        $attendanceSchoolId = ($currentUser->role === 'admin_sekolah') 
            ? $currentUser->school_id 
            : $targetUser->school_id;

        Attendance::updateOrCreate(
            ['user_id' => $request->user_id, 'date' => $request->date],
            [
                'academic_year_id' => $activeYear->id,
                'school_id' => $attendanceSchoolId,
                'work_shift_id' => $shift->id,
                'check_in_time' => $request->check_in_time,
                'status_in' => $lateMinutes > 0 ? 'terlambat' : 'tepat_waktu',
                'late_minutes' => $lateMinutes,
                'check_out_time' => $request->check_out_time,
                'note' => ($request->note ?? '') . ' (Input Manual Admin)',
                // Kosongkan data GPS/Foto
                'lat_in' => null, 'long_in' => null, 'photo_in' => null,
                'lat_out' => null, 'long_out' => null, 'photo_out' => null,
            ]
        );

        return back()->with('message', 'Absensi manual berhasil disimpan.');
    }

    private function uploadBase64($base64, $type, $userId)
    {
        $image = str_replace('data:image/jpeg;base64,', '', $base64);
        $image = str_replace(' ', '+', $image);
        $path = 'attendance/' . date('Y-m-d') . '/' . $userId . "_{$type}_" . Str::random(6) . '.jpg';
        Storage::disk('public')->put($path, base64_decode($image));
        return $path;
    }
}