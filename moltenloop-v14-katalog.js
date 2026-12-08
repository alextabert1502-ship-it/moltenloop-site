/* MoltenLoop V14.4 – uses the existing V12 design; no duplicate inquiry form. */
(() => {
  'use strict';
  const base = 'https://kalkulator.moltenloop.de/';
  const original = 'https://cdn.jsdelivr.net/gh/alextabert1502-ship-it/moltenloop-site@a795d30/moltenloop-v12-favicon.js';
  const extract = source => {
    const match = source.match(/\bhtml\s*=\s*("(?:\\[\s\S]|[^"\\])*")/);
    if (!match) throw new Error('V12 HTML not found');
    return JSON.parse(match[1]);
  };
  function update(html) {
    const doc = new DOMParser().parseFromString(html, 'text/html');
    const form = doc.querySelector('#ml-request');
    const contact = doc.querySelector('#kontakt');
    const calc = doc.querySelector('#kalkulator');
    if (!form || !contact || !calc) throw new Error('V12 sections missing');
    // Remove the obsolete script BEFORE mounting the page, so it cannot submit to the old endpoint.
    for (const script of doc.querySelectorAll('script')) {
      if (script.textContent.includes('ml-request') && script.textContent.includes('rq-start')) script.remove();
    }
    const intro = contact.querySelector('.intro');
    if (intro) intro.textContent = 'Wähle dein Modell, berechne eine erste Preisindikation und sende deine Anfrage direkt über unseren Kundenkalkulator. Wir prüfen dein Projekt und schicken dir den endgültigen Preis mit Zahlungslink.';
    const eyebrow = contact.querySelector('.eyebrow');
    if (eyebrow) eyebrow.textContent = 'MoltenLoop / Individuelle 3D-Druckanfragen';
    const panel = doc.createElement('div');
    panel.className = 'rq';
    panel.innerHTML = '<div class="eyebrow">PrintCalc / Anfrage &amp; Bestellung</div><h3>Dein Projekt beginnt hier.</h3><p>Modell importieren, Wunschfarbe und Stückzahl auswählen, Preis berechnen und unverbindlich anfragen.</p><a class="btn" href="'+base+'">3D-Druck konfigurieren ↗</a><p class="rq-small">Du erhältst nach unserer Prüfung den endgültigen Preis und entscheidest erst dann über die Bestellung.</p><a class="btn alt" href="mailto:service@moltenloop.de">Allgemeine Fragen per E-Mail</a>';
    form.replaceWith(panel);
    const cp = calc.querySelector('p');
    if(cp) cp.textContent='Berechne eine unverbindliche Preisindikation und sende deine Druckanfrage direkt an MoltenLoop.';
    // Open the existing calculator in the same tab; no iframe / cross-origin Turnstile changes.
    for (const a of doc.querySelectorAll('a[href]')) {
      let u; try { u = new URL(a.getAttribute('href'), 'https://moltenloop.de/'); } catch { continue; }
      if (u.origin === new URL(base).origin && u.pathname === '/') {
        a.href=base; a.removeAttribute('target');
        if (calc.contains(a)) a.textContent='Preis berechnen & anfragen ↗';
      }
      if (a.getAttribute('href') === '#kontakt' && !contact.contains(a)) {
        if (/anfrag|projekt|druck/i.test(a.textContent)) {a.href=base; a.removeAttribute('target');}
      }
    }
    // Remove decorative, non-interactive badges without touching status indicators.
    for (const el of doc.querySelectorAll('span,li,div,p')) {
      if (el.children.length === 0 && /^für deinen alltag[.!]?$/i.test(el.textContent.trim())) {
        const group = el.closest('.badges,.pills,.chips,.tags,.hero-badges,.hero-tags,.hero-pills');
        if (group) group.remove();
        else if (el.parentElement && [...el.parentElement.children].every(x => x.tagName === el.tagName && !x.querySelector('a,button,input') && x.textContent.trim().length < 65) && el.parentElement.children.length > 1) el.parentElement.remove();
        else el.remove();
      }
    }
    // One clear route for first-time customers; MakerWorld is an external model catalogue.
    panel.innerHTML = '<div class="eyebrow">PrintCalc / Anfrage &amp; Bestellung</div><h3>Dein Wunschmodell in drei Schritten.</h3><ol style="padding-left:1.4em;line-height:1.7"><li>Entdecke 3D-Modelle auf MakerWorld und öffne dein Wunschmodell.</li><li>Kopiere die Adresse der Modellseite aus deinem Browser.</li><li>Füge den Link in unseren Kalkulator ein, wähle Farbe und Stückzahl und sende deine Anfrage.</li></ol><div style="display:flex;flex-wrap:wrap;gap:12px"><a class="btn alt" href="https://makerworld.com/de" target="_blank" rel="noopener noreferrer">1. Modellkatalog öffnen ↗</a><a class="btn" href="'+base+'">2. Zum Kalkulator ↗</a></div><p class="rq-small">MakerWorld ist eine externe Plattform. Ob ein Modell gedruckt und verkauft werden darf, prüfen wir bei deiner Anfrage. Du erhältst nach unserer Prüfung den endgültigen Preis.</p><a class="btn alt" href="mailto:service@moltenloop.de">Allgemeine Fragen per E-Mail</a>';
    // Keep only the customer entry in #kontakt; remove the duplicate pricing block.
    if (!calc.contains(contact) && !contact.contains(calc)) {
      calc.remove();
      for (const a of doc.querySelectorAll('a[href="#kalkulator"]')) a.setAttribute('href','#kontakt');
    } else { throw new Error('Unexpected nested calculator sections'); }
    // Preserve the main site's privacy/consent controls and replace obsolete form-specific descriptions.
    const privacy = doc.querySelector('#ml-privacy-details');
    if (privacy) {
      const headings = [...privacy.querySelectorAll('h3')];
      for (const [prefix,copy] of [
        ['5.','Für Druckanfragen und Bestellungen nutzen wir den separaten MoltenLoop Kundenkalkulator. Informationen zu den dort verarbeiteten Kontakt-, Adress-, Auftrags- und Zahlungsdaten sowie den eingesetzten Diensten findest du in den Datenschutzhinweisen des Kalkulators. Allgemeine E-Mail-Anfragen bearbeiten wir zur Vertragsvorbereitung oder zur Beantwortung deiner Nachricht.'],
        ['6.','Die Sicherheitsprüfung für Druckanfragen findet im Kundenkalkulator statt. Auf dieser Hauptseite wird kein separates Anfrageformular mehr betrieben.'],
        ['10.','Die Pflichtangaben für Druckanfragen werden im Kundenkalkulator erläutert. Die Twitch-Einwilligung ist freiwillig und für eine Anfrage nicht erforderlich.']
      ]) {
        const h=headings.find(x=>x.textContent.trim().startsWith(prefix)); if(!h)continue;
        let n=h.nextElementSibling; while(n&&n.tagName!=='H3'){const next=n.nextElementSibling;n.remove();n=next;}
        const p=doc.createElement('p');p.textContent=copy+' ';h.after(p);
        if(prefix==='5.') {const a=doc.createElement('a');a.href=base+'datenschutz.html';a.textContent='Datenschutz im Kundenkalkulator';p.append(a);}
      }
    }
    const imprint = doc.querySelector('#ml-impressum-details a[href="#kontakt"]');
    if(imprint){imprint.href=base;imprint.textContent='Kundenkalkulator / Druckanfragen';}
    const consent = doc.querySelector('#ml-consent-detail p');
    if(consent) consent.textContent='Notwendige Funktionen: Website und Live-Status.';
    const footer=doc.querySelector('footer .wrap')||doc.querySelector('footer');
    if(footer) for(const [name,path] of [['Bestellbedingungen','bestellbedingungen.html'],['Widerrufsbelehrung','widerruf.html'],['Vertrag widerrufen','vertrag-widerrufen.html']]){const a=doc.createElement('a');a.href=base+path;a.textContent=name;footer.append(a);}
    // Compact footer: preserve the original legal details and consent handlers/IDs.
    const foot = doc.querySelector('footer');
    const wrap = foot?.querySelector('.wrap');
    if (foot && wrap) {
      foot.id = 'ml-clean-footer';
      const brand = doc.createElement('div'); brand.className = 'ml-footer-brand';
      const nav = doc.createElement('nav'); nav.className = 'ml-footer-nav'; nav.setAttribute('aria-label','Rechtliches und Einstellungen');
      for (const child of [...wrap.children]) {
        if (child.tagName === 'SPAN' || (child.tagName === 'A' && child.getAttribute('href')?.startsWith('mailto:'))) brand.append(child);
        else nav.append(child);
      }
      wrap.append(brand,nav);
      const legal = doc.createElement('div'); legal.className = 'ml-footer-legal';
      for (const id of ['impressum','ml-privacy']) {
        const section = doc.getElementById(id);
        if (section && section !== foot && !section.contains(foot)) legal.append(section);
      }
      foot.prepend(legal);
      const css = doc.createElement('style'); css.textContent = `
        #ml-clean-footer {padding: 0 !important; border-top: 1px solid #29342e; background: #080b09;}
        #ml-clean-footer > .wrap {display:grid !important; grid-template-columns:minmax(180px,1fr) minmax(0,2fr); align-items:center; gap:24px 48px; padding:32px 0 !important;}
        #ml-clean-footer .ml-footer-brand {display:flex; flex-direction:column; gap:7px; font-size:12px;}
        #ml-clean-footer .ml-footer-brand > span:first-child {font-weight:600; color:#e4e9e5;}
        #ml-clean-footer .ml-footer-nav {display:flex; flex-wrap:wrap; justify-content:flex-end; align-items:center; gap:12px 22px; font-size:12px;}
        #ml-clean-footer .ml-footer-nav a, #ml-clean-footer .ml-footer-nav button {font:inherit !important; color:#b5c1b9 !important; background:transparent !important; border:0 !important; padding:0 !important; margin:0 !important; min-height:0 !important; text-decoration:none; cursor:pointer;}
        #ml-clean-footer .ml-footer-nav a:hover, #ml-clean-footer .ml-footer-nav button:hover {color:#fff !important; text-decoration:underline;}
        #ml-clean-footer .ml-footer-nav :focus-visible {outline:2px solid #9bc7a8; outline-offset:4px;}
        #ml-clean-footer .ml-footer-legal > section {max-width:1300px; margin:0 auto !important; padding:24px 4vw !important; border:0 !important;}
        #ml-clean-footer .ml-footer-legal > section:not(:has(details[open])) {display:none !important;}
        @media(max-width:760px){#ml-clean-footer > .wrap {grid-template-columns:1fr; gap:22px; padding:24px 0 !important;} #ml-clean-footer .ml-footer-nav {justify-content:flex-start; gap:14px 20px;}}
      `;
      doc.head.append(css);
    }
    // Remove the misleading, non-clickable product catalogue entirely.
    const names = new Set(['home & living','everyday objects','custom prints']);
    const headings = [...doc.querySelectorAll('h2,h3,h4,h5,strong')].filter(e => names.has(e.textContent.trim().toLowerCase()));
    const sections = new Set(headings.map(e => e.closest('section')).filter(e => e && e !== contact && !e.contains(contact)));
    for (const section of sections) {
      const count = headings.filter(e => section.contains(e)).length;
      if (count >= 2 || section.id === 'produkte') {
        const id = section.id;
        if(id) for(const a of doc.querySelectorAll('a[href]')) if(a.getAttribute('href') === '#'+id) { a.href='https://makerworld.com/de'; a.target='_blank'; a.rel='noopener noreferrer'; a.textContent='Modellkatalog'; }
        section.remove();
      }
    }
    for(const heading of headings) {
      if(!heading.isConnected) continue;
      let card=heading.closest('article,.card,.product-card,.category-card');
      if(!card) {card=heading.parentElement; while(card.parentElement && !card.querySelector('svg,img') && card.parentElement.querySelectorAll('h2,h3,h4,h5').length <= 1) card=card.parentElement;}
      if(card && card !== doc.body && card !== contact && !card.contains(contact)) card.remove();
    }
    for(const a of doc.querySelectorAll('a[href]')) {
      if(a.textContent.trim().toLowerCase()==='produkte') {a.href='https://makerworld.com/de';a.target='_blank';a.rel='noopener noreferrer';a.textContent='Modellkatalog';}
    }
    const plain = doc.createElement('style'); plain.textContent = `
      .rq {background:transparent !important; border:0 !important; box-shadow:none !important; padding:0 !important; cursor:default !important;}
      .rq:hover {transform:none !important; box-shadow:none !important;}
      .rq ol {margin:16px 0 24px;}
      .rq .btn {cursor:pointer !important;}
      .badge:not(a):not(button), .pill:not(a):not(button), .chip:not(a):not(button), .tag:not(a):not(button) {cursor:default !important; box-shadow:none !important; transform:none !important;}
    `; doc.head.append(plain);

    // Mobile Twitch fallback; leave existing consent and desktop player untouched.
    const twitchFix = doc.createElement('script');
    twitchFix.textContent = `(${function(){
      const narrow = window.matchMedia('(max-width: 600px)');
      const links = [...document.querySelectorAll('a[href]')];
      const channelLink = links.find(a => /^https?:\/\/(www\.)?twitch\.tv\/[a-z0-9_]+\/?(?:[?#].*)?$/i.test(a.href));
      const channelUrl = channelLink ? channelLink.href : 'https://www.twitch.tv/LXonAIRs';
      const isPlayer = f => /(?:player|embed)\.twitch\.tv/i.test(f.getAttribute('src') || f.getAttribute('data-src') || '');
      function refresh(){
        const frames = [...document.querySelectorAll('iframe')].filter(isPlayer);
        let fallback = document.getElementById('ml-twitch-mobile-fallback');
        if(!fallback){
          const anchor = frames[0] || channelLink;
          const section = anchor?.closest('section') || [...document.querySelectorAll('section')].find(x => /twitch|livestream/i.test(x.querySelector('h2,h3')?.textContent || ''));
          if(!anchor && !section)return;
          fallback = document.createElement('div'); fallback.id='ml-twitch-mobile-fallback';
          fallback.style.cssText='margin:16px 0;line-height:1.6';
          const a = document.createElement('a'); a.className='btn alt'; a.href=channelUrl; a.target='_blank'; a.rel='noopener noreferrer'; a.textContent='Livestream auf Twitch ansehen ↗';
          const note = document.createElement('p'); note.style.cssText='font-size:13px;margin:8px 0;color:inherit;opacity:.85'; note.textContent='Auf kleinen Bildschirmen öffnet sich der Stream direkt bei Twitch.';
          fallback.append(a,note);
          if(section)section.append(fallback); else anchor.after(fallback);
        }
        fallback.hidden=!narrow.matches;
        if(narrow.matches) for(const frame of frames){
          // Never leave an undersized Twitch player running invisibly.
          frame.remove();
        }
      }
      const start=()=>{refresh();new MutationObserver(refresh).observe(document.body,{childList:true,subtree:true});};
      if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start,{once:true});else start();
      narrow.addEventListener?.('change',()=>location.reload());
    }.toString()})();`;
    doc.body.append(twitchFix);
    return '<!doctype html>\n'+doc.documentElement.outerHTML;
  }
  async function mount(){
    try {
      const response=await fetch(original,{cache:'no-cache',credentials:'omit'});
      if(!response.ok)throw new Error('V12 HTTP '+response.status);
      const html=update(extract(await response.text()));
      document.open();document.write(html);document.close();
    } catch(error) {
      console.error('MoltenLoop V14.4:',error);
      const a=document.createElement('a');a.href=base;a.textContent='MoltenLoop – Kundenkalkulator öffnen';
      a.style.cssText='display:block;background:#111;color:#fff;padding:20px;text-align:center;font:600 16px system-ui';
      document.body.prepend(a);
    }
  }
  if(document.readyState==='complete')mount();else window.addEventListener('load',mount,{once:true});
})();
