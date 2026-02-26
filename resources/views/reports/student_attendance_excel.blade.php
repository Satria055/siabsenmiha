<table>
    <thead>
        <tr>
            <td colspan="{{ 2 + $daysInMonth + 5 }}" style="font-size: 16px; font-weight: bold; text-align: center;">
                {{ strtoupper($school->name) }}
            </td>
        </tr>
        <tr>
            <td colspan="{{ 2 + $daysInMonth + 5 }}" style="text-align: center;">
                LAPORAN ABSENSI KELAS: {{ strtoupper($classroom->name) }}
            </td>
        </tr>
        <tr>
            <td colspan="{{ 2 + $daysInMonth + 5 }}" style="text-align: center;">
                PERIODE: {{ strtoupper(\Carbon\Carbon::createFromDate($year, $month, 1)->isoFormat('MMMM Y')) }}
            </td>
        </tr>
        <tr><td></td></tr> 

        <tr>
            <th rowspan="2" style="font-weight: bold; text-align: center; vertical-align: middle; border: 1px solid black;">No</th>
            <th rowspan="2" style="font-weight: bold; text-align: center; vertical-align: middle; border: 1px solid black; width: 30px;">Nama Siswa</th>
            <th colspan="{{ $daysInMonth }}" style="font-weight: bold; text-align: center; border: 1px solid black;">Tanggal</th>
            <th colspan="5" style="font-weight: bold; text-align: center; border: 1px solid black;">Rekapitulasi</th>
        </tr>
        <tr>
            @for($d = 1; $d <= $daysInMonth; $d++)
                <th style="font-weight: bold; text-align: center; border: 1px solid black; width: 4px;">{{ $d }}</th>
            @endfor
            <th style="font-weight: bold; text-align: center; border: 1px solid black;">H</th>
            <th style="font-weight: bold; text-align: center; border: 1px solid black;">S</th>
            <th style="font-weight: bold; text-align: center; border: 1px solid black;">I</th>
            <th style="font-weight: bold; text-align: center; border: 1px solid black;">A</th>
            <th style="font-weight: bold; text-align: center; border: 1px solid black;">T</th>
        </tr>
    </thead>
    <tbody>
        @foreach($students as $index => $student)
            <tr>
                <td style="text-align: center; border: 1px solid black;">{{ $index + 1 }}</td>
                <td style="border: 1px solid black;">{{ strtoupper($student['name']) }}</td>
                
                @foreach($student['daily_log'] as $log)
                    @php
                        $bg = '';
                        if($log['code'] == 'A') $bg = '#ffcccc';
                        if($log['code'] == 'H') $bg = '#ccffcc';
                        if($log['code'] == 'T') $bg = '#fff4cc';
                        if($log['code'] == 'L') $bg = '#e0e0e0';
                    @endphp
                    <td style="text-align: center; border: 1px solid black; background-color: {{ $bg }}">
                        {{ $log['code'] == '-' ? '' : $log['code'] }}
                    </td>
                @endforeach

                <td style="text-align: center; border: 1px solid black;">{{ $student['stats']['hadir'] }}</td>
                <td style="text-align: center; border: 1px solid black;">{{ $student['stats']['sakit'] }}</td>
                <td style="text-align: center; border: 1px solid black;">{{ $student['stats']['izin'] }}</td>
                <td style="text-align: center; border: 1px solid black; font-weight: bold; color: {{ $student['stats']['alpha'] > 0 ? 'red' : 'black' }}">
                    {{ $student['stats']['alpha'] }}
                </td>
                <td style="text-align: center; border: 1px solid black;">{{ $student['stats']['terlambat_kali'] }}</td>
            </tr>
        @endforeach

        {{-- Spacer Row --}}
        <tr><td></td></tr>
        <tr><td></td></tr>

        {{-- BAGIAN TANDA TANGAN (EXCEL) --}}
        <tr>
            {{-- Offset kolom agar ada di kanan --}}
            <td colspan="{{ 2 + $daysInMonth + 1 }}"></td> 
            <td colspan="4" style="text-align: center;">
                {{ $date_print }}
            </td>
        </tr>
        <tr>
            <td colspan="{{ 2 + $daysInMonth + 1 }}"></td>
            <td colspan="4" style="text-align: center;">Wali Kelas,</td>
        </tr>
        <tr>
            <td colspan="{{ 2 + $daysInMonth + 1 }}"></td>
            <td colspan="4" height="60"></td> {{-- Space TTD --}}
        </tr>
        <tr>
            <td colspan="{{ 2 + $daysInMonth + 1 }}"></td>
            <td colspan="4" style="text-align: center; font-weight: bold; text-decoration: underline;">
                {{ $teacher ? $teacher->name : '.........................' }}
            </td>
        </tr>
        <tr>
            <td colspan="{{ 2 + $daysInMonth + 1 }}"></td>
            <td colspan="4" style="text-align: center;">
                NIPY. {{ $teacher ? ($teacher->nipy ?? '-') : '................' }}
            </td>
        </tr>
    </tbody>
</table>