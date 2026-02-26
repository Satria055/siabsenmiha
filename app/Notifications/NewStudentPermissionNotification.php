<?php

namespace App\Notifications;

use Illuminate\Bus\Queueable;
use Illuminate\Notifications\Notification;

class NewStudentPermissionNotification extends Notification
{
    use Queueable;

    public $studentPermission;
    public $studentName;

    public function __construct($studentPermission, $studentName)
    {
        $this->studentPermission = $studentPermission;
        $this->studentName = $studentName;
    }

    public function via($notifiable)
    {
        return ['database'];
    }

    public function toArray($notifiable)
    {
        return [
            'title' => 'Izin Siswa Baru',
            'message' => "Siswa {$this->studentName} mengajukan izin.",
            'url' => route('journals.index'), // Wali kelas cek di jurnal/absensi
            'icon' => 'FaUserGraduate',
            'color' => 'text-blue-600',
            'bg' => 'bg-blue-50'
        ];
    }
}