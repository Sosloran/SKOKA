// ===== SKOKA · app.js =====
const $ = (s, r=document) => r.querySelector(s);
const $$ = (s, r=document) => [...r.querySelectorAll(s)];

// Datos embebidos (window.SKOKA_DATA de data.js). Si no existen, intenta fetch de respaldo.
let DATA = { profiles: [], stories: [], plans: [] };

async function loadData(){
  if (window.SKOKA_DATA && window.SKOKA_DATA.profiles){
    DATA = window.SKOKA_DATA;
  } else {
    try {
      const r = await fetch('data/profiles.json');
      DATA = await r.json();
    } catch(e){ console.warn('No se pudo cargar data', e); }
  }
  renderAll();
}

// ---------- STATE ----------
let filter = 'all';
let sortBy = 'boosted';
let searchTerm = '';

// ---------- AGE GATE ----------
function initAgeGate(){
  const gate = $('#ageGate');
  if (sessionStorage.getItem('skoka_age_ok') === '1') gate.classList.add('hide');
  $('#ageYes').onclick = () => {
    sessionStorage.setItem('skoka_age_ok','1');
    gate.classList.add('hide');
    document.body.classList.remove('locked');
  };
  $('#ageNo').onclick = () => {
    document.body.innerHTML = '<div style="height:100vh;display:flex;align-items:center;justify-content:center;background:#0b0710;color:#b3a7c4;font-family:sans-serif;text-align:center;padding:20px">Lo sentimos, este sitio es solo para mayores de 18 años.</div>';
  };
}
if (sessionStorage.getItem('skoka_age_ok') !== '1') document.body.classList.add('locked');

// ---------- RENDER ----------
function renderAll(){
  renderHeroStats();
  renderStories();
  renderPlans();
  renderGrid();
  renderAdmin();
}

function renderHeroStats(){
  $('#statCount').textContent = DATA.profiles.length;
  $('#statVerified').textContent = DATA.profiles.filter(p=>p.verified).length;
}

function renderStories(){
  const wrap = $('#stories');
  wrap.innerHTML = DATA.stories.map(s=>`
    <div class="story" data-story="${s.id}">
      <div class="story-ring"><img src="${s.avatar}" alt="${s.name}" loading="lazy"></div>
      <b>${s.name}</b><small>${s.time}</small>
    </div>`).join('');
  $$('.story', wrap).forEach(el=>{
    el.onclick = () => openStory(el.dataset.story);
  });
}

function renderPlans(){
  $('#planGrid').innerHTML = DATA.plans.map((p,i)=>`
    <div class="plan ${i===2?'featured':''}">
      <div class="plan-name">${p.name}</div>
      <div class="plan-price">$${p.price}<small> /${p.period}</small></div>
      <ul class="plan-feat">${p.features.map(f=>`<li>${f}</li>`).join('')}</ul>
      <button class="solid">Elegir ${p.name}</button>
    </div>`).join('');
}

function filteredProfiles(){
  let list = DATA.profiles.slice();
  if (searchTerm){
    const t = searchTerm.toLowerCase();
    list = list.filter(p =>
      p.name.toLowerCase().includes(t) ||
      p.zone.toLowerCase().includes(t) ||
      p.city.toLowerCase().includes(t) ||
      p.services.join(' ').toLowerCase().includes(t));
  }
  if (filter === 'available') list = list.filter(p=>p.available);
  if (filter === 'verified') list = list.filter(p=>p.verified);
  if (filter === 'boosted') list = list.filter(p=>p.boosted);
  const s = sortBy;
  list.sort((a,b)=>{
    if (s==='boosted') return (b.boosted?1:0)-(a.boosted?1:0) || b.rating-a.rating;
    if (s==='rating') return b.rating-a.rating;
    if (s==='rate_asc') return a.rate-b.rate;
    if (s==='rate_desc') return b.rate-a.rate;
    if (s==='age_asc') return a.age-b.age;
    return 0;
  });
  return list;
}

function renderGrid(){
  const grid = $('#grid');
  const list = filteredProfiles();
  $('#resultCount').textContent = list.length;
  $('#emptyMsg').hidden = list.length>0;
  grid.innerHTML = list.map(p=>`
    <article class="card reveal" data-id="${p.id}">
      <div class="card-photo">
        <img src="${p.avatar}" alt="${p.name}" loading="lazy">
        ${p.available?`<div class="card-avail">● Disponible</div>`:''}
        ${p.boosted?`<div class="card-boost">★ Destacada</div>`:''}
        ${p.verified?`<div class="card-verif">✔ Verificada</div>`:''}
      </div>
      <div class="card-body">
        <div class="card-name">${p.name}</div>
        <div class="card-meta">${p.age} años · ${p.zone}, ${p.city}</div>
        <div class="card-row">
          <div class="card-rate">$${p.rate}<small>/h</small></div>
          <div class="card-stars">★ ${p.rating} <span style="color:var(--text-2);font-size:11px">(${p.reviews})</span></div>
        </div>
        <div class="card-tags">${p.services.slice(0,3).map(s=>`<span class="tag">${s}</span>`).join('')}</div>
      </div>
    </article>`).join('');
  $$('.card', grid).forEach(el=>{
    el.onclick = () => openProfile(el.dataset.id);
  });
  // reveal on scroll
  observeReveal();
}

function renderAdmin(){
  const subs = DATA.profiles.length;
  $('#admSubs').textContent = subs;
  $('#admPending').textContent = DATA.profiles.filter(p=>!p.verified).length;
  $('#admNew').textContent = Math.round(subs*0.4);
  $('#admRevenue').textContent = '$' + (subs*42 + 380);
}

// ---------- MODALS ----------
function openProfile(id){
  const p = DATA.profiles.find(x=>x.id===id);
  if(!p) return;
  $('#profileBody').innerHTML = `
    <div class="profile-head">
      <div class="profile-gallery">
        <img src="${p.photos[0]}" alt="${p.name}">
      </div>
      <div class="profile-info">
        <h2>${p.name} ${p.verified?'<span style="color:var(--violet);font-size:18px">✔</span>':''}</h2>
        <div class="pi-meta">${p.age} años · ${p.zone}, ${p.city} · ${p.country}</div>
        <div class="profile-badges">
          ${p.verified?`<span class="pbadge verif">✔ Verificada</span>`:''}
          ${p.available?`<span class="pbadge avail">● Disponible ahora</span>`:''}
          <span class="pbadge plan">${p.plan}</span>
        </div>
        <div class="profile-rate">$${p.rate}<small> / hora · ${p.currency}</small></div>
        <p class="profile-about">${p.about}</p>
        <div class="profile-specs">
          <div><b>Altura</b>${p.height} cm</div>
          <div><b>Cabello</b>${p.hair}</div>
          <div><b>Idiomas</b>${p.languages.join(', ')}</div>
          <div><b>Valoración</b>★ ${p.rating} (${p.reviews})</div>
        </div>
        <div class="profile-services">${p.services.map(s=>`<span class="tag">${s}</span>`).join('')}</div>
        <div class="contact-btns">
          <a class="cb-wa" href="https://wa.me/${p.whatsapp}?text=Hola%20${encodeURIComponent(p.name)}%2C%20vi%20tu%20perfil%20en%20SKOKA" target="_blank" rel="noopener">📱 WhatsApp directo</a>
          <a class="cb-tg" href="https://t.me/${p.telegram}" target="_blank" rel="noopener">✈️ Telegram</a>
          <a class="cb-call" href="tel:+${p.whatsapp}">📞 Llamar</a>
        </div>
      </div>
    </div>`;
  showModal('#profileModal');
}

function openStory(id){
  const s = DATA.stories.find(x=>x.id===id);
  if(!s) return;
  $('#storyBody').innerHTML = `
    <div class="story-viewer">
      <div class="story-progress"></div>
      <div class="sv-name"><img src="${s.avatar}"> ${s.name}</div>
      <img src="${s.img}" alt="${s.name}">
      <div class="sv-text">${s.text} · <span style="opacity:.7">${s.time}</span></div>
    </div>`;
  showModal('#storyModal');
}

function showModal(sel){ $(sel).hidden = false; document.body.classList.add('locked'); }
function closeModals(){ $$('.modal').forEach(m=>m.hidden=true); if(sessionStorage.getItem('skoka_age_ok')==='1')document.body.classList.remove('locked'); }

$$('[data-close-profile],[data-close-story],[data-close-auth]').forEach(b=>b.onclick=closeModals);
$$('.modal').forEach(m=>m.addEventListener('click',e=>{ if(e.target===m) closeModals(); }));
document.addEventListener('keydown',e=>{ if(e.key==='Escape') closeModals(); });

// auth modal
function openAuth(title){ $('#authTitle').textContent=title; showModal('#authModal'); }
$('#loginBtn').onclick=()=>openAuth('Iniciar sesión');
$('#registerBtn').onclick=()=>openAuth('Registro de modelo');
$('#authForm').onsubmit=e=>{ e.preventDefault(); closeModals(); };

// ---------- FILTERS / SORT / SEARCH ----------
$$('.chip').forEach(c=>c.onclick=()=>{
  $$('.chip').forEach(x=>x.classList.remove('active'));
  c.classList.add('active');
  filter = c.dataset.filter;
  renderGrid();
});
$('#sortBy').onchange = e => { sortBy = e.target.value; renderGrid(); };
$('#heroSearch').oninput = e => { searchTerm = e.target.value; renderGrid(); };
$('#heroSearchBtn').onclick = () => { document.getElementById('perfiles').scrollIntoView(); };

// ---------- REVEAL ON SCROLL ----------
let io;
function observeReveal(){
  if(!io){
    io = new IntersectionObserver(es=>{
      es.forEach(en=>{ if(en.isIntersecting){ en.target.classList.add('in'); io.unobserve(en.target);} });
    },{threshold:.1});
  }
  $$('.reveal:not(.in)').forEach(el=>io.observe(el));
}

// ---------- INIT ----------
initAgeGate();
loadData();
