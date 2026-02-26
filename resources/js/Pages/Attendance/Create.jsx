import { useState, useEffect, useRef, useCallback } from 'react';
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, useForm, usePage } from '@inertiajs/react';
import PrimaryButton from '@/Components/PrimaryButton';
import SecondaryButton from '@/Components/SecondaryButton';
import { 
    FaMapMarkerAlt, FaCheckCircle, FaExclamationTriangle, 
    FaSpinner, FaCamera, FaRedo, FaClock, FaSignOutAlt, FaSignInAlt,
    FaInfoCircle, FaHourglassHalf, FaCalendarDay
} from 'react-icons/fa';
import Webcam from 'react-webcam';

export default function AttendanceCreate({ school, todayAttendance, myShift, serverTime }) {
    const { flash } = usePage().props;

    // --- STATE MANAGEMENT (LOGIKA TETAP) ---
    const [currentLocation, setCurrentLocation] = useState(null);
    const [distance, setDistance] = useState(null);
    const [errorMsg, setErrorMsg] = useState(null);
    const [loadingLocation, setLoadingLocation] = useState(true);
    
    // State Waktu, Status Shift, & Izin Pulang
    const [liveTime, setLiveTime] = useState(new Date());
    const [shiftStatus, setShiftStatus] = useState({ text: 'Memuat...', color: 'bg-gray-100', isLate: false });
    const [canCheckOut, setCanCheckOut] = useState(false);

    // State Kamera
    const webcamRef = useRef(null);
    const [imgSrc, setImgSrc] = useState(null);

    // Tentukan Mode
    const isCheckOutMode = todayAttendance && !todayAttendance.check_out_time;
    const isFinished = todayAttendance && todayAttendance.check_out_time;

    // Inertia Form
    const { data, setData, post, processing } = useForm({
        latitude: '',
        longitude: '',
        photo: '',
    });

    // --- 1. JAM DIGITAL & LOGIKA STATUS SHIFT ---
    useEffect(() => {
        const timer = setInterval(() => {
            const now = new Date();
            setLiveTime(now);

            // LOGIKA 1: ABSEN MASUK
            if (!isCheckOutMode && !isFinished && myShift) {
                const [hours, minutes] = myShift.start_time.split(':');
                const shiftTime = new Date();
                shiftTime.setHours(hours, minutes, 0);

                if (now > shiftTime) {
                    const diffMs = now - shiftTime;
                    const diffMins = Math.floor(diffMs / 60000);
                    setShiftStatus({
                        text: `TERLAMBAT ${diffMins} MENIT`,
                        color: 'bg-red-50 text-red-700 border-red-200',
                        isLate: true
                    });
                } else {
                    setShiftStatus({
                        text: 'TEPAT WAKTU',
                        color: 'bg-green-50 text-green-700 border-green-200',
                        isLate: false
                    });
                }

            // LOGIKA 2: ABSEN PULANG
            } else if (isCheckOutMode && myShift) {
                const [endH, endM] = myShift.end_time.split(':');
                const endTime = new Date();
                endTime.setHours(endH, endM, 0);

                if (now < endTime) {
                    const diffMs = endTime - now;
                    const diffMins = Math.ceil(diffMs / 60000);
                    const hoursLeft = Math.floor(diffMins / 60);
                    const minsLeft = diffMins % 60;

                    setShiftStatus({
                        text: `KURANG ${hoursLeft}j ${minsLeft}m LAGI`,
                        color: 'bg-yellow-50 text-yellow-800 border-yellow-200',
                        isLate: false
                    });
                    setCanCheckOut(false);
                } else {
                    setShiftStatus({
                        text: 'WAKTUNYA PULANG',
                        color: 'bg-blue-50 text-blue-700 border-blue-200',
                        isLate: false
                    });
                    setCanCheckOut(true);
                }
            }
        }, 1000);

        return () => clearInterval(timer);
    }, [myShift, isCheckOutMode, isFinished]);


    // --- 2. LOGIKA HITUNG JARAK (HAVERSINE) ---
    const calculateDistance = (lat1, lon1, lat2, lon2) => {
        const R = 6371e3; 
        const φ1 = lat1 * Math.PI/180;
        const φ2 = lat2 * Math.PI/180;
        const Δφ = (lat2-lat1) * Math.PI/180;
        const Δλ = (lon2-lon1) * Math.PI/180;

        const a = Math.sin(Δφ/2) * Math.sin(Δφ/2) +
                  Math.cos(φ1) * Math.cos(φ2) *
                  Math.sin(Δλ/2) * Math.sin(Δλ/2);
        const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));

        return Math.round(R * c);
    };

    // --- 3. DETEKSI LOKASI ---
    useEffect(() => {
        if (!navigator.geolocation) {
            setErrorMsg('Browser Anda tidak mendukung Geolocation.');
            setLoadingLocation(false);
            return;
        }

        const watchId = navigator.geolocation.watchPosition(
            (position) => {
                const { latitude, longitude } = position.coords;
                setCurrentLocation({ latitude, longitude });
                setData(prev => ({ ...prev, latitude, longitude }));

                if (school.latitude && school.longitude) {
                    const dist = calculateDistance(latitude, longitude, school.latitude, school.longitude);
                    setDistance(dist);
                }
                setLoadingLocation(false);
            },
            (error) => {
                setErrorMsg('Gagal mengambil lokasi. Pastikan GPS aktif.');
                setLoadingLocation(false);
            },
            { enableHighAccuracy: true, timeout: 10000, maximumAge: 0 }
        );

        return () => navigator.geolocation.clearWatch(watchId);
    }, [school]);

    // --- 4. KAMERA ---
    const capture = useCallback(() => {
        const imageSrc = webcamRef.current.getScreenshot();
        setImgSrc(imageSrc);
        setData('photo', imageSrc);
    }, [webcamRef, setData]);

    const retake = () => {
        setImgSrc(null);
        setData('photo', '');
    };

    // --- 5. SUBMIT ---
    const submit = (e) => {
        e.preventDefault();
        post(route('attendance.store'), {
            preserveScroll: true,
            onSuccess: () => { try { new Audio('/audio/success.mp3').play(); } catch(e){} },
            onError: () => { try { new Audio('/audio/error.mp3').play(); } catch(e){} },
        });
    };

    const isWithinRadius = distance !== null && distance <= school.radius_meters;
    const hasPhoto = imgSrc !== null;
    const canSubmit = isWithinRadius && hasPhoto && !loadingLocation && (!isCheckOutMode || canCheckOut);

    return (
        <AuthenticatedLayout
            header={<h2 className="font-semibold text-xl text-gray-800 leading-tight">Presensi Kehadiran</h2>}
        >
            <Head title={isCheckOutMode ? "Absen Pulang" : "Absen Masuk"} />

            <div className="space-y-6 mt-6 pb-12">
                
                {/* --- HEADER BANNER: SHIFT INFO --- */}
                {myShift && (
                    <div className="bg-indigo-50 border-l-4 border-indigo-500 p-4 rounded-r-lg flex items-center justify-between shadow-sm">
                        <div className="flex items-center gap-3">
                            <div className="p-2 bg-indigo-100 rounded-full text-indigo-600">
                                <FaCalendarDay />
                            </div>
                            <div>
                                <h4 className="font-bold text-indigo-900">Jadwal Shift: {myShift.name}</h4>
                                <p className="text-sm text-indigo-700 font-mono mt-0.5">
                                    {myShift.start_time.substring(0,5)} - {myShift.end_time.substring(0,5)} WIB
                                </p>
                            </div>
                        </div>
                        <div className={`px-3 py-1 rounded-full text-xs font-bold border ${shiftStatus.color}`}>
                            {shiftStatus.text}
                        </div>
                    </div>
                )}

                {isFinished ? (
                    // --- TAMPILAN JIKA SUDAH SELESAI ---
                    <div className="bg-white overflow-hidden shadow-sm sm:rounded-lg border border-gray-100 p-8 text-center max-w-2xl mx-auto">
                        <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4 animate-bounce">
                            <FaCheckCircle className="text-4xl text-green-600" />
                        </div>
                        <h3 className="text-2xl font-bold text-gray-800">Absensi Hari Ini Selesai!</h3>
                        <p className="text-gray-500 mt-2">Terima kasih atas dedikasi Anda. Hati-hati di jalan.</p>
                        
                        <div className="mt-8 grid grid-cols-2 gap-4 bg-gray-50 p-4 rounded-xl border border-gray-100">
                            <div className="text-center">
                                <p className="text-xs text-gray-500 uppercase font-bold">Masuk</p>
                                <p className="text-lg font-bold text-indigo-600">{todayAttendance.check_in_time}</p>
                            </div>
                            <div className="text-center border-l border-gray-200">
                                <p className="text-xs text-gray-500 uppercase font-bold">Pulang</p>
                                <p className="text-lg font-bold text-indigo-600">{todayAttendance.check_out_time}</p>
                            </div>
                        </div>
                    </div>
                ) : (
                    // --- TAMPILAN GRID FORM (DESKTOP: 2 COL, MOBILE: 1 COL) ---
                    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                        
                        {/* KOLOM KIRI: VISUAL (KAMERA & PETA) */}
                        <div className="lg:col-span-2 space-y-6">
                            {/* 1. KARTU KAMERA */}
                            <div className="bg-white overflow-hidden shadow-sm sm:rounded-lg border border-gray-100">
                                <div className="p-4 border-b border-gray-100 bg-gray-50 flex items-center justify-between">
                                    <h3 className="font-bold text-gray-800 flex items-center gap-2">
                                        <FaCamera className="text-indigo-600"/> Foto Selfie
                                    </h3>
                                    {imgSrc && <span className="text-xs font-bold text-green-600 flex items-center gap-1"><FaCheckCircle/> Terambil</span>}
                                </div>
                                <div className="p-4">
                                    <div className="relative bg-gray-900 rounded-lg overflow-hidden aspect-video lg:aspect-[16/9] flex items-center justify-center shadow-inner group">
                                        {imgSrc ? (
                                            <img src={imgSrc} alt="Selfie" className="w-full h-full object-cover" />
                                        ) : (
                                            <Webcam
                                                audio={false}
                                                ref={webcamRef}
                                                screenshotFormat="image/jpeg"
                                                className="w-full h-full object-cover"
                                                videoConstraints={{ facingMode: "user" }} 
                                            />
                                        )}
                                        {/* Overlay Grid untuk bantuan posisi */}
                                        {!imgSrc && <div className="absolute inset-0 border-2 border-white/20 pointer-events-none rounded-lg"></div>}
                                    </div>
                                    
                                    <div className="mt-4 flex justify-center">
                                        {imgSrc ? (
                                            <SecondaryButton onClick={retake} className="gap-2 w-full justify-center">
                                                <FaRedo /> Foto Ulang
                                            </SecondaryButton>
                                        ) : (
                                            <PrimaryButton onClick={capture} className="gap-2 w-full justify-center bg-indigo-600 hover:bg-indigo-700">
                                                <FaCamera /> Ambil Foto
                                            </PrimaryButton>
                                        )}
                                    </div>
                                </div>
                            </div>

                            {/* 2. KARTU LOKASI */}
                            <div className="bg-white overflow-hidden shadow-sm sm:rounded-lg border border-gray-100">
                                <div className="p-4 border-b border-gray-100 bg-gray-50 flex items-center justify-between">
                                    <h3 className="font-bold text-gray-800 flex items-center gap-2">
                                        <FaMapMarkerAlt className="text-red-600"/> Lokasi Anda
                                    </h3>
                                    <span className="text-xs text-gray-500">{school.name}</span>
                                </div>
                                <div className="p-6 flex flex-col md:flex-row items-center justify-between gap-6">
                                    <div className="text-left w-full">
                                        <p className="text-sm text-gray-500">Jarak ke titik presensi:</p>
                                        <div className="flex items-baseline gap-2 mt-1">
                                            {loadingLocation ? (
                                                <div className="flex items-center gap-2 text-gray-400 font-bold animate-pulse">
                                                    <FaSpinner className="animate-spin"/> Mencari GPS...
                                                </div>
                                            ) : (
                                                <>
                                                    <span className={`text-4xl font-black ${isWithinRadius ? 'text-green-600' : 'text-red-600'}`}>
                                                        {distance}
                                                    </span>
                                                    <span className="text-gray-600 font-bold">Meter</span>
                                                </>
                                            )}
                                        </div>
                                        <p className="text-xs text-gray-400 mt-2 max-w-xs truncate">
                                            Lat: {currentLocation?.latitude || '-'}, Long: {currentLocation?.longitude || '-'}
                                        </p>
                                    </div>

                                    {/* Indikator Status Lokasi */}
                                    <div className={`px-4 py-3 rounded-lg border flex items-center gap-3 w-full md:w-auto ${
                                        loadingLocation ? 'bg-gray-50 border-gray-200' :
                                        isWithinRadius ? 'bg-green-50 border-green-200 text-green-700' : 'bg-red-50 border-red-200 text-red-700'
                                    }`}>
                                        {loadingLocation ? <FaHourglassHalf/> : (isWithinRadius ? <FaCheckCircle className="text-xl"/> : <FaExclamationTriangle className="text-xl"/>)}
                                        <div className="text-sm font-bold">
                                            {loadingLocation ? 'Menunggu...' : (isWithinRadius ? 'DALAM JANGKAUAN' : 'DILUAR JANGKAUAN')}
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* KOLOM KANAN: KONTROL & SUBMIT (STICKY DESKTOP) */}
                        <div className="lg:col-span-1">
                            <div className="bg-white overflow-hidden shadow-sm sm:rounded-lg border border-gray-100 sticky top-24">
                                <div className="p-6 text-center border-b border-gray-100">
                                    <p className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-1">Waktu Server</p>
                                    <div className="text-5xl font-black text-gray-800 font-mono tracking-tighter">
                                        {liveTime.toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' })}
                                        <span className="text-lg text-gray-400 ml-1">
                                            {liveTime.toLocaleTimeString('id-ID', { second: '2-digit' })}
                                        </span>
                                    </div>
                                    <p className="text-sm font-bold text-indigo-600 mt-2">
                                        {liveTime.toLocaleDateString('id-ID', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}
                                    </p>
                                </div>

                                <div className="p-6 space-y-4">
                                    {/* Checklist Syarat */}
                                    <div className="space-y-3">
                                        <div className={`flex items-center justify-between text-sm p-2 rounded border ${hasPhoto ? 'bg-green-50 border-green-100 text-green-700' : 'bg-gray-50 border-gray-100 text-gray-400'}`}>
                                            <span className="flex items-center gap-2"><FaCamera/> Foto Bukti</span>
                                            {hasPhoto ? <FaCheckCircle/> : <span className="text-xs">Belum</span>}
                                        </div>
                                        <div className={`flex items-center justify-between text-sm p-2 rounded border ${isWithinRadius ? 'bg-green-50 border-green-100 text-green-700' : 'bg-gray-50 border-gray-100 text-gray-400'}`}>
                                            <span className="flex items-center gap-2"><FaMapMarkerAlt/> Lokasi Valid</span>
                                            {isWithinRadius ? <FaCheckCircle/> : <span className="text-xs">Belum</span>}
                                        </div>
                                        {isCheckOutMode && (
                                            <div className={`flex items-center justify-between text-sm p-2 rounded border ${canCheckOut ? 'bg-green-50 border-green-100 text-green-700' : 'bg-yellow-50 border-yellow-100 text-yellow-700'}`}>
                                                <span className="flex items-center gap-2"><FaClock/> Jam Pulang</span>
                                                {canCheckOut ? <FaCheckCircle/> : <FaHourglassHalf/>}
                                            </div>
                                        )}
                                    </div>

                                    {/* TOMBOL UTAMA */}
                                    <form onSubmit={submit} className="mt-6">
                                        <PrimaryButton 
                                            className={`w-full justify-center h-16 text-lg shadow-lg transition-all transform hover:scale-[1.02] active:scale-95 ${
                                                canSubmit 
                                                    ? (isCheckOutMode ? 'bg-blue-600 hover:bg-blue-700 shadow-blue-200' : (shiftStatus.isLate ? 'bg-orange-600 hover:bg-orange-700 shadow-orange-200' : 'bg-green-600 hover:bg-green-700 shadow-green-200'))
                                                    : 'bg-gray-300 cursor-not-allowed text-gray-500 shadow-none'
                                            }`}
                                            disabled={!canSubmit || processing}
                                        >
                                            {processing ? (
                                                <><FaSpinner className="animate-spin mr-2" /> Memproses...</>
                                            ) : (
                                                isCheckOutMode 
                                                    ? (canCheckOut ? <><FaSignOutAlt className="mr-2"/> ABSEN PULANG</> : <span className="text-sm font-bold">BELUM WAKTUNYA</span>)
                                                    : (canSubmit ? <><FaSignInAlt className="mr-2"/> ABSEN MASUK</> : 'LENGKAPI SYARAT')
                                            )}
                                        </PrimaryButton>
                                    </form>

                                    {/* Warning Text */}
                                    {!canSubmit && !processing && (
                                        <div className="text-center">
                                            <p className="text-xs text-red-500 animate-pulse">
                                                {!imgSrc ? '* Ambil foto terlebih dahulu' : (!isWithinRadius ? '* Jarak terlalu jauh dari lokasi' : '')}
                                            </p>
                                        </div>
                                    )}
                                </div>
                            </div>
                        </div>
                    </div>
                )}
            </div>
        </AuthenticatedLayout>
    );
}