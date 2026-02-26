import React from 'react';
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head } from '@inertiajs/react';
import { FaUserTimes } from 'react-icons/fa';

export default function HomeroomEmptyState({ message }) {
    return (
        <AuthenticatedLayout header={<h2 className="font-semibold text-xl text-gray-800">Dashboard Wali Kelas</h2>}>
            <Head title="Bukan Wali Kelas" />

            <div className="py-12">
                <div className="max-w-7xl mx-auto sm:px-6 lg:px-8">
                    <div className="bg-white overflow-hidden shadow-sm sm:rounded-lg p-12 text-center flex flex-col items-center justify-center min-h-[400px]">
                        <div className="bg-red-50 p-4 rounded-full mb-4">
                            <FaUserTimes className="text-red-400 text-4xl" />
                        </div>
                        <h3 className="text-xl font-bold text-gray-800 mb-2">Akses Terbatas</h3>
                        <p className="text-gray-500 max-w-md">{message}</p>
                    </div>
                </div>
            </div>
        </AuthenticatedLayout>
    );
}