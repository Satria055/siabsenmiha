<!DOCTYPE html>
<html lang="id">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Rekap Absensi {{ $extracurricular->name }}</title>
    <style>
        /* SETUP HALAMAN PDF */
        @page {
            margin: 10mm 15mm;
            size: landscape; /* Paksa Landscape */
        }

        body {
            font-family: Arial, sans-serif;
            font-size: 10pt; /* Ukuran font standar */
        }

        /* HEADER LAPORAN */
        .header-title {
            text-align: center;
            font-weight: bold;
            font-size: 14pt;
            margin-bottom: 5px;
            text-transform: uppercase;
        }

        .header-subtitle {
            text-align: center;
            font-size: 11pt;
            margin-bottom: 20px;
        }

        /* TABEL UTAMA */
        table {
            width: 100%;
            border-collapse: collapse;
            margin-bottom: 20px;
        }

        th, td {
            border: 1px solid #000;
            padding: 4px;
            vertical-align: middle;
        }

        /* HEADER TABEL */
        thead th {
            background-color: #E2E8F0; /* Abu-abu terang */
            font-weight: bold;
            text-align: center;
            height: 30px;
        }

        /* KOLOM TANGGAL (Dibuat Sempit) */
        .col-date {
            width: 25px;
            font-size: 9pt;
            text-align: center;
        }

        /* KOLOM SUMMARY */
        .col-summary {
            width: 30px;
            background-color: #F1F5F9;
            font-weight: bold;
            text-align: center;
        }

        /* BARIS ZEBRA (Agar mudah dibaca) */
        tbody tr:nth-child(even) {
            background-color: #f9fafb;
        }

        /* WARNA STATUS */
        .status-A { background-color: #FECACA; color: #991B1B; font-weight: bold; } /* Merah */
        .status-S { background-color: #DBEAFE; color: #1E40AF; } /* Biru */
        .status-I { background-color: #FEF3C7; color: #92400E; } /* Kuning */
        .status-H { color: #000; } /* Putih/Biasa */

        /* FOOTER TTD */
        .footer-ttd {
            margin-top: 30px;
            width: 100%;
        }
        .ttd-box {
            float: right;
            width: 200px;
            text-align: center;
        }
    </style>
</head>
<body>

    <div class="header-title">
        REKAP ABSENSI EKSTRAKURIKULER: {{ $extracurricular->name }}
    </div>
    <div class="header-subtitle">
        Periode: {{ $startDate }} s/d {{ $endDate }}
    </div>

    <table>
        <thead>
            <tr>
                <th rowspan="2" style="width: 30px;">NO</th>
                <th rowspan="2" style="text-align: left; padding-left: 8px;">NAMA SISWA</th>
                <th rowspan="2" style="width: 80px;">KELAS</th>
                
                {{-- HEADER TANGGAL (Hanya Tgl Saja) --}}
                <th colspan="{{ count($dates) }}">TANGGAL KEGIATAN</th>

                {{-- HEADER SUMMARY --}}
                <th colspan="4">TOTAL</th>
            </tr>
            <tr>
                {{-- Sub-Header: Angka Tanggal (1, 2, 3...) --}}
                @foreach($dates as $date)
                    <th class="col-date">
                        {{ \Carbon\Carbon::parse($date)->format('d') }}
                    </th>
                @endforeach

                <th class="col-summary">H</th>
                <th class="col-summary">S</th>
                <th class="col-summary">I</th>
                <th class="col-summary">A</th>
            </tr>
        </thead>
        <tbody>
            @forelse($students as $index => $student)
                <tr>
                    <td style="text-align: center;">{{ $index + 1 }}</td>
                    <td style="padding-left: 8px;">{{ $student->name }}</td>
                    <td style="text-align: center;">{{ $student->classroom->name ?? '-' }}</td>

                    {{-- Loop Status Per Tanggal --}}
                    @foreach($dates as $date)
                        @php
                            $status = $attendanceMap[$student->id][$date] ?? '';
                            $class = $status ? 'status-' . $status : '';
                        @endphp
                        <td class="col-date {{ $class }}">
                            {{ $status }}
                        </td>
                    @endforeach

                    {{-- Summary Count --}}
                    <td class="col-summary">{{ $summary[$student->id]['H'] ?? 0 }}</td>
                    <td class="col-summary">{{ $summary[$student->id]['S'] ?? 0 }}</td>
                    <td class="col-summary">{{ $summary[$student->id]['I'] ?? 0 }}</td>
                    <td class="col-summary" style="color: red;">{{ $summary[$student->id]['A'] ?? 0 }}</td>
                </tr>
            @empty
                <tr>
                    <td colspan="{{ count($dates) + 7 }}" style="text-align: center; padding: 20px;">
                        Data siswa / absensi tidak ditemukan pada periode ini.
                    </td>
                </tr>
            @endforelse
        </tbody>
    </table>

    <div class="footer-ttd">
        <div class="ttd-box">
            <p>Mengetahui,<br>Pembina Ekstrakurikuler</p>
            <br><br><br>
            <p>_______________________</p>
        </div>
    </div>

</body>
</html>