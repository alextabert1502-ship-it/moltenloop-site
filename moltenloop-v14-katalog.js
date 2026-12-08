/* MoltenLoop V14 – uses the existing V12 design; no duplicate inquiry form. */
(() => {
  'use strict';
  const base = 'https://kalkulator.moltenloop.de/';
  const original = 'https://cdn.jsdelivr.net/gh/alextabert1502-ship-it/moltenloop-site@main/moltenloop-v12-favicon.js';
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
    if(cp) cp.textContent='Noch kein Modell? Durchstöbere den Modellkatalog auf MakerWorld. Kopiere anschließend den Link deines Wunschmodells in den Kalkulator.';
    const catalogue = doc.createElement('a'); catalogue.className='btn alt'; catalogue.href='https://makerworld.com/de'; catalogue.target='_blank'; catalogue.rel='noopener noreferrer'; catalogue.textContent='Modellkatalog entdecken ↗';
    const calcButton = calc.querySelector('a[href="'+base+'"]'); if(calcButton) calcButton.before(catalogue); else if(cp) cp.after(catalogue);
    // Remove redundant pricing section only when identified by its heading and distinct from the main entry.
    for(const heading of doc.querySelectorAll('h2,h3')) {
      if(/^was kostet ein druck[?]?$/i.test(heading.textContent.trim())) {
        const section=heading.closest('section');
        if(section && section!==contact && section!==calc && !section.contains(contact) && !section.contains(calc)) {
          const id=section.id; section.remove(); if(id) for(const a of doc.querySelectorAll('a[href]')) if(a.getAttribute('href')==='#'+id) a.setAttribute('href','#kontakt');
        }
      }
    }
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
    return '<!doctype html>\n'+doc.documentElement.outerHTML;
  }
  async function mount(){
    try {
      const response=await fetch(original,{cache:'no-cache',credentials:'omit'});
      if(!response.ok)throw new Error('V12 HTTP '+response.status);
      const html=update(extract(await response.text()));
      document.open();document.write(html);document.close();
    } catch(error) {
      console.error('MoltenLoop V14:',error);
      const a=document.createElement('a');a.href=base;a.textContent='MoltenLoop – Kundenkalkulator öffnen';
      a.style.cssText='display:block;background:#111;color:#fff;padding:20px;text-align:center;font:600 16px system-ui';
      document.body.prepend(a);
    }
  }
  if(document.readyState==='complete')mount();else window.addEventListener('load',mount,{once:true});
})();
