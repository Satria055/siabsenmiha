import { useState, useEffect } from 'react';
import { Link, usePage } from '@inertiajs/react';
import { getMenus } from '@/Configs/menuConfig';
import ApplicationLogo from '@/Components/ApplicationLogo';
import { FaChevronDown, FaChevronRight } from 'react-icons/fa';

export default function Sidebar({ user, school, className = '' }) {
    const { url } = usePage(); 
    const menus = getMenus(user);

    // State Menu dengan Lazy Initialization (Mencegah Kedipan)
    const [openMenus, setOpenMenus] = useState(() => {
        const initialState = {};
        menus.forEach(menu => {
            if (menu.children) {
                // Auto open jika route anak sedang aktif
                const isChildActive = menu.children.some(child => 
                    route().has(child.route) && route().current(child.route)
                );
                if (isChildActive) initialState[menu.label] = true;
            }
        });
        return initialState;
    });

    // Effect: Update menu saat URL berubah (Navigasi)
    useEffect(() => {
        const newOpenMenus = {};
        let hasChange = false;
        menus.forEach(menu => {
            if (menu.children) {
                const isChildActive = menu.children.some(child => 
                    route().has(child.route) && route().current(child.route)
                );
                // Hanya update jika belum terbuka
                if (isChildActive && !openMenus[menu.label]) {
                    newOpenMenus[menu.label] = true;
                    hasChange = true;
                }
            }
        });
        if (hasChange) setOpenMenus(prev => ({ ...prev, ...newOpenMenus }));
    }, [url]); 

    const toggleMenu = (label) => {
        setOpenMenus(prev => ({ ...prev, [label]: !prev[label] }));
    };

    return (
        <aside className={`w-64 bg-white border-r border-gray-200 min-h-screen flex flex-col ${className}`}>
            
            {/* --- HEADER SIDEBAR --- */}
            <div className="h-16 flex items-center px-6 border-b border-gray-100 bg-white">
                <Link href={route('dashboard')} className="flex items-center gap-3 w-full group">
                    {school?.logo ? (
                        <img src={school.logo} alt="Logo" className="h-8 w-8 object-contain transition-transform group-hover:scale-105" />
                    ) : (
                        <ApplicationLogo className="block h-8 w-8 fill-current text-blue-600 transition-transform group-hover:scale-105" />
                    )}
                    <div className="flex flex-col overflow-hidden">
                        <span className="font-bold text-gray-700 truncate text-sm leading-tight group-hover:text-blue-600 transition-colors" title={school?.name}>
                            {school?.name || "SiAbsen"}
                        </span>
                        <span className="text-[10px] text-gray-400 font-medium">Sistem Akademik</span>
                    </div>
                </Link>
            </div>

            {/* --- USER INFO --- */}
            <div className="p-4 border-b border-gray-100 bg-gray-50">
                <p className="text-sm font-semibold text-gray-800 truncate">{user.name}</p>
                <div className="flex items-center gap-2 mt-1">
                    <span className="text-[10px] text-gray-500 bg-white border border-gray-200 px-2 py-0.5 rounded-full uppercase tracking-wide">
                        {user.role === 'admin_sekolah' ? 'Admin Unit' : user.role.replace('_', ' ')}
                    </span>
                </div>
            </div>

            {/* --- NAVIGATION MENU --- */}
            <nav className="flex-1 overflow-y-auto py-4 px-3 space-y-1 custom-scrollbar">
                {menus.map((menu, index) => {
                    
                    // --- RENDERING DROPDOWN MENU ---
                    if (menu.children) {
                        const isOpen = openMenus[menu.label];
                        // Cek aktif untuk styling parent
                        const isGroupActive = menu.children.some(child => 
                            route().has(child.route) && route().current(child.route)
                        );

                        return (
                            <div key={index} className="mb-1">
                                <button
                                    onClick={() => toggleMenu(menu.label)}
                                    className={`w-full flex items-center justify-between px-4 py-2.5 text-sm font-medium rounded-lg transition-all duration-200
                                        ${isGroupActive ? 'text-blue-700 bg-blue-50' : 'text-gray-600 hover:bg-gray-100'}
                                    `}
                                >
                                    <div className="flex items-center gap-3">
                                        <span className={`text-lg ${isGroupActive ? 'text-blue-600' : 'text-gray-400'}`}>{menu.icon}</span>
                                        <span>{menu.label}</span>
                                    </div>
                                    <span className={`text-xs text-gray-400 transition-transform duration-200 ${isOpen ? 'rotate-180' : ''}`}>
                                        <FaChevronDown />
                                    </span>
                                </button>

                                {/* Sub-Menu Container dengan Animasi Height (Opsional, pakai CSS biasa dulu) */}
                                {isOpen && (
                                    <div className="mt-1 space-y-0.5 relative before:absolute before:left-[22px] before:top-0 before:bottom-0 before:w-px before:bg-gray-200">
                                        {menu.children.map((child, cIndex) => {
                                            const isActive = route().has(child.route) && route().current(child.route);
                                            return (
                                                <Link
                                                    key={cIndex}
                                                    href={route(child.route)}
                                                    className={`flex items-center gap-3 pl-10 pr-4 py-2 text-sm transition-colors duration-200 relative
                                                        ${isActive 
                                                            ? 'text-blue-600 font-semibold bg-blue-50/50' 
                                                            : 'text-gray-500 hover:text-gray-900 hover:bg-gray-100'
                                                        }
                                                    `}
                                                >
                                                    {/* Dot indicator */}
                                                    {isActive && <span className="absolute left-[20px] top-1/2 -translate-y-1/2 w-1.5 h-1.5 rounded-full bg-blue-600"></span>}
                                                    {child.label}
                                                </Link>
                                            );
                                        })}
                                    </div>
                                )}
                            </div>
                        );
                    } 
                    
                    // --- RENDERING SINGLE MENU ---
                    else {
                        const isRouteExists = route().has(menu.route);
                        const isActive = isRouteExists && route().current(menu.route);

                        return (
                            <Link
                                key={index}
                                href={isRouteExists ? route(menu.route) : '#'}
                                className={`flex items-center gap-3 px-4 py-2.5 text-sm font-medium rounded-lg transition-colors duration-200 mb-1
                                    ${isActive 
                                        ? 'bg-blue-600 text-white shadow-md shadow-blue-200' 
                                        : 'text-gray-600 hover:bg-gray-100 hover:text-gray-900'
                                    }`}
                            >
                                <span className={`text-lg ${isActive ? 'text-white' : 'text-gray-400'}`}>{menu.icon}</span>
                                {menu.label}
                            </Link>
                        );
                    }
                })}
            </nav>

            {/* --- FOOTER LOGOUT --- */}
            <div className="p-4 border-t border-gray-200">
                 <Link
                    href={route('logout')}
                    method="post"
                    as="button"
                    className="flex w-full items-center justify-center gap-2 px-4 py-2 text-sm font-medium text-red-600 bg-red-50 hover:bg-red-100 rounded-lg transition-colors duration-200"
                >
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
                    </svg>
                    Sign Out
                </Link>
            </div>
        </aside>
    );
}