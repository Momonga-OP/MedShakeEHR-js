const { contextBridge } = require('electron');

// Expose standard APIs here if needed.
// Right now, the app communicates with the backend via HTTP fetch() on localhost:3000,
// so we don't strictly need to expose IPC methods, but we leave this here for future native integrations.
contextBridge.exposeInMainWorld('electronAPI', {
  // Example:
  // getPlatform: () => process.platform
});
