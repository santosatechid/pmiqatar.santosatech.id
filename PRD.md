# PRD — Website PMI Talent Qatar 2027 (Versi Simple)

| | |
|---|---|
| **Versi** | 0.2 (disederhanakan) |
| **Tanggal** | 30 November 2026 |
| **Klien** | Adi — Projek Qatar |
| **Developer** | Muhamad Alfito Santosa |
| **Review klien** | Rabu, 2 Desember 2026 (screenshot halaman + quotation + nama website & hosting) |
| **Prinsip** | **Simple, cepat jadi (MVP), mudah dipakai dari HP.** |

---

## 1. Apa yang dibuat?

Website untuk pendaftaran lomba **PMI Talent Qatar 2027**.

- **Peserta** daftar online, upload foto/dokumen/video, selesai.
- **Panitia** login, lihat data pendaftar, download Excel.
- **Fase 2 (tambahan):** beli tiket VIP / VVIP / Festival + pembayaran.

## 2. Prinsip "Simple & Easy to Use"

Ini aturan desain yang berlaku di seluruh website:

| # | Prinsip | Artinya |
|---|---|---|
| 1 | **HP dulu** | Mayoritas peserta buka dari HP. Tombol besar, huruf jelas, tidak perlu zoom. |
| 2 | **Satu tombol utama** | Di setiap halaman, tombol **"Daftar Sekarang"** selalu terlihat. |
| 3 | **Bahasa sederhana** | Tidak pakai istilah teknis. Label dan petunjuk singkat dan jelas. |
| 4 | **Form pendek, bertahap** | Daftar dalam **3 langkah**, ada penunjuk "Langkah 1 dari 3". Target < 10 menit. |
| 5 | **Isi seperlunya** | Hanya tanya data yang benar-benar dibutuhkan. Sisanya opsional. |
| 6 | **Upload tidak ribet** | Ada progress bar, bisa dilanjutkan jika koneksi putus, dan video boleh pakai link. |
| 7 | **Pesan error yang membantu** | Contoh: "Ukuran video maksimal 200 MB", bukan "Error 413". |
| 8 | **Data tidak hilang** | Isian tersimpan otomatis di HP kalau terputus di tengah jalan. |
| 9 | **Selalu ada konfirmasi** | Setelah daftar: halaman sukses + email berisi nomor pendaftaran. |
| 10 | **Ada bantuan** | Tombol WhatsApp panitia di semua halaman. |
| 11 | **Panel panitia minimalis** | Satu tabel, satu tombol Export Excel. Tanpa menu yang membingungkan. |

## 3. Fitur MVP (Fase 1)

| # | Fitur | Prioritas |
|---|---|---|
| 1 | Halaman publik: **Home, About, Lokasi, Timeline, Kontak** | Wajib |
| 2 | **Form pendaftaran** peserta | Wajib |
| 3 | **Upload** foto, dokumen, video mp4, contoh karya, link sosmed | Wajib |
| 4 | Halaman sukses + email konfirmasi dengan nomor pendaftaran | Wajib |
| 5 | **Login panitia** | Wajib |
| 6 | **Daftar pendaftar** (cari, filter, lihat detail & berkas) | Wajib |
| 7 | **Export Excel** | Wajib |
| 8 | Status pendaftar (Baru / Terverifikasi / Ditolak) | Sebaiknya ada |
| 9 | Tutup pendaftaran otomatis saat deadline | Sebaiknya ada |

**Tidak dibuat dulu:** penilaian juri online, live streaming, aplikasi mobile.

## 4. Fase 2 — Tambahan (quotation terpisah)

| # | Fitur | Cara paling simple |
|---|---|---|
| 10 | Halaman harga **VIP, VVIP, Festival** + denah | Gambar denah + daftar harga |
| 11 | Pesan tiket | Pilih kategori + jumlah (tanpa pilih kursi) |
| 12 | Metode pembayaran | Transfer bank + upload bukti. Payment gateway menyusul. |
| 13 | E-tiket (QR code) | Dikirim lewat email setelah lunas |

> Pilih kursi langsung di denah dan payment gateway bisa ditambah belakangan kalau memang dibutuhkan.

## 5. Halaman & Alur

### Halaman peserta
| Halaman | Isi |
|---|---|
| **Home** | Judul acara, tanggal, tombol **Daftar Sekarang**, countdown deadline, 4 kategori lomba |
| **About** | Tentang acara dan aturan lomba |
| **Lokasi** | Alamat + peta |
| **Timeline** | Jadwal: buka daftar, deadline, seleksi, pengumuman, hari-H |
| **Kontak** | WhatsApp dan email panitia |
| **Daftar** | Form 3 langkah (lihat di bawah) |
| **Sukses** | Nomor pendaftaran + info langkah berikutnya |

### Form pendaftaran (3 langkah)

```
Langkah 1: Data Diri        Langkah 2: Kategori & Karya      Langkah 3: Cek & Kirim
-------------------------   ---------------------------      ----------------------
Nama lengkap                Kategori lomba                   Ringkasan semua isian
Kategori umur               (Nyanyi / Tari /                 [x] Saya setuju syarat
Alamat                       Nasyid / Rebana)                
Email                       Upload foto                      [ KIRIM PENDAFTARAN ]
No. HP / WhatsApp           Upload dokumen
                            Upload video (mp4) / link
                            Link sosmed (opsional)
        [ Lanjut ]                  [ Lanjut ]
```

### Halaman panitia
| Halaman | Isi |
|---|---|
| **Login** | Email + password |
| **Daftar Pendaftar** | Ringkasan angka di atas (total, per kategori) + tabel + filter + tombol **Export Excel** |
| **Detail Peserta** | Data lengkap + preview foto/dokumen/video + ubah status |

## 6. Aturan Form

| Field | Wajib? | Catatan |
|---|---|---|
| Nama lengkap | Ya | |
| Kategori umur | Ya | Pilihan (rentang usia perlu konfirmasi klien) |
| Alamat | Ya | |
| Email | Ya | Dikirimi konfirmasi |
| No. HP / WhatsApp | Ya | Format +974 / +62 |
| Kategori lomba | Ya | Nyanyi, Tari, Nasyid, Rebana |
| Foto | Ya | JPG/PNG, maks ±5 MB |
| Dokumen | Sesuai kebutuhan | PDF/JPG, maks ±10 MB |
| Video | Konfirmasi klien | mp4 maks ±200 MB, **atau link** YouTube/Drive |
| Contoh karya | Tidak | File atau link |
| Link sosmed | Tidak | |

**Otomatis oleh sistem:** nomor pendaftaran unik (contoh `PTQ27-0001`), cegah pendaftar ganda, proteksi spam/bot.

## 7. Kebutuhan Teknis Penting

- **Mobile-first**, halaman Home terbuka cepat di 4G.
- Upload **langsung ke storage**, bisa dilanjutkan saat putus.
- **Berkas peserta privat**, hanya panitia yang login yang bisa membuka.
- HTTPS, password terenkripsi, backup database harian.
- Jam acara ditampilkan dalam **waktu Qatar (AST)**.

### Stack yang disarankan (paling cepat)
**Next.js + Supabase (database, login, storage) + Vercel + Cloudflare.**
Alternatif kalau lebih terbiasa PHP: **Laravel + Filament** di VPS. Pilih yang paling dikuasai.

## 8. Rekomendasi Nama Website & Hosting

> Ketersediaan domain **belum dicek**, cek dulu sebelum diajukan.

| Prioritas | Domain |
|---|---|
| 1 | `pmitalentqatar.com` |
| 2 | `pmitalentqatar.id` |
| 3 | `pmitalent2027.com` |
| 4 | `qatartalent.id` |

**Hosting:** Vercel + Supabase + Cloudflare (mulai dari paket gratis, naik paket saat trafik atau storage video membesar). Alternatif: VPS + Cloudflare R2 untuk video.

## 9. Timeline

| Tahap | Estimasi |
|---|---|
| **Review klien** (screenshot, quotation, nama & hosting) | **Rabu, 2 Des 2026** |
| Setup & desain | 2 hari |
| Halaman publik | 3 hari |
| Form + upload | 6 hari |
| Panel panitia + Excel | 4 hari |
| Tes & rilis | 2 hari |
| **Total MVP** | **± 17 hari kerja (3–4 minggu)** |
| Fase 2 (tiket & pembayaran) | ± 12–15 hari kerja, setelah input klien lengkap |

## 10. Draf Quotation

Kolom harga diisi sebelum dikirim.

### Fase 1 — MVP
| # | Item | Est. (hari) | Harga |
|---|---|---|---|
| 1 | Desain UI | 2 | Rp ___ |
| 2 | Halaman publik (5 halaman) | 3 | Rp ___ |
| 3 | Form pendaftaran + email konfirmasi | 3 | Rp ___ |
| 4 | Upload foto, dokumen, video | 3 | Rp ___ |
| 5 | Login & panel panitia + Export Excel | 4 | Rp ___ |
| 6 | Domain, hosting, SSL setup | 1 | Rp ___ |
| 7 | Tes & go-live | 1 | Rp ___ |
| | **Subtotal** | **± 17** | **Rp ___** |

### Fase 2 — Tambahan
| # | Item | Est. (hari) | Harga |
|---|---|---|---|
| 8 | Halaman harga + denah | 2 | Rp ___ |
| 9 | Pesan tiket per kategori | 3 | Rp ___ |
| 10 | Pembayaran transfer + verifikasi | 2 | Rp ___ |
| 11 | E-tiket QR + panel pesanan | 3 | Rp ___ |
| 12 | *(Opsional)* Pilih kursi di denah | 4 | Rp ___ |
| 13 | *(Opsional)* Payment gateway | 3 | Rp ___ |
| | **Subtotal** | **± 12–15** | **Rp ___** |

**Biaya rutin (di luar jasa):** domain per tahun, hosting/storage, email, biaya transaksi payment gateway.

## 11. Yang Dibutuhkan dari Klien

1. **Sample website talent lain** (3–5 referensi) untuk acuan tampilan.
2. Logo dan warna, nama penyelenggara.
3. Tanggal, lokasi, dan jadwal lengkap.
4. Aturan lomba tiap kategori.
5. *(Fase 2)* **Denah lokasi**, harga dan kuota tiket, metode pembayaran.

## 12. Pertanyaan Penting untuk Klien

1. **Kategori umur:** rentang usianya apa saja?
2. **Peserta solo atau grup?** (Tari, nasyid, rebana biasanya grup.) Satu form untuk satu grup?
3. **Dokumen apa** yang harus diupload?
4. **Video:** wajib atau opsional? Boleh pakai link?
5. **Pendaftaran gratis atau berbayar?**
6. **Bahasa:** Indonesia saja atau juga Inggris?
7. **Tiket:** mata uang QAR atau IDR? Pilih kursi atau cukup per kategori?

## 13. Target Berhasil (MVP)

- [ ] Peserta daftar dari HP sampai dapat nomor pendaftaran, **tanpa bantuan**.
- [ ] Upload berhasil, atau bisa dilanjutkan saat koneksi putus.
- [ ] Panitia login, filter data, dan download Excel dengan benar.
- [ ] Pendaftaran tutup otomatis setelah deadline.
- [ ] Berkas peserta hanya bisa dibuka panitia yang login.
