// Orejita Sexy · register.js — registro de modelo en 3 pasos + auth
const $ = (s, r=document) => r.querySelector(s);
const $$ = (s, r=document) => [...r.querySelectorAll(s)];

let regStep = 1;
function showModal(sel){ $(sel).hidden = false; document.body.classList.add('locked'); }
function closeModals(){ $$('.modal').forEach(m=>m.hidden=true); if(sessionStorage.getItem('skoka_age_ok')==='1')document.body.classList.remove('locked'); }

function openRegister(){ regStep=1; gotoStep(1); $('#registerMsg').textContent=''; showModal('#registerModal'); }
function openAuth(title){ $('#authTitle').textContent=title; showModal('#authModal'); }

function gotoStep(n){
  regStep = n;
  $$('.rstep').forEach(s=>s.hidden = Number(s.dataset.step)!==n);
  $$('.step-dot').forEach(d=>d.classList.toggle('active', Number(d.dataset.step)<=n));
  $('#rPrev').hidden = n===1;
  $('#rNext').hidden = n===3;
  $('#rSubmit').hidden = n!==3;
}

$('#rNext').onclick = () => { if(regStep<3) gotoStep(regStep+1); };
$('#rPrev').onclick = () => { if(regStep>1) gotoStep(regStep-1); };

$('#registerForm').onsubmit = (e) => {
  e.preventDefault();
  const f = e.target;
  const data = Object.fromEntries(new FormData(f).entries());
  data.photos = [data.photo1, data.photo2, data.photo3].filter(Boolean);
  data.services = (data.services||'').split(',').map(s=>s.trim()).filter(Boolean);
  data.age = Number(data.age);
  data.rate_per_hour = Number(data.rate_per_hour);
  data.height_cm = Number(data.height_cm);
  data.kyc_code = sessionStorage.getItem('ore_kyc_code') || '';
  // Guardar en backend demo (localStorage) y notificar
  const regs = JSON.parse(localStorage.getItem('ore_regs')||'[]');
  regs.push({ ...data, status:'pendiente_pago', created_at:new Date().toISOString() });
  localStorage.setItem('ore_regs', JSON.stringify(regs));
  $('#registerMsg').textContent = '✅ Registro recibido. Ahora elige tu plan y completa el pago para activar el perfil.';
  setTimeout(()=>{ closeModals(); openPay(data.servicios? 'Diamond': 'VIP'); }, 1200);
};

// KYC desde seccion verificacion -> abre paso 3
function openKyc(){
  const num = Math.floor(1000+Math.random()*9000);
  sessionStorage.setItem('ore_kyc_code', 'ORE-'+num);
  openRegister();
  setTimeout(()=>{ gotoStep(3); $('#kycNum').textContent = num; }, 300);
}
