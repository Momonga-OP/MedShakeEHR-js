// Dr.Khalid.MED - File d'attente / Queue Page (TabibDoc Style)
import { getPatients, getAppointmentsByDate, canAccess } from '../utils/store.js';
import { showModal, closeModal, showToast } from '../components/modal.js';

function esc(s) { if (!s) return ''; const d = document.createElement('div'); d.textContent = s; return d.innerHTML; }

// Mock queue
export const mockQueue = [];

export function renderQueue() {
  const todayStr = new Date().toISOString().split('T')[0];
  const todayRDV = getAppointmentsByDate(todayStr);
  const inQueue = mockQueue.filter(q => q.status === 'attente');
  const inConsult = mockQueue.filter(q => q.status === 'consultation');
  const done = mockQueue.filter(q => q.status === 'termine');
  const avgWait = inQueue.length > 0 ? Math.round(inQueue.reduce((s, q) => s + (q.waitMin || 0), 0) / inQueue.length) : 0;
  const canAdd = canAccess('patients.view');

  return `
    <div class="main-content">
      <div class="container page-enter">
        <div class="page-banner">
          <div>
            <h1>File d'attente</h1>
            <p class="page-banner-sub">${inQueue.length > 0 ? `${inQueue.length} patient(s) en attente` : 'Aucun patient en attente'}</p>
          </div>
          <div class="page-banner-actions" style="gap:8px;">
            <div class="d-flex gap-1" style="opacity:0.8;">
              <button class="btn btn-ghost btn-sm" id="btnQueueGrid" style="border:1px solid rgba(255,255,255,0.3);color:white;" title="Grille"><i class="fas fa-th"></i></button>
              <button class="btn btn-ghost btn-sm" id="btnQueueCards" style="border:1px solid rgba(255,255,255,0.3);color:white;" title="Cartes"><i class="fas fa-columns"></i></button>
              <button class="btn btn-ghost btn-sm" id="btnQueueList" style="border:1px solid rgba(255,255,255,0.3);color:white;" title="Liste"><i class="fas fa-list"></i></button>
              <button class="btn btn-ghost btn-sm" id="btnQueueScreen" style="border:1px solid rgba(255,255,255,0.3);color:white;" title="Écran"><i class="fas fa-desktop"></i></button>
              <button class="btn btn-ghost btn-sm" id="btnQueuePause" style="border:1px solid rgba(255,255,255,0.3);color:white;" title="Pause"><i class="fas fa-pause"></i></button>
            </div>
            ${canAdd ? `<button class="btn btn-new" id="addToQueueBtn"><i class="fas fa-plus"></i> Ajouter patient</button>` : ''}
          </div>
        </div>

        <div class="stats-grid">
          <div class="stat-card">
            <div class="stat-info"><div class="stat-label">EN ATTENTE</div><div class="stat-value">${inQueue.length}</div></div>
            <div class="stat-icon" style="background:var(--primary-glow);color:var(--primary);"><i class="fas fa-users"></i></div>
          </div>
          <div class="stat-card accent-green">
            <div class="stat-info"><div class="stat-label">EN CONSULTATION</div><div class="stat-value">${inConsult.length}</div></div>
            <div class="stat-icon" style="background:rgba(16,185,129,0.1);color:var(--success);"><i class="fas fa-user-md"></i></div>
          </div>
          <div class="stat-card accent-blue">
            <div class="stat-info"><div class="stat-label">ATTENTE MOY.</div><div class="stat-value">${avgWait} <span style="font-size:0.75rem;font-weight:400;">min</span></div></div>
            <div class="stat-icon" style="background:rgba(6,182,212,0.1);color:var(--info);"><i class="fas fa-clock"></i></div>
          </div>
          <div class="stat-card accent-purple">
            <div class="stat-info"><div class="stat-label">TERMINÉS</div><div class="stat-value">${done.length}</div></div>
            <div class="stat-icon" style="background:rgba(139,92,246,0.1);color:var(--purple);"><i class="fas fa-check-circle"></i></div>
          </div>
        </div>

        <div class="card search-card">
          <div class="search-fields">
            <div class="form-group" style="flex:2;">
              <input type="text" class="form-control" id="queueSearch" placeholder="Rechercher..." autocomplete="off" />
            </div>
            <div class="form-group" style="flex:0;min-width:140px;">
              <select class="form-control" id="queueStatusFilter">
                <option value="all">Tous les statuts</option>
                <option value="attente">En attente</option>
                <option value="consultation">En consultation</option>
                <option value="termine">Terminé</option>
              </select>
            </div>
            <div class="form-group" style="flex:0;min-width:150px;">
              <select class="form-control" id="queuePriorityFilter">
                <option value="all">Toutes priorités</option>
                <option value="urgent">Urgent</option>
                <option value="normal">Normal</option>
              </select>
            </div>
          </div>
        </div>

        <div style="display:grid;grid-template-columns:1fr 300px;gap:20px;align-items:start;">
          <!-- Queue list -->
          <div id="queueListContainer">
            ${mockQueue.length > 0 ? renderQueueList(mockQueue) : `
              <div class="card">
                <div class="empty-state" style="padding:80px 40px;">
                  <i class="fas fa-clipboard-list" style="font-size:3rem;"></i>
                  <h3 style="font-size:1.1rem;font-weight:600;margin-top:16px;">File d'attente vide</h3>
                  <p class="text-muted" style="max-width:400px;">Aucun patient en attente. Ajoutez un patient pour commencer.</p>
                </div>
              </div>
            `}
          </div>

          <!-- RDV du jour sidebar -->
          <div class="card" style="position:sticky;top:80px;">
            <div class="card-header" style="cursor:pointer;" id="rdvDuJourToggle">
              <span><i class="fas fa-calendar-day" style="color:var(--primary);margin-right:6px;"></i> RDV du jour</span>
              <span class="text-muted text-sm">${todayRDV.length} rendez-vous en attente</span>
            </div>
            <div class="card-body" id="rdvDuJourBody">
              ${todayRDV.length > 0 ? todayRDV.map(rdv => `
                <div class="d-flex align-center gap-1 mb-1" style="padding:8px 0;border-bottom:1px solid var(--border-color-light);">
                  <div style="width:32px;height:32px;border-radius:50%;background:var(--primary-glow);color:var(--primary);display:flex;align-items:center;justify-content:center;font-size:0.7rem;font-weight:600;">
                    ${(rdv.patientName || '?')[0]}
                  </div>
                  <div style="flex:1;min-width:0;">
                    <div style="font-size:0.85rem;font-weight:500;">${esc(rdv.patientName)}</div>
                    <div class="text-muted text-sm">${rdv.heure} · ${esc(rdv.motif || 'Consultation')}</div>
                  </div>
                  <button class="btn btn-ghost btn-sm add-from-rdv" data-name="${esc(rdv.patientName)}" data-pid="${rdv.patientId}" title="Ajouter à la file"><i class="fas fa-plus" style="color:var(--primary);"></i></button>
                </div>
              `).join('') : `
                <div class="empty-state" style="padding:30px;">
                  <i class="fas fa-calendar" style="font-size:1.5rem;"></i>
                  <p class="text-sm" style="margin-top:8px;">Aucun rendez-vous prévu</p>
                </div>
              `}
            </div>
          </div>
        </div>
      </div>
    </div>
  `;
}

function renderQueueList(queue) {
  return queue.map((q, i) => {
    const statusColors = { attente: 'var(--primary)', consultation: 'var(--success)', termine: 'var(--text-muted)' };
    const statusLabels = { attente: 'En attente', consultation: 'En consultation', termine: 'Terminé' };
    return `
      <div class="card mb-1" style="padding:14px 20px;">
        <div class="d-flex align-center gap-1">
          <div style="width:32px;height:32px;border-radius:50%;background:${statusColors[q.status]};color:white;display:flex;align-items:center;justify-content:center;font-weight:700;font-size:0.85rem;">${i + 1}</div>
          <div style="flex:1;">
            <strong>${esc(q.name)}</strong>
            <div class="text-muted text-sm">${statusLabels[q.status]} · ${q.waitMin || 0} min${q.priority === 'urgent' ? ' · <span style="color:var(--danger);font-weight:600;">Urgent</span>' : ''}</div>
          </div>
          <div class="d-flex gap-1">
            ${q.status === 'attente' ? `<button class="btn btn-primary btn-sm queue-start" data-idx="${i}"><i class="fas fa-play"></i></button>` : ''}
            ${q.status === 'consultation' ? `<button class="btn btn-success btn-sm queue-finish" data-idx="${i}"><i class="fas fa-check"></i></button>` : ''}
            <button class="btn btn-ghost btn-sm queue-remove" data-idx="${i}" style="color:var(--danger);"><i class="fas fa-times"></i></button>
          </div>
        </div>
      </div>
    `;
  }).join('');
}

export function initQueue(navigateFn) {
  // Add to queue
  document.getElementById('addToQueueBtn')?.addEventListener('click', () => {
    const patients = getPatients();
    showModal({
      title: 'Ajouter un patient à la file',
      body: `
        <div class="form-group"><label class="form-label">Patient</label>
          <select class="form-control" id="qpPatient">${patients.map(p => `<option value="${p.id}" data-name="${p.firstname} ${p.lastname}">${p.firstname} ${p.lastname}</option>`).join('')}</select>
        </div>
        <div class="form-row">
          <div class="form-group"><label class="form-label">Motif</label>
            <select class="form-control" id="qpMotif">
              <option>Première consultation</option><option>Consultation de suivi</option><option>Consultation urgente</option><option>Certificat médical</option><option>Renouvellement ordonnance</option>
            </select>
          </div>
          <div class="form-group"><label class="form-label">Priorité</label>
            <select class="form-control" id="qpPriority"><option value="normal">Normal</option><option value="urgent">Urgent</option></select>
          </div>
        </div>
      `,
      footer: `<button class="btn btn-ghost" id="qpCancel">Annuler</button><button class="btn btn-primary" id="qpSave"><i class="fas fa-plus"></i> Ajouter</button>`,
    });
    document.getElementById('qpCancel')?.addEventListener('click', closeModal);
    document.getElementById('qpSave')?.addEventListener('click', () => {
      const sel = document.getElementById('qpPatient');
      const name = sel.options[sel.selectedIndex].dataset.name;
      mockQueue.push({ name, status: 'attente', waitMin: 0, priority: document.getElementById('qpPriority').value, motif: document.getElementById('qpMotif').value });
      closeModal(); showToast(`${name} ajouté(e) à la file`, 'success'); navigateFn('queue');
    });
  });

  // Add from RDV sidebar
  document.querySelectorAll('.add-from-rdv').forEach(btn => {
    btn.addEventListener('click', () => {
      const name = btn.dataset.name;
      mockQueue.push({ name, status: 'attente', waitMin: 0, priority: 'normal', motif: 'Consultation' });
      showToast(`${name} ajouté(e) à la file`, 'success');
      navigateFn('queue');
    });
  });

  // Queue list actions
  function bindQueueListActions() {
    document.querySelectorAll('.queue-start').forEach(btn => {
      btn.addEventListener('click', () => { mockQueue[parseInt(btn.dataset.idx)].status = 'consultation'; navigateFn('queue'); });
    });
    document.querySelectorAll('.queue-finish').forEach(btn => {
      btn.addEventListener('click', () => { mockQueue[parseInt(btn.dataset.idx)].status = 'termine'; navigateFn('queue'); });
    });
    document.querySelectorAll('.queue-remove').forEach(btn => {
      btn.addEventListener('click', () => { mockQueue.splice(parseInt(btn.dataset.idx), 1); navigateFn('queue'); });
    });
  }
  bindQueueListActions();

  // Search logic
  function doQueueSearch() {
    const q = (document.getElementById('queueSearch')?.value || '').toLowerCase();
    const status = document.getElementById('queueStatusFilter')?.value || 'all';
    const priority = document.getElementById('queuePriorityFilter')?.value || 'all';

    let filtered = mockQueue;
    if (q) filtered = filtered.filter(item => item.name.toLowerCase().includes(q));
    if (status !== 'all') filtered = filtered.filter(item => item.status === status);
    if (priority !== 'all') filtered = filtered.filter(item => item.priority === priority);

    const container = document.getElementById('queueListContainer');
    if (container) {
      if (filtered.length > 0) {
        container.innerHTML = renderQueueList(filtered);
      } else {
        container.innerHTML = `
          <div class="card">
            <div class="empty-state" style="padding:60px 20px;">
              <i class="fas fa-search" style="font-size:2.5rem;color:var(--border-color-light);"></i>
              <p style="margin-top:16px;color:var(--text-muted);font-weight:500;">Aucun résultat</p>
            </div>
          </div>
        `;
      }
      bindQueueListActions();
    }
  }

  ['queueSearch', 'queueStatusFilter', 'queuePriorityFilter'].forEach(id => {
    const el = document.getElementById(id);
    if (el) el.addEventListener(el.tagName === 'SELECT' ? 'change' : 'input', doQueueSearch);
  });

  // Banner view buttons
  document.getElementById('btnQueueGrid')?.addEventListener('click', () => showToast("Vue grille activée", 'info'));
  document.getElementById('btnQueueCards')?.addEventListener('click', () => showToast("Vue cartes activée", 'info'));
  document.getElementById('btnQueueList')?.addEventListener('click', () => showToast("Vue liste activée", 'info'));
  document.getElementById('btnQueueScreen')?.addEventListener('click', () => showToast("Mode plein écran activé", 'info'));
  
  let queuePaused = false;
  document.getElementById('btnQueuePause')?.addEventListener('click', (e) => {
    queuePaused = !queuePaused;
    const icon = e.currentTarget.querySelector('i');
    if (queuePaused) {
      icon.className = 'fas fa-play';
      showToast("File d'attente en pause", 'warning');
    } else {
      icon.className = 'fas fa-pause';
      showToast("File d'attente reprise", 'success');
    }
  });
}
