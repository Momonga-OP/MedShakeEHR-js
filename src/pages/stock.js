// Dr.Khalid.MED - Stock / Inventaire Page (TabibDoc Style)
import { canAccess } from '../utils/store.js';
import { showModal, closeModal, showToast } from '../components/modal.js';

function esc(s) { if (!s) return ''; const d = document.createElement('div'); d.textContent = s; return d.innerHTML; }

const mockStock = [
  { id: 1, nom: 'Abaisse-langues', sku: 'ABAIS-100', categorie: 'Consommables', quantite: 45, unite: 'boites', prix: 25, statut: 'En stock', peremption: 'Expire dans 12 mois', fournisseur: '-' },
  { id: 2, nom: 'Alcool 70° 250ml', sku: 'ALC-70-250', categorie: 'Antiseptiques', quantite: 17, unite: 'flacons', prix: 22, statut: 'En stock', peremption: 'Expire dans 12 mois', fournisseur: '-' },
  { id: 3, nom: 'Bandelettes glycémie', sku: 'BAND-GLYC-50', categorie: 'Diagnostic', quantite: 11, unite: 'boites', prix: 140, statut: 'En stock', peremption: 'Expire dans 12 mois', fournisseur: '-' },
  { id: 4, nom: 'Bandelettes urinaires', sku: 'BAND-URIN-50', categorie: 'Diagnostic', quantite: 9, unite: 'boites', prix: 130, statut: 'En stock', peremption: 'Expire dans 12 mois', fournisseur: '-' },
  { id: 5, nom: 'Bétadine 125ml', sku: 'BETA-125', categorie: 'Antiseptiques', quantite: 14, unite: 'flacons', prix: 45, statut: 'En stock', peremption: 'Expire dans 18 mois', fournisseur: '-' },
  { id: 6, nom: 'Compresses stériles 10x10', sku: 'COMP-10-50', categorie: 'Pansements', quantite: 30, unite: 'paquets', prix: 35, statut: 'En stock', peremption: 'Expire dans 24 mois', fournisseur: '-' },
  { id: 7, nom: 'Coton hydrophile 100g', sku: 'COT-100', categorie: 'Consommables', quantite: 20, unite: 'sachets', prix: 18, statut: 'En stock', peremption: 'Expire dans 24 mois', fournisseur: '-' },
  { id: 8, nom: 'Gants latex M (100)', sku: 'GANT-M-100', categorie: 'Protection', quantite: 25, unite: 'boites', prix: 65, statut: 'En stock', peremption: 'Expire dans 36 mois', fournisseur: '-' },
  { id: 9, nom: 'Gants latex L (100)', sku: 'GANT-L-100', categorie: 'Protection', quantite: 18, unite: 'boites', prix: 65, statut: 'En stock', peremption: 'Expire dans 36 mois', fournisseur: '-' },
  { id: 10, nom: 'Masques chirurgicaux (50)', sku: 'MASQ-50', categorie: 'Protection', quantite: 40, unite: 'boites', prix: 30, statut: 'En stock', peremption: 'Expire dans 36 mois', fournisseur: '-' },
  { id: 11, nom: 'Seringues 5ml (100)', sku: 'SER-5-100', categorie: 'Consommables', quantite: 15, unite: 'boites', prix: 55, statut: 'En stock', peremption: 'Expire dans 24 mois', fournisseur: '-' },
  { id: 12, nom: 'Seringues 10ml (100)', sku: 'SER-10-100', categorie: 'Consommables', quantite: 12, unite: 'boites', prix: 60, statut: 'En stock', peremption: 'Expire dans 24 mois', fournisseur: '-' },
  { id: 13, nom: 'Sparadrap 5m', sku: 'SPAR-5', categorie: 'Pansements', quantite: 25, unite: 'rouleaux', prix: 15, statut: 'En stock', peremption: 'Expire dans 36 mois', fournisseur: '-' },
  { id: 14, nom: 'Stéthoscope (remplacement)', sku: 'STETH-01', categorie: 'Équipement', quantite: 2, unite: 'unités', prix: 450, statut: 'En stock', peremption: '-', fournisseur: '-' },
  { id: 15, nom: 'Tensiomètre électronique', sku: 'TENS-ELEC', categorie: 'Équipement', quantite: 1, unite: 'unités', prix: 850, statut: 'En stock', peremption: '-', fournisseur: '-' },
  { id: 16, nom: 'Thermomètre frontal', sku: 'THERM-FR', categorie: 'Équipement', quantite: 3, unite: 'unités', prix: 280, statut: 'En stock', peremption: '-', fournisseur: '-' },
  { id: 17, nom: 'Otoscope jetable embouts', sku: 'OTO-EMB-50', categorie: 'Consommables', quantite: 8, unite: 'boites', prix: 90, statut: 'En stock', peremption: 'Expire dans 12 mois', fournisseur: '-' },
  { id: 18, nom: 'Papier ECG rouleau', sku: 'ECG-PAP', categorie: 'Consommables', quantite: 6, unite: 'rouleaux', prix: 75, statut: 'En stock', peremption: 'Expire dans 24 mois', fournisseur: '-' },
  { id: 19, nom: 'Gel échographie 250ml', sku: 'GEL-ECH-250', categorie: 'Consommables', quantite: 10, unite: 'flacons', prix: 40, statut: 'En stock', peremption: 'Expire dans 12 mois', fournisseur: '-' },
  { id: 20, nom: 'Draps d\'examen (rouleau)', sku: 'DRAP-EX', categorie: 'Consommables', quantite: 15, unite: 'rouleaux', prix: 55, statut: 'En stock', peremption: '-', fournisseur: '-' },
];

export function renderStock() {
  const totalVal = mockStock.reduce((s, a) => s + (a.prix * a.quantite), 0);
  const rupture = mockStock.filter(a => a.quantite === 0).length;
  const stockBas = mockStock.filter(a => a.quantite > 0 && a.quantite <= 5).length;
  const expireSoon = mockStock.filter(a => a.peremption.includes('12 mois')).length;
  const expired = 0;

  return `
    <div class="main-content">
      <div class="container page-enter">
        <!-- Sub-tabs -->
        <div class="tabs mb-2" style="border-bottom:none;">
          <button class="tab-btn active" data-stab="articles"><i class="fas fa-boxes mr-1"></i> Articles</button>
          <button class="tab-btn" data-stab="fournisseurs"><i class="fas fa-truck mr-1"></i> Fournisseurs</button>
          <button class="tab-btn" data-stab="analytique"><i class="fas fa-chart-bar mr-1"></i> Analytique</button>
        </div>

        <div class="page-banner">
          <div>
            <h1>Gestion du Stock</h1>
            <p class="page-banner-sub">${mockStock.length} article(s)</p>
          </div>
          <div class="page-banner-actions" style="gap:8px;">
            <button class="btn btn-ghost" style="border:1px solid rgba(255,255,255,0.3);color:white;"><i class="fas fa-sliders-h"></i> Colonnes <span class="badge" style="background:white;color:var(--primary);font-size:0.65rem;margin-left:4px;">6</span></button>
            <button class="btn btn-ghost" style="border:1px solid rgba(255,255,255,0.3);color:white;"><i class="fas fa-barcode"></i> Scanner</button>
            <button class="btn btn-new" id="addStockBtn"><i class="fas fa-plus"></i> Ajouter</button>
            <button class="btn btn-ghost" style="border:1px solid rgba(255,255,255,0.3);color:white;" id="exportStockBtn"><i class="fas fa-download"></i> Exporter</button>
          </div>
        </div>

        <div class="stats-grid" style="grid-template-columns:repeat(6,1fr);">
          <div class="stat-card">
            <div class="stat-info"><div class="stat-label">TOTAL ARTICLES</div><div class="stat-value">${mockStock.length}</div></div>
            <div class="stat-icon" style="background:var(--primary-glow);color:var(--primary);"><i class="fas fa-boxes"></i></div>
          </div>
          <div class="stat-card accent-red">
            <div class="stat-info"><div class="stat-label">RUPTURE</div><div class="stat-value" style="color:var(--danger);">${rupture}</div></div>
            <div class="stat-icon" style="background:rgba(239,68,68,0.1);color:var(--danger);"><i class="fas fa-times-circle"></i></div>
          </div>
          <div class="stat-card accent-orange">
            <div class="stat-info"><div class="stat-label">STOCK BAS</div><div class="stat-value">${stockBas}</div></div>
            <div class="stat-icon" style="background:rgba(249,115,22,0.1);color:var(--orange);"><i class="fas fa-exclamation-triangle"></i></div>
          </div>
          <div class="stat-card accent-blue">
            <div class="stat-info"><div class="stat-label">EXPIRE BIENTÔT</div><div class="stat-value">${expireSoon}</div></div>
            <div class="stat-icon" style="background:rgba(6,182,212,0.1);color:var(--info);"><i class="fas fa-hourglass-half"></i></div>
          </div>
          <div class="stat-card accent-red">
            <div class="stat-info"><div class="stat-label">EXPIRÉS</div><div class="stat-value">${expired}</div></div>
            <div class="stat-icon" style="background:rgba(239,68,68,0.1);color:var(--danger);"><i class="fas fa-trash"></i></div>
          </div>
          <div class="stat-card accent-green">
            <div class="stat-info"><div class="stat-label">VALEUR TOTALE</div><div class="stat-value" style="font-size:1.1rem;">${totalVal.toLocaleString('fr-FR')}<span style="font-size:0.7rem;font-weight:400;"> DH</span></div></div>
            <div class="stat-icon" style="background:rgba(16,185,129,0.1);color:var(--success);"><i class="fas fa-coins"></i></div>
          </div>
        </div>

        <div class="card search-card">
          <div class="search-fields" style="flex-wrap:wrap;">
            <div class="form-group" style="flex:2;min-width:200px;">
              <input type="text" class="form-control" id="stockSearch" placeholder="Rechercher un article..." autocomplete="off" />
            </div>
            <div class="form-group" style="flex:0;min-width:140px;">
              <select class="form-control" id="stockCatFilter">
                <option value="all">Toutes</option>
                ${[...new Set(mockStock.map(a => a.categorie))].sort().map(c => `<option>${c}</option>`).join('')}
              </select>
            </div>
            <div class="form-group" style="flex:0;min-width:160px;">
              <select class="form-control" id="stockSupFilter">
                <option value="all">Tous fournisseurs</option>
              </select>
            </div>
            <div class="d-flex gap-1 align-center" style="font-size:0.8rem;">
              <label style="display:flex;align-items:center;gap:4px;cursor:pointer;"><input type="checkbox" id="filterRupture" /> Rupture</label>
              <label style="display:flex;align-items:center;gap:4px;cursor:pointer;"><input type="checkbox" id="filterStockBas" /> Stock bas</label>
              <label style="display:flex;align-items:center;gap:4px;cursor:pointer;"><input type="checkbox" id="filterExpire" /> Expire bientôt</label>
            </div>
          </div>
        </div>

        <div class="table-wrapper" id="stockTableWrapper">
          ${renderStockTable(mockStock)}
        </div>
      </div>
    </div>
  `;
}

function renderStockTable(items) {
  if (items.length === 0) {
    return `<div class="empty-state" style="padding:60px;"><i class="fas fa-boxes"></i><p>Aucun article trouvé</p></div>`;
  }

  return `
    <table>
      <thead>
        <tr>
          <th style="width:30px;"><input type="checkbox" id="stockSelectAll" /></th>
          <th>ARTICLE ↑</th>
          <th>CATÉGORIE</th>
          <th>QUANTITÉ</th>
          <th>STATUT</th>
          <th style="text-align:right;">PRIX</th>
          <th>PÉREMPTION</th>
          <th>FOURNISSEUR</th>
          <th>ACTIONS</th>
        </tr>
      </thead>
      <tbody>
        ${items.map(a => {
          const initials = a.nom.split(' ').filter(w => w.length > 0).slice(0, 2).map(w => w[0].toUpperCase()).join('');
          const statusBadge = a.quantite === 0
            ? '<span class="badge badge-danger">Rupture</span>'
            : a.quantite <= 5
            ? '<span class="badge badge-warning">Stock bas</span>'
            : '<span class="badge badge-success" style="font-size:0.7rem;">En stock</span>';

          return `
          <tr>
            <td><input type="checkbox" class="stock-check" data-id="${a.id}" /></td>
            <td>
              <div class="d-flex align-center gap-1">
                <div style="width:34px;height:34px;border-radius:8px;background:var(--primary-glow);color:var(--primary);display:flex;align-items:center;justify-content:center;font-size:0.7rem;font-weight:700;flex-shrink:0;">${initials}</div>
                <div>
                  <strong style="font-size:0.87rem;">${esc(a.nom)}</strong>
                  <div class="text-muted text-sm">SKU: ${esc(a.sku)}</div>
                </div>
              </div>
            </td>
            <td>${esc(a.categorie)}</td>
            <td><strong>${a.quantite}</strong> ${esc(a.unite)}</td>
            <td>${statusBadge}</td>
            <td style="text-align:right;font-weight:600;">${a.prix.toLocaleString('fr-FR')}<span style="font-size:0.75rem;font-weight:400;"> DH</span></td>
            <td class="text-sm">${a.peremption === '-' ? '-' : `<span style="color:${a.peremption.includes('12') ? 'var(--orange)' : 'var(--text-muted)'};">${a.peremption}</span>`}</td>
            <td class="text-muted">${a.fournisseur}</td>
            <td>
              <div class="d-flex gap-1" style="font-size:0.8rem;">
                <button class="btn btn-ghost btn-sm" title="Voir"><i class="fas fa-eye"></i></button>
                <button class="btn btn-ghost btn-sm" title="Entrée"><i class="fas fa-arrow-down" style="color:var(--success);"></i></button>
                <button class="btn btn-ghost btn-sm" title="Sortie"><i class="fas fa-arrow-up" style="color:var(--orange);"></i></button>
                <button class="btn btn-ghost btn-sm" title="Alerte"><i class="fas fa-bell"></i></button>
                <button class="btn btn-ghost btn-sm" title="Modifier"><i class="fas fa-pen"></i></button>
                <button class="btn btn-ghost btn-sm" title="Supprimer" style="color:var(--danger);"><i class="fas fa-trash"></i></button>
              </div>
            </td>
          </tr>
          `;
        }).join('')}
      </tbody>
    </table>
  `;
}

export function initStock(navigateFn) {
  // Search
  document.getElementById('stockSearch')?.addEventListener('input', doFilter);
  document.getElementById('stockCatFilter')?.addEventListener('change', doFilter);
  document.getElementById('filterRupture')?.addEventListener('change', doFilter);
  document.getElementById('filterStockBas')?.addEventListener('change', doFilter);
  document.getElementById('filterExpire')?.addEventListener('change', doFilter);

  function doFilter() {
    const q = (document.getElementById('stockSearch')?.value || '').toLowerCase();
    const cat = document.getElementById('stockCatFilter')?.value || 'all';
    const rupture = document.getElementById('filterRupture')?.checked;
    const bas = document.getElementById('filterStockBas')?.checked;
    const expire = document.getElementById('filterExpire')?.checked;

    let items = [...mockStock];
    if (q) items = items.filter(a => a.nom.toLowerCase().includes(q) || a.sku.toLowerCase().includes(q) || a.categorie.toLowerCase().includes(q));
    if (cat !== 'all') items = items.filter(a => a.categorie === cat);
    if (rupture) items = items.filter(a => a.quantite === 0);
    if (bas) items = items.filter(a => a.quantite > 0 && a.quantite <= 5);
    if (expire) items = items.filter(a => a.peremption.includes('12 mois'));

    document.getElementById('stockTableWrapper').innerHTML = renderStockTable(items);
  }

  // Add stock
  document.getElementById('addStockBtn')?.addEventListener('click', () => {
    showModal({
      title: 'Ajouter un article',
      body: `
        <div class="form-row">
          <div class="form-group"><label class="form-label">Nom de l'article</label><input type="text" class="form-control" id="saName" placeholder="Nom" /></div>
          <div class="form-group"><label class="form-label">SKU</label><input type="text" class="form-control" id="saSku" placeholder="REF-XXX" /></div>
        </div>
        <div class="form-row">
          <div class="form-group"><label class="form-label">Catégorie</label>
            <select class="form-control" id="saCat">
              <option>Consommables</option><option>Antiseptiques</option><option>Diagnostic</option>
              <option>Pansements</option><option>Protection</option><option>Équipement</option>
            </select>
          </div>
          <div class="form-group"><label class="form-label">Quantité</label><input type="number" class="form-control" id="saQty" value="1" /></div>
        </div>
        <div class="form-row">
          <div class="form-group"><label class="form-label">Prix unitaire (DH)</label><input type="number" class="form-control" id="saPrice" value="0" step="0.01" /></div>
          <div class="form-group"><label class="form-label">Unité</label><input type="text" class="form-control" id="saUnit" placeholder="boites, flacons..." /></div>
        </div>
      `,
      footer: `<button class="btn btn-ghost" id="saCancel">Annuler</button><button class="btn btn-primary" id="saSave"><i class="fas fa-check"></i> Ajouter</button>`,
    });
    document.getElementById('saCancel')?.addEventListener('click', closeModal);
    document.getElementById('saSave')?.addEventListener('click', () => { closeModal(); showToast('Article ajouté au stock', 'success'); navigateFn('stock'); });
  });

  // Export
  document.getElementById('exportStockBtn')?.addEventListener('click', () => {
    showToast('Export du stock en cours...', 'info');
  });

  // Select all
  document.getElementById('stockSelectAll')?.addEventListener('change', (e) => {
    document.querySelectorAll('.stock-check').forEach(cb => cb.checked = e.target.checked);
  });

  // Sub-tabs
  document.querySelectorAll('[data-stab]').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('[data-stab]').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      if (btn.dataset.stab !== 'articles') showToast('Section en cours de développement', 'info');
    });
  });
}
