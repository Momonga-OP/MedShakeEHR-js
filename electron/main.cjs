const { app, BrowserWindow, dialog } = require('electron');
const path = require('path');
const { spawn, execSync } = require('child_process');
const os = require('os');
const fs = require('fs');
const http = require('http');

function getLocalIP() {
  const interfaces = os.networkInterfaces();
  for (const name of Object.keys(interfaces)) {
    for (const iface of interfaces[name]) {
      if (iface.family === 'IPv4' && !iface.internal) {
        return iface.address;
      }
    }
  }
  return 'localhost';
}

let mainWindow;
let serverProcess;

function getAppRoot() {
  if (app.isPackaged) {
    // In packaged app (asar:false), resources/app/ contains the files
    return path.join(process.resourcesPath, 'app');
  }
  return path.join(__dirname, '..');
}

// Find Node.js executable
function findNodePath() {
  try {
    const result = execSync('where node', { encoding: 'utf8', timeout: 5000 });
    const nodePath = result.trim().split('\n')[0].trim();
    if (fs.existsSync(nodePath)) return nodePath;
  } catch(e) {
    console.error('Could not find node in PATH:', e.message);
  }
  return 'node';
}

// Wait for server to be reachable
function waitForServer(port, maxRetries = 20) {
  return new Promise((resolve) => {
    let retries = 0;
    const check = () => {
      const req = http.get(`http://localhost:${port}/api/patients`, (res) => {
        resolve(true);
      });
      req.on('error', () => {
        retries++;
        if (retries >= maxRetries) {
          resolve(false);
        } else {
          setTimeout(check, 500);
        }
      });
      req.setTimeout(2000, () => { req.destroy(); });
    };
    check();
  });
}

async function createWindow() {
  const port = 3000;
  const isDev = !app.isPackaged;
  const appRoot = getAppRoot();

  // Set DB path for production
  if (!isDev) {
    const userDataPath = app.getPath('userData');
    process.env.DB_PATH = path.join(userDataPath, 'drkhalid.db');
  }

  const serverScript = path.join(appRoot, 'electron', 'start-server.cjs');
  const nodePath = findNodePath();

  console.log('[Main] isDev:', isDev);
  console.log('[Main] appRoot:', appRoot);
  console.log('[Main] serverScript:', serverScript);
  console.log('[Main] serverScript exists:', fs.existsSync(serverScript));
  console.log('[Main] nodePath:', nodePath);
  console.log('[Main] DB_PATH:', process.env.DB_PATH || '(default)');

  // Start server
  try {
    serverProcess = spawn(nodePath, [serverScript], {
      cwd: appRoot,
      stdio: ['ignore', 'ignore', 'ignore'], // Ignore stdio to prevent EPIPE
      env: { ...process.env, PORT: String(port) }
    });

    serverProcess.on('error', (err) => {
      // Catch spawn errors silently
    });
  } catch(e) {
    // Catch spawn errors silently
  }

  // Wait for the server to respond
  const serverReady = await waitForServer(port);

  // Create window
  mainWindow = new BrowserWindow({
    width: 1400,
    height: 900,
    title: 'Dr.Khalid.MED',
    icon: path.join(__dirname, 'icon.png'),
    webPreferences: {
      nodeIntegration: false,
      contextIsolation: true,
      webSecurity: false, // Prevents CORS errors on file:// protocol for Vite
      preload: path.join(__dirname, 'preload.cjs')
    }
  });

  if (isDev) {
    mainWindow.loadURL('http://localhost:5173');
    mainWindow.webContents.openDevTools();
  } else {
    mainWindow.loadFile(path.join(appRoot, 'dist', 'index.html'));
  }

  mainWindow.setMenuBarVisibility(false);

  // Show error dialog if server didn't start
  if (!serverReady) {
    dialog.showErrorBox(
      'Erreur de démarrage',
      'Le serveur backend n\'a pas pu démarrer.\n\nVérifiez que Node.js est installé sur votre système.\n\nL\'application peut fonctionner partiellement sans le serveur.'
    );
  }
}

app.whenReady().then(createWindow);

app.on('window-all-closed', () => {
  if (serverProcess) serverProcess.kill();
  if (process.platform !== 'darwin') app.quit();
});

app.on('activate', () => {
  if (BrowserWindow.getAllWindows().length === 0) createWindow();
});

app.on('before-quit', () => {
  if (serverProcess) serverProcess.kill();
});
