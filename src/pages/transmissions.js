// MedShakeEHR - Transmissions Page
import { showModal, closeModal, showToast } from '../components/modal.js';

const mockTransmissions = [
  { id: 1, from: 'Dr. Jean-Pierre Durand', to: 'Équipe soignante', date: '2026-04-18 08:45', priority: 'urgent', read: false,
    patient: 'Martin Jean', subject: 'Anomalie glycémie à jeun',
    body: 'HbA1c à 7.1%, glycémie à jeun 1.32 g/L. Il faudra adapter le traitement de M. Martin. Prévoir une consultation diabéto dans les 15 jours.' },
  { id: 2, from: 'IDE Mme Faure', to: 'Dr. Jean-Pierre Durand', date: '2026-04-17 17:30', priority: 'important', read: false,
    patient: 'Dupont Marie', subject: 'Résultat prise de sang',
    body: 'Bilan hépatique de Mme Dupont dans les normes. Ferritine légèrement basse (15 µg/L). Pas de syndrome inflammatoire.' },
  { id: 3, from: 'Dr. Jean-Pierre Durand', to: 'IDE Mme Faure', date: '2026-04-17 14:00', priority: 'normal', read: true,
    patient: 'Petit Pierre', subject: 'Changement de posologie',
    body: 'Passage du Bisoprolol de 5mg à 7.5mg pour M. Petit. Merci de vérifier la TA 1x/semaine pendant 3 semaines.' },
  { id: 4, from: 'Secrétariat', to: 'Dr. Jean-Pierre Durand', date: '2026-04-16 10:15', priority: 'normal', read: true,
    patient: 'Bernard Sophie', subject: 'Demande de RDV urgente',
    body: 'Mme Bernard a appelé, douleurs thoraciques depuis ce matin. J\'ai pris un RDV aujourd\'hui à 14h. Elle a eu des palpitations la nuit dernière.' },
  { id: 5, from: 'IDE Mme Faure', to: 'Équipe soignante', date: '2026-04-15 16:00', priority: 'normal', read: true,
    patient: 'Roux Camille', subject: 'Vaccins à jour',
    body: 'Vaccins de Camille Roux (7 ans) mis à jour : DTPCoq rappel fait, ROR 2ème dose fait. Prochaine vérification dans 1 an.' },
];

export function renderTransmissions() {
  const unreadCount = mockTransmissions.filter(t => !t.read).length;

  return `
    <div class="main-content">
      <div class="container page-enter">
        <div class="page-header">
          <h1><i class="fas fa-comments" style="color:var(--primary);margin-right:8px;"></i>Transmissions</h1>
          <button class="btn btn-primary" id="newTransmissionBtn">
            <i class="fas fa-plus"></i> Nouvelle transmission
          </button>
        </div>

        <div class="stats-grid" style="grid-template-columns: repeat(3, 1fr);">
          <div class="stat-card">
            <div class="stat-icon" style="background: var(--primary-glow); color: var(--primary);"><i class="fas fa-comments"></i></div>
            <div class="stat-value">${mockTransmissions.length}</div>
            <div class="stat-label">Transmissions</div>
          </div>
          <div class="stat-card">
            <div class="stat-icon" style="background: rgba(240,173,78,0.15); color: #c48a1e;"><i class="fas fa-envelope"></i></div>
            <div class="stat-value">${unreadCount}</div>
            <div class="stat-label">Non lues</div>
          </div>
          <div class="stat-card">
            <div class="stat-icon" style="background: rgba(217,83,79,0.12); color: var(--danger);"><i class="fas fa-exclamation-circle"></i></div>
            <div class="stat-value">${mockTransmissions.filter(t => t.priority === 'urgent').length}</div>
            <div class="stat-label">Urgentes</div>
          </div>
        </div>

        <div class="card">
          ${mockTransmissions.map(t => `
            <div class="message-row ${t.read ? '' : 'unread'}" data-trans-id="${t.id}"
                 style="display:flex;align-items:flex-start;gap:12px;padding:14px 20px;border-bottom:1px solid var(--border-color-light);cursor:pointer;transition:background 0.15s ease;${!t.read ? 'background:var(--primary-glow);' : ''}">
              <div style="width:8px;height:8px;border-radius:50%;flex-shrink:0;margin-top:6px;${!t.read ? 'background:var(--primary);' : 'background:transparent;'}"></div>
              <div style="flex-shrink:0;">
                ${t.priority === 'urgent' ? '<i class="fas fa-exclamation-circle text-danger" title="Urgent"></i>' :
                  t.priority === 'important' ? '<i class="fas fa-exclamation-triangle" style="color:#c48a1e;" title="Important"></i>' :
                  '<i class="fas fa-comment text-muted" style="opacity:0.3;"></i>'}
              </div>
              <div style="flex:1;min-width:0;">
                <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;">
                  <strong style="font-size:0.87rem;">${esc(t.from)}</strong>
                  <i class="fas fa-arrow-right" style="font-size:0.6rem;color:var(--text-muted);"></i>
                  <span class="text-sm text-muted">${esc(t.to)}</span>
                  <span class="badge badge-${t.priority === 'urgent' ? 'danger' : t.priority === 'important' ? 'warning' : 'primary'}" style="font-size:0.65rem;">${t.priority}</span>
                  <span class="text-muted text-sm ml-auto">${t.date}</span>
                </div>
                <div style="font-size:0.85rem;margin-top:2px;"><strong>${esc(t.patient)}</strong> — ${esc(t.subject)}</div>
                <div style="font-size:0.8rem;color:var(--text-muted);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${esc(t.body)}</div>
              </div>
            </div>
          `).join('')}
        </div>

        <div class="card mt-2" id="transDetail" style="display:none;">
          <div class="card-header">
            <span id="transDetailSubject"></span>
            <button class="btn btn-ghost btn-sm" id="closeTransDetail"><i class="fas fa-times"></i></button>
          </div>
          <div class="card-body">
            <div class="d-flex gap-1 mb-1" style="font-size:0.85rem;flex-wrap:wrap;">
              <strong id="transDetailFrom"></strong>
              <i class="fas fa-arrow-right" style="font-size:0.6rem;color:var(--text-muted);"></i>
              <span id="transDetailTo" class="text-muted"></span>
              <span class="ml-auto text-muted text-sm" id="transDetailDate"></span>
            </div>
            <div class="badge badge-primary mb-2" id="transDetailPatient"></div>
            <div id="transDetailBody" style="white-space:pre-wrap;font-size:0.9rem;line-height:1.7;color:var(--text-secondary);margin-top:12px;"></div>
          </div>
          <div style="padding:0 20px 20px;display:flex;gap:8px;">
            <button class="btn btn-primary btn-sm"><i class="fas fa-reply"></i> Répondre</button>
            <button class="btn btn-outline btn-sm"><i class="fas fa-print"></i> Imprimer</button>
          </div>
        </div>
      </div>
    </div>
  `;
}

function esc(str) {
  if (!str) return '';
  const d = document.createElement('div');
  d.textContent = str;
  return d.innerHTML;
}

export function initTransmissions(navigateFn) {
  document.querySelectorAll('.message-row').forEach(row => {
    row.addEventListener('click', () => {
      const id = parseInt(row.dataset.transId);
      const t = mockTransmissions.find(tr => tr.id === id);
      if (!t) return;
      t.read = true;
      row.style.background = '';
      const dot = row.querySelector('div[style*="border-radius:50%"]');
      if (dot) dot.style.background = 'transparent';

      document.getElementById('transDetailSubject').textContent = t.subject;
      document.getElementById('transDetailFrom').textContent = t.from;
      document.getElementById('transDetailTo').textContent = t.to;
      document.getElementById('transDetailDate').textContent = t.date;
      document.getElementById('transDetailPatient').textContent = `Patient : ${t.patient}`;
      document.getElementById('transDetailBody').textContent = t.body;
      document.getElementById('transDetail').style.display = 'block';
      document.querySelectorAll('.message-row').forEach(r => r.style.borderLeft = '');
      row.style.borderLeft = '3px solid var(--primary)';
    });
  });

  document.getElementById('closeTransDetail')?.addEventListener('click', () => {
    document.getElementById('transDetail').style.display = 'none';
    document.querySelectorAll('.message-row').forEach(r => r.style.borderLeft = '');
  });

  document.getElementById('newTransmissionBtn')?.addEventListener('click', () => {
    showModal({
      title: 'Nouvelle transmission',
      body: `
        <div class="form-row">
          <div class="form-group">
            <label class="form-label">Destinataire</label>
            <select class="form-control" id="transTo">
              <option value="equipe">Équipe soignante</option>
              <option value="ide">IDE Mme Faure</option>
              <option value="secretariat">Secrétariat</option>
            </select>
          </div>
          <div class="form-group">
            <label class="form-label">Priorité</label>
            <select class="form-control" id="transPriority">
              <option value="normal">Normale</option>
              <option value="important">Importante</option>
              <option value="urgent">Urgente</option>
            </select>
          </div>
        </div>
        <div class="form-group">
          <label class="form-label">Patient concerné</label>
          <input type="text" class="form-control" id="transPatient" placeholder="Nom du patient" />
        </div>
        <div class="form-group">
          <label class="form-label">Objet</label>
          <input type="text" class="form-control" id="transSubject" placeholder="Sujet de la transmission" />
        </div>
        <div class="form-group">
          <label class="form-label">Message</label>
          <textarea class="form-control" id="transBody" rows="5" placeholder="Contenu de la transmission…"></textarea>
        </div>
      `,
      footer: `
        <button class="btn btn-ghost" id="transCancelBtn">Annuler</button>
        <button class="btn btn-primary" id="transSendBtn"><i class="fas fa-paper-plane"></i> Envoyer</button>
      `,
    });
    document.getElementById('transCancelBtn')?.addEventListener('click', closeModal);
    document.getElementById('transSendBtn')?.addEventListener('click', () => {
      closeModal();
      showToast('Transmission envoyée', 'success');
    });
  });
}
