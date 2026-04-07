import React, { useState, useEffect, useMemo, useRef } from 'react';
import { Calculator, BookOpen, Calendar, CheckCircle, AlertTriangle, Plus, Trash2, CalendarDays, X, Printer, ArrowLeft, Settings, Download, Upload, Info, Mail, CreditCard, ExternalLink, Heart, History, Users, Database, Save, HardDrive, Smartphone, LayoutList, FileSpreadsheet } from 'lucide-react';

// Ikon SVG Khusus untuk menggantikan ikon merek yang dihapus dari Lucide
const InstagramIcon = ({ className }) => (
  <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
    <rect width="20" height="20" x="2" y="2" rx="5" ry="5"></rect>
    <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z"></path>
    <line x1="17.5" x2="17.51" y1="6.5" y2="6.5"></line>
  </svg>
);

const FacebookIcon = ({ className }) => (
  <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
    <path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z"></path>
  </svg>
);

export default function App() {
  // --- STATE OFFLINE DB SYNC ---
  const [syncStatus, setSyncStatus] = useState('loading'); // 'loading', 'syncing', 'saved', 'saved-disk', 'error'
  const [isInitialLoad, setIsInitialLoad] = useState(true);
  const [fileHandle, setFileHandle] = useState(null); // State baru untuk akses hardisk langsung
  const [fileName, setFileName] = useState(''); // Menyimpan nama file yang ditautkan

  // --- STATE PWA INSTALLATION ---
  const [deferredPrompt, setDeferredPrompt] = useState(null);
  const [isInstallable, setIsInstallable] = useState(false);

  // 1. STATE: Pengaturan Waktu Global
  const [pengaturanWaktu, setPengaturanWaktu] = useState({
    semester: 'Ganjil',
    tahunMulai: new Date().getFullYear(),
  });

  // 2. STATE: Daftar Kelas / Mata Pelajaran (Manajemen Multi-Kelas)
  const [daftarKelas, setDaftarKelas] = useState([
    {
      id: 1,
      mataPelajaran: 'Matematika',
      kelas: 'X',
      jamPerPekan: 4,
      materi: [
        { id: 1, elemen: 'Aljabar dan Fungsi', bab: 'Eksponen dan Logaritma', jp: 16 },
        { id: 2, elemen: 'Bilangan', bab: 'Barisan dan Deret', jp: 12 },
      ]
    }
  ]);
  const [activeKelasId, setActiveKelasId] = useState(1);
  const activeKelas = daftarKelas.find(k => k.id === activeKelasId) || daftarKelas[0];
  const materi = activeKelas.materi || [];

  // 3. STATE: Kalender & Agenda (Global)
  const [dateStatuses, setDateStatuses] = useState({});
  const [agendas, setAgendas] = useState([
    { id: 1, startDate: `${new Date().getFullYear()}-08-17`, endDate: '', status: 'libur', desc: 'Hari Kemerdekaan RI' }
  ]);

  // 4. STATE: Profil Sekolah (Kop) & Guru (Tanda Tangan)
  const [profilSekolah, setProfilSekolah] = useState({
    pemerintah: 'PEMERINTAH PROVINSI KALIMANTAN TIMUR',
    dinas: 'DINAS PENDIDIKAN DAN KEBUDAYAAN',
    nama: 'SMA NEGERI 1 CONTOH',
    alamat: 'Jl. Pendidikan No. 123, Kota Belajar',
    telp: '081234567890',
    email: 'info@sman1contoh.sch.id',
    kodepos: '12345',
    website: 'www.sman1contoh.sch.id',
    logoPemprovUrl: 'https://upload.wikimedia.org/wikipedia/commons/thumb/0/0b/Garuda_Pancasila%2C_Coat_of_Arms_of_Indonesia.svg/120px-Garuda_Pancasila%2C_Coat_of_Arms_of_Indonesia.svg.png',
    logoUrl: 'https://upload.wikimedia.org/wikipedia/commons/thumb/9/9e/Logo_Tut_Wuri_Handayani.png/120px-Logo_Tut_Wuri_Handayani.png',
  });

  const [profilGuru, setProfilGuru] = useState({
    namaKepsek: 'Dr. Budi Santoso, M.Pd.',
    nipKepsek: '19700101 199512 1 001',
    namaGuru: 'Siti Aminah, S.Pd.',
    nipGuru: '19850505 201001 2 002',
    tempatTanggalTtd: 'Tenggarong, 17 Juli 2026'
  });

  // STATE: Modals & Views
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isAgendaModalOpen, setIsAgendaModalOpen] = useState(false);
  const [isPrintModalOpen, setIsPrintModalOpen] = useState(false);
  const [isSettingsModalOpen, setIsSettingsModalOpen] = useState(false); 
  const [isAboutModalOpen, setIsAboutModalOpen] = useState(false); 
  const fileInputRef = useRef(null);
  
  // STATE: Preview Mode (Menampilkan layout kertas)
  const [previewMode, setPreviewMode] = useState(null); 
  const [printConfig, setPrintConfig] = useState({
    kaldikFilter: 'semester',
    promesFilter: 'ganjil'
  });

  // === EFEK PWA INSTALLATION ===
  useEffect(() => {
    const handleBeforeInstallPrompt = (e) => {
      // Mencegah mini-infobar muncul secara otomatis di mobile
      e.preventDefault();
      // Menyimpan event agar bisa dipicu nanti
      setDeferredPrompt(e);
      // Memperbarui UI untuk menampilkan tombol install
      setIsInstallable(true);
    };

    const handleAppInstalled = () => {
      // Menyembunyikan tombol setelah aplikasi terinstal
      setIsInstallable(false);
      setDeferredPrompt(null);
      console.log('PWA berhasil diinstal!');
    };

    window.addEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
    window.addEventListener('appinstalled', handleAppInstalled);

    return () => {
      window.removeEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
      window.removeEventListener('appinstalled', handleAppInstalled);
    };
  }, []);

  const handleInstallClick = async () => {
    if (deferredPrompt) {
      // Menampilkan prompt instalasi asli dari browser
      deferredPrompt.prompt();
      // Menunggu pilihan pengguna
      const { outcome } = await deferredPrompt.userChoice;
      if (outcome === 'accepted') {
        console.log('Pengguna menerima instalasi PWA');
        setIsInstallable(false); // Sembunyikan tombol jika diterima
      } else {
        console.log('Pengguna menolak instalasi PWA');
      }
      setDeferredPrompt(null); // Reset prompt
    }
  };

  // === EFEK 1: MEMUAT DATA DARI LOCAL STORAGE (OFFLINE DB) ===
  useEffect(() => {
    try {
      const savedData = localStorage.getItem('db_rpetool');
      if (savedData) {
        const data = JSON.parse(savedData);
        if(data.pengaturanWaktu) setPengaturanWaktu(data.pengaturanWaktu);
        if(data.daftarKelas) setDaftarKelas(data.daftarKelas);
        if(data.activeKelasId) setActiveKelasId(data.activeKelasId);
        if(data.profilSekolah) setProfilSekolah(data.profilSekolah);
        if(data.profilGuru) setProfilGuru(data.profilGuru);
        if(data.dateStatuses) setDateStatuses(data.dateStatuses);
        if(data.agendas) setAgendas(data.agendas);
      }
      setSyncStatus('saved');
    } catch (error) {
      console.error("Gagal memuat database lokal:", error);
      setSyncStatus('error');
    } finally {
      setIsInitialLoad(false);
    }
  }, []);

  // === EFEK 2: MENYIMPAN DATA OTOMATIS KE LOCAL STORAGE & HARDISK LOKAL ===
  useEffect(() => {
    if (isInitialLoad) return;
    
    try {
      setSyncStatus('syncing'); 
      
      const timer = setTimeout(async () => {
        const dataToSave = {
          pengaturanWaktu, daftarKelas, activeKelasId, profilSekolah, profilGuru, dateStatuses, agendas
        };
        
        // 1. Selalu simpan ke Local Storage sebagai cadangan sekunder
        localStorage.setItem('db_rpetool', JSON.stringify(dataToSave));
        
        // 2. Jika user sudah menautkan file di komputer (Anti-Clear Cache), simpan langsung ke file tersebut!
        if (fileHandle) {
          try {
            const writable = await fileHandle.createWritable();
            await writable.write(JSON.stringify(dataToSave));
            await writable.close();
            setSyncStatus('saved-disk'); // Indikator Aman di Hardisk
          } catch (err) {
            console.error("Gagal menulis ke file hardisk", err);
            setSyncStatus('error');
          }
        } else {
          setSyncStatus('saved'); // Indikator hanya aman di Browser
        }
      }, 500); 

      return () => clearTimeout(timer);
    } catch (e) {
      console.error("Gagal menyimpan database lokal:", e);
      setSyncStatus('error');
    }
  }, [pengaturanWaktu, daftarKelas, activeKelasId, profilSekolah, profilGuru, dateStatuses, agendas, isInitialLoad, fileHandle]);


  // Helper function: Cek rentang agenda
  const isDateInAgendaRange = (dateStr, start, end) => {
    if (!start) return false;
    if (!end) return dateStr === start;
    return dateStr >= start && dateStr <= end;
  };

  // Kalkulasi Kalender berdasarkan Waktu Global
  const calendarData = useMemo(() => {
    const isGanjil = pengaturanWaktu.semester === 'Ganjil';
    const year = parseInt(pengaturanWaktu.tahunMulai) || new Date().getFullYear();
    const months = (previewMode === 'prota' || (previewMode === 'kaldik' && printConfig.kaldikFilter === 'tahun'))
      ? [6, 7, 8, 9, 10, 11, 0, 1, 2, 3, 4, 5] 
      : (isGanjil ? [6, 7, 8, 9, 10, 11] : [0, 1, 2, 3, 4, 5]);
      
    const actualYears = months.map(m => m >= 6 ? year : year + 1);

    return months.map((m, i) => {
      const y = actualYears[i];
      const date = new Date(y, m, 1);
      const monthName = date.toLocaleString('id-ID', { month: 'long' });
      const firstDayIndex = date.getDay();
      const daysInMonth = new Date(y, m + 1, 0).getDate();

      const weeks = [];
      let currentWeek = [];

      for (let j = 0; j < firstDayIndex; j++) currentWeek.push(null);

      for (let d = 1; d <= daysInMonth; d++) {
        const dateStr = `${y}-${String(m + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
        currentWeek.push(dateStr);
        if (currentWeek.length === 7) {
          weeks.push(currentWeek);
          currentWeek = [];
        }
      }
      if (currentWeek.length > 0) {
        while (currentWeek.length < 7) currentWeek.push(null);
        weeks.push(currentWeek);
      }

      return { id: m, name: monthName, year: y, weeks };
    });
  }, [pengaturanWaktu.semester, pengaturanWaktu.tahunMulai, previewMode, printConfig.kaldikFilter]);

  // Hitung RPE otomatis dari Kalender
  const rpe = useMemo(() => {
    return calendarData.map(month => {
      let totalPekan = 0;
      let pekanEfektif = 0;
      const weekStatuses = [];

      month.weeks.forEach(week => {
        const validDaysInMonth = week.filter(d => d !== null).length;
        if (validDaysInMonth >= 4) {
          totalPekan++;
          let countEfektif = 0;
          week.forEach((dateStr, idx) => {
            let status = 'efektif';
            if (dateStr) {
              const agendaItem = agendas.find(a => isDateInAgendaRange(dateStr, a.startDate, a.endDate));
              if (agendaItem && agendaItem.status) {
                status = agendaItem.status;
              } else {
                status = dateStatuses[dateStr] || (idx === 0 ? 'libur' : 'efektif');
              }
            } else {
              status = idx === 0 ? 'libur' : 'efektif';
            }
            if (status === 'efektif') countEfektif++;
          });

          if (countEfektif >= 3) {
            pekanEfektif++;
            weekStatuses.push('efektif');
          } else {
            weekStatuses.push('tidak-efektif');
          }
        } else {
          weekStatuses.push('invalid'); 
        }
      });

      return {
        id: month.id,
        nama: month.name,
        totalPekan,
        pekanTidakEfektif: totalPekan - pekanEfektif,
        totalPekanEfektif: pekanEfektif,
        weekStatuses
      };
    });
  }, [calendarData, dateStatuses, agendas]);

  // Perhitungan Jam untuk Kelas Aktif
  const totalPekan = rpe.reduce((sum, item) => sum + item.totalPekan, 0);
  const totalPekanTidakEfektif = rpe.reduce((sum, item) => sum + item.pekanTidakEfektif, 0);
  const totalPekanEfektif = totalPekan - totalPekanTidakEfektif;
  const totalJamEfektif = totalPekanEfektif * (Number(activeKelas.jamPerPekan) || 0);
  const totalAlokasiJam = materi.reduce((sum, item) => sum + (Number(item.jp) || 0), 0);
  const sisaJam = totalJamEfektif - totalAlokasiJam;

  // --- HANDLERS MULTI-KELAS & WAKTU ---
  const handleWaktuChange = (e) => setPengaturanWaktu({ ...pengaturanWaktu, [e.target.name]: e.target.value });
  
  const handleKelasChange = (e) => {
    setDaftarKelas(prev => prev.map(k => k.id === activeKelasId ? { ...k, [e.target.name]: e.target.value } : k));
  };

  const handleAddKelas = () => {
    const newId = daftarKelas.length > 0 ? Math.max(...daftarKelas.map(k => k.id)) + 1 : 1;
    setDaftarKelas([...daftarKelas, { id: newId, mataPelajaran: 'Mata Pelajaran Baru', kelas: 'Baru', jamPerPekan: 4, materi: [] }]);
    setActiveKelasId(newId);
  };

  const handleDeleteKelas = () => {
    if (daftarKelas.length <= 1) return;
    const newDaftar = daftarKelas.filter(k => k.id !== activeKelasId);
    setDaftarKelas(newDaftar);
    setActiveKelasId(newDaftar[0].id);
  };

  // --- HANDLERS MATERI (Terkait Kelas Aktif) ---
  const handleAddMateri = () => {
    setDaftarKelas(prev => prev.map(k => {
      if (k.id === activeKelasId) {
        const newId = k.materi.length > 0 ? Math.max(...k.materi.map(m => m.id)) + 1 : 1;
        return { ...k, materi: [...k.materi, { id: newId, elemen: '', bab: '', jp: 0 }] };
      }
      return k;
    }));
  };

  const handleMateriChange = (id, field, value) => {
    setDaftarKelas(prev => prev.map(k => {
      if (k.id === activeKelasId) {
        return { ...k, materi: k.materi.map(m => m.id === id ? { ...m, [field]: value } : m) };
      }
      return k;
    }));
  };

  const handleDeleteMateri = (id) => {
    setDaftarKelas(prev => prev.map(k => {
      if (k.id === activeKelasId) {
        return { ...k, materi: k.materi.filter(m => m.id !== id) };
      }
      return k;
    }));
  };

  // --- HANDLERS KALENDER & LAINNYA ---
  const handleDateClick = (dateStr, dayIndex) => {
    if (previewMode) return;
    if (agendas.some(a => isDateInAgendaRange(dateStr, a.startDate, a.endDate))) return;
    setDateStatuses(prev => {
      const current = prev[dateStr] || (dayIndex === 0 ? 'libur' : 'efektif');
      const next = current === 'efektif' ? 'libur' : current === 'libur' ? 'ujian' : current === 'ujian' ? 'kegiatan' : 'efektif';
      const isDefault = (dayIndex === 0 && next === 'libur') || (dayIndex !== 0 && next === 'efektif');
      const newStatuses = { ...prev };
      if (isDefault) delete newStatuses[dateStr];
      else newStatuses[dateStr] = next;
      return newStatuses;
    });
  };

  const getDayInfo = (dateStr, dayIndex) => {
    const agendaItem = agendas.find(a => isDateInAgendaRange(dateStr, a.startDate, a.endDate));
    if (agendaItem) return { status: agendaItem.status, desc: agendaItem.desc };
    if (dateStatuses[dateStr]) return { status: dateStatuses[dateStr], desc: '' };
    if (dayIndex === 0) return { status: 'libur', desc: 'Minggu' };
    return { status: 'efektif', desc: '' };
  };

  const colorMap = {
    'efektif': 'bg-white hover:bg-slate-100 text-slate-800',
    'libur': 'bg-red-500 hover:bg-red-600 text-white font-bold',
    'ujian': 'bg-amber-500 hover:bg-amber-600 text-white font-bold',
    'kegiatan': 'bg-blue-500 hover:bg-blue-600 text-white font-bold'
  };

  const handleAddAgenda = () => setAgendas([...agendas, { id: agendas.length > 0 ? Math.max(...agendas.map(a => a.id)) + 1 : 1, startDate: '', endDate: '', status: 'libur', desc: '' }]);
  const handleAgendaChange = (id, field, value) => setAgendas(agendas.map(item => item.id === id ? { ...item, [field]: value } : item));
  const handleDeleteAgenda = (id) => setAgendas(agendas.filter(item => item.id !== id));

  const handleProfilSekolahChange = (e) => setProfilSekolah({ ...profilSekolah, [e.target.name]: e.target.value });
  const handleProfilGuruChange = (e) => setProfilGuru({ ...profilGuru, [e.target.name]: e.target.value });

  // === FITUR DB OFFLINE MANUAL & AKSES HARDISK LANGSUNG ===
  
  // Fitur Baru: Membuat file baru di komputer dan menautkannya
  const handleCreateAndLinkFile = async () => {
    try {
      const handle = await window.showSaveFilePicker({
        suggestedName: 'db_rpetool.db',
        types: [{ description: 'Database RPE (.db)', accept: { 'application/json': ['.db', '.json'] } }]
      });
      setFileHandle(handle);
      setFileName(handle.name);

      const dataToSave = { pengaturanWaktu, daftarKelas, activeKelasId, profilSekolah, profilGuru, dateStatuses, agendas };
      const writable = await handle.createWritable();
      await writable.write(JSON.stringify(dataToSave));
      await writable.close();
      setIsSettingsModalOpen(false);
    } catch (error) {
      console.log("Pembuatan file dibatalkan atau browser tidak mendukung.");
    }
  };

  // Fitur Baru: Membuka file lama dari komputer dan menautkannya
  const handleOpenAndLinkFile = async () => {
    try {
      const [handle] = await window.showOpenFilePicker({
        types: [{ description: 'Database RPE (.db)', accept: { 'application/json': ['.db', '.json'] } }],
        multiple: false
      });
      setFileHandle(handle);
      setFileName(handle.name);

      const file = await handle.getFile();
      const contents = await file.text();
      const data = JSON.parse(contents);

      if (data.identitas) { 
        setPengaturanWaktu({ semester: data.identitas.semester, tahunMulai: data.identitas.tahunMulai });
        setDaftarKelas([{ id: 1, mataPelajaran: data.identitas.mataPelajaran, kelas: data.identitas.kelas, jamPerPekan: data.identitas.jamPerPekan, materi: data.materi || [] }]);
        setActiveKelasId(1);
      } else {
        if(data.pengaturanWaktu) setPengaturanWaktu(data.pengaturanWaktu);
        if(data.daftarKelas) setDaftarKelas(data.daftarKelas);
        if(data.activeKelasId) setActiveKelasId(data.activeKelasId);
      }
      if(data.profilSekolah) setProfilSekolah(data.profilSekolah);
      if(data.profilGuru) setProfilGuru(data.profilGuru);
      if(data.dateStatuses) setDateStatuses(data.dateStatuses);
      if(data.agendas) setAgendas(data.agendas);
      
      setIsSettingsModalOpen(false);
    } catch (error) {
      console.log("Gagal membuka file", error);
    }
  };

  // Cadangan Manual
  const handleBackup = () => {
    const data = { pengaturanWaktu, daftarKelas, activeKelasId, profilSekolah, profilGuru, dateStatuses, agendas };
    const blob = new Blob([JSON.stringify(data)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `db_rpetool.db`; // NAMA FILE DIUBAH MENJADI .db
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleRestore = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const data = JSON.parse(event.target.result);
        if (data.identitas) { // Fallback jika membaca file versi awal
          setPengaturanWaktu({ semester: data.identitas.semester, tahunMulai: data.identitas.tahunMulai });
          setDaftarKelas([{ id: 1, mataPelajaran: data.identitas.mataPelajaran, kelas: data.identitas.kelas, jamPerPekan: data.identitas.jamPerPekan, materi: data.materi || [] }]);
          setActiveKelasId(1);
        } else {
          if(data.pengaturanWaktu) setPengaturanWaktu(data.pengaturanWaktu);
          if(data.daftarKelas) setDaftarKelas(data.daftarKelas);
          if(data.activeKelasId) setActiveKelasId(data.activeKelasId);
        }
        if(data.profilSekolah) setProfilSekolah(data.profilSekolah);
        if(data.profilGuru) setProfilGuru(data.profilGuru);
        if(data.dateStatuses) setDateStatuses(data.dateStatuses);
        if(data.agendas) setAgendas(data.agendas);
        
        // Memaksa simpan ke LocalStorage segera setelah restore
        localStorage.setItem('db_rpetool', JSON.stringify(data));
        
        setIsSettingsModalOpen(false);
      } catch (err) {
        alert("Gagal membaca file! Pastikan file adalah format db_rpetool.db yang sah.");
        console.error("Format file tidak valid!", err);
      }
    };
    reader.readAsText(file);
    e.target.value = null; 
  };

  const handlePrintAction = (docType) => {
    setIsPrintModalOpen(false);
    setPreviewMode(docType); 
  };

  // --- RENDER HALAMAN PRINT PREVIEW ---
  if (previewMode) {
    const isPromes = previewMode === 'promes';
    
    return (
      <div className="min-h-screen bg-slate-200 py-8 px-4 text-black print:bg-white print:p-0 print:py-0" style={{ fontFamily: "'Roboto', Arial, sans-serif", WebkitPrintColorAdjust: 'exact', printColorAdjust: 'exact' }}>
        <style>
          {`@import url('https://fonts.googleapis.com/css2?family=Roboto:wght@400;500;700&display=swap');`}
        </style>
        
        {/* Tombol Navigasi */}
        <div className="max-w-[297mm] mx-auto mb-6 flex justify-between items-center print:hidden">
          <button onClick={() => setPreviewMode(null)} className="flex items-center bg-white hover:bg-slate-100 text-slate-700 px-4 py-2 rounded-lg shadow font-sans font-medium transition-colors">
            <ArrowLeft className="w-5 h-5 mr-2" /> Kembali ke Aplikasi
          </button>
          <div className="flex gap-3">
            <button onClick={() => window.print()} className="flex items-center bg-blue-600 hover:bg-blue-700 text-white px-6 py-2 rounded-lg shadow-lg font-sans font-bold transition-colors">
              <Printer className="w-5 h-5 mr-2" /> Print PDF Sekarang
            </button>
          </div>
        </div>

        {/* Kertas Dokumen */}
        <div className={`bg-white mx-auto shadow-2xl print:shadow-none ${isPromes ? 'max-w-[297mm] p-6' : 'max-w-[210mm] p-10 min-h-[297mm]'}`}>
          
          {/* KOP DOKUMEN */}
          <div className="flex items-center justify-between border-b-4 border-black pb-4 mb-6">
            <div className="w-24 shrink-0 flex justify-center">
              <img src={profilSekolah.logoPemprovUrl} alt="Logo Pemprov" className="w-20 h-24 object-contain" onError={(e) => {e.target.onerror = null; e.target.src="https://upload.wikimedia.org/wikipedia/commons/thumb/0/0b/Garuda_Pancasila%2C_Coat_of_Arms_of_Indonesia.svg/120px-Garuda_Pancasila%2C_Coat_of_Arms_of_Indonesia.svg.png"}} />
            </div>
            <div className="flex-1 text-center px-4">
              {profilSekolah.pemerintah && <h2 className="text-lg font-bold uppercase tracking-wide leading-none mb-1">{profilSekolah.pemerintah}</h2>}
              {profilSekolah.dinas && <h2 className="text-lg font-bold uppercase tracking-wide leading-none mb-2">{profilSekolah.dinas}</h2>}
              <h1 className="text-2xl font-bold uppercase tracking-widest leading-none mb-2">{profilSekolah.nama}</h1>
              <p className="text-sm leading-tight mb-0.5">{profilSekolah.alamat}, Kode Pos: {profilSekolah.kodepos}</p>
              <p className="text-sm leading-tight">Telp: {profilSekolah.telp} | Email: {profilSekolah.email} | Website: {profilSekolah.website}</p>
            </div>
            <div className="w-24 shrink-0 flex justify-center">
              <img src={profilSekolah.logoUrl} alt="Logo Sekolah" className="w-20 h-24 object-contain" onError={(e) => {e.target.onerror = null; e.target.src="https://upload.wikimedia.org/wikipedia/commons/thumb/9/9e/Logo_Tut_Wuri_Handayani.png/120px-Logo_Tut_Wuri_Handayani.png"}} />
            </div>
          </div>

          {/* JUDUL DOKUMEN */}
          <div className="text-center mb-6">
            <h2 className="text-xl font-bold uppercase tracking-widest">
              {previewMode === 'kaldik' && 'Kalender Pendidikan dan RPE'}
              {previewMode === 'prota' && 'Program Tahunan (Prota)'}
              {previewMode === 'promes' && 'Program Semester (Promes)'}
            </h2>
            <p className="text-sm mt-1">Tahun Pelajaran {pengaturanWaktu.tahunMulai}/{Number(pengaturanWaktu.tahunMulai)+1}</p>
          </div>

          {/* TABEL IDENTITAS */}
          <table className="w-full text-sm mb-6">
            <tbody>
              <tr>
                <td className="w-40 font-bold py-1">Mata Pelajaran</td><td className="w-4">:</td><td>{activeKelas.mataPelajaran}</td>
                <td className="w-32 font-bold py-1">Semester</td><td className="w-4">:</td><td>{previewMode === 'prota' ? 'Ganjil & Genap' : pengaturanWaktu.semester}</td>
              </tr>
              <tr>
                <td className="font-bold py-1">Kelas / Fase</td><td>:</td><td>{activeKelas.kelas}</td>
                <td className="font-bold py-1">Jam / Pekan</td><td>:</td><td>{activeKelas.jamPerPekan} JP</td>
              </tr>
            </tbody>
          </table>

          {/* KONTEN: PROMES */}
          {previewMode === 'promes' && (
            <div className="overflow-x-auto">
              <table className="w-full border-collapse border border-black text-xs text-center">
                <thead>
                  <tr className="bg-slate-100">
                    <th className="border border-black p-2" rowSpan={2}>No</th>
                    <th className="border border-black p-2 w-32" rowSpan={2}>Elemen Pembelajaran</th>
                    <th className="border border-black p-2 w-48" rowSpan={2}>Bab / Materi Pokok</th>
                    <th className="border border-black p-2" rowSpan={2}>JP</th>
                    {calendarData.map(m => (
                      <th key={m.id} className="border border-black p-1" colSpan={rpe.find(r => r.id === m.id)?.weekStatuses.filter(ws => ws !== 'invalid').length || 0}>
                        {m.name}
                      </th>
                    ))}
                  </tr>
                  <tr className="bg-slate-100">
                    {rpe.map(m => m.weekStatuses.map((ws, i) => {
                      if (ws === 'invalid') return null;
                      return <th key={`${m.id}-${i}`} className="border border-black p-1 w-6">{i+1}</th>
                    }))}
                  </tr>
                </thead>
                <tbody>
                  {materi.map((mat, idx) => (
                    <tr key={mat.id}>
                      <td className="border border-black p-2">{idx + 1}</td>
                      <td className="border border-black p-2 text-left">{mat.elemen}</td>
                      <td className="border border-black p-2 text-left">{mat.bab}</td>
                      <td className="border border-black p-2 font-bold">{mat.jp}</td>
                      {rpe.map(m => m.weekStatuses.map((ws, i) => {
                        if (ws === 'invalid') return null;
                        const isHoliday = ws === 'tidak-efektif';
                        return (
                          <td key={`${m.id}-${i}`} className={`border border-black p-1 ${isHoliday ? 'bg-gray-300 pattern-diagonal-lines' : ''}`}></td>
                        );
                      }))}
                    </tr>
                  ))}
                  <tr>
                    <td colSpan={3} className="border border-black p-2 font-bold text-right">TOTAL ALOKASI JP :</td>
                    <td className="border border-black p-2 font-bold">{totalAlokasiJam}</td>
                    <td colSpan={100} className="border border-black bg-slate-100"></td>
                  </tr>
                </tbody>
              </table>
              <div className="mt-4 flex gap-4 text-xs">
                <div className="flex items-center"><div className="w-4 h-4 bg-gray-300 border border-black mr-2"></div> = Pekan Tidak Efektif / Libur / Ujian</div>
              </div>
            </div>
          )}

          {/* KONTEN: PROTA */}
          {previewMode === 'prota' && (
            <table className="w-full border-collapse border border-black text-sm">
              <thead>
                <tr className="bg-slate-100">
                  <th className="border border-black p-3 w-12 text-center">No</th>
                  <th className="border border-black p-3 text-center">Semester</th>
                  <th className="border border-black p-3 text-left w-48">Elemen Pembelajaran</th>
                  <th className="border border-black p-3 text-left">Kompetensi Dasar / Bab Materi</th>
                  <th className="border border-black p-3 w-24 text-center">Alokasi JP</th>
                </tr>
              </thead>
              <tbody>
                {materi.map((mat, idx) => (
                  <tr key={mat.id}>
                    <td className="border border-black p-3 text-center">{idx + 1}</td>
                    {idx === 0 && (
                      <td className="border border-black p-3 text-center font-bold" rowSpan={materi.length}>
                        {pengaturanWaktu.semester}
                      </td>
                    )}
                    <td className="border border-black p-3">{mat.elemen}</td>
                    <td className="border border-black p-3">{mat.bab}</td>
                    <td className="border border-black p-3 text-center font-bold">{mat.jp} JP</td>
                  </tr>
                ))}
                <tr className="bg-slate-100 font-bold">
                  <td colSpan={4} className="border border-black p-3 text-right">TOTAL JAM PELAJARAN :</td>
                  <td className="border border-black p-3 text-center">{totalAlokasiJam} JP</td>
                </tr>
              </tbody>
            </table>
          )}

          {/* KONTEN: KALDIK & RPE */}
          {previewMode === 'kaldik' && (
            <>
              <h3 className="font-bold text-lg mb-2">A. Kalender Pendidikan</h3>
              <div className="grid grid-cols-2 md:grid-cols-3 gap-4 mb-6">
                {calendarData.map((month) => (
                  <div key={month.id} className="break-inside-avoid">
                    <table className="w-full text-center border-collapse border border-black text-xs">
                      <thead>
                        <tr>
                          <th colSpan="7" className="font-bold border border-black bg-slate-200 p-1 uppercase">
                            {month.name} {month.year}
                          </th>
                        </tr>
                        <tr className="bg-slate-100">
                          <th className="border border-black p-1 text-red-600">M</th>
                          <th className="border border-black p-1">S</th>
                          <th className="border border-black p-1">S</th>
                          <th className="border border-black p-1">R</th>
                          <th className="border border-black p-1">K</th>
                          <th className="border border-black p-1">J</th>
                          <th className="border border-black p-1">S</th>
                        </tr>
                      </thead>
                      <tbody>
                        {month.weeks.map((week, wIdx) => (
                          <tr key={wIdx}>
                            {week.map((dateStr, dIdx) => {
                              if (!dateStr) return <td key={dIdx} className="border border-black bg-gray-50"></td>;
                              const { status } = getDayInfo(dateStr, dIdx);
                              const dayNum = parseInt(dateStr.split('-')[2], 10);
                              
                              let bgClass = '', textClass = '';
                              if (status === 'libur') { bgClass = 'bg-red-500'; textClass = 'text-white font-bold'; } 
                              else if (status === 'ujian') { bgClass = 'bg-amber-400'; textClass = 'text-black font-bold'; } 
                              else if (status === 'kegiatan') { bgClass = 'bg-blue-500'; textClass = 'text-white font-bold'; } 
                              else if (dIdx === 0) { textClass = 'text-red-600'; }

                              return <td key={dIdx} className={`border border-black p-1 ${bgClass} ${textClass}`}>{dayNum}</td>;
                            })}
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                ))}
              </div>

              <h3 className="font-bold text-lg mb-2 mt-6">B. Keterangan Warna & Agenda</h3>
              <div className="flex flex-wrap gap-4 mb-3 text-sm">
                <div className="flex items-center"><div className="w-4 h-4 border border-black mr-2"></div> Efektif</div>
                <div className="flex items-center"><div className="w-4 h-4 bg-amber-400 border border-black mr-2"></div> Ujian / Penilaian</div>
                <div className="flex items-center"><div className="w-4 h-4 bg-red-500 border border-black mr-2"></div> Libur</div>
                <div className="flex items-center"><div className="w-4 h-4 bg-blue-500 border border-black mr-2"></div> Kegiatan Lain</div>
              </div>
              <ul className="list-disc pl-5 text-sm space-y-1 mb-8">
                {agendas.length === 0 ? <li className="text-gray-500">Tidak ada agenda khusus.</li> : null}
                {agendas.map((ag, i) => (
                  <li key={i}>
                    <span className="font-semibold">{ag.startDate} {ag.endDate ? `- ${ag.endDate}` : ''}</span> : {ag.desc} 
                  </li>
                ))}
              </ul>

              <div className="print:break-before-page pt-4 print:pt-0 mt-8 print:mt-0 border-t-2 border-dashed border-slate-300 print:border-none">
                <h3 className="font-bold text-lg mb-2">C. Rincian Pekan Efektif (RPE)</h3>
                <table className="w-full text-sm text-left border-collapse border border-black mb-6 break-inside-avoid">
                  <thead className="bg-slate-100 text-black">
                    <tr>
                      <th className="border border-black p-2 text-center">Bulan</th>
                      <th className="border border-black p-2 text-center">Total Pekan</th>
                      <th className="border border-black p-2 text-center">Pekan Tidak Efektif</th>
                      <th className="border border-black p-2 text-center">Pekan Efektif</th>
                    </tr>
                  </thead>
                  <tbody>
                    {rpe.map((item) => (
                      <tr key={item.id}>
                        <td className="border border-black p-2">{item.nama}</td>
                        <td className="border border-black p-2 text-center">{item.totalPekan}</td>
                        <td className="border border-black p-2 text-center">{item.pekanTidakEfektif}</td>
                        <td className="border border-black p-2 text-center font-bold">{item.totalPekanEfektif}</td>
                      </tr>
                    ))}
                    <tr className="bg-slate-200 font-bold">
                      <td className="border border-black p-2 text-center">TOTAL</td>
                      <td className="border border-black p-2 text-center">{totalPekan}</td>
                      <td className="border border-black p-2 text-center">{totalPekanTidakEfektif}</td>
                      <td className="border border-black p-2 text-center">{totalPekanEfektif}</td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </>
          )}

          {/* TEMPAT TANDA TANGAN (Umum untuk semua dokumen) */}
          <div className="mt-16 flex justify-between text-sm px-8 break-inside-avoid">
            <div className="text-center">
              <p>Mengetahui,</p>
              <p>Kepala Sekolah</p>
              <div className="h-24"></div>
              <p className="font-bold underline">{profilGuru.namaKepsek}</p>
              <p>NIP. {profilGuru.nipKepsek}</p>
            </div>
            <div className="text-center">
              <p>{profilGuru.tempatTanggalTtd}</p>
              <p>Guru Mata Pelajaran</p>
              <div className="h-24"></div>
              <p className="font-bold underline">{profilGuru.namaGuru}</p>
              <p>NIP. {profilGuru.nipGuru}</p>
            </div>
          </div>

        </div>
      </div>
    );
  }

  // --- RENDER HALAMAN UTAMA APLIKASI ---
  return (
    <div className="min-h-screen bg-slate-50 p-4 md:p-8 font-sans text-slate-800">
      
      <div className="max-w-5xl mx-auto space-y-6">
        
        {/* Header & Status Sinkronisasi DB Offline */}
        <div className="bg-blue-600 text-white p-6 rounded-xl shadow-lg flex flex-col md:flex-row justify-between items-start md:items-center gap-4 print:hidden">
          <div className="flex items-center space-x-4">
            <Calculator className="w-10 h-10" />
            <div>
              <h1 className="text-2xl font-bold">Kalkulator RPE & Alokasi Waktu</h1>
              <div className="flex items-center mt-1">
                {syncStatus === 'loading' && <span className="flex items-center text-xs text-blue-100 bg-blue-500 px-2 py-0.5 rounded-full">Memuat Database...</span>}
                {syncStatus === 'syncing' && <span className="flex items-center text-xs text-blue-100 bg-blue-500 px-2 py-0.5 rounded-full"><Database className="w-3 h-3 mr-1 animate-pulse" /> Menyimpan...</span>}
                {syncStatus === 'saved' && <span className="flex items-center text-xs text-amber-100 bg-amber-600 px-2 py-0.5 rounded-full shadow-sm"><Save className="w-3 h-3 mr-1" /> Tersimpan di Browser (Rentan)</span>}
                {syncStatus === 'saved-disk' && <span className="flex items-center text-xs text-indigo-100 bg-indigo-600 px-2 py-0.5 rounded-full shadow-sm border border-indigo-400"><HardDrive className="w-3 h-3 mr-1" /> Aman di {fileName}</span>}
                {syncStatus === 'error' && <span className="flex items-center text-xs text-red-100 bg-red-500 px-2 py-0.5 rounded-full"><AlertTriangle className="w-3 h-3 mr-1" /> Gagal Menyimpan</span>}
              </div>
            </div>
          </div>
          
          {/* Kelompok Tombol Header */}
          <div className="flex flex-col sm:flex-row gap-2 w-full md:w-auto">
            {/* Tombol Install PWA (Akan muncul jika valid dan belum terinstal) */}
            {isInstallable && (
              <button onClick={handleInstallClick} className="flex items-center bg-emerald-500 hover:bg-emerald-600 px-5 py-2.5 rounded-xl text-sm font-bold transition-colors border border-emerald-400 w-full sm:w-auto justify-center shadow-md">
                <Smartphone className="w-5 h-5 mr-2" /> Install App
              </button>
            )}
            <button onClick={() => setIsAboutModalOpen(true)} className="flex items-center bg-blue-700 hover:bg-blue-800 px-5 py-2.5 rounded-xl text-sm font-bold transition-colors border border-blue-500 w-full sm:w-auto justify-center shadow-md">
              <Info className="w-5 h-5 mr-2" /> Tentang & Donasi
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Kolom Kiri: Input Data */}
          <div className="lg:col-span-2 space-y-6">
            
            {/* Section 1: Pengaturan Profil Kelas & Waktu */}
            <div className="bg-white p-6 rounded-xl shadow border border-slate-100">
              <h2 className="text-lg font-semibold mb-4 flex items-center border-b pb-2 text-slate-800">
                <BookOpen className="w-5 h-5 mr-2 text-blue-500" /> Profil Kelas & Pengaturan Waktu
              </h2>
              
              {/* Blok Pilihan Kelas (Bisa Multiple) */}
              <div className="mb-6 bg-slate-50 p-4 rounded-xl border border-slate-200 shadow-inner">
                <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-3 gap-2">
                  <label className="font-bold text-slate-700 text-sm flex items-center">
                    <Users className="w-4 h-4 mr-2 text-indigo-500"/> Pilih / Kelola Kelas Aktif
                  </label>
                  <div className="flex gap-2 w-full sm:w-auto">
                    <button onClick={handleAddKelas} className="flex-1 sm:flex-none text-xs bg-emerald-100 text-emerald-700 px-3 py-1.5 rounded-md font-bold hover:bg-emerald-200 transition-colors shadow-sm">+ Kelas Baru</button>
                    {daftarKelas.length > 1 && (
                      <button onClick={handleDeleteKelas} className="flex-1 sm:flex-none text-xs bg-red-100 text-red-700 px-3 py-1.5 rounded-md font-bold hover:bg-red-200 transition-colors shadow-sm">Hapus Kelas</button>
                    )}
                  </div>
                </div>
                
                <select 
                  value={activeKelasId} 
                  onChange={e => setActiveKelasId(Number(e.target.value))} 
                  className="w-full p-2.5 border border-slate-300 rounded-lg bg-white font-bold text-blue-700 focus:ring-2 focus:ring-blue-500 outline-none mb-4 shadow-sm"
                >
                  {daftarKelas.map(k => (
                    <option key={k.id} value={k.id}>{k.mataPelajaran} - Kelas/Fase {k.kelas}</option>
                  ))}
                </select>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                  <div>
                    <label className="block text-xs font-bold text-slate-500 mb-1">Mata Pelajaran</label>
                    <input type="text" name="mataPelajaran" value={activeKelas.mataPelajaran} onChange={handleKelasChange} className="w-full p-2 border border-slate-300 rounded-md bg-white text-sm focus:ring-2 focus:ring-indigo-500 outline-none" />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-500 mb-1">Kelas / Fase</label>
                    <input type="text" name="kelas" value={activeKelas.kelas} onChange={handleKelasChange} className="w-full p-2 border border-slate-300 rounded-md bg-white text-sm focus:ring-2 focus:ring-indigo-500 outline-none" />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-500 mb-1">Jam Pelajaran / Pekan</label>
                    <div className="flex items-center">
                      <input type="number" name="jamPerPekan" value={activeKelas.jamPerPekan} onChange={handleKelasChange} min="1" className="w-full p-2 border border-slate-300 border-r-0 rounded-l-md bg-white text-sm focus:ring-2 focus:ring-indigo-500 outline-none" />
                      <span className="bg-slate-200 p-2 border border-slate-300 rounded-r-md text-xs font-bold text-slate-600">JP</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Blok Pengaturan Global (Semester & Tahun) */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-bold text-slate-600 mb-1">Semester (Global)</label>
                  <select name="semester" value={pengaturanWaktu.semester} onChange={handleWaktuChange} className="w-full p-2.5 border rounded-lg bg-white shadow-sm focus:ring-2 focus:ring-blue-500 outline-none">
                    <option value="Ganjil">Ganjil</option><option value="Genap">Genap</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-bold text-slate-600 mb-1">Tahun Pelajaran (Global)</label>
                  <div className="flex items-center shadow-sm rounded-lg overflow-hidden border">
                    <input type="number" name="tahunMulai" value={pengaturanWaktu.tahunMulai} onChange={handleWaktuChange} className="w-full p-2.5 bg-white text-center outline-none focus:ring-2 focus:ring-blue-500" />
                    <span className="bg-slate-100 p-2.5 border-x font-bold text-slate-500">/</span>
                    <input type="number" disabled value={Number(pengaturanWaktu.tahunMulai) + 1} className="w-full p-2.5 bg-slate-50 text-slate-400 text-center font-bold cursor-not-allowed" />
                  </div>
                </div>
              </div>
            </div>

            {/* Section 2: Hitung Pekan Efektif */}
            <div className="bg-white p-6 rounded-xl shadow border border-slate-100">
              <div className="flex justify-between items-center mb-4 border-b pb-2">
                <h2 className="text-lg font-semibold flex items-center">
                  <Calendar className="w-5 h-5 mr-2 text-indigo-500" /> Kalender Pendidikan & RPE
                </h2>
              </div>
              <div className="mb-4 flex flex-wrap gap-4 text-sm bg-slate-50 p-3 rounded-lg border">
                <div className="flex items-center"><div className="w-4 h-4 rounded bg-white border mr-2"></div> Efektif</div>
                <div className="flex items-center"><div className="w-4 h-4 rounded bg-amber-500 mr-2"></div> Ujian</div>
                <div className="flex items-center"><div className="w-4 h-4 rounded bg-red-500 mr-2"></div> Libur</div>
                <div className="flex items-center"><div className="w-4 h-4 rounded bg-blue-500 mr-2"></div> Kegiatan</div>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4 mb-6">
                {calendarData.map((month) => (
                  <div key={month.id} className="border border-slate-200 rounded-lg p-3 shadow-sm bg-slate-50/50">
                    <div className="text-center font-bold text-slate-700 mb-2">{month.name} {month.year}</div>
                    <div className="grid grid-cols-7 gap-1 text-center text-[10px] mb-1 font-semibold text-slate-400">
                      <div className="text-red-400">Min</div><div>Sen</div><div>Sel</div><div>Rab</div><div>Kam</div><div>Jum</div><div>Sab</div>
                    </div>
                    <div className="space-y-1">
                      {month.weeks.map((week, wIdx) => (
                        <div key={wIdx} className="grid grid-cols-7 gap-1">
                          {week.map((dateStr, dIdx) => {
                            if (!dateStr) return <div key={dIdx} className="aspect-square w-full"></div>;
                            const { status, desc } = getDayInfo(dateStr, dIdx);
                            const dayNum = parseInt(dateStr.split('-')[2], 10);
                            const isAgenda = agendas.some(a => isDateInAgendaRange(dateStr, a.startDate, a.endDate));
                            return (
                              <button key={dIdx} onClick={() => handleDateClick(dateStr, dIdx)}
                                className={`aspect-square flex items-center justify-center w-full text-xs rounded border transition-transform hover:scale-105 ${colorMap[status]} ${isAgenda ? 'border-slate-800 ring-1 ring-slate-800 font-extrabold' : 'border-slate-200'}`}
                                title={`${dateStr} - ${status.toUpperCase()}${desc ? `\nKeterangan: ${desc}` : ''}`}>
                                {dayNum}
                              </button>
                            );
                          })}
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Bagian Ringkasan Pengaturan */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="bg-white p-6 rounded-xl shadow border border-slate-100 flex flex-col justify-between items-start gap-4">
                <div>
                  <h2 className="text-base font-semibold flex items-center">
                    <CalendarDays className="w-5 h-5 mr-2 text-purple-500" /> Agenda & Libur Nasional
                  </h2>
                  <p className="text-xs text-slate-500 mt-1">{agendas.length} agenda telah diatur.</p>
                </div>
                <button onClick={() => setIsAgendaModalOpen(true)} className="bg-purple-500 hover:bg-purple-600 text-white px-4 py-2 rounded-lg text-sm font-medium w-full">Atur Agenda</button>
              </div>

              <div className="bg-white p-6 rounded-xl shadow border border-slate-100 flex flex-col justify-between items-start gap-4">
                <div>
                  <h2 className="text-base font-semibold flex items-center">
                    <BookOpen className="w-5 h-5 mr-2 text-emerald-500" /> Alokasi Waktu Materi
                  </h2>
                  <p className="text-xs text-slate-500 mt-1">{materi.length} Bab ({totalAlokasiJam} JP) telah diatur untuk {activeKelas.mataPelajaran}.</p>
                </div>
                <button onClick={() => setIsModalOpen(true)} className="bg-emerald-500 hover:bg-emerald-600 text-white px-4 py-2 rounded-lg text-sm font-medium w-full">Atur Materi Kelas Ini</button>
              </div>
            </div>

          </div>

          {/* Kolom Kanan: Dashboard & Ringkasan */}
          <div className="space-y-6">
            <div className="bg-slate-800 text-white p-6 rounded-xl shadow-lg sticky top-6">
              <h3 className="text-lg font-semibold mb-4 border-b border-slate-600 pb-2">Ringkasan <span className="text-blue-300">{activeKelas.mataPelajaran}</span></h3>
              
              <div className="space-y-4">
                <div className="bg-slate-700 p-4 rounded-lg">
                  <p className="text-slate-300 text-sm mb-1">Total Pekan Efektif</p>
                  <p className="text-3xl font-bold">{totalPekanEfektif} <span className="text-base font-normal text-slate-400">pekan</span></p>
                </div>
                
                <div className="bg-indigo-600 p-4 rounded-lg shadow-inner">
                  <p className="text-indigo-200 text-sm mb-1">Jam Tersedia (1 Semester)</p>
                  <p className="text-4xl font-bold">{totalJamEfektif} <span className="text-xl font-normal text-indigo-300">JP</span></p>
                </div>

                <div className="bg-slate-700 p-4 rounded-lg">
                  <p className="text-slate-300 text-sm mb-1">Jam Dialokasikan</p>
                  <p className="text-3xl font-bold">{totalAlokasiJam} <span className="text-base font-normal text-slate-400">JP</span></p>
                </div>

                {/* Status Bar */}
                <div className={`p-4 rounded-lg border-2 ${sisaJam === 0 ? 'bg-emerald-900/50 border-emerald-500' : sisaJam > 0 ? 'bg-amber-900/50 border-amber-500' : 'bg-red-900/50 border-red-500'}`}>
                  <div className="flex items-start">
                    {sisaJam === 0 ? <CheckCircle className="w-6 h-6 text-emerald-400 mr-2" /> : <AlertTriangle className={`w-6 h-6 mr-2 ${sisaJam > 0 ? 'text-amber-400' : 'text-red-400'}`} />}
                    <div>
                      <p className={`font-bold ${sisaJam === 0 ? 'text-emerald-400' : sisaJam > 0 ? 'text-amber-400' : 'text-red-400'}`}>
                        {sisaJam === 0 ? 'Alokasi Sempurna' : sisaJam > 0 ? `Sisa Waktu: ${sisaJam} JP` : `Kekurangan: ${Math.abs(sisaJam)} JP`}
                      </p>
                    </div>
                  </div>
                </div>

                {/* Tombol Pengaturan Sekolah & Backup Manual */}
                <button onClick={() => setIsSettingsModalOpen(true)} className="w-full mt-6 bg-slate-700 hover:bg-slate-600 text-white border border-slate-500 p-3 rounded-xl flex items-center justify-center font-bold text-sm transition-transform transform hover:scale-[1.02] shadow-sm">
                  <Settings className="w-5 h-5 mr-2 text-slate-300" /> Ekspor/Impor Database Offline
                </button>

                {/* Tombol Buka Preview Cetak */}
                <button onClick={() => setIsPrintModalOpen(true)} className="w-full mt-3 bg-white hover:bg-slate-100 text-slate-800 border-2 border-slate-300 p-4 rounded-xl flex items-center justify-center font-bold text-lg transition-transform transform hover:scale-[1.02] shadow-sm">
                  <Printer className="w-6 h-6 mr-2 text-blue-600" /> Cetak Dokumen Kelas Ini
                </button>

              </div>
            </div>
          </div>
        </div>
      </div>
      
      {/* MODAL MATERI */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-sm p-4">
          <div className="bg-white rounded-xl shadow-2xl w-full max-w-4xl max-h-[90vh] flex flex-col">
            <div className="flex justify-between items-center p-6 border-b bg-emerald-50">
              <div>
                <h2 className="text-xl font-bold flex text-emerald-800"><BookOpen className="w-6 h-6 mr-2 text-emerald-600"/> Alokasi Materi</h2>
                <p className="text-sm text-emerald-600 font-medium mt-1">Mengatur materi untuk: <b>{activeKelas.mataPelajaran} (Kelas {activeKelas.kelas})</b></p>
              </div>
              <button onClick={() => setIsModalOpen(false)} className="bg-emerald-200 text-emerald-700 p-2 rounded-full hover:bg-emerald-300 transition-colors"><X/></button>
            </div>
            <div className="p-6 overflow-y-auto flex-1 space-y-3 bg-slate-50">
              {materi.map((item, index) => (
                <div key={item.id} className="flex flex-col md:flex-row items-center gap-3 bg-white p-3 rounded-lg border">
                  <div className="font-bold text-slate-400 w-6 text-center">{index + 1}.</div>
                  <div className="flex-1 grid grid-cols-1 sm:grid-cols-2 gap-2 w-full">
                    <input type="text" placeholder="Elemen Pembelajaran" value={item.elemen || ''} onChange={(e) => handleMateriChange(item.id, 'elemen', e.target.value)} className="w-full p-2 border rounded outline-none focus:ring-2 focus:ring-emerald-500"/>
                    <input type="text" placeholder="Nama Bab / Topik" value={item.bab} onChange={(e) => handleMateriChange(item.id, 'bab', e.target.value)} className="w-full p-2 border rounded outline-none focus:ring-2 focus:ring-emerald-500"/>
                  </div>
                  <div className="flex items-center w-full md:w-32 mt-2 md:mt-0">
                    <input type="number" min="0" value={item.jp} onChange={(e) => handleMateriChange(item.id, 'jp', e.target.value)} className="w-full p-2 border rounded-l text-center outline-none focus:ring-2 focus:ring-emerald-500"/>
                    <span className="bg-slate-200 p-2 border border-l-0 rounded-r text-sm">JP</span>
                  </div>
                  <button onClick={() => handleDeleteMateri(item.id)} className="p-2 text-red-400 hover:text-red-600 mt-2 md:mt-0 w-full md:w-auto flex justify-center border border-transparent hover:border-red-100 rounded"><Trash2/></button>
                </div>
              ))}
              <button onClick={handleAddMateri} className="w-full p-3 rounded-lg border-dashed border-2 border-emerald-300 text-emerald-600 font-bold hover:bg-emerald-50">+ Tambah Bab Baru</button>
            </div>
            <div className="p-6 border-t flex justify-between items-center bg-white">
              <p className="text-sm font-medium text-slate-500">Total Alokasi Kelas Ini: <span className="font-bold text-lg text-slate-800 ml-1">{totalAlokasiJam} JP</span></p>
              <button onClick={() => setIsModalOpen(false)} className="bg-slate-800 text-white px-6 py-2 rounded-lg">Tutup (Otomatis Tersimpan)</button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL AGENDA */}
      {isAgendaModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-sm p-4">
          <div className="bg-white rounded-xl shadow-2xl w-full max-w-4xl max-h-[90vh] flex flex-col">
            <div className="flex justify-between items-center p-6 border-b"><h2 className="text-xl font-bold flex"><CalendarDays className="w-6 h-6 mr-2 text-purple-500"/> Agenda & Libur (Global)</h2><button onClick={() => setIsAgendaModalOpen(false)}><X/></button></div>
            <div className="p-6 overflow-y-auto flex-1 space-y-3 bg-slate-50">
              {agendas.map((item, index) => (
                <div key={item.id} className="flex flex-col xl:flex-row items-center gap-2 bg-white p-4 rounded-lg border">
                  <div className="font-bold text-slate-400 w-6 hidden xl:block">{index + 1}.</div>
                  <div className="flex w-full xl:w-auto items-center gap-2">
                    <input type="date" value={item.startDate} onChange={(e) => handleAgendaChange(item.id, 'startDate', e.target.value)} className="w-full p-2 border rounded"/>
                    <span>-</span>
                    <input type="date" value={item.endDate} onChange={(e) => handleAgendaChange(item.id, 'endDate', e.target.value)} className="w-full p-2 border rounded"/>
                  </div>
                  <div className="flex w-full xl:flex-1 gap-2 mt-2 xl:mt-0">
                    <select value={item.status} onChange={(e) => handleAgendaChange(item.id, 'status', e.target.value)} className="p-2 border rounded"><option value="libur">Libur</option><option value="kegiatan">Kegiatan</option><option value="ujian">Ujian</option></select>
                    <input type="text" placeholder="Keterangan" value={item.desc} onChange={(e) => handleAgendaChange(item.id, 'desc', e.target.value)} className="flex-1 p-2 border rounded"/>
                    <button onClick={() => handleDeleteAgenda(item.id)} className="p-2 text-red-400"><Trash2/></button>
                  </div>
                </div>
              ))}
              <button onClick={handleAddAgenda} className="w-full p-3 rounded-lg border-dashed border-2 border-purple-300 text-purple-600 font-bold hover:bg-purple-50">+ Tambah Agenda Baru</button>
            </div>
            <div className="p-6 border-t flex justify-end"><button onClick={() => setIsAgendaModalOpen(false)} className="bg-slate-800 text-white px-6 py-2 rounded-lg">Tutup (Otomatis Tersimpan)</button></div>
          </div>
        </div>
      )}

      {/* MODAL CETAK DOKUMEN PILIHAN */}
      {isPrintModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-sm p-4">
          <div className="bg-white rounded-xl shadow-2xl w-full max-w-2xl overflow-hidden">
            <div className="flex justify-between items-center p-6 bg-slate-800 text-white">
              <div>
                <h2 className="text-xl font-bold flex items-center"><Printer className="w-6 h-6 mr-3 text-blue-400" /> Pratinjau Dokumen</h2>
                <p className="text-sm text-slate-300 mt-1">Dokumen yang dicetak akan menggunakan data <b>{activeKelas.mataPelajaran} (Kelas {activeKelas.kelas})</b>.</p>
              </div>
              <button onClick={() => setIsPrintModalOpen(false)} className="text-slate-300 hover:text-white"><X /></button>
            </div>
            <div className="p-6 bg-slate-50 space-y-4">
              
              <div className="bg-white p-5 rounded-xl border flex flex-col sm:flex-row justify-between items-center gap-4">
                <div className="flex items-center w-full"><CalendarDays className="w-6 h-6 text-indigo-600 bg-indigo-100 p-1 rounded mr-3" /> <h3 className="font-bold text-slate-800">Kalender Pendidikan & RPE</h3></div>
                <div className="flex gap-2 w-full sm:w-auto">
                  <select value={printConfig.kaldikFilter} onChange={(e) => setPrintConfig({...printConfig, kaldikFilter: e.target.value})} className="p-2 text-sm border rounded">
                    <option value="semester">Semester Ini</option><option value="tahun">1 Tahun Penuh</option>
                  </select>
                  <button onClick={() => handlePrintAction('kaldik')} className="bg-indigo-600 text-white px-4 py-2 rounded-lg text-sm whitespace-nowrap">Lihat Preview</button>
                </div>
              </div>

              <div className="bg-white p-5 rounded-xl border flex flex-col sm:flex-row justify-between items-center gap-4">
                <div className="flex items-center w-full"><LayoutList className="w-6 h-6 text-emerald-600 bg-emerald-100 p-1 rounded mr-3" /> <h3 className="font-bold text-slate-800">Program Tahunan (Prota)</h3></div>
                <button onClick={() => handlePrintAction('prota')} className="bg-emerald-600 text-white px-4 py-2 rounded-lg text-sm whitespace-nowrap w-full sm:w-auto">Lihat Preview Prota</button>
              </div>

              <div className="bg-white p-5 rounded-xl border flex flex-col sm:flex-row justify-between items-center gap-4">
                <div className="flex items-center w-full"><FileSpreadsheet className="w-6 h-6 text-blue-600 bg-blue-100 p-1 rounded mr-3" /> <h3 className="font-bold text-slate-800">Program Semester (Promes)</h3></div>
                <button onClick={() => handlePrintAction('promes')} className="bg-blue-600 text-white px-4 py-2 rounded-lg text-sm whitespace-nowrap w-full sm:w-auto">Lihat Preview Promes</button>
              </div>

            </div>
          </div>
        </div>
      )}

      {/* MODAL PENGATURAN SEKOLAH & BACKUP */}
      {isSettingsModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-sm p-4">
          <div className="bg-white rounded-xl shadow-2xl w-full max-w-4xl max-h-[90vh] flex flex-col animate-in fade-in zoom-in duration-200">
            <div className="flex justify-between items-center p-6 border-b bg-slate-800 text-white rounded-t-xl">
              <h2 className="text-xl font-bold flex items-center"><Database className="w-6 h-6 mr-3 text-slate-300" /> Pengaturan Sekolah & Ekspor Database</h2>
              <button onClick={() => setIsSettingsModalOpen(false)} className="text-slate-300 hover:text-white"><X /></button>
            </div>
            
            <div className="p-6 overflow-y-auto flex-1 bg-slate-50 space-y-6">
              
              <div className="bg-blue-50 border border-blue-200 p-4 rounded-xl flex items-start">
                <HardDrive className="w-6 h-6 text-blue-500 mr-3 shrink-0" />
                <div>
                  <p className="font-bold text-blue-800 text-sm">Mode Penyimpanan Lokal (Offline DB)</p>
                  <p className="text-xs text-blue-700 mt-1">Aplikasi ini berjalan 100% tanpa internet. Setiap perubahan yang Anda buat akan otomatis tersimpan di dalam memori browser Anda. Gunakan opsi <b>Ekspor ke File .db</b> di bawah jika Anda ingin membagikan aplikasi beserta isinya ke guru/sekolah lain.</p>
                </div>
              </div>

              <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm">
                <h3 className="font-bold text-lg border-b pb-2 mb-4 text-slate-700">Identitas Sekolah (Kop Surat)</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="md:col-span-2"><label className="block text-xs font-bold text-slate-500 mb-1">Nama Instansi / Pemerintah (Baris 1)</label><input type="text" name="pemerintah" value={profilSekolah.pemerintah} onChange={handleProfilSekolahChange} className="w-full p-2 border rounded bg-slate-50 outline-none focus:ring-2 focus:ring-blue-500" placeholder="Misal: PEMERINTAH PROVINSI KALIMANTAN TIMUR"/></div>
                  <div className="md:col-span-2"><label className="block text-xs font-bold text-slate-500 mb-1">Nama Dinas / Yayasan (Baris 2)</label><input type="text" name="dinas" value={profilSekolah.dinas} onChange={handleProfilSekolahChange} className="w-full p-2 border rounded bg-slate-50 outline-none focus:ring-2 focus:ring-blue-500" placeholder="Misal: DINAS PENDIDIKAN DAN KEBUDAYAAN"/></div>
                  <div><label className="block text-xs font-bold text-slate-500 mb-1">Nama Sekolah</label><input type="text" name="nama" value={profilSekolah.nama} onChange={handleProfilSekolahChange} className="w-full p-2 border rounded bg-slate-50 outline-none focus:ring-2 focus:ring-blue-500"/></div>
                  <div><label className="block text-xs font-bold text-slate-500 mb-1">Alamat Email</label><input type="email" name="email" value={profilSekolah.email} onChange={handleProfilSekolahChange} className="w-full p-2 border rounded bg-slate-50 outline-none focus:ring-2 focus:ring-blue-500"/></div>
                  <div className="md:col-span-2"><label className="block text-xs font-bold text-slate-500 mb-1">Alamat Sekolah</label><input type="text" name="alamat" value={profilSekolah.alamat} onChange={handleProfilSekolahChange} className="w-full p-2 border rounded bg-slate-50 outline-none focus:ring-2 focus:ring-blue-500"/></div>
                  <div><label className="block text-xs font-bold text-slate-500 mb-1">No. Telp / HP</label><input type="text" name="telp" value={profilSekolah.telp} onChange={handleProfilSekolahChange} className="w-full p-2 border rounded bg-slate-50 outline-none focus:ring-2 focus:ring-blue-500"/></div>
                  <div><label className="block text-xs font-bold text-slate-500 mb-1">Kode Pos</label><input type="text" name="kodepos" value={profilSekolah.kodepos} onChange={handleProfilSekolahChange} className="w-full p-2 border rounded bg-slate-50 outline-none focus:ring-2 focus:ring-blue-500"/></div>
                  <div><label className="block text-xs font-bold text-slate-500 mb-1">Website</label><input type="text" name="website" value={profilSekolah.website} onChange={handleProfilSekolahChange} className="w-full p-2 border rounded bg-slate-50 outline-none focus:ring-2 focus:ring-blue-500"/></div>
                  <div><label className="block text-xs font-bold text-slate-500 mb-1">URL Logo Pemprov (Kiri)</label><input type="text" name="logoPemprovUrl" value={profilSekolah.logoPemprovUrl} onChange={handleProfilSekolahChange} className="w-full p-2 border rounded bg-slate-50 outline-none focus:ring-2 focus:ring-blue-500" placeholder="https://..."/></div>
                  <div><label className="block text-xs font-bold text-slate-500 mb-1">URL Logo Sekolah (Kanan)</label><input type="text" name="logoUrl" value={profilSekolah.logoUrl} onChange={handleProfilSekolahChange} className="w-full p-2 border rounded bg-slate-50 outline-none focus:ring-2 focus:ring-blue-500" placeholder="https://..."/></div>
                </div>
              </div>

              <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm">
                <h3 className="font-bold text-lg border-b pb-2 mb-4 text-slate-700">Identitas Penandatangan</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div><label className="block text-xs font-bold text-slate-500 mb-1">Nama Kepala Sekolah</label><input type="text" name="namaKepsek" value={profilGuru.namaKepsek} onChange={handleProfilGuruChange} className="w-full p-2 border rounded bg-slate-50 outline-none focus:ring-2 focus:ring-blue-500"/></div>
                  <div><label className="block text-xs font-bold text-slate-500 mb-1">NIP Kepala Sekolah</label><input type="text" name="nipKepsek" value={profilGuru.nipKepsek} onChange={handleProfilGuruChange} className="w-full p-2 border rounded bg-slate-50 outline-none focus:ring-2 focus:ring-blue-500"/></div>
                  <div><label className="block text-xs font-bold text-slate-500 mb-1">Nama Guru Mata Pelajaran</label><input type="text" name="namaGuru" value={profilGuru.namaGuru} onChange={handleProfilGuruChange} className="w-full p-2 border rounded bg-slate-50 outline-none focus:ring-2 focus:ring-blue-500"/></div>
                  <div><label className="block text-xs font-bold text-slate-500 mb-1">NIP / NIPPPK Guru</label><input type="text" name="nipGuru" value={profilGuru.nipGuru} onChange={handleProfilGuruChange} className="w-full p-2 border rounded bg-slate-50 outline-none focus:ring-2 focus:ring-blue-500"/></div>
                  <div className="md:col-span-2"><label className="block text-xs font-bold text-slate-500 mb-1">Tempat & Tanggal Tanda Tangan</label><input type="text" name="tempatTanggalTtd" value={profilGuru.tempatTanggalTtd} onChange={handleProfilGuruChange} className="w-full p-2 border rounded bg-slate-50 outline-none focus:ring-2 focus:ring-blue-500" placeholder="Misal: Jakarta, 15 Juli 2026"/></div>
                </div>
              </div>

              <div className="bg-slate-800 p-5 rounded-xl border border-slate-700 shadow-sm flex flex-col items-start gap-4">
                <div className="w-full">
                  <h3 className="font-bold text-lg text-white">Manajemen Database Offline</h3>
                  <p className="text-xs text-slate-300 mt-1">Kelola penyimpanan data Anda secara offline tanpa perlu khawatir kehilangan data saat Clear Cache.</p>
                </div>

                {/* Fitur Baru: Koneksi Langsung ke Hardisk */}
                <div className="w-full bg-slate-900 rounded-lg p-4 border border-indigo-500/50 relative overflow-hidden">
                  <div className="absolute top-0 right-0 bg-indigo-500 text-white text-[10px] font-bold px-2 py-1 rounded-bl-lg">ANTI CLEAR CACHE</div>
                  <h4 className="font-bold text-indigo-400 text-sm mb-1 flex items-center"><HardDrive className="w-4 h-4 mr-2" /> Tautkan Langsung ke Hardisk</h4>
                  <p className="text-xs text-slate-400 mb-3">Aplikasi akan otomatis menulis setiap perubahan langsung ke file `.db` di dalam folder komputer Anda secara permanen. (Khusus Chrome/Edge).</p>
                  <div className="flex flex-wrap gap-2">
                    <button onClick={handleCreateAndLinkFile} className="flex items-center bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded-lg text-xs font-bold transition-colors">
                      <Plus className="w-4 h-4 mr-2" /> Buat File .db Baru
                    </button>
                    <button onClick={handleOpenAndLinkFile} className="flex items-center bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded-lg text-xs font-bold transition-colors">
                      <Database className="w-4 h-4 mr-2" /> Buka File .db Lama
                    </button>
                  </div>
                  {fileHandle && <p className="text-xs text-emerald-400 mt-3 font-bold flex items-center bg-emerald-900/30 p-2 rounded border border-emerald-800"><CheckCircle className="w-4 h-4 mr-2" /> Sedang Tertaut pada file: {fileName}</p>}
                </div>

                <div className="w-full flex gap-2 border-t border-slate-700 pt-4">
                  <button onClick={handleBackup} className="flex-1 flex items-center justify-center bg-slate-600 hover:bg-slate-700 text-white px-4 py-2 rounded-lg text-xs font-bold transition-colors">
                    <Download className="w-4 h-4 mr-2" /> Unduh Manual (.db)
                  </button>
                  <input type="file" accept=".db,.json" ref={fileInputRef} onChange={handleRestore} className="hidden" />
                  <button onClick={() => fileInputRef.current.click()} className="flex-1 flex items-center justify-center bg-slate-600 hover:bg-slate-700 text-white px-4 py-2 rounded-lg text-xs font-bold transition-colors">
                    <Upload className="w-4 h-4 mr-2" /> Upload Manual
                  </button>
                </div>
              </div>

            </div>
            <div className="p-6 border-t bg-white rounded-b-xl flex justify-end">
              <button onClick={() => setIsSettingsModalOpen(false)} className="bg-slate-800 hover:bg-slate-900 text-white px-6 py-2.5 rounded-lg font-medium shadow-md">Tutup Panel</button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL TENTANG APLIKASI & CHANGELOG */}
      {isAboutModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/70 backdrop-blur-sm p-4 print:hidden">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-4xl max-h-[90vh] flex flex-col animate-in fade-in zoom-in duration-200 overflow-hidden">
            <div className="flex justify-between items-center p-6 border-b bg-gradient-to-r from-blue-700 to-indigo-800 text-white">
              <div>
                <h2 className="text-xl font-bold flex items-center">
                  <Info className="w-6 h-6 mr-3 text-blue-200" /> Tentang Aplikasi & Pengembang
                </h2>
              </div>
              <button onClick={() => setIsAboutModalOpen(false)} className="text-blue-200 hover:text-white bg-white/10 hover:bg-white/20 p-2 rounded-full transition-colors">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-6 bg-slate-50">
              <div className="grid grid-cols-1 lg:grid-cols-5 gap-8">
                
                {/* Kolom Kiri: Profil & Donasi */}
                <div className="lg:col-span-2 space-y-6">
                  <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm text-center relative overflow-hidden">
                    <div className="h-20 bg-gradient-to-r from-blue-100 to-indigo-100 absolute top-0 left-0 right-0"></div>
                    <div className="relative inline-block mb-3 mt-4">
                      <img 
                        src="https://blogger.googleusercontent.com/img/b/R29vZ2xl/AVvXsEjJMsGJu8dd9KOCzehcHPXRFZTAsakHdsyhYfeXDn0da5y3tVtMH7YnDpg6upnL0IwJ_45g0sdHazzq-mhdPhojQBeRbW9V69mM5wJwZ4bcsnJH17XEO08Cu_URCRD_j8eSmLqkqNUJOFj78VWQ4KEXFPL915N97CjcOMEv4mpcz-hHpDORop618dGwvwW7/w133-h200-rw/profil.png" 
                        alt="Foto Profil" 
                        className="w-32 h-40 rounded-2xl object-cover border-4 border-white shadow-md mx-auto relative z-10 bg-white"
                      />
                    </div>
                    <h3 className="text-xl font-bold text-slate-800 relative z-10">Fadli Rahman</h3>
                    <p className="text-sm text-slate-500 font-medium mb-4 relative z-10">SMK Negeri 2 Sebulu</p>
                    
                    <div className="flex justify-center space-x-3 mb-6 relative z-10">
                      <a href="mailto:fadhli_rahman@ymail.com" className="p-2 bg-slate-50 text-slate-600 hover:bg-red-100 hover:text-red-600 rounded-full transition-colors border border-slate-100 shadow-sm" title="Email">
                        <Mail className="w-5 h-5" />
                      </a>
                      <a href="https://www.instagram.com/fadhli.arrasyid/" target="_blank" rel="noreferrer" className="p-2 bg-slate-50 text-slate-600 hover:bg-pink-100 hover:text-pink-600 rounded-full transition-colors border border-slate-100 shadow-sm" title="Instagram">
                        <InstagramIcon className="w-5 h-5" />
                      </a>
                      <a href="https://web.facebook.com/clouds.strife2" target="_blank" rel="noreferrer" className="p-2 bg-slate-50 text-slate-600 hover:bg-blue-100 hover:text-blue-600 rounded-full transition-colors border border-slate-100 shadow-sm" title="Facebook">
                        <FacebookIcon className="w-5 h-5" />
                      </a>
                    </div>

                    <div className="bg-amber-50 rounded-xl p-5 border border-amber-200 text-left relative overflow-hidden">
                      <Heart className="w-24 h-24 text-amber-500/10 absolute -bottom-4 -right-4" />
                      <h4 className="font-bold text-amber-800 mb-2 flex items-center text-sm">
                        <Heart className="w-4 h-4 mr-2 text-amber-500 fill-amber-500" /> Dukung Pengembang
                      </h4>
                      <p className="text-xs text-amber-700 mb-4 leading-relaxed relative z-10">
                        Jika aplikasi ini membantu memperingan tugas Anda, pertimbangkan untuk memberikan donasi seikhlasnya.
                      </p>
                      
                      <div className="bg-white p-3 rounded-lg border border-amber-100 mb-3 relative z-10 shadow-sm">
                        <div className="flex items-center text-xs font-bold text-slate-700 mb-1">
                          <CreditCard className="w-4 h-4 mr-2 text-slate-400" /> Transfer Bank
                        </div>
                        <p className="text-xs text-slate-600 pl-6">Bank Kaltimtara: <span className="font-mono font-bold text-blue-600 text-sm">0062322853</span></p>
                        <p className="text-xs text-slate-600 pl-6">a.n. Fadli Rahman</p>
                      </div>

                      <a href="https://saweria.co/fadlirahman87" target="_blank" rel="noreferrer" className="w-full flex items-center justify-center bg-amber-500 hover:bg-amber-600 text-white px-4 py-2.5 rounded-lg text-sm font-bold transition-transform transform hover:scale-[1.02] shadow-sm relative z-10">
                        <ExternalLink className="w-4 h-4 mr-2" /> Donasi via Saweria
                      </a>
                    </div>
                  </div>
                </div>

                {/* Kolom Kanan: Log Aplikasi (Timeline) & Deskripsi */}
                <div className="lg:col-span-3 space-y-6">

                  {/* NEW: Deskripsi Aplikasi */}
                  <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
                    <h3 className="text-lg font-bold text-slate-800 border-b pb-3 mb-4 flex items-center">
                      <Calculator className="w-5 h-5 mr-2 text-blue-500" />
                      Kalkulator RPE & Prota Promes
                    </h3>
                    <p className="text-sm text-slate-600 leading-relaxed mb-4">
                      Kalkulator RPE & Alokasi Waktu adalah aplikasi alat bantu cerdas yang dirancang khusus untuk mempermudah guru dan tenaga pendidik di Indonesia dalam menyusun administrasi pembelajaran. Aplikasi ini mengotomatiskan proses perhitungan Rincian Pekan Efektif (RPE), penyusunan Program Tahunan (Prota), dan Program Semester (Promes).
                    </p>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div className="flex items-start">
                        <CheckCircle className="w-4 h-4 text-emerald-500 mr-2 shrink-0 mt-0.5" />
                        <span className="text-xs text-slate-700">Kalkulasi Pekan Efektif Otomatis</span>
                      </div>
                      <div className="flex items-start">
                        <CheckCircle className="w-4 h-4 text-emerald-500 mr-2 shrink-0 mt-0.5" />
                        <span className="text-xs text-slate-700">Manajemen Lintas Kelas & Mapel</span>
                      </div>
                      <div className="flex items-start">
                        <CheckCircle className="w-4 h-4 text-emerald-500 mr-2 shrink-0 mt-0.5" />
                        <span className="text-xs text-slate-700">Database Offline & Anti-Clear Cache</span>
                      </div>
                      <div className="flex items-start">
                        <CheckCircle className="w-4 h-4 text-emerald-500 mr-2 shrink-0 mt-0.5" />
                        <span className="text-xs text-slate-700">Cetak Dokumen Langsung ke PDF</span>
                      </div>
                    </div>
                  </div>

                  {/* Changelog */}
                  <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm h-full">
                    <h3 className="text-lg font-bold text-slate-800 border-b pb-3 mb-5 flex items-center">
                      <History className="w-5 h-5 mr-2 text-indigo-500" />
                      Log Pembaruan Aplikasi (Changelog)
                    </h3>
                    
                    <div className="space-y-4 border-l-2 border-slate-200 pl-4 ml-2">

                      {/* Versi 1.7.0 */}
                      <div className="relative">
                        <div className="absolute w-3.5 h-3.5 bg-blue-500 rounded-full -left-[24px] top-1.5 border-2 border-white shadow-sm"></div>
                        <div className="bg-blue-50 p-4 rounded-lg border border-blue-100 shadow-sm">
                          <div className="flex items-center justify-between mb-1">
                            <span className="font-bold text-blue-700">v1.7.0</span>
                            <span className="text-[10px] font-bold text-blue-600 bg-blue-200 px-2 py-0.5 rounded-full uppercase tracking-wider">Terbaru</span>
                          </div>
                          <ul className="text-xs text-slate-700 space-y-1 mt-2 list-disc pl-4">
                            <li>Penambahan <strong>Deskripsi Aplikasi</strong> pada menu Tentang.</li>
                            <li>Rilis Fitur <strong>Tautkan ke Hardisk (File System Access)</strong>. Solusi permanen anti-clear cache tanpa perlu install aplikasi pihak ketiga!</li>
                            <li>Aplikasi dapat langsung menyimpan otomatis (auto-save) ke file <code>db_rpetool.db</code> di folder komputer Anda (Khusus browser Chrome/Edge).</li>
                            <li><strong>Dukungan Instalasi PWA:</strong> Tambahan tombol "Install App" untuk menjadikan aplikasi ini seperti aplikasi asli di perangkat Anda (hanya muncul saat syarat PWA terpenuhi).</li>
                          </ul>
                        </div>
                      </div>

                      {/* Versi 1.6.0 */}
                      <div className="relative">
                        <div className="absolute w-3.5 h-3.5 bg-slate-300 rounded-full -left-[24px] top-1.5 border-2 border-white shadow-sm"></div>
                        <div className="bg-white p-4 rounded-lg border border-slate-100 shadow-sm">
                          <div className="mb-1"><span className="font-bold text-slate-700">v1.6.0</span></div>
                          <div className="mb-1"><span className="font-bold text-slate-700">v1.4.0</span></div>
                          <ul className="text-xs text-slate-600 space-y-1 mt-2 list-disc pl-4">
                            <li>Rilis Besar: <strong>Manajemen Multi-Kelas & Lintas Mapel.</strong> Kini Anda bisa membuat banyak kelas/mapel dalam 1 aplikasi.</li>
                            <li>Fitur <i>Auto-Sinkronisasi Kalender</i> untuk seluruh kelas berdasarkan Waktu Global.</li>
                          </ul>
                        </div>
                      </div>
                      
                      {/* Versi 1.3.0 */}
                      <div className="relative">
                        <div className="absolute w-3.5 h-3.5 bg-slate-300 rounded-full -left-[24px] top-1.5 border-2 border-white"></div>
                        <div className="bg-white p-4 rounded-lg border border-slate-100 shadow-sm">
                          <div className="mb-1"><span className="font-bold text-slate-700">v1.3.0</span></div>
                          <ul className="text-xs text-slate-600 space-y-1 mt-2 list-disc pl-4">
                            <li>Penambahan Panel <strong>Tentang Aplikasi & Profil Pengembang</strong> beserta opsi donasi.</li>
                            <li>Penambahan Kolom <strong>"Elemen Pembelajaran"</strong> pada pengaturan Modul Materi.</li>
                          </ul>
                        </div>
                      </div>

                      {/* Versi 1.2.0 */}
                      <div className="relative">
                        <div className="absolute w-3.5 h-3.5 bg-slate-300 rounded-full -left-[24px] top-1.5 border-2 border-white"></div>
                        <div className="bg-white p-4 rounded-lg border border-slate-100 shadow-sm">
                          <div className="mb-1"><span className="font-bold text-slate-700">v1.2.0</span></div>
                          <ul className="text-xs text-slate-600 space-y-1 mt-2 list-disc pl-4">
                            <li>Dukungan logo ganda pada Kop Surat (Logo Pemprov & Logo Sekolah).</li>
                            <li>Penambahan kolom isian manual untuk <strong>Tempat & Tanggal Tanda Tangan</strong>.</li>
                          </ul>
                        </div>
                      </div>

                    </div>
                  </div>
                </div>

              </div>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}