import React from 'react';
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, useForm, router } from '@inertiajs/react';
import PrimaryButton from '@/Components/PrimaryButton';
import SecondaryButton from '@/Components/SecondaryButton';
import InputLabel from '@/Components/InputLabel';
import InputError from '@/Components/InputError';
import { FaArrowLeft, FaFilePdf, FaImage, FaTrash, FaDownload, FaUpload, FaUserTie, FaBuilding, FaCheckCircle } from 'react-icons/fa';
import Swal from 'sweetalert2';

export default function TeacherShow({ teacher }) {
    // Form Upload Dokumen
    const { data, setData, post, processing, errors, reset } = useForm({
        name: '',
        file: null,
        documentable_id: teacher.id,
        documentable_type: 'user', 
    });

    const submitDoc = (e) => {
        e.preventDefault();
        post(route('documents.store'), {
            onSuccess: () => { 
                reset(); 
                Swal.fire('Berhasil', 'Dokumen berhasil diunggah', 'success'); 
            }
        });
    };

    const deleteDoc = (doc) => {
        Swal.fire({
            title: 'Hapus Dokumen?', 
            text: "File akan dihapus permanen dari server.", 
            icon: 'warning', 
            showCancelButton: true, 
            confirmButtonColor: '#d33',
            confirmButtonText: 'Ya, Hapus!'
        }).then((res) => { 
            if(res.isConfirmed) router.delete(route('documents.destroy', doc.id)); 
        });
    };

    return (
        <AuthenticatedLayout header={<h2 className="font-semibold text-xl text-gray-800">Detail Pegawai</h2>}>
            <Head title={`Detail ${teacher.name}`} />

            <div className="py-6 max-w-7xl mx-auto sm:px-6 lg:px-8">
                <div className="mb-4">
                    <SecondaryButton onClick={() => window.history.back()} className="gap-2">
                        <FaArrowLeft /> Kembali
                    </SecondaryButton>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    {/* KOLOM KIRI: PROFIL & INFO */}
                    <div className="md:col-span-2 space-y-6">
                        <div className="bg-white p-6 shadow sm:rounded-lg flex flex-col md:flex-row gap-6">
                            {/* FOTO PROFIL */}
                            <div className="flex-shrink-0 flex justify-center">
                                {teacher.photo ? (
                                    <img 
                                        src={`/storage/${teacher.photo}`} 
                                        alt={teacher.name} 
                                        className="h-40 w-40 object-cover rounded-lg border-4 border-gray-100 shadow-sm"
                                    />
                                ) : (
                                    <div className="h-40 w-40 bg-gray-200 rounded-lg flex items-center justify-center text-gray-400">
                                        <FaUserTie size={64} />
                                    </div>
                                )}
                            </div>

                            {/* BIODATA */}
                            <div className="flex-grow">
                                <div className="flex justify-between items-start">
                                    <div>
                                        <h3 className="text-xl font-bold text-gray-900 mb-1">{teacher.name}</h3>
                                        <span className={`px-2 py-1 text-xs font-bold rounded ${teacher.role === 'admin_sekolah' ? 'bg-red-100 text-red-700' : 'bg-indigo-100 text-indigo-700'}`}>
                                            {teacher.role === 'admin_sekolah' ? 'ADMIN SEKOLAH' : (teacher.role === 'guru' ? 'GURU PENGAJAR' : 'STAFF')}
                                        </span>
                                    </div>
                                </div>
                                
                                <dl className="mt-4 grid grid-cols-1 gap-x-4 gap-y-4 sm:grid-cols-2">
                                    <div><dt className="text-xs text-gray-500 uppercase">NIPY</dt><dd className="text-sm font-semibold">{teacher.nipy || '-'}</dd></div>
                                    <div><dt className="text-xs text-gray-500 uppercase">Sekolah Induk</dt><dd className="text-sm font-semibold text-indigo-600">{teacher.school?.name}</dd></div>
                                    <div><dt className="text-xs text-gray-500 uppercase">Email</dt><dd className="text-sm">{teacher.email}</dd></div>
                                    <div><dt className="text-xs text-gray-500 uppercase">Username</dt><dd className="text-sm">{teacher.username}</dd></div>
                                </dl>
                                
                                {/* INFO PENUGASAN SEKOLAH (BARU) */}
                                <div className="mt-6 border-t pt-3">
                                    <h4 className="text-xs font-bold text-gray-500 mb-2 uppercase flex items-center gap-1">
                                        <FaBuilding /> Akses Unit Sekolah:
                                    </h4>
                                    <div className="flex flex-wrap gap-2">
                                        {teacher.schools && teacher.schools.length > 0 ? (
                                            teacher.schools.map(s => (
                                                <span key={s.id} className={`
                                                    px-3 py-1 text-xs rounded-full border flex items-center gap-1
                                                    ${s.id === teacher.school_id ? 'bg-green-100 text-green-700 border-green-200 font-bold' : 'bg-gray-100 text-gray-600 border-gray-200'}
                                                `}>
                                                    {s.id === teacher.school_id && <FaCheckCircle />} {s.name}
                                                </span>
                                            ))
                                        ) : (
                                            <span className="text-xs text-gray-400 italic">Hanya sekolah induk.</span>
                                        )}
                                    </div>
                                </div>

                                {teacher.role === 'guru' && (
                                    <div className="mt-4 border-t pt-3">
                                        <h4 className="text-xs font-bold text-gray-500 mb-2 uppercase">Mapel Diampu:</h4>
                                        <div className="flex flex-wrap gap-1">
                                            {teacher.subjects && teacher.subjects.length > 0 ? (
                                                teacher.subjects.map(s => (
                                                    <span key={s.id} className="px-2 py-1 bg-blue-50 text-blue-700 text-xs rounded border border-blue-100 font-medium">
                                                        {s.name}
                                                    </span>
                                                ))
                                            ) : (
                                                <span className="text-xs text-gray-400 italic">Tidak ada mapel.</span>
                                            )}
                                        </div>
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>

                    {/* KOLOM KANAN: ARSIP DOKUMEN */}
                    <div className="md:col-span-1">
                        <div className="bg-white p-6 shadow sm:rounded-lg">
                            <h3 className="text-lg font-bold text-gray-800 mb-4 flex items-center gap-2">
                                <FaFilePdf className="text-red-500"/> Arsip Pegawai
                            </h3>
                            
                            <form onSubmit={submitDoc} className="mb-6 bg-blue-50 p-4 rounded-lg border border-blue-100">
                                <h4 className="text-sm font-bold text-blue-800 mb-2 flex items-center gap-1">
                                    <FaUpload /> Upload Dokumen Baru
                                </h4>
                                <div className="mb-2">
                                    <InputLabel value="Nama Dokumen" className="text-xs" />
                                    <input 
                                        type="text" 
                                        className="w-full text-sm border-gray-300 rounded focus:ring-blue-500" 
                                        value={data.name} 
                                        onChange={e => setData('name', e.target.value)} 
                                        required 
                                        placeholder="Cth: SK Pengangkatan" 
                                    />
                                </div>
                                <div className="mb-3">
                                    <InputLabel value="File (PDF/Foto Max 5MB)" className="text-xs" />
                                    <input 
                                        type="file" 
                                        className="w-full text-xs text-gray-500 file:mr-2 file:py-1 file:px-2 file:rounded file:border-0 file:text-xs file:bg-blue-600 file:text-white"
                                        onChange={e => setData('file', e.target.files[0])} 
                                        required 
                                    />
                                    <InputError message={errors.file} />
                                </div>
                                <PrimaryButton className="w-full justify-center text-xs h-8" disabled={processing}>
                                    {processing ? 'Mengupload...' : 'Simpan ke Arsip'}
                                </PrimaryButton>
                            </form>

                            <ul className="space-y-3">
                                {teacher.documents?.map((doc) => (
                                    <li key={doc.id} className="flex justify-between items-start bg-gray-50 p-3 rounded border hover:bg-gray-100 transition">
                                        <div className="flex items-start gap-3 overflow-hidden">
                                            {doc.file_path.endsWith('.pdf') ? (
                                                <FaFilePdf className="text-red-500 text-xl mt-1 flex-shrink-0" />
                                            ) : (
                                                <FaImage className="text-blue-500 text-xl mt-1 flex-shrink-0" />
                                            )}
                                            <div className="min-w-0">
                                                <p className="text-sm font-medium text-gray-900 truncate">{doc.name}</p>
                                                <p className="text-xs text-gray-500">{new Date(doc.created_at).toLocaleDateString()}</p>
                                            </div>
                                        </div>
                                        <div className="flex gap-2 flex-shrink-0 ml-2">
                                            <a href={`/storage/${doc.file_path}`} target="_blank" className="text-gray-500 hover:text-blue-600 p-1"><FaDownload /></a>
                                            <button onClick={() => deleteDoc(doc)} className="text-gray-500 hover:text-red-600 p-1"><FaTrash /></button>
                                        </div>
                                    </li>
                                ))}
                                {(!teacher.documents || teacher.documents.length === 0) && (
                                    <li className="text-center text-gray-400 text-xs py-4 italic border-2 border-dashed rounded">
                                        Belum ada dokumen arsip.
                                    </li>
                                )}
                            </ul>
                        </div>
                    </div>
                </div>
            </div>
        </AuthenticatedLayout>
    );
}