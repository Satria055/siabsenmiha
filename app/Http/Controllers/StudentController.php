<?php

namespace App\Http\Controllers;

use App\Models\Student;
use App\Models\Classroom;
use App\Models\School;
use App\Services\Student\StudentCardService;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Illuminate\Support\Facades\Storage;
use Barryvdh\DomPDF\Facade\Pdf;
use SimpleSoftwareIO\QrCode\Facades\QrCode;
use App\Exports\StudentsExport;
use App\Imports\StudentsImport;
use Maatwebsite\Excel\Facades\Excel;

class StudentController extends Controller
{
    protected $cardService;

    public function __construct(StudentCardService $cardService)
    {
        $this->cardService = $cardService;
    }

    public function index(Request $request)
    {
        $user = Auth::user();
        
        $query = Student::with(['school:id,name', 'classroom:id,name'])
            ->accessibleBy($user);

        if ($request->search) {
            $query->where(function($q) use ($request) {
                $q->where('name', 'like', '%'.$request->search.'%')
                  ->orWhere('nisn', 'like', '%'.$request->search.'%');
            });
        }
        
        if ($request->classroom_id) $query->where('classroom_id', $request->classroom_id);
        
        if ($request->school_id && $user->role === 'yayasan') {
            $query->where('school_id', $request->school_id);
        }

        $schools = ($user->role === 'yayasan') ? School::select('id', 'name')->orderBy('name')->get() : [];
        
        $classrooms = Classroom::query();
        if ($user->role !== 'yayasan') {
            $classrooms->where('school_id', $user->school_id);
        } elseif ($request->school_id) {
            $classrooms->where('school_id', $request->school_id);
        }
        
        return Inertia::render('Students/Index', [
            'students' => $query->latest()->paginate(10)->withQueryString(),
            'schools' => $schools,
            'classrooms' => $classrooms->select('id', 'name')->orderBy('name')->get(),
            'filters' => $request->only(['search', 'classroom_id', 'school_id']),
        ]);
    }

    public function store(Request $request)
    {
        if ($request->user()->role !== 'yayasan') {
            $request->merge(['school_id' => $request->user()->school_id]);
        }

        $validated = $request->validate([
            'school_id' => 'required|exists:schools,id',
            'classroom_id' => 'nullable|exists:classrooms,id',
            'name' => 'required|string|max:255',
            'nisn' => 'required|numeric|digits_between:10,12|unique:students,nisn',
            'nis' => 'nullable|string|max:20',
            'gender' => 'required|in:L,P',
            'phone' => 'nullable|string|max:20',
            'parent_phone' => 'nullable|string|max:20',
            'address' => 'nullable|string',
            'photo' => 'nullable|image|mimes:jpg,jpeg,png|max:2048',
        ]);

        $photoPath = $request->hasFile('photo') ? $request->file('photo')->store('photos/students', 'public') : null;

        $student = Student::create(array_merge($validated, ['photo' => $photoPath]));
        
        $this->cardService->ensureQrCodeExists($student);

        return back()->with('message', 'Data siswa berhasil ditambahkan.');
    }

    public function update(Request $request, Student $student)
    {
        if (!$request->user()->canAccessSchool($student->school_id)) abort(403);

        $validated = $request->validate([
            'school_id' => 'required|exists:schools,id',
            'classroom_id' => 'nullable|exists:classrooms,id',
            'name' => 'required|string|max:255',
            'nisn' => ['required', 'numeric', Rule::unique('students')->ignore($student->id)],
            'nis' => 'nullable|string',
            'gender' => 'required|in:L,P',
            'phone' => 'nullable|string',
            'parent_phone' => 'nullable|string',
            'address' => 'nullable|string',
            'photo' => 'nullable|image|mimes:jpg,jpeg,png|max:2048',
        ]);

        if ($request->hasFile('photo')) {
            if ($student->photo) Storage::disk('public')->delete($student->photo);
            $validated['photo'] = $request->file('photo')->store('photos/students', 'public');
        }

        $student->update($validated);

        return back()->with('message', 'Data siswa berhasil diperbarui.');
    }

    public function show(Student $student)
    {
        if (!Auth::user()->canAccessSchool($student->school_id)) abort(403);

        $student->load(['school', 'classroom', 'documents']);

        // Pastikan QR Code ada di database
        $this->cardService->ensureQrCodeExists($student);
        
        // Generate Live SVG untuk Web
        $qrCodeImage = 'data:image/svg+xml;base64,' . base64_encode(
            QrCode::format('svg')->size(200)->margin(1)->generate($student->qr_code)
        );

        return Inertia::render('Students/Show', [
            'student' => $student,
            'qrCodeImage' => $qrCodeImage
        ]);
    }

    public function destroy(Student $student)
    {
        if (!Auth::user()->canAccessSchool($student->school_id)) abort(403);

        if ($student->photo) Storage::disk('public')->delete($student->photo);
        foreach($student->documents as $doc) {
             if (Storage::disk('public')->exists($doc->file_path)) {
                Storage::disk('public')->delete($doc->file_path);
            }
            $doc->delete();
        }

        $student->delete();
        return back()->with('message', 'Data siswa berhasil dihapus.');
    }

    // =========================================================================
    // FITUR QR CODE & ID CARD (FIXED)
    // =========================================================================

    public function regenerateQr(Request $request, Student $student)
    {
        if (!Auth::user()->canAccessSchool($student->school_id)) abort(403);

        // Reset dan generate token baru
        $student->update(['qr_code' => null]);
        $this->cardService->ensureQrCodeExists($student);

        return back()->with('message', 'QR Code siswa berhasil diperbarui.');
    }

    public function printCard(Request $request, Student $student)
    {
        if (!Auth::user()->canAccessSchool($student->school_id)) abort(403);
        
        $this->cardService->ensureQrCodeExists($student);

        // 1. Ambil Data Dasar dari Service
        $cardData = $this->cardService->prepareCardData($student);

        // 2. [FIX] Override QR Path dengan Base64 Image yang Digenerate Live
        // Ini memastikan QR di PDF 100% sama dengan QR di database/Web, mengabaikan file lama
        $qrBase64 = base64_encode(
            QrCode::format('png')->size(300)->margin(1)->generate($student->qr_code)
        );
        $cardData['qr_path'] = 'data:image/png;base64,' . $qrBase64;

        // 3. Generate PDF
        $pdf = Pdf::loadView('pdf.student_card', ['cards' => [$cardData]])
            ->setPaper([0, 0, 153.01, 242.64], 'portrait');

        return $pdf->stream('IDCard_' . $student->nisn . '.pdf');
    }

    public function printClassCards(Request $request)
    {
        $request->validate(['classroom_id' => 'required|exists:classrooms,id']);
        $classroom = Classroom::findOrFail($request->classroom_id);
        
        if (!Auth::user()->canAccessSchool($classroom->school_id)) abort(403);

        $students = Student::where('classroom_id', $classroom->id)
            ->orderBy('name')
            ->get();

        if ($students->isEmpty()) return back()->with('error', 'Tidak ada siswa di kelas ini.');

        ini_set('memory_limit', '512M');
        ini_set('max_execution_time', 300); // Naikkan timeout untuk generate QR masal

        // Loop dan Generate QR Live untuk setiap siswa
        $cardsData = $students->map(function($student) {
            $this->cardService->ensureQrCodeExists($student);
            
            $data = $this->cardService->prepareCardData($student);
            
            // [FIX] Override QR Path dengan Base64 Live
            $qrBase64 = base64_encode(
                QrCode::format('png')->size(300)->margin(1)->generate($student->qr_code)
            );
            $data['qr_path'] = 'data:image/png;base64,' . $qrBase64;
            
            return $data;
        });

        $pdf = Pdf::loadView('pdf.student_card', ['cards' => $cardsData])
            ->setPaper([0, 0, 153.01, 242.64], 'portrait');

        return $pdf->stream('Bulk_IDCard_' . $classroom->name . '.pdf');
    }

    public function export(Request $request)
    {
        $schoolId = (Auth::user()->role === 'yayasan') ? $request->school_id : Auth::user()->school_id;
        return Excel::download(new StudentsExport($schoolId, $request->classroom_id), 'Data_Siswa.xlsx');
    }

    public function import(Request $request)
    {
        $request->validate([
            'file' => 'required|mimes:xlsx,xls,csv',
            'school_id' => 'required_if:role,yayasan'
        ]);
        $targetSchoolId = (Auth::user()->role === 'yayasan') ? $request->school_id : Auth::user()->school_id;
        Excel::import(new StudentsImport($targetSchoolId), $request->file('file'));
        return back()->with('message', 'Data siswa berhasil diimport.');
    }
    
    public function bulkDestroy(Request $request)
    {
        $request->validate(['ids' => 'required|array']);
        
        $students = Student::whereIn('id', $request->ids)
            ->accessibleBy(Auth::user()) 
            ->get();

        if ($students->isEmpty()) return back()->with('error', 'Tidak ada data valid.');

        $count = 0;
        foreach ($students as $student) {
            $this->destroy($student); 
            $count++;
        }

        return back()->with('message', "Berhasil menghapus {$count} data siswa.");
    }
}