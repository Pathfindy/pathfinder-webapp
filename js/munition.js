/* v0.61.38: Munition und Grundreichweiten. Keine Änderung gespeicherter Basiswerte. */
(() => {
  'use strict';
  const TYPEN = Object.freeze({
    bolzen: {name:'Bolzen', menge:10, preis:0.1, gewicht:0.1},
    pfeil: {name:'Pfeil', menge:20, preis:0.05, gewicht:0.15},
    schleuderkugel: {name:'Schleuderkugel', menge:10, preis:0.01, gewicht:0.5},
    blasrohrnadel: {name:'Blasrohrnadel', menge:10, preis:0.05, gewicht:null},
    atlatl: {name:'Atlatlwurfpfeil', menge:1, preis:1, gewicht:2},
    pfeilroehre: {name:'Bambusschaftpfeil', menge:10, preis:0.1, gewicht:0.05},
    kestros: {name:'Kestroswurfpfeil', menge:10, preis:0.5, gewicht:0.5},
    repetierbolzen: {name:'Repetierarmbrustbolzen', menge:5, preis:0.2, gewicht:0.2},
    feuerwaffenkugel: {name:'Feuerwaffenkugel'},
    papierkartusche: {name:'Papierkartusche'},
    papierschrot: {name:'Papierkartusche mit Schrot'},
    blendkartusche: {name:'Blendkartusche'},
    schrot: {name:'Schrotkugeln'},
    streukartusche: {name:'Streukartusche'},
    metallpatrone: {name:'Patrone'},
    metallschrot: {name:'Schrotpatrone'},
    pulver: {name:'Schwarzpulver'}
  });
  const SCHADENSARTEN = Object.freeze({
    aufflammen:'Feuer', flammeninferno:'Feuer',
    frost:'Kälte', eisinferno:'Kälte',
    schock:'Elektrizität', blitzinferno:'Elektrizität',
    saeure:'Säure', saeureexplosion:'Säure'
  });
  const ELEMENT_GRUPPE = Object.freeze({
    aufflammen:'feuer', flammeninferno:'feuer',
    frost:'kaelte', eisinferno:'kaelte',
    schock:'blitz', blitzinferno:'blitz',
    saeure:'saeure', saeureexplosion:'saeure'
  });
  const MUNITIONSEIGENSCHAFTEN = Object.freeze([
    {id:'aufflammen', name:'Aufflammen', bonus:1, gruppe:'feuer'},
    {id:'frost', name:'Eis', bonus:1, gruppe:'kaelte'},
    {id:'schock', name:'Blitz', bonus:1, gruppe:'blitz'},
    {id:'saeure', name:'Säure', bonus:1, gruppe:'saeure'},
    {id:'flammeninferno', name:'Flammeninferno', bonus:2, gruppe:'feuer'},
    {id:'eisinferno', name:'Eisinferno', bonus:2, gruppe:'kaelte'},
    {id:'blitzinferno', name:'Blitzinferno', bonus:2, gruppe:'blitz'},
    {id:'saeureexplosion', name:'Säureexplosion', bonus:2, gruppe:'saeure'}
  ].sort((a,b)=>a.name.localeCompare(b.name,'de')));
  function norm(s) { return String(s||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase(); }
  function istWurfpfeil(x) {
    return !!x && (
      ['ark29-0493','ark29-0512'].includes(x.id) ||
      (!['atlatl','kestros'].includes(x.munitionsTyp) && /^(?:wuschu[- ]?)?wurfpfeil(?:$|[\s,(+])/i.test(String(x.name||'').trim()))
    );
  }
  function typMunition(x) {
    if (!x || typeof x!=='object' || istWurfpfeil(x)) return null;
    if (Object.hasOwn(TYPEN,x.munitionsTyp)) return x.munitionsTyp;
    const n=norm(x.name);
    // Spezifische magische Pfeile und Bolzen bleiben Munition, keine anlegbare Waffe.
    if (/(^|\W)bolzen(\W|$)|bolzen$/.test(n)) return 'bolzen';
    if (/(^|\W)pfeil(\W|$)|pfeil$/.test(n) && !/pfeilbrecherbogen/.test(n)) return 'pfeil';
    if (/(^|\W)schleuderkugel(n)?(\W|$)/.test(n)) return 'schleuderkugel';
    if (/(^|\W)blasrohrnadel(n)?(\W|$)/.test(n)) return 'blasrohrnadel';
    return null;
  }
  function typWaffe(x) {
    const n=norm(x?.name);
    if (!x || typMunition(x)) return null;
    if (Array.isArray(x.munitionsTypen62)) return x.munitionsTypen62[0]||null;
    if (/repetier(?:hand)?armbrust/.test(n)) return 'repetierbolzen';
    if (/armbrust/.test(n)) return 'bolzen';
    if (/(^|\W)atlatl(\W|$)/.test(n)) return 'atlatl';
    if (/(^|\W)kestros(\W|$)/.test(n)) return 'kestros';
    if (/pfeilrohre/.test(n)) return 'pfeilroehre';
    if (/(^|\W)bogen|langbogen|kurzbogen/.test(n)) return 'pfeil';
    if (/schleuder/.test(n)) return 'schleuderkugel';
    if (/blasrohr/.test(n)) return 'blasrohrnadel';
    return null;
  }
  function kompatibel(w,m) {
    const typ=typMunition(m);
    if(!typ || !typWaffe(w)) return false;
    return Array.isArray(w.munitionsTypen62)?w.munitionsTypen62.includes(typ):typWaffe(w)===typ;
  }
  function istGeschosswaffe(x) { return !!typWaffe(x); }
  function ziffer(x) {
    if (typeof x==='number') return Number.isFinite(x)?x:null;
    const m=String(x??'').replace(',','.').match(/^\s*([+-]?\d+(?:\.\d+)?)/);
    return m?Number(m[1]):null;
  }
  function reichweiteMeter(x) {
    const s=String(x?.waffenwerte?.Grundreichweite || '').replace(',','.');
    const m=s.match(/^\s*(\d+(?:\.\d+)?)\s*(m|ft|Fuß|Fuss)?\s*$/i);
    if (!m) return null;
    const wert=Number(m[1]);
    if (!Number.isFinite(wert)||wert<=0) return null;
    const distanz=(x?.magischeEigenschaften||[]).some(e=>e.id==='distanz') ? 2 : 1;
    return wert * (/^(ft|Fuß|Fuss)$/i.test(m[2]||'m') ? .3048 : 1) * distanz;
  }
  function verbesserung(x) {
    if (!x) return 0;
    const n=Number(x.munitionsKonfiguration?.bonus ?? x.verbesserungsbonus);
    if (Number.isInteger(n) && n>=0 && n<=5) return n;
    const a=ziffer(x.waffenwerte?.Angriffsbonus);
    if(a!==null && a>0) return Math.min(5,a);
    const match=String(x.name||'').match(/\+(\d)(?=\D|$)/);
    return match?Math.min(5,Number(match[1])):0;
  }
  function angriffsbonus(x) {
    const n=verbesserung(x);
    if(n>0)return n;
    const k=x?.munitionsKonfiguration;
    return k && (k.qualitaet==='Meisterarbeit' || k.material==='Adamant') ? 1 : 0;
  }
  function schadenHinweise(waffe,munition) {
    const alle=[...(waffe?.magischeEigenschaften||[]), ...(munition?.magischeEigenschaften||[])];
    const gruppen=new Set(), teile=[];
    for (const eig of alle) {
      const grp=ELEMENT_GRUPPE[eig?.id];
      if(!grp || gruppen.has(grp)) continue;
      gruppen.add(grp);
      teile.push(`+1W6 ${SCHADENSARTEN[eig.id]}`);
    }
    return teile;
  }
  function kritZusatz(waffe,munition,multiplikator) {
    const n=Math.max(0,Number(multiplikator||1)-1);
    if(!n)return [];
    const zaehler=new Map();
    const explosiv=new Set(['flammeninferno','eisinferno','blitzinferno','saeureexplosion']);
    for (const e of [...(waffe?.magischeEigenschaften||[]), ...(munition?.magischeEigenschaften||[])]){
      const gruppe=ELEMENT_GRUPPE[e?.id];
      if(!gruppe)continue;
      if(!zaehler.has(gruppe) || explosiv.has(e.id))zaehler.set(gruppe,e.id);
    }
    return [...zaehler.values()].filter(id=>explosiv.has(id))
      .map(id=>'+'+n+'W10 '+SCHADENSARTEN[id]+' (Explosion)');
  }
  function schadenModifikator(x) {
    return x?.munitionsKonfiguration?.material==='Alchemistensilber' && typMunition(x)!=='schleuderkugel' ? -1 : 0;
  }
  function konfiguriereMunition(basis,qualitaet,bonus,material,eigenschaftIds=[]) {
    const typ=typMunition(basis);
    if(!typ || !TYPEN[typ] || !String(basis?.id||'').startsWith('ark38-')) throw new Error('Unbekannte Grundmunition.');
    if(!['Normal','Meisterarbeit','Magisch'].includes(qualitaet)) throw new Error('Ungültige Qualität.');
    if(!['Standardmaterial','Kaltes Eisen','Alchemistensilber','Adamant'].includes(material)) throw new Error('Ungültiges Material.');
    const magisch=qualitaet==='Magisch', mw=magisch || qualitaet==='Meisterarbeit' || material==='Adamant';
    const n=magisch?Number(bonus):0;
    if(magisch && (!Number.isInteger(n)||n<1||n>5)) throw new Error('Magischer Bonus muss +1 bis +5 betragen.');
    if(!magisch && eigenschaftIds.length) throw new Error('Eigenschaften erfordern magische Qualität.');
    const idSet=new Set(eigenschaftIds);
    if(idSet.size!==eigenschaftIds.length || [...idSet].some(id=>!MUNITIONSEIGENSCHAFTEN.some(e=>e.id===id))) throw new Error('Ungültige Eigenschaftsauswahl.');
    const auswahl=MUNITIONSEIGENSCHAFTEN.filter(e=>idSet.has(e.id));
    if(new Set(auswahl.map(e=>e.gruppe)).size!==auswahl.length) throw new Error('Nur eine Eigenschaft pro Element.');
    const gesamt=n+auswahl.reduce((s,e)=>s+e.bonus,0);
    if(gesamt>10) throw new Error('Maximaler effektiver Bonus ist +10.');
    let preis=TYPEN[typ].preis;
    if(material==='Kaltes Eisen') preis*=2;
    if(material==='Alchemistensilber') preis+=2;
    if(material==='Adamant') preis+=60;
    // Meisterarbeitskosten 300 GM / 50 Stück; Magie 2000 GM × Bonus² / 50 Stück.
    // Adamantmunition ist bereits von Meisterarbeitsqualität; kein doppelter Aufschlag.
    if(mw && material!=='Adamant') preis+=6;
    if(magisch)preis+=40*gesamt*gesamt;
    if(magisch&&material==='Kaltes Eisen') preis+=40; // +2000 GM / 50 Stück bei erster Verzauberung.
    const beschriftung=(material==='Standardmaterial'?'':material+' – ')+basis.name+
      (magisch?' +'+n:mw?' (Meisterarbeit)':'')+
      (auswahl.length?' ('+auswahl.map(e=>e.name).join(', ')+')':'');
    return {...basis,name:beschriftung,kategorie:'Munition',preis_gm:Math.round(preis*10000)/10000,
      preis_original:preis.toLocaleString('de-DE',{maximumFractionDigits:4})+' GM / Stück',
      gewicht: TYPEN[typ].gewicht===null?'–':TYPEN[typ].gewicht.toLocaleString('de-DE')+' Pfd. / Stück',
      einzelgewicht_pfd:TYPEN[typ].gewicht, munitionsTyp:typ,
      munitionsKonfiguration:{qualitaet,bonus:n,material,eigenschaften:eigenschaftIds},
      magischeEigenschaften:auswahl.map(e=>({...e,hinweis:'+1W6 '+SCHADENSARTEN[e.id]+' bei Treffer (nicht bei Krit. multipliziert).'})),
      erschaffungskosten_gm: magisch? Math.round((preis - TYPEN[typ].preis)*.5*10000)/10000 : null,
      beschreibung:basis.beschreibung};
  }
  window.PF_MUNITION=Object.freeze({istWurfpfeil,typen:TYPEN,typMunition,typWaffe,kompatibel,istGeschosswaffe,
    reichweiteMeter,verbesserung,angriffsbonus,schadenHinweise,kritZusatz,schadenModifikator,
    eigenschaften:MUNITIONSEIGENSCHAFTEN,konfiguriereMunition});
})();

