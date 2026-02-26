import React from 'react';
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, useForm, router, Link } from '@inertiajs/react';
import PrimaryButton from '@/Components/PrimaryButton';
import { FaTrash, FaSave, FaArrowLeft, FaShieldAlt } from 'react-icons/fa';
import Swal from 'sweetalert2';

export default function ViolationTypes({ types }) {
    // Form State
    const { data, setData, post, processing, errors, reset } = useForm({
        name: '',
        points: '',
        category: 'ringan'
    });

    const submit = (e) => {
        e.preventDefault();
        post(route('counseling.types.store'), {
            onSuccess: () => {
                reset();
                Swal.fire('Berhasil', 'Data tersimpan', 'success');
            }
        });
    };

    const handleDelete = (id) => {
        Swal.fire({
            title: 'Hapus Aturan?',
            text: "Pastikan aturan ini belum pernah digunakan dalam laporan.",
            icon: 'warning',
            showCancelButton: true,
            confirmButtonColor: '#d33',
            confirmButtonText: 'Ya, Hapus'
        }).then((result) => {
            if (result.isConfirmed) {
                router.delete(route('counseling.types.destroy', id), {
                    onSuccess: () => Swal.fire('Terhapus', 'Data berhasil dihapus.', 'success')
                });
            }
        });
    };

    return (
        <AuthenticatedLayout header={<h2 className="font-semibold text-xl text-gray-800 leading-tight">Master Tata Tertib</h2>}>
            <Head title="Jenis Pelanggaran" />

            <div className="py-6 max-w-7xl mx-auto sm:px-6 lg:px-8">
                <div className="mb-4">
                    <Link href={route('counseling.index')} className="text-indigo-600 hover:underline flex items-center gap-1 text-sm font-bold">
                        <FaArrowLeft /> Kembali ke Dashboard BK
                    </Link>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    
                    {/* KOLOM KIRI: DAFTAR ATURAN */}
                    <div className="md:col-span-2 bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
                        <div className="px-6 py-4 border-b border-gray-200 bg-gray-50 font-bold text-gray-700 flex items-center gap-2">
                            <FaShieldAlt /> Daftar Jenis Pelanggaran
                        </div>
                        <div className="overflow-x-auto">
                            <table className="min-w-full divide-y divide-gray-200">
                                <thead className="bg-gray-50">
                                    <tr>
                                        <th className="px-6 py-3 text-left text-xs font-bold text-gray-500 uppercase">Nama Pelanggaran</th>
                                        <th className="px-6 py-3 text-left text-xs font-bold text-gray-500 uppercase">Kategori</th>
                                        <th className="px-6 py-3 text-left text-xs font-bold text-gray-500 uppercase">Poin</th>
                                        <th className="px-6 py-3 text-right"></th>
                                    </tr>
                                </thead>
                                <tbody className="bg-white divide-y divide-gray-200">
                                    {types.map((type) => (
                                        <tr key={type.id} className="hover:bg-gray-50">
                                            <td className="px-6 py-3 text-sm font-medium text-gray-900">{type.name}</td>
                                            <td className="px-6 py-3 text-sm">
                                                <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase
                                                    ${type.category === 'ringan' ? 'bg-green-100 text-green-700' : 
                                                      type.category === 'sedang' ? 'bg-yellow-100 text-yellow-700' : 'bg-red-100 text-red-700'}
                                                `}>
                                                    {type.category}
                                                </span>
                                            </td>
                                            <td className="px-6 py-3 text-sm font-bold text-red-600">+{type.points}</td>
                                            <td className="px-6 py-3 text-right">
                                                <button onClick={() => handleDelete(type.id)} className="text-gray-400 hover:text-red-600 transition">
                                                    <FaTrash />
                                                </button>
                                            </td>
                                        </tr>
                                    ))}
                                    {types.length === 0 && (
                                        <tr><td colSpan="4" className="text-center py-6 text-gray-400 italic">Belum ada data.</td></tr>
                                    )}
                                </tbody>
                            </table>
                        </div>
                    </div>

                    {/* KOLOM KANAN: FORM TAMBAH */}
                    <div className="md:col-span-1">
                        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 sticky top-24">
                            <h3 className="font-bold text-lg text-gray-800 mb-4 border-b pb-2">Tambah Aturan Baru</h3>
                            <form onSubmit={submit} className="space-y-4">
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Nama Pelanggaran</label>
                                    <input 
                                        type="text" 
                                        value={data.name} 
                                        onChange={e => setData('name', e.target.value)}
                                        className="w-full border-gray-300 rounded-md shadow-sm focus:border-indigo-500 focus:ring-indigo-500"
                                        placeholder="Contoh: Merokok"
                                    />
                                    {errors.name && <p className="text-red-500 text-xs mt-1">{errors.name}</p>}
                                </div>
                                
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Bobot Poin</label>
                                    <input 
                                        type="number" 
                                        value={data.points} 
                                        onChange={e => setData('points', e.target.value)}
                                        className="w-full border-gray-300 rounded-md shadow-sm focus:border-indigo-500 focus:ring-indigo-500"
                                        placeholder="Contoh: 100"
                                    />
                                    {errors.points && <p className="text-red-500 text-xs mt-1">{errors.points}</p>}
                                </div>

                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Kategori</label>
                                    <select 
                                        value={data.category} 
                                        onChange={e => setData('category', e.target.value)}
                                        className="w-full border-gray-300 rounded-md shadow-sm focus:border-indigo-500 focus:ring-indigo-500"
                                    >
                                        <option value="ringan">Ringan</option>
                                        <option value="sedang">Sedang</option>
                                        <option value="berat">Berat</option>
                                    </select>
                                </div>

                                <PrimaryButton disabled={processing} className="w-full justify-center gap-2">
                                    <FaSave /> Simpan
                                </PrimaryButton>
                            </form>
                        </div>
                    </div>

                </div>
            </div>
        </AuthenticatedLayout>
    );
}