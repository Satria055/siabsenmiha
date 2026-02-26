import React from 'react';
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, useForm, Link } from '@inertiajs/react';
import InputLabel from '@/Components/InputLabel';
import TextInput from '@/Components/TextInput';
import InputError from '@/Components/InputError';
import PrimaryButton from '@/Components/PrimaryButton';
import SecondaryButton from '@/Components/SecondaryButton';
import { FaSave, FaArrowLeft, FaMapMarkerAlt, FaClock, FaBuilding, FaCrosshairs } from 'react-icons/fa';
import Swal from 'sweetalert2';

export default function SchoolEdit({ school }) {
    const { data, setData, post, processing, errors } = useForm({
        name: school.name,
        level: school.level,
        address: school.address || '',
        latitude: school.latitude || '',
        longitude: school.longitude || '',
        radius_meters: school.radius_meters || 50,
        start_time: school.start_time ? school.start_time.substring(0,5) : '07:00',
        end_time: school.end_time ? school.end_time.substring(0,5) : '14:00',
        late_tolerance_minutes: school.late_tolerance_minutes || 15,
        logo: null,
        _method: 'PUT'
    });

    const getCurrentLocation = () => {
        if (navigator.geolocation) {
            navigator.geolocation.getCurrentPosition(
                (position) => {
                    setData(prev => ({
                        ...prev,
                        latitude: position.coords.latitude,
                        longitude: position.coords.longitude
                    }));
                    Swal.fire({ icon: 'success', title: 'Lokasi Ditemukan', timer: 1000, showConfirmButton: false });
                },
                () => Swal.fire('Error', 'Gagal mengambil lokasi GPS.', 'error')
            );
        } else {
            Swal.fire('Error', 'Browser tidak mendukung Geolocation.', 'error');
        }
    };

    const submit = (e) => {
        e.preventDefault();
        post(route('schools.update', school.id), {
            onSuccess: () => Swal.fire('Sukses', 'Data sekolah berhasil diperbarui', 'success')
        });
    };

    return (
        <AuthenticatedLayout header={<h2 className="font-semibold text-xl text-gray-800">Detail & Pengaturan Sekolah</h2>}>
            <Head title={`Edit ${school.name}`} />

            <div className="max-w-7xl mx-auto py-6 sm:px-6 lg:px-8">
                
                <div className="mb-6">
                    <Link href={route('dashboard')} className="text-gray-500 hover:text-indigo-600 flex items-center gap-2 text-sm font-bold transition">
                        <FaArrowLeft /> Kembali ke Dashboard
                    </Link>
                </div>

                <div className="bg-white overflow-hidden shadow-sm sm:rounded-lg border border-gray-200">
                    <form onSubmit={submit} className="p-6 md:p-8">
                        
                        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                            
                            {/* KOLOM KIRI: Identitas */}
                            <div className="lg:col-span-1 space-y-6">
                                <h3 className="text-lg font-bold text-gray-800 border-b pb-2 flex items-center gap-2">
                                    <FaBuilding className="text-indigo-600"/> Identitas Sekolah
                                </h3>
                                
                                <div className="flex justify-center mb-6">
                                    <div className="w-32 h-32 bg-gray-100 rounded-full flex items-center justify-center border-4 border-indigo-50 overflow-hidden relative group">
                                        {data.logo ? (
                                            <div className="text-xs text-center text-green-600 font-bold p-2">Logo Baru Terpilih</div>
                                        ) : school.logo ? (
                                            <img src={`/storage/${school.logo}`} alt="Logo" className="w-full h-full object-cover" />
                                        ) : (
                                            <FaBuilding className="text-4xl text-gray-300" />
                                        )}
                                        <label className="absolute inset-0 bg-black/50 flex flex-col items-center justify-center opacity-0 group-hover:opacity-100 transition cursor-pointer text-white text-xs font-bold">
                                            <span>Ganti Logo</span>
                                            <input type="file" className="hidden" onChange={e => setData('logo', e.target.files[0])} accept="image/*"/>
                                        </label>
                                    </div>
                                    <InputError message={errors.logo} className="text-center mt-2" />
                                </div>

                                <div>
                                    <InputLabel value="Nama Sekolah" />
                                    <TextInput value={data.name} onChange={e => setData('name', e.target.value)} className="w-full mt-1" />
                                    <InputError message={errors.name} />
                                </div>

                                <div>
                                    <InputLabel value="Jenjang" />
                                    <select className="w-full mt-1 border-gray-300 rounded-md shadow-sm focus:border-indigo-500 focus:ring-indigo-500" value={data.level} onChange={e => setData('level', e.target.value)}>
                                        <option value="yayasan">Yayasan</option>
                                        <option value="tk">TK</option>
                                        <option value="sd">SD / MI</option>
                                        <option value="smp">SMP / MTs</option>
                                        <option value="sma">SMA / MA</option>
                                        <option value="smk">SMK</option>
                                        <option value="md">Madin</option>
                                        <option value="pondok">Pondok</option>
                                    </select>
                                </div>

                                <div>
                                    <InputLabel value="Alamat Lengkap" />
                                    <textarea className="w-full mt-1 border-gray-300 rounded-md shadow-sm focus:border-indigo-500 focus:ring-indigo-500 text-sm" rows="3" value={data.address} onChange={e => setData('address', e.target.value)}></textarea>
                                </div>
                            </div>

                            {/* KOLOM KANAN: Teknis */}
                            <div className="lg:col-span-2 space-y-8">
                                
                                {/* 1. Aturan Jam */}
                                <div className="bg-orange-50 p-5 rounded-xl border border-orange-100">
                                    <h3 className="text-sm font-bold text-orange-800 uppercase mb-4 flex items-center gap-2">
                                        <FaClock/> Pengaturan Jam Absensi
                                    </h3>
                                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                                        <div>
                                            <InputLabel value="Jam Masuk (Awal Scan)" />
                                            <TextInput type="time" className="w-full mt-1" value={data.start_time} onChange={e => setData('start_time', e.target.value)} />
                                        </div>
                                        <div>
                                            <InputLabel value="Jam Pulang (Akhir)" />
                                            <TextInput type="time" className="w-full mt-1" value={data.end_time} onChange={e => setData('end_time', e.target.value)} />
                                        </div>
                                        <div>
                                            <InputLabel value="Toleransi Terlambat (Menit)" />
                                            <TextInput type="number" className="w-full mt-1" value={data.late_tolerance_minutes} onChange={e => setData('late_tolerance_minutes', e.target.value)} />
                                        </div>
                                    </div>
                                    <p className="text-xs text-orange-600 mt-2 italic">* Siswa yang scan lewat dari (Jam Masuk + Toleransi) akan dianggap TERLAMBAT.</p>
                                </div>

                                {/* 2. Aturan Lokasi */}
                                <div className="bg-blue-50 p-5 rounded-xl border border-blue-100">
                                    <div className="flex justify-between items-center mb-4">
                                        <h3 className="text-sm font-bold text-blue-800 uppercase flex items-center gap-2">
                                            <FaMapMarkerAlt/> Titik Koordinat Sekolah
                                        </h3>
                                        <button type="button" onClick={getCurrentLocation} className="text-xs bg-blue-600 text-white px-3 py-1.5 rounded shadow hover:bg-blue-700 flex items-center gap-1 transition">
                                            <FaCrosshairs /> Ambil Lokasi Saat Ini
                                        </button>
                                    </div>
                                    
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                        <div>
                                            <InputLabel value="Latitude" />
                                            <TextInput className="w-full mt-1 bg-white" value={data.latitude} onChange={e => setData('latitude', e.target.value)} placeholder="-6.xxxxx" />
                                        </div>
                                        <div>
                                            <InputLabel value="Longitude" />
                                            <TextInput className="w-full mt-1 bg-white" value={data.longitude} onChange={e => setData('longitude', e.target.value)} placeholder="110.xxxxx" />
                                        </div>
                                        <div className="md:col-span-2">
                                            <InputLabel value="Radius Validasi (Meter)" />
                                            <div className="flex items-center gap-2">
                                                <TextInput type="number" className="w-32 mt-1 bg-white" value={data.radius_meters} onChange={e => setData('radius_meters', e.target.value)} />
                                                <span className="text-sm text-gray-500 mt-1">Meter</span>
                                            </div>
                                            <p className="text-xs text-blue-600 mt-1">* Jarak maksimal siswa dari titik sekolah agar bisa scan absensi.</p>
                                        </div>
                                    </div>
                                </div>

                            </div>
                        </div>

                        {/* FOOTER ACTIONS */}
                        <div className="mt-8 pt-6 border-t border-gray-100 flex justify-end gap-3">
                            <Link href={route('schools.index')}>
                                <SecondaryButton>Batal</SecondaryButton>
                            </Link>
                            <PrimaryButton disabled={processing} className="gap-2">
                                <FaSave /> Simpan Perubahan
                            </PrimaryButton>
                        </div>

                    </form>
                </div>
            </div>
        </AuthenticatedLayout>
    );
}