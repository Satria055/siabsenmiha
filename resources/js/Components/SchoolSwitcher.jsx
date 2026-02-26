import { useState } from 'react';
import { usePage, router } from '@inertiajs/react';
import { FaBuilding, FaChevronDown, FaCheck, FaExchangeAlt, FaUserShield, FaSpinner } from 'react-icons/fa';

export default function SchoolSwitcher() {
    const { auth } = usePage().props;
    const { user, school, accessible_schools } = auth || {}; // Safety destructuring

    const [isOpen, setIsOpen] = useState(false);
    const [isLoading, setIsLoading] = useState(false);

    // Guard: Jika user belum load
    if (!user) return null;

    // --- 1. LOGIKA YAYASAN (Badge Statis) ---
    // Yayasan punya akses penuh ("God Mode"), tidak perlu switch context via dropdown
    // karena mereka menggunakan filter di dalam tabel.
    if (user.role === 'yayasan') {
        return (
            <div className="flex items-center gap-3 px-4 py-2 rounded-full border border-purple-200 bg-purple-50 text-purple-700 shadow-sm cursor-default select-none">
                <div className="bg-purple-200 p-1.5 rounded-full">
                    <FaUserShield className="text-xs text-purple-700" />
                </div>
                <div className="hidden sm:flex flex-col items-start leading-tight">
                    <span className="text-[10px] text-purple-400 font-bold uppercase tracking-wider">Akses Penuh</span>
                    <span className="font-semibold text-sm">Administrator Yayasan</span>
                </div>
            </div>
        );
    }

    // --- 2. LOGIKA SINGLE SCHOOL (Badge Statis) ---
    // Jika hanya punya akses ke 1 sekolah, tidak perlu dropdown
    if (!accessible_schools || accessible_schools.length <= 1) {
        return (
            <div className="flex items-center gap-2 text-gray-600 bg-gray-100 px-3 py-1.5 rounded-full text-sm font-medium border border-gray-200 cursor-default select-none">
                <FaBuilding className="text-gray-400" />
                <span className="max-w-[150px] truncate">{school?.name || 'Unit Sekolah'}</span>
            </div>
        );
    }

    // --- 3. LOGIKA MULTI-UNIT / GURU TERBANG (Dropdown) ---
    
    const handleSwitch = (schoolId) => {
        // Cegah switch ke sekolah yang sama
        if (school?.id === schoolId) {
            setIsOpen(false);
            return;
        }

        setIsLoading(true);
        router.post(route('school.switch'), { school_id: schoolId }, {
            onSuccess: () => setIsOpen(false),
            onFinish: () => setIsLoading(false),
            preserveScroll: true
        });
    };

    return (
        <div className="relative">
            {/* --- TRIGGER BUTTON --- */}
            <button 
                onClick={() => !isLoading && setIsOpen(!isOpen)}
                disabled={isLoading}
                className={`
                    flex items-center gap-3 px-4 py-2 rounded-full border transition-all duration-200 outline-none
                    ${isOpen 
                        ? 'bg-blue-50 border-blue-200 text-blue-700 ring-2 ring-blue-100' 
                        : 'bg-white border-gray-200 text-gray-700 hover:bg-gray-50 shadow-sm'
                    }
                    ${isLoading ? 'opacity-70 cursor-wait' : ''}
                `}
            >
                <div className={`p-1.5 rounded-full ${isOpen ? 'bg-blue-100' : 'bg-gray-100'}`}>
                    {isLoading ? (
                        <FaSpinner className="text-xs animate-spin text-blue-600" />
                    ) : (
                        <FaExchangeAlt className={`text-xs ${isOpen ? 'text-blue-600' : 'text-gray-500'}`} />
                    )}
                </div>
                
                <div className="hidden sm:flex flex-col items-start leading-tight">
                    <span className="text-[10px] text-gray-400 font-bold uppercase tracking-wider">Unit Aktif</span>
                    <span className="font-semibold text-sm max-w-[120px] lg:max-w-[150px] truncate text-left">
                        {school?.name}
                    </span>
                </div>

                <FaChevronDown className={`text-xs ml-2 transition-transform duration-200 ${isOpen ? 'rotate-180 text-blue-500' : 'text-gray-400'}`} />
            </button>

            {/* --- DROPDOWN MENU --- */}
            {isOpen && (
                <>
                    {/* Backdrop Click Outside */}
                    <div className="fixed inset-0 z-40 cursor-default" onClick={() => setIsOpen(false)}></div>
                    
                    {/* Content */}
                    <div className="absolute right-0 mt-2 w-72 bg-white rounded-xl shadow-xl border border-gray-100 z-50 overflow-hidden animate-fade-in-up">
                        <div className="bg-gray-50 px-4 py-2 border-b border-gray-100">
                            <p className="text-[10px] font-bold text-gray-500 uppercase tracking-wider">Pilih Unit Sekolah</p>
                        </div>
                        
                        <div className="max-h-[300px] overflow-y-auto py-1 custom-scrollbar">
                            {accessible_schools.map((s) => {
                                const isActive = school?.id === s.id;
                                return (
                                    <button
                                        key={s.id}
                                        onClick={() => handleSwitch(s.id)}
                                        disabled={isLoading}
                                        className={`w-full text-left px-4 py-3 flex items-center justify-between group transition-colors border-b border-gray-50 last:border-0
                                            ${isActive ? 'bg-blue-50/50 cursor-default' : 'hover:bg-gray-50 cursor-pointer'}
                                        `}
                                    >
                                        <div className="flex items-center gap-3 overflow-hidden">
                                            {/* Logo / Icon */}
                                            <div className={`
                                                w-8 h-8 rounded-lg flex items-center justify-center shrink-0 border
                                                ${isActive ? 'bg-white border-blue-200 shadow-sm' : 'bg-gray-100 border-gray-200'}
                                            `}>
                                                {s.logo ? (
                                                     <img src={`/storage/${s.logo}`} className="w-5 h-5 object-contain" alt="Logo" />
                                                ) : (
                                                    <FaBuilding className={isActive ? 'text-blue-500' : 'text-gray-400'} />
                                                )}
                                            </div>
                                            
                                            {/* Nama Sekolah */}
                                            <div className="flex flex-col truncate">
                                                <span className={`text-sm font-medium truncate ${isActive ? 'text-blue-700' : 'text-gray-700'}`}>
                                                    {s.name}
                                                </span>
                                            </div>
                                        </div>
                                        
                                        {/* Indikator Aktif */}
                                        {isActive && <FaCheck className="text-blue-600 shrink-0 text-sm" />}
                                    </button>
                                );
                            })}
                        </div>
                    </div>
                </>
            )}
        </div>
    );
}