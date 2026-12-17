// Builds the guided brief (contact) and the interactive arc map into the FR/EN home pages,
// plus an unlisted demo page. Usage: node build3.mjs <repoDir> <outDir> <demoFile>
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const [, , repo, out, demoFile] = process.argv;
mkdirSync(out, { recursive: true });
const map = JSON.parse(readFileSync(join(here, 'map.json'), 'utf8'));
const once = (s, find, repl, what) => {
  const n = s.split(find).length - 1;
  if (n !== 1) throw new Error(`${what}: expected 1 match, got ${n}`);
  return s.replace(find, () => repl);
};
const esc = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');

// ---------------------------------------------------------------- texts
const L = {
  fr: {
    og: 'og-image-fr.png',
    h1Old: 'pensé depuis les îles.', h1New: 'pensé depuis les&nbsp;îles.',
    ftNav: 'Sections du site', ftLinks: [['societe', 'La société'], ['services', 'Expertises'], ['pulse', 'Pulse'], ['approche', 'Notre approche'], ['contact', 'Contact']],
    gpAlt: 'Disponible sur Google Play', gpOn: 'Pulse Saint-Barthélemy sur Android', gpTm: 'Google Play est une marque de Google LLC.',
    ftPulse: 'Sites Pulse', ftPulseLinks: [['https://pulse-sxm.com', 'Pulse Saint-Martin'], ['https://pulse-sbh.com', 'Pulse Saint-Barthélemy']], ftTab: ' (nouvel onglet)',
    dataOld: "Les données sont hébergées dans l'Union européenne et ne sont ni vendues ni cédées.",
    dataNew: "Vos données ne sont ni vendues ni cédées, et nous ne collectons que le strict nécessaire.",
    islands: [
      { i: 'sxm', name: 'Saint-Martin', on: true, state: 'En service depuis oct. 2026', short: 'En service', href: 'https://pulse-sxm.com' },
      { i: 'sbh', name: 'Saint-Barthélemy', on: true, state: 'En service depuis sept. 2026', short: 'En service', href: 'https://pulse-sbh.com' },
      { i: 'glp', name: 'Guadeloupe', on: false, state: 'À venir', short: 'À venir', href: 'https://pulse-glp.com' },
      { i: 'mtq', name: 'Martinique', on: false, state: 'À venir', short: 'À venir', href: 'https://pulse-mtq.com' },
    ],
    listLabel: 'Îles Pulse', newTab: ' — site Pulse, nouvel onglet', hint: 'Survolez ou touchez une île sur la carte',
    lead: 'Un projet ? Quatre questions rapides, puis vos coordonnées : votre demande nous arrive déjà structurée. Partenariats, presse ou simple curiosité : écrivez-nous directement.',
    facts: ['Réponse sous 48\u00a0h', 'Échange en visio |ou sur place'],
    timeNoJs: 'Saint-Barthélemy vit à l’heure de l’Atlantique (UTC−4), toute l’année', time: '%t à Saint-Barth',
    steps: [
      ['projet', 'Votre projet', ['Application web ou mobile', 'Outil interne pour mon entreprise', 'Conseil et accompagnement', 'IA et automatisation', 'Autre']],
      ['stade', 'Où en êtes-vous ?', ['Une idée', 'Un cahier des charges', 'Un outil existant à reprendre ou à améliorer']],
      ['delai', 'Pour quand ?', ['Moins de 3 mois', '3 à 6 mois', "Pas d'urgence"]],
      ['budget', 'Budget envisagé', ['Je ne sais pas encore', 'Moins de 5 000 €', '5 000 à 15 000 €', '15 000 à 40 000 €', 'Plus de 40 000 €']],
    ],
    who: 'Vos coordonnées', opt: 'facultatif',
    f: { nom: 'Nom', societe: 'Société', email: 'E-mail', telephone: 'Téléphone', message: 'Quelques mots sur votre projet' },
    next: 'Continuer', back: 'Retour', send: 'Envoyer ma demande', sending: 'Envoi…',
    step: 'Étape %1 sur %2', recap: 'Votre brief', pick: 'Choisissez une réponse pour continuer.',
    eName: 'Indiquez votre nom.', eEmail: 'Indiquez une adresse e-mail valide.',
    info: 'Vos réponses servent uniquement à répondre à votre demande : ni prospection, ni revente.',
    infoLink: 'Détails dans les mentions légales', legal: 'mentions-legales.html',
    hp: 'Ne pas remplir ce champ',
    doneT: "Merci, c'est envoyé.", doneP: 'Votre demande nous est bien parvenue. Nous vous répondons à l’adresse indiquée.',
    failT: "L'envoi n'a pas abouti.", failP: 'Vos réponses sont conservées. Vous pouvez réessayer, ou nous les envoyer à contact@caribbean-digital.fr : le message est déjà rédigé.',
    busyT: 'Notre formulaire est très sollicité en ce moment.', busyP: 'Vos réponses sont conservées. Envoyez-les-nous à contact@caribbean-digital.fr : le message est déjà rédigé.',
    nojsT: 'Écrivez-nous à contact@caribbean-digital.fr', nojsP: 'Pour une réponse rapide et précise, indiquez si possible :',
    nojsL: ['le type de projet : application web ou mobile, outil interne, conseil, IA et automatisation…', 'où vous en êtes : une idée, un cahier des charges, un outil existant', 'le délai souhaité et le budget envisagé, même approximatif', 'vos nom, société et téléphone, si vous souhaitez être rappelé'],
    retry: 'Réessayer', byMail: 'Envoyer par e-mail', copy: 'Copier le message', copied: 'Message copié.',
    direct: 'Vous préférez écrire directement ?', subject: 'Brief de projet',
    keys: { projet: 'Projet', stade: 'Stade', delai: 'Délai', budget: 'Budget', nom: 'Nom', societe: 'Société', email: 'E-mail', telephone: 'Téléphone', message: 'Message' },
    lang: 'fr',
  },
  en: {
    og: 'og-image-en.png',
    h1Old: 'designed from the islands.', h1New: 'designed from the&nbsp;islands.',
    ftNav: 'Site sections', ftLinks: [['societe', 'Company'], ['services', 'What we do'], ['pulse', 'Pulse'], ['approche', 'Our approach'], ['contact', 'Contact']],
    gpAlt: 'Get it on Google Play', gpOn: 'Pulse Saint Barthélemy on Android', gpTm: 'Google Play is a trademark of Google LLC.',
    ftPulse: 'Pulse websites', ftPulseLinks: [['https://pulse-sxm.com', 'Pulse Saint Martin'], ['https://pulse-sbh.com', 'Pulse Saint Barthélemy']], ftTab: ' (new tab)',
    dataOld: 'Data is hosted in the European Union and is never sold or shared.',
    dataNew: 'Your data is never sold or shared, and we only collect what we need.',
    islands: [
      { i: 'sxm', name: 'Saint Martin', on: true, state: 'Live since Oct. 2026', short: 'Live', href: 'https://pulse-sxm.com' },
      { i: 'sbh', name: 'Saint Barthélemy', on: true, state: 'Live since Sept. 2026', short: 'Live', href: 'https://pulse-sbh.com' },
      { i: 'glp', name: 'Guadeloupe', on: false, state: 'Coming soon', short: 'Coming soon', href: 'https://pulse-glp.com' },
      { i: 'mtq', name: 'Martinique', on: false, state: 'Coming soon', short: 'Coming soon', href: 'https://pulse-mtq.com' },
    ],
    listLabel: 'Pulse islands', newTab: ' — Pulse website, new tab', hint: 'Hover over or tap an island on the map',
    lead: 'Got a project? Four quick questions, then your details: your request reaches us already structured. Partnerships, press or plain curiosity: write to us directly.',
    facts: ['Reply within 48 hours', 'Video call or in person'],
    timeNoJs: 'Saint Barthélemy runs on Atlantic time (UTC−4) all year round', time: '%t in St Barts',
    steps: [
      ['projet', 'Your project', ['Web or mobile app', 'Internal tool for my business', 'Consulting and guidance', 'AI and automation', 'Other']],
      ['stade', 'Where are you at?', ['An idea', 'A written specification', 'An existing tool to take over or improve']],
      ['delai', 'When for?', ['Within 3 months', '3 to 6 months', 'No rush']],
      ['budget', 'Budget in mind', ['Not sure yet', 'Under €5,000', '€5,000 to €15,000', '€15,000 to €40,000', 'Over €40,000']],
    ],
    who: 'Your details', opt: 'optional',
    f: { nom: 'Name', societe: 'Company', email: 'Email', telephone: 'Phone', message: 'A few words about your project' },
    next: 'Continue', back: 'Back', send: 'Send my request', sending: 'Sending…',
    step: 'Step %1 of %2', recap: 'Your brief', pick: 'Please choose an answer to continue.',
    eName: 'Please enter your name.', eEmail: 'Please enter a valid email address.',
    info: 'Your answers are only used to reply to your request — no marketing, no resale.',
    infoLink: 'Details in the legal notice (French)', legal: 'mentions-legales.html',
    hp: 'Leave this field empty',
    doneT: 'Thank you — it’s on its way.', doneP: 'We have received your request and will reply to the address you gave.',
    failT: 'Sending failed.', failP: 'Your answers are kept. You can try again, or send them to contact@caribbean-digital.fr — the message is already written.',
    busyT: 'Our form is very busy right now.', busyP: 'Your answers are kept. Please send them to contact@caribbean-digital.fr — the message is already written.',
    nojsT: 'Write to us at contact@caribbean-digital.fr', nojsP: 'For a quick, accurate reply, please mention:',
    nojsL: ['the type of project: web or mobile app, internal tool, consulting, AI and automation…', 'where you are at: an idea, a written specification, an existing tool', 'your timing and budget in mind, even a rough one', 'your name, company and phone number if you would like a call back'],
    retry: 'Try again', byMail: 'Send by email', copy: 'Copy the message', copied: 'Message copied.',
    direct: 'Prefer to write directly?', subject: 'Project brief',
    keys: { projet: 'Project', stade: 'Stage', delai: 'Timing', budget: 'Budget', nom: 'Name', societe: 'Company', email: 'Email', telephone: 'Phone', message: 'Message' },
    lang: 'en',
  },
};
// Values sent to Netlify stay in French whatever the page language, so every brief reads the same.
const VALUES = L.fr.steps.map(s => s[2]);

// ---------------------------------------------------------------- noms composés
// Jamais coupés en fin de ligne : <span class="nw">, et non U+2011, absent de certaines polices
const nw = s => s.replace(/(Saint[- ](?:Barthélemy|Barth|Martin)|St Barts|Basse-Terre|[Éé]crivez-nous)/g, '<span class="nw">$1</span>');
// Texte visible seulement : ni <head>, ni attributs, ni commentaires, scripts, styles ou SVG (qui ne revient pas à la ligne)
function keepNames(page) {
  const at = page.indexOf('<body');
  // Sur-titre en flex : un seul élément, sinon le nom et la suite seraient écartés
  const body = page.slice(at).replace(/(<p class="eyebrow sg">)([^<]*Saint[- ]Barthélemy[^<]*)(<\/p>)/, '$1<span>$2</span>$3');
  return page.slice(0, at) + body.replace(/<!--[\s\S]*?-->|<(script|style|svg)\b[\s\S]*?<\/\1>|<[^>]+>|[^<]+/g, m => m[0] === '<' ? m : nw(m));
}

// ---------------------------------------------------------------- CSS
const [css, footCss] = readFileSync(join(here, 'v3.css'), 'utf8').replace(/\r\n/g, '\n').split('/*FOOTER*/\n');

// ---------------------------------------------------------------- badge Google Play
// Fichiers officiels de Google, non modifiés. Leurs marges transparentes diffèrent : [largeur, x, y] rapportés à la hauteur visible du badge.
const PLAY = 'https://play.google.com/store/apps/details?id=fr.caribbeandigital.pulse.sbh';
const GP = { fr: [646 / 192, 0, -29 / 192], en: [646 / 168, -41 / 168, -41 / 168] };
const gpBadge = (t, cls = '', attrs = '') => {
  const [w, x, y] = GP[t.lang].map(n => +n.toFixed(4));
  return `<a class="gp${cls}" href="${PLAY}" target="_blank" rel="noopener" aria-label="${esc(`${t.gpAlt} — ${t.gpOn}${t.ftTab}`)}"${attrs}><img src="badge-google-play-${t.lang}.png" alt="" width="646" height="250" loading="lazy" style="--w:${w};--x:${x};--y:${y}"></a>`;
};

// ---------------------------------------------------------------- map markup
// Background waves: positions from waves.json (drift zones clear of islands, labels and route), two sizes.
const WAVES = JSON.parse(readFileSync(join(here, 'waves.json'), 'utf8'));
const WPATH = { L: 'M0 0c4.3 -4.5 8.7 -4.5 13 0c4.3 4.5 8.7 4.5 13 0', S: 'M0 0c2.5 -3 5 -3 7.5 0c2.5 3 5 3 7.5 0' };
function wavesSvg() {
  return '<g class="waves" fill="none" stroke="#fff" stroke-linecap="round">' + WAVES.map((w, i) =>
    `<g transform="translate(${w.x} ${w.y})"><g class="wv wd${w.s}" style="--dl:-${(i * 2.7) % 17}s"><path class="wv wo${w.s}" style="--dl:-${(i * 0.9) % 3}s" d="${WPATH[w.s]}"/></g></g>`).join('') + '</g>';
}
const LABEL = { sxm: [86, 44, 'start'], sbh: [112, 82, 'start'], glp: [205, 262, 'end'], mtq: [272, 456, 'end'] };
const HIT = { sxm: 17, sbh: 15, glp: 38, mtq: 34 };
const DELAY = { sxm: '.2s', sbh: '.55s', glp: '1s', mtq: '1.45s' };
const ROUTE = 'M68 54C80 62 86 68 94 74C150 118 214 196 238 264C258 330 296 396 305 462';
function mapFigure(t) {
  const isl = t.islands.map(d => {
    const [cx, cy] = map.centre[d.i], [lx, ly, anchor] = LABEL[d.i];
    const live = d.on ? `<circle class="halo" cx="${cx}" cy="${cy}" r="8"/><circle class="halo h2" cx="${cx}" cy="${cy}" r="8"/><circle class="dotc" cx="${cx}" cy="${cy}" r="2.2"/>` : '';
    return `            <g class="pi${d.on ? ' on' : ''}" data-i="${d.i}" data-x="${cx}" data-y="${cy}" data-r="${HIT[d.i]}" style="--d:${DELAY[d.i]}">
              <path class="land" d="${map.pulse[d.i]}"/>
              <circle class="flash" cx="${cx}" cy="${cy}" r="10"/>${live}
              <text class="aL" x="${lx}" y="${ly}" text-anchor="${anchor}">${esc(d.name)}</text><text class="aD${d.on ? ' m' : ''}" x="${lx}" y="${ly + 14}" text-anchor="${anchor}">${esc(d.short)}</text>
              <circle class="hit" cx="${cx}" cy="${cy}" r="${HIT[d.i]}"/>
            </g>`;
  }).join('\n');
  return `        <figure class="dp-chart" aria-hidden="true">
          <svg viewBox="0 0 ${map.W} ${map.H}">
            <mask id="routeM" maskUnits="userSpaceOnUse" x="0" y="0" width="${map.W}" height="${map.H}"><path class="rdraw" pathLength="1" d="${ROUTE}" fill="none" stroke="#fff" stroke-width="8" stroke-linecap="round"/></mask>
            ${wavesSvg()}
            <g class="ctx">${map.context.map(d => `<path d="${d}"/>`).join('')}</g>
            <path class="nord" d="M334 18v14M330 22l4-4 4 4"/><text class="aD" x="334" y="44" text-anchor="middle">N</text>
            <path class="route" d="${ROUTE}" mask="url(#routeM)"/>
${isl}
          </svg>
          <div class="isl-card" hidden><p class="ic-name"></p><p class="ic-state"></p><a class="ic-link" tabindex="-1" target="_blank" rel="noopener"></a></div>
        </figure>`;
}
function islandList(t) {
  const li = t.islands.map(d => `            <li${d.on ? ' class="on"' : ''} data-i="${d.i}"><span class="dot" aria-hidden="true"></span><a href="${d.href}" target="_blank" rel="noopener">${esc(d.name)}<span class="sr">${esc(t.newTab)}</span></a><span class="st">${esc(d.state)}</span></li>`).join('\n');
  return `          <ul class="isl-list" aria-label="${esc(t.listLabel)}">\n${li}\n          </ul>\n          <p class="dp-note" aria-hidden="true">${esc(t.hint)}</p>`;
}

// ---------------------------------------------------------------- brief markup
function brief(t, endpoint, demo) {
  const choice = (k, [name, legend, labels], si) => `            <fieldset class="bf-step" tabindex="-1" aria-describedby="bf-e${si}">
              <legend>${esc(legend)}</legend>
              <div class="bf-opts">
${labels.map((lab, j) => `                <label class="bf-opt"><input type="radio" name="${name}" value="${esc(VALUES[si][j])}" required><span>${esc(lab)}</span></label>`).join('\n')}
              </div>
              <p class="bf-err" id="bf-e${si}" hidden></p>
              <div class="bf-nav">${si ? `<button type="button" class="bf-btn" data-go="back">${esc(t.back)}</button>` : '<span></span>'}<button type="button" class="bf-btn main" data-go="next">${esc(t.next)}</button></div>
            </fieldset>`;
  const field = (n, type, req, auto, extra = '') => `                <div class="bf-field${n === 'message' ? ' wide' : ''}">
                  <label for="bf-${n}">${esc(t.f[n])}${req ? '' : ` <small>(${esc(t.opt)})</small>`}</label>
                  ${n === 'message' ? `<textarea id="bf-${n}" name="${n}" rows="4"></textarea>` : `<input id="bf-${n}" name="${n}" type="${type}" autocomplete="${auto}"${req ? ` required aria-describedby="bf-x${n}"` : ''}${extra}>`}${req ? `\n                  <p class="bf-ferr" id="bf-x${n}" hidden></p>` : ''}
                </div>`;
  return `        <div class="bf-wrap">
          <div class="bf-done" id="merci" tabindex="-1">
            <p class="bf-done-t">${esc(t.doneT)}</p>
            <p>${esc(t.doneP)}</p>
          </div>
          <noscript><style>.brief{display:none}</style><div class="bf-nojs">
            <p class="bf-done-t">${esc(t.nojsT).replace('contact@caribbean-digital.fr', '<a href="mailto:contact@caribbean-digital.fr">contact@caribbean-digital.fr</a>')}</p>
            <p>${esc(t.nojsP)}</p>
            <ul>${t.nojsL.map(x => `<li>${esc(x)}</li>`).join('')}</ul>
          </div></noscript>
          <form class="brief" name="brief" data-endpoint="${endpoint}"${demo ? ' data-demo' : ''}>
            <input type="hidden" name="langue" value="${t.lang}">
            <p class="bf-hp" aria-hidden="true"><label>${esc(t.hp)} <input name="site_web" tabindex="-1" autocomplete="off"></label></p>
            <p class="bf-prog" aria-live="polite"></p>
            <div class="bf-bar" aria-hidden="true"><i></i></div>
${t.steps.map((s, si) => choice(null, s, si)).join('\n')}
            <fieldset class="bf-step" tabindex="-1">
              <legend>${esc(t.who)}</legend>
              <p class="bf-recap"></p>
              <div class="bf-fields">
${field('nom', 'text', true, 'name')}
${field('societe', 'text', false, 'organization')}
${field('email', 'email', true, 'email', ' inputmode="email"')}
${field('telephone', 'tel', false, 'tel')}
${field('message', '', false, '')}
              </div>
              <div class="bf-nav"><button type="button" class="bf-btn" data-go="back">${esc(t.back)}</button><button type="submit" class="bf-btn main">${esc(t.send)}</button></div>
              <div class="bf-status" role="alert" tabindex="-1" hidden>
                <p class="bf-status-t">${esc(t.failT)}</p>
                <p class="bf-status-p">${esc(t.failP)}</p>
                <div class="bf-acts"><button type="submit" class="bf-btn main bf-retry">${esc(t.retry)}</button><a class="bf-btn bf-mail" href="mailto:contact@caribbean-digital.fr">${esc(t.byMail)}</a><button type="button" class="bf-btn bf-copy">${esc(t.copy)}</button></div>
                <p class="bf-copied" aria-live="polite"></p>
              </div>
              <p class="bf-info">${esc(t.info)} <a href="${t.legal}">${esc(t.infoLink)}</a>.</p>
            </fieldset>
          </form>
        </div>`;
}

// ---------------------------------------------------------------- JS
const jsTpl = readFileSync(join(here, 'v3.js'), 'utf8');
const js = t => jsTpl.split('/*T*/{}').join(JSON.stringify({
  step: t.step, pick: t.pick, time: nw(t.time), lang: t.lang, eName: t.eName, eEmail: t.eEmail, send: t.send, sending: t.sending, recap: t.recap,
  copied: t.copied, subject: t.subject, keys: t.keys, failT: t.failT, failP: t.failP, busyT: t.busyT, busyP: t.busyP,
}));

// ---------------------------------------------------------------- pied de page, titre, données structurées
// La ligne légale et le logo viennent de la page source ; seuls les aplats du logo changent pour le fond marine.
function pageEnd(page, t) {
  page = once(page, t.h1Old + '</span></h1>', t.h1New + '</span></h1>', 'h1');
  page = page.split('https://caribbean-digital.fr/og-image.png').join('https://caribbean-digital.fr/' + t.og);
  page = once(page, '<meta name="twitter:card" content="summary_large_image">\n', `<meta name="twitter:card" content="summary_large_image">\n<meta name="twitter:image" content="https://caribbean-digital.fr/${t.og}">\n`, 'twitter:image');
  // Les sites Pulse sont des produits, pas des pages qui identifient la société
  page = once(page, ',"sameAs":["https://pulse-sbh.com","https://pulse-sxm.com","https://pulse-glp.com","https://pulse-mtq.com"]', '', 'ld sameAs');
  page = once(page, '"legalName":"Caribbean Digital SASU"', '"legalName":"Caribbean Digital"', 'ld legalName');
  page = once(page, '"identifier":"SIREN 107208373"', '"identifier":{"@type":"PropertyValue","propertyID":"RCS Basse-Terre","value":"107 208 373"}', 'ld identifier');
  page = page.replace(/  footer\{padding:2\.8rem 0 3\.4rem\}\n[\s\S]*?  \.foot \.legal a\{[^\n]*\n/, () => footCss);
  page = once(page, 'padding:clamp(4.2rem,9vw,7.5rem) 0 clamp(4rem,8.5vw,7rem);', 'padding:clamp(4.2rem,9vw,7.5rem) 0 clamp(4rem,9vw,7rem);', 'hero padding');
  // La bande blanche de Pulse était trop proche du blanc cassé : la section prend le fond de la page, la carte blanche s'en détache
  page = once(page, '  .pulse-section{background:var(--card);border-top:1px solid var(--line);border-bottom:1px solid var(--line)}\n', '', 'pulse band');
  page = once(page, '  .badge .nw{white-space:nowrap}\n', '  .nw{white-space:nowrap}\n', 'nw');
  // Badge Google Play de Pulse Saint-Barthélemy, sous les liens de la carte Pulse
  page = once(page, '        </div>\n      </div>\n\n      <div class="deploy-panel reveal">', `        </div>\n        <div class="pc-store"><span>${esc(t.gpOn)}</span>${gpBadge(t)}</div>\n      </div>\n\n      <div class="deploy-panel reveal">`, 'google play');
  page = once(page, '<section id="contact" style="padding-top:0">', '<section id="contact" class="sec-contact">', 'contact section');
  const old = page.match(/<footer>[\s\S]*?<\/footer>/)[0];
  const logo = once(once(old.match(/    <svg [\s\S]*?<\/svg>/)[0], 'letter-spacing="3" fill="#12304f"', 'letter-spacing="3" fill="#f6f5f1"', 'ft logo'), 'letter-spacing="6.3" fill="#1795c9"', 'letter-spacing="6.3" fill="#2ad2c5"', 'ft logo')
    .split('stroke="#1795c9"').join('stroke="#2ad2c5"');
  const legal = old.match(/    <p class="legal">[\s\S]*?<\/p>/)[0].replace('    </p>', `      <span class="ft-tm">${esc(t.gpTm)}</span>\n    </p>`);
  return once(page, old, `<footer>
  <div class="wrap foot">
${logo}
    <nav class="ft-nav" aria-label="${esc(t.ftNav)}">
      <ul>
${t.ftLinks.map(([id, l]) => `        <li><a href="#${id}">${esc(l)}</a></li>`).join('\n')}
      </ul>
    </nav>
    <nav class="ft-nav" aria-label="${esc(t.ftPulse)}">
      <ul>
${t.ftPulseLinks.map(([u, l]) => `        <li><a href="${u}" target="_blank" rel="noopener">${esc(l)}<span class="sr">${esc(t.ftTab)}</span></a></li>`).join('\n')}
      </ul>
    </nav>
${legal}
  </div>
</footer>`, 'footer');
}

// ---------------------------------------------------------------- patch a page
// full = carte + brief + colonne contact ; sinon carte seule (cas d'une adresse d'envoi vide)
function patch(page, t, endpoint, demo, full = true) {
  // Phrase « Sobres avec vos données » : version neutre, validée avec les mentions légales du brief
  page = once(page, t.dataOld, t.dataNew, 'phrase données');
  page = pageEnd(page, t);
  // CSS: deployment block (note -> waves) and contact block
  page = page.replace(/  \.dp-note\{[\s\S]*?  \.wv7\{[^\n]*\n/, () => css.split('/*CONTACT*/')[0]);
  if (full) page = once(page, '  .contact-line .v{color:#e6edf6;font-size:1rem}\n', '  .contact-line .v{color:#e6edf6;font-size:1rem}\n' + css.split('/*CONTACT*/')[1], 'contact css');
  page = once(page, '    html.js .arc-draw{stroke-dashoffset:0;animation:none}\n    html.js .deploy-panel svg a.isl{opacity:1;animation:none}\n',
    full ? '    html.js .dp-chart *,.isl-card,.bf-bar i{animation:none!important;transition:none!important}\n' : '    html.js .dp-chart *,.isl-card{animation:none!important;transition:none!important}\n', 'reduced css');
  // Map: replace the old figure, and the note under the rollout copy with the island list
  page = page.replace(/        <figure class="dp-chart"[\s\S]*?<\/figure>/, () => mapFigure(t));
  page = page.replace(/          <p class="dp-note">[\s\S]*?<\/p>/, () => islandList(t));
  // Contact: lead sentence, then the brief in place of the contact card (address moves to the left column)
  if (!full) {
    const last = page.lastIndexOf('</script>');
    return page.slice(0, last) + js(t).split('  // Brief guidé')[0] + page.slice(last);
  }
  const contact = page.match(/      <div class="contact reveal">[\s\S]*?\n      <\/div>\n/)[0];
  const head = contact.match(/<p class="eyebrow sg">[^\n]*\n\s*<h2>[^\n]*<\/h2>/)[0];
  const addr = contact.match(/<div class="v">([^<]*)<\/div>/)[1];
  const newContact = `      <div class="contact reveal">
        <div class="ct-copy">
          ${head}
          <p>${esc(t.lead)}</p>
          <ul class="ct-facts">
            <li><svg class="cti cti-mail" viewBox="0 0 44 44" aria-hidden="true"><g class="env"><rect x="8" y="13" width="26" height="18" rx="3"/><path d="M9.5 15 21 23.5 32.5 15"/></g><g class="rep"><circle class="hole" cx="33" cy="30" r="6.5"/><path class="m" d="M36 30h-6.2m2.4-2.6L29.6 30l2.6 2.6"/></g></svg><span>${esc(t.facts[0])}</span></li>
            <li><svg class="cti cti-chat" viewBox="0 0 44 44" aria-hidden="true"><path d="M6 6h18a3 3 0 0 1 3 3v8a3 3 0 0 1-3 3H13l-5 4v-4H6a3 3 0 0 1-3-3V9a3 3 0 0 1 3-3z"/><g class="typ ta"><circle class="mf0" cx="10" cy="13" r="1.5"/><circle class="mf0" cx="15" cy="13" r="1.5"/><circle class="mf0" cx="20" cy="13" r="1.5"/></g><path class="txt xa lt2" d="M8.5 11h13M8.5 15h8"/><path class="m" d="M38 24H20a3 3 0 0 0-3 3v7a3 3 0 0 0 3 3h11l5 4v-4h2a3 3 0 0 0 3-3v-7a3 3 0 0 0-3-3z"/><g class="typ tb"><circle class="mf" cx="24" cy="30.5" r="1.5"/><circle class="mf" cx="29" cy="30.5" r="1.5"/><circle class="mf" cx="34" cy="30.5" r="1.5"/></g><path class="txt xb m" d="M21.5 28.5h14M21.5 32.5h9"/></svg><span>${esc(t.facts[1]).replace(/\|(.*)/, '<span class="ct-l2">$1</span>')}</span></li>
            <li><svg class="cti cti-clock" viewBox="0 0 44 44" aria-hidden="true"><circle cx="22" cy="22" r="16.5"/><path class="lt" d="M22 8.5v2.5M35.5 22H33M22 35.5V33M8.5 22H11"/><path class="hh" d="M22 22v-7.5"/><path class="mm" d="M22 22V10.5"/><path class="m ss" d="M22 25.5V9.5"/><circle class="mf" cx="22" cy="22" r="1.9"/></svg><span class="ct-time">${esc(t.timeNoJs)}</span></li>
          </ul>
        </div>
${brief(t, endpoint, demo)}
        <p class="ct-mail">${esc(t.direct)} <a href="mailto:contact@caribbean-digital.fr">contact@caribbean-digital.fr</a></p>
      </div>\n`;
  page = once(page, contact, newContact, 'contact block');
  const last = page.lastIndexOf('</script>');
  return page.slice(0, last) + js(t) + page.slice(last);
}

// ================================================================ ADRESSE D'ENVOI DU BRIEF
// Contrat v2 (docs/contrat-brief-v2.md du dépôt). L'adresse est fournie par cd-facturation, par exemple
// 'https://cd-brief.<sous-domaine>.workers.dev/'. C'est le seul endroit où la renseigner (ou variable BRIEF_ENDPOINT).
// Vide : l'accueil n'a que la carte et l'ancienne section contact (adresse e-mail seule).
const BRIEF_ENDPOINT = 'https://cd-brief.caribbean-digital.workers.dev/';
const ENDPOINT = process.env.BRIEF_ENDPOINT || BRIEF_ENDPOINT;
// Accueil : carte + brief dès qu'une adresse est renseignée
const FULL = Boolean(ENDPOINT);
const fr = patch(readFileSync(join(repo, 'index.html'), 'utf8').replace(/\r\n/g, '\n'), L.fr, ENDPOINT, false, FULL);
const en = patch(readFileSync(join(repo, 'en.html'), 'utf8').replace(/\r\n/g, '\n'), L.en, ENDPOINT, false, FULL);
writeFileSync(join(out, 'index.html'), keepNames(fr));
writeFileSync(join(out, 'en.html'), keepNames(en));

// ---------------------------------------------------------------- demo page (FR home copy, unlisted)
if (demoFile) {
  const slug = demoFile.replace(/\.html$/, '');
  let demo = patch(readFileSync(join(repo, 'index.html'), 'utf8').replace(/\r\n/g, '\n'), L.fr, '', true);
  demo = demo.replace(/<meta name="description"[^>]*>\n/, '')
    .replace(/<meta property="og:[^>]*>\n/g, '').replace(/<meta name="twitter:[^>]*>\n/g, '')
    .replace(/<link rel="(canonical|alternate)"[^>]*>\n/g, '')
    .replace(/<script type="application\/ld\+json">[\s\S]*?<\/script>\n/, '')
    .replace(/<title>[^<]*<\/title>/, '<title>Aperçu interne — brief et carte</title>')
    .replace('<meta name="format-detection"', '<meta name="robots" content="noindex, nofollow, noarchive">\n<meta name="format-detection"')
    .replace('<main id="top">', `<main id="top">\n  <p style="margin:0;padding:.7rem 1rem;background:#2ad2c5;color:#071531;font:600 .85rem 'Space Grotesk',sans-serif;text-align:center">Aperçu interne · page temporaire, non référencée · <a href="#pulse" style="color:inherit">Carte</a> · <a href="#contact" style="color:inherit">Brief</a><br><span style="font-weight:500">Le brief n'envoie rien : résultat simulé · <a href="?envoi=ok#contact" style="color:inherit">envoi réussi</a> · <a href="?envoi=sature#contact" style="color:inherit">service saturé</a> · <a href="?envoi=erreur#contact" style="color:inherit">erreur</a></span></p>`);
  writeFileSync(join(out, demoFile), keepNames(demo));
}
console.log('built', Object.keys(L).join(','), demoFile || '');
