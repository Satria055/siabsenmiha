<?php

namespace App\Exports;

use Illuminate\Contracts\View\View;
use Maatwebsite\Excel\Concerns\FromView;
use Maatwebsite\Excel\Concerns\ShouldAutoSize;
use Maatwebsite\Excel\Concerns\WithStyles;
use PhpOffice\PhpSpreadsheet\Worksheet\Worksheet;

class AttendanceExport implements FromView, ShouldAutoSize, WithStyles
{
    protected $data;
    protected $month;
    protected $year;
    protected $school;
    protected $daysInMonth;

    public function __construct($data, $month, $year, $school, $daysInMonth)
    {
        $this->data = $data;
        $this->month = $month;
        $this->year = $year;
        $this->school = $school;
        $this->daysInMonth = $daysInMonth;
    }

    public function view(): View
    {
        // Kita gunakan view yang sama untuk PDF dan Excel agar hemat kode
        return view('reports.attendance_pdf', [
            'data' => $this->data,
            'month' => $this->month,
            'year' => $this->year,
            'school' => $this->school,
            'daysInMonth' => $this->daysInMonth
        ]);
    }

    // Styling Excel (Optional: Bold Header)
    public function styles(Worksheet $sheet)
    {
        return [
            1 => ['font' => ['bold' => true, 'size' => 14]], // Judul
            4 => ['font' => ['bold' => true]], // Header Tabel
        ];
    }
}