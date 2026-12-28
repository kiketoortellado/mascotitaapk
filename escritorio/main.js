/* Mascotita para Windows — contenedor Electron.
 * Carga la app web local (escritorio/www) en una ventana de escritorio. */
const { app, BrowserWindow, shell, Menu, session } = require("electron");
const path = require("path");

let win = null;

function crearVentana() {
  win = new BrowserWindow({
    width: 1280,
    height: 820,
    minWidth: 980,
    minHeight: 640,
    icon: path.join(__dirname, "build", "icon.ico"),
    backgroundColor: "#ffffff",
    show: false,
    webPreferences: {
      contextIsolation: true,
      nodeIntegration: false,
      spellcheck: true
    }
  });

  // Permitir cámara y micrófono (foto de mascota con "Sacar foto").
  session.defaultSession.setPermissionRequestHandler(function (wc, permiso, permitir) {
    permitir(permiso === "media" || permiso === "clipboard-read" || permiso === "notifications");
  });

  win.loadFile(path.join(__dirname, "www", "index.html"));
  win.once("ready-to-show", function () { win.maximize(); win.show(); });

  // Los enlaces externos abren en el navegador del sistema, no dentro de la app.
  win.webContents.setWindowOpenHandler(function (d) {
    if (/^https?:/.test(d.url)) { shell.openExternal(d.url); return { action: "deny" }; }
    return { action: "allow" };
  });
  win.webContents.on("will-navigate", function (e, url) {
    if (/^https?:/.test(url) && !url.startsWith("file:")) { e.preventDefault(); shell.openExternal(url); }
  });

  win.on("closed", function () { win = null; });
}

// Menú mínimo en español (recargar, pantalla completa, salir).
function menu() {
  Menu.setApplicationMenu(Menu.buildFromTemplate([
    { label: "Archivo", submenu: [{ role: "quit", label: "Salir" }] },
    { label: "Ver", submenu: [
      { role: "reload", label: "Recargar" },
      { role: "togglefullscreen", label: "Pantalla completa" },
      { type: "separator" },
      { role: "resetZoom", label: "Zoom normal" },
      { role: "zoomIn", label: "Acercar" },
      { role: "zoomOut", label: "Alejar" }
    ] }
  ]));
}

app.whenReady().then(function () {
  menu();
  crearVentana();
  app.on("activate", function () { if (BrowserWindow.getAllWindows().length === 0) crearVentana(); });
});

app.on("window-all-closed", function () { if (process.platform !== "darwin") app.quit(); });

// Una sola instancia: si abren de nuevo, enfoca la ventana existente.
if (!app.requestSingleInstanceLock()) app.quit();
else app.on("second-instance", function () { if (win) { if (win.isMinimized()) win.restore(); win.focus(); } });
