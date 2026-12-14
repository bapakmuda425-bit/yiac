/* Admin CMS demo — data is stored in this browser's LocalStorage only. */
(() => {
  "use strict";
  const STORAGE_KEY = "annur_cms_v1";
  const SESSION_KEY = "annur_admin_session";
  const DEMO_PASSWORD = "annur2026"; // Demo gate only. Not secure authentication.
  const $ = (selector, scope = document) => scope.querySelector(selector);
  const $$ = (selector, scope = document) => [...scope.querySelectorAll(selector)];
  const today = () => new Date().toISOString().slice(0, 10);
  const uid = () => `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 7)}`;
  const escapeHTML = (value = "") => String(value).replace(/[&<>"']/g, char => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
  }[char]));
  const safeImage = (url = "") => {
    try { const parsed = new URL(url); return ["https:", "http:"].includes(parsed.protocol) ? parsed.href : ""; }
    catch { return ""; }
  };

  const defaultData = () => ({
    settings: {
      name: "Yayasan Islam An-Nur Cilawu",
      tagline: "Mendidik dengan ilmu, membimbing dengan akhlak.",
      description: "Ikhtiar menghadirkan pendidikan Islam yang bermutu, membentuk karakter mulia, dan menyiapkan generasi yang memberi manfaat bagi umat.",
      email: "", phone: "", address: "Cilawu, Kabupaten Garut, Jawa Barat, Indonesia"
    },
    programs: [
      {id:"p1",title:"Pendidikan Berbasis Nilai Islam",category:"Pendidikan",description:"Mendukung proses pendidikan yang menyeimbangkan pengetahuan, pembentukan karakter, dan nilai keislaman.",image:"https://images.unsplash.com/photo-1509062522246-3755977927d7?auto=format&fit=crop&w=900&q=80",status:"published"},
      {id:"p2",title:"Pembinaan Al-Qur’an & Akhlak",category:"Keislaman",description:"Mendorong kecintaan terhadap Al-Qur’an, pembiasaan ibadah, dan adab dalam kehidupan sehari-hari.",image:"https://images.unsplash.com/photo-1609599006353-e629aaabfeae?auto=format&fit=crop&w=900&q=80",status:"published"},
      {id:"p3",title:"Pengabdian kepada Masyarakat",category:"Sosial",description:"Membangun kolaborasi dan kepedulian sosial untuk menghadirkan manfaat yang berkelanjutan.",image:"https://images.unsplash.com/photo-1531206715517-5c0ba140b2b8?auto=format&fit=crop&w=900&q=80",status:"published"}
    ],
    news: [
      {id:"n1",title:"Menguatkan budaya belajar sejak dini",category:"Pendidikan",date:today(),excerpt:"Catatan tentang pentingnya lingkungan belajar yang mendukung rasa ingin tahu, disiplin, dan kemandirian.",content:"Tambahkan isi berita lengkap melalui dashboard.",image:"https://images.unsplash.com/photo-1509062522246-3755977927d7?auto=format&fit=crop&w=900&q=80",status:"published"},
      {id:"n2",title:"Menanamkan kecintaan pada Al-Qur’an",category:"Keislaman",date:today(),excerpt:"Pembiasaan membaca dan memahami Al-Qur’an menjadi salah satu ikhtiar membangun karakter mulia.",content:"Tambahkan isi berita lengkap melalui dashboard.",image:"https://images.unsplash.com/photo-1609599006353-e629aaabfeae?auto=format&fit=crop&w=900&q=80",status:"published"},
      {id:"n3",title:"Pendidikan tumbuh melalui kolaborasi",category:"Masyarakat",date:today(),excerpt:"Sinergi keluarga, lembaga pendidikan, dan masyarakat menjadi bagian penting dari ekosistem belajar.",content:"Tambahkan isi berita lengkap melalui dashboard.",image:"https://images.unsplash.com/photo-1531206715517-5c0ba140b2b8?auto=format&fit=crop&w=900&q=80",status:"draft"}
    ],
    gallery: [],
    messages: []
  });

  let data = loadData();
  let editing = null;
  let activeType = null;

  function loadData() {
    try {
      const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
      if (saved && saved.settings && Array.isArray(saved.programs) && Array.isArray(saved.news)) {
        return {...defaultData(), ...saved, settings:{...defaultData().settings, ...(saved.settings || {})}};
      }
    } catch (error) { console.warn("Data CMS tidak dapat dibaca, menggunakan data awal.", error); }
    const initial = defaultData();
    saveData(initial);
    return initial;
  }
  function saveData(next = data) {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(next)); data = next; return true; }
    catch (error) { toast("Penyimpanan gagal. Ruang LocalStorage mungkin penuh."); console.error(error); return false; }
  }
  function toast(message) {
    const el = $("#toast"); if (!el) return;
    el.textContent = message; el.classList.add("show");
    clearTimeout(toast.timer); toast.timer = setTimeout(() => el.classList.remove("show"), 2800);
  }
  function setView(view) {
    $$(".view").forEach(el => el.classList.toggle("active", el.id === `view-${view}`));
    $$(".nav-item").forEach(el => el.classList.toggle("active", el.dataset.view === view));
    const active = $(`.nav-item[data-view="${view}"]`);
    $("#current-section").textContent = active ? active.textContent.trim() : "Ringkasan";
    $("#sidebar")?.classList.remove("open");
    if (view === "overview") renderOverview();
    if (view === "programs") renderPrograms();
    if (view === "news") renderNews();
    if (view === "gallery") renderGallery();
    if (view === "messages") renderMessages();
    if (view === "settings") renderSettings();
  }
  function renderStats() {
    $("#stat-programs").textContent = data.programs.length;
    $("#stat-news").textContent = data.news.length;
    $("#stat-gallery").textContent = data.gallery.length;
    $("#stat-messages").textContent = data.messages.length;
    $("#message-count").textContent = data.messages.length;
    $("#message-stat-note").textContent = `${data.messages.length} pesan tersimpan di browser`;
  }
  function renderOverview() {
    renderStats();
    $("#today-label").textContent = new Intl.DateTimeFormat("id-ID",{dateStyle:"full"}).format(new Date());
    const recent = [...data.news].sort((a,b)=>(b.date||"").localeCompare(a.date||"")).slice(0,4);
    $("#recent-news").innerHTML = recent.length ? recent.map(item => `<div class="recent-row"><div><strong>${escapeHTML(item.title)}</strong><small>${escapeHTML(item.category)} · ${formatDate(item.date)}</small></div><span class="status-pill ${item.status==="draft"?"draft":""}">${item.status==="draft"?"Draft":"Terbit"}</span></div>`).join("") : `<div class="empty-table">Belum ada berita.</div>`;
  }
  function formatDate(value) {
    if (!value) return "Tanggal belum diatur";
    const date = new Date(`${value}T00:00:00`);
    return Number.isNaN(date.getTime()) ? escapeHTML(value) : new Intl.DateTimeFormat("id-ID",{day:"numeric",month:"short",year:"numeric"}).format(date);
  }
  function actionButtons(type,id) {
    return `<div class="row-actions"><button class="icon-btn" data-edit="${type}" data-id="${escapeHTML(id)}" aria-label="Edit">Edit</button><button class="icon-btn delete" data-delete="${type}" data-id="${escapeHTML(id)}" aria-label="Hapus">Hapus</button></div>`;
  }
  function renderPrograms() {
    const query = ($("#program-search")?.value || "").toLowerCase();
    const items = data.programs.filter(item => `${item.title} ${item.category}`.toLowerCase().includes(query));
    $("#program-total").textContent = `${data.programs.length} data`;
    $("#program-table").innerHTML = items.map(item => `<tr><td><strong>${escapeHTML(item.title)}</strong><small>${escapeHTML(item.description).slice(0,85)}</small></td><td>${escapeHTML(item.category)}</td><td><span class="status-pill ${item.status==="draft"?"draft":""}">${item.status==="draft"?"Draft":"Terbit"}</span></td><td>${actionButtons("program",item.id)}</td></tr>`).join("");
    $("#program-empty").hidden = items.length > 0;
  }
  function renderNews() {
    const query = ($("#news-search")?.value || "").toLowerCase();
    const items = data.news.filter(item => `${item.title} ${item.category}`.toLowerCase().includes(query)).sort((a,b)=>(b.date||"").localeCompare(a.date||""));
    $("#news-total").textContent = `${data.news.length} data`;
    $("#news-table").innerHTML = items.map(item => `<tr><td><strong>${escapeHTML(item.title)}</strong><small>${escapeHTML(item.excerpt).slice(0,70)}</small></td><td>${escapeHTML(item.category)}</td><td>${formatDate(item.date)}</td><td><span class="status-pill ${item.status==="draft"?"draft":""}">${item.status==="draft"?"Draft":"Terbit"}</span></td><td>${actionButtons("news",item.id)}</td></tr>`).join("");
    $("#news-empty").hidden = items.length > 0;
  }
  function renderGallery() {
    $("#gallery-admin-grid").innerHTML = data.gallery.map(item => `<article class="gallery-admin-card"><img src="${escapeHTML(safeImage(item.image))}" alt="${escapeHTML(item.title)}" loading="lazy" onerror="this.style.opacity='.2'"><div><strong>${escapeHTML(item.title)}</strong><small>${escapeHTML(item.category)}</small></div><div class="row-actions">${actionButtons("gallery",item.id)}</div></article>`).join("");
    $("#gallery-empty").hidden = data.gallery.length > 0;
  }
  function renderMessages() {
    $("#message-total").textContent = `${data.messages.length} pesan`;
    $("#messages-list").innerHTML = [...data.messages].reverse().map(item => `<article class="message-card"><div class="message-head"><strong>${escapeHTML(item.name)}</strong><small>${formatDate(item.date)}</small></div><div class="message-meta">${escapeHTML(item.email)} · ${escapeHTML(item.subject)}</div><p>${escapeHTML(item.message)}</p><div class="row-actions"><a class="icon-btn" href="mailto:${encodeURIComponent(item.email)}?subject=${encodeURIComponent("Re: "+item.subject)}">Balas via email</a><button class="icon-btn delete" data-delete="message" data-id="${escapeHTML(item.id)}">Hapus</button></div></article>`).join("");
    $("#messages-empty").hidden = data.messages.length > 0;
  }
  function renderSettings() {
    const form = $("#settings-form");
    Object.entries(data.settings).forEach(([key,value]) => { if (form.elements[key]) form.elements[key].value = value || ""; });
  }
  function field(label,name,value="",type="text",hint="") {
    const safe = escapeHTML(value);
    if (type === "textarea") return `<label>${label}<textarea name="${name}" rows="4">${safe}</textarea>${hint?`<span class="field-hint">${hint}</span>`:""}</label>`;
    if (type === "select-status") return `<label>${label}<select name="${name}"><option value="published" ${value==="published"?"selected":""}>Terbit</option><option value="draft" ${value==="draft"?"selected":""}>Draft</option></select></label>`;
    return `<label>${label}<input name="${name}" type="${type}" value="${safe}" ${name==="title"?"required":""}>${hint?`<span class="field-hint">${hint}</span>`:""}</label>`;
  }
  function openModal(type,item=null) {
    activeType = type; editing = item ? item.id : null;
    const isNews = type === "news", isProgram = type === "program", isGallery = type === "gallery";
    const title = item ? "Edit " : "Tambah ";
    $("#modal-kicker").textContent = isNews ? "PUBLIKASI" : isProgram ? "PROGRAM YAYASAN" : "DOKUMENTASI";
    $("#modal-title").textContent = title + (isNews ? "Berita" : isProgram ? "Program" : "Foto Galeri");
    let fields = "";
    if (isProgram) {
      fields += field("Nama program","title",item?.title||"");
      fields += field("Kategori","category",item?.category||"Pendidikan");
      fields += field("Deskripsi","description",item?.description||"","textarea");
      fields += field("URL foto (HTTPS)","image",item?.image||"","url","Gunakan URL gambar publik. Foto tidak diunggah ke server.");
      fields += field("Status publikasi","status",item?.status||"published","select-status");
    } else if (isNews) {
      fields += field("Judul berita","title",item?.title||"");
      fields += field("Kategori","category",item?.category||"Pendidikan");
      fields += field("Tanggal publikasi","date",item?.date||today(),"date");
      fields += field("Ringkasan","excerpt",item?.excerpt||"","textarea");
      fields += field("Isi berita","content",item?.content||"","textarea");
      fields += field("URL foto (HTTPS)","image",item?.image||"","url","Gunakan URL gambar publik.");
      fields += field("Status publikasi","status",item?.status||"draft","select-status");
    } else {
      fields += field("Judul foto","title",item?.title||"");
      fields += field("Kategori kegiatan","category",item?.category||"Kegiatan");
      fields += field("URL foto (HTTPS)","image",item?.image||"","url","Gunakan URL gambar publik.");
    }
    $("#modal-fields").innerHTML = fields;
    $("#modal-backdrop").hidden = false;
    $("input,textarea,select",$("#modal-fields"))?.focus();
  }
  function closeModal() { $("#modal-backdrop").hidden = true; $("#content-form").reset(); editing = null; activeType = null; }
  function saveModal(event) {
    event.preventDefault();
    const form = new FormData($("#content-form"));
    const item = Object.fromEntries(form.entries());
    if (!item.title || !item.title.trim()) return toast("Judul wajib diisi.");
    if (item.image && !safeImage(item.image)) return toast("URL gambar harus berupa alamat HTTP/HTTPS yang valid.");
    if (activeType !== "gallery" && item.status === "published" && activeType === "news" && !item.content.trim()) {
      return toast("Isi berita perlu dilengkapi sebelum diterbitkan.");
    }
    if (item.image) item.image = safeImage(item.image);
    if (activeType === "program") data.programs = upsert(data.programs,item);
    if (activeType === "news") data.news = upsert(data.news,item);
    if (activeType === "gallery") data.gallery = upsert(data.gallery,item);
    if (saveData()) { closeModal(); refreshAll(); toast("Konten berhasil disimpan."); }
  }
  function upsert(list,item) {
    if (editing) return list.map(existing => existing.id === editing ? {...existing,...item,id:editing} : existing);
    return [{...item,id:uid()},...list];
  }
  function deleteItem(type,id) {
    const labels = {program:"program",news:"berita",gallery:"foto galeri",message:"pesan"};
    if (!confirm(`Hapus ${labels[type] || "item"} ini? Tindakan ini tidak dapat dibatalkan.`)) return;
    const key = type === "program" ? "programs" : type === "news" ? "news" : type === "gallery" ? "gallery" : "messages";
    data[key] = data[key].filter(item => item.id !== id);
    if (saveData()) { refreshAll(); toast("Data berhasil dihapus."); }
  }
  function refreshAll() { renderOverview(); renderPrograms(); renderNews(); renderGallery(); renderMessages(); renderStats(); }

  function initLogin() {
    $("#login-year").textContent = new Date().getFullYear();
    const loggedIn = sessionStorage.getItem(SESSION_KEY) === "yes";
    if (loggedIn) showApp();
    $("#login-form").addEventListener("submit", event => {
      event.preventDefault();
      const input = $("#admin-password").value;
      if (input === DEMO_PASSWORD) {
        sessionStorage.setItem(SESSION_KEY,"yes"); $("#login-error").textContent = ""; showApp();
      } else { $("#login-error").textContent = "Kata sandi tidak sesuai. Silakan coba lagi."; }
    });
    $("#logout-btn").addEventListener("click", () => {
      sessionStorage.removeItem(SESSION_KEY); $("#admin-app").hidden = true; $("#login-screen").hidden = false; $("#admin-password").value = "";
    });
  }
  function showApp() { $("#login-screen").hidden = true; $("#admin-app").hidden = false; refreshAll(); }
  function exportData() {
    const blob = new Blob([JSON.stringify({...data,exportedAt:new Date().toISOString()},null,2)],{type:"application/json"});
    const url = URL.createObjectURL(blob); const link = document.createElement("a");
    link.href = url; link.download = `backup-an-nur-${today()}.json`; link.click(); URL.revokeObjectURL(url);
    toast("File backup berhasil disiapkan.");
  }
  function importData(file) {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const imported = JSON.parse(reader.result);
        if (!imported.settings || !Array.isArray(imported.programs) || !Array.isArray(imported.news) || !Array.isArray(imported.gallery) || !Array.isArray(imported.messages)) throw new Error("Format backup tidak sesuai.");
        if (!confirm("Restore akan mengganti seluruh data lokal saat ini. Lanjutkan?")) return;
        const clean = {settings:{...defaultData().settings,...imported.settings},programs:imported.programs,news:imported.news,gallery:imported.gallery,messages:imported.messages};
        if (saveData(clean)) { refreshAll(); renderSettings(); toast("Backup berhasil dipulihkan."); }
      } catch (error) { alert(`Gagal membaca backup: ${error.message}`); }
      $("#import-data").value = "";
    };
    reader.readAsText(file);
  }

  document.addEventListener("DOMContentLoaded", () => {
    initLogin();
    $$(".nav-item").forEach(button => button.addEventListener("click", () => setView(button.dataset.view)));
    $$("[data-view]").filter(el => !el.classList.contains("nav-item")).forEach(button => button.addEventListener("click", () => setView(button.dataset.view)));
    $$("[data-action]").forEach(button => button.addEventListener("click", () => {
      const action = button.dataset.action;
      if (action === "settings") return setView("settings");
      if (action === "add-program") return openModal("program");
      if (action === "add-news") return openModal("news");
      if (action === "add-gallery") return openModal("gallery");
    }));
    $("#content-form").addEventListener("submit",saveModal);
    $("#modal-close").addEventListener("click",closeModal);
    $("#modal-cancel").addEventListener("click",closeModal);
    $("#modal-backdrop").addEventListener("click",event => { if (event.target.id==="modal-backdrop") closeModal(); });
    document.addEventListener("click",event => {
      const edit = event.target.closest("[data-edit]");
      const del = event.target.closest("[data-delete]");
      if (edit) {
        const type = edit.dataset.edit, key = type==="program"?"programs":type==="news"?"news":"gallery";
        const item = data[key].find(entry=>entry.id===edit.dataset.id);
        if (item) openModal(type,item);
      }
      if (del) deleteItem(del.dataset.delete,del.dataset.id);
    });
    $("#program-search").addEventListener("input",renderPrograms);
    $("#news-search").addEventListener("input",renderNews);
    $("#sidebar-toggle").addEventListener("click",() => $("#sidebar").classList.toggle("open"));
    $("#settings-form").addEventListener("submit",event => {
      event.preventDefault(); const form = new FormData(event.currentTarget);
      data.settings = Object.fromEntries(form.entries());
      if (saveData()) { $("#settings-feedback").textContent="Pengaturan berhasil disimpan."; toast("Profil yayasan diperbarui."); }
    });
    $("#export-data").addEventListener("click",exportData);
    $("#import-data").addEventListener("change",event=>importData(event.target.files[0]));
    $("#reset-data").addEventListener("click",() => {
      if (!confirm("Reset seluruh konten dan pesan ke data contoh awal? Pastikan Anda sudah mengunduh backup.")) return;
      saveData(defaultData()); refreshAll(); renderSettings(); toast("Data lokal dikembalikan ke kondisi awal.");
    });
  });
})();