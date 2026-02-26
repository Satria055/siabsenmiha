import { useState } from 'react';
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, useForm, usePage } from '@inertiajs/react';
import InputLabel from '@/Components/InputLabel';
import TextInput from '@/Components/TextInput';
import InputError from '@/Components/InputError';
import PrimaryButton from '@/Components/PrimaryButton';
import Swal from 'sweetalert2';
import Select from 'react-select'; 
import { 
    FaInfoCircle, FaSave, FaUserClock, FaCalendarDay, 
    FaClock, FaStickyNote, FaUserTie 
} from 'react-icons/fa';

export default function AttendanceManual({ employees }) {
    const { flash } = usePage().props;

    const { data, setData, post, processing, errors, reset } = useForm({
        user_id: '',
        date: new Date().toISOString().split('T')[0], 
        check_in_time: '07:00', 
        check_out_time: '',
        note: ''
    });

    // Transform Data Pegawai ke Format React-Select
    const employeeOptions = employees.map(emp => ({
        value: emp.id,
        label: `${emp.name} (${emp.nipy || '-'})`
    }));

    const selectedOption = employeeOptions.find(opt => opt.value === data.user_id) || null;

    const submit = (e) => {
        e.preventDefault();
        
        Swal.fire({
            title: 'Simpan Absensi Manual?',
            text: "Data akan disimpan dan menggantikan data presensi yang sudah ada pada tanggal tersebut.",
            icon: 'warning',
            showCancelButton: true,
            confirmButtonColor: '#3085d6',
            cancelButtonColor: '#d33',
            confirmButtonText: 'Ya, Simpan',
            cancelButtonText: 'Batal'
        }).then((result) => {
            if (result.isConfirmed) {
                post(route('attendance.manual.store'), {
                    onSuccess: () => {
                        Swal.fire('Berhasil!', 'Data absensi tersimpan.', 'success');
                        setData(prev => ({ ...prev, user_id: '', note: '' })); // Reset sebagian
                    }
                });
            }
        });
    };

    // Custom Style untuk React-Select agar sesuai tema Tailwind
    const customStyles = {
        control: (base, state) => ({
            ...base,
            borderColor: state.isFocused ? '#6366f1' : '#d1d5db',
            borderRadius: '0.375rem',
            padding: '2px',
            boxShadow: state.isFocused ? '0 0 0 1px #6366f1' : null,
            '&:hover': { borderColor: '#6366f1' }
        })
    };

    return (
        <AuthenticatedLayout
            header={<h2 className="font-semibold text-xl text-gray-800 leading-tight">Input Absensi Manual</h2>}
        >
            <Head title="Absensi Manual" />

            <div className="space-y-6 mt-6">
                
                {/* 1. INFO BANNER */}
                <div className="bg-yellow-50 border-l-4 border-yellow-400 p-4 rounded-r-lg flex items-start gap-3 shadow-sm">
                    <FaInfoCircle className="text-yellow-500 mt-1 text-lg flex-shrink-0" />
                    <div>
                        <h4 className="font-bold text-yellow-800">Mode Input Administrator</h4>
                        <p className="text-sm text-yellow-700 mt-1">
                            Fitur ini digunakan untuk menginput data kehadiran pegawai yang terkendala teknis (HP Rusak, Lupa Absen, atau Listrik Mati). 
                            Pastikan data yang dimasukkan valid.
                        </p>
                    </div>
                </div>

                {/* 2. FORM CARD */}
                <div className="bg-white overflow-hidden shadow-sm sm:rounded-lg border border-gray-100">
                    
                    {/* Header Card */}
                    <div className="px-6 py-4 border-b border-gray-100 bg-gray-50 flex items-center gap-2">
                        <FaUserClock className="text-indigo-600 text-lg" />
                        <h3 className="text-lg font-bold text-gray-800">Formulir Presensi Manual</h3>
                    </div>

                    <div className="p-6">
                        <form onSubmit={submit}>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                
                                {/* KOLOM KIRI: IDENTITAS & TANGGAL */}
                                <div className="space-y-6">
                                    {/* Select Pegawai */}
                                    <div>
                                        <InputLabel value="Pilih Pegawai" className="mb-2 flex items-center gap-2" />
                                        <div className="relative">
                                            <Select
                                                options={employeeOptions}
                                                value={selectedOption}
                                                onChange={(option) => setData('user_id', option ? option.value : '')}
                                                placeholder="Ketik Nama Pegawai..."
                                                isClearable
                                                isSearchable
                                                styles={customStyles}
                                                className="block w-full"
                                            />
                                        </div>
                                        <InputError message={errors.user_id} className="mt-2" />
                                    </div>

                                    {/* Tanggal */}
                                    <div>
                                        <InputLabel value="Tanggal Kehadiran" className="mb-2" />
                                        <div className="relative">
                                            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                                                <FaCalendarDay className="text-gray-400" />
                                            </div>
                                            <TextInput
                                                type="date"
                                                className="pl-10 block w-full border-gray-300 focus:border-indigo-500 focus:ring-indigo-500 rounded-md shadow-sm"
                                                value={data.date}
                                                onChange={(e) => setData('date', e.target.value)}
                                                required
                                            />
                                        </div>
                                        <InputError message={errors.date} className="mt-2" />
                                    </div>
                                </div>

                                {/* KOLOM KANAN: WAKTU & CATATAN */}
                                <div className="space-y-6">
                                    <div className="grid grid-cols-2 gap-4">
                                        {/* Jam Masuk */}
                                        <div>
                                            <InputLabel value="Jam Masuk" className="mb-2 text-green-700" />
                                            <div className="relative">
                                                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                                                    <FaClock className="text-green-500" />
                                                </div>
                                                <TextInput
                                                    type="time"
                                                    className="pl-10 block w-full border-green-300 focus:border-green-500 focus:ring-green-500 rounded-md shadow-sm bg-green-50/30"
                                                    value={data.check_in_time}
                                                    onChange={(e) => setData('check_in_time', e.target.value)}
                                                    required
                                                />
                                            </div>
                                            <InputError message={errors.check_in_time} className="mt-2" />
                                        </div>

                                        {/* Jam Pulang */}
                                        <div>
                                            <InputLabel value="Jam Pulang" className="mb-2 text-red-700" />
                                            <div className="relative">
                                                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                                                    <FaClock className="text-red-500" />
                                                </div>
                                                <TextInput
                                                    type="time"
                                                    className="pl-10 block w-full border-red-300 focus:border-red-500 focus:ring-red-500 rounded-md shadow-sm bg-red-50/30"
                                                    value={data.check_out_time}
                                                    onChange={(e) => setData('check_out_time', e.target.value)}
                                                />
                                            </div>
                                            <InputError message={errors.check_out_time} className="mt-2" />
                                        </div>
                                    </div>

                                    {/* Catatan */}
                                    <div>
                                        <InputLabel value="Catatan / Alasan" className="mb-2" />
                                        <div className="relative">
                                            <div className="absolute top-3 left-3 pointer-events-none">
                                                <FaStickyNote className="text-gray-400" />
                                            </div>
                                            <textarea
                                                className="pl-10 block w-full border-gray-300 focus:border-indigo-500 focus:ring-indigo-500 rounded-md shadow-sm"
                                                rows="3"
                                                value={data.note}
                                                onChange={(e) => setData('note', e.target.value)}
                                                placeholder="Contoh: Pegawai lupa bawa HP / Absen via Admin"
                                            ></textarea>
                                        </div>
                                        <InputError message={errors.note} className="mt-2" />
                                    </div>
                                </div>
                            </div>

                            {/* FOOTER ACTIONS */}
                            <div className="flex items-center justify-end mt-8 pt-6 border-t border-gray-100">
                                <PrimaryButton disabled={processing} className="gap-2 px-6 py-2.5">
                                    <FaSave /> Simpan Data Manual
                                </PrimaryButton>
                            </div>
                        </form>
                    </div>
                </div>
            </div>
        </AuthenticatedLayout>
    );
}