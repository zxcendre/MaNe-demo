const tabs = document.getElementById("tabs"), grid = document.getElementById("grid"), langBox = document.getElementById("lang");
const LANGS = ["ru", "uz", "en"];
let current = "Завтраки-сеты", lang = "ru";

// Русские тексты берём из самой страницы, чтобы не дублировать их в i18n.js
const mapFrame = document.querySelector(".map iframe"), metaDesc = document.querySelector('meta[name="description"]');
const RU = { title: document.title, description: metaDesc.content, map: mapFrame.title, language: langBox.getAttribute("aria-label"), currency: "сум", minutes: "мин" };
document.querySelectorAll("[data-i18n]").forEach(el => RU[el.dataset.i18n] = el.innerHTML);

const t = key => UI_I18N[lang]?.[key] ?? RU[key];
const category = k => CATEGORY_I18N[lang]?.[k] ?? k;
const dish = (name, desc) => MENU_I18N[lang]?.[name] ?? [name, desc];

function draw(){
  tabs.innerHTML = Object.keys(MENU).map(k=>`<button class="${k===current?'on':''}" data-k="${k}">${category(k)}</button>`).join("");
  const [a,b] = BG[current];
  grid.innerHTML = MENU[current].map(([name,desc,price,mins,img])=>{
    const [n,d] = dish(name,desc);
    return `
    <article class="dish">
      <div class="img" style="background:linear-gradient(135deg,${a},${b})">${img?`<img src="img/menu/${img}" alt="" loading="lazy" onerror="this.remove()">`:""}${ICON[current]}<span class="t">~${mins} ${t("minutes")}</span></div>
      <div class="body">
        <h3>${n}</h3>
        <p>${d}</p>
        <div class="price">${price} <small>${t("currency")}</small></div>
      </div>
    </article>`;
  }).join("");
}

function setLang(next){
  lang = LANGS.includes(next) ? next : "ru";
  document.documentElement.lang = lang;
  document.title = t("title");
  metaDesc.content = t("description");
  mapFrame.title = t("map");
  langBox.setAttribute("aria-label", t("language"));
  document.querySelectorAll("[data-i18n]").forEach(el => el.innerHTML = t(el.dataset.i18n));
  langBox.querySelectorAll("button").forEach(b => b.setAttribute("aria-pressed", b.dataset.lang === lang));
  draw();
}

tabs.addEventListener("click", e => { const k = e.target.dataset.k; if(k){ current = k; draw(); } });
langBox.addEventListener("click", e => {
  const next = e.target.dataset.lang;
  if(!next) return;
  setLang(next);
  try { localStorage.setItem("lang", next); } catch {} // хранилище может быть запрещено в браузере
});
const mapTabs = document.getElementById("mapTabs");
mapTabs.addEventListener("click", e => {
  const src = e.target.dataset.src;
  if(!src) return;
  mapFrame.src = src;
  mapTabs.querySelectorAll("button").forEach(b => b.setAttribute("aria-pressed", b === e.target));
});
let saved = null;
try { saved = localStorage.getItem("lang"); } catch {}
setLang(saved);

// Демо: формы только показывают сообщение. В рабочей версии заявки уходят в Telegram кафе через сервер (Cloudflare Worker).
document.querySelectorAll(".demo-form").forEach(f => f.addEventListener("submit", e => {
  e.preventDefault(); f.querySelector(".ok").style.display = "block"; f.reset();
}));
const today = new Date().toISOString().split("T")[0];
document.querySelectorAll('input[type="date"]').forEach(i => i.min = today);
