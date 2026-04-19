# MedShakeEHR — Interface JavaScript SPA

Une application de gestion de dossiers médicaux (EHR) reconstruite en **JavaScript pur** sous forme de Single-Page Application.  
Interface 100% en **français**, fonctionne entièrement dans le navigateur avec `localStorage` — aucun serveur backend requis.

![MedShakeEHR](https://img.shields.io/badge/MedShakeEHR-JS%20SPA-337ab7?style=for-the-badge)
![Vite](https://img.shields.io/badge/Vite-8.x-646CFF?style=for-the-badge&logo=vite)
![License](https://img.shields.io/badge/License-GPL%20v3-blue?style=for-the-badge)

---

## 🚀 Démarrage rapide

### Prérequis

- **Node.js** (v18 ou supérieur) — [Télécharger ici](https://nodejs.org/)
- **npm** (inclus avec Node.js)

### Installation

```bash
# 1. Cloner le dépôt
git clone https://github.com/VOTRE_NOM/MedShakeEHR-js.git
cd MedShakeEHR-js

# 2. Installer les dépendances
npm install

# 3. Lancer le serveur de développement
npm run dev
```

L'application sera accessible à **http://localhost:5173/**

### Connexion

Entrez **n'importe quel identifiant / mot de passe** (ex: `admin` / `admin`) et cliquez **Connexion**.  
C'est un mode démo — toutes les données sont stockées localement dans votre navigateur.

---

## 📋 Fonctionnalités

### Interface médecin complète

| Module | Description |
|--------|-------------|
| 👤 **Patients** | Liste des patients, recherche, ajout, édition, suppression |
| 📅 **Agenda** | Calendrier journalier avec gestion des rendez-vous |
| 📨 **Boîte de réception** | Messagerie sécurisée (mails Apicrypt, messages) |
| 💬 **Transmissions** | Communication inter-équipe (médecin ↔ IDE ↔ secrétariat) |
| 💶 **Comptabilité** | Règlements, facturation, mémo tarifaire CCAM/NGAP |
| 🔧 **Outils** | LAP, roulette obstétricale, IMC, export CSV, fax, rappels RDV |
| 📊 **Statistiques** | Tableaux de bord et visualisations |
| ⚙️ **Paramètres** | Profil utilisateur, thème clair/sombre |

### Dossier patient (interface médecin)

- **Barre d'actions** : Ordonnance, Prescriptions, Courriers/Certificats, Règlements, Import documents, Mail
- **Onglets** : Historique, ATCD/ALD, Biométrie, Ordonnances, Courriers, Documents, Règlements
- Gestion des **allergies**, **antécédents**, **ALD**
- **Correspondants** médicaux (spécialistes)
- Données **biométriques** (poids, taille, IMC, tension)
- Impression et sauvegarde

### Design

- Thème **clair** et **sombre**
- Responsive (desktop + mobile)
- Animations et micro-interactions
- Police Inter (Google Fonts)

---

## 🛠 Stack technique

- **Vite** — Build tool rapide
- **JavaScript vanilla** — Pas de framework
- **CSS vanilla** — Variables CSS, Flexbox, Grid
- **localStorage** — Persistance des données dans le navigateur
- **Font Awesome 6** — Icônes
- **Google Fonts (Inter)** — Typographie

---

## 📁 Structure du projet

```
MedShakeEHR-js/
├── public/
│   └── logo.svg           # Logo de l'application
├── src/
│   ├── components/
│   │   ├── modal.js        # Modales et toasts
│   │   └── navbar.js       # Barre de navigation
│   ├── data/
│   │   └── mock-data.js    # Données de démo (patients, RDV)
│   ├── pages/
│   │   ├── agenda.js       # Page agenda
│   │   ├── compta.js       # Page comptabilité
│   │   ├── inbox.js        # Boîte de réception
│   │   ├── login.js        # Page de connexion
│   │   ├── patient-detail.js # Dossier patient détaillé
│   │   ├── patients.js     # Liste des patients
│   │   ├── settings.js     # Paramètres
│   │   ├── stats.js        # Statistiques
│   │   ├── tools.js        # Outils
│   │   └── transmissions.js # Transmissions
│   ├── utils/
│   │   └── store.js        # Gestion localStorage (CRUD)
│   ├── main.js             # Routeur SPA principal
│   └── style.css           # Design system complet
├── index.html
├── package.json
└── README.md
```

---

## ⚠️ Notes importantes

- **Données démo** : L'application est pré-remplie avec 10 patients fictifs et 12 rendez-vous.
- **Persistance** : Toutes les modifications sont sauvegardées dans `localStorage`. Pour réinitialiser, ouvrez la console du navigateur (F12) et tapez : `localStorage.clear(); location.reload();`
- **Pas de backend** : C'est une démo frontend uniquement. Aucune donnée n'est envoyée à un serveur.
- **Impression** : Les boutons d'impression affichent un toast de confirmation (pas d'impression réelle en mode démo).

---

## 📜 Licence

Ce projet est basé sur [MedShakeEHR](https://www.medshake.net/) par Bertrand Boutillier, licencié sous **GPL v3**.
