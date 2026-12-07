// tools/ilustratii/genereaza.mjs
// Desenează câte o ilustrație SVG pentru fiecare instrument importat din proiectul de Baze de date
// (id-urile 10–109 din database/schema.sql) și le scrie în frontend/public/images/instrument-<id>.svg.
// Rulare, din rădăcina proiectului: node tools/ilustratii/genereaza.mjs
//
// Ilustrațiile sunt stilizate (nu fotografii): același decor ca pozele existente
// (studio întunecat, lumină caldă, podea de lemn), desenul tipului de instrument
// și un finisaj ales după id, ca produsele de același tip să nu arate identic.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const RADACINA = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const SCHEMA = path.join(RADACINA, "database/schema.sql");
const DEST = path.join(RADACINA, "frontend/public/images");
const PRIMUL_ID = 10; // primele 9 instrumente au fotografii proprii

// ---------------------------------------------------------------- produsele din schema.sql

function citesteProduse() {
  const sql = fs.readFileSync(SCHEMA, "utf8");
  const start = sql.indexOf("INSERT INTO instrumente (user_id, brand_id, nume, categorie, pret, epuizat, created_at) VALUES");
  if (start === -1) throw new Error("Nu găsesc blocul cu produsele importate în schema.sql");
  const bloc = sql.slice(start, sql.indexOf(";\n", start));
  const re = /\(\d+, \d+, '((?:[^']|'')*)', '(\w+)'/g;
  const produse = [];
  for (const m of bloc.matchAll(re)) {
    produse.push({ id: PRIMUL_ID + produse.length, nume: m[1].replaceAll("''", "'"), categorie: m[2] });
  }
  return produse;
}

// ---------------------------------------------------------------- culori și finisaje

const FINISAJE = {
  natural: ["#f0c27a", "#c98a3e", "#7a4818"],
  sunburst: ["#f6c35a", "#b4561d", "#2e1006"],
  mahon: ["#a85633", "#6e2c15", "#33130a"],
  negru: ["#5a5a5a", "#242424", "#0b0b0b"],
  rosu: ["#e05a46", "#9e221c", "#460b08"],
  alb: ["#fffaf0", "#e8dfcf", "#b0a48f"],
  albastru: ["#6b94d0", "#2d5292", "#132644"],
  verde: ["#7fa877", "#41704a", "#1c3a23"],
  crem: ["#fbf0d4", "#e3cf9f", "#a98f5d"],
  vioara: ["#f0aa52", "#a9521b", "#3e1506"],
  palisandru: ["#7a3f28", "#4a2416", "#22100a"],
  argintiu: ["#f2f2f2", "#b9bcc0", "#6c7075"],
  auriu: ["#f7dc8c", "#cf9b34", "#7b5413"]
};

function hash(n) {
  let x = (n * 2654435761) >>> 0;
  x ^= x >>> 13;
  return (x * 1597334677) >>> 0;
}
function alege(id, lista, sare = 0) {
  return lista[hash(id + sare * 97) % lista.length];
}

// Gradient radial pentru corpul instrumentului (lumina vine din stânga-sus)
function gradient(idGrad, finisaj) {
  const [a, b, c] = FINISAJE[finisaj];
  return `<radialGradient id="${idGrad}" cx="0.38" cy="0.32" r="0.8"><stop offset="0" stop-color="${a}"/><stop offset="0.55" stop-color="${b}"/><stop offset="1" stop-color="${c}"/></radialGradient>`;
}
function gradientLiniar(idGrad, finisaj, vertical = true) {
  const [a, b, c] = FINISAJE[finisaj];
  const xy = vertical ? 'x1="0" y1="0" x2="0" y2="1"' : 'x1="0" y1="0" x2="1" y2="0"';
  return `<linearGradient id="${idGrad}" ${xy}><stop offset="0" stop-color="${a}"/><stop offset="0.5" stop-color="${b}"/><stop offset="1" stop-color="${c}"/></linearGradient>`;
}

// ---------------------------------------------------------------- decorul (comun)

const L = 800; // pânza este pătrată: cardurile și pagina de detaliu decupează pătrat
const PODEA = 650; // linia podelei

function scena(corp, { defs = "", umbra = 180, masa = false } = {}) {
  const podea = masa ? 470 : PODEA;
  const scanduri = [];
  for (let y = podea + 22, i = 0; y < L; y += 26 + i * 6, i++) {
    scanduri.push(`<line x1="0" y1="${y}" x2="${L}" y2="${y}" stroke="#0d0704" stroke-opacity="0.45" stroke-width="2"/>`);
    for (let x = (i % 2) * 140 + 60; x < L; x += 280) {
      scanduri.push(`<line x1="${x}" y1="${y - 24 - i * 3}" x2="${x}" y2="${y}" stroke="#0d0704" stroke-opacity="0.3" stroke-width="2"/>`);
    }
  }
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${L} ${L}" width="${L}" height="${L}">
<defs>
<linearGradient id="fundal" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2b1a11"/><stop offset="1" stop-color="#140b06"/></linearGradient>
<radialGradient id="halo" cx="0.5" cy="0.42" r="0.55"><stop offset="0" stop-color="#ffb860" stop-opacity="0.32"/><stop offset="1" stop-color="#ffb860" stop-opacity="0"/></radialGradient>
<linearGradient id="podea" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#5a3520"/><stop offset="1" stop-color="#20120a"/></linearGradient>
<radialGradient id="vigneta" cx="0.5" cy="0.45" r="0.75"><stop offset="0.6" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity="0.55"/></radialGradient>
<filter id="estompat" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="7"/></filter>
<filter id="umbraMoale" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="9"/></filter>
${defs}
</defs>
<rect width="${L}" height="${L}" fill="url(#fundal)"/>
<g filter="url(#estompat)" opacity="0.55">
  <rect x="20" y="${podea - 230}" width="150" height="230" rx="10" fill="#1a0f09"/>
  <rect x="34" y="${podea - 214}" width="122" height="46" fill="#3a2516"/>
  <circle cx="58" cy="${podea - 191}" r="7" fill="#c9a15a"/><circle cx="84" cy="${podea - 191}" r="7" fill="#c9a15a"/><circle cx="110" cy="${podea - 191}" r="7" fill="#c9a15a"/>
  <rect x="620" y="${podea - 330}" width="170" height="16" fill="#3a2516"/>
  <rect x="620" y="${podea - 200}" width="170" height="16" fill="#3a2516"/>
  <rect x="640" y="${podea - 300}" width="26" height="100" fill="#4a2c18"/><rect x="672" y="${podea - 290}" width="20" height="90" fill="#2e4a52"/><rect x="700" y="${podea - 296}" width="28" height="96" fill="#5a2a1c"/>
</g>
<rect width="${L}" height="${L}" fill="url(#halo)"/>
<rect x="0" y="${podea}" width="${L}" height="${L - podea}" fill="url(#podea)"/>
${scanduri.join("\n")}
<ellipse cx="400" cy="${podea + 8}" rx="${umbra}" ry="${Math.round(umbra / 9)}" fill="#000" opacity="0.55" filter="url(#umbraMoale)"/>
${corp}
<rect width="${L}" height="${L}" fill="url(#vigneta)"/>
</svg>
`;
}

// Așază un desen (coordonate cu baza în 0,0) pe podea, centrat, la scara dată
function pe(desen, scara = 1, dx = 0, podea = PODEA) {
  return `<g transform="translate(${400 + dx} ${podea}) scale(${scara})">${desen}</g>`;
}

// ---------------------------------------------------------------- chitare

function chitaraAcustica(id, tip) {
  const clasica = tip === "clasica";
  const ukulele = tip === "ukulele";
  const finisaj = ukulele ? alege(id, ["natural", "mahon", "sunburst"]) : clasica ? alege(id, ["natural", "mahon"]) : alege(id, ["natural", "sunburst", "mahon", "negru", "natural"]);
  const corzi = ukulele ? 4 : 6;
  const corp = `<ellipse cx="0" cy="-150" rx="120" ry="112"/><ellipse cx="0" cy="-290" rx="92" ry="82"/>`;
  const sir = [];
  for (let i = 0; i < corzi; i++) {
    const t = corzi === 1 ? 0 : i / (corzi - 1);
    const sus = -11 + 22 * t;
    const jos = -16 + 32 * t;
    const nailon = clasica && i >= 3;
    sir.push(`<line x1="${sus}" y1="-560" x2="${jos}" y2="-118" stroke="${nailon ? "#f6efe0" : "#e6ddc8"}" stroke-width="${nailon ? 1.6 : 1.2}" opacity="0.85"/>`);
  }
  const taste = [];
  for (let k = 0, y = -556; k < 14; k++) {
    taste.push(`<line x1="-17" y1="${y.toFixed(1)}" x2="17" y2="${y.toFixed(1)}" stroke="#bfb6a2" stroke-width="1.5"/>`);
    y += 26 - k * 0.9;
  }
  const cap = clasica
    ? `<path d="M-24 -560 L-28 -645 Q0 -660 28 -645 L24 -560 Z" fill="#3a1d10"/><rect x="-14" y="-632" width="9" height="54" rx="4" fill="#120904"/><rect x="5" y="-632" width="9" height="54" rx="4" fill="#120904"/>${[-620, -600, -580].map((y) => `<circle cx="-34" cy="${y}" r="6" fill="#d8d0bc"/><circle cx="34" cy="${y}" r="6" fill="#d8d0bc"/>`).join("")}`
    : `<path d="M-22 -560 L-30 -640 Q0 -652 30 -640 L22 -560 Z" fill="#2a1710"/>${(ukulele ? [-610, -585] : [-622, -598, -574]).map((y) => `<circle cx="-36" cy="${y}" r="7" fill="#d8d0bc"/><rect x="-34" y="${y - 2}" width="8" height="4" fill="#a59d89"/><circle cx="36" cy="${y}" r="7" fill="#d8d0bc"/><rect x="26" y="${y - 2}" width="8" height="4" fill="#a59d89"/>`).join("")}`;
  const preamp = tip === "electroacustica" ? `<rect x="-104" y="-318" width="24" height="52" rx="5" fill="#1d1d1d"/><circle cx="-92" cy="-305" r="4" fill="#888"/><circle cx="-92" cy="-292" r="4" fill="#888"/><circle cx="-92" cy="-279" r="4" fill="#888"/>` : "";
  const placa = clasica || ukulele ? "" : `<ellipse cx="34" cy="-232" rx="22" ry="36" transform="rotate(-18 34 -232)" fill="#2a120a" opacity="0.92"/>`;
  const desen = `
<g transform="translate(0 -180) scale(1.035) translate(0 180)" fill="#120904">${corp}</g>
<g fill="url(#corp)">${corp}</g>
<circle cx="0" cy="-265" r="44" fill="none" stroke="#ead6a4" stroke-width="5"/>
<circle cx="0" cy="-265" r="38" fill="none" stroke="#3a1d10" stroke-width="3"/>
<circle cx="0" cy="-265" r="34" fill="#100804"/>
${placa}${preamp}
<rect x="-44" y="-128" width="88" height="16" rx="5" fill="#2a1710"/>
<rect x="-30" y="-125" width="60" height="3" fill="#efe6d0"/>
<rect x="-20" y="-560" width="40" height="260" fill="#7a4a22"/>
<rect x="-17" y="-560" width="34" height="262" fill="#2c1a12"/>
${taste.join("")}
<rect x="-18" y="-562" width="36" height="5" fill="#efe6d0"/>
${cap}
${sir.join("")}
<path d="M-80 -6 L-40 -64 M80 -6 L40 -64 M-46 -40 L46 -40" stroke="#141414" stroke-width="9" stroke-linecap="round" fill="none"/>`;
  return scena(pe(desen, ukulele ? 0.5 : 0.92), { defs: gradient("corp", finisaj), umbra: ukulele ? 90 : 150 });
}

function chitaraElectrica(id, nume, bas = false) {
  const singleCut = /Telecaster|Les Paul/.test(nume);
  const finisaj = alege(id, singleCut ? ["sunburst", "negru", "crem", "rosu"] : ["rosu", "negru", "albastru", "sunburst", "alb", "verde"]);
  const placa = alege(id, ["#f4efe2", "#151515", "#3a1a12"], 1);
  // Contururi: Stratocaster (două cornuri, cel din stânga mai înalt) și Les Paul / Telecaster (un singur cutaway)
  const contur = singleCut
    ? "M0 -50 C78 -50 122 -88 120 -148 C118 -190 92 -205 92 -222 C92 -245 100 -268 88 -292 C80 -308 62 -306 52 -290 C44 -278 34 -270 18 -268 L-18 -276 C-40 -300 -96 -300 -108 -262 C-118 -235 -100 -222 -100 -210 C-100 -195 -122 -180 -120 -148 C-118 -88 -78 -50 0 -50 Z"
    : "M0 -50 C70 -50 120 -80 118 -140 C116 -180 92 -200 88 -215 C85 -230 100 -250 104 -275 C108 -300 92 -318 78 -312 C62 -305 52 -280 30 -270 L-30 -270 C-50 -285 -62 -330 -84 -332 C-104 -334 -112 -305 -106 -275 C-100 -250 -88 -232 -90 -215 C-94 -195 -118 -180 -118 -140 C-120 -80 -70 -50 0 -50 Z";
  const corp = `<path d="${contur}"/>`;
  const lungime = bas ? 640 : 560;
  const corzi = bas ? 4 : 6;
  const sir = [];
  for (let i = 0; i < corzi; i++) {
    const t = i / (corzi - 1);
    sir.push(`<line x1="${-10 + 20 * t}" y1="-${lungime}" x2="${-14 + 28 * t}" y2="-120" stroke="#dcdcdc" stroke-width="${bas ? 2 : 1.2}" opacity="0.85"/>`);
  }
  const taste = [];
  for (let k = 0, y = -lungime + 4; k < (bas ? 20 : 21); k++) {
    taste.push(`<line x1="-15" y1="${y.toFixed(1)}" x2="15" y2="${y.toFixed(1)}" stroke="#c9c9c9" stroke-width="1.4"/>`);
    y += (bas ? 22 : 17.5) - k * 0.35;
  }
  const doze = singleCut
    ? `<rect x="-32" y="-245" width="64" height="26" rx="4" fill="${alege(id, ["#f1e6c8", "#141414"], 2)}"/><rect x="-32" y="-190" width="64" height="26" rx="4" fill="${alege(id, ["#f1e6c8", "#141414"], 2)}"/>`
    : bas
      ? `<rect x="-30" y="-215" width="44" height="18" rx="6" fill="#141414"/><rect x="-14" y="-185" width="44" height="18" rx="6" fill="#141414"/>`
      : [-240, -205, -168].map((y) => `<rect x="-26" y="${y}" width="52" height="15" rx="7" fill="#151515"/>`).join("");
  const butoane = [[58, -118], [82, -140], [74, -96]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="9" fill="${singleCut ? "#d9b45a" : "#e9e4d8"}" stroke="#222" stroke-width="1.5"/>`).join("");
  const scut = singleCut ? "" : `<path d="M-46 -262 C-92 -268 -98 -226 -84 -200 C-70 -172 -62 -124 -22 -112 L36 -122 C58 -150 40 -196 58 -226 C68 -246 42 -260 22 -264 Z" fill="${placa}" opacity="0.95"/>`;
  const cap = singleCut && !/Telecaster/.test(nume)
    ? `<path d="M-18 -${lungime} L-30 -${lungime + 80} Q0 -${lungime + 96} 30 -${lungime + 80} L18 -${lungime} Z" fill="#141414"/>${[18, 42, 66].map((d) => `<circle cx="-36" cy="-${lungime + d}" r="6" fill="#d9b45a"/><circle cx="36" cy="-${lungime + d}" r="6" fill="#d9b45a"/>`).join("")}`
    : `<path d="M-16 -${lungime} L-22 -${lungime + 92} Q-22 -${lungime + 106} -6 -${lungime + 106} L22 -${lungime + 98} L28 -${lungime + 66} L16 -${lungime} Z" fill="#e8c890"/>${Array.from({ length: corzi }, (_, i) => `<circle cx="-29" cy="-${lungime + 14 + i * (bas ? 22 : 14)}" r="${bas ? 8 : 5.5}" fill="#d8d8d8"/>`).join("")}`;
  const desen = `
<g transform="translate(0 -190) scale(1.03) translate(0 190)" fill="#0c0705">${corp}</g>
<g fill="url(#corp)">${corp}</g>
${scut}${doze}
<rect x="-38" y="-132" width="76" height="18" rx="4" fill="#bfc2c6"/>
${butoane}
<rect x="-16" y="-${lungime}" width="32" height="${lungime - 240}" fill="#2c1a12"/>
${taste.join("")}
${[3, 5, 7, 9, 12].map((n) => `<circle cx="0" cy="${(-lungime + 4 + n * (bas ? 20 : 16.3)).toFixed(1)}" r="3" fill="#e8e2d2"/>`).join("")}
${cap}
${sir.join("")}
<path d="M-80 -6 L-40 -60 M80 -6 L40 -60 M-46 -38 L46 -38" stroke="#141414" stroke-width="9" stroke-linecap="round" fill="none"/>`;
  return scena(pe(desen, bas ? 0.83 : 0.9), { defs: gradient("corp", finisaj), umbra: 150 });
}

// ---------------------------------------------------------------- familia viorii

function vioara(id, tip) {
  const finisaj = alege(id, ["vioara", "vioara", "mahon", "sunburst"]);
  const silentioasa = tip === "silentioasa" || tip === "electrica";
  // Conturul viorii: bombeul de jos, colțurile, talia în formă de C și bombeul de sus
  const jumatate = "C60 -72 88 -100 86 -140 C85 -170 72 -182 60 -188 C50 -192 44 -204 46 -216 C48 -228 58 -232 66 -238 C76 -248 78 -282 66 -302 C54 -322 28 -328 0 -328";
  const oglinda = jumatate.replace(/(-?\d+(?:\.\d+)?) (-?\d+(?:\.\d+)?)/g, (m, x, y) => `${-Number(x)} ${y}`);
  const corp = `<path d="M0 -72 ${jumatate} L0 -72 Z M0 -72 ${oglinda} L0 -72 Z"/>`;
  const corpDesen = silentioasa
    ? `<mask id="contur"><rect x="-200" y="-400" width="400" height="400" fill="#fff"/><g transform="translate(0 -205) scale(0.86) translate(0 205)" fill="#000">${corp}</g><rect x="-22" y="-330" width="44" height="260" fill="#fff"/></mask>
<g mask="url(#contur)"><g transform="translate(0 -205) scale(1.03) translate(0 205)" fill="#0c0705">${corp}</g><g fill="url(#corp)">${corp}</g></g>`
    : `<g transform="translate(0 -205) scale(1.035) translate(0 205)" fill="#120904">${corp}</g><g fill="url(#corp)">${corp}</g>
<path d="M-32 -236 c10 12 -12 34 0 56 c6 10 -4 16 0 20" stroke="#1a0a04" stroke-width="4" fill="none" stroke-linecap="round"/>
<path d="M32 -236 c-10 12 12 34 0 56 c-6 10 4 16 0 20" stroke="#1a0a04" stroke-width="4" fill="none" stroke-linecap="round"/>`;
  const violoncel = tip === "violoncel";
  const desen = `
${corpDesen}
<rect x="-10" y="-470" width="20" height="150" fill="#7a3f1c"/>
<path d="M-11 -468 L-13 -200 L13 -200 L11 -468 Z" fill="#121212"/>
<path d="M-24 -168 L24 -168 L18 -150 L-18 -150 Z" fill="#e6c998"/>
<path d="M-14 -135 Q-16 -95 0 -80 Q16 -95 14 -135 Z" fill="#121212"/>
${silentioasa ? "" : `<ellipse cx="-30" cy="-92" rx="22" ry="12" fill="#151515"/>`}
<rect x="-12" y="-520" width="24" height="54" rx="5" fill="#5a2a12"/>
${[-508, -492, -476].map((y, i) => `<ellipse cx="${i % 2 ? 22 : -22}" cy="${y}" rx="12" ry="5" fill="#141414"/>`).join("")}
<circle cx="0" cy="-534" r="17" fill="#6e3414"/><circle cx="0" cy="-534" r="8" fill="none" stroke="#2a1206" stroke-width="3"/>
${[-5, -2, 2, 5].map((x, i) => `<line x1="${x * 0.8}" y1="-466" x2="${x * 1.6}" y2="-130" stroke="#e0d8c6" stroke-width="${1 + i * 0.25}" opacity="0.85"/>`).join("")}
${violoncel ? `<line x1="0" y1="-74" x2="0" y2="0" stroke="#bfbfbf" stroke-width="6"/>` : `<path d="M0 -74 L0 -10 M-50 0 L0 -40 L50 0" stroke="#1b1b1b" stroke-width="7" fill="none" stroke-linecap="round"/>`}
<line x1="150" y1="-8" x2="215" y2="-560" stroke="#3a1a0a" stroke-width="6" stroke-linecap="round"/>
<line x1="160" y1="-30" x2="222" y2="-552" stroke="#f1e9d8" stroke-width="3"/>
<rect x="140" y="-40" width="22" height="34" rx="3" transform="rotate(7 151 -23)" fill="#111"/>`;
  const scara = violoncel ? 1.08 : tip === "viola" ? 0.98 : 0.92;
  return scena(pe(desen, scara, -30), { defs: gradient("corp", finisaj), umbra: 120 });
}

// ---------------------------------------------------------------- clape

function claviatura(x0, x1, y0, y1, albe) {
  const latime = (x1 - x0) / albe;
  const t = [];
  for (let i = 0; i < albe; i++) t.push(`<rect x="${(x0 + i * latime).toFixed(1)}" y="${y0}" width="${latime.toFixed(1)}" height="${y1 - y0}" fill="#f6f2e8" stroke="#a9a090" stroke-width="0.8"/>`);
  for (let i = 0; i < albe - 1; i++) {
    const n = i % 7;
    if (n === 2 || n === 6) continue;
    t.push(`<rect x="${(x0 + (i + 1) * latime - latime * 0.32).toFixed(1)}" y="${y0}" width="${(latime * 0.64).toFixed(1)}" height="${((y1 - y0) * 0.62).toFixed(1)}" fill="#151515"/>`);
  }
  return t.join("");
}

function stativX() {
  return `<path d="M-190 0 L150 -215 M190 0 L-150 -215" stroke="#151515" stroke-width="12" stroke-linecap="round"/><circle cx="0" cy="-108" r="10" fill="#333"/><path d="M-200 -215 L200 -215" stroke="#151515" stroke-width="10" stroke-linecap="round"/>`;
}

function clapePortabile(id, nume, tip) {
  const culoare = tip === "orga" ? alege(id, ["negru", "argintiu", "negru"]) : tip === "sintetizator" ? alege(id, ["negru", "rosu", "argintiu", "albastru"]) : alege(id, ["negru", "alb", "negru", "rosu"]);
  const lat = tip === "sintetizator" ? 220 : tip === "orga" ? 250 : 290;
  const albe = tip === "sintetizator" ? 22 : tip === "orga" ? 29 : 45;
  const panou = tip === "sintetizator"
    ? Array.from({ length: 2 }, (_, r) => Array.from({ length: 12 }, (_, c) => `<circle cx="${-lat + 40 + c * ((2 * lat - 80) / 11)}" cy="${-300 + r * 22}" r="7" fill="#e9e4d8" stroke="#111" stroke-width="1.5"/>`).join("")).join("") + `<rect x="-40" y="-322" width="80" height="18" rx="3" fill="#8fe0c4" opacity="0.8"/>`
    : `<rect x="-45" y="-305" width="90" height="22" rx="3" fill="#7fd6c0" opacity="0.75"/>${Array.from({ length: 8 }, (_, c) => `<rect x="${60 + c * 22}" y="-300" width="14" height="10" rx="2" fill="#666"/>`).join("")}${tip === "orga" ? `<ellipse cx="-${lat - 60}" cy="-296" rx="42" ry="14" fill="#0d0d0d"/><ellipse cx="${lat - 60}" cy="-296" rx="42" ry="14" fill="#0d0d0d"/>` : ""}`;
  const obraji = tip === "sintetizator" && /JUPITER|JUNO/.test(nume) === false ? `<rect x="-${lat + 16}" y="-330" width="18" height="102" rx="4" fill="#7a4a22"/><rect x="${lat - 2}" y="-330" width="18" height="102" rx="4" fill="#7a4a22"/>` : "";
  const desen = `
${stativX()}
<rect x="-${lat}" y="-330" width="${2 * lat}" height="102" rx="10" fill="url(#corp)"/>
${obraji}
${panou}
${claviatura(-lat + 14, lat - 14, -278, -232, albe)}
<rect x="-${lat}" y="-232" width="${2 * lat}" height="10" rx="3" fill="#0b0b0b"/>`;
  return scena(pe(desen, lat > 260 ? 1.2 : 1.35), { defs: gradientLiniar("corp", culoare), umbra: 230 });
}

function pianDePerete(id) {
  const culoare = alege(id, ["palisandru", "negru", "alb", "palisandru", "mahon"]);
  const desen = `
<rect x="-290" y="-560" width="580" height="230" rx="6" fill="url(#corp)"/>
<rect x="-200" y="-640" width="400" height="86" rx="4" fill="url(#corp)" opacity="0.92"/>
<rect x="-190" y="-630" width="380" height="8" fill="#000" opacity="0.25"/>
<rect x="-280" y="-410" width="560" height="22" fill="#0e0e0e"/>
${claviatura(-262, 262, -388, -330, 52)}
<rect x="-290" y="-330" width="580" height="34" rx="4" fill="url(#corp)"/>
<rect x="-292" y="-560" width="34" height="560" rx="4" fill="url(#corp)"/>
<rect x="258" y="-560" width="34" height="560" rx="4" fill="url(#corp)"/>
<rect x="-258" y="-296" width="516" height="210" fill="#000" opacity="0.28"/>
<rect x="-60" y="-34" width="120" height="30" rx="4" fill="#111"/>
${[-30, 0, 30].map((x) => `<rect x="${x - 8}" y="-30" width="16" height="22" rx="4" fill="#d9b45a"/>`).join("")}`;
  return scena(pe(desen, 0.95), { defs: gradientLiniar("corp", culoare), umbra: 280 });
}

// ---------------------------------------------------------------- tobe

function cilindru(cx, cy, rx, ry, h, umplere, fata = "#efe6d2") {
  return `<rect x="${cx - rx}" y="${cy}" width="${2 * rx}" height="${h}" fill="${umplere}"/><ellipse cx="${cx}" cy="${cy + h}" rx="${rx}" ry="${ry}" fill="${umplere}"/><ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="${fata}" stroke="#bfbfbf" stroke-width="3"/>`;
}
function cinel(cx, cy, rx, inclinare = 0) {
  return `<line x1="${cx}" y1="${cy}" x2="${cx}" y2="0" stroke="#8f9296" stroke-width="5"/><path d="M${cx - 30} 0 L${cx} -40 L${cx + 30} 0" stroke="#8f9296" stroke-width="4" fill="none"/><ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${rx * 0.16}" transform="rotate(${inclinare} ${cx} ${cy})" fill="url(#cinel)"/><ellipse cx="${cx}" cy="${cy}" rx="8" ry="4" fill="#b88a2a"/>`;
}

function setTobe(id) {
  const culoare = alege(id, ["rosu", "albastru", "natural", "negru", "verde", "alb", "mahon"]);
  const desen = `
${cinel(-235, -330, 62, -6)}
${cinel(-120, -440, 78, -10)}
${cinel(210, -400, 88, 8)}
<line x1="-170" y1="-210" x2="-170" y2="0" stroke="#8f9296" stroke-width="4"/>
${cilindru(-170, -232, 58, 16, 42, "url(#corp)")}
${cilindru(-62, -300, 50, 15, 56, "url(#corp)")}
${cilindru(62, -300, 54, 16, 60, "url(#corp)")}
<line x1="170" y1="-120" x2="150" y2="0" stroke="#8f9296" stroke-width="4"/><line x1="230" y1="-120" x2="250" y2="0" stroke="#8f9296" stroke-width="4"/>
${cilindru(200, -210, 62, 18, 100, "url(#corp)")}
<circle cx="0" cy="-118" r="112" fill="url(#corp)"/>
<circle cx="0" cy="-118" r="96" fill="#efe6d2"/>
<circle cx="0" cy="-118" r="104" fill="none" stroke="#1a1a1a" stroke-width="7"/>
<circle cx="0" cy="-118" r="34" fill="none" stroke="#d8cdb6" stroke-width="3"/>
${Array.from({ length: 10 }, (_, i) => { const a = (i / 10) * Math.PI * 2; return `<rect x="${(Math.cos(a) * 108 - 4).toFixed(1)}" y="${(-118 + Math.sin(a) * 108 - 4).toFixed(1)}" width="8" height="8" fill="#c9c9c9"/>`; }).join("")}`;
  return scena(pe(desen, 0.98), { defs: gradient("corp", culoare) + gradient("cinel", "auriu"), umbra: 300 });
}

function setTobeElectronice(id) {
  const plasa = alege(id, ["#5a5a5a", "#3d3d3d", "#6b6f74"]);
  const pad = (cx, cy, rx) => `<line x1="${cx}" y1="${cy}" x2="${cx}" y2="${cy + 40}" stroke="#777" stroke-width="5"/>${cilindru(cx, cy, rx, rx * 0.28, 22, "#151515", plasa)}`;
  const padCinel = (cx, cy, rx, inc) => `<line x1="${cx}" y1="${cy}" x2="${cx}" y2="-260" stroke="#8a8d91" stroke-width="5"/><ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${rx * 0.17}" transform="rotate(${inc} ${cx} ${cy})" fill="#141414" stroke="#333" stroke-width="2"/>`;
  const desen = `
<path d="M-230 -260 L230 -260 M-210 -260 L-210 0 M210 -260 L210 0 M-210 -150 L210 -150" stroke="#9a9ea3" stroke-width="12" stroke-linecap="round"/>
${padCinel(-230, -380, 70, -8)}${padCinel(205, -400, 82, 8)}
${pad(-140, -205, 62)}${pad(-55, -320, 48)}${pad(55, -320, 48)}${pad(150, -215, 58)}
<rect x="-310" y="-345" width="80" height="52" rx="6" fill="#151515"/><rect x="-300" y="-336" width="60" height="18" rx="2" fill="#7fd6c0" opacity="0.8"/>
<rect x="-45" y="-140" width="90" height="140" rx="10" fill="#151515"/><circle cx="0" cy="-78" r="34" fill="${plasa}"/>`;
  return scena(pe(desen, 1.0), { umbra: 300 });
}

function tobaMica(id) {
  const culoare = alege(id, ["argintiu", "argintiu", "negru"]);
  const desen = `
<path d="M-120 0 L0 -170 M120 0 L0 -170 M0 0 L0 -170" stroke="#8f9296" stroke-width="9" stroke-linecap="round"/>
<path d="M-130 -250 L-110 -200 M130 -250 L110 -200 M0 -170 L-110 -200 M0 -170 L110 -200" stroke="#8f9296" stroke-width="7" stroke-linecap="round"/>
${cilindru(0, -330, 170, 44, 110, "url(#corp)")}
${Array.from({ length: 7 }, (_, i) => `<rect x="${-150 + i * 50}" y="-300" width="12" height="44" rx="4" fill="#d6d6d6" stroke="#777"/>`).join("")}`;
  return scena(pe(desen, 1.15), { defs: gradientLiniar("corp", culoare, false), umbra: 200 });
}

function seturiCinele() {
  const desen = `${cinel(-190, -420, 120, -10)}${cinel(200, -380, 140, 8)}${cinel(0, -250, 95, 0)}<ellipse cx="0" cy="-232" rx="95" ry="15" fill="url(#cinel)"/>`;
  return scena(pe(desen, 1.05), { defs: gradient("cinel", "auriu"), umbra: 280 });
}

function cajon(id) {
  const culoare = alege(id, ["natural", "mahon", "negru", "natural"]);
  const desen = `
<path d="M150 -400 L200 -440 L200 -40 L150 0 Z" fill="#000" opacity="0.35"/>
<path d="M150 -400 L200 -440 L200 -40 L150 0 Z" fill="url(#corp)" opacity="0.65"/>
<path d="M-150 -400 L-100 -440 L200 -440 L150 -400 Z" fill="url(#corp)" opacity="0.85"/>
<rect x="-150" y="-400" width="300" height="400" fill="url(#corp)"/>
<rect x="-138" y="-388" width="276" height="376" fill="none" stroke="#000" stroke-opacity="0.35" stroke-width="3"/>
<circle cx="-126" cy="-376" r="5" fill="#c9c9c9"/><circle cx="126" cy="-376" r="5" fill="#c9c9c9"/>`;
  return scena(pe(desen, 1.15, -20), { defs: gradientLiniar("corp", culoare, false), umbra: 200 });
}

function djembe(id) {
  const culoare = alege(id, ["natural", "mahon", "sunburst"]);
  const frânghie = [];
  for (let i = 0; i < 16; i++) {
    const x = -105 + i * 14;
    frânghie.push(`<line x1="${x}" y1="-488" x2="${x + 7}" y2="-360" stroke="#e8d4a0" stroke-width="3"/><line x1="${x + 7}" y1="-488" x2="${x}" y2="-360" stroke="#e8d4a0" stroke-width="3"/>`);
  }
  const desen = `
<path d="M-118 -500 Q-130 -340 -50 -280 L-66 0 L66 0 L50 -280 Q130 -340 118 -500 Z" fill="url(#corp)"/>
${frânghie.join("")}
<ellipse cx="0" cy="-360" rx="104" ry="14" fill="none" stroke="#2a1608" stroke-width="6"/>
<ellipse cx="0" cy="-500" rx="120" ry="26" fill="#e9d8b0" stroke="#3a2010" stroke-width="5"/>`;
  return scena(pe(desen, 1.08), { defs: gradientLiniar("corp", culoare, false), umbra: 150 });
}

// ---------------------------------------------------------------- accesorii

function pene(id) {
  const culori = ["#e0702a", "#f0c84a", "#3f8a5a", "#7a4aa0", "#c0302a", "#2a6ab0", "#e8e2d4", "#6b3a1a"];
  const forma = "M0 -40 C26 -40 40 -24 33 0 C26 24 8 42 0 46 C-8 42 -26 24 -33 0 C-40 -24 -26 -40 0 -40 Z";
  const p = [];
  for (let i = 0; i < 9; i++) {
    const x = 200 + (i % 3) * 200 + (hash(id + i) % 60) - 30;
    const y = 545 + Math.floor(i / 3) * 85 + (hash(id * 3 + i) % 30) - 15;
    const r = hash(id + i * 7) % 360;
    const c = culori[(hash(id) + i) % culori.length];
    p.push(`<g transform="translate(${x} ${y}) rotate(${r}) scale(1.4)"><path d="${forma}" fill="#000" opacity="0.4" transform="translate(4 6)"/><path d="${forma}" fill="${c}"/><path d="M-16 -22 Q0 -30 16 -22" stroke="#fff" stroke-opacity="0.4" stroke-width="4" fill="none"/></g>`);
  }
  return scena(p.join(""), { masa: true, umbra: 0 });
}

function pachetCorzi(id, vioara) {
  const culoare = alege(id, vioara ? ["#2a5a8a", "#7a2a3a", "#1f6a5a"] : ["#d94a7a", "#e07a2a", "#2a8a9a", "#3a3a8a"]);
  const desen = `
<g transform="translate(330 560) rotate(-8)">
  <rect x="-130" y="-170" width="260" height="${vioara ? 300 : 260}" rx="10" fill="#000" opacity="0.4" transform="translate(8 10)"/>
  <rect x="-130" y="-170" width="260" height="${vioara ? 300 : 260}" rx="10" fill="${culoare}"/>
  <rect x="-100" y="-130" width="200" height="70" rx="6" fill="#f4efe2"/>
  <rect x="-80" y="-110" width="140" height="10" rx="3" fill="${culoare}" opacity="0.7"/><rect x="-80" y="-88" width="90" height="8" rx="3" fill="#999"/>
  ${[0, 1, 2, 3, 4, 5].slice(0, vioara ? 4 : 6).map((i) => `<rect x="-100" y="${-30 + i * 22}" width="200" height="10" rx="3" fill="#fff" opacity="0.35"/>`).join("")}
</g>
<g transform="translate(590 600)">${[64, 52, 40].map((r) => `<circle r="${r}" fill="none" stroke="#d8d8d8" stroke-width="2.5" opacity="0.85"/>`).join("")}<line x1="64" y1="0" x2="150" y2="-40" stroke="#d8d8d8" stroke-width="2.5"/></g>`;
  return scena(desen, { masa: true, umbra: 0 });
}

function betePercutie(id) {
  const lemn = alege(id, ["natural", "natural", "negru"]);
  const bat = (unghi) => `<g transform="translate(400 600) rotate(${unghi})"><rect x="-300" y="-14" width="580" height="28" rx="14" fill="#000" opacity="0.4" transform="translate(6 12)"/><path d="M-300 -14 L230 -14 Q256 -9 276 -6 Q300 0 276 6 Q256 9 230 14 L-300 14 Q-314 0 -300 -14 Z" fill="url(#corp)"/><ellipse cx="286" cy="0" rx="18" ry="12" fill="url(#corp)"/></g>`;
  return scena(bat(-16) + bat(-4), { masa: true, umbra: 0, defs: gradientLiniar("corp", lemn) });
}

function stativChitara() {
  const desen = `
<path d="M-140 0 L0 -110 M140 0 L0 -110 M0 0 L0 -110" stroke="#151515" stroke-width="11" stroke-linecap="round"/>
<path d="M0 -110 L0 -560" stroke="#151515" stroke-width="12" stroke-linecap="round"/>
<path d="M-120 -90 Q-120 -150 -90 -160 M120 -90 Q120 -150 90 -160 M-120 -90 L120 -90" stroke="#151515" stroke-width="11" fill="none" stroke-linecap="round"/>
<rect x="-104" y="-170" width="30" height="16" rx="6" fill="#8a2a1a"/><rect x="74" y="-170" width="30" height="16" rx="6" fill="#8a2a1a"/>
<path d="M-30 -600 L-30 -560 Q0 -545 30 -560 L30 -600" stroke="#151515" stroke-width="10" fill="none" stroke-linecap="round"/>
<path d="M-24 -575 Q0 -562 24 -575" stroke="#8a2a1a" stroke-width="7" fill="none"/>`;
  return scena(pe(desen, 1.0), { umbra: 150 });
}

function grilaDefs(culoare) {
  return `<pattern id="grila" width="10" height="10" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="10" height="10" fill="${culoare}"/><line x1="0" y1="0" x2="0" y2="10" stroke="#000" stroke-opacity="0.25" stroke-width="3"/></pattern>`;
}

function amplificator(id, nume, bas) {
  const marshall = /Marshall/.test(nume);
  const cap = /JVM/.test(nume);
  const tolex = marshall ? "#151515" : alege(id, ["#151515", "#c8a96e", "#2a2a2a", "#e7dcc2"]);
  const panou = marshall ? "#c9a24a" : alege(id, ["#c9c9c9", "#202020", "#c9a24a"], 1);
  const grila = marshall ? "#2c2a26" : tolex === "#c8a96e" ? "#7a5a3a" : alege(id, ["#3a3530", "#8a8070", "#5a4c3a"], 2);
  const w = bas ? 190 : 175;
  const butoane = (y, n, x0, x1) => Array.from({ length: n }, (_, i) => `<circle cx="${x0 + i * ((x1 - x0) / (n - 1))}" cy="${y}" r="9" fill="#e8e4da" stroke="#111" stroke-width="2"/>`).join("");
  const combo = (y0, h) => `
<rect x="-${w}" y="${y0}" width="${2 * w}" height="${h}" rx="14" fill="${tolex}"/>
<rect x="-${w - 14}" y="${y0 + 14}" width="${2 * w - 28}" height="46" rx="4" fill="${panou}"/>
${butoane(y0 + 37, 10, -w + 50, w - 50)}
<rect x="-${w - 16}" y="${y0 + 72}" width="${2 * w - 32}" height="${h - 88}" rx="6" fill="url(#grila)"/>
${bas ? `<circle cx="0" cy="${y0 + 72 + (h - 88) / 2}" r="${(h - 110) / 2.4}" fill="#000" opacity="0.25"/>` : ""}`;
  const desen = cap
    ? `<rect x="-${w}" y="-300" width="${2 * w}" height="300" rx="10" fill="${tolex}"/><rect x="-${w - 16}" y="-284" width="${2 * w - 32}" height="268" rx="6" fill="url(#grila)"/>
<rect x="-${w}" y="-430" width="${2 * w}" height="120" rx="10" fill="${tolex}"/><rect x="-${w - 14}" y="-414" width="${2 * w - 28}" height="70" rx="4" fill="${panou}"/>${butoane(-379, 12, -w + 40, w - 40)}
<path d="M-60 -432 Q0 -462 60 -432" stroke="#111" stroke-width="12" fill="none" stroke-linecap="round"/>`
    : `${combo(-(bas ? 430 : 360), bas ? 430 : 360)}<path d="M-60 -${bas ? 432 : 362} Q0 -${bas ? 462 : 392} 60 -${bas ? 432 : 362}" stroke="#111" stroke-width="12" fill="none" stroke-linecap="round"/>`;
  return scena(pe(desen, 1.1), { defs: grilaDefs(grila), umbra: 220 });
}

function pedala(id, tip) {
  if (tip === "sustain") {
    const desen = `<path d="M-90 0 L-80 -50 L80 -50 L90 0 Z" fill="#151515"/><path d="M-46 -48 L-34 -190 Q0 -206 34 -190 L46 -48 Z" fill="url(#corp)"/><path d="M-30 -178 L30 -178" stroke="#fff" stroke-opacity="0.5" stroke-width="4"/><path d="M90 -20 Q150 -14 170 -60" stroke="#111" stroke-width="8" fill="none"/>`;
    return scena(pe(desen, 2.0, -20), { defs: gradientLiniar("corp", "argintiu"), umbra: 200 });
  }
  if (tip === "procesor") {
    const desen = `
<path d="M-300 0 L-290 -120 L290 -120 L300 0 Z" fill="#1b1b1b"/>
<rect x="-290" y="-160" width="580" height="44" rx="8" fill="#2a2a2a"/>
<rect x="-90" y="-152" width="180" height="30" rx="3" fill="#6fb6e6" opacity="0.85"/>
${Array.from({ length: 6 }, (_, i) => `<circle cx="${-220 + i * 88}" cy="-56" r="20" fill="#cfd2d6" stroke="#111" stroke-width="3"/><circle cx="${-220 + i * 88}" cy="-56" r="27" fill="none" stroke="${["#e84a4a", "#4ae86a", "#4a9ae8", "#e8c44a", "#c44ae8", "#4ae8d8"][i]}" stroke-width="4"/>`).join("")}`;
    return scena(pe(desen, 1.2), { umbra: 300 });
  }
  const culoare = tip === "acordor" ? "negru" : alege(id, ["rosu", "verde", "albastru", "auriu"]);
  const desen = `
<rect x="-90" y="-250" width="180" height="250" rx="18" fill="url(#corp)"/>
<rect x="-70" y="-235" width="140" height="${tip === "acordor" ? 60 : 50}" rx="6" fill="${tip === "acordor" ? "#0d0d0d" : "#f4efe2"}" opacity="${tip === "acordor" ? 1 : 0.9}"/>
${tip === "acordor" ? Array.from({ length: 11 }, (_, i) => `<rect x="${-60 + i * 11}" y="-218" width="7" height="24" rx="2" fill="${i === 5 ? "#4ae86a" : i < 5 ? "#e84a4a" : "#e8c44a"}" opacity="${i === 5 ? 1 : 0.5}"/>`).join("") : [-45, 0, 45].map((x) => `<circle cx="${x}" cy="-210" r="14" fill="#151515"/><line x1="${x}" y1="-210" x2="${x}" y2="-222" stroke="#fff" stroke-width="3"/>`).join("")}
<circle cx="0" cy="-150" r="6" fill="#ff4a3a"/>
<rect x="-80" y="-120" width="160" height="110" rx="8" fill="#000" opacity="0.18"/>
<circle cx="0" cy="-62" r="26" fill="#cfd2d6" stroke="#555" stroke-width="3"/>
<path d="M90 -200 Q150 -200 160 -150" stroke="#111" stroke-width="8" fill="none"/>`;
  return scena(pe(desen, 1.7, -10), { defs: gradientLiniar("corp", culoare), umbra: 180 });
}

function microfon() {
  const plasa = [];
  for (let i = -3; i <= 3; i++) plasa.push(`<line x1="${i * 9}" y1="-505" x2="${i * 9}" y2="-435" stroke="#666" stroke-width="1.5"/>`, `<line x1="-36" y1="${-470 + i * 9}" x2="36" y2="${-470 + i * 9}" stroke="#666" stroke-width="1.5"/>`);
  const desen = `
<path d="M-110 0 L0 -60 M110 0 L0 -60 M0 0 L0 -60" stroke="#151515" stroke-width="10" stroke-linecap="round"/>
<line x1="0" y1="-60" x2="0" y2="-360" stroke="#1b1b1b" stroke-width="12"/>
<rect x="-16" y="-375" width="32" height="26" rx="4" fill="#111"/>
<path d="M-18 -430 L-14 -360 L14 -360 L18 -430 Z" fill="#2c2c2e"/>
<ellipse cx="0" cy="-470" rx="40" ry="46" fill="url(#corp)"/>
<clipPath id="cap"><ellipse cx="0" cy="-470" rx="40" ry="46"/></clipPath><g clip-path="url(#cap)">${plasa.join("")}</g>
<path d="M0 -350 Q60 -200 30 0" stroke="#111" stroke-width="6" fill="none"/>`;
  return scena(pe(desen, 1.15), { defs: gradient("corp", "argintiu"), umbra: 130 });
}

function casti(id) {
  const culoare = alege(id, ["negru", "negru", "alb"]);
  const desen = `
<path d="M-150 -170 Q-150 -470 0 -470 Q150 -470 150 -170" stroke="#1b1b1b" stroke-width="26" fill="none" stroke-linecap="round"/>
<path d="M-128 -330 Q-120 -440 0 -446 Q120 -440 128 -330" stroke="#4a4a4a" stroke-width="10" fill="none"/>
<ellipse cx="-150" cy="-140" rx="62" ry="86" fill="url(#corp)"/><ellipse cx="150" cy="-140" rx="62" ry="86" fill="url(#corp)"/>
<ellipse cx="-138" cy="-140" rx="44" ry="66" fill="#2a2a2a"/><ellipse cx="138" cy="-140" rx="44" ry="66" fill="#2a2a2a"/>
<path d="M-150 -60 Q-100 40 60 0" stroke="#111" stroke-width="6" fill="none"/>`;
  return scena(pe(desen, 1.15), { defs: gradient("corp", culoare), umbra: 220 });
}

function interfataAudio(id) {
  const culoare = alege(id, ["rosu", "rosu", "negru"]);
  const desen = `
<path d="M-200 -170 L-160 -210 L240 -210 L200 -170 Z" fill="url(#corp)" opacity="0.85"/>
<path d="M200 -170 L240 -210 L240 -40 L200 0 Z" fill="#000" opacity="0.4"/>
<rect x="-200" y="-170" width="400" height="170" rx="8" fill="url(#corp)"/>
${[-140, -60].map((x) => `<circle cx="${x}" cy="-85" r="30" fill="#151515" stroke="#777" stroke-width="4"/><circle cx="${x}" cy="-85" r="10" fill="#333"/><circle cx="${x}" cy="-140" r="12" fill="#e8e4da"/><circle cx="${x}" cy="-140" r="16" fill="none" stroke="#4ae86a" stroke-width="3"/>`).join("")}
<circle cx="90" cy="-85" r="44" fill="#151515" stroke="#3a3a3a" stroke-width="4"/><line x1="90" y1="-85" x2="90" y2="-120" stroke="#e8e4da" stroke-width="4"/>
<circle cx="165" cy="-60" r="12" fill="#151515" stroke="#777" stroke-width="3"/>`;
  return scena(pe(desen, 1.2, -15), { defs: gradientLiniar("corp", culoare), umbra: 240 });
}

function monitoare(id) {
  const culoare = alege(id, ["negru", "alb"]);
  const boxa = (dx) => `
<rect x="${dx - 120}" y="-380" width="240" height="380" rx="14" fill="url(#corp)"/>
<circle cx="${dx}" cy="-140" r="92" fill="#1a1a1a"/><circle cx="${dx}" cy="-140" r="80" fill="${culoare === "alb" ? "#f2efe6" : "#2a2a2a"}"/><circle cx="${dx}" cy="-140" r="26" fill="#111"/>
<circle cx="${dx}" cy="-300" r="44" fill="#1a1a1a"/><circle cx="${dx}" cy="-300" r="18" fill="#3a3a3a"/>
<rect x="${dx - 40}" y="-34" width="80" height="12" rx="6" fill="#0b0b0b"/>`;
  return scena(pe(boxa(-150) + boxa(150), 1.1), { defs: gradientLiniar("corp", culoare === "alb" ? "alb" : "negru"), umbra: 320 });
}

// ---------------------------------------------------------------- alegerea desenului

const CONSOLA = /CLP|YDP|KDP|PX-870|LP-380|RP107|CA401/;

function deseneaza({ id, nume }) {
  if (/^Ukulele/.test(nume)) return chitaraAcustica(id, "ukulele");
  if (/^Vioară electrică/.test(nume)) return vioara(id, "electrica");
  if (/^Vioară silențioasă/.test(nume)) return vioara(id, "silentioasa");
  if (/^Vioară/.test(nume)) return vioara(id, "vioara");
  if (/^Violă/.test(nume)) return vioara(id, "viola");
  if (/^Violoncel/.test(nume)) return vioara(id, "violoncel");
  if (/^Chitară clasică/.test(nume)) return chitaraAcustica(id, "clasica");
  if (/^Chitară acustică/.test(nume)) return chitaraAcustica(id, "acustica");
  if (/^Chitară electro-acustică/.test(nume)) return chitaraAcustica(id, "electroacustica");
  if (/^Chitară electrică/.test(nume)) return chitaraElectrica(id, nume, false);
  if (/^Chitară bas/.test(nume)) return chitaraElectrica(id, nume, true);
  if (/^Orgă/.test(nume)) return clapePortabile(id, nume, "orga");
  if (/^Sintetizator/.test(nume)) return clapePortabile(id, nume, "sintetizator");
  if (/^Pian digital/.test(nume)) return CONSOLA.test(nume) ? pianDePerete(id) : clapePortabile(id, nume, "pian");
  if (/^Set tobe electronice/.test(nume)) return setTobeElectronice(id);
  if (/^Set tobe/.test(nume)) return setTobe(id);
  if (/^Tobă mică/.test(nume)) return tobaMica(id);
  if (/^Set cinele/.test(nume)) return seturiCinele();
  if (/^Cajon/.test(nume)) return cajon(id);
  if (/^Djembe/.test(nume)) return djembe(id);
  if (/^Set pene/.test(nume)) return pene(id);
  if (/^Set corzi vioară/.test(nume)) return pachetCorzi(id, true);
  if (/^Set corzi/.test(nume)) return pachetCorzi(id, false);
  if (/^Bețe de tobe/.test(nume)) return betePercutie(id);
  if (/^Stativ chitară/.test(nume)) return stativChitara();
  if (/^Amplificator bas/.test(nume)) return amplificator(id, nume, true);
  if (/^Amplificator chitară/.test(nume)) return amplificator(id, nume, false);
  if (/^Pedală sustain/.test(nume)) return pedala(id, "sustain");
  if (/^Pedală/.test(nume)) return pedala(id, "efect");
  if (/^Acordor/.test(nume)) return pedala(id, "acordor");
  if (/^Procesor de efecte/.test(nume)) return pedala(id, "procesor");
  if (/^Microfon/.test(nume)) return microfon();
  if (/^Căști/.test(nume)) return casti(id);
  if (/^Interfață audio/.test(nume)) return interfataAudio(id);
  if (/^Monitoare studio/.test(nume)) return monitoare(id);
  throw new Error(`Nu am desen pentru: ${nume}`);
}

// ---------------------------------------------------------------- rulare

const produse = citesteProduse();
if (produse.length !== 100) throw new Error(`Aștept 100 de produse importate, am găsit ${produse.length}`);
let total = 0;
for (const p of produse) {
  const svg = deseneaza(p);
  const fisier = path.join(DEST, `instrument-${p.id}.svg`);
  fs.writeFileSync(fisier, svg);
  total += Buffer.byteLength(svg);
}
console.log(`${produse.length} ilustrații scrise în ${path.relative(RADACINA, DEST)} (${Math.round(total / 1024)} KB în total)`);
