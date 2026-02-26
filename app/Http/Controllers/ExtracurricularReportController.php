<?php

namespace App\Http\Controllers;

use App\Models\Extracurricular;
use App\Models\ExtracurricularJournal;
use App\Exports\ExtracurricularAttendanceExport;
use Illuminate\Http\Request;
use Maatwebsite\Excel\Facades\Excel;
use Carbon\Carbon;
use Barryvdh\DomPDF\Facade\Pdf;
use Illuminate\Support\Facades\Auth;

class ExtracurricularReportController extends Controller
{
    public function export(Request $request, Extracurricular $extracurricular)
    {
        $user = Auth::user();

        // [SECURITY FIX] Validasi Akses Sekolah
        if ($user->role !== 'yayasan' && $user->school_id !== $extracurricular->school_id) {
            abort(403, 'Akses Ditolak: Data ekskul ini milik unit sekolah lain.');
        }

        // 1. Validasi & Filter Tanggal
        $startDate = $request->start_date ?? Carbon::now()->startOfMonth()->format('Y-m-d');
        $endDate = $request->end_date ?? Carbon::now()->endOfMonth()->format('Y-m-d');

        // 2. Ambil Jurnal
        $journals = ExtracurricularJournal::with(['details'])
            ->where('extracurricular_id', $extracurricular->id)
            ->whereBetween('date', [$startDate, $endDate])
            ->orderBy('date')
            ->get();

        // 3. Header Tanggal
        $dates = $journals->pluck('date')->unique()->sort()->values();

        // 4. Anggota
        $students = $extracurricular->members()
            ->with('classroom')
            ->orderBy('name')
            ->get();

        // 5. Matrix Data
        $attendanceMap = [];
        $summary = [];

        foreach ($students as $student) {
            $summary[$student->id] = ['H' => 0, 'S' => 0, 'I' => 0, 'A' => 0];
        }

        foreach ($journals as $journal) {
            foreach ($journal->details as $detail) {
                $attendanceMap[$detail->student_id][$journal->date] = $detail->status;
                if (isset($summary[$detail->student_id][$detail->status])) {
                    $summary[$detail->student_id][$detail->status]++;
                }
            }
        }

        $data = [
            'extracurricular' => $extracurricular,
            'students' => $students,
            'dates' => $dates,
            'attendanceMap' => $attendanceMap,
            'summary' => $summary,
            'startDate' => Carbon::parse($startDate)->translatedFormat('d F Y'),
            'endDate' => Carbon::parse($endDate)->translatedFormat('d F Y'),
        ];

        // 6. Output
        if ($request->format === 'pdf') {
            $pdf = Pdf::loadView('exports.extracurricular_attendance', $data);
            $pdf->setPaper('legal', 'landscape'); 
            return $pdf->stream('Laporan_Absensi_' . $extracurricular->name . '.pdf');
        } else {
            return Excel::download(new ExtracurricularAttendanceExport($data), 'Laporan_Absensi_' . $extracurricular->name . '.xlsx');
        }
    }
}