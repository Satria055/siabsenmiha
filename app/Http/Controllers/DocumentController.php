<?php

namespace App\Http\Controllers;

use App\Models\Document;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;

class DocumentController extends Controller
{
    public function store(Request $request)
    {
        $request->validate([
            'name' => 'required|string|max:50',
            'file' => 'required|file|mimes:pdf,jpg,jpeg,png|max:2048', // Max 2MB
            'documentable_id' => 'required',
            'documentable_type' => 'required|string' // "student" atau "user"
        ]);

        // Mapping string pendek ke Model Class asli
        $modelMap = [
            'student' => 'App\Models\Student',
            'user' => 'App\Models\User',
        ];

        if (!array_key_exists($request->documentable_type, $modelMap)) {
            abort(400, 'Tipe dokumen tidak valid');
        }

        // Upload File
        $path = $request->file('file')->store('documents', 'public');

        Document::create([
            'documentable_id' => $request->documentable_id,
            'documentable_type' => $modelMap[$request->documentable_type],
            'name' => $request->name,
            'file_path' => $path,
        ]);

        return redirect()->back()->with('message', 'Dokumen berhasil diunggah.');
    }

    public function destroy(Document $document)
    {
        // Hapus file fisik
        if (Storage::disk('public')->exists($document->file_path)) {
            Storage::disk('public')->delete($document->file_path);
        }
        
        $document->delete();
        return redirect()->back()->with('message', 'Dokumen berhasil dihapus.');
    }
}