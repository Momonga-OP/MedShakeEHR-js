// Dr.Khalid.MED - Consultations Page (TabibDoc Style)
import { getPatients, canAccess } from '../utils/store.js';
import { showModal, closeModal, showToast } from '../components/modal.js';

function fmtDate(d) { return new Date(d).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' }); }
function esc(s) { if (!s) return ''; const d = document.createElement('div'); d.textContent = s; return d.innerHTML; }

// Build consultation list from all patients
function getAllConsultations() {
  const patients = getPatients();
  const list = [];
  patients.forEach(p => {
    (p.consultations || []).forEach(c => {
      list.push({ ...c, patientId: p.id, patientName: `${p.firstname} ${p.lastname}`, initials: `${(p.firstname[0]||'').toUpperCase()}${(p.lastname[0]||'').toUpperCase()}`, gender: p.administrativeGenderCode });
    });
  });
  list.sort((a, b) => new Date(b.date) - new Date(a.date));
  return list;
}

export function renderConsultations() {
  const all = getAllConsultations();
  const todayStr = new Date().toISOString().split('T')[0];
  const todayCount = all.filter(c => c.date === todayStr).length;
  const drafts = all.filter(c => c.status === 'brouillon').length;
  const finalized = all.filter(c => !c.status || c.status === 'finalisee').length;
  const canCreate = canAccess('consultations.create');

  return `
    <div class="main-content">
      <div class="container page-enter">
        <div class="page-banner">
          <div>
            <h1>Consultations</h1>
            <p class="page-banner-sub">Gestion des consultations médicales</p>
          </div>
          <div class="page-banner-actions">
            ${canCreate ? `<button class="btn btn-new" id="newConsultBtn"><i class="fas fa-plus"></i> Nouvelle</button>` : ''}
          </div>
        </div>

        <div class="stats-grid">
          <div class="stat-card">
            <div class="stat-info"><div class="stat-label">TOTAL</div><div class="stat-value">${all.length}</div></div>
            <div class="stat-icon" style="background:var(--primary-glow);color:var(--primary);"><i class="fas fa-file-medical"></i></div>
          </div>
          <div class="stat-card accent-green">
            <div class="stat-info"><div class="stat-label">AUJOURD'HUI</div><div class="stat-value">${todayCount}</div></div>
            <div class="stat-icon" style="background:rgba(16,185,129,0.1);color:var(--success);"><i class="fas fa-calendar-day"></i></div>
          </div>
          <div class="stat-card accent-orange">
            <div class="stat-info"><div class="stat-label">BROUILLONS</div><div class="stat-value">${drafts}</div></div>
            <div class="stat-icon" style="background:rgba(249,115,22,0.1);color:var(--orange);"><i class="fas fa-pen"></i></div>
          </div>
          <div class="stat-card accent-blue">
            <div class="stat-info"><div class="stat-label">FINALISÉES</div><div class="stat-value">${finalized}</div></div>
            <div class="stat-icon" style="background:rgba(6,182,212,0.1);color:var(--info);"><i class="fas fa-check-circle"></i></div>
          </div>
        </div>

        <div class="card search-card">
          <div class="search-fields">
            <div class="form-group" style="flex:2;">
              <input type="text" class="form-control" id="consultSearch" placeholder="Rechercher par patient ou diagnostic..." autocomplete="off" />
            </div>
            <div class="form-group" style="flex:0;min-width:140px;">
              <select class="form-control" id="consultPeriod">
                <option value="all">Toutes</option>
                <option value="today">Aujourd'hui</option>
                <option value="week">Cette semaine</option>
                <option value="month">Ce mois</option>
              </select>
            </div>
            <div class="form-group" style="flex:0;min-width:140px;">
              <select class="form-control" id="consultStatus">
                <option value="all">Tous les statuts</option>
                <option value="finalisee">Finalisée</option>
                <option value="brouillon">Brouillon</option>
              </select>
            </div>
          </div>
        </div>

        <div id="consultListContainer">
          ${renderConsultList(all)}
        </div>
      </div>
    </div>
  `;
}

function renderConsultList(list) {
  if (list.length === 0) {
    return `<div class="card"><div class="empty-state" style="padding:60px;"><i class="fas fa-stethoscope"></i><p>Aucune consultation</p><p class="text-muted text-sm">Les consultations de vos patients apparaîtront ici.</p></div></div>`;
  }

  const canEdit = canAccess('consultations.create');

  return list.map(c => {
    const statusBadge = c.status === 'brouillon'
      ? '<span class="badge badge-orange" style="font-size:0.7rem;">Brouillon</span>'
      : '<span class="badge badge-success" style="font-size:0.7rem;"><i class="fas fa-circle" style="font-size:0.4rem;vertical-align:middle;margin-right:3px;"></i> Finalisée</span>';
    const avatarCls = c.gender === 'F' ? 'female' : 'male';

    return `
      <div class="card mb-1 consult-card" data-patient-id="${c.patientId}" style="padding:16px 20px;cursor:pointer;transition:all 0.15s ease;">
        <div class="d-flex align-center gap-1" style="flex-wrap:wrap;">
          <div class="patient-avatar ${avatarCls}" style="width:38px;height:38px;font-size:0.75rem;">${c.initials}</div>
          <div style="flex:1;min-width:200px;">
            <div class="d-flex align-center gap-1" style="flex-wrap:wrap;">
              <strong style="font-size:0.95rem;">${esc(c.patientName)}</strong>
              ${statusBadge}
            </div>
            <div class="text-muted text-sm" style="margin-top:2px;">
              Diagnostic : ${esc(c.titre || c.type || '—')}${c.contenu ? ` — ${esc(c.contenu.substring(0, 80))}${c.contenu.length > 80 ? '…' : ''}` : ''}
            </div>
          </div>
          <div class="text-muted text-sm" style="white-space:nowrap;">${fmtDate(c.date)}</div>
          <div class="d-flex gap-1" style="margin-left:8px;">
            ${canEdit ? `<button class="btn btn-ghost btn-sm" title="Modifier"><i class="fas fa-pen"></i></button>` : ''}
            ${canEdit ? `<button class="btn btn-ghost btn-sm" title="Supprimer" style="color:var(--danger);"><i class="fas fa-trash"></i></button>` : ''}
          </div>
        </div>
      </div>
    `;
  }).join('');
}

export function initConsultations(navigateFn) {
  // Click consultation card → navigate to patient
  document.querySelectorAll('.consult-card').forEach(card => {
    card.addEventListener('click', (e) => {
      if (e.target.closest('button')) return;
      const pid = card.dataset.patientId;
      if (pid) navigateFn('patient/' + pid);
    });
  });

  // Search & Filter
  const searchEl = document.getElementById('consultSearch');
  const periodEl = document.getElementById('consultPeriod');
  const statusEl = document.getElementById('consultStatus');

  function doFilter() {
    const query = (searchEl?.value || '').toLowerCase();
    const period = periodEl?.value || 'all';
    const status = statusEl?.value || 'all';
    let list = getAllConsultations();

    if (query) {
      list = list.filter(c => c.patientName.toLowerCase().includes(query) || (c.titre || '').toLowerCase().includes(query) || (c.contenu || '').toLowerCase().includes(query));
    }
    if (period === 'today') {
      const today = new Date().toISOString().split('T')[0];
      list = list.filter(c => c.date === today);
    } else if (period === 'week') {
      const now = new Date(); const weekAgo = new Date(now.getFullYear(), now.getMonth(), now.getDate() - 7);
      list = list.filter(c => new Date(c.date) >= weekAgo);
    } else if (period === 'month') {
      const now = new Date(); const monthAgo = new Date(now.getFullYear(), now.getMonth() - 1, now.getDate());
      list = list.filter(c => new Date(c.date) >= monthAgo);
    }
    if (status !== 'all') {
      list = list.filter(c => (c.status || 'finalisee') === status);
    }

    document.getElementById('consultListContainer').innerHTML = renderConsultList(list);
    // Re-bind click handlers
    document.querySelectorAll('.consult-card').forEach(card => {
      card.addEventListener('click', (e) => { if (!e.target.closest('button')) navigateFn('patient/' + card.dataset.patientId); });
    });
  }

  searchEl?.addEventListener('input', doFilter);
  periodEl?.addEventListener('change', doFilter);
  statusEl?.addEventListener('change', doFilter);

  // New consultation
  document.getElementById('newConsultBtn')?.addEventListener('click', () => {
    const patients = getPatients();
    showModal({
      title: 'Nouvelle consultation',
      body: `
        <div class="form-group"><label class="form-label">Patient</label>
          <select class="form-control" id="ncPatient">${patients.map(p => `<option value="${p.id}">${p.firstname} ${p.lastname}</option>`).join('')}</select>
        </div>
        <div class="form-group"><label class="form-label">Diagnostic</label><input type="text" class="form-control" id="ncDiag" placeholder="Code CIM ou description" /></div>
        <div class="form-group"><label class="form-label">Notes</label><textarea class="form-control" id="ncNotes" rows="4" placeholder="Notes de consultation..."></textarea></div>
      `,
      footer: `<button class="btn btn-ghost" id="ncCancel">Annuler</button><button class="btn btn-primary" id="ncSave"><i class="fas fa-check"></i> Enregistrer</button>`,
    });
    document.getElementById('ncCancel')?.addEventListener('click', closeModal);
    document.getElementById('ncSave')?.addEventListener('click', () => {
      closeModal(); showToast('Consultation enregistrée', 'success'); navigateFn('consultations');
    });
  });
}
