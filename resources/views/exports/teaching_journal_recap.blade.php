<!DOCTYPE html>
<html>
<head>
    <title>Laporan Kinerja Mengajar</title>
    <style>
        body { font-family: sans-serif; font-size: 10pt; color: #333; }
        .header { text-align: center; margin-bottom: 25px; border-bottom: 2px solid #333; padding-bottom: 10px; }
        .header h3 { margin: 0; padding: 0; text-transform: uppercase; }
        .header p { margin: 5px 0 0; font-size: 10pt; }
        
        .meta-table { width: 100%; margin-bottom: 20px; font-size: 10pt; }
        .meta-table td { padding: 3px; vertical-align: top; }
        
        .data-table { width: 100%; border-collapse: collapse; margin-bottom: 20px; }
        .data-table th, .data-table td { border: 1px solid #000; padding: 6px; font-size: 9pt; }
        .data-table th { background-color: #f0f0f0; text-align: center; font-weight: bold; }
        .data-table td { vertical-align: top; }
        
        .summary-box { 
            width: 40%; float: right; 
            border: 1px solid #000; padding: 10px; margin-bottom: 20px;
            background-color: #fafafa;
        }
        
        .footer-sign { width: 100%; margin-top: 50px; }
        .sign-col { text-align: center; width: 33%; vertical-align: top; }
        .sign-space { height: 60px; }
    </style>
</head>
<body>

    <div class="header">
        <h3>LAPORAN KINERJA MENGAJAR GURU</h3>
        <p>{{ $school->name ?? 'UNIT SEKOLAH' }}</p>
    </div>

    <table class="meta-table">
        <tr>
            <td width="15%"><strong>Nama Guru</strong></td>
            <td width="2%">:</td>
            <td width="40%">{{ $teacher->name ?? 'SEMUA GURU' }}</td>
            <td width="15%"><strong>Periode</strong></td>
            <td width="2%">:</td>
            <td>{{ \Carbon\Carbon::parse($startDate)->translatedFormat('d F Y') }} - {{ \Carbon\Carbon::parse($endDate)->translatedFormat('d F Y') }}</td>
        </tr>
        <tr>
            <td><strong>NIPY</strong></td>
            <td>:</td>
            <td>{{ $teacher->nipy ?? '-' }}</td>
            <td><strong>Cetak</strong></td>
            <td>:</td>
            <td>{{ now()->format('d/m/Y H:i') }}</td>
        </tr>
    </table>

    <table class="data-table">
        <thead>
            <tr>
                <th width="5%">NO</th>
                <th width="15%">TANGGAL</th>
                <th width="10%">WAKTU</th>
                <th width="10%">KELAS</th>
                <th width="20%">MATA PELAJARAN</th>
                <th width="40%">MATERI / AKTIVITAS</th>
            </tr>
        </thead>
        <tbody>
            @forelse($journals as $index => $journal)
            <tr>
                <td style="text-align: center;">{{ $index + 1 }}</td>
                <td>{{ \Carbon\Carbon::parse($journal->date)->translatedFormat('l, d/m/Y') }}</td>
                <td style="text-align: center;">
                    {{ substr($journal->start_time, 0, 5) }} - {{ substr($journal->end_time, 0, 5) }}
                </td>
                <td style="text-align: center;">{{ $journal->classroom->name ?? '-' }}</td>
                <td>{{ $journal->subject->name ?? '-' }}</td>
                <td>{{ $journal->activity }}</td>
            </tr>
            @empty
            <tr>
                <td colspan="6" style="text-align: center; padding: 20px;">Tidak ada data mengajar pada periode ini.</td>
            </tr>
            @endforelse
        </tbody>
    </table>

    <div class="summary-box">
        <strong>RINGKASAN KINERJA:</strong><br>
        <table style="width: 100%; margin-top: 5px; border: none;">
            <tr>
                <td style="border: none; padding: 2px;">Total Pertemuan</td>
                <td style="border: none; padding: 2px;">: <strong>{{ $summary['total_meet'] }}</strong> kali</td>
            </tr>
            <tr>
                <td style="border: none; padding: 2px;">Total Durasi</td>
                <td style="border: none; padding: 2px;">: <strong>{{ $summary['total_minutes'] }}</strong> menit</td>
            </tr>
            <tr>
                <td style="border: none; padding: 2px;">Estimasi JP (@40m)</td>
                <td style="border: none; padding: 2px;">: <strong>{{ $summary['total_jp'] }}</strong> JP</td>
            </tr>
        </table>
    </div>

    <div style="clear: both;"></div>

    <table class="footer-sign">
        <tr>
            <td class="sign-col">
                Mengetahui,<br>Kepala Sekolah
                <div class="sign-space"></div>
                ( ..................................... )
            </td>
            <td class="sign-col"></td>
            <td class="sign-col">
                {{ $school->city ?? 'Tempat' }}, {{ now()->translatedFormat('d F Y') }}<br>
                Guru Yang Bersangkutan
                <div class="sign-space"></div>
                <strong>{{ $teacher->name ?? '( ..................................... )' }}</strong>
            </td>
        </tr>
    </table>

</body>
</html>