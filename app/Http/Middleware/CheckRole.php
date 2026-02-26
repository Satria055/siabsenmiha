<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

class CheckRole
{
    /**
     * Handle incoming request.
     *
     * @param  \Closure(\Illuminate\Http\Request): (\Symfony\Component\HttpFoundation\Response)  $next
     * @param  string ...$roles  Daftar role yang diizinkan (dipisah koma)
     */
    public function handle(Request $request, Closure $next, ...$roles): Response
    {
        // 1. Cek apakah user login
        if (! $request->user()) {
            return redirect('login');
        }

        // 2. Cek apakah role user ada di dalam daftar yang diizinkan
        if (in_array($request->user()->role, $roles)) {
            return $next($request);
        }

        // 3. Jika user adalah 'yayasan', kita cek apakah route ini memang dieksplisitkan untuk yayasan
        // Jika tidak ada di array $roles, maka yayasan pun tidak boleh masuk (misal: halaman ujian siswa)
        // Namun, jika Anda INGIN Yayasan selalu bisa akses SEMUA hal, uncomment baris bawah ini:
        // if ($request->user()->role === 'yayasan') { return $next($request); }

        // 4. Jika tidak punya akses, lempar 403 Forbidden
        abort(403, 'Akses Ditolak: Anda tidak memiliki izin ke area ini.');
    }
}