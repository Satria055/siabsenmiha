import React, { useState, useEffect, useRef } from 'react';
import { Head } from '@inertiajs/react';
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import Swal from 'sweetalert2';
import axios from 'axios';
import { Html5QrcodeScanner } from 'html5-qrcode';
import { 
    FaSignInAlt, FaSignOutAlt, FaCamera, FaKeyboard, 
    FaHistory, FaQrcode, FaUserGraduate, FaClock, 
    FaCheckCircle, FaExclamationTriangle, FaUniversity, 
    FaIdCard
} from 'react-icons/fa';

export default function GateScan({ auth, school_id, school_name }) {
    // --- STATE MANAGEMENT ---
    const [logs, setLogs] = useState([]);
    const [buffer, setBuffer] = useState('');
    const [processing, setProcessing] = useState(false);
    const [scanMode, setScanMode] = useState('in'); 
    const [inputMethod, setInputMethod] = useState('USB'); 
    
    // UI States
    const [scannerActive, setScannerActive] = useState(true); 
    const [lastResult, setLastResult] = useState(null);
    const [uiState, setUiState] = useState('idle'); 

    const scannerRef = useRef(null);
    const inputRef = useRef(null);
    
    // [FIX] REF UNTUK COOLDOWN (Mencegah Double Scan Cepat)
    const lastScannedRef = useRef({ code: '', time: 0 });
    const COOLDOWN_DELAY = 4000; // 4 Detik jeda untuk QR yang SAMA

    // --- AUDIO ---
    const playSound = (type) => {
        const audioPath = type === 'success' ? '/audio/success.mp3' : '/audio/error.mp3';
        new Audio(audioPath).play().catch(() => {});
    };

    // --- AUTO FOCUS GUARD ---
    useEffect(() => {
        if (inputMethod === 'CAMERA') {
            setScannerActive(true);
            return; 
        }
        const interval = setInterval(() => {
            if (inputMethod === 'USB' && inputRef.current && !processing) {
                if (document.activeElement !== inputRef.current) {
                    setScannerActive(false); 
                    inputRef.current.focus();
                } else {
                    setScannerActive(true);
                }
            }
        }, 1000); 
        return () => clearInterval(interval);
    }, [inputMethod, processing]);

    // --- KEYBOARD LISTENER (USB) ---
    useEffect(() => {
        const handleKeyDown = (e) => {
            if (inputMethod !== 'USB' || processing) return;
            if (e.key === 'Enter') {
                if (buffer.trim() !== '') {
                    handleScan(buffer);
                    setBuffer('');
                }
            } else {
                if (e.key.length === 1) setBuffer((prev) => prev + e.key);
            }
        };
        window.addEventListener('keydown', handleKeyDown);
        return () => window.removeEventListener('keydown', handleKeyDown);
    }, [buffer, scanMode, inputMethod, processing]);

    // --- CAMERA INIT ---
    useEffect(() => {
        if (inputMethod === 'CAMERA') {
            const timer = setTimeout(() => {
                if (document.getElementById("reader") && !scannerRef.current) {
                    const scanner = new Html5QrcodeScanner(
                        "reader", 
                        { 
                            fps: 10, 
                            qrbox: { width: 250, height: 250 },
                            aspectRatio: 1.0, 
                            showTorchButtonIfSupported: true
                        }, 
                        false
                    );
                    scanner.render(onScanSuccess, () => {});
                    scannerRef.current = scanner;
                }
            }, 500);
            return () => clearTimeout(timer);
        } else {
            // Cleanup jika pindah ke mode USB
            if (scannerRef.current) {
                scannerRef.current.clear().catch(console.error);
                scannerRef.current = null;
            }
        }
        return () => {
            if (scannerRef.current) {
                scannerRef.current.clear().catch(console.error);
                scannerRef.current = null;
            }
        };
    }, [inputMethod]);

    const onScanSuccess = (decodedText) => {
        // Panggil handleScan hanya jika tidak sedang processing
        if(!processing) handleScan(decodedText);
    };

    // --- MAIN SCAN LOGIC ---
    const handleScan = async (qrCode) => {
        const now = Date.now();
        
        // [FIX] LOGIKA COOLDOWN
        // Jika kode SAMA dengan sebelumnya DAN belum lewat 4 detik -> ABAIKAN
        if (qrCode === lastScannedRef.current.code && (now - lastScannedRef.current.time < COOLDOWN_DELAY)) {
            console.log("Cooldown active: Scan ignored.");
            return; 
        }

        // Catat scan kali ini agar tidak diulang
        lastScannedRef.current = { code: qrCode, time: now };
        
        if (processing) return;
        setProcessing(true);

        try {
            const response = await axios.post(route('api.gate.scan'), {
                qr_code: qrCode,
                school_id: school_id,
                mode: scanMode
            });

            const data = response.data;
            const isSuccess = data.status === 'success';
            const isWarning = data.status === 'warning';

            if (isSuccess || isWarning) {
                // [FIX] LOGIKA FILTER TAMPILAN
                // Jika Warning DUPLIKAT, bunyikan suara tapi JANGAN masukkan ke List Log
                // Ini agar tampilan petugas tidak penuh sampah "Duplikat"
                const isDuplicate = isWarning && (
                    data.keterangan.includes('DUPLIKAT') || 
                    data.message.includes('Sudah scan')
                );

                if (isDuplicate) {
                    // Hanya notifikasi audio/toast, tanpa masuk log list
                    playSound('error'); // Atau suara khusus warning
                    Swal.fire({
                        toast: true, position: 'top', icon: 'warning',
                        title: 'SUDAH ABSEN', text: data.message,
                        timer: 2000, showConfirmButton: false
                    });
                } else {
                    // Scan Valid (Sukses / Terlambat) -> Masuk Log
                    playSound('success');
                    setUiState(isWarning ? 'warning' : 'success'); // Warning disini berarti TERLAMBAT, bukan Duplikat

                    const newLog = {
                        id: Date.now(),
                        student_name: data.student_name,
                        student_photo: data.student_photo,
                        classroom: data.classroom,
                        keterangan: data.keterangan,
                        time: data.time,
                        status: data.status,
                        mode: scanMode
                    };

                    setLastResult(newLog); 
                    setLogs((prev) => [newLog, ...prev.slice(0, 19)]); 
                }

                // Jeda Kamera sebentar agar visual enak dilihat
                if(inputMethod === 'CAMERA' && scannerRef.current) {
                    scannerRef.current.pause();
                    setTimeout(() => scannerRef.current.resume(), 1500);
                }
            } 
        } catch (error) {
            // Reset last scanned agar bisa coba lagi jika errornya karena QR Salah
            lastScannedRef.current = { code: '', time: 0 }; 
            
            playSound('error');
            setUiState('error');
            
            Swal.fire({
                toast: true,
                position: 'top',
                icon: 'error',
                title: 'GAGAL',
                text: error.response?.data?.message || 'QR Code tidak valid!',
                timer: 3000,
                showConfirmButton: false,
                background: '#fef2f2',
                color: '#991b1b'
            });
        } finally {
            setProcessing(false);
            setBuffer('');
            // Kembalikan status UI ke Idle setelah animasi selesai
            if (uiState !== 'idle') {
                setTimeout(() => setUiState('idle'), 2500);
            }
        }
    };

    // Helper warna background
    const getBgColor = () => {
        switch(uiState) {
            case 'success': return 'bg-green-100 transition-colors duration-500';
            case 'warning': return 'bg-orange-100 transition-colors duration-500';
            case 'error': return 'bg-red-100 transition-colors duration-500';
            default: return 'bg-gray-50 transition-colors duration-500';
        }
    };

    const getCardBorder = () => {
        switch(uiState) {
            case 'success': return 'border-green-500 bg-green-50';
            case 'warning': return 'border-orange-500 bg-orange-50';
            case 'error': return 'border-red-500 bg-red-50';
            default: return 'border-gray-200 bg-white';
        }
    };

    return (
        <AuthenticatedLayout user={auth.user} header={null}> 
            <Head title="Gate Kiosk" />

            <style>{`
                #reader { border: none !important; width: 100% !important; border-radius: 8px; overflow: hidden; }
                #reader video { object-fit: cover !important; border-radius: 8px !important; }
                #reader__scan_region { width: 100% !important; min-height: 100% !important; }
                #reader img, #reader__header_message, #reader__dashboard_section_csr span, #reader__dashboard_section_swaplink { display: none !important; }
            `}</style>

            <div className={`min-h-screen font-sans flex flex-col w-full ${getBgColor()}`}>
                
                {/* 1. HEADER */}
                <header className="bg-white border-b border-gray-200 shadow-sm sticky top-0 z-30 h-16 flex items-center px-4 md:px-6 justify-between">
                    <div className="flex items-center gap-3">
                        <div className="bg-indigo-700 p-2 rounded text-white"><FaUniversity/></div>
                        <div className="leading-tight">
                            <h1 className="text-sm md:text-base font-bold text-gray-800 uppercase max-w-[150px] md:max-w-md truncate">{school_name}</h1>
                            <div className="flex items-center gap-1.5 mt-0.5">
                                <span className={`w-2.5 h-2.5 rounded-full ${scannerActive ? 'bg-green-600' : 'bg-red-600'}`}></span>
                                <span className="text-[10px] font-bold text-gray-600">{scannerActive ? 'SYSTEM ONLINE' : 'SYSTEM OFFLINE'}</span>
                            </div>
                        </div>
                    </div>
                    
                    <div className="flex items-center gap-3 bg-gray-100 px-3 py-1.5 rounded border border-gray-300">
                        <FaClock className="text-gray-500"/>
                        <span className="text-lg font-bold font-mono text-gray-800">
                            {new Date().toLocaleTimeString('id-ID', {hour: '2-digit', minute:'2-digit'})}
                        </span>
                    </div>
                </header>

                <main className="flex-1 w-full max-w-7xl mx-auto p-4 md:p-6 grid grid-cols-1 lg:grid-cols-12 gap-6">
                    
                    {/* LEFT PANEL */}
                    <div className="lg:col-span-7 flex flex-col gap-4">
                        <input ref={inputRef} type="text" className="opacity-0 absolute top-0 left-0" autoFocus onBlur={() => setScannerActive(false)} onFocus={() => setScannerActive(true)} />

                        {/* MODE SELECTOR */}
                        <div className="grid grid-cols-2 gap-3 p-1 bg-gray-200 rounded-lg">
                            <button onClick={() => setScanMode('in')} className={`py-3 rounded-md flex flex-col items-center justify-center ${scanMode === 'in' ? 'bg-green-700 text-white shadow' : 'bg-white text-gray-500 hover:bg-gray-100'}`}>
                                <FaSignInAlt className="text-xl mb-1"/>
                                <span className="text-xs font-bold uppercase">Absen Masuk</span>
                            </button>
                            <button onClick={() => setScanMode('out')} className={`py-3 rounded-md flex flex-col items-center justify-center ${scanMode === 'out' ? 'bg-red-700 text-white shadow' : 'bg-white text-gray-500 hover:bg-gray-100'}`}>
                                <FaSignOutAlt className="text-xl mb-1"/>
                                <span className="text-xs font-bold uppercase">Absen Pulang</span>
                            </button>
                        </div>

                        {/* SCANNER AREA */}
                        <div className="bg-white rounded-lg shadow-sm border border-gray-300 overflow-hidden flex flex-col min-h-[400px]">
                            <div className="p-2 border-b border-gray-200 flex justify-center gap-2 bg-gray-50">
                                <button onClick={() => setInputMethod('USB')} className={`px-4 py-1.5 rounded text-xs font-bold flex items-center gap-2 ${inputMethod === 'USB' ? 'bg-indigo-600 text-white' : 'bg-white border text-gray-600'}`}>
                                    <FaKeyboard/> USB SCANNER
                                </button>
                                <button onClick={() => setInputMethod('CAMERA')} className={`px-4 py-1.5 rounded text-xs font-bold flex items-center gap-2 ${inputMethod === 'CAMERA' ? 'bg-indigo-600 text-white' : 'bg-white border text-gray-600'}`}>
                                    <FaCamera/> KAMERA HP
                                </button>
                            </div>

                            <div className="flex-1 relative bg-white flex items-center justify-center p-4">
                                {inputMethod === 'CAMERA' ? (
                                    <div className="w-full max-w-sm aspect-square relative rounded-lg overflow-hidden border-2 border-gray-800 bg-black">
                                        <div id="reader" className="w-full h-full"></div>
                                    </div>
                                ) : (
                                    <div className="text-center w-full">
                                        <div className={`mx-auto w-32 h-32 md:w-40 md:h-40 rounded-full flex items-center justify-center mb-6 border-4 ${scannerActive ? 'bg-green-50 border-green-200 text-green-600' : 'bg-red-50 border-red-200 text-red-500'}`}>
                                            <FaKeyboard className="text-6xl md:text-7xl"/>
                                        </div>
                                        
                                        <h3 className="text-xl md:text-2xl font-bold text-gray-800">Mode USB Aktif</h3>
                                        <p className="text-sm text-gray-500 mt-2">Ready to scan...</p>

                                        {!scannerActive && (
                                            <div onClick={() => inputRef.current.focus()} className="mt-6 px-4 py-2 bg-red-600 text-white rounded cursor-pointer inline-flex items-center gap-2 font-bold hover:bg-red-700">
                                                <FaExclamationTriangle/> KLIK DISINI UNTUK FOKUS
                                            </div>
                                        )}
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>

                    {/* RIGHT PANEL: RESULT & HISTORY */}
                    <div className="lg:col-span-5 flex flex-col gap-4 h-full">
                        
                        {/* RESULT CARD */}
                        <div className={`rounded-lg shadow border-2 overflow-hidden ${getCardBorder()}`}>
                            <div className="p-6 text-center flex flex-col items-center relative min-h-[300px] justify-center">
                                {lastResult ? (
                                    <>
                                        <div className="w-32 h-32 rounded bg-gray-200 mb-4 border border-gray-300 overflow-hidden">
                                            {lastResult.student_photo ? (
                                                <img src={lastResult.student_photo} alt="Student" className="w-full h-full object-cover"/>
                                            ) : (
                                                <div className="w-full h-full flex items-center justify-center text-gray-400"><FaUserGraduate className="text-5xl"/></div>
                                            )}
                                        </div>
                                        
                                        <h2 className="text-2xl font-bold uppercase text-gray-900 leading-tight mb-1">{lastResult.student_name}</h2>
                                        <p className="text-gray-600 font-medium mb-4">{lastResult.classroom}</p>
                                        
                                        <div className="flex gap-2 justify-center">
                                            <span className="bg-gray-800 text-white px-3 py-1 rounded text-sm font-mono font-bold">
                                                {lastResult.time}
                                            </span>
                                            <span className={`px-3 py-1 rounded text-sm font-bold border ${lastResult.status === 'success' ? 'bg-green-100 text-green-800 border-green-200' : 'bg-orange-100 text-orange-800 border-orange-200'}`}>
                                                {lastResult.keterangan}
                                            </span>
                                        </div>
                                        
                                        <div className="absolute top-4 right-4 text-4xl opacity-20">
                                            {lastResult.status === 'success' ? <FaCheckCircle className="text-green-800"/> : <FaExclamationTriangle className="text-orange-800"/>}
                                        </div>
                                    </>
                                ) : (
                                    <div className="py-10 text-gray-400">
                                        <FaIdCard className="text-6xl mb-4 mx-auto"/>
                                        <h3 className="text-xl font-bold">Menunggu Scan...</h3>
                                    </div>
                                )}
                            </div>
                        </div>

                        {/* HISTORY LIST */}
                        <div className="flex-1 bg-white rounded-lg border border-gray-300 shadow-sm overflow-hidden flex flex-col min-h-[300px]">
                            <div className="p-3 bg-gray-100 border-b border-gray-200 flex justify-between items-center">
                                <h3 className="text-xs font-bold text-gray-600 uppercase flex items-center gap-2">
                                    <FaHistory/> 20 Scan Terakhir
                                </h3>
                                <span className="bg-gray-800 text-white text-xs font-bold px-2 py-0.5 rounded">{logs.length}</span>
                            </div>
                            <div className="flex-1 overflow-y-auto p-2 space-y-2">
                                {logs.map((log) => (
                                    <div key={log.id} className="flex items-center gap-3 p-3 rounded border border-gray-200 bg-white">
                                        <div className={`w-8 h-8 rounded flex items-center justify-center shrink-0 ${log.mode === 'in' ? 'bg-green-600 text-white' : 'bg-red-600 text-white'}`}>
                                            {log.mode === 'in' ? <FaSignInAlt className="text-xs"/> : <FaSignOutAlt className="text-xs"/>}
                                        </div>
                                        <div className="min-w-0 flex-1">
                                            <div className="flex justify-between">
                                                <h4 className="text-sm font-bold text-gray-800 truncate">{log.student_name}</h4>
                                                <span className="text-xs font-mono text-gray-500">{log.time}</span>
                                            </div>
                                            <div className="flex justify-between mt-1">
                                                <span className="text-xs text-gray-500 truncate">{log.classroom}</span>
                                                <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded ${log.status === 'success' ? 'bg-green-100 text-green-800' : 'bg-orange-100 text-orange-800'}`}>
                                                    {log.keterangan}
                                                </span>
                                            </div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>

                    </div>
                </main>
            </div>
        </AuthenticatedLayout>
    );
}