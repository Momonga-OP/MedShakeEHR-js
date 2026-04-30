// Standalone script to start the Express API server
// This is run as a child process from Electron's main.cjs
// so that better-sqlite3 uses the system Node.js (not Electron's)
const { initDB } = require('./database.cjs');
const { startServer } = require('./server.cjs');

const port = parseInt(process.env.PORT) || 3000;

initDB();
startServer(port);
