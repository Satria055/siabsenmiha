<?php

namespace App\Notifications;

use Illuminate\Bus\Queueable;
use Illuminate\Notifications\Notification;

class NewEmployeePermissionNotification extends Notification
{
    use Queueable;

    public $permission;
    public $senderName;

    public function __construct($permission, $senderName)
    {
        $this->permission = $permission;
        $this->senderName = $senderName;
    }

    /**
     * [PENTING] Pastikan return-nya ['database'] bukan ['mail']
     */
    public function via($notifiable)
    {
        return ['database'];
    }

    public function toArray($notifiable)
    {
        return [
            'permission_id' => $this->permission->id,
            'title' => 'Pengajuan Izin Pegawai',
            'message' => "{$this->senderName} mengajukan izin ({$this->permission->type}).",
            'url' => route('permissions.index'),
            'icon' => 'FaFileAlt',
            'color' => 'text-yellow-600',
            'bg' => 'bg-yellow-50'
        ];
    }
}