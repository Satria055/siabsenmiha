import Modal from '@/Components/Modal';
import SecondaryButton from '@/Components/SecondaryButton';
import PrimaryButton from '@/Components/PrimaryButton';
import InputLabel from '@/Components/InputLabel';
import InputError from '@/Components/InputError';
import { useForm, usePage } from '@inertiajs/react';
import { useState } from 'react';
import { FaFileExcel, FaDownload, FaBuilding } from 'react-icons/fa';

export default function ImportModal({ show, onClose, title, routeName, schools, isYayasan, sampleLink }) {
    // [FIX] Ambil data user login untuk menampilkan nama sekolah (UX)
    const { auth } = usePage().props;
    
    const { data, setData, post, processing, errors, reset, clearErrors } = useForm({
        file: null,
        school_id: ''
    });

    const submit = (e) => {
        e.preventDefault();
        post(route(routeName), {
            onSuccess: () => {
                reset();
                onClose();
            }
        });
    };

    return (
        <Modal show={show} onClose={onClose}>
            <div className="p-6">
                <h2 className="text-lg font-medium text-gray-900 border-b pb-2 mb-4">{title}</h2>
                
                <form onSubmit={submit} className="space-y-4">
                    
                    {/* LOGIK PILIH SEKOLAH */}
                    <div>
                        <InputLabel value="Tujuan Import Sekolah" />
                        {isYayasan ? (
                            // Jika Yayasan: Wajib Pilih Dropdown
                            <>
                                <select 
                                    className="w-full border-gray-300 rounded mt-1 shadow-sm text-sm focus:ring-indigo-500"
                                    value={data.school_id} 
                                    onChange={e => setData('school_id', e.target.value)}
                                    required
                                >
                                    <option value="">-- Pilih Sekolah Target --</option>
                                    {schools.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
                                </select>
                                <InputError message={errors.school_id} className="mt-1" />
                            </>
                        ) : (
                            // Jika Admin Sekolah: Tampilkan Read-Only (Informasi)
                            <div className="mt-1 w-full p-2 bg-gray-100 border border-gray-300 rounded text-gray-600 text-sm font-bold flex items-center gap-2">
                                <FaBuilding className="text-gray-400" />
                                {auth.user.school?.name || 'Sekolah Anda'}
                            </div>
                        )}
                    </div>

                    <div className="bg-blue-50 p-4 rounded border border-blue-100">
                        <InputLabel value="Pilih File Excel (.xlsx / .csv)" className="mb-2"/>
                        <input 
                            type="file" 
                            className="block w-full text-sm text-slate-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-blue-100 file:text-blue-700 hover:file:bg-blue-200"
                            accept=".xlsx, .xls, .csv"
                            onChange={e => setData('file', e.target.files[0])}
                            required
                        />
                        <InputError message={errors.file} className="mt-1" />
                    </div>

                    <div className="text-xs text-gray-500 flex items-center gap-1">
                        <FaDownload />
                        <a href={sampleLink || '#'} className="underline hover:text-blue-600" target="_blank" rel="noreferrer">
                            Download Template Excel
                        </a>
                    </div>

                    <div className="mt-6 flex justify-end gap-3 border-t pt-4">
                        <SecondaryButton onClick={onClose}>Batal</SecondaryButton>
                        <PrimaryButton disabled={processing} className="bg-green-600 hover:bg-green-700">
                            {processing ? 'Mengimport...' : 'Import Data'}
                        </PrimaryButton>
                    </div>
                </form>
            </div>
        </Modal>
    );
}