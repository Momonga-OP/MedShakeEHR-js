// Dr.Khalid.MED - Settings Page (Full TabibDoc Style — 16 sections)
import { getAuth, toggleTheme, getTheme, isDoctor, getAssistantPermissions, updateAssistantPermissions } from '../utils/store.js';
import { ALL_PERMISSIONS, getPermissionsByModule } from '../utils/permissions.js';
import { showToast } from '../components/modal.js';

const SETTINGS_TABS = [
  { id: 'cabinet', label: 'Cabinet', sub: 'Nom, adresse et informations légales', icon: 'fa-hospital' },
  { id: 'constantes', label: 'Constantes', sub: 'Types de constantes et plages normales', icon: 'fa-heartbeat' },
  { id: 'consultation', label: 'Consultation', sub: 'Interactions, textes rapides et workflow', icon: 'fa-stethoscope' },
  { id: 'facturation', label: 'Facturation', sub: 'Tarifs, taxes et format des factures', icon: 'fa-file-invoice-dollar' },
  { id: 'catalogue', label: 'Catalogue des actes', sub: 'Actes et services proposés par le cabinet', icon: 'fa-th-list' },
  { id: 'fileattente', label: 'File d\'attente', sub: 'Temps d\'attente, priorités et affichage', icon: 'fa-clipboard-list' },
  { id: 'rdv', label: 'Rendez-vous', sub: 'Horaires, créneaux et rappels', icon: 'fa-calendar-alt' },
  { id: 'notifications', label: 'Notifications', sub: 'Sons, alertes et préférences utilisateur', icon: 'fa-bell' },
  { id: 'impression', label: 'Impression', sub: 'En-tête, marges et modèles d\'impression', icon: 'fa-print' },
  { id: 'securite', label: 'Sécurité', sub: 'Session et déconnexion automatique', icon: 'fa-shield-alt' },
  { id: 'menu', label: 'Menu', sub: 'Personnaliser les éléments du menu', icon: 'fa-th' },
  { id: 'legal', label: 'Légal', sub: 'Clause clinique et conformité', icon: 'fa-gavel' },
  { id: 'sauvegarde', label: 'Sauvegarde', sub: 'Sauvegardes automatiques de la base', icon: 'fa-hdd' },
  { id: 'importexport', label: 'Importer/Exporter', sub: 'Transfert partiel des paramètres', icon: 'fa-exchange-alt' },
  { id: 'personnel', label: 'Personnel', sub: 'Gérer le personnel et les rôles', icon: 'fa-users-cog' },
  { id: 'licence', label: 'Licence', sub: 'Statut de l\'abonnement Dr.Khalid.MED', icon: 'fa-key' },
];

export function renderSettings() {
  const user = getAuth();
  const doctor = isDoctor();

  return `
    <div class="main-content">
      <div class="container page-enter">
        <div class="settings-layout">
          <div class="settings-sidebar">
            <div class="settings-sidebar-title">Paramètres</div>
            <div class="form-group" style="padding:0 12px 8px;">
              <input type="text" class="form-control" id="settingsSearch" placeholder="Rechercher..." style="font-size:0.8rem;padding:6px 10px;" />
            </div>
            ${SETTINGS_TABS.map(tab => `
              <button class="settings-nav-item ${tab.id === 'cabinet' ? 'active' : ''}" data-settings-tab="${tab.id}">
                <i class="fas ${tab.icon}"></i>
                <div>${tab.label}<span class="nav-item-sub">${tab.sub}</span></div>
              </button>
            `).join('')}
          </div>
          <div class="settings-content" id="settingsContent">
            ${renderCabinetTab(user)}
          </div>
        </div>
      </div>
    </div>
  `;
}

/* ─── Cabinet ─── */
function renderCabinetTab(user) {
  return `
    <div class="card mb-3"><div class="card-header"><span><i class="fas fa-image text-muted mr-1"></i> Logo du cabinet</span></div>
      <div class="card-body"><p class="text-muted text-sm">Affiché sur les documents et l'application</p>
        <div style="border:2px dashed var(--primary);border-radius:12px;padding:40px;text-align:center;background:var(--primary-glow);cursor:pointer;">
          <i class="fas fa-image" style="font-size:2rem;color:var(--primary);opacity:0.5;display:block;margin-bottom:8px;"></i>
          <p class="text-muted text-sm">Glissez votre logo ici</p><p class="text-muted text-sm">PNG, JPEG ou WebP (max 2 Mo)</p>
          <button class="btn btn-primary btn-sm mt-1"><i class="fas fa-upload"></i> Choisir un fichier</button>
        </div>
      </div>
    </div>
    <div class="card"><div class="card-header"><span><i class="fas fa-hospital text-muted mr-1"></i> Informations du cabinet</span><span class="text-muted text-sm">Nom, adresse et coordonnées</span></div>
      <div class="card-body">
        <div class="settings-row"><div><strong>Nom du cabinet</strong><p class="text-muted text-sm">Nom affiché sur les documents</p></div><div style="min-width:300px;"><input type="text" class="form-control" value="Cabinet Médical Dr. Khalid" /></div></div>
        <div class="settings-row"><div><strong>Adresse</strong><p class="text-muted text-sm">Adresse complète du cabinet</p></div><div style="min-width:300px;"><input type="text" class="form-control" value="45 Avenue Mohammed V, Casablanca" /></div></div>
        <div class="settings-row"><div><strong>Ville</strong><p class="text-muted text-sm">Ville du cabinet</p></div><div style="min-width:300px;"><input type="text" class="form-control" value="Casablanca" /></div></div>
        <div class="settings-row"><div><strong>Téléphone</strong></div><div style="min-width:300px;"><input type="text" class="form-control" value="+212 522 123 456" /></div></div>
        <div class="settings-row"><div><strong>Email</strong></div><div style="min-width:300px;"><input type="email" class="form-control" value="contact@cabinet-khalid.ma" /></div></div>
      </div>
    </div>`;
}

/* ─── Constantes vitales ─── */
function renderConstantesTab() {
  const vitals = [
    { name: 'Tension artérielle', unit: 'mmHg', icon: 'fa-heart', color: '#ef4444', range: '' },
    { name: 'Fréquence cardiaque', unit: 'bpm', icon: 'fa-heartbeat', color: '#f97316', range: 'Normal: 60 - 100' },
    { name: 'Température', unit: '°C', icon: 'fa-thermometer-half', color: '#eab308', range: 'Normal: 36.1 - 37.2' },
    { name: 'Fréquence respiratoire', unit: '/min', icon: 'fa-lungs', color: '#22c55e', range: 'Normal: 12 - 20' },
    { name: 'Saturation O2', unit: '%', icon: 'fa-wind', color: '#06b6d4', range: 'Normal: 95 - 100' },
    { name: 'Poids', unit: 'kg', icon: 'fa-weight', color: '#8b5cf6', range: '' },
    { name: 'Taille', unit: 'cm', icon: 'fa-ruler-vertical', color: '#ec4899', range: '' },
  ];
  return `
    <div class="card"><div class="card-header"><span><i class="fas fa-heartbeat text-muted mr-1"></i> Constantes vitales</span><span class="text-muted text-sm">Configurez les constantes à enregistrer et leurs plages normales</span><button class="btn btn-ghost btn-sm" style="margin-left:auto;"><i class="fas fa-redo"></i> Réinitialiser</button></div>
      <div class="card-body">
        <button class="btn btn-primary btn-sm mb-2"><i class="fas fa-plus"></i> Ajouter une constante</button>
        <p class="text-muted text-sm mb-2">Constantes système<br>Constantes par défaut du système (peuvent être désactivées mais pas supprimées)</p>
        ${vitals.map(v => `
          <div class="settings-row" style="padding:12px 0;">
            <div class="d-flex align-center gap-1">
              <div style="width:36px;height:36px;border-radius:8px;background:${v.color}15;color:${v.color};display:flex;align-items:center;justify-content:center;"><i class="fas ${v.icon}"></i></div>
              <div><strong>${v.name}</strong> <span class="badge badge-primary" style="font-size:0.6rem;">Système</span><br><span class="text-muted text-sm">${v.unit}${v.range ? ' · ' + v.range : ''}</span></div>
            </div>
            <div class="d-flex gap-1"><button class="btn btn-ghost btn-sm"><i class="fas fa-eye"></i></button><button class="btn btn-ghost btn-sm"><i class="fas fa-pen"></i></button></div>
          </div>
        `).join('')}
      </div>
    </div>`;
}

/* ─── Consultation ─── */
function renderConsultationTab() {
  return `<div class="card"><div class="card-header"><span><i class="fas fa-stethoscope text-muted mr-1"></i> Paramètres de consultation</span><span class="text-muted text-sm">Contrôles d'interactions et repères de workflow clinique</span><button class="btn btn-ghost btn-sm" style="margin-left:auto;"><i class="fas fa-redo"></i> Réinitialiser</button></div>
    <div class="card-body">
      <h4 style="color:var(--primary);font-size:0.9rem;font-weight:600;">Interactions médicamenteuses</h4>
      <div class="settings-row"><div><strong>Vérifier l'historique</strong><p class="text-muted text-sm">Inclure les consultations précédentes dans les contrôles</p></div><label class="form-switch"><input type="checkbox" checked /><span></span></label></div>
      <div class="settings-row"><div><strong>Période d'historique</strong></div><select class="form-control" style="width:200px;"><option>6 mois</option><option>12 mois</option><option>24 mois</option></select></div>
      <div class="card mt-2" style="background:var(--primary-glow);border-color:var(--primary);"><div class="card-body"><p class="text-sm text-muted">Les textes rapides personnalisés se gèrent depuis l'écran de consultation. Les motifs de visite sont configurés dans la file d'attente. La durée des créneaux et le tarif de consultation sont désormais gérés dans les sections rendez-vous et cabinet.</p></div></div>
    </div></div>`;
}

/* ─── Facturation ─── */
function renderFacturationTab() {
  return `<div class="card"><div class="card-header"><span><i class="fas fa-file-invoice-dollar text-muted mr-1"></i> Paramètres de facturation</span><span class="text-muted text-sm">Configuration des factures et paiements</span><button class="btn btn-ghost btn-sm" style="margin-left:auto;"><i class="fas fa-redo"></i> Réinitialiser</button></div>
    <div class="card-body">
      <h4 style="color:var(--primary);font-size:0.9rem;font-weight:600;">Paiement</h4>
      <div class="settings-row"><div><strong>Mode de paiement par défaut</strong></div><select class="form-control" style="width:200px;"><option>Espèces</option><option>CB</option><option>Chèque</option><option>Virement</option></select></div>
      <div class="settings-row"><div><strong>Devise</strong></div><select class="form-control" style="width:200px;"><option>MAD</option><option>EUR</option><option>USD</option></select></div>
      <h4 style="color:var(--primary);font-size:0.9rem;font-weight:600;margin-top:16px;">Taxes</h4>
      <div class="settings-row"><div><strong>Afficher la TVA</strong><p class="text-muted text-sm">Inclure la TVA sur les factures</p></div><label class="form-switch"><input type="checkbox" /><span></span></label></div>
    </div></div>`;
}

/* ─── Catalogue des actes ─── */
function renderCatalogueTab() {
  const actes = [
    { nom: 'Consultation générale', prix: '200.00 DH' },
    { nom: 'Consultation de suivi', prix: '150.00 DH' },
    { nom: 'Consultation spécialisée', prix: '300.00 DH' },
    { nom: 'Consultation pédiatrique', prix: '250.00 DH' },
    { nom: 'ECG (Électrocardiogramme)', prix: '150.00 DH' },
    { nom: 'Échographie abdominale', prix: '400.00 DH' },
    { nom: 'Échographie obstétricale', prix: '500.00 DH' },
    { nom: 'Certificat médical', prix: '100.00 DH' },
    { nom: 'Visite à domicile', prix: '400.00 DH' },
  ];
  return `<div class="card"><div class="card-header"><span><i class="fas fa-th-list text-muted mr-1"></i> Catalogue des actes</span><span class="text-muted text-sm">Gerez les actes et services proposés par le cabinet</span></div>
    <div class="card-body">
      <button class="btn btn-primary btn-sm mb-2"><i class="fas fa-plus"></i> Ajouter un acte</button>
      <p class="text-muted text-sm mb-1"><strong>Actes enregistrés</strong><br>Liste des actes et services du cabinet</p>
      ${actes.map(a => `<div class="settings-row" style="padding:10px 0;"><div class="d-flex align-center gap-1"><div style="width:32px;height:32px;border-radius:50%;background:var(--primary-glow);color:var(--primary);display:flex;align-items:center;justify-content:center;"><i class="fas fa-stethoscope" style="font-size:0.75rem;"></i></div><div><strong>${a.nom}</strong><br><span class="text-muted text-sm">${a.prix}</span></div></div><div class="d-flex gap-1"><button class="btn btn-ghost btn-sm"><i class="fas fa-pen"></i></button><button class="btn btn-ghost btn-sm" style="color:var(--danger);"><i class="fas fa-trash"></i></button></div></div>`).join('')}
    </div></div>`;
}

/* ─── File d'attente ─── */
function renderFileAttenteTab() {
  const motifs = ['Première consultation', 'Consultation de suivi', 'Consultation urgente', 'Certificat médical', 'Renouvellement ordonnance'];
  return `<div class="card"><div class="card-header"><span><i class="fas fa-clipboard-list text-muted mr-1"></i> Paramètres de file d'attente</span><span class="text-muted text-sm">Configuration de la gestion de la file d'attente</span><button class="btn btn-ghost btn-sm" style="margin-left:auto;"><i class="fas fa-redo"></i> Réinitialiser</button></div>
    <div class="card-body">
      <h4 style="color:var(--primary);font-size:0.9rem;font-weight:600;">Temps d'attente</h4>
      <div class="settings-row"><div><strong>Durée moyenne de consultation</strong><p class="text-muted text-sm">Utilisé pour estimer le temps d'attente</p></div><select class="form-control" style="width:200px;"><option>15 min</option><option>20 min</option><option selected>30 min</option></select></div>
      <h4 style="color:var(--primary);font-size:0.9rem;font-weight:600;margin-top:16px;">Priorités</h4>
      <div class="settings-row"><div><strong>Afficher les niveaux de priorité</strong><p class="text-muted text-sm">Permettre de marquer les patients urgents</p></div><label class="form-switch"><input type="checkbox" checked /><span></span></label></div>
      <div class="settings-row"><div><strong>Priorité par défaut</strong></div><div class="d-flex gap-1"><button class="btn btn-outline btn-sm active">Normal</button><button class="btn btn-outline btn-sm">Urgent</button></div></div>
      <h4 style="color:var(--primary);font-size:0.9rem;font-weight:600;margin-top:16px;">Motifs de visite personnalisés</h4>
      <p class="text-muted text-sm">Ajoutez des motifs supplémentaires pour la file d'attente</p>
      <div class="form-group" style="margin-bottom:8px;"><input type="text" class="form-control" placeholder="Nouveau motif..." /></div>
      <div class="d-flex gap-1 flex-wrap">${motifs.map(m => `<span class="badge badge-primary" style="padding:6px 12px;font-size:0.8rem;">${m} <i class="fas fa-times" style="margin-left:4px;cursor:pointer;opacity:0.7;"></i></span>`).join('')}</div>
    </div></div>`;
}

/* ─── Rendez-vous ─── */
function renderRDVTab() {
  const days = ['Dim', 'Lun', 'Mar', 'Mer', 'Jeu', 'Ven', 'Sam'];
  return `<div class="card"><div class="card-header"><span><i class="fas fa-calendar-alt text-muted mr-1"></i> Paramètres de rendez-vous</span><span class="text-muted text-sm">Configuration du calendrier et des créneaux</span><button class="btn btn-ghost btn-sm" style="margin-left:auto;"><i class="fas fa-redo"></i> Réinitialiser</button></div>
    <div class="card-body">
      <h4 style="color:var(--primary);font-size:0.9rem;font-weight:600;">Horaires de travail</h4>
      <div class="settings-row"><div><strong>Heure d'ouverture</strong></div><input type="time" class="form-control" style="width:200px;" value="08:30" /></div>
      <div class="settings-row"><div><strong>Heure de fermeture</strong></div><input type="time" class="form-control" style="width:200px;" value="18:00" /></div>
      <h4 style="color:var(--primary);font-size:0.9rem;font-weight:600;margin-top:16px;">Jours de travail</h4>
      <div class="d-flex gap-1 mb-2">${days.map((d, i) => `<button class="btn ${i === 0 ? 'btn-outline' : 'btn-primary'} btn-sm">${d}</button>`).join('')}</div>
      <h4 style="color:var(--primary);font-size:0.9rem;font-weight:600;margin-top:16px;">Pause déjeuner</h4>
      <div class="settings-row"><div><strong>Activer la pause déjeuner</strong><p class="text-muted text-sm">Bloquer les créneaux pendant la pause</p></div><label class="form-switch"><input type="checkbox" checked /><span></span></label></div>
      <div class="settings-row"><div><strong>Début</strong></div><input type="time" class="form-control" style="width:200px;" value="12:00" /></div>
      <div class="settings-row"><div><strong>Fin</strong></div><input type="time" class="form-control" style="width:200px;" value="14:00" /></div>
      <h4 style="color:var(--primary);font-size:0.9rem;font-weight:600;margin-top:16px;">Créneaux</h4>
      <div class="settings-row"><div><strong>Durée d'un créneau</strong></div><select class="form-control" style="width:200px;"><option>15 min</option><option selected>20 min</option><option>30 min</option></select></div>
      <div class="settings-row"><div><strong>Temps de pause entre créneaux (min)</strong></div><input type="number" class="form-control" style="width:200px;" value="5" /></div>
      <div class="card mt-1" style="background:var(--primary-glow);border-color:var(--primary);"><div class="card-body"><p class="text-sm" style="color:var(--primary);font-weight:500;"><i class="fas fa-info-circle"></i> 19 créneaux disponibles par jour</p></div></div>
      <h4 style="color:var(--primary);font-size:0.9rem;font-weight:600;margin-top:16px;">Options de réservation</h4>
      <div class="settings-row"><div><strong>Autoriser la surréservation</strong><p class="text-muted text-sm">Permettre plusieurs RDV sur le même créneau</p></div><label class="form-switch"><input type="checkbox" /><span></span></label></div>
    </div></div>`;
}

/* ─── Notifications ─── */
function renderNotificationsTab() {
  const notifGroups = [
    { title: '', items: [
      { label: 'Stock faible', sub: 'Alertes quand un article est en rupture de stock', icon: 'fa-boxes', color: '#f97316' },
      { label: 'Rappels de rendez-vous', sub: 'Rappels avant les rendez-vous programmés', icon: 'fa-calendar', color: '#06b6d4' },
      { label: 'Paiements en retard', sub: 'Alertes pour les factures impayées', icon: 'fa-file-invoice', color: '#ef4444' },
      { label: 'File d\'attente', sub: 'Alertes quand un patient arrive en salle d\'attente', icon: 'fa-clipboard-list', color: '#8b5cf6' },
    ]},
    { title: 'FACTURATION', items: [
      { label: 'Facture créée', sub: 'Notifications lors de la création d\'une facture', icon: 'fa-file-invoice-dollar', color: '#06b6d4' },
      { label: 'Facture payée', sub: 'Notifications lors du paiement d\'une facture', icon: 'fa-check-circle', color: '#22c55e' },
      { label: 'Remboursement', sub: 'Notifications lors d\'un remboursement', icon: 'fa-undo', color: '#f97316' },
    ]},
  ];
  return `<div class="card"><div class="card-header"><span><i class="fas fa-bell text-muted mr-1"></i> Paramètres de notification</span><span class="text-muted text-sm">Configuration des alertes, sons et seuils d'inventaire</span><button class="btn btn-ghost btn-sm" style="margin-left:auto;"><i class="fas fa-redo"></i> Réinitialiser</button></div>
    <div class="card-body">
      <h4 style="color:var(--primary);font-size:0.9rem;font-weight:600;">Notifications in-app</h4>
      <div class="settings-row"><div><strong>Sons de notification</strong><p class="text-muted text-sm">Jouer un son pour les alertes importantes</p></div><label class="form-switch"><input type="checkbox" checked /><span></span></label></div>
      <h4 style="color:var(--primary);font-size:0.9rem;font-weight:600;margin-top:16px;">Inventaire</h4>
      <div class="settings-row"><div><strong>Seuil de stock bas</strong><p class="text-muted text-sm">Quantité en dessous de laquelle un article est considéré en stock faible</p></div><div class="d-flex align-center gap-1"><input type="number" class="form-control" style="width:80px;" value="10" /> <span class="text-muted text-sm">unités</span></div></div>
      <h4 style="color:var(--primary);font-size:0.9rem;font-weight:600;margin-top:16px;">Mes preferences de notifications</h4>
      <p class="text-muted text-sm">Choisissez les types de notifications que vous souhaitez recevoir</p>
      ${notifGroups.map(g => `${g.title ? `<p class="text-muted text-sm mt-2" style="font-weight:600;letter-spacing:0.5px;">${g.title}</p>` : ''}${g.items.map(n => `
        <div class="settings-row" style="padding:10px 0;"><div class="d-flex align-center gap-1"><div style="width:32px;height:32px;border-radius:8px;background:${n.color}15;color:${n.color};display:flex;align-items:center;justify-content:center;"><i class="fas ${n.icon}" style="font-size:0.8rem;"></i></div><div><strong>${n.label}</strong><br><span class="text-muted text-sm">${n.sub}</span></div></div><label class="form-switch"><input type="checkbox" checked /><span></span></label></div>
      `).join('')}`).join('')}
    </div></div>`;
}

/* ─── Impression ─── */
function renderImpressionTab() {
  return `<div class="card"><div class="card-header"><span><i class="fas fa-print text-muted mr-1"></i> Format du document</span><span class="text-muted text-sm">Paramètres de base pour l'impression et les PDF</span><button class="btn btn-ghost btn-sm" style="margin-left:auto;"><i class="fas fa-redo"></i> Réinitialiser</button></div>
    <div class="card-body">
      <div class="settings-row"><div><strong>Taille du papier</strong><p class="text-muted text-sm">Format utilisé pour l'impression</p></div><div class="d-flex gap-1"><button class="btn btn-primary btn-sm">A4</button><button class="btn btn-outline btn-sm">A5</button><button class="btn btn-outline btn-sm">Letter</button></div></div>
      <div class="settings-row"><div><strong>Taille de police</strong><p class="text-muted text-sm">Taille du texte dans les documents</p></div><div class="d-flex gap-1"><button class="btn btn-outline btn-sm">Petit</button><button class="btn btn-primary btn-sm">Moyen</button><button class="btn btn-outline btn-sm">Grand</button></div></div>
      <div class="settings-row"><div><strong>Marges (mm)</strong><p class="text-muted text-sm">Marge externe des documents</p></div><input type="number" class="form-control" style="width:100px;" value="10" /></div>
      <div class="settings-row"><div><strong>Filigrane</strong><p class="text-muted text-sm">Texte en arrière-plan</p></div><select class="form-control" style="width:200px;"><option>Aucun</option><option>CONFIDENTIEL</option><option>BROUILLON</option></select></div>
    </div></div>
    <div class="card mt-2"><div class="card-header"><span>En-tête et pied de page</span><span class="text-muted text-sm">Composez l'en-tête et le pied de page de vos documents imprimés</span></div>
    <div class="card-body">
      <div style="display:grid;grid-template-columns:1fr 1fr;gap:20px;">
        <div><h4 style="font-size:0.9rem;font-weight:600;">En-tête</h4><div style="border:1px solid var(--border-color);border-radius:8px;padding:12px;">
          <div class="d-flex align-center gap-1 mb-1"><i class="fas fa-image text-muted"></i> <span class="text-sm">Logo du cabinet</span></div>
          <p class="text-muted text-sm">Le logo affiché dans l'aperçu et à l'impression vient du profil du cabinet.</p>
        </div></div>
        <div><h4 style="font-size:0.9rem;font-weight:600;">Pied de page</h4><div style="border:1px solid var(--border-color);border-radius:8px;padding:12px;">
          <textarea class="form-control" rows="3" placeholder="Texte du pied de page..." style="font-size:0.85rem;"></textarea>
        </div></div>
      </div>
    </div></div>`;
}

/* ─── Sécurité ─── */
function renderSecuriteTab() {
  return `<div class="card"><div class="card-header"><span><i class="fas fa-shield-alt text-muted mr-1"></i> Paramètres de sécurité</span><span class="text-muted text-sm">Configuration de la sécurité des sessions</span><button class="btn btn-ghost btn-sm" style="margin-left:auto;"><i class="fas fa-redo"></i> Réinitialiser</button></div>
    <div class="card-body">
      <h4 style="color:var(--primary);font-size:0.9rem;font-weight:600;">Session</h4>
      <div class="settings-row"><div><strong>Expiration de session (minutes)</strong><p class="text-muted text-sm">Déconnexion automatique après inactivité</p></div><input type="number" class="form-control" style="width:100px;" value="60" /></div>
    </div></div>`;
}

/* ─── Menu ─── */
function renderMenuTab() {
  const menuItems = [
    { label: 'Patients', checked: true }, { label: 'File d\'attente', checked: true }, { label: 'Consultations', checked: true },
    { label: 'Rendez-vous', checked: true }, { label: 'Facturation', checked: true }, { label: 'Stock', checked: true },
    { label: 'Analyses', checked: false }, { label: 'Modèles', checked: false }, { label: 'Imagerie', checked: false }, { label: 'Rapports', checked: false },
  ];
  return `<div class="card"><div class="card-header"><span><i class="fas fa-th text-muted mr-1"></i> Personnalisation du menu</span><span class="text-muted text-sm">Choisissez et réorganisez les éléments du menu principal</span><button class="btn btn-ghost btn-sm" style="margin-left:auto;"><i class="fas fa-redo"></i> Réinitialiser</button></div>
    <div class="card-body">
      <h4 style="color:var(--primary);font-size:0.9rem;font-weight:600;">Éléments du menu (glisser pour réorganiser)</h4>
      ${menuItems.map(m => `<div class="settings-row" style="padding:8px 0;${m.checked ? 'background:var(--primary-glow);border-radius:8px;padding:8px 12px;margin-bottom:4px;' : 'margin-bottom:4px;'}"><div class="d-flex align-center gap-1"><i class="fas fa-grip-vertical text-muted" style="cursor:grab;"></i><label style="display:flex;align-items:center;gap:8px;cursor:pointer;"><input type="checkbox" ${m.checked ? 'checked' : ''} style="accent-color:var(--primary);" /> ${m.label}</label></div></div>`).join('')}
      <div class="card mt-2" style="background:rgba(6,182,212,0.06);border-color:rgba(6,182,212,0.2);"><div class="card-body"><p class="text-sm"><i class="fas fa-info-circle" style="color:var(--info);"></i> Les éléments non cochés seront accessibles via le menu "Plus"<br>Minimum 3 éléments doivent rester visibles · Glissez pour réorganiser</p></div></div>
    </div></div>`;
}

/* ─── Légal ─── */
function renderLegalTab() {
  return `<div class="card"><div class="card-header"><span><i class="fas fa-gavel text-muted mr-1"></i> Paramètres légaux</span><span class="text-muted text-sm">Déclarations et consentements applicables aux outils cliniques</span><button class="btn btn-ghost btn-sm" style="margin-left:auto;"><i class="fas fa-redo"></i> Réinitialiser</button></div>
    <div class="card-body">
      <h4 style="color:var(--primary);font-size:0.9rem;font-weight:600;">Clause clinique</h4>
      <div class="card mb-2" style="background:rgba(234,179,8,0.08);border-color:rgba(234,179,8,0.3);"><div class="card-body"><p class="text-sm">Les suggestions cliniques et outils d'aide à la décision restent des aides. Le praticien conserve l'entière responsabilité médicale de l'interprétation et de la prescription.</p></div></div>
      <div class="settings-row"><div><strong>Clause lue et acceptée</strong><p class="text-muted text-sm">Enregistre l'acceptation côté serveur avec horodatage</p></div><label class="form-switch"><input type="checkbox" checked /><span></span></label></div>
    </div></div>`;
}

/* ─── Sauvegarde ─── */
function renderSauvegardeTab() {
  return `<div class="card mb-3"><div class="card-header"><span><i class="fas fa-hdd text-muted mr-1"></i> Statut des sauvegardes</span><span class="text-muted text-sm">État actuel du système de sauvegarde</span></div>
    <div class="card-body">
      <div class="card mb-2" style="background:rgba(16,185,129,0.06);border-color:rgba(16,185,129,0.3);"><div class="card-body"><p style="color:var(--success);font-weight:500;"><i class="fas fa-check-circle"></i> Système en bonne santé</p></div></div>
      <div class="stats-grid" style="grid-template-columns:repeat(4,1fr);">
        <div class="stat-card"><div class="stat-info"><div class="stat-label">Dernière sauvegarde</div><div class="stat-value text-sm">—</div></div></div>
        <div class="stat-card"><div class="stat-info"><div class="stat-label">Prochaine sauvegarde</div><div class="stat-value text-sm">—</div></div></div>
        <div class="stat-card"><div class="stat-info"><div class="stat-label">Total sauvegardes</div><div class="stat-value">0</div></div></div>
        <div class="stat-card"><div class="stat-info"><div class="stat-label">Espace utilisé</div><div class="stat-value text-sm">0 B</div></div></div>
      </div>
      <button class="btn btn-primary mt-2" style="width:100%;"><i class="fas fa-save"></i> Sauvegarder maintenant</button>
    </div></div>
    <div class="card"><div class="card-header"><span>Paramètres de sauvegarde</span></div>
    <div class="card-body">
      <div class="settings-row"><div><strong>Heure de sauvegarde</strong><p class="text-muted text-sm">Heure quotidienne de la sauvegarde automatique</p></div><select class="form-control" style="width:200px;"><option>02:00</option><option>04:00</option><option>06:00</option></select></div>
      <div class="settings-row"><div><strong>Nombre maximum</strong><p class="text-muted text-sm">Nombre de sauvegardes locales à conserver</p></div><select class="form-control" style="width:200px;"><option>10</option><option selected>30</option><option>60</option></select></div>
    </div></div>`;
}

/* ─── Importer/Exporter ─── */
function renderImportExportTab() {
  const categories = ['Consultations', 'Ordonnances', 'Facturation', 'File d\'attente', 'Rendez-vous', 'Notifications', 'Impression', 'Sécurité', 'Menu', 'Légal', 'Profil du cabinet'];
  return `<div class="card"><div class="card-header"><span><i class="fas fa-exchange-alt text-muted mr-1"></i> Exporter une configuration partielle</span><span class="text-muted text-sm">Téléchargez uniquement le périmètre volontairement pris en charge au format JSON</span></div>
    <div class="card-body">
      <h4 style="color:var(--primary);font-size:0.9rem;font-weight:600;">Catégories prises en charge</h4>
      <div class="d-flex gap-1 mb-1"><a href="#" style="color:var(--primary);font-size:0.85rem;">Tout sélectionner</a> <span class="text-muted">|</span> <a href="#" style="color:var(--primary);font-size:0.85rem;">Tout désélectionner</a></div>
      <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:8px;">
        ${categories.map((c, i) => `<label style="display:flex;align-items:center;gap:8px;padding:8px 12px;border:1px solid var(--border-color);border-radius:8px;cursor:pointer;font-size:0.85rem;${i < 5 ? 'background:var(--primary-glow);border-color:var(--primary);' : ''}"><input type="checkbox" ${i < 5 ? 'checked' : ''} style="accent-color:var(--primary);" /> ${c}</label>`).join('')}
      </div>
      <div class="d-flex align-center gap-1 mt-2"><span class="text-muted text-sm">${5} catégorie(s) prise(s) en charge sélectionnée(s)</span><button class="btn btn-primary btn-sm" style="margin-left:auto;"><i class="fas fa-download"></i> Exporter</button></div>
    </div></div>`;
}

/* ─── Personnel ─── */
function renderPersonnelTab() {
  const permissions = getAssistantPermissions();
  const modules = getPermissionsByModule();
  return `<div class="card">
    <div class="card-body">
      <div class="tabs mb-2" id="personnelTabs">
        <button class="tab-btn active" data-ptab="team"><i class="fas fa-users mr-1"></i> Personnel</button>
        <button class="tab-btn" data-ptab="roles"><i class="fas fa-user-shield mr-1"></i> Rôles</button>
      </div>
      <div id="ptab-team" class="tab-content active">
        <h3 style="font-size:1.05rem;font-weight:600;">Gestion du personnel</h3>
        <p class="text-muted text-sm mb-2">Gérez les membres de votre équipe et leurs accès</p>
        <div style="text-align:right;margin-bottom:12px;"><button class="btn btn-primary"><i class="fas fa-plus"></i> Ajouter un membre</button></div>
        <div class="stats-grid" style="grid-template-columns:repeat(5,1fr);margin-bottom:16px;">
          <div class="stat-card"><div class="stat-info"><div class="stat-label">TOTAL</div><div class="stat-value">2</div></div><div class="stat-icon" style="background:var(--primary-glow);color:var(--primary);"><i class="fas fa-users"></i></div></div>
          <div class="stat-card accent-green"><div class="stat-info"><div class="stat-label">ACTIFS</div><div class="stat-value">2</div></div><div class="stat-icon" style="background:rgba(16,185,129,0.1);color:var(--success);"><i class="fas fa-user-check"></i></div></div>
          <div class="stat-card accent-blue"><div class="stat-info"><div class="stat-label">MÉDECINS</div><div class="stat-value">1</div></div><div class="stat-icon" style="background:rgba(6,182,212,0.1);color:var(--info);"><i class="fas fa-user-md"></i></div></div>
          <div class="stat-card accent-orange"><div class="stat-info"><div class="stat-label">SECRÉTAIRES</div><div class="stat-value">1</div></div><div class="stat-icon" style="background:rgba(249,115,22,0.1);color:var(--orange);"><i class="fas fa-id-card"></i></div></div>
          <div class="stat-card accent-purple"><div class="stat-info"><div class="stat-label">ADMINS</div><div class="stat-value">1</div></div><div class="stat-icon" style="background:rgba(139,92,246,0.1);color:var(--purple);"><i class="fas fa-shield-alt"></i></div></div>
        </div>
        <div class="table-wrapper"><table><thead><tr><th>UTILISATEUR</th><th>RÔLE</th><th>SPÉCIALITÉ</th><th>STATUT</th><th>CRÉATION</th><th>ACTIONS</th></tr></thead><tbody>
          <tr><td><div class="d-flex align-center gap-1"><div class="patient-avatar female" style="width:34px;height:34px;font-size:0.7rem;">FA</div><div><strong>Fatima Alaoui</strong><br><span class="text-muted text-sm">@asst1</span></div></div></td><td><span class="badge badge-orange">Secretaire</span></td><td class="text-muted">—</td><td><span class="badge badge-success">Actif</span></td><td class="text-sm">14/04/2026</td><td><button class="btn btn-ghost btn-sm"><i class="fas fa-ellipsis-h"></i></button></td></tr>
          <tr><td><div class="d-flex align-center gap-1"><div class="patient-avatar male" style="width:34px;height:34px;font-size:0.7rem;">KD</div><div><strong>Dr. Khalid</strong><br><span class="text-muted text-sm">@dr.khalid</span></div></div></td><td><span class="badge badge-primary">Medecin</span></td><td>Médecine Générale</td><td><span class="badge badge-success">Actif</span></td><td class="text-sm">14/04/2026</td><td><button class="btn btn-ghost btn-sm"><i class="fas fa-ellipsis-h"></i></button></td></tr>
        </tbody></table></div>
      </div>
      <div id="ptab-roles" class="tab-content">
        <h3 style="font-size:1.05rem;font-weight:600;"><i class="fas fa-user-shield" style="color:var(--primary);margin-right:6px;"></i>Gestion des rôles et permissions</h3>
        <p class="text-muted text-sm mb-3">Configurez les permissions de l'assistante. Le docteur a toujours un accès complet.</p>
        <div class="permissions-grid" id="permissionsGrid">
          ${Object.entries(modules).map(([moduleName, perms]) => `<div class="permission-module"><div class="permission-module-header"><i class="fas ${perms[0].icon}"></i>${moduleName}</div>${perms.map(p => `<div class="permission-item"><label for="perm_${p.key}"><i class="fas ${p.icon}"></i>${p.label}</label><label class="form-switch" style="margin:0;"><input type="checkbox" id="perm_${p.key}" data-permission="${p.key}" ${permissions.includes(p.key) ? 'checked' : ''} /><span></span></label></div>`).join('')}</div>`).join('')}
        </div>
        <div class="mt-2"><button class="btn btn-primary" id="savePermissionsBtn"><i class="fas fa-save"></i> Sauvegarder les permissions</button></div>
      </div>
    </div></div>`;
}

/* ─── Licence ─── */
function renderLicenceTab() {
  return `<div class="card mb-3"><div style="padding:24px;"><h2 style="font-size:1.2rem;font-weight:600;">Licence</h2><p class="text-muted">Gérez votre abonnement Dr.Khalid.MED et consultez le statut de votre licence.</p></div>
    <div class="card-body">
      <div class="card mb-2" style="border-left:3px solid var(--primary);"><div class="card-body">
        <div class="d-flex align-center gap-1 mb-2"><i class="fas fa-key" style="color:var(--primary);"></i> <strong>Licence</strong><span class="text-muted text-sm" style="margin-left:auto;">Statut de votre abonnement Dr.Khalid.MED</span></div>
        <span class="badge badge-success" style="font-size:0.85rem;padding:6px 16px;">Active</span>
        <div class="stats-grid mt-2" style="grid-template-columns:1fr 1fr;">
          <div class="stat-card"><div class="stat-info"><div class="stat-label">DATE D'EXPIRATION</div><div class="stat-value" style="font-size:1rem;">26 mars 2126</div></div><div class="stat-icon" style="background:var(--primary-glow);color:var(--primary);"><i class="fas fa-calendar"></i></div></div>
          <div class="stat-card"><div class="stat-info"><div class="stat-label">JOURS RESTANTS</div><div class="stat-value" style="font-size:1rem;">36500 <span style="font-size:0.7rem;font-weight:400;">jours</span></div></div><div class="stat-icon" style="background:rgba(234,179,8,0.1);color:#eab308;"><i class="fas fa-clock"></i></div></div>
        </div>
        <p class="text-muted text-sm mt-1">Dernière validation : 19 avril 2026</p>
      </div></div>
    </div></div>
    <div class="card"><div class="card-header"><span><i class="fas fa-question-circle text-muted mr-1"></i> Besoin d'aide ?</span></div>
    <div class="card-body">
      <p class="text-sm"><strong>Activation de licence :</strong> Si vous avez reçu une clé de licence, cliquez sur le bouton ci-dessous pour l'activer.</p>
      <p class="text-sm"><strong>Renouvellement :</strong> Contactez notre équipe commerciale pour renouveler votre abonnement avant l'expiration.</p>
      <div class="d-flex gap-1 mt-2"><button class="btn btn-outline"><i class="fas fa-key"></i> Activer une licence</button><button class="btn btn-outline"><i class="fas fa-headset"></i> Contacter le support</button></div>
    </div></div>`;
}

/* ─── Apparence ─── */
function renderApparenceTab() {
  const isDark = getTheme() === 'dark';
  return `<div class="card"><div class="card-header"><span><i class="fas fa-palette text-muted mr-1"></i> Apparence</span></div>
    <div class="card-body"><div class="settings-row"><div><strong>Mode sombre</strong></div><label class="form-switch" id="themeSwitch"><input type="checkbox" ${isDark ? 'checked' : ''} /><span></span></label></div></div></div>`;
}

/* ─── INIT ─── */
export function initSettings(navigateFn) {
  const user = getAuth();
  const content = document.getElementById('settingsContent');

  // Settings sidebar search
  document.getElementById('settingsSearch')?.addEventListener('input', (e) => {
    const q = e.target.value.toLowerCase();
    document.querySelectorAll('[data-settings-tab]').forEach(btn => {
      const text = btn.textContent.toLowerCase();
      btn.style.display = text.includes(q) ? '' : 'none';
    });
  });

  // Sidebar tab clicks
  document.querySelectorAll('[data-settings-tab]').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('[data-settings-tab]').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      const tab = btn.dataset.settingsTab;
      switch(tab) {
        case 'cabinet': content.innerHTML = renderCabinetTab(user); break;
        case 'constantes': content.innerHTML = renderConstantesTab(); break;
        case 'consultation': content.innerHTML = renderConsultationTab(); break;
        case 'facturation': content.innerHTML = renderFacturationTab(); break;
        case 'catalogue': content.innerHTML = renderCatalogueTab(); break;
        case 'fileattente': content.innerHTML = renderFileAttenteTab(); break;
        case 'rdv': content.innerHTML = renderRDVTab(); break;
        case 'notifications': content.innerHTML = renderNotificationsTab(); break;
        case 'impression': content.innerHTML = renderImpressionTab(); break;
        case 'securite': content.innerHTML = renderSecuriteTab(); break;
        case 'menu': content.innerHTML = renderMenuTab(); break;
        case 'legal': content.innerHTML = renderLegalTab(); break;
        case 'sauvegarde': content.innerHTML = renderSauvegardeTab(); break;
        case 'importexport': content.innerHTML = renderImportExportTab(); break;
        case 'personnel': content.innerHTML = renderPersonnelTab(); bindPersonnelTabs(); break;
        case 'licence': content.innerHTML = renderLicenceTab(); break;
        default: content.innerHTML = renderCabinetTab(user);
      }
    });
  });

  function bindPersonnelTabs() {
    document.querySelectorAll('[data-ptab]').forEach(btn => {
      btn.addEventListener('click', () => {
        document.querySelectorAll('[data-ptab]').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        document.querySelectorAll('#ptab-team, #ptab-roles').forEach(tc => tc.classList.remove('active'));
        document.getElementById('ptab-' + btn.dataset.ptab)?.classList.add('active');
      });
    });
    document.getElementById('savePermissionsBtn')?.addEventListener('click', () => {
      const newPerms = [];
      document.querySelectorAll('[data-permission]').forEach(cb => { if (cb.checked) newPerms.push(cb.dataset.permission); });
      updateAssistantPermissions(newPerms);
      showToast('Permissions de l\'assistante mises à jour', 'success');
    });
  }
}
