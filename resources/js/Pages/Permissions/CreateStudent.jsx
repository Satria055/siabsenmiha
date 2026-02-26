import React from 'react';
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { useForm, Head } from '@inertiajs/react';
import PrimaryButton from '@/Components/PrimaryButton';
import InputLabel from '@/Components/InputLabel';
import InputError from '@/Components/InputError';
import Swal from 'sweetalert2';

export default function PermissionCreateStudent({ student }) {
    const { data, setData, post, processing, errors } = useForm({
        student_id: student.id,
        type: 'S',
        reason: '',
        days: 1,
        file: null
    });

    const submit = (e) => {
        e.preventDefault();
        post(route('student-permissions.store'), {
            forceFormData: true,
            onSuccess: () => Swal.fire('Terkirim', 'Izin telah diajukan ke Wali Kelas', 'success')
        });
    };

    return (
        <AuthenticatedLayout header={<h2 className="font-semibold text-xl text-gray-800">Pengajuan Izin</h2>}>
            <Head title="Ajukan Izin" />
            <div className="py-6 max-w-lg mx-auto">
                <div className="bg-white p-6 shadow sm:rounded-lg">
                    <form onSubmit={submit}>
                        <div className="mb-4">
                            <InputLabel value="Jenis Izin" />
                            <select className="w-full border-gray-300 rounded mt-1" value={data.type} onChange={e => setData('type', e.target.value)}>
                                <option value="S">Sakit</option>
                                <option value="I">Izin / Keperluan</option>
                            </select>
                        </div>

                        <div className="mb-4">
                            <InputLabel value="Berapa Hari?" />
                            <input type="number" min="1" className="w-full border-gray-300 rounded mt-1" value={data.days} onChange={e => setData('days', e.target.value)} />
                        </div>

                        <div className="mb-4">
                            <InputLabel value="Alasan Lengkap" />
                            <textarea className="w-full border-gray-300 rounded mt-1" rows="3" value={data.reason} onChange={e => setData('reason', e.target.value)} required></textarea>
                        </div>

                        <div className="mb-4">
                            <InputLabel value="Bukti Foto (Surat Dokter/Undangan)" />
                            <input type="file" className="w-full text-sm" onChange={e => setData('file', e.target.files[0])} />
                            <InputError message={errors.file} className="mt-1" />
                        </div>

                        <PrimaryButton disabled={processing} className="w-full justify-center">Kirim Pengajuan</PrimaryButton>
                    </form>
                </div>
            </div>
        </AuthenticatedLayout>
    );
}