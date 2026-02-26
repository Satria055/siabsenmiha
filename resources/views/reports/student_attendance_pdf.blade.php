<!DOCTYPE html>
<html lang="id">
<head>
    <meta charset="UTF-8">
    <title>Laporan Absensi Siswa</title>
    <style>
        body {
            font-family: sans-serif;
            font-size: 10px; 
        }
        .header {
            text-align: center;
            margin-bottom: 15px;
        }
        .header h2, .header h3, .header p {
            margin: 2px 0;
        }
        table {
            width: 100%;
            border-collapse: collapse;
            margin-top: 5px;
        }
        th, td {
            border: 1px solid #000;
            padding: 3px 1px;
            text-align: center;
            vertical-align: middle;
        }
        th {
            background-color: #f0f0f0;
            font-weight: bold;
            font-size: 9px;
        }
        .text-left { text-align: left; padding-left: 4px; }
        .col-no { width: 20px; }
        .col-name { width: 120px; text-align: left; }
        .col-date { width: 16px; font-size: 8px; }
        .col-rekap { width: 25px; background-color: #f9f9f9; }

        .status-H { color: green; font-weight: bold; }
        .status-T { color: #d97706; font-weight: bold; }
        .status-S { color: blue; }
        .status-I { color: purple; }
        .status-A { color: red; font-weight: bold; background-color: #fee2e2; }
        .status-L { background-color: #e5e7eb; color: #9ca3af; }

        /* Style Tanda Tangan */
        .signature-section {
            margin-top: 30px;
            width: 100%;
            page-break-inside: avoid; /* Mencegah terpotong halaman */
        }
        .signature-box {
            float: right;
            width: 200px;
            text-align: center;
        }
        .signature-space {
            height: 60px;
        }
    </style>
</head>
<body>

    <div class="header">
        <h2 style="text-transform: uppercase">{{ $school->name }}</h2>
        <h3>LAPORAN ABSENSI SISWA</h3>
        <p>Kelas: {{ $classroom->name }} | Periode: {{ \Carbon\Carbon::createFromDate($year, $month, 1)->isoFormat('MMMM Y') }}</p>
    </div>

    <table>
        <thead>
            <tr>
                <th rowspan="2" class="col-no">No</th>
                <th rowspan="2" class="col-name">Nama Siswa</th>
                <th colspan="{{ $daysInMonth }}">Tanggal</th>
                <th colspan="5">Rekap</th>
            </tr>
            <tr>
                @for($d = 1; $d <= $daysInMonth; $d++)
                    <th class="col-date">{{ $d }}</th>
                @endfor
                <th class="col-rekap">H</th>
                <th class="col-rekap">S</th>
                <th class="col-rekap">I</th>
                <th class="col-rekap">A</th>
                <th class="col-rekap">T</th>
            </tr>
        </thead>
        <tbody>
            @foreach($data as $index => $student)
                <tr>
                    <td>{{ $index + 1 }}</td>
                    <td class="text-left" style="white-space: nowrap; overflow: hidden; text-overflow: ellipsis; max-width: 120px;">
                        {{ strtoupper($student['name']) }}
                    </td>
                    
                    @foreach($student['daily_log'] as $log)
                        <td class="status-{{ $log['code'] }}">
                            {{ $log['code'] == '-' ? '' : $log['code'] }}
                        </td>
                    @endforeach

                    <td class="col-rekap">{{ $student['stats']['hadir'] }}</td>
                    <td class="col-rekap">{{ $student['stats']['sakit'] }}</td>
                    <td class="col-rekap">{{ $student['stats']['izin'] }}</td>
                    <td class="col-rekap" style="{{ $student['stats']['alpha'] > 0 ? 'color:red; font-weight:bold;' : '' }}">
                        {{ $student['stats']['alpha'] }}
                    </td>
                    <td class="col-rekap">{{ $student['stats']['terlambat_kali'] }}</td>
                </tr>
            @endforeach
        </tbody>
    </table>

    {{-- BAGIAN TANDA TANGAN --}}
    <div class="signature-section">
        <div class="signature-box">
            <p>{{ $date_print }}</p>
            <p>Wali Kelas,</p>
            <div class="signature-space"></div>
            <p style="font-weight: bold; text-decoration: underline;">
                {{ $teacher ? $teacher->name : '.........................' }}
            </p>
            <p>NIPY. {{ $teacher ? ($teacher->nipy ?? '-') : '................' }}</p>
        </div>
    </div>

</body>
</html>