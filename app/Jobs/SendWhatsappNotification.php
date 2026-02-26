<?php

namespace App\Jobs;

use Illuminate\Bus\Queueable;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Foundation\Bus\Dispatchable;
use Illuminate\Queue\InteractsWithQueue;
use Illuminate\Queue\SerializesModels;
use App\Models\Student;
use App\Services\WhatsappService;
use Carbon\Carbon;

class SendWhatsappNotification implements ShouldQueue
{
    use Dispatchable, InteractsWithQueue, Queueable, SerializesModels;

    protected $student;
    protected $status; // 'IN' atau 'OUT'
    protected $time;
    protected $lateMessage;

    /**
     * Create a new job instance.
     */
    public function __construct(Student $student, $status, $time, $lateMessage = '')
    {
        $this->student = $student;
        $this->status = $status;
        $this->time = $time;
        $this->lateMessage = $lateMessage;
    }

    /**
     * Execute the job.
     */
    public function handle(): void
    {
        // 1. Ambil nomor tujuan dari Accessor Student
        $target = $this->student->whatsapp_target; 
        
        if (!$target) return; // Skip jika tidak ada nomor valid

        // 2. Susun Pesan
        $schoolName = $this->student->school->name ?? 'Sekolah';
        $childName = $this->student->name;
        $date = Carbon::now()->translatedFormat('l, d F Y');
        
        if ($this->status === 'IN') {
            $header = "✅ *NOTIFIKASI KEDATANGAN*";
            $content = "Ananda *$childName* telah tiba di sekolah pada pukul *$this->time*.";
            if ($this->lateMessage) {
                $content .= "\n⚠️ Catatan: $this->lateMessage";
            }
        } else {
            $header = "👋 *NOTIFIKASI KEPULANGAN*";
            $content = "Ananda *$childName* telah meninggalkan sekolah pada pukul *$this->time*.";
        }

        $footer = "\n\n_Pesan otomatis dari Sistem Absensi $schoolName._";
        
        $fullMessage = "$header\n$date\n\n$content$footer";

        // 3. Kirim via Service
        WhatsappService::send($target, $fullMessage);
    }
}