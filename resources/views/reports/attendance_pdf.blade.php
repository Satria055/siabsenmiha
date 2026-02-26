<!DOCTYPE html>
<html>
<head>
    <title>Laporan Absensi</title>
    <style>
        /* 1. SETUP MARGIN KERTAS AGAR LEBIH LUAS */
        @page {
            margin: 10px 20px; /* Atas-Bawah 10px, Kiri-Kanan 20px */
        }
        
        body { 
            font-family: sans-serif; 
            font-size: 9px; /* Perkecil font agar muat */
            margin: 0;
            padding: 0;
        }

        .header { 
            text-align: center; 
            margin-bottom: 15px; 
            margin-top: 10px;
        }
        .header h2, .header h3, .header p { margin: 2px 0; }

        table { 
            width: 100%; 
            border-collapse: collapse; 
            margin-top: 5px; 
            table-layout: fixed; /* Kunci lebar tabel agar tidak melebar keluar */
        }

        th, td { 
            border: 0.5px solid #000; 
            padding: 3px 1px; /* Padding minimalis */
            text-align: center; 
            overflow: hidden; /* Potong teks jika kepanjangan */
            white-space: nowrap; /* Jangan wrap ke bawah */
        }

        th { 
            background-color: #e0e0e0; 
            font-weight: bold; 
            font-size: 8px; /* Header lebih kecil */
        }

        .text-left { 
            text-align: left; 
            padding-left: 4px; 
            white-space: normal; /* Nama boleh wrap (2 baris) */
            line-height: 1.1;
        }

        /* WARNA STATUS */
        .bg-red { background-color: #ffcccc !important; color: #990000; }
        .bg-green { background-color: #ccffcc !important; color: #006600; }
        .bg-yellow { background-color: #fff3cd !important; color: #856404; }
        .bg-blue { background-color: #cce5ff !important; color: #004085; }
        .bg-gray { background-color: #eeeeee !important; color: #555555; }

        /* KOLOM KHUSUS */
        .col-no { width: 3%; }
        .col-name { width: 15%; } /* Nama Pegawai 15% dari lebar kertas */
        .col-date { width: 2%; font-size: 8px; } /* Tanggal kecil */
        .col-total { width: 2.2%; font-weight: bold; background-color: #f9f9f9; } /* Kolom Total */

        .legend { margin-top: 10px; font-size: 8px; }
        .ttd { width: 100%; margin-top: 20px; font-size: 10px; }
        .ttd td { border: none; padding: 0; }
    </style>
</head>
<body>

    <div class="header">
        <h2 style="font-size: 14px;">LAPORAN REKAPITULASI ABSENSI</h2>
        <h3 style="font-size: 12px;">{{ $school ? $school->name : 'SEMUA UNIT' }}</h3>
        <p style="font-size: 10px;">Periode: {{ \Carbon\Carbon::create()->month($month)->locale('id')->monthName }} {{ $year }}</p>
    </div>

    <table>
        <thead>
            <tr>
                <th rowspan="2" class="col-no">No</th>
                <th rowspan="2" class="col-name">Nama Pegawai</th>
                <th colspan="{{ $daysInMonth }}">Tanggal</th>
                <th colspan="6">Total</th>
            </tr>
            <tr>
                {{-- Loop Header Tanggal --}}
                @for($d = 1; $d <= $daysInMonth; $d++)
                    <th class="col-date">{{ $d }}</th>
                @endfor
                
                {{-- Header Total --}}
                <th class="col-total">H</th>
                <th class="col-total">T</th>
                <th class="col-total">S</th>
                <th class="col-total">I</th>
                <th class="col-total">C</th>
                <th class="col-total" style="color:red">A</th>
            </tr>
        </thead>
        <tbody>
            @foreach($data as $index => $emp)
            <tr>
                <td>{{ $index + 1 }}</td>
                <td class="text-left">
                    <span style="font-weight: bold;">{{ $emp['name'] }}</span><br>
                    <span style="font-size: 8px; color: #444;">{{ $emp['nipy'] ?? '-' }}</span>
                </td>

                {{-- Loop Harian --}}
                @foreach($emp['daily_log'] as $log)
                    @php
                        $class = '';
                        if($log['code'] == 'A') $class = 'bg-red';
                        elseif($log['code'] == 'H') $class = 'bg-green';
                        elseif($log['code'] == 'T') $class = 'bg-yellow';
                        elseif(in_array($log['code'], ['S', 'I', 'C'])) $class = 'bg-blue';
                        elseif($log['code'] == 'L') $class = 'bg-gray';
                    @endphp
                    <td class="{{ $class }}">{{ $log['code'] }}</td>
                @endforeach

                {{-- Total --}}
                <td class="col-total">{{ $emp['stats']['hadir'] }}</td>
                <td class="col-total">{{ $emp['stats']['terlambat_kali'] }}</td>
                <td class="col-total">{{ $emp['stats']['sakit'] }}</td>
                <td class="col-total">{{ $emp['stats']['izin'] }}</td>
                <td class="col-total">{{ $emp['stats']['cuti'] }}</td>
                <td class="col-total" style="color: red;">{{ $emp['stats']['alpha'] }}</td>
            </tr>
            @endforeach
        </tbody>
    </table>

    <div class="legend">
        <strong>Ket:</strong> H=Hadir, T=Terlambat, S=Sakit, I=Izin, C=Cuti, A=Alpha, L=Libur
    </div>

    <table class="ttd">
        <tr>
            <td style="width: 75%;"></td>
            <td style="text-align: center;">
                <p>Mengetahui,<br>Kepala Sekolah</p>
                <br><br><br><br>
                <p>_______________________</p>
            </td>
        </tr>
    </table>

</body>
</html>