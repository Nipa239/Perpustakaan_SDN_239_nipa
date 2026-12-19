// assets/js/app.js - SahidPustaka Frontend Terintegrasi Supabase

const state = {
  page: "dashboard",
  settings: null,
  buku: [],
  eksemplar: [],
  anggota: [],
  kunjungan: [],
  peminjaman: [],
  peminjamanDetail: [],
  users: [],
  master: {
    format: [], rak: [], katalog: [], penulis: [], penerbit: []
  },
  cartPinjam: []
};

// Utilities
const todayStr = () => new Date().toISOString().split("T")[0];
const fmtRupiah = (n) => "Rp " + Number(n || 0).toLocaleString("id-ID");

function showToast(msg, type = "success") {
  const el = document.getElementById("toast");
  el.textContent = msg;
  el.className = `fixed bottom-5 right-5 z-50 px-4 py-3 rounded-lg shadow-lg text-white text-sm font-medium ${
    type === "error" ? "bg-red-600" : type === "info" ? "bg-blue-600" : "bg-emerald-600"
  }`;
  el.classList.remove("hidden");
  setTimeout(() => el.classList.add("hidden"), 3000);
}

function toggleSidebar() {
  document.getElementById("sidebar").classList.toggle("-translate-x-full");
}

function openModal(title, html) {
  document.getElementById("modalTitle").textContent = title;
  document.getElementById("modalBody").innerHTML = html;
  const b = document.getElementById("modalBackdrop");
  b.classList.remove("hidden");
  b.classList.add("flex");
  lucide.createIcons();
}

function closeModal() {
  const b = document.getElementById("modalBackdrop");
  b.classList.add("hidden");
  b.classList.remove("flex");
}

// Load All Data from Supabase
async function loadAllData() {
  try {
    const [
      settingsRes, bukuRes, eksRes, angRes, kunRes, pinRes, pinDetRes, usrRes,
      fmtRes, rakRes, katRes, penRes, pubRes
    ] = await Promise.all([
      db.from("settings").select("*").eq("id", 1).single(),
      db.from("buku").select("*").order("created_at", { ascending: false }),
      db.from("buku_eksemplar").select("*").order("kode_pustaka"),
      db.from("anggota").select("*").order("created_at", { ascending: false }),
      db.from("kunjungan").select("*").order("waktu", { ascending: false }).limit(50),
      db.from("peminjaman").select("*").order("created_at", { ascending: false }),
      db.from("peminjaman_detail").select("*"),
      db.from("users").select("*").order("created_at", { ascending: false }),
      db.from("master_format").select("*").order("kode"),
      db.from("master_rak").select("*").order("kode"),
      db.from("master_katalog").select("*").order("kode"),
      db.from("master_penulis").select("*").order("nama"),
      db.from("master_penerbit").select("*").order("nama")
    ]);

    state.settings = settingsRes.data || { nama_perpustakaan: "SahidPustaka", denda_per_hari: 1000, lama_pinjam_hari: 7 };
    state.buku = bukuRes.data || [];
    state.eksemplar = eksRes.data || [];
    state.anggota = angRes.data || [];
    state.kunjungan = kunRes.data || [];
    state.peminjaman = pinRes.data || [];
    state.peminjamanDetail = pinDetRes.data || [];
    state.users = usrRes.data || [];
    state.master.format = fmtRes.data || [];
    state.master.rak = rakRes.data || [];
    state.master.katalog = katRes.data || [];
    state.master.penulis = penRes.data || [];
    state.master.penerbit = pubRes.data || [];

    document.getElementById("connDot").className = "w-2 h-2 rounded-full bg-emerald-400";
    document.getElementById("connText").textContent = "Supabase Terhubung";
  } catch (err) {
    console.error(err);
    document.getElementById("connDot").className = "w-2 h-2 rounded-full bg-red-400";
    document.getElementById("connText").textContent = "Gagal Koneksi";
    showToast("Gagal terhubung ke Supabase. Cek config.js!", "error");
  }
}

async function navigate(page) {
  state.page = page;
  document.querySelectorAll(".nav-btn").forEach(btn => {
    btn.classList.toggle("active", btn.dataset.nav === page);
  });
  document.getElementById("sidebar").classList.add("-translate-x-full");
  render();
}

function render() {
  const root = document.getElementById("app-content");
  switch (state.page) {
    case "dashboard": root.innerHTML = viewDashboard(); break;
    case "users": root.innerHTML = viewUsers(); break;
    case "settings": root.innerHTML = viewSettings(); break;
    case "master": root.innerHTML = viewMaster(); break;
    case "buku": root.innerHTML = viewBuku(); break;
    case "anggota": root.innerHTML = viewAnggota(); break;
    case "peminjaman": root.innerHTML = viewPeminjaman(); break;
    case "pengembalian": root.innerHTML = viewPengembalian(); break;
    case "laporan": root.innerHTML = viewLaporan(); break;
    case "cetak": root.innerHTML = viewCetak(); break;
    default: root.innerHTML = viewDashboard();
  }
  lucide.createIcons();
}

// =====================================================
// 1. DASHBOARD
// =====================================================
function viewDashboard() {
  const totalDipinjam = state.peminjaman.filter(p => p.status === "Dipinjam").length;
  return `
    <div class="flex items-center justify-between mb-4">
      <div>
        <h1 class="text-2xl font-bold text-slate-800">Dashboard <span class="text-sm font-normal text-slate-500">Control panel</span></h1>
      </div>
      <div class="text-xs text-slate-500">Home &gt; Dashboard</div>
    </div>

    <div class="grid grid-cols-2 md:grid-cols-4 gap-3 mb-5">
      <div class="bg-white rounded-xl p-4 shadow-sm border-l-4 border-sky-500">
        <div class="text-xs text-slate-500">Judul Buku</div>
        <div class="text-2xl font-bold">${state.buku.length}</div>
      </div>
      <div class="bg-white rounded-xl p-4 shadow-sm border-l-4 border-emerald-500">
        <div class="text-xs text-slate-500">Total Eksemplar</div>
        <div class="text-2xl font-bold">${state.eksemplar.length}</div>
      </div>
      <div class="bg-white rounded-xl p-4 shadow-sm border-l-4 border-amber-500">
        <div class="text-xs text-slate-500">Anggota Aktif</div>
        <div class="text-2xl font-bold">${state.anggota.filter(a => a.aktif).length}</div>
      </div>
      <div class="bg-white rounded-xl p-4 shadow-sm border-l-4 border-rose-500">
        <div class="text-xs text-slate-500">Sedang Dipinjam</div>
        <div class="text-2xl font-bold">${totalDipinjam}</div>
      </div>
    </div>

    <div class="grid grid-cols-1 lg:grid-cols-2 gap-5">
      <!-- Input Kunjungan -->
      <div class="card">
        <div class="card-header-blue">Input Data Kunjungan</div>
        <form onsubmit="submitKunjungan(event)" class="p-4 space-y-3">
          <input id="kunNo" type="text" required placeholder="Nomor Anggota / NIS" class="w-full border rounded-lg px-3 py-2 text-sm" />
          <textarea id="kunKep" rows="3" required placeholder="Keperluannya Apa?" class="w-full border rounded-lg px-3 py-2 text-sm"></textarea>
          <button class="bg-[#dd4b39] hover:bg-red-700 text-white px-5 py-2 rounded-lg text-sm font-medium">Simpan</button>
        </form>
        <div class="px-4 pb-4">
          <div class="text-xs font-semibold text-slate-500 mb-2">Kunjungan Terbaru</div>
          <div class="max-h-40 overflow-y-auto divide-y text-xs">
            ${state.kunjungan.slice(0, 5).map(k => `
              <div class="py-2 flex justify-between">
                <div><span class="font-semibold">${k.nama_anggota}</span> (${k.no_anggota}) - ${k.keperluan}</div>
                <span class="text-slate-400">${new Date(k.waktu).toLocaleDateString("id-ID")}</span>
              </div>
            `).join("") || `<div class="text-slate-400 py-2">Belum ada kunjungan</div>`}
          </div>
        </div>
      </div>

      <!-- Shortcuts -->
      <div class="space-y-5">
        <div class="card">
          <div class="card-header-blue">Seting Awal</div>
          <div class="p-4 grid grid-cols-2 sm:grid-cols-3 gap-3">
            <button onclick="navigate('settings')" class="shortcut-tile"><i data-lucide="settings" class="w-6 h-6 text-slate-600"></i><span>Aplikasi</span></button>
            <button onclick="navigate('settings')" class="shortcut-tile"><i data-lucide="library" class="w-6 h-6 text-amber-600"></i><span>Perpustakaan</span></button>
            <button onclick="navigate('users')" class="shortcut-tile"><i data-lucide="users" class="w-6 h-6 text-red-600"></i><span>User</span></button>
          </div>
        </div>

        <div class="card">
          <div class="card-header-blue">Data Awal</div>
          <div class="p-4 grid grid-cols-3 sm:grid-cols-5 gap-2">
            <button onclick="navigate('master')" class="shortcut-tile"><i data-lucide="book-type" class="w-5 h-5 text-orange-500"></i><span>Format</span></button>
            <button onclick="navigate('master')" class="shortcut-tile"><i data-lucide="layout-grid" class="w-5 h-5 text-rose-500"></i><span>Rak</span></button>
            <button onclick="navigate('master')" class="shortcut-tile"><i data-lucide="folder" class="w-5 h-5 text-sky-500"></i><span>Katalog</span></button>
            <button onclick="navigate('master')" class="shortcut-tile"><i data-lucide="pen-tool" class="w-5 h-5 text-emerald-500"></i><span>Penulis</span></button>
            <button onclick="navigate('master')" class="shortcut-tile"><i data-lucide="building-2" class="w-5 h-5 text-indigo-500"></i><span>Penerbit</span></button>
          </div>
        </div>
      </div>

      <div class="card">
        <div class="card-header-blue">Data Buku dan Anggota</div>
        <div class="p-4 grid grid-cols-2 sm:grid-cols-3 gap-3">
          <button onclick="navigate('anggota')" class="shortcut-tile"><i data-lucide="id-card" class="w-6 h-6 text-emerald-600"></i><span>Anggota</span></button>
          <button onclick="navigate('buku')" class="shortcut-tile"><i data-lucide="book-open" class="w-6 h-6 text-sky-600"></i><span>Data Buku</span></button>
          <button onclick="navigate('cetak')" class="shortcut-tile"><i data-lucide="printer" class="w-6 h-6 text-rose-600"></i><span>Cetak Data</span></button>
        </div>
      </div>

      <div class="card">
        <div class="card-header-blue">Arus Buku</div>
        <div class="p-4 grid grid-cols-3 gap-3">
          <button onclick="navigate('peminjaman')" class="shortcut-tile"><i data-lucide="arrow-up-right" class="w-6 h-6 text-cyan-600"></i><span>Peminjaman</span></button>
          <button onclick="navigate('pengembalian')" class="shortcut-tile"><i data-lucide="arrow-down-left" class="w-6 h-6 text-orange-600"></i><span>Pengembalian</span></button>
          <button onclick="navigate('laporan')" class="shortcut-tile"><i data-lucide="bar-chart-3" class="w-6 h-6 text-indigo-600"></i><span>Laporan</span></button>
        </div>
      </div>
    </div>
  `;
}

async function submitKunjungan(e) {
  e.preventDefault();
  const no = document.getElementById("kunNo").value.trim();
  const kep = document.getElementById("kunKep").value.trim();
  const found = state.anggota.find(a => a.no_registrasi === no);
  const { error } = await db.from("kunjungan").insert([{
    no_anggota: no,
    nama_anggota: found ? found.nama : "Tamu",
    keperluan: kep
  }]);
  if (error) return showToast("Gagal simpan kunjungan: " + error.message, "error");
  showToast("Data kunjungan berhasil disimpan!");
  await loadAllData();
  render();
}

// =====================================================
// 2. DATA BUKU
// =====================================================
function viewBuku() {
  return `
    <div class="flex flex-wrap items-center justify-between gap-3 mb-4">
      <div>
        <h1 class="text-2xl font-bold">Pustaka <span class="text-sm font-normal text-slate-500">Daftar Semua (${state.buku.length} Item)</span></h1>
      </div>
      <div class="flex gap-2">
        <button onclick="openModalTambahBuku()" class="bg-[#dd4b39] hover:bg-red-700 text-white px-4 py-2 rounded-lg text-sm font-medium flex items-center gap-1.5">
          <i data-lucide="plus" class="w-4 h-4"></i> Tambahkan Pustaka Baru
        </button>
      </div>
    </div>
    <div class="card overflow-x-auto">
      <table class="w-full text-sm text-left">
        <thead class="bg-slate-50 border-b text-slate-600">
          <tr>
            <th class="p-3">Judul</th>
            <th class="p-3">Tahun</th>
            <th class="p-3">ISBN</th>
            <th class="p-3">Katalog</th>
            <th class="p-3">Stok</th>
            <th class="p-3">Kode Pustaka & Status</th>
            <th class="p-3 text-right">Pilihan</th>
          </tr>
        </thead>
        <tbody class="divide-y">
          ${state.buku.map(b => {
            const eks = state.eksemplar.filter(x => x.buku_id === b.id);
            return `
              <tr class="hover:bg-slate-50 align-top">
                <td class="p-3 font-medium">${b.judul}<div class="text-xs text-slate-400 font-normal">${b.penulis} • ${b.penerbit}</div></td>
                <td class="p-3">${b.tahun}</td>
                <td class="p-3 font-mono text-xs">${b.isbn}</td>
                <td class="p-3"><span class="bg-blue-50 text-blue-700 px-2 py-0.5 rounded text-xs">${b.katalog}</span></td>
                <td class="p-3 font-semibold">${eks.length}</td>
                <td class="p-3 space-y-1">
                  ${eks.map(x => `
                    <div class="flex items-center gap-2 text-xs font-mono">
                      <span>${x.kode_pustaka}</span>
                      ${x.status === "Tersedia"
                        ? `<span class="text-emerald-600 font-bold">✓</span>`
                        : `<span class="text-red-500 font-bold">✗</span>`}
                    </div>
                  `).join("")}
                </td>
                <td class="p-3 text-right whitespace-nowrap">
                  <button onclick="hapusBuku('${b.id}')" class="text-red-600 hover:underline text-xs font-medium">Hapus</button>
                </td>
              </tr>
            `;
          }).join("") || `<tr><td colspan="7" class="p-6 text-center text-slate-400">Belum ada data buku</td></tr>`}
        </tbody>
      </table>
    </div>
  `;
}

function openModalTambahBuku() {
  openModal("Tambah Pustaka Baru", `
    <form onsubmit="simpanBuku(event)" class="space-y-3 text-sm">
      <div><label class="font-medium">Judul Buku *</label><input name="judul" required class="w-full border rounded-lg px-3 py-2 mt-1" /></div>
      <div class="grid grid-cols-2 gap-3">
        <div><label class="font-medium">Penulis</label><input name="penulis" required class="w-full border rounded-lg px-3 py-2 mt-1" /></div>
        <div><label class="font-medium">Penerbit</label><input name="penerbit" class="w-full border rounded-lg px-3 py-2 mt-1" /></div>
      </div>
      <div class="grid grid-cols-3 gap-3">
        <div><label class="font-medium">Tahun</label><input name="tahun" value="2026" class="w-full border rounded-lg px-3 py-2 mt-1" /></div>
        <div><label class="font-medium">ISBN</label><input name="isbn" class="w-full border rounded-lg px-3 py-2 mt-1" /></div>
        <div><label class="font-medium">Jumlah Stok</label><input name="stok" type="number" min="1" value="2" class="w-full border rounded-lg px-3 py-2 mt-1" /></div>
      </div>
      <div>
        <label class="font-medium">Katalog</label>
        <select name="katalog" class="w-full border rounded-lg px-3 py-2 mt-1">
          ${state.master.katalog.map(k => `<option value="${k.kode}|${k.nama}">${k.nama}</option>`).join("")}
        </select>
      </div>
      <button class="w-full bg-[#2f7bb5] hover:bg-blue-700 text-white py-2.5 rounded-lg font-medium">Simpan Buku & Buat Barcode</button>
    </form>
  `);
}

async function simpanBuku(e) {
  e.preventDefault();
  const fd = new FormData(e.target);
  const [kodeKat, namaKat] = fd.get("katalog").split("|");
  const stok = parseInt(fd.get("stok")) || 1;

  const { data: bukuBaru, error } = await db.from("buku").insert([{
    judul: fd.get("judul"),
    penulis: fd.get("penulis"),
    penerbit: fd.get("penerbit"),
    tahun: fd.get("tahun"),
    isbn: fd.get("isbn"),
    katalog: namaKat,
    kode_katalog: kodeKat,
    no_panggil: `${kodeKat.replace("CAT", "")}-1 ${fd.get("penulis").slice(0,3).toUpperCase()}`
  }]).select().single();

  if (error) return showToast(error.message, "error");

  const prefix = `${kodeKat}-${Date.now().toString().slice(-4)}`;
  const eksRows = Array.from({ length: stok }, (_, i) => ({
    buku_id: bukuBaru.id,
    kode_pustaka: `${prefix}-${String(i + 1).padStart(4, "0")}`,
    status: "Tersedia"
  }));
  await db.from("buku_eksemplar").insert(eksRows);

  closeModal();
  showToast("Buku berhasil ditambahkan!");
  await loadAllData();
  render();
}

async function hapusBuku(id) {
  if (!confirm("Hapus buku ini beserta semua eksemplarnya?")) return;
  await db.from("buku").delete().eq("id", id);
  showToast("Buku dihapus");
  await loadAllData();
  render();
}

// =====================================================
// 3. ANGGOTA
// =====================================================
function viewAnggota() {
  return `
    <div class="flex flex-wrap items-center justify-between gap-3 mb-4">
      <h1 class="text-2xl font-bold">Anggota <span class="text-sm font-normal text-slate-500">(${state.anggota.length} Item)</span></h1>
      <button onclick="openModalTambahAnggota()" class="bg-[#dd4b39] hover:bg-red-700 text-white px-4 py-2 rounded-lg text-sm font-medium flex items-center gap-1.5">
        <i data-lucide="plus" class="w-4 h-4"></i> Tambah Data
      </button>
    </div>
    <div class="card overflow-x-auto">
      <table class="w-full text-sm text-left">
        <thead class="bg-slate-50 border-b text-slate-600">
          <tr>
            <th class="p-3">No. Registrasi</th>
            <th class="p-3">Nama</th>
            <th class="p-3">HP</th>
            <th class="p-3">Jenis</th>
            <th class="p-3">Status</th>
            <th class="p-3 text-right">Pilihan</th>
          </tr>
        </thead>
        <tbody class="divide-y">
          ${state.anggota.map(a => `
            <tr class="hover:bg-slate-50">
              <td class="p-3 font-mono text-xs">${a.no_registrasi}</td>
              <td class="p-3 font-medium">${a.nama}</td>
              <td class="p-3">${a.hp || "-"}</td>
              <td class="p-3">${a.jenis_keanggotaan}</td>
              <td class="p-3"><span class="px-2 py-0.5 rounded-full text-xs ${a.aktif ? "bg-emerald-100 text-emerald-700" : "bg-red-100 text-red-700"}">${a.aktif ? "Aktif" : "Nonaktif"}</span></td>
              <td class="p-3 text-right">
                <button onclick="hapusAnggota('${a.id}')" class="text-red-600 hover:underline text-xs font-medium">Hapus</button>
              </td>
            </tr>
          `).join("")}
        </tbody>
      </table>
    </div>
  `;
}

function openModalTambahAnggota() {
  const autoNo = "ANG" + Date.now().toString().slice(-8);
  openModal("Tambah Anggota Baru", `
    <form onsubmit="simpanAnggota(event)" class="space-y-3 text-sm">
      <div><label class="font-medium">No. Registrasi</label><input name="no_registrasi" value="${autoNo}" required class="w-full border rounded-lg px-3 py-2 mt-1 font-mono" /></div>
      <div><label class="font-medium">Nama Lengkap *</label><input name="nama" required class="w-full border rounded-lg px-3 py-2 mt-1" /></div>
      <div class="grid grid-cols-2 gap-3">
        <div><label class="font-medium">No. HP</label><input name="hp" class="w-full border rounded-lg px-3 py-2 mt-1" /></div>
        <div><label class="font-medium">Jenis</label><select name="jenis_keanggotaan" class="w-full border rounded-lg px-3 py-2 mt-1"><option>Siswa</option><option>Guru</option><option>Umum</option></select></div>
      </div>
      <div><label class="font-medium">TTL</label><input name="ttl" placeholder="Maros, 1 Januari 2010" class="w-full border rounded-lg px-3 py-2 mt-1" /></div>
      <div><label class="font-medium">Alamat</label><input name="alamat" class="w-full border rounded-lg px-3 py-2 mt-1" /></div>
      <button class="w-full bg-[#2f7bb5] text-white py-2.5 rounded-lg font-medium">Simpan Anggota</button>
    </form>
  `);
}

async function simpanAnggota(e) {
  e.preventDefault();
  const fd = new FormData(e.target);
  const { error } = await db.from("anggota").insert([Object.fromEntries(fd.entries())]);
  if (error) return showToast(error.message, "error");
  closeModal();
  showToast("Anggota ditambahkan!");
  await loadAllData();
  render();
}

async function hapusAnggota(id) {
  if (!confirm("Hapus anggota ini?")) return;
  await db.from("anggota").delete().eq("id", id);
  showToast("Anggota dihapus");
  await loadAllData();
  render();
}

// =====================================================
// 4. PEMINJAMAN
// =====================================================
function viewPeminjaman() {
  const kodeTrx = todayStr().replaceAll("-", "") + String(state.peminjaman.length + 1).padStart(3, "0");
  const d = new Date();
  d.setDate(d.getDate() + (state.settings?.lama_pinjam_hari || 7));
  const tglKembali = d.toISOString().split("T")[0];

  return `
    <h1 class="text-2xl font-bold mb-4">Peminjaman <span class="text-sm font-normal text-slate-500">Peminjaman Baru</span></h1>
    <div class="card p-5 space-y-5">
      <div class="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
        <div>
          <label class="font-semibold">Anggota *</label>
          <select id="pinAnggota" class="w-full border rounded-lg px-3 py-2 mt-1">
            <option value="">-- Pilih Nomor Anggota --</option>
            ${state.anggota.filter(a => a.aktif).map(a => `<option value="${a.no_registrasi}|${a.nama}">${a.no_registrasi} - ${a.nama}</option>`).join("")}
          </select>
        </div>
        <div>
          <label class="font-semibold">Kode Transaksi</label>
          <input id="pinKode" value="${kodeTrx}" readonly class="w-full border bg-slate-100 rounded-lg px-3 py-2 mt-1 font-mono" />
        </div>
        <div>
          <label class="font-semibold">Tgl. Pinjam *</label>
          <input id="pinTgl" type="date" value="${todayStr()}" class="w-full border rounded-lg px-3 py-2 mt-1" />
        </div>
        <div>
          <label class="font-semibold">Tgl. Kembali *</label>
          <input id="pinTglKembali" type="date" value="${tglKembali}" class="w-full border rounded-lg px-3 py-2 mt-1" />
        </div>
      </div>

      <div class="border rounded-lg overflow-hidden">
        <div class="bg-emerald-50 text-emerald-800 px-4 py-2 text-sm font-semibold">Cari & Tambah Kode Pustaka</div>
        <div class="p-4 flex gap-2">
          <input id="cariKodeInput" list="listTersedia" placeholder="Masukkan / scan kode pustaka..." class="flex-1 border rounded-lg px-3 py-2 text-sm font-mono" />
          <datalist id="listTersedia">
            ${state.eksemplar.filter(x => x.status === "Tersedia").map(x => {
              const b = state.buku.find(bk => bk.id === x.buku_id);
              return `<option value="${x.kode_pustaka}">${b ? b.judul : ""}</option>`;
            }).join("")}
          </datalist>
          <button onclick="tambahKeCart()" class="bg-emerald-600 hover:bg-emerald-700 text-white px-4 py-2 rounded-lg text-sm font-medium">CARI / TAMBAH</button>
        </div>
        <table class="w-full text-sm border-t">
          <thead class="bg-slate-50">
            <tr><th class="p-3 text-left">Kode Pustaka</th><th class="p-3 text-left">Judul</th><th class="p-3 text-left">Pengarang</th><th class="p-3 text-right">Aksi</th></tr>
          </thead>
          <tbody class="divide-y">
            ${state.cartPinjam.map((c, idx) => `
              <tr>
                <td class="p-3 font-mono text-xs">${c.kode_pustaka}</td>
                <td class="p-3">${c.judul}</td>
                <td class="p-3">${c.pengarang}</td>
                <td class="p-3 text-right"><button onclick="state.cartPinjam.splice(${idx},1);render()" class="text-red-600 text-xs">Hapus</button></td>
              </tr>
            `).join("") || `<tr><td colspan="4" class="p-4 text-center text-slate-400">Belum ada buku dipilih</td></tr>`}
          </tbody>
        </table>
      </div>

      <div class="flex gap-2">
        <button onclick="simpanPeminjaman()" class="bg-[#2f7bb5] hover:bg-blue-700 text-white px-5 py-2.5 rounded-lg text-sm font-medium">Simpan Peminjaman</button>
        <button onclick="state.cartPinjam=[];render()" class="border px-4 py-2.5 rounded-lg text-sm">Batalkan</button>
      </div>
    </div>
  `;
}

function tambahKeCart() {
  const kode = document.getElementById("cariKodeInput").value.trim();
  const eks = state.eksemplar.find(x => x.kode_pustaka === kode && x.status === "Tersedia");
  if (!eks) return showToast("Kode tidak ditemukan atau sedang dipinjam!", "error");
  if (state.cartPinjam.some(c => c.kode_pustaka === kode)) return showToast("Sudah ada di daftar!", "info");
  const buku = state.buku.find(b => b.id === eks.buku_id);
  state.cartPinjam.push({ kode_pustaka: eks.kode_pustaka, judul: buku?.judul || "-", pengarang: buku?.penulis || "-" });
  render();
}

async function simpanPeminjaman() {
  const angVal = document.getElementById("pinAnggota").value;
  if (!angVal) return showToast("Pilih anggota terlebih dahulu!", "error");
  if (!state.cartPinjam.length) return showToast("Tambahkan minimal 1 buku!", "error");

  const [no_registrasi, nama_anggota] = angVal.split("|");
  const { data: pin, error } = await db.from("peminjaman").insert([{
    kode_transaksi: document.getElementById("pinKode").value,
    no_registrasi,
    nama_anggota,
    tgl_pinjam: document.getElementById("pinTgl").value,
    tgl_kembali: document.getElementById("pinTglKembali").value,
    status: "Dipinjam"
  }]).select().single();

  if (error) return showToast(error.message, "error");

  await db.from("peminjaman_detail").insert(state.cartPinjam.map(c => ({
    peminjaman_id: pin.id,
    kode_pustaka: c.kode_pustaka,
    judul: c.judul,
    pengarang: c.pengarang
  })));

  for (const c of state.cartPinjam) {
    await db.from("buku_eksemplar").update({ status: "Dipinjam" }).eq("kode_pustaka", c.kode_pustaka);
  }

  state.cartPinjam = [];
  showToast("Transaksi peminjaman berhasil disimpan!");
  await loadAllData();
  render();
}

// =====================================================
// 5. PENGEMBALIAN
// =====================================================
function viewPengembalian() {
  const aktif = state.peminjaman.filter(p => p.status === "Dipinjam");
  const dendaPerHari = state.settings?.denda_per_hari || 1000;
  return `
    <h1 class="text-2xl font-bold mb-4">Pengembalian Buku</h1>
    <div class="card overflow-x-auto">
      <table class="w-full text-sm text-left">
        <thead class="bg-slate-50 border-b text-slate-600">
          <tr>
            <th class="p-3">No. Transaksi</th>
            <th class="p-3">Anggota</th>
            <th class="p-3">Tgl Pinjam</th>
            <th class="p-3">Batas Kembali</th>
            <th class="p-3">Denda</th>
            <th class="p-3 text-right">Aksi</th>
          </tr>
        </thead>
        <tbody class="divide-y">
          ${aktif.map(p => {
            const diff = Math.floor((new Date(todayStr()) - new Date(p.tgl_kembali)) / 86400000);
            const late = diff > 0 ? diff : 0;
            const denda = late * dendaPerHari;
            return `
              <tr>
                <td class="p-3 font-mono text-xs">${p.kode_transaksi}</td>
                <td class="p-3 font-medium">${p.nama_anggota}<div class="text-xs text-slate-400 font-mono">${p.no_registrasi}</div></td>
                <td class="p-3">${p.tgl_pinjam}</td>
                <td class="p-3">${p.tgl_kembali}</td>
                <td class="p-3">${late > 0 ? `<span class="text-red-600 font-semibold">${late} hari (${fmtRupiah(denda)})</span>` : `<span class="text-emerald-600 font-medium">Tidak</span>`}</td>
                <td class="p-3 text-right">
                  <button onclick="prosesKembali('${p.id}', ${late}, ${denda})" class="bg-[#dd4b39] hover:bg-red-700 text-white px-3 py-1.5 rounded text-xs font-medium">Kembalikan</button>
                </td>
              </tr>
            `;
          }).join("") || `<tr><td colspan="6" class="p-6 text-center text-slate-400">Tidak ada buku yang sedang dipinjam</td></tr>`}
        </tbody>
      </table>
    </div>
  `;
}

async function prosesKembali(id, late, denda) {
  await db.from("peminjaman").update({
    status: "Dikembalikan",
    tgl_dikembalikan: todayStr(),
    terlambat_hari: late,
    denda
  }).eq("id", id);

  const dets = state.peminjamanDetail.filter(d => d.peminjaman_id === id);
  for (const d of dets) {
    await db.from("buku_eksemplar").update({ status: "Tersedia" }).eq("kode_pustaka", d.kode_pustaka);
  }

  showToast("Buku berhasil dikembalikan!");
  await loadAllData();
  render();
}

// =====================================================
// 6. CETAK DATA (KARTU ANGGOTA, LABEL BARCODE, KATALOG)
// =====================================================
function viewCetak() {
  return `
    <div class="no-print mb-4 flex flex-wrap items-center justify-between gap-3">
      <h1 class="text-2xl font-bold">Cetak Data Perpustakaan</h1>
      <button onclick="window.print()" class="bg-[#2f7bb5] text-white px-4 py-2 rounded-lg text-sm font-medium flex items-center gap-1.5">
        <i data-lucide="printer" class="w-4 h-4"></i> Print Halaman
      </button>
    </div>

    <div class="no-print grid grid-cols-1 md:grid-cols-3 gap-3 mb-5">
      <div class="card p-4">
        <label class="text-xs font-semibold text-slate-500">Pilih Anggota (Kartu)</label>
        <select id="cetakAnggotaId" onchange="renderKartuAnggota()" class="w-full border rounded-lg px-3 py-2 text-sm mt-1">
          <option value="">-- Pilih Anggota --</option>
          ${state.anggota.map(a => `<option value="${a.id}">${a.nama} (${a.no_registrasi})</option>`).join("")}
        </select>
      </div>
      <div class="card p-4">
        <label class="text-xs font-semibold text-slate-500">Pilih Buku (Label Barcode)</label>
        <select id="cetakBukuId" onchange="renderLabelBarcode()" class="w-full border rounded-lg px-3 py-2 text-sm mt-1">
          <option value="">-- Pilih Buku --</option>
          ${state.buku.map(b => `<option value="${b.id}">${b.judul}</option>`).join("")}
        </select>
      </div>
      <div class="card p-4">
        <label class="text-xs font-semibold text-slate-500">Katalog Buku</label>
        <button onclick="renderKatalog()" class="w-full mt-1 bg-slate-800 text-white py-2 rounded-lg text-sm font-medium">Tampilkan Semua Katalog</button>
      </div>
    </div>

    <div id="printPreview" class="print-area card p-6 min-h-[200px] text-center text-slate-400">
      Pilih salah satu opsi di atas untuk menampilkan pratinjau cetak.
    </div>
  `;
}

function renderKartuAnggota() {
  const id = document.getElementById("cetakAnggotaId").value;
  const a = state.anggota.find(x => x.id === id);
  if (!a) return;
  document.getElementById("printPreview").innerHTML = `
    <div class="flex flex-wrap justify-center gap-6 text-left text-slate-800">
      <div class="w-[360px] h-[220px] border-2 border-blue-700 rounded-xl overflow-hidden flex flex-col justify-between bg-white">
        <div class="bg-[#2f7bb5] text-white px-4 py-2 text-center">
          <div class="font-bold text-xs">${state.settings?.nama_perpustakaan || "SahidPustaka"}</div>
          <div class="text-[10px] opacity-90">${state.settings?.alamat || ""}</div>
        </div>
        <div class="px-4 py-2 text-xs space-y-1">
          <div class="text-center font-bold underline mb-2">KARTU ANGGOTA</div>
          <div><b>No:</b> <span class="font-mono">${a.no_registrasi}</span></div>
          <div><b>Nama:</b> ${a.nama}</div>
          <div><b>TTL:</b> ${a.ttl || "-"}</div>
          <div><b>Jenis:</b> ${a.jenis_keanggotaan}</div>
        </div>
        <div class="h-3 bg-[#2f7bb5]"></div>
      </div>
      <div class="w-[360px] h-[220px] border-2 border-blue-700 rounded-xl overflow-hidden flex flex-col justify-between bg-white p-4 text-center">
        <div class="text-xs font-bold underline">Syarat & Ketentuan</div>
        <div class="text-[10px] whitespace-pre-line text-slate-600">${state.settings?.syarat_kartu || ""}</div>
        <div class="flex justify-center"><svg id="kartuBarcode"></svg></div>
      </div>
    </div>
  `;
  JsBarcode("#kartuBarcode", a.no_registrasi, { width: 1.5, height: 35, fontSize: 10 });
}

function renderLabelBarcode() {
  const id = document.getElementById("cetakBukuId").value;
  const eks = state.eksemplar.filter(x => x.buku_id === id);
  document.getElementById("printPreview").innerHTML = `
    <div class="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
      ${eks.map((x, i) => `
        <div class="border border-slate-400 p-2 rounded text-center bg-white">
          <svg id="bc-${i}" class="mx-auto"></svg>
        </div>
      `).join("")}
    </div>
  `;
  eks.forEach((x, i) => {
    JsBarcode(`#bc-${i}`, x.kode_pustaka, { width: 1.3, height: 42, fontSize: 10 });
  });
}

function renderKatalog() {
  document.getElementById("printPreview").innerHTML = `
    <div class="grid grid-cols-1 md:grid-cols-2 gap-4 text-left text-slate-800">
      ${state.buku.map(b => `
        <div class="border-2 border-slate-700 p-4 rounded bg-white flex gap-4 text-xs">
          <div class="w-16 font-mono font-bold border-r pr-2">${b.no_panggil || b.kode_katalog}</div>
          <div class="space-y-1">
            <div>${b.penulis} - ${b.penerbit} - ${b.tahun}</div>
            <div class="font-bold">ISBN: ${b.isbn}</div>
            <div class="text-sm font-semibold">${b.judul}</div>
            <div class="text-slate-500">${b.katalog}</div>
          </div>
        </div>
      `).join("")}
    </div>
  `;
}

// =====================================================
// 7. LAPORAN, MASTER, USERS, SETTINGS
// =====================================================
function viewLaporan() {
  const totalDenda = state.peminjaman.reduce((s, p) => s + Number(p.denda || 0), 0);
  return `
    <h1 class="text-2xl font-bold mb-4">Laporan Sirkulasi & Denda</h1>
    <div class="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-4">
      <div class="card p-4"><div class="text-xs text-slate-500">Total Transaksi</div><div class="text-2xl font-bold">${state.peminjaman.length}</div></div>
      <div class="card p-4"><div class="text-xs text-slate-500">Total Kunjungan</div><div class="text-2xl font-bold">${state.kunjungan.length}</div></div>
      <div class="card p-4"><div class="text-xs text-slate-500">Total Denda Terkumpul</div><div class="text-2xl font-bold text-emerald-600">${fmtRupiah(totalDenda)}</div></div>
    </div>
    <div class="card overflow-x-auto">
      <table class="w-full text-sm text-left">
        <thead class="bg-slate-50 border-b"><tr><th class="p-3">Kode</th><th class="p-3">Anggota</th><th class="p-3">Tgl Pinjam</th><th class="p-3">Status</th><th class="p-3">Denda</th></tr></thead>
        <tbody class="divide-y">
          ${state.peminjaman.map(p => `
            <tr>
              <td class="p-3 font-mono text-xs">${p.kode_transaksi}</td>
              <td class="p-3">${p.nama_anggota}</td>
              <td class="p-3">${p.tgl_pinjam}</td>
              <td class="p-3"><span class="px-2 py-0.5 rounded text-xs ${p.status === "Dipinjam" ? "bg-amber-100 text-amber-700" : "bg-emerald-100 text-emerald-700"}">${p.status}</span></td>
              <td class="p-3">${fmtRupiah(p.denda)}</td>
            </tr>
          `).join("")}
        </tbody>
      </table>
    </div>
  `;
}

function viewMaster() {
  return `
    <h1 class="text-2xl font-bold mb-4">Data Awal (Master Data)</h1>
    <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 text-sm">
      <div class="card p-4"><h3 class="font-bold mb-2">Katalog</h3>${state.master.katalog.map(k => `<div class="py-1 border-b last:border-0">${k.kode} - ${k.nama}</div>`).join("")}</div>
      <div class="card p-4"><h3 class="font-bold mb-2">Rak</h3>${state.master.rak.map(k => `<div class="py-1 border-b last:border-0">${k.kode} - ${k.nama}</div>`).join("")}</div>
      <div class="card p-4"><h3 class="font-bold mb-2">Format Pustaka</h3>${state.master.format.map(k => `<div class="py-1 border-b last:border-0">${k.kode} - ${k.nama}</div>`).join("")}</div>
      <div class="card p-4"><h3 class="font-bold mb-2">Penulis</h3>${state.master.penulis.map(k => `<div class="py-1 border-b last:border-0">${k.nama}</div>`).join("")}</div>
      <div class="card p-4"><h3 class="font-bold mb-2">Penerbit</h3>${state.master.penerbit.map(k => `<div class="py-1 border-b last:border-0">${k.nama}</div>`).join("")}</div>
    </div>
  `;
}

function viewUsers() {
  return `
    <h1 class="text-2xl font-bold mb-4">User Manajemen</h1>
    <div class="card overflow-x-auto">
      <table class="w-full text-sm text-left">
        <thead class="bg-slate-50 border-b"><tr><th class="p-3">Username</th><th class="p-3">Nama Lengkap</th><th class="p-3">Role</th><th class="p-3">Status</th></tr></thead>
        <tbody class="divide-y">
          ${state.users.map(u => `<tr><td class="p-3 font-mono">${u.username}</td><td class="p-3 font-medium">${u.nama_lengkap}</td><td class="p-3">${u.role}</td><td class="p-3">${u.status}</td></tr>`).join("")}
        </tbody>
      </table>
    </div>
  `;
}

function viewSettings() {
  const s = state.settings || {};
  return `
    <h1 class="text-2xl font-bold mb-4">Seting Awal Perpustakaan</h1>
    <form onsubmit="simpanSettings(event)" class="card p-5 max-w-2xl space-y-4 text-sm">
      <div><label class="font-semibold">Nama Perpustakaan</label><input name="nama_perpustakaan" value="${s.nama_perpustakaan || ""}" class="w-full border rounded-lg px-3 py-2 mt-1" /></div>
      <div><label class="font-semibold">Alamat</label><input name="alamat" value="${s.alamat || ""}" class="w-full border rounded-lg px-3 py-2 mt-1" /></div>
      <div class="grid grid-cols-2 gap-3">
        <div><label class="font-semibold">Denda per Hari (Rp)</label><input name="denda_per_hari" type="number" value="${s.denda_per_hari || 1000}" class="w-full border rounded-lg px-3 py-2 mt-1" /></div>
        <div><label class="font-semibold">Lama Pinjam (Hari)</label><input name="lama_pinjam_hari" type="number" value="${s.lama_pinjam_hari || 7}" class="w-full border rounded-lg px-3 py-2 mt-1" /></div>
      </div>
      <div><label class="font-semibold">Syarat Kartu Anggota</label><textarea name="syarat_kartu" rows="3" class="w-full border rounded-lg px-3 py-2 mt-1">${s.syarat_kartu || ""}</textarea></div>
      <button class="bg-[#2f7bb5] hover:bg-blue-700 text-white px-5 py-2.5 rounded-lg font-medium">Simpan Pengaturan</button>
    </form>
  `;
}

async function simpanSettings(e) {
  e.preventDefault();
  const fd = new FormData(e.target);
  const payload = Object.fromEntries(fd.entries());
  payload.denda_per_hari = parseInt(payload.denda_per_hari) || 0;
  payload.lama_pinjam_hari = parseInt(payload.lama_pinjam_hari) || 7;
  const { error } = await db.from("settings").update(payload).eq("id", 1);
  if (error) return showToast(error.message, "error");
  showToast("Pengaturan berhasil disimpan!");
  await loadAllData();
  render();
}

// Init
(async function init() {
  await loadAllData();
  navigate("dashboard");
})();