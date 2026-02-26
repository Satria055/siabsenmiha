import { useState, useEffect } from 'react';
import Sidebar from '@/Components/Sidebar';
import SchoolSwitcher from '@/Components/SchoolSwitcher'; 
import { usePage, router, Link } from '@inertiajs/react';
import { FaBars, FaCheckCircle, FaTimes, FaBell, FaCheckDouble } from 'react-icons/fa';

export default function Authenticated({ header, children }) {
    const { auth, flash = {} } = usePage().props;
    
    // [MODIFIED] Merge is_homeroom ke dalam user object agar bisa dibaca oleh Sidebar/MenuConfig
    const user = auth.user 
        ? { ...auth.user, is_homeroom: auth.is_homeroom } 
        : null;

    const school = auth.school; 
    
    const notifications = auth.notification_list || auth.notifications || []; 
    
    const unreadCount = auth.unread_count !== undefined 
        ? auth.unread_count 
        : notifications.filter(n => !n.read_at).length;

    const [showingSidebar, setShowingSidebar] = useState(false);
    const [showFlash, setShowFlash] = useState(false);
    const [showNotifDropdown, setShowNotifDropdown] = useState(false);

    useEffect(() => {
        if (flash?.message) {
            setShowFlash(true);
            const timer = setTimeout(() => setShowFlash(false), 3000);
            return () => clearTimeout(timer);
        }
    }, [flash]);

    const toggleNotificationDropdown = () => {
        setShowNotifDropdown(!showNotifDropdown);
    };

    const markAllAsRead = () => {
        router.post(route('notifications.markRead'), {}, {
            preserveScroll: true,
            onSuccess: () => {
                // Optional action
            }
        });
    };

    return (
        <div className="min-h-screen bg-gray-50 flex font-sans">
            
            {/* SIDEBAR - Menerima user yang sudah ada flag is_homeroom */}
            <div className="hidden md:block fixed inset-y-0 left-0 z-30 shadow-sm">
                 <Sidebar user={user} school={school} />
            </div>
            
            <div 
                className={`md:hidden fixed inset-0 z-40 bg-gray-900/50 backdrop-blur-sm transition-opacity ${showingSidebar ? 'opacity-100' : 'opacity-0 pointer-events-none'}`} 
                onClick={() => setShowingSidebar(false)}
            ></div>
            <div className={`md:hidden fixed inset-y-0 left-0 z-50 w-64 bg-white shadow-xl transition-transform duration-300 transform ${showingSidebar ? 'translate-x-0' : '-translate-x-full'}`}>
                <Sidebar user={user} school={school} />
            </div>

            {/* MAIN CONTENT */}
            <div className="flex-1 flex flex-col md:ml-64 min-h-screen transition-all duration-300">
                
                <nav className="bg-white border-b border-gray-200 h-16 sticky top-0 z-20 px-4 sm:px-6 flex items-center justify-between shadow-sm">
                    <div className="flex items-center gap-4">
                        <button onClick={() => setShowingSidebar(true)} className="md:hidden text-gray-500 hover:text-gray-700 focus:outline-none">
                            <FaBars className="text-xl" />
                        </button>
                        {header && <div className="hidden sm:block">{header}</div>}
                    </div>

                    <div className="flex items-center gap-4">
                        <SchoolSwitcher />
                        <div className="h-6 w-px bg-gray-200 hidden sm:block"></div>

                        {/* Notification System */}
                        <div className="relative">
                            <button 
                                onClick={toggleNotificationDropdown}
                                className="text-gray-400 hover:text-indigo-600 relative p-1 transition-colors focus:outline-none"
                            >
                                <FaBell className="text-xl" />
                                {unreadCount > 0 && (
                                    <span className="absolute -top-1 -right-1 flex h-4 w-4 items-center justify-center rounded-full bg-red-500 text-[9px] font-bold text-white border-2 border-white animate-pulse">
                                        {unreadCount}
                                    </span>
                                )}
                            </button>

                            {showNotifDropdown && (
                                <div className="absolute right-0 mt-3 w-80 bg-white rounded-xl shadow-xl border border-gray-100 py-2 z-50 origin-top-right ring-1 ring-black ring-opacity-5">
                                    <div className="px-4 py-3 border-b border-gray-50 flex justify-between items-center bg-gray-50/50">
                                        <h3 className="font-bold text-gray-700 text-sm">Notifikasi</h3>
                                        {unreadCount > 0 && (
                                            <button 
                                                onClick={markAllAsRead}
                                                className="text-xs text-indigo-600 font-bold hover:underline flex items-center gap-1"
                                            >
                                                <FaCheckDouble /> Tandai Dibaca
                                            </button>
                                        )}
                                    </div>
                                    
                                    <div className="max-h-80 overflow-y-auto">
                                        {notifications.length > 0 ? (
                                            notifications.map((notif) => (
                                                <div 
                                                    key={notif.id} 
                                                    className={`px-4 py-3 hover:bg-gray-50 transition border-b border-gray-50 last:border-0 ${!notif.read_at ? 'bg-indigo-50/30' : ''}`}
                                                >
                                                    <a href={notif.data.url} className="block group">
                                                        <div className="flex justify-between items-start">
                                                            <p className={`text-sm ${!notif.read_at ? 'font-bold text-gray-900' : 'font-medium text-gray-600'} group-hover:text-indigo-600 transition-colors`}>
                                                                {notif.data.title}
                                                            </p>
                                                            {!notif.read_at && <span className="w-2 h-2 bg-indigo-500 rounded-full mt-1.5 flex-shrink-0"></span>}
                                                        </div>
                                                        <p className="text-xs text-gray-500 mt-1 line-clamp-2">
                                                            {notif.data.message}
                                                        </p>
                                                        <p className="text-[10px] text-gray-400 mt-2 text-right font-mono">
                                                            {notif.created_at_human || notif.created_at}
                                                        </p>
                                                    </a>
                                                </div>
                                            ))
                                        ) : (
                                            <div className="px-4 py-8 text-center text-gray-400 text-sm italic">
                                                Tidak ada notifikasi baru.
                                            </div>
                                        )}
                                    </div>
                                </div>
                            )}
                        </div>

                        <div className="flex items-center gap-2">
                           <div className="w-8 h-8 rounded-full bg-blue-100 flex items-center justify-center text-blue-600 font-bold text-xs border border-blue-200">
                                {user?.name?.charAt(0)}
                           </div>
                        </div>
                    </div>
                </nav>

                {showFlash && flash?.message && (
                    <div className="max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 mt-4">
                        <div className="bg-green-50 border border-green-200 text-green-700 px-4 py-3 rounded-lg flex items-center justify-between shadow-sm animate-fade-in-down">
                            <div className="flex items-center gap-3">
                                <FaCheckCircle className="text-green-500 text-lg" />
                                <span className="text-sm font-medium">{flash.message}</span>
                            </div>
                            <button onClick={() => setShowFlash(false)} className="text-green-400 hover:text-green-600">
                                <FaTimes />
                            </button>
                        </div>
                    </div>
                )}

                <main className="flex-1 p-4 sm:p-6 lg:p-8">
                    {children}
                </main>
            </div>
        </div>
    );
}