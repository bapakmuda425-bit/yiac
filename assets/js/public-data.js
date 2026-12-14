/* Render CMS data on public pages when localStorage data exists. */
(() => {
  "use strict";
  const KEY = "annur_cms_v1";
  const esc = value => String(value ?? "").replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
  const safeUrl = value => {
    try { const u = new URL(value); return ["https:","http:"].includes(u.protocol) ? u.href : ""; } catch { return ""; }
  };
  let data;
  try { data = JSON.parse(localStorage.getItem(KEY) || "null"); } catch { data = null; }
  if (!data) return;

  const imageStyle = url => safeUrl(url) ? `style="background-image:url('${esc(safeUrl(url))}')"` : "";
  const publishedPrograms = (data.programs || []).filter(item => item.status === "published");
  const publishedNews = (data.news || []).filter(item => item.status === "published");

  const programGrid = document.querySelector(".program-grid");
  if (programGrid && publishedPrograms.length) {
    programGrid.innerHTML = publishedPrograms.slice(0,3).map((item,index) => `
      <article class="program-card">
        <div class="program-photo" ${imageStyle(item.image)}></div>
        <div class="program-body"><span class="card-kicker">${String(index+1).padStart(2,"0")} / ${esc(item.category)}</span>
        <h3>${esc(item.title)}</h3><p>${esc(item.description)}</p>
        <a href="program.html" class="circle-arrow" aria-label="Lihat program">↗</a></div>
      </article>`).join("");
  }

  const detailList = document.querySelector(".program-detail-list");
  if (detailList && publishedPrograms.length) {
    detailList.innerHTML = publishedPrograms.map((item,index) => `
      <article class="program-detail" id="program-${esc(item.id)}">
        <div class="detail-photo" ${imageStyle(item.image)}></div>
        <div class="detail-content"><span class="card-kicker">${String(index+1).padStart(2,"0")} / ${esc(item.category)}</span>
        <h2>${esc(item.title)}</h2><p>${esc(item.description)}</p></div>
      </article>`).join("");
  }

  const newsGrid = document.querySelector("#news-grid");
  if (newsGrid && publishedNews.length) {
    newsGrid.innerHTML = publishedNews.map(item => `
      <article class="news-card" data-search="${esc(`${item.title} ${item.category} ${item.excerpt}`)}">
        <div class="news-photo" ${imageStyle(item.image)}></div>
        <div class="news-body"><span class="card-kicker">${esc(item.category)} · ARTIKEL</span>
        <h3>${esc(item.title)}</h3><p>${esc(item.excerpt)}</p>
        <span class="news-date">${esc(item.date || "")}</span>
        ${item.content ? `<details class="news-readmore"><summary>Baca selengkapnya</summary><p>${esc(item.content)}</p></details>` : ""}
        </div>
      </article>`).join("");
  }

  const settings = data.settings || {};
  if (settings.description) {
    const lead = document.querySelector(".hero-lead");
    if (lead) lead.textContent = settings.description;
  }
  if (settings.address) {
    document.querySelectorAll("[data-foundation-address]").forEach(el => el.textContent = settings.address);
  }
})();