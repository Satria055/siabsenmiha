<?php

namespace App\Services\Student;

use App\Models\Student;
use Illuminate\Support\Str;
use SimpleSoftwareIO\QrCode\Facades\QrCode;
use Illuminate\Support\Facades\Storage;

class StudentCardService
{
    /**
     * Menghasilkan string QR Code yang DIJAMIN UNIK (Global Unique).
     * Format: YYS-24-XXXXXXXX (Yayasan - Tahun - Random)
     */
    public function ensureQrCodeExists(Student $student): void
    {
        // Jika sudah ada QR, jangan diubah (menjaga konsistensi data lama)
        if (!empty($student->qr_code)) {
            return;
        }

        $isUnique = false;
        $newQrCode = '';

        // Loop Generator: Cek terus sampai menemukan kode yang belum dipakai siapapun
        while (!$isUnique) {
            // Generate Random String 8 Karakter (Kombinasi Angka & Huruf)
            $random = strtoupper(Str::random(8)); 
            $year = date('y'); // 2 digit tahun (misal: 25)
            
            // Format: YYS-25-A1B2C3D4
            $newQrCode = "YYS-{$year}-{$random}";

            // Cek Tabrakan Data di Database
            if (!Student::where('qr_code', $newQrCode)->exists()) {
                $isUnique = true;
            }
        }

        // Simpan kode yang sudah pasti aman
        $student->update(['qr_code' => $newQrCode]);
    }

    /**
     * Mempersiapkan data untuk PDF Kartu Pelajar.
     */
    public function prepareCardData(Student $student): array
    {
        // 1. Pastikan QR String ada & Unik
        $this->ensureQrCodeExists($student);

        // 2. Load relasi sekolah
        $student->loadMissing('school', 'classroom');

        return [
            'student'     => $student,
            'school'      => $student->school,
            // Generate Assets langsung ke Base64
            'qr_path'     => $this->generateQrBase64($student->qr_code),
            'logo_path'   => $this->imageToBase64($student->school->logo),
            'photo_path'  => $this->imageToBase64($student->photo),
        ];
    }

    /**
     * Generate QR Code PNG langsung ke string Base64 (Tanpa Temp File).
     */
    private function generateQrBase64(string $content): string
    {
        $qrBinary = QrCode::format('png')
            ->size(300)
            ->margin(1)
            ->errorCorrection('H') // High error correction
            ->backgroundColor(255, 255, 255)
            ->generate($content);

        return 'data:image/png;base64,' . base64_encode($qrBinary);
    }

    /**
     * Konversi file fisik (Storage) ke Base64 untuk embedding PDF.
     */
    private function imageToBase64(?string $path): ?string
    {
        if (!$path) return null;

        if (!Storage::disk('public')->exists($path)) return null;

        $fullPath = Storage::disk('public')->path($path);
        
        if (!file_exists($fullPath)) return null;

        $extension = pathinfo($fullPath, PATHINFO_EXTENSION);
        $content = file_get_contents($fullPath);
        
        return 'data:image/' . $extension . ';base64,' . base64_encode($content);
    }
}