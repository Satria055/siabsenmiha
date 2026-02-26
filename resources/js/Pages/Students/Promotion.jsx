import React, { useState, useEffect } from 'react';
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, router, useForm } from '@inertiajs/react';
import InputLabel from '@/Components/InputLabel';
import PrimaryButton from '@/Components/PrimaryButton';
import { FaExchangeAlt, FaUserGraduate, FaArrowRight, FaSchool, FaFilter } from 'react-icons/fa';
import Swal from 'sweetalert2';
import Select from 'react-select';

export default function Promotion({ schools, academicYears, classrooms, students, filters, userRole }) {
    
    // --- 1. KONVERSI DATA UNTUK REACT-SELECT ---
    const schoolOptions = schools.map(s => ({ value: s.id, label: s.name }));
    const yearOptions = academicYears.map(y => ({ value: y.id, label: y.name }));
    const classOptions = classrooms.map(c => ({ 
        value: c.id, 
        label: `${c.name} (${c.grade_level}) - ${c.academic_year?.name || '-'}`
    }));

    // --- 2. STATE AWAL (Dari Props/Filters) ---
    
    // Sekolah Aktif
    const [selectedSchool, setSelectedSchool] = useState(
        schoolOptions.find(opt => String(opt.value) === String(filters.school_id)) || null
    );

    // Asal (Source)
    const [sourceYear, setSourceYear] = useState(
        yearOptions.find(opt => String(opt.value) === String(filters.source_academic_year_id)) || null
    );
    const [sourceClass, setSourceClass] = useState(
        classOptions.find(opt => String(opt.value) === String(filters.source_classroom_id)) || null
    );

    // Tujuan (Target)
    const [promotionType, setPromotionType] = useState('promotion'); // 'promotion' | 'graduation'
    const [targetYear, setTargetYear] = useState(null);
    const [targetClass, setTargetClass] = useState(null);

    // Seleksi Siswa
    const [selectedStudents, setSelectedStudents] = useState([]);

    // --- 3. HANDLERS PERUBAHAN FILTER ---

    // A. Ganti Sekolah (Yayasan)
    const handleSchoolChange = (option) => {
        setSelectedSchool(option);
        setSourceClass(null); // Reset kelas
        setSelectedStudents([]); // Reset siswa
        
        // Reload halaman untuk ambil data kelas di sekolah baru
        router.get(route('promotion.index'), {
            school_id: option ? option.value : '',
        }, { preserveState: true, replace: true });
    };

    // B. Ganti Kelas Asal -> Trigger Ambil Siswa
    const handleSourceClassChange = (option) => {
        setSourceClass(option);
        setSelectedStudents([]);
        
        // Validasi: Jangan reload jika parameter belum lengkap
        if (userRole === 'yayasan' && !selectedSchool) return;

        router.get(route('promotion.index'), {
            school_id: selectedSchool ? selectedSchool.value : filters.school_id,
            source_academic_year_id: sourceYear ? sourceYear.value : '',
            source_classroom_id: option ? option.value : ''
        }, { preserveState: true, preserveScroll: true, replace: true });
    };

    // --- 4. CHECKBOX LOGIC ---
    const toggleSelectAll = () => {
        if (selectedStudents.length === students.length) {
            setSelectedStudents([]);
        } else {
            setSelectedStudents(students.map(s => s.id));
        }
    };

    const toggleStudent = (id) => {
        if (selectedStudents.includes(id)) {
            setSelectedStudents(selectedStudents.filter(s => s !== id));
        } else {
            setSelectedStudents([...selectedStudents, id]);
        }
    };

    // --- 5. SUBMIT ---
    const { post, processing } = useForm();

    const handleSubmit = () => {
        // Validasi Frontend
        if (selectedStudents.length === 0) {
            Swal.fire('Peringatan', 'Pilih minimal satu siswa.', 'warning');
            return;
        }
        if (!sourceYear || !sourceClass) {
            Swal.fire('Peringatan', 'Lengkapi data Asal Siswa.', 'warning');
            return;
        }
        if (promotionType === 'promotion' && (!targetYear || !targetClass)) {
            Swal.fire('Peringatan', 'Lengkapi data Tahun & Kelas Tujuan.', 'warning');
            return;
        }

        Swal.fire({
            title: promotionType === 'promotion' ? 'Proses Kenaikan?' : 'Proses Kelulusan?',
            text: `Anda akan memproses ${selectedStudents.length} siswa. Riwayat kelas akan disimpan.`,
            icon: 'question',
            showCancelButton: true,
            confirmButtonText: 'Ya, Eksekusi',
            confirmButtonColor: '#4f46e5'
        }).then((result) => {
            if (result.isConfirmed) {
                router.post(route('promotion.store'), {
                    student_ids: selectedStudents,
                    type: promotionType,
                    // Payload
                    school_id: selectedSchool?.value,
                    source_classroom_id: sourceClass.value,
                    source_academic_year_id: sourceYear.value,
                    target_classroom_id: targetClass?.value,
                    target_academic_year_id: targetYear?.value
                }, {
                    onSuccess: () => {
                        setSelectedStudents([]);
                        Swal.fire('Berhasil', 'Data siswa telah diperbarui.', 'success');
                    },
                    onError: () => {
                        Swal.fire('Gagal', 'Terjadi kesalahan pada server.', 'error');
                    }
                });
            }
        });
    };

    // Style Custom React-Select (Agar senada dengan Tailwind)
    const selectStyles = {
        control: (base, state) => ({
            ...base,
            borderColor: state.isFocused ? '#6366f1' : '#d1d5db',
            borderRadius: '0.375rem',
            minHeight: '42px',
            boxShadow: state.isFocused ? '0 0 0 1px #6366f1' : null,
            '&:hover': { borderColor: '#6366f1' }
        }),
        menuPortal: base => ({ ...base, zIndex: 9999 }) // Agar dropdown tembus keluar container
    };

    return (
        <AuthenticatedLayout header={<h2 className="font-semibold text-xl text-gray-800">Manajemen Kenaikan & Kelulusan</h2>}>
            <Head title="Kenaikan Kelas" />

            <div className="py-6 space-y-6">
                
                {/* 0. GLOBAL FILTER (KHUSUS YAYASAN) */}
                {userRole === 'yayasan' && (
                    <div className="bg-white p-5 rounded-lg shadow-sm border border-indigo-100 flex items-center gap-4">
                        <div className="p-3 bg-indigo-50 rounded-full text-indigo-600">
                            <FaSchool size={20} />
                        </div>
                        <div className="flex-1">
                            <InputLabel value="Pilih Unit Sekolah (Langkah 1)" className="mb-1 text-indigo-900 font-bold" />
                            <Select
                                options={schoolOptions}
                                value={selectedSchool}
                                onChange={handleSchoolChange}
                                placeholder="Cari unit sekolah..."
                                styles={selectStyles}
                                isSearchable
                            />
                        </div>
                    </div>
                )}

                {/* KONTEN UTAMA (Tampil jika Sekolah sudah dipilih / Role Admin Sekolah) */}
                {(userRole !== 'yayasan' || selectedSchool) && (
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                        
                        {/* 1. PANEL ASAL (SOURCE) */}
                        <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200 h-full">
                            <div className="flex items-center gap-3 mb-6 pb-4 border-b border-gray-100">
                                <span className="bg-gray-700 text-white w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold">1</span>
                                <h3 className="font-bold text-gray-800">Sumber Data (Asal)</h3>
                            </div>
                            
                            <div className="space-y-5">
                                <div>
                                    <InputLabel value="Tahun Ajaran Lama" className="mb-1" />
                                    <Select
                                        options={yearOptions}
                                        value={sourceYear}
                                        onChange={setSourceYear}
                                        placeholder="Pilih Tahun..."
                                        styles={selectStyles}
                                    />
                                </div>
                                <div>
                                    <InputLabel value="Kelas Asal" className="mb-1" />
                                    <Select
                                        options={classOptions}
                                        value={sourceClass}
                                        onChange={handleSourceClassChange}
                                        placeholder={sourceYear ? "Cari Kelas..." : "Pilih Tahun Dulu"}
                                        isDisabled={!sourceYear}
                                        noOptionsMessage={() => "Data kelas tidak ditemukan"}
                                        styles={selectStyles}
                                        menuPortalTarget={document.body}
                                    />
                                </div>
                            </div>
                        </div>

                        {/* 2. PANEL TUJUAN (TARGET) */}
                        <div className={`p-6 rounded-lg shadow-sm border-2 h-full transition-colors ${promotionType === 'graduation' ? 'bg-green-50 border-green-200' : 'bg-white border-indigo-200'}`}>
                            <div className="flex items-center gap-3 mb-6 pb-4 border-b border-gray-100/50">
                                <span className="bg-indigo-600 text-white w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold">2</span>
                                <h3 className="font-bold text-gray-800">Target (Tujuan)</h3>
                            </div>

                            {/* Tipe Aksi */}
                            <div className="flex gap-3 mb-6">
                                <button 
                                    onClick={() => setPromotionType('promotion')}
                                    className={`flex-1 py-2.5 px-4 rounded-md text-sm font-bold flex items-center justify-center gap-2 transition-all ${promotionType === 'promotion' ? 'bg-indigo-600 text-white shadow-md' : 'bg-white border border-gray-300 text-gray-600 hover:bg-gray-50'}`}
                                >
                                    <FaExchangeAlt /> Naik Kelas
                                </button>
                                <button 
                                    onClick={() => setPromotionType('graduation')}
                                    className={`flex-1 py-2.5 px-4 rounded-md text-sm font-bold flex items-center justify-center gap-2 transition-all ${promotionType === 'graduation' ? 'bg-green-600 text-white shadow-md' : 'bg-white border border-gray-300 text-gray-600 hover:bg-gray-50'}`}
                                >
                                    <FaUserGraduate /> Lulus / Alumni
                                </button>
                            </div>

                            {promotionType === 'promotion' ? (
                                <div className="space-y-5 animate-fade-in">
                                    <div>
                                        <InputLabel value="Tahun Ajaran Baru" className="mb-1" />
                                        <Select
                                            options={yearOptions}
                                            value={targetYear}
                                            onChange={setTargetYear}
                                            placeholder="Pilih Tahun Baru..."
                                            styles={selectStyles}
                                            menuPortalTarget={document.body}
                                        />
                                    </div>
                                    <div>
                                        <InputLabel value="Kelas Tujuan" className="mb-1" />
                                        <Select
                                            // Filter: Hilangkan kelas asal dari opsi tujuan
                                            options={classOptions.filter(c => c.value !== sourceClass?.value)}
                                            value={targetClass}
                                            onChange={setTargetClass}
                                            placeholder="Cari Kelas Tujuan..."
                                            styles={selectStyles}
                                            menuPortalTarget={document.body}
                                        />
                                    </div>
                                </div>
                            ) : (
                                <div className="flex flex-col items-center justify-center h-40 text-center text-green-700 animate-fade-in bg-green-100/50 rounded-lg border border-green-200 border-dashed">
                                    <FaUserGraduate className="text-4xl mb-2 opacity-50"/>
                                    <p className="font-bold">STATUS ALUMNI</p>
                                    <p className="text-xs max-w-[200px]">Siswa akan dikeluarkan dari kelas aktif & tercatat sebagai lulusan tahun ini.</p>
                                </div>
                            )}
                        </div>
                    </div>
                )}

                {/* 3. TABEL SISWA (Muncul jika ada data) */}
                {students.length > 0 && (
                    <div className="bg-white overflow-hidden shadow-sm sm:rounded-lg border border-gray-200">
                        <div className="p-4 bg-gray-50 border-b border-gray-200 flex justify-between items-center">
                            <h3 className="font-bold text-gray-800 flex items-center gap-2">
                                <FaFilter className="text-gray-400"/> Daftar Siswa: <span className="text-indigo-600">{sourceClass?.label}</span>
                            </h3>
                            <button 
                                onClick={toggleSelectAll} 
                                className="text-xs font-bold text-indigo-600 hover:text-indigo-800 bg-white px-3 py-1.5 rounded border border-indigo-200 hover:bg-indigo-50 transition"
                            >
                                {selectedStudents.length === students.length ? 'Batalkan Semua' : 'Pilih Semua'}
                            </button>
                        </div>

                        <div className="overflow-x-auto max-h-[600px]">
                            <table className="min-w-full divide-y divide-gray-200">
                                <thead className="bg-gray-100 sticky top-0 z-10 shadow-sm">
                                    <tr>
                                        <th className="px-6 py-3 w-12 text-center">
                                            <input type="checkbox" 
                                                className="rounded border-gray-300 text-indigo-600 shadow-sm focus:ring-indigo-500 cursor-pointer" 
                                                checked={selectedStudents.length === students.length && students.length > 0}
                                                onChange={toggleSelectAll}
                                            />
                                        </th>
                                        <th className="px-6 py-3 text-left text-xs font-bold text-gray-600 uppercase tracking-wider">Nama Lengkap</th>
                                        <th className="px-6 py-3 text-left text-xs font-bold text-gray-600 uppercase tracking-wider">NIS / NISN</th>
                                        <th className="px-6 py-3 text-left text-xs font-bold text-gray-600 uppercase tracking-wider">L/P</th>
                                    </tr>
                                </thead>
                                <tbody className="bg-white divide-y divide-gray-200">
                                    {students.map((student) => (
                                        <tr key={student.id} 
                                            onClick={() => toggleStudent(student.id)}
                                            className={`cursor-pointer transition duration-150 ${selectedStudents.includes(student.id) ? 'bg-indigo-50 hover:bg-indigo-100' : 'hover:bg-gray-50'}`}
                                        >
                                            <td className="px-6 py-3 text-center">
                                                <input type="checkbox" 
                                                    className="rounded border-gray-300 text-indigo-600 shadow-sm focus:ring-indigo-500 pointer-events-none"
                                                    checked={selectedStudents.includes(student.id)}
                                                    readOnly
                                                />
                                            </td>
                                            <td className="px-6 py-3 whitespace-nowrap font-bold text-gray-800">{student.name}</td>
                                            <td className="px-6 py-3 whitespace-nowrap text-sm text-gray-500 font-mono">{student.nis || '-'} / {student.nisn}</td>
                                            <td className="px-6 py-3 whitespace-nowrap text-sm text-gray-500">
                                                <span className={`px-2 py-0.5 rounded text-xs font-bold ${student.gender === 'L' ? 'bg-blue-100 text-blue-700' : 'bg-pink-100 text-pink-700'}`}>
                                                    {student.gender}
                                                </span>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>

                        {/* STICKY FOOTER ACTIONS */}
                        <div className="p-4 border-t border-gray-200 bg-white sticky bottom-0 z-20 flex justify-between items-center shadow-[0_-4px_6px_-1px_rgba(0,0,0,0.05)]">
                            <div className="text-sm text-gray-600">
                                Terpilih: <span className="font-bold text-indigo-600 text-lg mx-1">{selectedStudents.length}</span> Siswa
                            </div>
                            <PrimaryButton 
                                onClick={handleSubmit} 
                                disabled={processing || selectedStudents.length === 0}
                                className="px-6 py-3 text-sm font-bold shadow-lg transition-transform hover:scale-105 active:scale-95"
                            >
                                {processing ? 'Memproses...' : 'Eksekusi Sekarang'} <FaArrowRight className="ml-2"/>
                            </PrimaryButton>
                        </div>
                    </div>
                )}

                {/* EMPTY STATE */}
                {sourceClass && students.length === 0 && (
                    <div className="flex flex-col items-center justify-center py-12 bg-white rounded-lg border border-dashed border-gray-300 text-gray-400">
                        <p className="font-medium">Tidak ada siswa aktif di kelas ini.</p>
                        <p className="text-xs">Silakan pilih kelas lain.</p>
                    </div>
                )}
            </div>
        </AuthenticatedLayout>
    );
}