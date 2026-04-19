// Dr.Khalid.MED - Navbar Component (TabibDoc Style)
import { getAuth, logout, toggleTheme, getTheme, isDoctor, canAccess } from '../utils/store.js';
import { NAV_ITEMS, NAV_PLUS_ITEMS } from '../utils/permissions.js';

export function renderNavbar(currentPage) {
  const user = getAuth();
  if (!user) return '';

  const initials = `${user.prenom[0]}${user.nom[0]}`;
  const isDark = getTheme() === 'dark';
  const roleBadge = isDoctor()
    ? '<span class="role-badge role-doctor"><i class="fas fa-user-md"></i> Docteur</span>'
    : '<span class="role-badge role-assistant"><i class="fas fa-id-card"></i> Assistante</span>';

  // Filter nav items by permissions
  const mainItems = NAV_ITEMS.filter(item => canAccess(item.permission));
  const plusItems = NAV_PLUS_ITEMS.filter(item => canAccess(item.permission));

  return `
    <nav class="navbar" id="mainNavbar">
      <button class="navbar-toggler" id="navToggler" aria-label="Menu">
        <i class="fas fa-bars"></i>
      </button>

      <a class="navbar-brand" data-navigate="patients">
        <svg class="brand-logo" viewBox="0 0 36 36" fill="none">
          <rect width="36" height="36" rx="8" fill="#0d9488"/>
          <path d="M18 8v20M8 18h20" stroke="white" stroke-width="3" stroke-linecap="round"/>
          <circle cx="18" cy="18" r="6" stroke="white" stroke-width="2" fill="none"/>
        </svg>
        <span class="brand-text">Dr.Khalid.MED</span>
      </a>

      <ul class="navbar-nav" id="navMenu">
        ${mainItems.map(item => `
          <li class="nav-item">
            <a class="nav-link ${currentPage === item.id ? 'active' : ''}" data-navigate="${item.id}">
              <i class="fas ${item.icon}"></i>
              <span>${item.label}</span>
            </a>
          </li>
        `).join('')}
        ${plusItems.length > 0 ? `
          <li class="nav-item nav-more">
            <a class="nav-link" id="navMoreBtn">
              <i class="fas fa-ellipsis-h"></i>
              <span>Plus</span>
            </a>
            <div class="nav-more-menu" id="navMoreMenu">
              ${plusItems.map(item => `
                <a class="dropdown-item ${currentPage === item.id ? 'active' : ''}" data-navigate="${item.id}">
                  <i class="fas ${item.icon}"></i> ${item.label}
                </a>
              `).join('')}
            </div>
          </li>
        ` : ''}
      </ul>

      <div class="navbar-right">
        <div class="navbar-status">
          <span class="status-indicator"></span>
          <span class="status-text">Active</span>
        </div>

        <button class="navbar-icon-btn" title="Notifications" id="notifBtn">
          <i class="fas fa-bell"></i>
          <span class="notif-badge">3</span>
        </button>

        <button class="navbar-icon-btn" id="themeToggleBtn" title="${isDark ? 'Mode clair' : 'Mode sombre'}">
          <i class="fas ${isDark ? 'fa-sun' : 'fa-moon'}"></i>
        </button>

        ${isDoctor() ? `
          <button class="navbar-icon-btn" data-navigate="settings" title="Paramètres">
            <i class="fas fa-cog"></i>
          </button>
        ` : ''}

        <div class="user-dropdown" id="userDropdown">
          <button class="user-dropdown-toggle" id="userDropdownToggle">
            <div class="user-avatar">${initials}</div>
            <div class="user-info-nav">
              <span class="user-name-nav">${user.prenom} ${user.nom}</span>
              ${roleBadge}
            </div>
            <i class="fas fa-chevron-down" style="font-size:0.65rem; opacity:0.5;"></i>
          </button>
          <div class="dropdown-menu" id="userDropdownMenu">
            <div class="dropdown-user-header">
              <div class="user-avatar" style="width:40px;height:40px;font-size:1rem;">${initials}</div>
              <div>
                <strong>${user.prenom} ${user.nom}</strong>
                <p style="font-size:0.75rem;color:var(--text-muted);margin:0;">${user.specialite}</p>
              </div>
            </div>
            <div class="dropdown-divider"></div>
            ${isDoctor() ? `
              <button class="dropdown-item" data-navigate="settings">
                <i class="fas fa-cog"></i>
                Paramètres
              </button>
              <div class="dropdown-divider"></div>
            ` : ''}
            <button class="dropdown-item" id="logoutBtn" style="color: var(--danger);">
              <i class="fas fa-sign-out-alt" style="color: var(--danger);"></i>
              Déconnexion
            </button>
          </div>
        </div>
      </div>
    </nav>
  `;
}

export function initNavbar(navigateFn) {
  const toggler = document.getElementById('navToggler');
  const navMenu = document.getElementById('navMenu');
  if (toggler && navMenu) {
    toggler.addEventListener('click', () => navMenu.classList.toggle('show'));
  }

  // User dropdown
  const toggle = document.getElementById('userDropdownToggle');
  const menu = document.getElementById('userDropdownMenu');
  if (toggle && menu) {
    toggle.addEventListener('click', (e) => { e.stopPropagation(); menu.classList.toggle('show'); });
    document.addEventListener('click', () => menu.classList.remove('show'));
  }

  // More menu
  const moreBtn = document.getElementById('navMoreBtn');
  const moreMenu = document.getElementById('navMoreMenu');
  if (moreBtn && moreMenu) {
    moreBtn.addEventListener('click', (e) => { e.stopPropagation(); moreMenu.classList.toggle('show'); });
    document.addEventListener('click', () => moreMenu.classList.remove('show'));
  }

  // Theme toggle
  document.getElementById('themeToggleBtn')?.addEventListener('click', () => {
    toggleTheme();
    navigateFn(window.location.hash.slice(1) || 'patients');
  });

  // Logout
  document.getElementById('logoutBtn')?.addEventListener('click', () => {
    logout();
    navigateFn('login');
  });

  // Navigation
  document.querySelectorAll('[data-navigate]').forEach(el => {
    el.addEventListener('click', (e) => {
      e.preventDefault();
      const target = el.getAttribute('data-navigate');
      if (navMenu) navMenu.classList.remove('show');
      if (menu) menu.classList.remove('show');
      if (moreMenu) moreMenu.classList.remove('show');
      navigateFn(target);
    });
  });
}
