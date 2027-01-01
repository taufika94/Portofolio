# Skill Aktif

Daftar skill yang dipakai untuk project The Park Townhouse. Skill global ada di `C:\Users\ASUS\.config\opencode\skills\<nama>\SKILL.md`. Skill Three.js dipasang lokal di `.agents\skills\<nama>\SKILL.md`. File ini hanya ringkasan operasional, bukan pengganti isi lengkap skill.

## Aturan pemakaian

- Baca skill inti `antislop` sebelum kerja UI, copy, mobile, atau komentar kode.
- Pilih skill pendamping sesuai jenis tugas:
  - Kode atau komentar: `antislop-code`
  - UI atau UX: `antislop-ui`
  - Mobile atau layout responsif: `antislop-layoutmobile`
  - Copy atau teks: `antislop-copywriting`
  - Aksesibilitas, kontras, keyboard, fokus: `antislop-human`
  - Pembersihan UI yang terlihat AI: `unslop`
- `caveman` dan `rtk` selalu aktif untuk cara komunikasi dan eksekusi perintah.

## Daftar skill

### antislop
Skill inti filter Anti Slop untuk semua pekerjaan antarmuka. Menentukan tujuan setiap elemen, tiga tier keputusan, dan Delivery Gate sebelum perubahan dianggap selesai. Wajib dimuat lebih dulu.

### antislop-code
Kebersihan komentar kode. Menghapus komentar yang restating kode, narasi langkah, banner dekoratif, atau label kosong. Komentar hanya dipertahankan jika menjelaskan alasan yang tidak terlihat dari kode. Tidak mengubah kode yang dapat dieksekusi.

### antislop-copywriting
Aturan copy dan teks: headline, CTA, tone, value proposition, dan pola tulisan AI. Larangan utama: kata buzzword kosong, inflasi makna, klaim tanpa bukti, dan fakta karangan. Jangan mensterilkan suara penulis.

### antislop-human
Aksesibilitas untuk pengguna nyata: kontras WCAG AA, teks di atas foto, kontras non-teks, keyboard, fokus, state, dan detail mobile yang mengecualikan orang. Sertakan pengecekan rasio kontras, jangan menebak.

### antislop-layoutmobile
Layout responsif dari ponsel ke desktop. Mobile adalah state yang dirancang sendiri, bukan desktop yang diperkecil. Atur breakpoint berdasarkan konten, overflow nol, target sentuh minimal 44 x 44 px, dan navigasi mobile memakai bottom bar tetap.

### antislop-ui
Kedalaman visual: warna, layout, komponen, dekorasi, alur struktur, gerak, dan performa halaman. Menolak default AI seperti gradien biru-ungu, glassmorphism berlebihan, radius seragam, dan bayangan lembut tanpa alasan. Palet mengikuti `DESIGN.md`.

### unslop
Proses merapikan UI yang terasa hasil generate agar punya karakter produk. Urutan kerja: audit tanda slop, tentukan arah visual, lalu perbaiki spacing, warna, ikon, copy, tipografi, layout, detail, visual, dan gerak. Kredit: Damir Sokolovsky (@heydamir), lisensi CC BY 4.0.

### caveman
Mode komunikasi singkat dan padat. Jawab dulu, buang basa-basi, pertahankan semua fakta teknis, path, angka, perintah, dan error. Aktif sampai pengguna menulis `stop caveman` atau `normal mode`.

### rtk
Proxy perintah untuk menekan output terminal 60 sampai 90 persen. Semua perintah Git dan GitHub lewat `rtk`, misalnya `rtk git status`, `rtk git diff`, `rtk git add`, `rtk git commit`, `rtk git push`. Gunakan `rtk bypass <cmd>` hanya saat output mentah diperlukan untuk debugging.

## Skill Three.js lokal

Sumber: `CloudAI-X/threejs-skills`, lisensi MIT, dipasang dengan `npx skills add CloudAI-X/threejs-skills` ke `.agents\skills\`. Target API Three.js r188 (`three@0.188`), React Three Fiber 9.8 plus drei 10.7, dan gltf-transform 4.5. Pakai saat menambah atau mengubah scene 3D, bukan untuk perubahan halaman 2D biasa.

- `threejs-fundamentals`: mulai di sini untuk scene baru, import map, renderer, tone mapping, loop, cleanup.
- `threejs-geometry`: bentuk bawaan, teks 3D, vertex buffer, merging, instancing, batching, points, lines.
- `threejs-materials`: material unlit, diffuse, specular, PBR, toon, node material, blending, stencil.
- `threejs-lighting`: jenis lampu, satuan fisik, shadow, HDR environment, light probe, performa lampu.
- `threejs-textures`: loading gambar, color space, UV, canvas, HDR, KTX2, render target, memori.
- `threejs-animation`: keyframe, skeletal, morph target, mixer, clip, crossfade, TSL motion.
- `threejs-loaders`: glTF Draco, meshopt, KTX2, HDR, EXR, format model lain, progress, caching, disposal.
- `threejs-shaders`: GLSL, uniform, varying, shader chunk, material kustom, TSL NodeMaterial.
- `threejs-postprocessing`: composer pass, efek bawaan renderer, pipeline WebGPU, bloom, DoF, AO.
- `threejs-interaction`: raycasting, orbit control, gizmo, hover, drag, box selection.
- `threejs-performance`: statistik render, draw call, memori GPU, fill rate, LOD, shader stall, compute.
- `threejs-react-three-fiber`: scene React dengan R3F dan drei, state, hooks, event pointer, performa adaptif.
- `threejs-asset-pipeline`: gltf-transform, kompresi Draco, meshopt, KTX2, WebP, AVIF, validasi, gltfjsx.
- `threejs-webxr`: sesi VR/AR, rig kamera headset, controller, hand tracking, grab, teleport, AR placement.
- `threejs-labels`: label DOM, tooltip, canvas-text sprite, HTML di permukaan, occlusion, cleanup.
- `threejs-physics`: Rapier, rigid body, collider model, fixed step, karakter, event tabrakan.
- `threejs-audio`: musik latar, audio 3D posisional, autoplay, filter, fade, visual reaktif audio.
- `threejs-exporters`: ekspor glTF/GLB, STL, USDZ, OBJ, PLY, EXR, screenshot.

## Aturan project yang mengikat

- Palet forest green, gold, cream dan pasangan font Cormorant Garamond plus Plus Jakarta Sans dari `DESIGN.md`.
- Mobile hanya memakai bottom bar tetap. Tidak ada top navbar, sidebar, atau slidebar.
- Ruang bottom bar dicadangkan dengan `padding-bottom: calc(var(--bottom-bar-height) + env(safe-area-inset-bottom, 16px))`.
- Target sentuh minimal 44 x 44 px dengan jarak yang cukup.
- Gunakan `clamp()` dan `dvh`, bukan `100vh` kaku.
- Overflow horizontal nol di 360, 375, 390, dan 414 px.
- Tidak ada emoji dan em dash di UI, kode, komentar, maupun dokumen.
- Update query versi aset di `index.html` saat `styles.css` atau `app.js` berubah.
- Catat setiap perubahan selesai di `progress.md`.
