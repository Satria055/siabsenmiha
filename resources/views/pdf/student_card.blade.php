<!DOCTYPE html>
<html lang="id">
<head>
    <meta charset="UTF-8">
    <title>ID Card Siswa</title>
    <style>
        /* 1. SETUP KERTAS POTRAIT PRESISI (CR-80) */
        @page { 
            margin: 0px; 
            size: 53.98mm 85.6mm portrait; 
        }
        
        body { 
            margin: 0px; 
            padding: 0px; 
            font-family: 'Helvetica', 'Arial', sans-serif; 
            background-color: #fff;
        }

        /* 2. CONTAINER UTAMA (Tanpa Border) */
        .card {
            width: 100%;
            height: 100%;
            position: relative;
            background-color: #fff;
            overflow: hidden; 
            page-break-after: always; /* Paksa ganti halaman setelah elemen ini */
        }

        /* Hapus page-break di elemen terakhir */
        .card:last-child {
            page-break-after: auto;
        }

        /* 3. BORDER OPTIONAL (Menggunakan Inner Absolute agar tidak menambah dimensi luar) */
        .card-border {
            position: absolute;
            top: 0; left: 0; right: 0; bottom: 0;
            border: 1px solid #eee; /* Border tipis estetik */
            z-index: 10;
            pointer-events: none;
        }

        /* --- DESIGN ELEMENT (Clean White) --- */
        
        /* Layout Center Vertical */
        .content-wrapper {
            position: absolute;
            top: 50%;
            left: 50%;
            transform: translate(-50%, -50%);
            width: 100%;
            text-align: center;
        }

        /* QR CODE (Besar & Jelas) */
        .qr-img {
            width: 40mm;
            height: 40mm;
            margin-bottom: 3mm;
        }

        /* TEXT INFO */
        .student-name {
            font-size: 11pt;
            font-weight: 900;
            color: #000;
            text-transform: uppercase;
            line-height: 1.1;
            margin-bottom: 2mm;
            padding: 0 2mm;
            display: block;
        }

        .meta-info {
            font-size: 8pt;
            color: #444;
            line-height: 1.4;
            font-weight: bold;
        }

        .school-name {
            position: absolute;
            bottom: 3mm;
            width: 100%;
            text-align: center;
            font-size: 6pt;
            color: #888;
            text-transform: uppercase;
            letter-spacing: 1px;
            font-weight: bold;
        }
        
        .logo-top {
            position: absolute;
            top: 3mm;
            width: 100%;
            text-align: center;
        }
        
        .logo-img {
            height: 6mm;
            width: auto;
            opacity: 0.8;
        }

    </style>
</head>
<body>
{{-- Rapatkan tag PHP agar tidak ada whitespace HTML yang terekender --}}
@foreach ($cards as $index => $data)
<div class="card">
    {{-- Border Estetik (Safe) --}}
    <div class="card-border"></div>

    {{-- Logo Kecil di Atas (Opsional) --}}
    @if(!empty($data['logo_path']))
    <div class="logo-top">
        <img src="{{ $data['logo_path'] }}" class="logo-img">
    </div>
    @endif

    {{-- Konten Tengah --}}
    <div class="content-wrapper">
        {{-- QR Code --}}
        @if(!empty($data['qr_path']))
            <img src="{{ $data['qr_path'] }}" class="qr-img">
        @endif

        {{-- Identitas --}}
        <div class="student-name">
            {{ \Illuminate\Support\Str::limit($data['student']->name, 25) }}
        </div>
        
        <div class="meta-info">
            {{ $data['student']->nisn }}<br>
            {{ optional($data['student']->classroom)->name ?? '-' }}
        </div>
    </div>

    {{-- Footer --}}
    <div class="school-name">
        {{ \Illuminate\Support\Str::limit($data['school']->name, 30) }}
    </div>
</div>
@endforeach
</body>
</html>