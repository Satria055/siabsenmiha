<?php

namespace App\Exports;

use Illuminate\Contracts\View\View;
use Maatwebsite\Excel\Concerns\FromView;
use Maatwebsite\Excel\Concerns\WithStyles;
use Maatwebsite\Excel\Concerns\WithColumnWidths;
use Maatwebsite\Excel\Concerns\WithEvents;
use Maatwebsite\Excel\Events\AfterSheet;
use PhpOffice\PhpSpreadsheet\Worksheet\Worksheet;
use PhpOffice\PhpSpreadsheet\Style\Alignment;
use PhpOffice\PhpSpreadsheet\Style\Border;
use Carbon\Carbon;

class StudentAttendanceExport implements FromView, WithStyles, WithColumnWidths, WithEvents
{
    protected $data;
    protected $month;
    protected $year;
    protected $school;
    protected $classroom;
    protected $teacher; // [NEW]
    protected $daysInMonth;

    public function __construct($data, $month, $year, $school, $classroom, $teacher, $daysInMonth)
    {
        $this->data = $data;
        $this->month = $month;
        $this->year = $year;
        $this->school = $school;
        $this->classroom = $classroom;
        $this->teacher = $teacher; // [NEW]
        $this->daysInMonth = $daysInMonth;
    }

    public function view(): View
    {
        return view('reports.student_attendance_excel', [
            'students' => $this->data,
            'month' => $this->month,
            'year' => $this->year,
            'school' => $this->school,
            'classroom' => $this->classroom,
            'teacher' => $this->teacher, // [NEW]
            'daysInMonth' => $this->daysInMonth,
            'date_print' => Carbon::now()->isoFormat('D MMMM Y') // [NEW] Tanggal cetak
        ]);
    }

    public function columnWidths(): array
    {
        $columns = [
            'A' => 5,
            'B' => 35,
        ];

        $startChar = 'C';
        for ($i = 1; $i <= $this->daysInMonth; $i++) {
            $columns[$startChar] = 4; 
            $startChar++;
        }

        for ($j = 0; $j < 5; $j++) {
            $columns[$startChar] = 5;
            $startChar++;
        }

        return $columns;
    }

    public function styles(Worksheet $sheet)
    {
        return [
            1 => ['font' => ['bold' => true, 'size' => 14]],
            6 => [
                'font' => ['bold' => true],
                'alignment' => ['horizontal' => Alignment::HORIZONTAL_CENTER, 'vertical' => Alignment::VERTICAL_CENTER],
                'fill' => ['fillType' => \PhpOffice\PhpSpreadsheet\Style\Fill::FILL_SOLID, 'startColor' => ['rgb' => 'E0E0E0']],
                'borders' => ['allBorders' => ['borderStyle' => Border::BORDER_THIN]],
            ],
        ];
    }

    public function registerEvents(): array
    {
        return [
            AfterSheet::class => function(AfterSheet $event) {
                // Border Tabel Data
                $lastColumn = \PhpOffice\PhpSpreadsheet\Cell\Coordinate::stringFromColumnIndex(2 + $this->daysInMonth + 5);
                $lastRow = 6 + count($this->data);
                
                $event->sheet->getStyle("A6:{$lastColumn}{$lastRow}")->applyFromArray([
                    'borders' => [
                        'allBorders' => [
                            'borderStyle' => Border::BORDER_THIN,
                            'color' => ['argb' => '000000'],
                        ],
                    ],
                ]);
            },
        ];
    }
}