import { useEffect, useState } from 'react';
import Checkbox from '@/Components/Checkbox';
import InputError from '@/Components/InputError';
import InputLabel from '@/Components/InputLabel';
import PrimaryButton from '@/Components/PrimaryButton';
import TextInput from '@/Components/TextInput';
import { Head, Link, useForm } from '@inertiajs/react';
import { FaEye, FaEyeSlash, FaArrowRight, FaLock } from 'react-icons/fa';

export default function Login({ status, canResetPassword }) {
    const [showPassword, setShowPassword] = useState(false);

    const { data, setData, post, processing, errors, reset } = useForm({
        login_id: '', 
        password: '',
        remember: false,
    });

    useEffect(() => {
        return () => {
            reset('password');
        };
    }, []);

    const submit = (e) => {
        e.preventDefault();
        post(route('login'));
    };

    return (
        <div className="min-h-screen flex bg-white font-sans selection:bg-red-900 selection:text-white">
            <Head title="Masuk Aplikasi" />

            {/* ====================================================================
                KOLOM KIRI: FORM LOGIN
                (Clean White, Logo Tanpa Circle)
            ==================================================================== */}
            <div className="w-full lg:w-1/2 flex flex-col justify-center items-center p-8 lg:p-16 bg-white relative z-10 shadow-xl lg:shadow-none">
                
                <div className="w-full max-w-md space-y-8">
                    
                    {/* Header Form */}
                    <div className="text-center">
                        {/* Logo Yayasan (Tanpa Circle/Background) */}
                        <img 
                            src="/img/logo.png" 
                            alt="Logo Yayasan" 
                            className="h-20 w-auto mx-auto mb-6 object-contain" 
                        />
                        
                        <h2 className="text-3xl font-bold text-gray-900 tracking-tight">Selamat Datang</h2>
                        <p className="mt-2 text-sm text-gray-500 max-w-xs mx-auto">
                            Silakan masuk menggunakan ID Pengguna atau Username yang terdaftar.
                        </p>
                    </div>

                    {/* Status Message */}
                    {status && (
                        <div className="bg-green-50 border border-green-200 text-green-700 px-4 py-3 rounded-lg text-sm flex items-center gap-2">
                            <span className="w-2 h-2 bg-green-500 rounded-full"></span>
                            {status}
                        </div>
                    )}

                    {/* Form Input */}
                    <form onSubmit={submit} className="space-y-6">
                        
                        {/* Input Login ID */}
                        <div>
                            <InputLabel htmlFor="login_id" value="ID Pengguna / Email" className="text-gray-700 font-semibold" />
                            <div className="relative mt-1">
                                <TextInput
                                    id="login_id"
                                    type="text"
                                    name="login_id"
                                    value={data.login_id}
                                    className="block w-full px-4 py-3 rounded-lg border-gray-300 bg-gray-50 focus:bg-white focus:ring-2 focus:ring-[#9A0002] focus:border-[#9A0002] transition-all placeholder-gray-400"
                                    autoComplete="username"
                                    isFocused={true}
                                    placeholder="Username"
                                    onChange={(e) => setData('login_id', e.target.value)}
                                />
                            </div>
                            <InputError message={errors.login_id} className="mt-2" />
                        </div>

                        {/* Input Password */}
                        <div>
                            <div className="flex justify-between items-center mb-1">
                                <InputLabel htmlFor="password" value="Kata Sandi" className="text-gray-700 font-semibold" />
                            </div>
                            <div className="relative">
                                <TextInput
                                    id="password"
                                    type={showPassword ? "text" : "password"}
                                    name="password"
                                    value={data.password}
                                    className="block w-full px-4 py-3 rounded-lg border-gray-300 bg-gray-50 focus:bg-white focus:ring-2 focus:ring-[#9A0002] focus:border-[#9A0002] transition-all pr-10 placeholder-gray-400"
                                    autoComplete="current-password"
                                    placeholder="••••••••"
                                    onChange={(e) => setData('password', e.target.value)}
                                />
                                <button
                                    type="button"
                                    onClick={() => setShowPassword(!showPassword)}
                                    className="absolute inset-y-0 right-0 pr-3 flex items-center text-gray-400 hover:text-[#9A0002] transition focus:outline-none"
                                    tabIndex="-1"
                                >
                                    {showPassword ? <FaEyeSlash size={18} /> : <FaEye size={18} />}
                                </button>
                            </div>
                            <InputError message={errors.password} className="mt-2" />
                        </div>

                        {/* Remember Me & Forgot Password */}
                        <div className="flex items-center justify-between">
                            <label className="flex items-center cursor-pointer select-none group">
                                <Checkbox
                                    name="remember"
                                    checked={data.remember}
                                    onChange={(e) => setData('remember', e.target.checked)}
                                    className="text-[#9A0002] focus:ring-[#9A0002] rounded border-gray-300 w-4 h-4"
                                />
                                <span className="ml-2 text-sm text-gray-500 group-hover:text-gray-700 transition">Ingat saya</span>
                            </label>

                            {canResetPassword && (
                                <Link
                                    href={route('password.request')}
                                    className="text-sm text-[#9A0002] hover:text-[#740001] font-semibold transition hover:underline"
                                >
                                    Lupa sandi?
                                </Link>
                            )}
                        </div>

                        {/* Tombol Login */}
                        <PrimaryButton 
                            className={`w-full justify-center py-4 text-sm font-bold tracking-widest uppercase rounded-lg shadow-lg hover:shadow-xl transition-all transform active:scale-[0.99] ${processing ? 'opacity-75 cursor-not-allowed' : ''}`} 
                            disabled={processing}
                            style={{ backgroundColor: '#9A0002' }}
                        >
                            {processing ? (
                                <span className="flex items-center gap-2">Memproses...</span>
                            ) : (
                                <span className="flex items-center gap-2">Masuk Aplikasi <FaArrowRight /></span>
                            )}
                        </PrimaryButton>
                    </form>

                    <div className="mt-8 pt-6 border-t border-gray-100 text-center">
                        <p className="text-xs text-gray-400">
                            &copy; {new Date().getFullYear()} Satria Yudha Pratama, S.Kom.
                        </p>
                    </div>
                </div>
            </div>

            {/* ====================================================================
                KOLOM KANAN: BRANDING SISTEM
                (Clean White dengan Ornamen Halus)
            ==================================================================== */}
            <div className="hidden lg:flex w-1/2 bg-gray-50 border-l border-gray-100 flex-col justify-center items-center p-12 relative overflow-hidden">
                
                {/* Background Pattern Halus (Dot Grid) */}
                <div className="absolute inset-0 opacity-[0.03]" 
                     style={{ backgroundImage: 'radial-gradient(#000 1px, transparent 1px)', backgroundSize: '20px 20px' }}>
                </div>

                {/* Dekorasi Aksen Maroon (Minimalis & Blur) */}
                <div className="absolute top-0 right-0 w-64 h-64 bg-red-50 rounded-full blur-3xl opacity-60 -mr-20 -mt-20"></div>
                <div className="absolute bottom-0 left-0 w-80 h-80 bg-red-50 rounded-full blur-3xl opacity-60 -ml-20 -mb-20"></div>

                <div className="relative z-10 text-center max-w-lg">
                    {/* Logo Besar */}
                    <div className="mb-8 flex justify-center">
                        <img src="/img/logo.png" alt="Logo Besar" className="w-32 h-32 object-contain drop-shadow-sm" />
                    </div>

                    <div className="space-y-4">
                        <h1 className="text-3xl font-extrabold text-gray-900 tracking-tight leading-tight">
                            Sistem Informasi <br/> <span className="text-[#9A0002]">Manajemen Sekolah</span>
                        </h1>
                        <p className="text-gray-500 text-lg leading-relaxed">
                            Platform digital terintegrasi untuk pengelolaan akademik, presensi, dan administrasi yang efisien.
                        </p>
                        
                        <div className="pt-6 flex justify-center gap-2">
                            <span className="h-1 w-12 bg-[#9A0002] rounded-full"></span>
                            <span className="h-1 w-2 bg-gray-300 rounded-full"></span>
                            <span className="h-1 w-2 bg-gray-300 rounded-full"></span>
                        </div>
                    </div>
                </div>

                {/* Footer Info Kanan */}
                <div className="absolute bottom-8 flex items-center gap-2 text-xs text-gray-400 font-medium">
                    <FaLock size={10} />
                    <span>AbsenSAT v1.0</span>
                </div>
            </div>

        </div>
    );
}