import React, { useState, useMemo } from 'react';
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, useForm, Link } from '@inertiajs/react';
import { FaSave, FaArrowLeft, FaSearch, FaUserGraduate, FaCheckCircle } from 'react-icons/fa';
import PrimaryButton from '@/Components/PrimaryButton';
import SecondaryButton from '@/Components/SecondaryButton';
import TextInput from '@/Components/TextInput';

export default function MembersEdit({ extracurricular, allStudents, currentMemberIds }) {
    // State form
    const { data, setData, post, processing } = useForm({
        members: currentMemberIds || []
    });

    const [search, setSearch] = useState('');

    // Toggle Checkbox
    const toggleStudent = (id) => {
        if (data.members.includes(id)) {
            setData('members', data.members.filter(m => m !== id));
        } else {
            setData('members', [...data.members, id]);
        }
    };

    // Filter Pencarian (Client Side agar cepat)
    const filteredStudents = useMemo(() => {
        return allStudents.filter(s => 
            s.name.toLowerCase().includes(search.toLowerCase()) || 
            (s.classroom?.name || '').toLowerCase().includes(search.toLowerCase()) ||
            s.nisn.includes(search)
        );
    }, [search, allStudents]);

    const submit = (e) => {
        e.preventDefault();
        post(route('extracurriculars.members.update', extracurricular.id));
    };

    return (
        <AuthenticatedLayout header={<h2 className="font-semibold text-xl text-gray-800">Manajemen Anggota</h2>}>
            <Head title={`Anggota ${extracurricular.name}`} />

            <div className="py-6 max-w-7xl mx-auto sm:px-6 lg:px-8">
                <div className="flex justify-between items-center mb-6">
                    <Link href={route('extracurriculars.index')} className="text-gray-500 hover:text-gray-700 flex items-center gap-2">
                        <FaArrowLeft /> Kembali
                    </Link>
                </div>

                <div className="bg-white overflow-hidden shadow-sm sm:rounded-lg">
                    <div className="p-6 border-b border-gray-200 bg-indigo-50 flex justify-between items-center">
                        <div>
                            <h3 className="text-lg font-bold text-gray-800">{extracurricular.name}</h3>
                            <p className="text-sm text-gray-600">Pilih siswa yang mengikuti ekskul ini.</p>
                        </div>
                        <div className="text-right">
                            <span className="text-2xl font-bold text-indigo-600">{data.members.length}</span>
                            <span className="text-xs text-gray-500 block uppercase font-bold">Anggota Terpilih</span>
                        </div>
                    </div>

                    <div className="p-6">
                        {/* Search Bar */}
                        <div className="mb-6 relative">
                            <FaSearch className="absolute left-3 top-3 text-gray-400" />
                            <TextInput 
                                className="w-full pl-10" 
                                placeholder="Cari nama siswa, kelas, atau NISN..." 
                                value={search}
                                onChange={e => setSearch(e.target.value)}
                            />
                        </div>

                        {/* List Siswa */}
                        <form onSubmit={submit}>
                            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 max-h-[500px] overflow-y-auto pr-2 custom-scrollbar">
                                {filteredStudents.map(student => {
                                    const isSelected = data.members.includes(student.id);
                                    return (
                                        <div 
                                            key={student.id} 
                                            onClick={() => toggleStudent(student.id)}
                                            className={`
                                                cursor-pointer border rounded-lg p-3 flex items-center gap-3 transition-all select-none
                                                ${isSelected ? 'border-indigo-500 bg-indigo-50 ring-1 ring-indigo-500' : 'border-gray-200 hover:bg-gray-50'}
                                            `}
                                        >
                                            <div className={`
                                                w-5 h-5 rounded border flex items-center justify-center flex-shrink-0
                                                ${isSelected ? 'bg-indigo-600 border-indigo-600' : 'bg-white border-gray-300'}
                                            `}>
                                                {isSelected && <FaCheckCircle className="text-white text-xs" />}
                                            </div>
                                            
                                            <div className="overflow-hidden">
                                                <p className={`text-sm font-bold truncate ${isSelected ? 'text-indigo-900' : 'text-gray-800'}`}>
                                                    {student.name}
                                                </p>
                                                <div className="flex items-center gap-2 text-xs text-gray-500">
                                                    <span className="bg-gray-200 px-1.5 rounded">{student.classroom?.name || 'No Class'}</span>
                                                    <span>{student.nisn}</span>
                                                </div>
                                            </div>
                                        </div>
                                    );
                                })}
                                
                                {filteredStudents.length === 0 && (
                                    <div className="col-span-full text-center py-8 text-gray-400 italic">
                                        Data siswa tidak ditemukan.
                                    </div>
                                )}
                            </div>

                            <div className="flex justify-end gap-3 mt-6 pt-4 border-t">
                                <Link href={route('extracurriculars.index')}>
                                    <SecondaryButton>Batal</SecondaryButton>
                                </Link>
                                <PrimaryButton disabled={processing} className="gap-2">
                                    <FaSave /> Simpan Perubahan
                                </PrimaryButton>
                            </div>
                        </form>
                    </div>
                </div>
            </div>
        </AuthenticatedLayout>
    );
}