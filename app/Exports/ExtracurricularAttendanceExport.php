<?php

namespace App\Exports;

use Illuminate\Contracts\View\View;
use Maatwebsite\Excel\Concerns\FromView;
use Maatwebsite\Excel\Concerns\ShouldAutoSize;
use Maatwebsite\Excel\Concerns\WithStyles;
use PhpOffice\PhpSpreadsheet\Worksheet\Worksheet;

class ExtracurricularAttendanceExport implements FromView, ShouldAutoSize, WithStyles
{
    protected $data;

    public function __construct($data)
    {
        $this->data = $data;
    }

    public function view(): View
    {
        return view('exports.extracurricular_attendance', $this->data);
    }

    public function styles(Worksheet $sheet)
    {
        // Styling Excel Manual
        // 1. Center Alignment untuk semua kolom tanggal dan angka
        $sheet->getStyle('A:Z')->getAlignment()->setVertical('center');
        
        // 2. Bold Header
        $sheet->getStyle('1:5')->getFont()->setBold(true);

        // 3. Border untuk seluruh tabel yang ada datanya
        $sheet->getStyle($sheet->calculateWorksheetDimension())
              ->getBorders()
              ->getAllBorders()
              ->setBorderStyle(\PhpOffice\PhpSpreadsheet\Style\Border::BORDER_THIN);

        return [];
    }
}