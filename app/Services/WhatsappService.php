<?php

namespace App\Services;

use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Log;

class WhatsappService
{
    /**
     * Kirim pesan via Fonnte.
     * Pastikan Anda menambahkan FONNTE_TOKEN=... di file .env
     */
    public static function send($target, $message)
    {
        if (empty($target)) return false;

        $token = env('FONNTE_TOKEN'); 

        // Jika token belum diset di .env, log error tapi jangan crash aplikasi
        if (empty($token)) {
            Log::warning('FONNTE_TOKEN belum diset di .env. WA tidak terkirim ke: ' . $target);
            return false;
        }

        try {
            $response = Http::withHeaders([
                'Authorization' => $token,
            ])->post('https://api.fonnte.com/send', [
                'target' => $target,
                'message' => $message,
                'countryCode' => '62', 
            ]);

            if ($response->successful()) {
                return true;
            } else {
                Log::error('WA Failed Fonnte Response: ' . $response->body());
                return false;
            }
        } catch (\Exception $e) {
            Log::error('WA Connection Error: ' . $e->getMessage());
            return false;
        }
    }
}