const SHEET_URL = ""; // tempel URL Web app Apps Script di sini (berakhiran /exec)
const WAKTU_ACARA = "2027-02-14T08:00:00+07:00";
const $ = id => document.getElementById(id);

// Nama Tamu dari Parameter URL (?to=Nama+Tamu)
const tamu = new URLSearchParams(location.search).get("to");
if (tamu) {
  $("guest").textContent = tamu;
  $("rsvp").nama.value = tamu;
}

// Kontrol Musik & Pembukaan Cover Classic Luxury
const audio = $("audio"), music = $("music");
audio.onplay = () => music.textContent = "Jeda Musik";
audio.onpause = () => music.textContent = "Putar Musik";
music.onclick = () => audio.paused ? audio.play() : audio.pause();

$("open").onclick = () => {
  $("open").disabled = true;
  audio.play().catch(() => {});
  music.hidden = false;
  $("cover").classList.add("open");
  document.body.classList.remove("locked");

  // Jalankan animasi slide pertama segera setelah cover mulai memudar
  setTimeout(initSlowReveal, 400);
  setTimeout(() => { $("cover").hidden = true; }, 1700);
};

// Animasi Slow Motion untuk Setiap Section/Slide saat Digulir
function initSlowReveal() {
  const sections = document.querySelectorAll(".reveal");
  const observer = new IntersectionObserver((entries, obs) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add("visible");
        obs.unobserve(entry.target);
      }
    });
  }, { threshold: 0.14 });

  sections.forEach(sec => observer.observe(sec));
}

// Hitung Mundur Acara
function tick() {
  const s = Math.max(0, (new Date(WAKTU_ACARA) - Date.now()) / 1000 | 0);
  const v = [s / 86400 | 0, (s / 3600 | 0) % 24, (s / 60 | 0) % 60, s % 60];
  $("count").innerHTML = ["Hari", "Jam", "Menit", "Detik"]
    .map((n, i) => `<div><b>${v[i]}</b>${n}</div>`)
    .join("");
}
tick();
setInterval(tick, 1000);

// Daftar Ucapan Tamu (Local Storage)
let ucapan = [];
try { ucapan = JSON.parse(localStorage.getItem("ucapan")) || []; } catch {}

function tampil() {
  $("total").textContent = ucapan.length + " ucapan";
  $("list").replaceChildren(...ucapan.map(u => {
    const li = document.createElement("li"),
          b = document.createElement("b"),
          p = document.createElement("p");
    b.textContent = `${u.nama} (${u.hadir})`;
    p.textContent = u.pesan;
    li.append(b, p);
    return li;
  }));
}
tampil();

// Pengiriman Form RSVP
const f = $("rsvp");
f.hadir.onchange = () => {
  if (f.hadir.value === "Tidak Hadir") f.jumlah.value = "0";
};

f.onsubmit = async e => {
  e.preventDefault();
  const data = {
    nama: f.nama.value.trim(),
    hadir: f.hadir.value,
    jumlah: f.jumlah.value,
    pesan: f.pesan.value.trim(),
    waktu: new Date().toLocaleString("id-ID")
  };

  $("send").disabled = true;
  $("status").textContent = "Mengirim…";

  try {
    if (SHEET_URL) {
      await fetch(SHEET_URL, { method: "POST", mode: "no-cors", body: JSON.stringify(data) });
    }
    if (data.pesan) {
      ucapan.unshift(data);
      try { localStorage.setItem("ucapan", JSON.stringify(ucapan)); } catch {}
      tampil();
    }
    $("status").textContent = SHEET_URL
      ? "Terima kasih! RSVP kamu sudah terkirim."
      : "Belum terkirim ke Google Sheets: SHEET_URL belum diisi.";
    f.reset();
  } catch {
    $("status").textContent = "RSVP gagal terkirim. Periksa internet lalu coba lagi.";
  }
  $("send").disabled = false;
};

// Zoom Galeri Foto
const zoom = $("zoom");
document.querySelectorAll(".album img").forEach(i => {
  i.onclick = () => {
    zoom.firstChild.src = i.src;
    zoom.showModal();
  };
});
zoom.onclick = () => zoom.close();

// Efek Kelopak Bunga Jatuh Perlahan
for (let i = 0; i < 20; i++) {
  const p = document.createElement("i");
  p.style.cssText = `left:${Math.random() * 100}%;animation-duration:${14 + Math.random() * 12}s;animation-delay:-${Math.random() * 18}s`;
  $("petals").append(p);
}
