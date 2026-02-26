import React from 'react';
import { Link } from '@inertiajs/react';
import { FaChevronLeft, FaChevronRight } from 'react-icons/fa';

export default function Pagination({ links = [] }) {
    // Sembunyikan jika hanya ada 1 halaman (biasanya links.length = 3 itu: prev, 1, next)
    if (links.length <= 3) return null;

    // Helper: Ubah label teks menjadi Icon
    const renderLabel = (label) => {
        if (label.includes('Previous') || label.includes('pagination.previous') || label.includes('&laquo;')) {
            return <FaChevronLeft size={12} />;
        }
        if (label.includes('Next') || label.includes('pagination.next') || label.includes('&raquo;')) {
            return <FaChevronRight size={12} />;
        }
        // Bersihkan HTML entity jika ada angka (misal &nbsp;1&nbsp;)
        return <span dangerouslySetInnerHTML={{ __html: label }}></span>;
    };

    return (
        <div className="flex flex-wrap justify-center gap-1 mt-6">
            {links.map((link, key) => {
                // Styling dasar
                const baseClasses = "mb-1 mr-1 px-3 py-2 text-sm leading-4 border rounded flex items-center justify-center transition-colors duration-200";
                
                // Styling aktif/non-aktif
                const activeClasses = link.active 
                    ? "bg-indigo-600 text-white border-indigo-600" 
                    : "bg-white text-gray-700 hover:bg-gray-100 focus:border-indigo-500 focus:text-indigo-500";
                
                const disabledClasses = "text-gray-400 border-gray-200 bg-gray-50 cursor-not-allowed opacity-60";

                return link.url === null ? (
                    <div key={key} className={`${baseClasses} ${disabledClasses}`}>
                        {renderLabel(link.label)}
                    </div>
                ) : (
                    <Link key={key} href={link.url} className={`${baseClasses} ${activeClasses}`}>
                        {renderLabel(link.label)}
                    </Link>
                );
            })}
        </div>
    );
}