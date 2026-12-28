/* Copia la app web (la carpeta de arriba) a escritorio/www para empaquetarla
 * con Electron. A diferencia del build de Android, NO se inyecta capacitor.js:
 * en Windows la app corre como páginas locales dentro de Electron. */
const fs = require("fs"), path = require("path");
const RAIZ = path.join(__dirname, ".."), WWW = path.join(__dirname, "www");
const INCLUIR = ["assets", "css", "js", "manifest.json", "LICENSE", "sw.js"];

fs.rmSync(WWW, { recursive: true, force: true });
fs.mkdirSync(WWW, { recursive: true });

for (const x of INCLUIR) {
  const o = path.join(RAIZ, x);
  if (fs.existsSync(o)) fs.cpSync(o, path.join(WWW, x), { recursive: true });
}

let n = 0;
for (const f of fs.readdirSync(RAIZ).filter((x) => x.endsWith(".html"))) {
  fs.copyFileSync(path.join(RAIZ, f), path.join(WWW, f));
  n++;
}
console.log("www listo para Electron:", n, "páginas");
