// Orejita Sexy · admin.js — panel de agencia (backoffice demo)
const $ = (s, r=document) => r.querySelector(s);
const $$ = (s, r=document) => [...r.querySelectorAll(s)];

$('#adminLoginBtn').onclick = () => {
  const cfg = window.OREJITA_CONFIG || {};
  const pass = $('#adminPass').value;
  if(pass === (cfg.ADMIN_PASSWORD||'orejita2024')){
    $('#adminLogin').hidden = true;
    $('#adminDash').hidden = false;
    renderAdminDash();
  } else {
    $('#adminPass').value='';
    alert('Clave incorrecta. Demo: orejita2024');
  }
};
$('#adminLogout').onclick = () => {
  $('#adminDash').hidden = true;
  $('#adminLogin').hidden = false;
  $('#adminPass').value='';
};

function renderAdminDash(){
  const regs = JSON.parse(localStorage.getItem('ore_regs')||'[]');
  const subs = regs.filter(r=>r.status && r.status.includes('pago'));
  const pending = regs.filter(r=>!r.status || !r.status.includes('pago'));
  const kyc = regs.filter(r=>r.doc_url || r.selfie_url);
  const kycPending = kyc.filter(r=>!r.kyc_approved);
  $('#adminMetrics').innerHTML = `
    <div class="am"><b>Ingresos estimados</b><span>$${regs.length*42}</span></div>
    <div class="am"><b>Registros</b><span>${regs.length}</span></div>
    <div class="am"><b>Pagos pendientes</b><span>${pending.length}</span></div>
    <div class="am"><b>KYC pendientes</b><span>${kycPending.length}</span></div>`;
  $('#adminPendingSubs').innerHTML = pending.length ? pending.map(r=>`
    <div class="admin-row"><span>${r.stage_name||r.email}</span>
    <button class="mini" onclick="approveSub('${r.email}')">Aprobar pago</button></div>`).join('')
    : '<p class="auth-note">Sin pagos pendientes.</p>';
  $('#adminPendingKyc').innerHTML = kycPending.length ? kycPending.map(r=>`
    <div class="admin-row"><span>${r.stage_name||r.email} · ${r.kyc_code||''}</span>
    <button class="mini" onclick="approveKyc('${r.email}')">Verificar</button></div>`).join('')
    : '<p class="auth-note">Sin KYC pendientes.</p>';
}

function approveSub(email){
  const regs = JSON.parse(localStorage.getItem('ore_regs')||'[]');
  const r = regs.find(x=>x.email===email); if(r) r.status='pago_aprobado';
  localStorage.setItem('ore_regs', JSON.stringify(regs));
  renderAdminDash();
}
function approveKyc(email){
  const regs = JSON.parse(localStorage.getItem('ore_regs')||'[]');
  const r = regs.find(x=>x.email===email); if(r) r.kyc_approved=true;
  localStorage.setItem('ore_regs', JSON.stringify(regs));
  renderAdminDash();
}
