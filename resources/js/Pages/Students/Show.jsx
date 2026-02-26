import React from 'react';
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, useForm, router } from '@inertiajs/react';
import PrimaryButton from '@/Components/PrimaryButton';
import SecondaryButton from '@/Components/SecondaryButton';
import InputLabel from '@/Components/InputLabel';
import InputError from '@/Components/InputError';
import { FaArrowLeft, FaFilePdf, FaImage, FaTrash, FaDownload, FaUpload, FaUserGraduate, FaIdCard, FaRedo, FaWhatsapp } from 'react-icons/fa';
import Swal from 'sweetalert2';

export default function StudentShow({ student, qrCodeImage }) {
    const { data, setData, post, processing, errors, reset } = useForm({
        name: '',
        file: null,
        documentable_id: student.id,
        documentable_type: 'student',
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
            text: "File akan dihapus permanen.",
            icon: 'warning',
            showCancelButton: true,
            confirmButtonColor: '#d33',
            confirmButtonText: 'Ya, Hapus!'
        }).then((result) => {
            if (result.isConfirmed) router.delete(route('documents.destroy', doc.id));
        });
    };

    const regenerateQr = () => {
        Swal.fire({
            title: 'Generate Ulang QR?',
            text: "QR Code lama pada kartu fisik tidak akan bisa dipakai lagi.",
            icon: 'warning',
            showCancelButton: true,
            confirmButtonText: 'Ya, Reset QR!',
            confirmButtonColor: '#f97316'
        }).then((result) => {
            if (result.isConfirmed) {
                router.post(route('students.regenerate-qr', student.id), {}, {
                    onSuccess: () => Swal.fire('Sukses', 'QR Code baru telah digenerate', 'success')
                });
            }
        });
    };

    return (
        <AuthenticatedLayout header={<h2 className="font-semibold text-xl text-gray-800">Detail Data Siswa</h2>}>
            <Head title={`Detail ${student.name}`} />

            <div className="py-6 max-w-7xl mx-auto sm:px-6 lg:px-8">
                
                {/* HEADER: ACTIONS */}
                <div className="mb-6 flex flex-col md:flex-row justify-between items-center gap-4">
                    <SecondaryButton onClick={() => window.history.back()} className="gap-2">
                        <FaArrowLeft /> Kembali
                    </SecondaryButton>

                    <div className="flex gap-2">
                        <button 
                            onClick={regenerateQr}
                            className="inline-flex items-center px-4 py-2 bg-orange-500 border border-transparent rounded-md font-semibold text-xs text-white uppercase tracking-widest hover:bg-orange-600 focus:outline-none focus:ring-2 focus:ring-orange-500 transition gap-2"
                        >
                            <FaRedo className="text-sm"/> Reset QR Code
                        </button>

                        <a 
                            href={route('students.print-card', student.id)} 
                            target="_blank"
                            rel="noreferrer"
                            className="inline-flex items-center px-4 py-2 bg-purple-600 border border-transparent rounded-md font-semibold text-xs text-white uppercase tracking-widest hover:bg-purple-700 focus:outline-none focus:ring-2 focus:ring-purple-500 transition gap-2"
                        >
                            <FaIdCard className="text-lg"/> Cetak ID Card
                        </a>
                    </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    {/* INFO BIODATA (KIRI) */}
                    <div className="md:col-span-2 space-y-6">
                        <div className="bg-white p-6 shadow sm:rounded-lg flex flex-col md:flex-row gap-6">
                            
                            {/* KOLOM FOTO & QR */}
                            <div className="flex-shrink-0 flex flex-col items-center gap-4">
                                {/* FOTO PROFIL */}
                                {student.photo ? (
                                    <img src={`/storage/${student.photo}`} alt={student.name} className="h-40 w-40 object-cover rounded-lg border-4 border-gray-100 shadow-sm"/>
                                ) : (
                                    <div className="h-40 w-40 bg-gray-200 rounded-lg flex items-center justify-center text-gray-400"><FaUserGraduate size={64} /></div>
                                )}

                                {/* QR CODE DISPLAY */}
                                {qrCodeImage && (
                                    <div className="flex flex-col items-center p-3 bg-white border border-gray-200 rounded-lg shadow-sm">
                                        <img src={qrCodeImage} alt="QR Code" className="w-32 h-32" />
                                        <span className="text-[10px] text-gray-500 font-mono mt-1">{student.qr_code}</span>
                                    </div>
                                )}
                            </div>

                            {/* DETAIL TEKS */}
                            <div className="flex-grow">
                                <h3 className="text-2xl font-bold text-gray-900 mb-1">{student.name}</h3>
                                <div className="mb-4">
                                    <span className={`px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wide ${student.classroom ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-600'}`}>
                                        {student.classroom?.name || 'Belum Masuk Kelas'}
                                    </span>
                                </div>
                                
                                {/* INFO DETAIL */}
                                <div className="border-t pt-4 grid grid-cols-1 sm:grid-cols-2 gap-4">
                                    <div>
                                        <dt className="text-xs text-gray-500">NISN / NIS</dt>
                                        <dd className="font-semibold text-gray-800">{student.nisn} / {student.nis || '-'}</dd>
                                    </div>
                                    <div>
                                        <dt className="text-xs text-gray-500">Gender</dt>
                                        <dd className="font-semibold text-gray-800">{student.gender === 'L' ? 'Laki-laki' : 'Perempuan'}</dd>
                                    </div>
                                    <div>
                                        <dt className="text-xs text-gray-500">Sekolah</dt>
                                        <dd className="font-semibold text-gray-800">{student.school?.name}</dd>
                                    </div>
                                    
                                    {/* INFO KONTAK (UPDATED) */}
                                    <div>
                                        <dt className="text-xs text-gray-500">No. HP Siswa</dt>
                                        <dd className="font-semibold text-gray-800">{student.phone || '-'}</dd>
                                    </div>
                                    <div className="sm:col-span-2 bg-green-50 p-2 rounded border border-green-100">
                                        <dt className="text-xs text-gray-500 flex items-center gap-1">
                                            <FaWhatsapp className="text-green-600"/> No. HP Orang Tua (Target Notifikasi)
                                        </dt>
                                        <dd className="font-bold text-green-800 text-lg tracking-wide">
                                            {student.parent_phone || '-'}
                                        </dd>
                                    </div>

                                    <div className="sm:col-span-2">
                                        <dt className="text-xs text-gray-500">Alamat</dt>
                                        <dd className="bg-gray-50 p-2 rounded text-sm text-gray-700 mt-1 border border-gray-100">
                                            {student.address || '-'}
                                        </dd>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* DOKUMEN (KANAN) - Tidak ada perubahan logika, hanya layout */}
                    <div className="md:col-span-1">
                        <div className="bg-white p-6 shadow sm:rounded-lg">
                            <h3 className="text-lg font-bold text-gray-800 mb-4 flex items-center gap-2"><FaFilePdf className="text-red-500"/> Arsip Dokumen</h3>
                            <form onSubmit={submitDoc} className="mb-6 bg-blue-50 p-4 rounded-lg border border-blue-100">
                                <h4 className="text-xs font-bold text-blue-800 mb-2 uppercase">Upload Baru</h4>
                                <div className="space-y-2">
                                    <input type="text" className="w-full text-xs border-gray-300 rounded focus:ring-indigo-500 focus:border-indigo-500" placeholder="Nama Dokumen" value={data.name} onChange={e => setData('name', e.target.value)} required />
                                    <input type="file" className="w-full text-xs text-gray-500" onChange={e => setData('file', e.target.files[0])} required />
                                    <PrimaryButton className="w-full justify-center text-xs h-7" disabled={processing}>{processing ? '...' : 'Upload'}</PrimaryButton>
                                </div>
                                <InputError message={errors.file} className="mt-1" />
                            </form>
                            <ul className="space-y-2">
                                {student.documents.map((doc) => (
                                    <li key={doc.id} className="flex justify-between items-center bg-gray-50 p-2 rounded border hover:bg-gray-100">
                                        <div className="flex items-center gap-2 overflow-hidden">
                                            {doc.file_path.endsWith('.pdf') ? <FaFilePdf className="text-red-500"/> : <FaImage className="text-blue-500"/>}
                                            <span className="text-xs font-medium truncate w-32">{doc.name}</span>
                                        </div>
                                        <div className="flex gap-1">
                                            <a href={`/storage/${doc.file_path}`} target="_blank" className="text-gray-500 hover:text-blue-600 p-1"><FaDownload size={12}/></a>
                                            <button onClick={() => deleteDoc(doc)} className="text-gray-500 hover:text-red-600 p-1"><FaTrash size={12}/></button>
                                        </div>
                                    </li>
                                ))}
                                {student.documents.length === 0 && <li className="text-center text-gray-400 text-xs italic">Kosong</li>}
                            </ul>
                        </div>
                    </div>
                </div>
            </div>
        </AuthenticatedLayout>
    );
}