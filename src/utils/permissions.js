// Dr.Khalid.MED - Permissions & Roles System

export const ROLES = {
  DOCTEUR: 'docteur',
  ASSISTANTE: 'assistante',
};

// All available permissions with French labels
export const ALL_PERMISSIONS = [
  // Patients
  { key: 'patients.view', label: 'Voir la liste des patients', module: 'Patients', icon: 'fa-users' },
  { key: 'patients.detail', label: 'Voir les détails du patient', module: 'Patients', icon: 'fa-user' },
  { key: 'patients.create', label: 'Ajouter un patient', module: 'Patients', icon: 'fa-user-plus' },
  { key: 'patients.edit', label: 'Modifier un patient', module: 'Patients', icon: 'fa-user-edit' },
  { key: 'patients.delete', label: 'Supprimer un patient', module: 'Patients', icon: 'fa-user-minus' },

  // File d'attente
  { key: 'queue.view', label: 'Voir la file d\'attente', module: 'File d\'attente', icon: 'fa-clipboard-list' },
  { key: 'queue.manage', label: 'Gérer la file d\'attente', module: 'File d\'attente', icon: 'fa-tasks' },

  // Consultations
  { key: 'consultations.view', label: 'Voir les consultations', module: 'Consultations', icon: 'fa-stethoscope' },
  { key: 'consultations.create', label: 'Ajouter une consultation', module: 'Consultations', icon: 'fa-notes-medical' },

  // Agenda / RDV
  { key: 'agenda.view', label: 'Voir l\'agenda', module: 'Rendez-vous', icon: 'fa-calendar-alt' },
  { key: 'agenda.create', label: 'Ajouter un rendez-vous', module: 'Rendez-vous', icon: 'fa-calendar-plus' },
  { key: 'agenda.edit', label: 'Modifier un rendez-vous', module: 'Rendez-vous', icon: 'fa-calendar-check' },

  // Comptabilité / Factures
  { key: 'compta.view', label: 'Voir la facturation', module: 'Facturation', icon: 'fa-file-invoice-dollar' },
  { key: 'compta.create', label: 'Ajouter un règlement', module: 'Facturation', icon: 'fa-plus-circle' },

  // Stock
  { key: 'stock.view', label: 'Voir le stock', module: 'Stock', icon: 'fa-boxes' },
  { key: 'stock.manage', label: 'Gérer le stock', module: 'Stock', icon: 'fa-dolly' },

  // Statistiques
  { key: 'stats.view', label: 'Voir les statistiques', module: 'Statistiques', icon: 'fa-chart-line' },

  // Outils
  { key: 'tools.view', label: 'Accéder aux outils cliniques', module: 'Outils', icon: 'fa-toolbox' },

  // Transmissions
  { key: 'transmissions.view', label: 'Voir les transmissions', module: 'Transmissions', icon: 'fa-comments' },

  // Boîte de réception
  { key: 'inbox.view', label: 'Voir la boîte de réception', module: 'Messagerie', icon: 'fa-envelope' },

  // Paramètres
  { key: 'settings.view', label: 'Accéder aux paramètres', module: 'Paramètres', icon: 'fa-cog' },
];

// Default permissions for each role
export const DEFAULT_PERMISSIONS = {
  [ROLES.DOCTEUR]: ALL_PERMISSIONS.map(p => p.key), // all permissions
  [ROLES.ASSISTANTE]: [
    'patients.view',
    'patients.detail',
    'patients.create',
    'queue.view',
    'queue.manage',
    'agenda.view',
    'agenda.create',
    'compta.view',
    'transmissions.view',
    'inbox.view',
  ],
};

// Get grouped permissions by module
export function getPermissionsByModule() {
  const groups = {};
  ALL_PERMISSIONS.forEach(p => {
    if (!groups[p.module]) groups[p.module] = [];
    groups[p.module].push(p);
  });
  return groups;
}

// Map routes to required permissions
export const ROUTE_PERMISSIONS = {
  'patients': 'patients.view',
  'patient/': 'patients.detail',
  'queue': 'queue.view',
  'consultations': 'consultations.view',
  'agenda': 'agenda.view',
  'inbox': 'inbox.view',
  'transmissions': 'transmissions.view',
  'compta': 'compta.view',
  'stock': 'stock.view',
  'tools': 'tools.view',
  'stats': 'stats.view',
  'settings': 'settings.view',
};

// Navigation items — TabibDoc order: Patients, File, Consult., RDV, Factures, Stock, ··· Plus
export const NAV_ITEMS = [
  { id: 'patients', label: 'Patients', icon: 'fa-users', permission: 'patients.view' },
  { id: 'queue', label: 'File', icon: 'fa-clipboard-list', permission: 'queue.view' },
  { id: 'consultations', label: 'Consult.', icon: 'fa-stethoscope', permission: 'consultations.view' },
  { id: 'agenda', label: 'RDV', icon: 'fa-calendar-alt', permission: 'agenda.view' },
  { id: 'compta', label: 'Factures', icon: 'fa-file-invoice-dollar', permission: 'compta.view' },
  { id: 'stock', label: 'Stock', icon: 'fa-boxes', permission: 'stock.view' },
];

// "Plus" overflow items
export const NAV_PLUS_ITEMS = [
  { id: 'stats', label: 'Analyses', icon: 'fa-chart-line', permission: 'stats.view' },
  { id: 'tools', label: 'Modèles', icon: 'fa-file-alt', permission: 'tools.view' },
  { id: 'inbox', label: 'Messagerie', icon: 'fa-envelope', permission: 'inbox.view' },
  { id: 'transmissions', label: 'Transmissions', icon: 'fa-comments', permission: 'transmissions.view' },
];
