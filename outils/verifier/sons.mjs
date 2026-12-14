// Les sons du cabinet : coupés par défaut (aucun moteur chargé, aucun contexte
// audio) ; allumés, chaque événement joue son bruitage, le contexte audio
// n'est créé que pendant un geste ; aucune erreur.
// (Le moteur est reconnu au nom de ses fichiers construits : sons.*.js et le
// script du bouton « Sons du cabinet ».)
import { bloquerExterieur } from "./outils.mjs";

const ESPION = () => {
  window.__sons = { crees: [], departsMiens: 0, noms: [] };
  const Orig = window.AudioContext;
  window.AudioContext = class extends Orig {
    constructor(...a) {
      super(...a);
      const mien = /\/(sons|ReglageSons\.astro_astro_type_script_index_0_lang)\.[\w-]+\.js/.test(new Error().stack || '');
      this.__mien = mien;
      window.__sons.crees.push({ mien, actif: navigator.userActivation ? navigator.userActivation.isActive : null, etat: this.state });
      if (mien) window.__sons.ctx = this;
    }
  };
  const start = AudioScheduledSourceNode.prototype.start;
  AudioScheduledSourceNode.prototype.start = function (...a) {
    if (this.context && this.context.__mien) window.__sons.departsMiens++;
    return start.apply(this, a);
  };
  addEventListener('cabinet:son-joue', (e) => window.__sons.noms.push(e.detail));
};

export async function verifierSons({ navigateur, base: B, r }) {
  let erreurs = [];
  const note = (cle, ok, detail = "") => r.verifier("sons : " + cle, ok, detail);
  const suivre = (p) => {
    p.on('pageerror', (e) => erreurs.push('pageerror ' + e.message));
    p.on('console', (m) => { if (m.type() === 'error' || (m.type() === 'warning' && /AudioContext/i.test(m.text()))) erreurs.push(m.type() + ' ' + m.text()); });
  };
  const etat = (p) => p.evaluate(() => ({ crees: window.__sons.crees, departs: window.__sons.departsMiens, noms: window.__sons.noms.slice(), ctx: window.__sons.ctx ? window.__sons.ctx.state : null }));
  const noms = async (p) => (await etat(p)).noms;
  // Le rideau de scène s'ouvre tout seul ; un toucher pendant l'attente l'ouvre
  // tout de suite (et, sons allumés, ce geste fait entendre son bruitage)
  const ouvrirRideau = async (p, toucher = true) => {
    const ferme = () => p.evaluate(() => document.documentElement.classList.contains('rideaux-fermes') && !document.documentElement.classList.contains('rideaux-ouverts'));
    if (toucher && (await ferme())) await p.click('.rideaux', { position: { x: 30, y: 300 }, timeout: 2000 }).catch(() => {});
    await p.waitForFunction(() => !document.documentElement.classList.contains('rideaux-fermes'), null, { timeout: 15000 });
  };

  // ---------- A. Par défaut : rien ----------
  {
    const ctx = await navigateur.newContext({ viewport: { width: 390, height: 844 } });
    await ctx.addInitScript(ESPION);
    await bloquerExterieur(ctx, B);
    const p = await ctx.newPage(); suivre(p);
    const requetes = []; p.on('request', (r) => requetes.push(r.url()));
    await p.goto(B + '/cabinet/'); await p.waitForTimeout(400);
    await ouvrirRideau(p); await p.waitForTimeout(300);
    await p.click('[data-ouvrir-tiroir]'); await p.locator('[data-horloge]').click(); await p.waitForTimeout(300);
    for (const chemin of ['/cabinet/tour-de-cartes/', '/cabinet/collection/', '/cabinet/boutique/']) { await p.goto(B + chemin); await p.waitForTimeout(500); await p.mouse.click(5, 300); }
    const e = await etat(p);
    note('A1 par défaut : moteur des sons jamais chargé', !requetes.some((u) => /cabinet-sons\./.test(u)), requetes.filter((u) => /sons/.test(u)).join(' '));
    note('A2 par défaut : aucun contexte audio du cabinet', !e.crees.some((c) => c.mien), JSON.stringify(e.crees));
    note('A3 bouton « Sons du cabinet » coupé', (await p.getAttribute('[data-sons]', 'aria-pressed')) === 'false');
    await ctx.close();
  }

  // ---------- B. Allumés dans la pièce ----------
  const ctx = await navigateur.newContext({ viewport: { width: 390, height: 844 } });
  await ctx.addInitScript(ESPION);
  await bloquerExterieur(ctx, B);
  const p = await ctx.newPage(); suivre(p);
  const requetes = []; p.on('request', (r) => requetes.push(r.url()));
  await p.goto(B + '/cabinet/'); await p.waitForTimeout(800);
  let e = await etat(p);
  note('B1 avant tout geste : aucun contexte audio', e.crees.length === 0, JSON.stringify(e.crees));
  await ouvrirRideau(p, false);
  e = await etat(p);
  note('B6 le rideau s\'ouvre tout seul, sans créer de contexte audio', e.crees.length === 0, JSON.stringify(e.crees));
  await p.click('.piece__reglage [data-sons]'); await p.waitForTimeout(500);
  e = await etat(p);
  note('B2 contexte créé pendant le clic (geste actif)', e.crees.length === 1 && e.crees[0].mien && e.crees[0].actif === true, JSON.stringify(e.crees));
  note('B3 moteur chargé à l\'allumage', requetes.some((u) => /cabinet-sons\./.test(u)));
  note('B4 son « active »', e.noms.includes('active'), JSON.stringify(e.noms));
  note('B5 les deux boutons « Sons » allumés', (await p.$$eval('[data-sons]', (bs) => bs.map((b) => b.getAttribute('aria-pressed')))).every((v) => v === 'true'));
  // nouvelle arrivée, sons allumés : un toucher pendant l'attente fait entendre le rideau
  await p.goto(B + '/infos/'); await p.goto(B + '/cabinet/'); await p.waitForTimeout(500);
  await ouvrirRideau(p); await p.waitForTimeout(300);
  note('B7 rideau', (await noms(p)).includes('rideaux'), JSON.stringify(await noms(p)));
  await p.click('[data-ouvrir-tiroir]'); await p.waitForTimeout(300);
  note('B8 tiroir fermé à clé', (await noms(p)).includes('verrou'));
  await p.locator('[data-horloge]').scrollIntoViewIfNeeded();
  for (let i = 0; i < 6; i++) { await p.click('[data-horloge]'); await p.waitForTimeout(160); }
  e = await etat(p);
  note('B9 horloge remontée (6 tours)', e.noms.filter((n) => n === 'horloge').length === 6, JSON.stringify(e.noms));
  await p.click('[data-horloge]'); await p.waitForTimeout(400);
  const phrase = await p.textContent('[data-phrase]');
  const annonce = await p.textContent('[data-annonce-horloge]');
  note('B10 septième tour : carillon', (await noms(p)).includes('horloge-carillon'));
  note('B11 réplique du carillon écrite et annoncée', /Elle sonne/.test(phrase) && /Elle sonne/.test(annonce), phrase + ' / ' + annonce);
  note('B12 étincelles et vague de lumière', await p.evaluate(() => document.querySelectorAll('.conservateur__etincelle').length > 0 && document.querySelector('.vitrine__verre').getAnimations().length > 0));
  await p.waitForTimeout(3300);
  await p.dispatchEvent('.vitrine >> nth=1', 'pointerdown');
  await p.waitForTimeout(100);
  note('B13 vitrine', (await noms(p)).includes('vitrine'));
  // onglet caché puis revenu
  await p.evaluate(() => { Object.defineProperty(document, 'hidden', { configurable: true, get: () => true }); document.dispatchEvent(new Event('visibilitychange')); });
  await p.waitForTimeout(200);
  const cache = (await etat(p)).ctx;
  await p.evaluate(() => { Object.defineProperty(document, 'hidden', { configurable: true, get: () => false }); document.dispatchEvent(new Event('visibilitychange')); });
  await p.waitForTimeout(200);
  note('B14 onglet caché : son en pause, puis repris', cache === 'suspended' && (await etat(p)).ctx === 'running', cache + ' → ' + (await etat(p)).ctx);

  // ---------- C. Tour de cartes ----------
  await p.goto(B + '/cabinet/tour-de-cartes/'); await p.waitForTimeout(900);
  e = await etat(p);
  note('C1 nouvelle page, avant geste : aucun contexte (mais moteur prêt)', e.crees.length === 0 && requetes.filter((u) => /cabinet-sons\./.test(u)).length >= 2, JSON.stringify(e.crees));
  for (let i = 0; i < 12; i++) {
    const btn = p.locator('[data-bouton]:visible');
    if (!(await btn.count())) break;
    if ((await btn.getAttribute('aria-disabled')) === 'true' || (await btn.isDisabled())) { await p.waitForTimeout(800); continue; }
    await btn.click().catch(() => {}); await p.waitForTimeout(2300);
  }
  await p.waitForTimeout(2500);
  // La donne animée n'existe qu'à partir de la 2e partie (« Rejouer »)
  const rejouer = p.locator('[data-rejouer]:visible, [data-recommencer]:visible').first();
  if (await rejouer.count()) { await rejouer.click().catch(() => {}); await p.waitForTimeout(700); }
  e = await etat(p);
  for (const n of ['donne', 'envol', 'elue', 'enveloppe', 'carte']) note('C ' + n, e.noms.includes(n), JSON.stringify(e.noms));
  note('C carte gagnée : carillon', e.noms.includes('carillon'), JSON.stringify(e.noms));
  note('C contexte créé pendant un geste', e.crees.filter((c) => c.mien).every((c) => c.actif === true), JSON.stringify(e.crees));

  // ---------- D. Boule de cristal ----------
  await p.goto(B + '/cabinet/boule-de-cristal/'); await p.waitForTimeout(900);
  await p.click('[data-signe="lion"]'); await p.waitForTimeout(7000);
  e = await etat(p);
  for (const n of ['trouble', 'boule', 'carte', 'carillon']) note('D ' + n, e.noms.includes(n), JSON.stringify(e.noms));

  // ---------- E. Grimoire ----------
  await p.goto(B + '/cabinet/legende/'); await p.waitForTimeout(900);
  await p.click('[data-couverture]'); await p.waitForTimeout(2500);
  await p.click('[data-suivant]'); await p.waitForTimeout(1500);
  e = await etat(p);
  for (const n of ['grimoire', 'page']) note('E ' + n, e.noms.includes(n), JSON.stringify(e.noms));

  // ---------- F. Boutique ----------
  await p.goto(B + '/cabinet/boutique/'); await p.waitForTimeout(900);
  await p.click('[data-sceau]'); await p.waitForTimeout(1700);
  await p.click('[data-tresor] >> nth=2'); await p.waitForTimeout(400);
  e = await etat(p);
  for (const n of ['voile', 'sceau', 'objet']) note('F ' + n, e.noms.includes(n), JSON.stringify(e.noms));

  // ---------- G. Miroir de poche (quiz) ----------
  await p.goto(B + '/cabinet/quel-festivalier-es-tu/'); await p.waitForTimeout(900);
  await p.click('[data-mode="solo"]'); await p.waitForTimeout(1500);
  for (let i = 0; i < 7; i++) { const r = p.locator('.reponse:visible').first(); await r.click().catch(() => {}); await p.waitForTimeout(1400); }
  await p.waitForTimeout(2500);
  e = await etat(p);
  for (const n of ['reponse', 'carte', 'carillon']) note('G ' + n, e.noms.includes(n), JSON.stringify(e.noms));

  // ---------- H. Collection : la loupe ----------
  await p.goto(B + '/cabinet/collection/'); await p.waitForTimeout(2500);
  await p.click('.emplacement__zoom >> nth=0'); await p.waitForTimeout(800);
  e = await etat(p);
  note('H carte en grand', e.noms.includes('carte'), JSON.stringify(e.noms));
  await p.keyboard.press('Escape');

  // ---------- I. Tiroir secret ouvert : carte légendaire ----------
  await p.evaluate(() => localStorage.setItem('ragondins-cabinet-decouvertes', JSON.stringify(['platine', 'tour-de-cartes', 'quel-festivalier-es-tu', 'boule-de-cristal', 'legende', 'boutique'])));
  await p.goto(B + '/infos/'); await p.goto(B + '/cabinet/'); await p.waitForTimeout(500);
  await ouvrirRideau(p); await p.waitForTimeout(300);
  await p.click('[data-ouvrir-tiroir]'); await p.waitForTimeout(3000);
  e = await etat(p);
  for (const n of ['rideaux', 'tiroir', 'carte', 'legendaire']) note('I ' + n, e.noms.includes(n), JSON.stringify(e.noms));

  // ---------- J. Platine : pas de bruitage par-dessus sa musique ----------
  await p.goto(B + '/cabinet/platine/'); await p.waitForTimeout(900);
  await p.click('[data-lecture]'); await p.waitForTimeout(1500);
  const avant = (await noms(p)).length;
  await p.evaluate(() => window.dispatchEvent(new CustomEvent('cabinet:son', { detail: 'active' })));
  await p.waitForTimeout(300);
  note('J platine en lecture : aucun bruitage', (await noms(p)).length === avant && (await p.evaluate(() => !!document.querySelector('.platine--joue'))));
  await p.click('[data-lecture]'); await p.waitForTimeout(300);
  await p.evaluate(() => window.dispatchEvent(new CustomEvent('cabinet:son', { detail: 'active' })));
  await p.waitForTimeout(300);
  note('J platine arrêtée : les bruitages reviennent', (await noms(p)).length === avant + 1);

  // ---------- K. Départ de la page puis nouveau geste ----------
  await p.evaluate(() => window.dispatchEvent(new PageTransitionEvent('pagehide', { persisted: false })));
  await p.waitForTimeout(200);
  const ferme = (await etat(p)).ctx;
  await p.click('[data-sons]'); // coupe
  await p.waitForTimeout(200);
  await p.evaluate(() => window.dispatchEvent(new CustomEvent('cabinet:son', { detail: 'active' })));
  const apresCoupure = (await noms(p)).length;
  note('K1 départ de la page : contexte fermé', ferme === 'closed', ferme);
  note('K2 sons coupés : plus rien', apresCoupure === avant + 1 && (await p.getAttribute('[data-sons]', 'aria-pressed')) === 'false');
  note('K3 choix gardé (coupé) au rechargement', await p.evaluate(() => localStorage.getItem('ragondins-sons') === null));

  await ctx.close();
  r.verifier("sons : aucune erreur ni avertissement audio", !erreurs.length, erreurs.join(" | "));
}
