import { Link } from '@inertiajs/react';
import { FaSchool } from 'react-icons/fa';

export default function GuestLayout({ children }) {
    return (
        <div className="min-h-screen flex flex-col sm:justify-center items-center pt-6 sm:pt-0 bg-gray-50 relative overflow-hidden">
            
            {/* Background Decoration (Matching Login Page) */}
            <div className="fixed inset-0 z-0 overflow-hidden pointer-events-none">
                <div className="absolute -top-[20%] -left-[10%] w-[50%] h-[50%] rounded-full bg-red-900/5 blur-3xl"></div>
                <div className="absolute top-[30%] -right-[10%] w-[40%] h-[40%] rounded-full bg-blue-900/5 blur-3xl"></div>
            </div>

            <div className="relative z-10 w-full sm:max-w-md flex flex-col items-center mb-6">
                <Link href="/" className="transition-transform hover:scale-105">
                    {/* Menggunakan Icon FontAwesome jika logo tidak load, atau logo PNG */}
                    <div className="w-20 h-20 bg-white rounded-full flex items-center justify-center shadow-lg border border-gray-100 text-[#9A0002]">
                        <img 
                            src="/logo.png" 
                            alt="Logo" 
                            className="w-14 h-14 object-contain" 
                            onError={(e) => {e.target.style.display='none'; e.target.nextSibling.style.display='block'}} 
                        />
                        <FaSchool className="w-10 h-10 hidden" />
                    </div>
                </Link>
                <h2 className="mt-6 text-2xl font-bold text-gray-900 text-center tracking-tight">
                    Yayasan Pendidikan <br/> <span className="text-[#9A0002]">Mabadi'ul Ihsan</span>
                </h2>
                <p className="text-gray-500 text-sm mt-1">Sistem Informasi Akademik</p>
            </div>

            <div className="relative z-10 w-full sm:max-w-md mt-2 px-8 py-8 bg-white shadow-xl shadow-gray-200/50 overflow-hidden sm:rounded-2xl border border-gray-100">
                {children}
            </div>
            
            <div className="relative z-10 mt-8 text-center text-xs text-gray-400 font-medium">
                &copy; {new Date().getFullYear()} IT Division. Secure System.
            </div>
        </div>
    );
}