<?php

namespace App\Services\Attendance;

use App\Models\School;
use App\Models\User;

class GeofencingService
{
    /**
     * Mencari sekolah terdekat yang masuk dalam radius (Homebase atau Tamu).
     * @return School|null
     */
    public function findValidSchoolLocation(User $user, float $lat, float $lon): ?School
    {
        // Load relasi sekolah untuk efisiensi
        $user->loadMissing('school', 'schools');
        
        // Gabungkan Homebase dan Sekolah Tamu, hilangkan duplikat/null
        $candidateSchools = collect([$user->school])
            ->merge($user->schools)
            ->unique('id')
            ->filter();

        // Cari sekolah pertama yang match radius
        foreach ($candidateSchools as $school) {
            $distance = $this->calculateDistance($lat, $lon, $school->latitude, $school->longitude);
            
            if ($distance <= $school->radius_meters) {
                return $school;
            }
        }

        return null; // Tidak ada sekolah dalam jangkauan
    }

    /**
     * Menghitung jarak (Haversine Formula) dalam meter.
     */
    private function calculateDistance($lat1, $lon1, $lat2, $lon2): float
    {
        $earthRadius = 6371000; 
        $dLat = deg2rad($lat2 - $lat1);
        $dLon = deg2rad($lon2 - $lon1);
        
        $a = sin($dLat / 2) * sin($dLat / 2) +
             cos(deg2rad($lat1)) * cos(deg2rad($lat2)) *
             sin($dLon / 2) * sin($dLon / 2);
             
        $c = 2 * atan2(sqrt($a), sqrt(1 - $a));
        
        return round($earthRadius * $c);
    }
}