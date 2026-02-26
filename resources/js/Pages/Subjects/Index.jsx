import { useState } from 'react';
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, useForm, router } from '@inertiajs/react';
import Modal from '@/Components/Modal';
import InputLabel from '@/Components/InputLabel';
import TextInput from '@/Components/TextInput';
import InputError from '@/Components/InputError';
import SecondaryButton from '@/Components/SecondaryButton';
import PrimaryButton from '@/Components/PrimaryButton';
import { FaEdit, FaTrash, FaPlus, FaBook, FaChevronLeft, FaChevronRight } from 'react-icons/fa';
import Swal from 'sweetalert2';

export default function SubjectIndex({ subjects }) {
    const [showModal, setShowModal] = useState(false);
    const [isEditing, setIsEditing] = useState(false);
    
    const { data, setData, post, put, processing, errors, reset, clearErrors } = useForm({
        id: '',
        name: '',
        code: '',
    });

    const openCreateModal = () => {
        setIsEditing(false);
        setData({ id: '', name: '', code: '' });
        clearErrors();
        setShowModal(true);
    };

    const openEditModal = (subject) => {
        setIsEditing(true);
        setData({
            id: subject.id,
            name: subject.name,
            code: subject.code || '',
        });
        clearErrors();
        setShowModal(true);
    };

    const closeModal = () => {
        setShowModal(false);
        reset();
    };

    const submit = (e) => {
        e.preventDefault();
        const options = {
            onSuccess: () => closeModal(),
        };
        
        if (isEditing) {
            put(route('subjects.update', data.id), options);
        } else {
            post(route('subjects.store'), options);
        }
    };

    const deleteSubject = (subject) => {
        Swal.fire({
            title: 'Hapus Mapel?',
            text: `Mapel ${subject.name} akan dihapus.`,
            icon: 'warning',
            showCancelButton: true,
            confirmButtonColor: '#d33',
            confirmButtonText: 'Ya, Hapus!'
        }).then((result) => {
            if (result.isConfirmed) {
                router.delete(route('subjects.destroy', subject.id));
            }
        });
    };

    return (
        <AuthenticatedLayout
            header={<h2 className="font-semibold text-xl text-gray-800 leading-tight">Mata Pelajaran</h2>}
        >
            <Head title="Data Mapel" />

            <div className="bg-white overflow-hidden shadow-sm sm:rounded-lg">
                <div className="p-6 border-b border-gray-200 flex justify-between items-center">
                    <div className="text-gray-600 text-sm">
                        Total Mapel: <span className="font-bold">{subjects.total}</span>
                    </div>
                    <PrimaryButton onClick={openCreateModal} className="gap-2">
                        <FaPlus /> Tambah Mapel
                    </PrimaryButton>
                </div>

                <div className="overflow-x-auto">
                    <table className="min-w-full divide-y divide-gray-200">
                        <thead className="bg-gray-50">
                            <tr>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Nama Mata Pelajaran</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Kode</th>
                                <th className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase">Aksi</th>
                            </tr>
                        </thead>
                        <tbody className="bg-white divide-y divide-gray-200">
                            {subjects.data.length > 0 ? (
                                subjects.data.map((subject) => (
                                    <tr key={subject.id} className="hover:bg-gray-50">
                                        <td className="px-6 py-4 whitespace-nowrap">
                                            <div className="flex items-center">
                                                <div className="flex-shrink-0 h-10 w-10 bg-yellow-100 rounded-full flex items-center justify-center text-yellow-600">
                                                    <FaBook />
                                                </div>
                                                <div className="ml-4">
                                                    <div className="text-sm font-medium text-gray-900">{subject.name}</div>
                                                </div>
                                            </div>
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">
                                            <span className="bg-gray-100 px-2 py-1 rounded font-mono text-xs">
                                                {subject.code || '-'}
                                            </span>
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap text-center text-sm font-medium">
                                            <button onClick={() => openEditModal(subject)} className="text-indigo-600 hover:text-indigo-900 mx-2">
                                                <FaEdit size={18} />
                                            </button>
                                            <button onClick={() => deleteSubject(subject)} className="text-red-600 hover:text-red-900 mx-2">
                                                <FaTrash size={18} />
                                            </button>
                                        </td>
                                    </tr>
                                ))
                            ) : (
                                <tr>
                                    <td colSpan="3" className="px-6 py-4 text-center text-gray-500">Belum ada data mata pelajaran.</td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>

                {/* Pagination */}
                {subjects.links && (
                    <div className="p-4 border-t border-gray-200 flex gap-1 justify-center">
                        {subjects.links.map((link, index) => {
                            const isPrevious =
                                link.label === "Previous" || link.label === "pagination.previous";
                            const isNext =
                                link.label === "Next" || link.label === "pagination.next";

                            return (
                                <button
                                    key={index}
                                    onClick={() => link.url && router.get(link.url)}
                                    disabled={!link.url}
                                    className={`px-3 py-2 rounded-md text-sm flex items-center justify-center
                                        ${
                                            link.active
                                                ? "bg-indigo-600 text-white"
                                                : "bg-white border border-gray-300 text-gray-700 hover:bg-gray-100"
                                        }
                                        ${!link.url && "opacity-50 cursor-not-allowed"}
                                    `}
                                >
                                    {isPrevious ? (
                                        <FaChevronLeft />
                                    ) : isNext ? (
                                        <FaChevronRight />
                                    ) : (
                                        <span
                                            dangerouslySetInnerHTML={{ __html: link.label }}
                                        />
                                    )}
                                </button>
                            );
                        })}
                    </div>
                )}

            </div>

            {/* Modal Form */}
            <Modal show={showModal} onClose={closeModal}>
                <div className="p-6">
                    <h2 className="text-lg font-medium text-gray-900">
                        {isEditing ? 'Edit Mata Pelajaran' : 'Tambah Mata Pelajaran'}
                    </h2>
                    <form onSubmit={submit} className="mt-6">
                        <div className="mb-4">
                            <InputLabel htmlFor="name" value="Nama Mata Pelajaran" />
                            <TextInput
                                id="name"
                                type="text"
                                className="mt-1 block w-full"
                                value={data.name}
                                onChange={(e) => setData('name', e.target.value)}
                                placeholder="Contoh: Matematika, Bahasa Indonesia"
                                required
                                isFocused
                            />
                            <InputError message={errors.name} className="mt-2" />
                        </div>
                        <div className="mb-4">
                            <InputLabel htmlFor="code" value="Kode Mapel (Opsional)" />
                            <TextInput
                                id="code"
                                type="text"
                                className="mt-1 block w-full"
                                value={data.code}
                                onChange={(e) => setData('code', e.target.value)}
                                placeholder="Contoh: MTK, BIN, IPA"
                            />
                            <InputError message={errors.code} className="mt-2" />
                        </div>
                        <div className="mt-6 flex justify-end gap-3">
                            <SecondaryButton onClick={closeModal}>Batal</SecondaryButton>
                            <PrimaryButton disabled={processing}>Simpan</PrimaryButton>
                        </div>
                    </form>
                </div>
            </Modal>
        </AuthenticatedLayout>
    );
}