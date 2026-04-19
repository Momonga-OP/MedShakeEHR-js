// MedShakeEHR - Inbox Page (Boîte de réception)

const mockMessages = [
  {
    id: 1,
    from: 'Dr. Sophie Martin',
    subject: 'Résultats biologie - Patient Dupont Marie',
    date: '2026-04-18 09:15',
    read: false,
    urgent: false,
    body: 'Bonjour,\n\nVeuillez trouver ci-joint les résultats de biologie pour votre patiente Mme Dupont Marie.\n\nBilan hépatique normal. Glycémie à jeun : 0.95 g/L.\n\nCordialement,\nDr. Sophie Martin\nLaboratoire d\'analyses médicales',
  },
  {
    id: 2,
    from: 'Dr. Pierre Lefèvre',
    subject: 'Compte-rendu IRM lombaire - Patient Martin Jean',
    date: '2026-04-17 16:42',
    read: false,
    urgent: true,
    body: 'Cher confrère,\n\nIRM lombaire réalisée le 16/04/2026 :\n- Discopathie L4-L5 avec protrusion discale postéro-latérale droite.\n- Pas de sténose canalaire.\n- Signal médullaire normal.\n\nConclusion : Protrusion discale L4-L5 sans signe de gravité.\n\nDr. Pierre Lefèvre\nRadiologue',
  },
  {
    id: 3,
    from: 'CPAM Paris',
    subject: 'Notification ALD - Bernard Sophie',
    date: '2026-04-17 10:30',
    read: true,
    urgent: false,
    body: 'Madame, Monsieur,\n\nNous vous informons que la demande d\'ALD pour votre patiente Mme Bernard Sophie a été acceptée.\n\nALD n°31 - Date d\'effet : 15/04/2026\n\nCordialement,\nCPAM de Paris',
  },
  {
    id: 4,
    from: 'Pharmacie Centrale',
    subject: 'Demande de renouvellement ordonnance - Petit Pierre',
    date: '2026-04-16 14:20',
    read: true,
    urgent: false,
    body: 'Bonjour Docteur,\n\nM. Petit Pierre souhaite le renouvellement de son ordonnance de Bisoprolol 5mg et Atorvastatine 40mg.\n\nMerci de nous envoyer le renouvellement par fax ou mail.\n\nPharmacie Centrale\n3 Place de la Mairie, 33000 Bordeaux',
  },
  {
    id: 5,
    from: 'Dr. Marc Duval',
    subject: 'Consultation spécialisée - Leroy François',
    date: '2026-04-15 11:10',
    read: true,
    urgent: false,
    body: 'Mon cher confrère,\n\nJ\'ai vu ce jour M. Leroy François en consultation de pneumologie.\n\nEFR : VEMS 42% de la théorique (stable). SpO2 repos : 94%.\nJe propose de poursuivre le traitement actuel et de revoir le patient dans 6 mois.\n\nConfraternellement,\nDr. Marc Duval\nPneumologue',
  },
  {
    id: 6,
    from: 'Laboratoire BioSanté',
    subject: 'Résultats HbA1c - Martin Jean',
    date: '2026-04-14 08:45',
    read: true,
    urgent: false,
    body: 'Résultats d\'analyses médicales\n\nPatient : MARTIN Jean\nDate : 14/04/2026\n\nHbA1c : 7.1% (objectif < 7%)\nGlycémie à jeun : 1.32 g/L\nCréatinine : 10 mg/L (N)\nDFG : 85 mL/min\n\nLaboratoire BioSanté',
  },
];

export function renderInbox() {
  const unreadCount = mockMessages.filter(m => !m.read).length;
  const urgentCount = mockMessages.filter(m => m.urgent).length;

  return `
    <div class="main-content">
      <div class="container page-enter">
        <div class="page-header">
          <h1><i class="fas fa-inbox" style="color:var(--primary);margin-right:8px;"></i>Boîte de réception</h1>
          <div class="d-flex gap-1">
            <button class="btn btn-primary" id="composeBtn">
              <i class="fas fa-pen"></i> Nouveau message
            </button>
            <button class="btn btn-outline" id="refreshInbox">
              <i class="fas fa-sync-alt"></i>
            </button>
          </div>
        </div>

        <!-- Inbox stats -->
        <div class="stats-grid" style="grid-template-columns: repeat(3, 1fr);">
          <div class="stat-card">
            <div class="stat-icon" style="background: var(--primary-glow); color: var(--primary);">
              <i class="fas fa-envelope"></i>
            </div>
            <div class="stat-value">${mockMessages.length}</div>
            <div class="stat-label">Messages totaux</div>
          </div>
          <div class="stat-card">
            <div class="stat-icon" style="background: rgba(240,173,78,0.15); color: #c48a1e;">
              <i class="fas fa-envelope-open"></i>
            </div>
            <div class="stat-value">${unreadCount}</div>
            <div class="stat-label">Non lus</div>
          </div>
          <div class="stat-card">
            <div class="stat-icon" style="background: rgba(217,83,79,0.12); color: var(--danger);">
              <i class="fas fa-exclamation-circle"></i>
            </div>
            <div class="stat-value">${urgentCount}</div>
            <div class="stat-label">Urgents</div>
          </div>
        </div>

        <!-- Filters -->
        <div class="card search-card mb-2">
          <div class="search-fields">
            <div class="form-group" style="flex:2;">
              <label class="form-label">Rechercher</label>
              <input type="text" class="form-control" id="inboxSearch" placeholder="Rechercher dans les messages…" />
            </div>
            <div class="form-group" style="flex:0;min-width:auto;">
              <label class="form-label">Filtre</label>
              <select class="form-control" id="inboxFilter">
                <option value="all">Tous</option>
                <option value="unread">Non lus</option>
                <option value="urgent">Urgents</option>
              </select>
            </div>
          </div>
        </div>

        <!-- Message list -->
        <div class="card" id="messageList">
          <div id="messageListBody">
            ${renderMessageList(mockMessages)}
          </div>
        </div>

        <!-- Message detail panel -->
        <div class="card mt-2" id="messageDetail" style="display:none;">
          <div class="card-header">
            <span id="detailSubject"></span>
            <button class="btn btn-ghost btn-sm" id="closeDetail"><i class="fas fa-times"></i></button>
          </div>
          <div class="card-body">
            <div class="d-flex align-center gap-1 mb-2" style="font-size:0.85rem;">
              <strong id="detailFrom"></strong>
              <span class="text-muted ml-auto" id="detailDate"></span>
            </div>
            <div id="detailBody" style="white-space:pre-wrap; font-size:0.9rem; line-height:1.7; color:var(--text-secondary);"></div>
          </div>
          <div style="padding:0 20px 20px; display:flex; gap:8px;">
            <button class="btn btn-primary btn-sm"><i class="fas fa-reply"></i> Répondre</button>
            <button class="btn btn-outline btn-sm"><i class="fas fa-share"></i> Transférer</button>
            <button class="btn btn-outline btn-sm"><i class="fas fa-print"></i> Imprimer</button>
            <button class="btn btn-ghost btn-sm" style="color:var(--danger);"><i class="fas fa-trash"></i> Supprimer</button>
          </div>
        </div>
      </div>
    </div>
  `;
}

function renderMessageList(messages) {
  if (messages.length === 0) {
    return `<div class="empty-state" style="padding:40px;"><i class="fas fa-inbox"></i><p>Aucun message</p></div>`;
  }

  return messages.map(m => `
    <div class="message-row ${m.read ? '' : 'unread'} ${m.urgent ? 'urgent' : ''}" data-msg-id="${m.id}"
         style="display:flex; align-items:center; gap:12px; padding:14px 20px; border-bottom:1px solid var(--border-color-light); cursor:pointer; transition:background 0.15s ease;${!m.read ? 'background:var(--primary-glow);font-weight:600;' : ''}">
      <div style="width:8px;height:8px;border-radius:50%;flex-shrink:0;${!m.read ? 'background:var(--primary);' : 'background:transparent;'}"></div>
      ${m.urgent ? '<i class="fas fa-exclamation-circle text-danger" style="flex-shrink:0;" title="Urgent"></i>' : '<i class="fas fa-envelope" style="flex-shrink:0;color:var(--text-muted);opacity:0.4;"></i>'}
      <div style="flex:1;min-width:0;">
        <div style="display:flex;align-items:center;gap:8px;">
          <span style="font-size:0.87rem;${!m.read ? 'font-weight:600;' : ''}">${escHtml(m.from)}</span>
          <span class="text-muted text-sm ml-auto" style="flex-shrink:0;">${m.date.split(' ')[0]}</span>
        </div>
        <div style="font-size:0.85rem;color:var(--text-secondary);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">
          ${escHtml(m.subject)}
        </div>
      </div>
    </div>
  `).join('');
}

function escHtml(str) {
  if (!str) return '';
  const div = document.createElement('div');
  div.textContent = str;
  return div.innerHTML;
}

export function initInbox(navigateFn) {
  // Click message row
  document.querySelectorAll('.message-row').forEach(row => {
    row.addEventListener('click', () => {
      const id = parseInt(row.dataset.msgId);
      const msg = mockMessages.find(m => m.id === id);
      if (!msg) return;

      // Mark as read
      msg.read = true;
      row.style.background = '';
      row.style.fontWeight = '';
      const dot = row.querySelector('div[style*="border-radius:50%"]');
      if (dot) dot.style.background = 'transparent';

      // Show detail
      const detail = document.getElementById('messageDetail');
      document.getElementById('detailSubject').textContent = msg.subject;
      document.getElementById('detailFrom').textContent = msg.from;
      document.getElementById('detailDate').textContent = msg.date;
      document.getElementById('detailBody').textContent = msg.body;
      detail.style.display = 'block';
      detail.scrollIntoView({ behavior: 'smooth', block: 'nearest' });

      // Highlight active row
      document.querySelectorAll('.message-row').forEach(r => r.style.borderLeft = '');
      row.style.borderLeft = '3px solid var(--primary)';
    });
  });

  // Close detail
  document.getElementById('closeDetail')?.addEventListener('click', () => {
    document.getElementById('messageDetail').style.display = 'none';
    document.querySelectorAll('.message-row').forEach(r => r.style.borderLeft = '');
  });

  // Search
  document.getElementById('inboxSearch')?.addEventListener('input', (e) => {
    filterMessages();
  });

  // Filter dropdown
  document.getElementById('inboxFilter')?.addEventListener('change', () => {
    filterMessages();
  });

  // Refresh animation
  document.getElementById('refreshInbox')?.addEventListener('click', () => {
    const icon = document.querySelector('#refreshInbox i');
    icon.style.animation = 'spin 0.6s ease';
    setTimeout(() => icon.style.animation = '', 600);
  });

  function filterMessages() {
    const query = document.getElementById('inboxSearch')?.value?.toLowerCase() || '';
    const filter = document.getElementById('inboxFilter')?.value || 'all';

    let filtered = [...mockMessages];
    if (filter === 'unread') filtered = filtered.filter(m => !m.read);
    if (filter === 'urgent') filtered = filtered.filter(m => m.urgent);
    if (query) {
      filtered = filtered.filter(m =>
        m.subject.toLowerCase().includes(query) ||
        m.from.toLowerCase().includes(query) ||
        m.body.toLowerCase().includes(query)
      );
    }

    document.getElementById('messageListBody').innerHTML = renderMessageList(filtered);
    // Re-bind click events
    initInbox(navigateFn);
  }
}
