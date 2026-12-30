(() => {
  'use strict';
  // Ausrüstungskompendium 0.61.39 – Silhouetten und grafische Ausrüstungsplätze.
  const btn = document.getElementById('btnAusruestung');
  const root = document.getElementById('ausruestungInhalt');
  if (!btn || !root) return;

  let gegenstaende = [];
  let katalogBasis;
  const KATALOG_KEY = 'pf-ausruestung-katalog';
  const eigeneVorlage = x => x?.eigen === true && !x.dynamischerTrank45 &&
    !x.dynamischeSchriftrolle46 && !x.dynamischerZauberstab48;
  const korrigiereName = x => x && /krieghammer/i.test(x.name || '')
    ? {...x,name:x.name.replace(/Krieghammer/gi,'Kriegshammer')} : x;

  const normalisiereVorKatalog = normalisiereCharakter;
  normalisiereCharakter = function (charakter) {
    const basis = normalisiereVorKatalog(charakter);
    basis.ausruestung = basis.ausruestung.map(e => e?.gegenstand
      ? {...e,gegenstand:korrigiereName(e.gegenstand)} : e);
    return basis;
  };

  function katalogEintraege() {
    const werte = ladeJson(KATALOG_KEY,[]);
    return new Map((Array.isArray(werte)?werte:[]).filter(x=>x && typeof x.id==='string' && typeof x.name==='string').map(x=>[x.id,x]));
  }

  function migriereEigeneVorlagen() {
    const eintraege = katalogEintraege();
    let neu = false;
    for (const charakter of charaktere) {
      for (const {gegenstand:x} of (charakter.ausruestung || []).filter(Boolean)) {
        if (!eigeneVorlage(x) || !x.id || eintraege.has(x.id)) continue;
        eintraege.set(x.id,korrigiereName(x));
        neu = true;
      }
    }
    if (neu) speichereJson(KATALOG_KEY,[...eintraege.values()]);
    return eintraege;
  }

  const FEUERBALL_ID = 'ak-0274', BEUTEL_ID = 'ak-0640';
  const ROEMISCH = ['I','II','III','IV','V','VI','VII'];
  const FEUERBALL_TYPEN = [
    {5:1,3:2},{6:1,4:2,2:2},{7:1,5:2,3:4},{8:1,6:2,4:2,2:4},
    {9:1,7:2,5:2,3:2},{10:1,8:2,6:2,4:4},{10:1,9:2,7:2,5:2,3:2}
  ];
  const BEUTEL_TYPEN = [[15,250,2500],[25,500,5000],[35,1000,7400],[60,1500,10000]];

  const KREATURENTYPEN = ['Aberrationen','Tiere','Konstrukte','Drachen','Feenwesen','Magische Bestien',
    'Monströse Humanoide','Schlicke','Pflanzen','Untote','Ungeziefer'];
  const HUMANOIDE = ['Aquatisch','Zwerg','Elf','Riese','Gnoll','Gnom','Goblinoider','Halbling','Mensch','Reptil','Ork'];
  const EXTERNE = ['Luft','Chaos','Erde','Böses','Feuer','Gutes','Ordnung','Wasser'];
  const TODESZIELE = [...KREATURENTYPEN,...HUMANOIDE.map(x=>'Humanoide · '+x),...EXTERNE.map(x=>'Externare · '+x)]
    .sort((a,b)=>a.localeCompare(b,'de'));

  function kreaturenauswahl(el,freierUntertyp) {
    const label=text('label','Kreaturentyp oder Untertyp','ausr-konfig-feld');
    const select=document.createElement('select');
    select.append(new Option('Bitte auswählen',''),...TODESZIELE.map(z=>new Option(z,z)));
    if(freierUntertyp)select.append(new Option('Humanoide · anderer Untertyp','Humanoide'),new Option('Externare · anderer Untertyp','Externe'));
    const untertyp=document.createElement('input');
    untertyp.placeholder='Untertyp';untertyp.setAttribute('aria-label','Untertyp');untertyp.maxLength=60;
    const eigenerTyp=()=>['Humanoide','Externare'].includes(select.value);
    const aktualisiere=()=>{untertyp.hidden=!eigenerTyp();};
    select.addEventListener('change',aktualisiere);aktualisiere();
    label.append(select,untertyp);el.append(label);
    return {label,select,untertyp,wert:()=>eigenerTyp()?(untertyp.value.trim()?select.value+' · '+untertyp.value.trim():''):select.value};
  }

  function todespfeilKonfigurieren(x,c) {
    const d=dialog(), el=d.querySelector('#ausruestungPergamentText625');
    el.replaceChildren(text('h2','Todespfeil konfigurieren'));
    const typ=document.createElement('select');
    typ.setAttribute('aria-label','Ausführung');
    typ.append(new Option('Todespfeil','normal'),new Option('Mächtiger Todespfeil','maechtig'));
    el.append(typ);
    const ziel=kreaturenauswahl(el,false);
    const info=text('p','');
    el.append(info);
    const b=aktion('Zur Ausrüstung hinzufügen',()=>{
      const kreatur=ziel.wert();
      if(!kreatur || !c) return;
      const maechtig=typ.value==='maechtig';
      const preis_gm=maechtig?4057:2282;
      const g={...x,name:(maechtig?'Mächtiger Todespfeil':'Todespfeil')+' ('+kreatur+')',
        preis_gm,preis_original:format(preis_gm)+' GM',erschaffungskosten_gm:maechtig?2032:1144,
        munitionsTyp:'pfeil',verbesserungsbonus:1,todespfeil:{kreatur,sg:maechtig?23:20,schaden:maechtig?100:50}};
      if(inventarAendern(c.id,l=>[...l,{id:neueCharakterId(),grundId:x.id,gegenstand:g,anzahl:1,
        angelegt:false,belegtePlaetze:[],angriffe:[],boni:[]}])) d.close();
    });
    function aktualisieren(){
      const maechtig=typ.value==='maechtig';
      info.textContent=maechtig?'4.057 GM · Zähigkeit SG 23 · 100 Schaden bei Fehlschlag':'2.282 GM · Zähigkeit SG 20 · 50 Schaden bei Fehlschlag';
      b.disabled=!ziel.wert() || !c || !charakterSpeicherBereit;
    }
    typ.onchange=ziel.select.onchange=aktualisieren;
    el.append(b);aktualisieren();if(!d.open)d.showModal();
  }

  function sondergegenstandKatalog(x) {
    if(x.id==='ak-1027') {
      const {pruefstatus,...basis}=x;
      return {...basis,name_en:x.name_en||'Slaying Arrow',ausruestungsplatz:'Keiner',munitionsTyp:'pfeil',
        gewicht:'0,1 Pfd.',zs:13,aura:'Starke Nekromantie',beschreibung:'Magischer +1-Pfeil gegen einen beim Kauf gewählten Kreaturentyp oder Untertyp. Bei einem Treffer gegen das Ziel entscheidet ein Zähigkeitswurf über den Zusatzschaden. Dieser Wurf gilt auch für Untote und Konstrukte. Bei lebenden Kreaturen zählt der Zusatzschaden als Todeseffekt.',
        erschaffungsvoraussetzungen:'Magische Waffen und Rüstungen herstellen, Finger des Todes (mächtige Ausführung: erhöht)'};
    }
    if (x.id !== FEUERBALL_ID && x.id !== BEUTEL_ID) return x;
    const halskette = x.id === FEUERBALL_ID;
    const voraus = halskette ? 'Wundersamen Gegenstand herstellen, Feuerball'
      : 'Wundersamen Gegenstand herstellen, Geheime Truhe';
    const beschreibung = halskette
      ? 'Der Träger kann eine Kugel lösen und bis zu 21 m weit werfen. Sie verursacht Feuerschaden entsprechend ihrer Stärke (Reflex SG 14 halbiert). Misslingt dem Träger ein Rettungswurf gegen magisches Feuer, muss die Kette mit +7 retten. Bei einem Fehlschlag detonieren alle übrigen Kugeln.'
      : 'Der extradimensionale Inhalt erhöht das Eigengewicht des Beutels nicht. Überlast oder Durchstechen kann den Beutel zerstören und den Inhalt unrettbar verlieren lassen.';
    const varianten = (halskette ? FEUERBALL_TYPEN : BEUTEL_TYPEN).map((daten,i)=>{
      const preis = halskette ? Object.entries(daten).reduce((sum,[w,n])=>sum+Number(w)*n*150,0) : daten[2];
      return {
        id:'typ-'+ROEMISCH[i].toLowerCase(),name:'Typ '+ROEMISCH[i],preis_gm:preis,
        gewicht:(halskette?1:daten[0])+' Pfd.',erschaffungskosten_gm:preis/2,
        erschaffungsvoraussetzungen:voraus,beschreibung,
        ...(halskette?{feuerballKugeln:daten}:{beutelKapazitaet:daten[1]})
      };
    });
    const {pruefstatus,...basis}=x;
    return {
      ...basis,ausruestungsplatz:'Keiner',name_en:halskette?'Necklace of Fireballs':'Bag of Holding',
      zs:x.zs ?? (halskette?10:9),aura:x.aura || (halskette?'Durchschnittlich Hervorrufung':'Durchschnittlich Beschwörung'),
      erschaffungsvoraussetzungen:x.erschaffungsvoraussetzungen || voraus,
      beschreibung:x.beschreibung || beschreibung,
      varianten62:x.varianten62?.length?x.varianten62:varianten
    };
  }

  function katalogAufbauen(eintraege = migriereEigeneVorlagen()) {
    const liste = new Map(katalogBasis.gegenstaende.map(x=>[x.id,korrigiereName(x)]));
    for (const [id,x] of eintraege) liste.set(id,korrigiereName(x));
    gegenstaende = [...liste.values()].filter(x=>x.id!=="ark29-0490").map(sondergegenstandKatalog);
    eigenschaftenAusDaten = gegenstaende.flatMap(x=>x.magischeKonfiguration62?[x.magischeKonfiguration62]:[]);
    inventarDaten = new Map([...(katalogBasis.archivierte_gegenstaende || []),...gegenstaende].map(x=>[x.id,x]));
  }

  function katalogSpeichern(x) {
    const eintraege = katalogEintraege();
    eintraege.set(x.id,korrigiereName(x));
    speichereJson(KATALOG_KEY,[...eintraege.values()]);
    if (katalogBasis) {
      katalogAufbauen(eintraege);
      trefferAktualisieren();
    }
  }
  let ladeversuch = null;
  let suchtext = '';
  const inventarKlappstatus = new Map();
  const norm = value => String(value ?? '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLocaleLowerCase('de');
  const format = value => (value === null || value === undefined || value === '') ? '–' :
    typeof value === 'number' ? new Intl.NumberFormat('de-DE').format(value) : String(value);

  // Nur Kompendium-Quellen; Seitenzahlen der jeweiligen Ausgabe getrennt halten.
  function quellenText(x) {
    const seite = v => v === null || v === undefined || v === '' ? '' : String(v);
    if(x.eigen) return x.quelle || 'Eigener Gegenstand';
    const de = seite(x.seite), en = seite(x.seite_en);
    return `ARK ${de ? 'S. ' + de : '(Seite offen)'} / Ultimate Equipment ${en ? 'p. ' + en : '(Seite offen)'}`;
  }

  function text(tag, content, className) {
    const e = document.createElement(tag);
    if (className) e.className = className;
    e.textContent = String(content ?? '');
    return e;
  }

  // Exakt die Pergament-Dialogklasse des vorhandenen Zauberlexikons wiederverwenden.
  function dialog() {
    let d = document.getElementById('ausruestungPergament625');
    if (d) return d;
    d = document.createElement('dialog');
    d.id = 'ausruestungPergament625';
    d.className = 'zauber-pergament-600 ausr-pergament';
    const inhalt = document.createElement('div');
    inhalt.className = 'zauber-pergament-inhalt-600';
    const schliessen = text('button', '✕', 'zauber-pergament-schliessen-600');
    schliessen.type = 'button';
    schliessen.setAttribute('aria-label', 'Gegenstandbeschreibung schließen');
    schliessen.addEventListener('click', () => d.close());
    inhalt.append(schliessen);
    const beschreibung = document.createElement('div');
    beschreibung.id = 'ausruestungPergamentText625';
    inhalt.append(beschreibung);
    d.append(inhalt);
    d.addEventListener('click', e => { if (e.target === d) d.close(); });
    document.body.append(d);
    return d;
  }

  function inventarAendern(id, fn) {
    const c = aktiverCharakter();
    if (!c || c.id !== id || !charakterSpeicherBereit) { alert('Kein sicher geladener Charakter ausgewählt.'); return false; }
    const alt = c.ausruestung;
    c.ausruestung = fn(Array.isArray(alt) ? alt : []);
    if (!speichereCharaktere()) { c.ausruestung = alt; alert('Änderung konnte nicht sicher gespeichert werden.'); return false; }
    // Werte und Angriffe sofort aktualisieren; gespeicherte Basiswerte bleiben unverändert.
    // Der globale Ansichts-Wrapper aktualisiert auch das Inventar (nur einmal rendern).
    if (typeof window.aktualisiereAlleAnsichten === 'function') window.aktualisiereAlleAnsichten();
    else inventarRendern();
    return true;
  }
  function aktion(label, fn) {
    const b = text('button', label, 'ausr-inv-aktion'); b.type = 'button'; b.addEventListener('click', fn); return b;
  }
  const koerperplaetze = ['Kopf','Stirn','Augen','Hals','Schultern','Brust','Körper','Rüstung','Handgelenke','Hände','Gürtel','Füße','Ring links','Ring rechts','Schild'];
  const istWurfpfeil = x => !!window.PF_MUNITION?.istWurfpfeil(x);
  const istMunition = x => !!window.PF_MUNITION?.typMunition(x);
  const istWaffe = x => !istMunition(x) && /^(Gewöhnliche|Magische) Waffe$/.test(x.kategorie || '');
  function rune(b, datei) {
    b.classList.add('rune-action-icon','ausr-rune');
    const img = document.createElement('img'); img.src='assets/runes/'+datei+'.png?v=06127'; img.alt=''; b.replaceChildren(img); return b;
  }
  const istFaustamulett=x=>window.PF_AUSR?.profilFuer(x)?.typ==='faeuste';
  function faustZuweisen(c,e){
    const d=dialog(),el=d.querySelector('#ausruestungPergamentText625');
    el.replaceChildren(text('h2',e.gegenstand.name),text('p','Nur waffenlose Angriffe und natürliche Waffen auswählen.'));
    const ziele=new Set(e.angriffe||[]);
    for(const z of EFFEKT_ANGRIFFSZIELE){const b=aktion(z,()=>{ziele.has(z)?ziele.delete(z):ziele.add(z);b.classList.toggle('ausr-belegt',ziele.has(z));b.setAttribute('aria-pressed',String(ziele.has(z)));});b.classList.toggle('ausr-belegt',ziele.has(z));b.setAttribute('aria-pressed',String(ziele.has(z)));el.append(b);}
    el.append(aktion('Bestätigen',()=>{if(inventarAendern(c.id,l=>l.map(v=>v.id===e.id?{...v,angriffe:[...ziele]}:v)))d.close();}));if(!d.open)d.showModal();
  }
  function eigenerGegenstand(c,e=null){
    const d=dialog(),el=d.querySelector('#ausruestungPergamentText625'),x=e?.gegenstand||{};
    el.replaceChildren(text('h2',e?'Gegenstand bearbeiten':'Gegenstand erschaffen'));
    const form=document.createElement('form');el.append(form);
    const feld=(label,key,typ='text',opts=null)=>{const l=text('label',label,'ausr-eigen-feld');const i=document.createElement(opts?'select':typ==='textarea'?'textarea':'input');if(opts){for(const v of opts){const o=text('option',v);o.value=v;i.append(o);}}else if(typ!=='textarea')i.type=typ;i.value=x[key]??(opts?opts[0]:'');l.append(i);form.append(l);return i;};
    const name=feld('Name','name');name.required=true;
    const en=feld('Englischer Name','name_en');
    const kat=feld('Kategorie','kategorie','text',['Wundersamer Gegenstand','Magische Waffe','Gewöhnliche Waffe','Magische Rüstung','Gewöhnliche Rüstung','Magischer Schild','Gewöhnlicher Schild','Ring','Trank','Schriftrolle','Zauberstab','Zauberstecken','Zauberrute','Abenteurer-Ausrüstung']);
    const slot=feld('Platz','ausruestungsplatz','text',['',...koerperplaetze.filter(v=>!v.startsWith('Ring'))]);
    const preis=feld('Preis (GM)','preis_gm','number'),gewicht=feld('Gewicht (Pfd.)','einzelgewicht_pfd','number'),zs=feld('ZS','zs','number'),kosten=feld('Erschaf. Kosten (GM)','erschaffungskosten_gm','number');
    for(const i of [preis,gewicht,zs,kosten]){i.min='0';i.step='any';}
    const quelle=feld('Quelle','quelle'),aura=feld('Aura','aura'),voraus=feld('Erschaf. Voraus.','erschaffungsvoraussetzungen','textarea'),beschreibung=feld('Beschreibung','beschreibung','textarea');
    form.append(text('h3','Boni und Modifikatoren'));const rows=[];
    const bonusZeile=(b={})=>{
      const row=document.createElement('div');row.className='ausr-eigen-bonus';
      const select=(label,opts,val)=>{const l=text('label',label,'ausr-eigen-feld');const i=document.createElement('select');i.append(...erzeugeOptionen(opts,val));if(val!=null&&!opts.some(v=>String(v)===String(val))){const o=text('option',String(val));o.value=String(val);i.append(o);i.value=String(val);}l.append(i);row.append(l);return i;};
      const ziel=select('Ziel',bonusZiele(),b.ziel),art=select('Bonusart',window.PF_EFFEKT_BONUSARTEN||PF_BONUSARTEN,b.bonusart?normalisiereBonusart(b.bonusart):undefined);
      const quelle=select('Wertquelle',['fest','attributmod','klassenstufe'],b.wertQuelle||'fest');
      ['Fest','Attribut-Mod.','Klassenstufe'].forEach((v,i)=>quelle.options[i].textContent=v);
      const wert=select('Wert',PF_BONUSWERTE,b.wert??1);
      const attribut=select('Attribut',['ST','GE','KO','IN','WE','CH'],b.attributQuelle||'CH');
      const klasse=select('Klasse',PF_KLASSEN,b.klassenQuelle||PF_KLASSEN[0]);
      const update=()=>{wert.parentElement.hidden=quelle.value!=='fest';attribut.parentElement.hidden=quelle.value!=='attributmod';klasse.parentElement.hidden=quelle.value!=='klassenstufe';};quelle.addEventListener('change',update);update();
      const r={row,ziel,art,wert,quelle,attribut,klasse};rows.push(r);row.append(aktion('Entfernen',()=>{rows.splice(rows.indexOf(r),1);row.remove();}));form.insertBefore(row,add);
    };
    const add=aktion('Bonus / Malus hinzufügen',()=>bonusZeile());form.append(add);for(const b of x.eigeneBoni||[])bonusZeile(b);
    const save=text('button','Speichern','ausr-inv-aktion');save.type='submit';form.append(save);
    form.addEventListener('submit',ev=>{ev.preventDefault();if(!name.value.trim())return;const num=i=>i.value===''?null:Number(i.value);const id=x.id||'eigen-'+(globalThis.crypto?.randomUUID?.()||neueCharakterId());const g={...x,id,eigen:true,name:name.value.trim(),name_en:en.value,kategorie:kat.value,ausruestungsplatz:slot.value,preis_gm:num(preis),einzelgewicht_pfd:num(gewicht),gewicht:gewicht.value===''?'':gewicht.value+' Pfd.',zs:num(zs),erschaffungskosten_gm:num(kosten),quelle:quelle.value,aura:aura.value,erschaffungsvoraussetzungen:voraus.value,beschreibung:beschreibung.value,eigeneBoni:rows.map(r=>({ziel:r.ziel.value,bonusart:r.art.value,wert:Number(r.wert.value),wertQuelle:r.quelle.value,attributQuelle:r.attribut.value,klassenQuelle:r.klasse.value,stufenFaktor:1}))};const gleich=e&&x.kategorie===g.kategorie&&x.ausruestungsplatz===g.ausruestungsplatz;const neu={...e,id:e?.id||id,grundId:id,gegenstand:g,anzahl:e?.anzahl||1,angelegt:gleich?e.angelegt:false,belegtePlaetze:gleich?e.belegtePlaetze:[],angriffe:gleich?e.angriffe:[],boni:gegenstandsBoni(g)};if(inventarAendern(c.id,l=>e?l.map(v=>v.id===e.id?neu:v):[...l,neu])){
      try{katalogSpeichern(g);d.close();}
      catch(fehler){d.close();alert('Der Gegenstand wurde im Inventar gespeichert. Die Katalogvorlage konnte nicht gespeichert werden. '+fehler.message);}
    }});if(!d.open)d.showModal();
  }
  // 0.61.45: Dynamische Tränke und Öle; bewusst ohne automatische
  // Effekte, Abstreichen oder Zeitverwaltung. Jeder Gegenstand speichert
  // seine vollständig berechneten Werte als Teil des Charakterinventars.
  function materialFeld58(feld){
    const label=text('label','Materialkosten-Variante','ausr-eigen-feld'),wahl=document.createElement('select'),info=text('small','','ausr-hinweis');
    label.append(wahl);feld.parentElement.after(label,info);label.hidden=true;
    wahl.addEventListener('change',()=>{feld.value=wahl.value;feld.dispatchEvent(new Event('input'));});
    let vorher;
    return (z,initial,o,stab)=>{const id=[z?.auswahlId||z?.id||z?.name,o?.klasse,o?.grad,o?.zs].join('|');if(id===vorher)return;vorher=id;
      const rezept=z?.arkTrankrezept;
      const tab=rezept?[rezept.material]:(window.PF_PREIS59?.material(z,o,stab)||[]);const m=tab.length?{werte:[...new Set(tab)],hinweis:'Materialkosten aus ARK-Tabellenpreis abgeleitet.'}:window.PF_ZG52.material58(z);info.textContent=z?m.hinweis:'';
      wahl.replaceChildren(...m.werte.map(v=>{
        const variante=window.PF_PREIS59?.variantenname(z,o,stab,v);
        const betrag=formatGm638(v)+' GM';
        return new Option(variante?variante+' · '+betrag:betrag,String(v));
      }));label.hidden=m.werte.length<2;
      feld.value=String(initial&&String(z?.id)===String(initial.zauberId)&&(z?.arkTrankrezept?.id||'')===(initial.arkRezeptId||'')?initial.komponentenGM||0:m.werte[0]||0);
      if(m.werte.includes(Number(feld.value)))wahl.value=feld.value;
    };
  }
  async function trankKonfigurieren(c, bestehend=null) {
    const api=window.PF_ZG45;
    if(!api)return;
    const d=dialog(),el=d.querySelector('#ausruestungPergamentText625');
    el.replaceChildren(text('h2',bestehend?'Trank / Öl bearbeiten':'Trank / Öl erschaffen'),text('p','Zauber suchen; die günstigste mögliche Herstellung aus allen zulässigen Zauberklassen wird automatisch gewählt.'));
    const info=text('p','Zauberdaten werden geladen …','ausr-hinweis');el.append(info);
    if(!d.open)d.showModal();
    let daten;
    try{daten=await api.load();}catch(fehler){info.textContent=fehler.message;return;}
    if(!d.open)return;
    info.remove();
    const wrap=document.createElement('div');wrap.className='ausr-trank45';el.append(wrap);
    const feld=(label,typ='select')=>{
      const l=text('label',label,'ausr-eigen-feld');
      const i=document.createElement(typ);if(typ==='input'){i.type='search';i.autocomplete='off';}
      l.append(i);wrap.append(l);return i;
    };
    const suche=feld('Zauber suchen','input');suche.placeholder='Deutscher oder englischer Name';
    const zauberWahl=feld('Zauber');
    const klasseWahl=feld('Automatische Mindestklasse / Grad');klasseWahl.parentElement.hidden=true;
    const zsWahl=feld('Zauberstufe des Gegenstandes (ZS)');
    const komponente=feld('Zusätzliche verbrauchte Materialkomponenten (GM)','input');
    komponente.type='number';komponente.min='0';komponente.step='0.01';komponente.value='0';
    const ausgabe=document.createElement('div');ausgabe.className='ausr-trank-vorschau45';wrap.append(ausgabe);
    const hinweis=text('small','Bekannte Materialkosten werden vorgeschlagen. Unklare Kosten bitte anhand des Zaubertexts prüfen. Foki werden nicht verbraucht.','ausr-hinweis');wrap.append(hinweis);
    const sicher=text('small','Nur Ziel, Zauberzeit und Grunddaten werden automatisch geprüft. Sonderfälle bitte mit der Zauberbeschreibung abgleichen. Der Gegenstand wirkt noch nicht automatisch auf Charakterwerte oder Zeit.','ausr-hinweis');wrap.append(sicher);
    const speichern=aktion(bestehend?'Änderung speichern':'Zur Ausrüstung hinzufügen',()=>{
      const z=byId.get(zauberWahl.value),o=klasseWahl.value.split('::');
      if(!z||!o[0])return;
      try{
        const g=api.berechne(z,o[0],Number(zsWahl.value),artFuer(z),Number(komponente.value));
        const gut=inventarAendern(c.id,l=>{
          if(bestehend)return l.map(v=>v.id===bestehend.id?{...v,grundId:g.id,gegenstand:g,boni:gegenstandsBoni(g)}:v);
          return [...l,{id:globalThis.crypto?.randomUUID?.()||neueCharakterId(),grundId:g.id,
            gegenstand:g,anzahl:1,angelegt:false,belegtePlaetze:[],angriffe:[],boni:gegenstandsBoni(g)}];
        });
        if(gut)d.close();
      }catch(err){ausgabe.replaceChildren(text('p',err.message,'ausr-konfig-meldung'));}
    });
    wrap.append(speichern);
    // Nicht sofort den gesamten Zauberkatalog als 1.280 Optionen darstellen.
    const katalog=api.trankauswahl(daten);
    const auswahlId=z=>String(z.auswahlId||z.id);
    const byId=new Map([...daten,...katalog].map(z=>[auswahlId(z),z]));
    const initial=bestehend?.gegenstand?.dynamischerTrank45;
    const materialSetzen=materialFeld58(komponente);
    const artFuer=z=>api.eignung(z).art;
    const aktive=()=>byId.get(zauberWahl.value);
    const auswahl=(select,eintraege,wert='')=>{
      select.replaceChildren();
      for(const [id,titel] of eintraege)select.append(new Option(titel,id));
      if(wert&&eintraege.some(([id])=>id===wert))select.value=wert;
    };
    const ergebnis=()=>{
      const z=aktive(),kl=klasseWahl.value.split('::')[0],zs=Number(zsWahl.value),extra=Number(komponente.value);
      if(!z||!kl){speichern.disabled=true;ausgabe.replaceChildren(text('p','Bitte einen gültigen Zauber auswählen.'));return;}
      try{
        const g=api.berechne(z,kl,zs,artFuer(z),extra);
        const data=g.dynamischerTrank45;
        ausgabe.replaceChildren(text('h3',g.name));
        const dl=document.createElement('dl');
        for(const [k,v] of [['Herstellung',data.klasse+' · Grad '+data.grad],['Grad',data.grad],['ZS',g.zs],['Grundpreis',formatGm638(g.preis_gm-data.komponentenGM)+' GM'],['Materialkosten',formatGm638(data.komponentenGM)+' GM'],['Preis',formatGm638(g.preis_gm)+' GM'],
          ['Erschaf. Kosten',formatGm638(g.erschaffungskosten_gm)+' GM']])
          dl.append(text('dt',k),text('dd',v));
        ausgabe.append(dl);
        zauberwerteVorschau52(ausgabe,z,zs,g);

        speichern.disabled=false;
      }catch(err){speichern.disabled=true;ausgabe.replaceChildren(text('p',err.message,'ausr-konfig-meldung'));}
    };
    const setZs=(ausgang=null)=>{
      const z=aktive(),kl=klasseWahl.value.split('::')[0];
      const o=z&&api.optionen(z).find(e=>e.klasse===kl);
      const min=o?.zs||1;
      auswahl(zsWahl,Array.from({length:31-min},(_,i)=>[String(i+min),'ZS '+(i+min)]),String(ausgang||min));
      ergebnis();
    };
    const setKlasse=(ausgang=null,zs=null)=>{
      const z=aktive();materialSetzen(z,initial);const alt=z?api.optionen(z):[],auto=window.PF_ZG52?.minimal(z,api);
      const ausAlt=alt.find(o=>o.klasse+'::'+o.grad===ausgang);
      const o=(initial&&ausAlt)?ausAlt:auto,opts=o?[o]:[];
      auswahl(klasseWahl,opts.map(v=>[v.klasse+'::'+v.grad,v.klasse+' (Grad '+v.grad+', min. ZS '+v.zs+')']));
      if(!opts.length)klasseWahl.replaceChildren();
      setZs(zs);
    };
    const setZauber=(ausgang=null)=>{
      const term=norm(suche.value.trim());
      const matches=term?katalog.filter(z=>
        (norm(z.arkTrankrezept?.name||z.name)+' '+norm(z.name_en)).includes(term)&&api.eignung(z).ok&&!!window.PF_ZG52?.minimal(z,api)
      ).slice(0,100):[];
      // Ein bereits konfigurierter Zauber bleibt auch bei leerer Suche sichtbar.
      if(ausgang&&!matches.some(z=>auswahlId(z)===ausgang)&&byId.has(ausgang))matches.unshift(byId.get(ausgang));
      auswahl(zauberWahl,matches.map(z=>{
        const rezept=z.arkTrankrezept;
        const titel=rezept?rezept.name+' · ARK Grad '+rezept.grad:z.name;
        return [auswahlId(z),titel+(z.name_en?' / '+z.name_en:'')];
      }),ausgang||'');
      if(!matches.length)zauberWahl.replaceChildren(new Option(term?'Kein geeigneter Zauber gefunden':'Bitte Suchbegriff eingeben',''));
      setKlasse();
    };
    suche.addEventListener('input',()=>setZauber());
    zauberWahl.addEventListener('change',()=>setKlasse());
    klasseWahl.addEventListener('change',()=>setZs());
    zsWahl.addEventListener('change',ergebnis);
    komponente.addEventListener('input',ergebnis);
    if(initial){
      suche.value=initial.zauberName||'';
      komponente.value=String(initial.komponentenGM||0);
      setZauber(initial.arkRezeptId||initial.zauberId);
      setKlasse(initial.klasse+'::'+initial.grad,initial.zs);
    }else setZauber();
  }

  function zauberangaben53(el,info,werte=[],grad=null){
    const dl=document.createElement('dl');
    const angaben=new Map(info?.angaben||[]);
    for(const [k,v] of werte){const key=k==='Dauer'?'Wirkungsdauer':k;if(!angaben.has(key))angaben.set(key,v);}
    if(angaben.has('Rettungswurf'))angaben.set('Rettungswurf',window.PF_ZG52.mitSG(angaben.get('Rettungswurf'),grad));
    for(const [k,v] of angaben)dl.append(text('dt',k),text('dd',v));
    el.append(dl);
  }
  function zauberwerteVorschau52(el,z,zs,gegenstand=null,werte=null){
    if(!z || !window.PF_ZG52)return;
    const db=gegenstand?.dynamischerTrank45||gegenstand?.dynamischeSchriftrolle46||gegenstand?.dynamischerZauberstab48;
    el.append(text('h3','Beschreibung'));
    zauberangaben53(el,window.PF_ZG52.daten(z,zs,db?.grad,gegenstand?.dynamischerTrank45?.art),werte||db?.werte||[],db?.grad);
    schriftBeschreibung47(el,{zauberBeschreibung:z.beschreibung,zauberId:String(z.id||''),zauberName:z.name});
    const hint=window.PF_ZG52.nutzung(aktiverCharakter(),gegenstand,z);
    if(hint)el.append(text('p',hint,'ausr-nutzung53'));
  }

  // v0.61.46 – Schriftrollen: ein Zauber pro Eintrag; gleiche Varianten sind stapelbar.
  async function schriftrolleKonfigurieren(c,bestehend=null){
    const api=window.PF_ZG46;if(!api)return;
    const d=dialog(),el=d.querySelector('#ausruestungPergamentText625');
    el.replaceChildren(text('h2',bestehend?'Schriftrolle bearbeiten':'Schriftrolle erschaffen'),text('p','Zauber suchen; minimale Herstellungsstufe wird automatisch bestimmt. Höhere Gegenstands-ZS bleiben auswählbar.'));
    const status=text('p','Zauberdaten werden geladen …','ausr-hinweis');el.append(status);
    if(!d.open)d.showModal();
    let daten;try{daten=await api.load();}catch(err){status.textContent=err.message;return;}
    if(!d.open)return;status.remove();
    const wrap=document.createElement('div');wrap.className='ausr-schriftrolle46';el.append(wrap);
    const feld=(label,typ='select')=>{
      const l=text('label',label,'ausr-eigen-feld'),i=document.createElement(typ);
      if(typ==='input'){i.type='search';i.autocomplete='off';}
      l.append(i);wrap.append(l);return i;
    };
    const suche=feld('Zauber suchen','input');suche.placeholder='Deutscher oder englischer Name';
    const zauber=feld('Zauber'),klasse=feld('Schriftrollenart / Zaubergrad'),zs=feld('Zauberstufe der Schriftrolle (ZS)');klasse.parentElement.hidden=false;
    const material=feld('Verbrauchte teure Materialkomponenten (GM)','input');material.type='number';material.min='0';material.step='0.01';material.value='0';
    const anzahl=feld('Anzahl der Schriftrollen','input');anzahl.type='number';anzahl.min='1';anzahl.max='9999';anzahl.step='1';anzahl.value='1';
    const vorschau=document.createElement('div');vorschau.className='ausr-schrift-vorschau46';wrap.append(vorschau);
    wrap.append(text('small',api.hilfe+' Kosten für Materialkomponenten zählen sowohl zum Preis als auch vollständig zu den Erschaffungskosten.','ausr-hinweis'));
    wrap.append(text('small','Die Zauberstufe und Zauberwirkungen folgen standardmäßig der Schriftrolle. Eine abweichende Hausregel kann anschließend im Gegenstand aktiviert werden. Die Nutzbarkeit durch den Charakter ist regelabhängig und wird nicht automatisch erzwungen.','ausr-hinweis'));
    const zauberById=new Map(daten.map((z,i)=>[String(z.id||'user-'+i),z]));
    const initial=bestehend?.gegenstand?.dynamischeSchriftrolle46;
    const materialSetzen=materialFeld58(material);
    const aktive=()=>zauberById.get(zauber.value);
    const wahl=(sel,eintraege,wert='')=>{
      sel.replaceChildren(...eintraege.map(([v,label])=>new Option(label,v)));
      if(wert&&eintraege.some(([v])=>v===wert))sel.value=wert;
    };
    const speichern=aktion(bestehend?'Änderung speichern':'Zur Ausrüstung hinzufügen',()=>{
      const z=aktive(),kl=klasse.value.split('::')[0],menge=Number(anzahl.value);
      if(!z||!kl||!Number.isInteger(menge)||menge<1||menge>9999)return;
      try{
        const g=api.berechne(z,kl,Number(zs.value),Number(material.value));
        const erfolgreich=inventarAendern(c.id,l=>{
          if(bestehend)return l.map(e=>e.id===bestehend.id?{...e,grundId:g.id,gegenstand:g,anzahl:menge,boni:gegenstandsBoni(g),schriftrolleBerechnung46:{modus:'gegenstand',klasse:kl}}:e);
          const passend=l.find(e=>api.kompatibel(e.gegenstand,g)&&e.schriftrolleBerechnung46?.modus!=='anwender');
          if(passend)return l.map(e=>e.id===passend.id?{...e,anzahl:Number(e.anzahl||0)+menge}:e);
          return [...l,{id:globalThis.crypto?.randomUUID?.()||neueCharakterId(),grundId:g.id,gegenstand:g,anzahl:menge,
            angelegt:false,belegtePlaetze:[],angriffe:[],boni:gegenstandsBoni(g)}];
        });
        if(erfolgreich)d.close();
      }catch(err){vorschau.replaceChildren(text('p',err.message,'ausr-konfig-meldung'));}
    });wrap.append(speichern);
    const aktualisiere=()=>{
      const z=aktive(),kl=klasse.value.split('::')[0];
      if(!z||!kl){speichern.disabled=true;vorschau.replaceChildren(text('p','Bitte einen gültigen Zauber wählen.'));return;}
      try{
        const g=api.berechne(z,kl,Number(zs.value),Number(material.value));
        const menge=Number(anzahl.value);if(!Number.isInteger(menge)||menge<1||menge>9999)throw Error('Anzahl muss zwischen 1 und 9.999 liegen.');
        const x=g.dynamischeSchriftrolle46;
        vorschau.replaceChildren(text('h3',g.name));
        const dl=document.createElement('dl');
        for(const [k,v] of [['Herstellung',x.klasse+' · Grad '+x.grad],['Art',x.art],['Grad',x.grad],['ZS',g.zs],['Materialkosten',formatGm638(x.komponentenGM)+' GM'],['Einkaufspreis je Stück',formatGm638(g.preis_gm)+' GM'],
          ['Erschaffungskosten je Stück',formatGm638(g.erschaffungskosten_gm)+' GM']])
          dl.append(text('dt',k),text('dd',v));
        vorschau.append(dl);zauberwerteVorschau52(vorschau,z,Number(zs.value),g);
        speichern.disabled=false;
      }catch(err){speichern.disabled=true;vorschau.replaceChildren(text('p',err.message,'ausr-konfig-meldung'));}
    };
    const zsAktualisieren=(wert=null)=>{
      const z=aktive(),kl=klasse.value.split('::')[0],o=z&&api.optionen(z).find(x=>x.klasse===kl),min=o?.zs||1;
      materialSetzen(z,initial,o,api===window.PF_ZG48);
      wahl(zs,Array.from({length:31-min},(_,i)=>[String(min+i),'ZS '+(min+i)]),String(wert??min));aktualisiere();
    };
    const klasseAktualisieren=(wert=null,stufe=null)=>{
      const z=aktive();const opts=z?api.optionen(z):[];
      const auto=window.PF_ZG52?.minimal(z,api);
      const alt=opts.find(o=>o.klasse+'::'+o.grad===wert);
      const ausgewaehlt=(initial&&alt)?alt:auto;
      wahl(klasse,(opts.some(o=>o.tabelle)?opts:(ausgewaehlt?[ausgewaehlt]:[])).map(o=>[o.klasse+'::'+o.grad,o.art+' · Grad '+o.grad+(o.tabelle?' · ARK':' · berechnet')]),ausgewaehlt?ausgewaehlt.klasse+'::'+ausgewaehlt.grad:'');
      zsAktualisieren(stufe);
    };
    const sucheAktualisieren=(wert=null)=>{
      const begriff=norm(suche.value.trim());
      const found=begriff?daten.filter(z=>(norm(z.name)+' '+norm(z.name_en)).includes(begriff)&&!!window.PF_ZG52?.minimal(z,api)).slice(0,100):[];
      if(wert&&!found.some(z=>String(z.id)===wert)&&zauberById.has(wert))found.unshift(zauberById.get(wert));
      wahl(zauber,found.map(z=>[String(z.id),z.name+(z.name_en?' / '+z.name_en:'')]),wert||'');
      if(!found.length)zauber.replaceChildren(new Option(begriff?'Kein verfügbarer Zauber gefunden':'Bitte Suchbegriff eingeben',''));
      klasseAktualisieren();
    };
    suche.addEventListener('input',()=>sucheAktualisieren());
    zauber.addEventListener('change',()=>klasseAktualisieren());
    klasse.addEventListener('change',()=>zsAktualisieren());
    for(const i of [zs,material,anzahl])i.addEventListener('input',aktualisiere);
    if(initial){suche.value=initial.zauberName||'';material.value=String(initial.komponentenGM||0);anzahl.value=String(bestehend.anzahl||1);
      sucheAktualisieren(initial.zauberId);klasseAktualisieren(initial.klasse+'::'+initial.grad,initial.zs);
    }else sucheAktualisieren();
  }

  // v0.61.49 – Zauberstäbe mit unabhängig verwalteten Ladungen.
  async function zauberstabKonfigurieren(c,bestehend=null){
    const api=window.PF_ZG48;if(!api)return;
    const d=dialog(),el=d.querySelector('#ausruestungPergamentText625');
    el.replaceChildren(text('h2',bestehend?'Zauberstab bearbeiten':'Zauberstab erschaffen / erwerben'),
      text('p','Zauber suchen; minimale Herstellungsstufe wird automatisch bestimmt. Höhere ZS und Ladungen bleiben wählbar.'));
    const status=text('p','Zauberdaten werden geladen …','ausr-hinweis');el.append(status);
    if(!d.open)d.showModal();
    let daten;try{daten=await api.load();}catch(err){status.textContent=err.message;return;}
    if(!d.open)return;status.remove();
    const wrap=document.createElement('div');wrap.className='ausr-zauberstab48';el.append(wrap);
    const feld=(label,typ='select')=>{
      const l=text('label',label,'ausr-eigen-feld'),i=document.createElement(typ);
      if(typ==='input'){i.type='search';i.autocomplete='off';}
      l.append(i);wrap.append(l);return i;
    };
    const suche=feld('Zauber suchen','input');suche.placeholder='Deutscher oder englischer Name';
    const zauber=feld('Zauber'),klasse=feld('Schriftrollenart / Zaubergrad'),zs=feld('Zauberstufe des Zauberstabes (ZS)');klasse.parentElement.hidden=false;
    const material=feld('Verbrauchte teure Materialkomponenten je Ladung (GM)','input');
    material.type='number';material.min='0';material.step='0.01';material.value='0';
    const ladungen=feld(bestehend?'Verbleibende Ladungen (0–50)':'Verbleibende Ladungen bei Erwerb / Fund (1–50)','input');
    ladungen.type='number';ladungen.min=bestehend?'0':'1';ladungen.max='50';ladungen.step='1';ladungen.value='50';
    wrap.append(text('small',api.hilfe,'ausr-hinweis'));
    const vorschau=document.createElement('div');vorschau.className='ausr-zauberstab-vorschau48';wrap.append(vorschau);
    const byId=new Map(daten.map((z,i)=>[String(z.id||'user-'+i),z]));
    const initial=bestehend?.gegenstand?.dynamischerZauberstab48;
    const materialSetzen=materialFeld58(material);
    const aktive=()=>byId.get(zauber.value);
    const wahl=(sel,eintraege,wert='')=>{
      sel.replaceChildren(...eintraege.map(([v,label])=>new Option(label,v)));
      if(wert&&eintraege.some(([v])=>v===wert))sel.value=wert;
    };
    const speichern=aktion(bestehend?'Änderung speichern':'Zur Ausrüstung hinzufügen',()=>{
      const z=aktive(),kl=klasse.value.split('::')[0];if(!z||!kl)return;
      try{
        if(ladungen.value.trim()==='')throw Error('Bitte die Ladungen eingeben.');
        if(!bestehend && Number(ladungen.value)<1)throw Error('Beim Erwerb muss der Zauberstab mindestens 1 Ladung enthalten.');
        const g=api.berechne(z,kl,Number(zs.value),Number(material.value),Number(ladungen.value));
        const erfolgreich=inventarAendern(c.id,l=>{
          if(bestehend)return l.map(e=>e.id===bestehend.id?{...e,grundId:g.id,gegenstand:g,anzahl:1,boni:gegenstandsBoni(g)}:e);
          // Jeder Zauberstab ist ein eigener Gegenstand – Ladungen niemals zusammenfassen.
          return [...l,{id:globalThis.crypto?.randomUUID?.()||neueCharakterId(),grundId:g.id,
            gegenstand:g,anzahl:1,angelegt:false,belegtePlaetze:[],angriffe:[],boni:gegenstandsBoni(g)}];
        });
        if(erfolgreich)d.close();
      }catch(err){vorschau.replaceChildren(text('p',err.message,'ausr-konfig-meldung'));}
    });wrap.append(speichern);
    const aktualisiere=()=>{
      const z=aktive(),kl=klasse.value.split('::')[0];
      if(!z||!kl){speichern.disabled=true;vorschau.replaceChildren(text('p','Bitte einen gültigen Zauber wählen.'));return;}
      try{
        if(ladungen.value.trim()==='')throw Error('Bitte die Ladungen eingeben.');
        if(!bestehend && Number(ladungen.value)<1)throw Error('Beim Erwerb muss der Zauberstab mindestens 1 Ladung enthalten.');
        const g=api.berechne(z,kl,Number(zs.value),Number(material.value),Number(ladungen.value));
        const db=g.dynamischerZauberstab48;
        vorschau.replaceChildren(text('h3',g.name));
        const dl=document.createElement('dl');
        for(const [k,v] of [['Herstellung',db.klasse+' · Grad '+db.grad],['Art',db.art],['Grad',db.grad],['ZS',g.zs],['Ladungen',db.ladungen+' / 50'],
          ['Einkaufspreis (Restladungen)',formatGm638(g.preis_gm)+' GM'],
          ['Materialkosten (50 Ladungen)',formatGm638(50*db.komponentenGM)+' GM'],
          ['Erschaffungskosten (50 Ladungen)',formatGm638(db.vollErschaffungskostenGM)+' GM']])dl.append(text('dt',k),text('dd',v));
        vorschau.append(dl);
        zauberwerteVorschau52(vorschau,z,Number(zs.value),g);

        speichern.disabled=false;
      }catch(err){speichern.disabled=true;vorschau.replaceChildren(text('p',err.message,'ausr-konfig-meldung'));}
    };
    const zsAktualisieren=(wert=null)=>{
      const z=aktive(),kl=klasse.value.split('::')[0],o=z&&api.optionen(z).find(x=>x.klasse===kl),min=o?.zs||1;
      materialSetzen(z,initial,o,api===window.PF_ZG48);
      wahl(zs,Array.from({length:31-min},(_,i)=>[String(min+i),'ZS '+(min+i)]),String(wert??min));aktualisiere();
    };
    const klasseAktualisieren=(wert=null,stufe=null)=>{
      const z=aktive();const opts=z?api.optionen(z):[];
      const auto=window.PF_ZG52?.minimal(z,api);
      const alt=opts.find(o=>o.klasse+'::'+o.grad===wert);
      const ausgewaehlt=(initial&&alt)?alt:auto;
      wahl(klasse,(opts.some(o=>o.tabelle)?opts:(ausgewaehlt?[ausgewaehlt]:[])).map(o=>[o.klasse+'::'+o.grad,o.art+' · Grad '+o.grad+(o.tabelle?' · ARK':' · berechnet')]),ausgewaehlt?ausgewaehlt.klasse+'::'+ausgewaehlt.grad:'');
      zsAktualisieren(stufe);
    };
    const sucheAktualisieren=(wert=null)=>{
      const begriff=norm(suche.value.trim());
      const found=begriff?daten.filter(z=>(norm(z.name)+' '+norm(z.name_en)).includes(begriff)&&!!window.PF_ZG52?.minimal(z,api)).slice(0,100):[];
      if(wert&&!found.some(z=>String(z.id)===wert)&&byId.has(wert))found.unshift(byId.get(wert));
      wahl(zauber,found.map(z=>[String(z.id),z.name+(z.name_en?' / '+z.name_en:'')]),wert||'');
      if(!found.length)zauber.replaceChildren(new Option(begriff?'Kein verfügbarer Zauber gefunden':'Bitte Suchbegriff eingeben',''));
      klasseAktualisieren();
    };
    suche.addEventListener('input',()=>sucheAktualisieren());
    zauber.addEventListener('change',()=>klasseAktualisieren());
    klasse.addEventListener('change',()=>zsAktualisieren());
    for(const f of [zs,material,ladungen])f.addEventListener('change',aktualisiere);
    for(const f of [material,ladungen])f.addEventListener('input',aktualisiere);
    if(initial){
      suche.value=initial.zauberName||'';material.value=String(initial.komponentenGM||0);
      ladungen.value=String(initial.ladungen??50);
      sucheAktualisieren(initial.zauberId);
      klasseAktualisieren(initial.klasse+'::'+initial.grad,initial.zs);
    }else sucheAktualisieren();
  }

  // Zeigt bei Schriftrollen die Wirkung anhand der hinterlegten ZS oder der ausdrücklich gewählten Hausregel.
  async function schriftrolleWirkung(c,e){
    const api=window.PF_ZG46,db=e?.gegenstand?.dynamischeSchriftrolle46;if(!api||!db)return;
    const d=dialog(),el=d.querySelector('#ausruestungPergamentText625');
    el.replaceChildren(text('h2',e.gegenstand.name));
    const status=text('p','Zauberdaten werden geladen …','ausr-hinweis');el.append(status);if(!d.open)d.showModal();
    try{
      const zauber=(await api.load()).find(z=>String(z.id)===db.zauberId)||
        (await api.load()).find(z=>z.name===db.zauberName);
      if(!d.open)return;
      status.remove();
      const box=document.createElement('div');box.className='ausr-schrift-einsatz46';el.append(box);
      const modus=(e.schriftrolleBerechnung46?.modus==='anwender')?'anwender':'gegenstand';
      const label=text('label','Wirkungsberechnung:','ausr-eigen-feld'),select=document.createElement('select');
      select.append(new Option('Pathfinder-Regel: ZS der Schriftrolle','gegenstand'),new Option('Hausregel: ZS des Anwenders','anwender'));
      select.value=modus;label.append(select);box.append(label);
      const klassen=zauber?api.anwenderKlassen(c,zauber):[];
      const klLabel=text('label','Zauberklasse des Anwenders','ausr-eigen-feld'),klAuswahl=document.createElement('select');
      klAuswahl.append(...klassen.map(o=>new Option(o.klasse+' · ZS '+api.anwenderZS(c,o.klasse),o.klasse)));
      const gespeichert=e.schriftrolleBerechnung46?.klasse;
      const defaultKl=klassen.some(o=>o.klasse===gespeichert)?gespeichert:
        klassen.some(o=>o.klasse===db.klasse)?db.klasse:klassen[0]?.klasse;
      if(defaultKl)klAuswahl.value=defaultKl;klLabel.append(klAuswahl);box.append(klLabel);
      const ausgabe=document.createElement('div');box.append(ausgabe);
      const zeigen=()=>{
        klLabel.hidden=select.value!=='anwender';
        const zs=select.value==='gegenstand'?db.zs:api.anwenderZS(c,klAuswahl.value);
        if(zs===null){ausgabe.replaceChildren(text('p','Keine passende Zauberklasse mit nutzbarer Zauberstufe vorhanden.','ausr-hinweis'));return;}
        const werte=select.value==='gegenstand'?db.werte:(zauber?api.wirkungen(zauber,zs):[]);
        const dl=document.createElement('dl');dl.append(text('dt','Berechnete ZS'),text('dd',zs));
        ausgabe.replaceChildren(dl);
        if(zauber)zauberwerteVorschau52(ausgabe,zauber,zs,e.gegenstand,werte);
        else zauberangaben53(ausgabe,null,werte);
        if(!werte.some(([k])=>!['Dauer','Reichweite'].includes(k)))ausgabe.append(text('small','Weitere Zauberwirkungen sind nicht automatisch aufgelöst.','ausr-hinweis'));
      };
      const speichern=()=>{
        const wert={modus:select.value,klasse:klAuswahl.value||db.klasse};
        if(!inventarAendern(c.id,l=>l.map(v=>v.id===e.id?{...v,schriftrolleBerechnung46:wert}:v)))return;
        zeigen();
      };
      select.addEventListener('change',speichern);klAuswahl.addEventListener('change',speichern);zeigen();
      box.append(text('small','Die Hausregel verändert nur die angezeigte Wirkung. Preis und Gegenstands-ZS bleiben unverändert. Bei regulärer Verwendung ist die ZS der Schriftrolle maßgeblich.','ausr-hinweis'));
    }catch(err){status.textContent='Zauberdaten konnten nicht geladen werden: '+err.message;}
  }

  function waffeZuweisen(c,e) {
    const d=dialog(), el=d.querySelector('#ausruestungPergamentText625');
    el.replaceChildren(text('h2',e.gegenstand.name),text('p','Angriffe auswählen. Fehlende Angriffsfelder werden bis zur höchsten Auswahl angelegt.'));
    const felder=[];
    for (const ziel of EFFEKT_ANGRIFFSZIELE) {
      const belegt=(c.ausruestung||[]).find(v=>v.id!==e.id&&istWaffe(v.gegenstand)&&(v.angriffe||[]).includes(ziel));
      const label=text('label',belegt?`${ziel} · belegt durch ${belegt.gegenstand.name}`:ziel,'ausr-angriffwahl');
      const input=document.createElement('input');
      input.type='checkbox';
      input.checked=(e.angriffe||[]).includes(ziel);
      label.prepend(input);
      el.append(label);
      felder.push([ziel,input]);
    }
    const b=aktion('Bestätigen',()=>{
      const ziele=felder.filter(([z,i])=>i.checked).map(([z])=>z);
      const aktuell=aktiverCharakter(); if(!aktuell||aktuell.id!==c.id)return;
      const konflikte=(aktuell.ausruestung||[]).filter(v=>v.id!==e.id&&istWaffe(v.gegenstand)&&(v.angriffe||[]).some(z=>ziele.includes(z)));
      if(konflikte.length){
        const belegung=konflikte.flatMap(v=>v.angriffe.filter(z=>ziele.includes(z)).map(z=>`${z} · ${v.gegenstand.name}`));
        if(!confirm(`Bereits zugeordnet: ${belegung.join(', ')}. Ersetzen?`))return;
      }
      // Geschosswaffen verwenden die Fernkampfrechnung. Alle Veränderungen
      // werden zusammen mit dem Inventar in EINEM sicheren Schreibvorgang gespeichert.
      const angriffe=aktuell.kampfwerte.angriffe;
      const alteAnzahl=angriffe.length;
      const benoetigt=Math.max(0,...ziele.map(z=>Number(z.slice(1))));
      const vorher=[];
      const erfolgreich=inventarAendern(c.id,l=>{
        while(angriffe.length<benoetigt)angriffe.push(window.erstelleStandardAngriff(angriffe.length));
        const wurfpfeil=istWurfpfeil(e.gegenstand);
        const geschosswaffe=window.PF_MUNITION?.istGeschosswaffe(e.gegenstand);
        const betroffeneZiele=new Set([...ziele,...(l.find(v=>v.id===e.id)?.angriffe||[])]);
        for(const ziel of betroffeneZiele){
          const a=aktuell.kampfwerte?.angriffe?.[Number(ziel.slice(1))-1];
          if(!a)continue;
          const alt=l.find(v=>istWaffe(v.gegenstand)&&(v.angriffe||[]).includes(ziel));
          const neu=ziele.includes(ziel);
          vorher.push([a,{art:a.art,fernkampfWaffentyp:a.fernkampfWaffentyp,kritWaffenId:a.kritWaffenId}]);
          if(!neu || alt?.id!==e.id)a.kritWaffenId=null;
          if(neu && (wurfpfeil || geschosswaffe || /Fernkampfwaffen/i.test(e.gegenstand.waffenwerte?.Art||'')))a.art='Fern';
          if(neu && wurfpfeil)a.fernkampfWaffentyp='wurfwaffe';
          else if(neu && istWurfpfeil(alt?.gegenstand) && a.fernkampfWaffentyp==='wurfwaffe')a.fernkampfWaffentyp='';
        }
        return l.map(v=>v.id===e.id?{...v,angriffe:ziele,angelegt:!!ziele.length,belegtePlaetze:[]}:konflikte.some(k=>k.id===v.id)?{...v,angriffe:v.angriffe.filter(z=>!ziele.includes(z)),angelegt:v.angriffe.some(z=>!ziele.includes(z)),belegtePlaetze:[]}:v);
      });
      if(!erfolgreich){
        vorher.forEach(([a,werte])=>Object.assign(a,werte));
        angriffe.length=alteAnzahl;
      }
      if(erfolgreich)d.close();
    }); b.title='Bestätigen'; b.setAttribute('aria-label','Bestätigen'); el.append(rune(b,'Bestaetigung')); if(!d.open)d.showModal();
  }
  const inventarKategorien = ['Waffen','Rüstungen','Schilde','Ringe','Tränke','Schriftrollen','Zauberstäbe/-stecken/-ruten','Wundersame Gegenstände','Abenteurer-Ausrüstung'];
  function inventarKategorie(x) {
    const k=x.kategorie||'';
    if (istWaffe(x)||istMunition(x)||k==='Alchemistische Waffe') return inventarKategorien[0];
    if (/^(Gewöhnliche|Magische) Rüstung$/.test(k)) return inventarKategorien[1];
    if (/^(Gewöhnlicher|Magischer) Schild$/.test(k)) return inventarKategorien[2];
    if (k==='Ring') return inventarKategorien[3];
    if (/^Trank|^Tränke|^Öl$/.test(k)) return inventarKategorien[4];
    if (/^Schriftrolle/.test(k)) return inventarKategorien[5];
    if (/^(Zauberstab|Zauberstäbe|Zauberstecken|Stecken|Zauberrute|Rute|Zepter)$/.test(k)) return inventarKategorien[6];
    if (/^(Wundersamer Gegenstand|Artefakt|Verfluchter Gegenstand|Intelligenter Gegenstand)$/.test(k)) return inventarKategorien[7];
    return inventarKategorien[8];
  }
  function platzOptionen(x) {
    const k=x.kategorie||'', p=x.ausruestungsplatz||'';
    if(x.platzlosAktivierbar===true) return [[]];
    if(k==='Ring') return [['Ring links'],['Ring rechts']];
    if(inventarKategorie(x)===inventarKategorien[1]) return [['Rüstung']];
    if(inventarKategorie(x)===inventarKategorien[2]) return [['Schild']];
    if(inventarKategorie(x)===inventarKategorien[7] && koerperplaetze.includes(p) && !['Rüstung','Schild','Ring links','Ring rechts'].includes(p)) return [[p]];
    return [];
  }
  function belegungGueltig(e) {
    return istWaffe(e.gegenstand) ? !!(e.angriffe||[]).length : platzOptionen(e.gegenstand).some(p=>p.length===(e.belegtePlaetze||[]).length && p.every(v=>(e.belegtePlaetze||[]).includes(v)));
  }
  function gegenstandsBoni(x) {
    const b=window.PF_AUSR ? window.PF_AUSR.boniFuerGegenstand(x) : [];
    const add=(ziel,bonusart,wert,extra={})=>{if(Number.isFinite(wert)&&wert!==0)b.push({ziel,bonusart,wert,wertQuelle:'fest',...extra});};
    const k=inventarKategorie(x), w=x.waffenwerte||{}, r=x.ruestungswerte||{};
    if(istMunition(x) && window.PF_MUNITION){
      const verbesserung=window.PF_MUNITION.verbesserung(x);
      add('Angriff Fern','Verbesserung',window.PF_MUNITION.angriffsbonus(x),{angriffZuweisbar:true});
      add('Schaden Fern','Verbesserung',verbesserung,{angriffZuweisbar:true});
      add('Schaden Fern','Material',window.PF_MUNITION.schadenModifikator(x),{angriffZuweisbar:true});
    }
    if(!window.PF_AUSR && istWaffe(x)) {
      const fern=istFernkampfwaffe(x), scope={angriffZuweisbar:true};
      add('Angriff '+(fern?'Fern':'Nah'),'Verbesserung',zahl(w.Angriffsbonus),scope);
      add('Schaden '+(fern?'Fern':'Nah'),'Verbesserung',zahl(w.Schadensbonus),scope);
    }
    if(!window.PF_AUSR && (k===inventarKategorien[1]||k===inventarKategorien[2])) {
      const schild=k===inventarKategorien[2];
      add('Rüstungsklasse',schild?'Schild':'Rüstung',zahl(r[schild?'Schildbonus':'Rüstungsbonus']??r['Rüstungs-/Schildbonus']));
    }
    for(const e of x.magischeEigenschaften||[]) b.push({ziel:'Besondere Eigenschaft',bonusart:e.name,hinweis:e.hinweis,bedingt:true});
    return b;
  }
  function kombinationMoeglich(e, andere, plaetze) {
    return plaetze.length===1 && andere.length>0 && [e,...andere].every(v=>
      v.gegenstand?.kategorie==='Wundersamer Gegenstand' &&
      v.gegenstand.ausruestungsplatz===plaetze[0]);
  }

  function anlegen(c,e,gewaehlterPlatz=null) {
    const optionen = platzOptionen(e.gegenstand).filter(p=>!gewaehlterPlatz || p.includes(gewaehlterPlatz));
    if (!optionen.length) return;
    const d = dialog(), el = d.querySelector('#ausruestungPergamentText625');
    el.replaceChildren(text('h2',e.gegenstand.name),text('p','Ausrüstungsplatz auswählen:'));
    for (const plaetze of optionen) el.append(aktion(plaetze.join(' + ') || 'Platzlos anlegen',()=>{
      const aktuell = aktiverCharakter(); if (!aktuell || aktuell.id !== c.id) return;
      const konflikt = (aktuell.ausruestung || []).filter(v=>v.id!==e.id && v.angelegt && (v.belegtePlaetze || []).some(p=>plaetze.includes(p)));
      const live=aktuell.ausruestung.find(v=>v.id===e.id);
      if(!live) return;
      function speichern(kombinieren) {
        if (inventarAendern(c.id,l=>l.map(v=>v.id===e.id
          ? {...v,angelegt:true,belegtePlaetze:plaetze,kombinationsplatz:kombinieren?plaetze[0]:null}
          : konflikt.some(k=>k.id===v.id)
            ? kombinieren?{...v,kombinationsplatz:plaetze[0]}:{...v,angelegt:false,belegtePlaetze:[],kombinationsplatz:null}
            : v))) d.close();
      }
      if (!konflikt.length) {speichern(false);return;}
      el.replaceChildren(text('h2',e.gegenstand.name),
        text('p','Bereits angelegt: '+konflikt.map(v=>v.gegenstand.name).join(', ')),
        aktion('Vorhandene Ausrüstung ersetzen',()=>speichern(false)));
      if(kombinationMoeglich(live,konflikt,plaetze)) {
        el.append(aktion('Als kombinierten Gegenstand tragen',()=>speichern(true)));
      }
    }));
    if (!d.open) d.showModal();
  }
  const formatGm638=n=>Number(n).toLocaleString('de-DE',{minimumFractionDigits:0,maximumFractionDigits:3});
  function gewichtAlsPfund(x){
    const direkt=x?.einzelgewicht_pfd;
    if(typeof direkt==='number' && Number.isFinite(direkt))return direkt;
    let s=String(x?.gewicht??'').trim();
    // Tausenderpunkte (z.B. 1.500 Pfd.) sind keine Dezimalpunkte.
    if(/^\d{1,3}(?:\.\d{3})+\s*Pfd/i.test(s))s=s.replace(/\./g,'');
    s=s.replace(/½/g,'1/2').replace(/¼/g,'1/4').replace(/¾/g,'3/4').replace(',','.');
    if(!s || /^(–|—|-)(?:\s*Pfd\.)?$/.test(s))return null;
    if(/[–—-].*\d/.test(s) && !/^\d+\s*-/.test(s))return null;
    const m=s.match(/^\s*(?:(\d+)\s+)?(\d+(?:\.\d+)?)(?:\/(\d+))?\s*(Pfd\.?|Gramm)(?:\s*\/\s*Stück)?\s*$/i);
    if(!m)return null;
    const wert=Number(m[1]||0)+(m[3]?Number(m[2])/Number(m[3]):Number(m[2]));
    return /gramm/i.test(m[4])?wert/453.59237:wert;
  }
  // v0.61.40: Nur existierende Charakterklassen schalten die Spezialgruppen frei.
  // Die Namen sind unabhängig von der tatsächlich gespielten Abenteurerklasse.
  const SILH_39 = Object.freeze({
    abenteurer:[['Krieger','abenteurer-krieger'],['Kriegerin','abenteurer-kriegerin'],
      ['Magier','abenteurer-magier'],['Magierin','abenteurer-magierin'],
      ['Schurke','abenteurer-schurke'],['Schurkin','abenteurer-schurkin'],
      ['Kleriker','abenteurer-kleriker'],['Klerikerin','abenteurer-klerikerin'],
      ['Barde','abenteurer-barde'],['Bardin','abenteurer-bardin'],
      ['Mönch','abenteurer-moench'],['Mönchin','abenteurer-moenchin']],
    tiergefaehrte:[['Wolf','tiergefaehrte-wolf'],['Schlange','tiergefaehrte-schlange'],
      ['Bär','tiergefaehrte-baer'],['Pferd','tiergefaehrte-pferd'],
      ['Raubkatze','tiergefaehrte-raubkatze'],['Vogel','tiergefaehrte-vogel'],
      ['Wildschwein','tiergefaehrte-wildschwein']],
    eidolon:[['Schlangenförmig','eidolon-schlangenfoermig'],
      ['Vierbeinig','eidolon-vierbeinig'],['Zweibeinig','eidolon-zweibeinig']]
  });
  const ALLGEMEINE_39 = [...koerperplaetze];
  // Animal Archive – anatomisch grundsätzlich mögliche Plätze; das Talent
  // "Zusätzlicher Ausrüstungsplatz" und einzelne Evolutionen werden noch
  // nicht automatisiert. Keine bestehenden Belegungen rückwirkend entfernen.
  const VIERBEIN_KLAUEN_39=['Rüstung','Gürtel','Brust','Augen','Stirn','Hals','Schultern','Handgelenke'];
  const VIERBEIN_HUF_39=['Rüstung','Gürtel','Brust','Augen','Kopf','Stirn','Hals','Schultern','Handgelenke','Füße'];
  const SCHLANGE_39=['Gürtel','Augen','Stirn'];
  const VOGEL_39=['Rüstung','Gürtel','Brust','Augen','Stirn','Hals','Ring links','Handgelenke'];
  function silhouetteGruppe39(c){
    const klassen=(Array.isArray(c?.klassen)?c.klassen:[]).filter(k=>k?.name).map(k=>norm(k.name));
    if(klassen.includes('eidolon'))return 'eidolon';
    if(klassen.includes('tiergefahrte'))return 'tiergefaehrte';
    return 'abenteurer';
  }
  const VOLK_SILHOUETTEN = Object.freeze({
    Elf: 'elf', Zwerg: 'zwerg', Gnom: 'gnom', Halbling: 'halbling',
    'Halb-Ork': 'halbork', Halbelf: 'elf', Aasimar: 'elf'
  });
  const VOLK_SILHOUETTEN_LABEL = {
    elf: 'Elfisch', zwerg: 'Zwergisch', gnom: 'Gnomisch',
    halbling: 'Halbling', halbork: 'Halb-Ork'
  };
  function abenteurerSilhouetten(c){
    const standard=SILH_39.abenteurer;
    if(!Object.hasOwn(VOLK_SILHOUETTEN,c?.volk))return standard;
    const volk=VOLK_SILHOUETTEN[c.volk];
    const varianten=standard.map(([klasse,id])=>[
      klasse+' ('+VOLK_SILHOUETTEN_LABEL[volk]+')', volk+'-'+id
    ]);
    if(c.volk==='Halbelf')return [
      ...standard.map(([klasse,id])=>[klasse+' (Mensch)',id]), ...varianten
    ];
    return varianten;
  }
  function silhouetteWahl39(c){
    const gruppe=silhouetteGruppe39(c);
    const wahl=String(c?.ausruestungSilhouette||'');
    const kandidaten=gruppe==='abenteurer'?abenteurerSilhouetten(c):SILH_39[gruppe];
    const direkt=kandidaten.find(([,id])=>id===wahl);
    if(direkt)return {gruppe,kandidaten,id:direkt[1]};
    if(gruppe==='abenteurer'){
      const basis=SILH_39.abenteurer.find(([,id])=>wahl===id || wahl.endsWith('-'+id));
      const passend=basis && kandidaten.find(([,id])=>id===basis[1] || id.endsWith('-'+basis[1]));
      if(passend)return {gruppe,kandidaten,id:passend[1]};
    }
    return {gruppe,kandidaten,id:kandidaten[0][1]};
  }
  function sichtbarePlaetze39(wahl,eintraege){
    let sichtbar=ALLGEMEINE_39;
    if(wahl.gruppe==='tiergefaehrte'){
      if(wahl.id.endsWith('-schlange'))sichtbar=SCHLANGE_39;
      else if(wahl.id.endsWith('-vogel'))sichtbar=VOGEL_39;
      else if(['tiergefaehrte-pferd','tiergefaehrte-wildschwein'].includes(wahl.id))sichtbar=VIERBEIN_HUF_39;
      else sichtbar=VIERBEIN_KLAUEN_39;
    } else if(wahl.gruppe==='eidolon'){
      if(wahl.id.endsWith('-schlangenfoermig'))sichtbar=SCHLANGE_39;
      else if(wahl.id.endsWith('-vierbeinig'))sichtbar=VIERBEIN_KLAUEN_39;
    }
    // Etwaige ältere Belegungen bleiben immer sichtbar und gespeichert.
    const zusaetzlich=new Set(eintraege.filter(e=>e.angelegt).flatMap(e=>e.belegtePlaetze||[]));
    return ALLGEMEINE_39.filter(p=>sichtbar.includes(p)||zusaetzlich.has(p));
  }
  function platzAusrüstungWaehlen39(c,slot){
    const aktuell=aktiverCharakter();if(!aktuell||aktuell.id!==c.id||!charakterSpeicherBereit)return;
    const kandidaten=(aktuell.ausruestung||[]).filter(e=>e?.gegenstand && !istMunition(e.gegenstand) &&
      !e.angelegt && platzOptionen(e.gegenstand).some(plaetze=>plaetze.includes(slot)));
    const d=dialog(),el=d.querySelector('#ausruestungPergamentText625');
    el.replaceChildren(text('h2','Platz '+slot),text('p','Passenden Gegenstand aus dem Inventar anlegen:'));
    if(!kandidaten.length)el.append(text('p','Kein passender, noch nicht angelegter Gegenstand vorhanden.'));
    for(const e of kandidaten){
      const b=aktion(e.gegenstand.name,()=>{
        const live=aktiverCharakter();if(!live||live.id!==c.id||!charakterSpeicherBereit)return;
        const gegenstand=(live.ausruestung||[]).find(v=>v.id===e.id);
        if(!gegenstand||gegenstand.angelegt||!platzOptionen(gegenstand.gegenstand).some(p=>p.includes(slot)))return;
        d.close();
        anlegen(c,gegenstand,slot);

      });
      b.classList.add('ausr-gestalt-wahlknopf');el.append(b);
    }
    if(!d.open)d.showModal();
  }
  function waffeAuswahl39(c,ziel){
    const live=aktiverCharakter();if(!live||live.id!==c.id||!charakterSpeicherBereit)return;
    const kandidaten=(live.ausruestung||[]).filter(e=>e?.gegenstand&&istWaffe(e.gegenstand));
    const d=dialog(),el=d.querySelector('#ausruestungPergamentText625');
    el.replaceChildren(text('h2',ziel+' – Waffe wählen'));
    if(!kandidaten.length)el.append(text('p','Keine Waffe im Inventar.'));
    for(const e of kandidaten){
      const b=aktion(e.gegenstand.name,()=>{
        const originalAngriffe=Array.isArray(e.angriffe)?e.angriffe:[];
        const aktuell=aktiverCharakter();if(!aktuell||aktuell.id!==c.id)return;
        // Bestehende Mehrfachzuordnungen beibehalten, nur dieses Feld belegen.
        const neu=originalAngriffe.includes(ziel)?originalAngriffe:[...originalAngriffe,ziel];
        // Dieselbe, schon bestehende Funktion zur Waffenzuordnung öffnen;
        // so bleiben Fernkampfart, Prüfungen und Rollback konsistent.
        d.close();waffeZuweisen(c,{...e,angriffe:neu});
      });
      b.classList.add('ausr-gestalt-wahlknopf');el.append(b);
    }
    if(!d.open)d.showModal();
  }
  function silhouetteBereich39(c,liste,offen39){
    const wahl=silhouetteWahl39(c);
    const sektion=document.createElement('details');sektion.className='ausr-gestalt-639';
    sektion.dataset.kategorie='__gestalt';sektion.open=offen39??true;
    sektion.append(text('summary','Getragene Ausrüstung'));
    const inhalt=document.createElement('div');inhalt.className='ausr-gestalt-inhalt-639';
    function figurWaehlen(){
      const d=dialog(), el=d.querySelector('#ausruestungPergamentText625');
      el.replaceChildren(text('h2','Silhouette auswählen'));
      const raster=document.createElement('div');raster.className='ausr-silhouettenraster-642';
      for(const [name,id] of wahl.kandidaten){
        const knopf=aktion(name,()=>{
          const current=aktiverCharakter();
          if(!current||current.id!==c.id||!charakterSpeicherBereit||!silhouetteWahl39(current).kandidaten.some(([,k])=>k===id))return;
          const vorher=current.ausruestungSilhouette;current.ausruestungSilhouette=id;
          if(!speichereCharaktere()){current.ausruestungSilhouette=vorher;alert('Silhouette konnte nicht sicher gespeichert werden.');return;}
          d.close();inventarRendern();
        });
        const bild=document.createElement('img');bild.src='assets/runes/'+id+'.png';bild.alt='';bild.loading='lazy';
        knopf.prepend(bild);knopf.classList.toggle('ausr-silhouette-aktiv-642',id===wahl.id);knopf.setAttribute('aria-pressed',String(id===wahl.id));raster.append(knopf);
      }
      el.append(raster);if(!d.open)d.showModal();
    }
    const figur=document.createElement('img');figur.className='ausr-figur-639';
    figur.src='assets/runes/'+wahl.id+'.png';figur.alt='Silhouette: '+wahl.kandidaten.find(([,id])=>id===wahl.id)[0];
    figur.loading='lazy';figur.decoding='async';figur.tabIndex=0;figur.setAttribute('role','button');figur.setAttribute('aria-label',figur.alt+' – ändern');figur.title='Silhouette ändern';figur.addEventListener('click',figurWaehlen);figur.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();figurWaehlen();}});
    const plaetze=sichtbarePlaetze39(wahl,liste);
    const graf=document.createElement('div');graf.className='ausr-gestalt-graf-639 '+(wahl.gruppe==='abenteurer'||wahl.id==='eidolon-zweibeinig'?'ausr-graf-hoch-639':'ausr-graf-quer-639');
    const slotButton=p=>{
      const e=liste.find(v=>v.angelegt&&(v.belegtePlaetze||[]).includes(p));
      const b=document.createElement('button');b.type='button';b.className='ausr-gestalt-slot-639'+(e?' ausr-belegt':'');
      b.append(text('span',p,'ausr-gestalt-platzname-639'),text('small',e?.gegenstand?.name||'Frei'));
      b.title=p+': '+(e?.gegenstand?.name||'Frei – Gegenstand anlegen');
      b.setAttribute('aria-label',b.title);
      b.addEventListener('click',()=>e?zeigeGegenstand(inventarDetails(e),false,e):platzAusrüstungWaehlen39(c,p));
      return b;
    };
    if(graf.classList.contains('ausr-graf-hoch-639')){
      const links=document.createElement('div');links.className='ausr-gestalt-seite-639';
      const rechts=document.createElement('div');rechts.className='ausr-gestalt-seite-639';
      plaetze.forEach((p,i)=>(i%2===0?links:rechts).append(slotButton(p)));
      graf.append(links,figur,rechts);
    }else{
      const vor=document.createElement('div');vor.className='ausr-gestalt-platzraster-639';
      const nach=document.createElement('div');nach.className='ausr-gestalt-platzraster-639';
      plaetze.forEach((p,i)=>(i<Math.ceil(plaetze.length/2)?vor:nach).append(slotButton(p)));
      graf.append(vor,figur,nach);
    }
    inhalt.append(graf);
    if(wahl.gruppe==='tiergefaehrte')inhalt.append(text('small','Hinweis: Weitere magische Ausrüstungsplätze erfordern je nach Regelwerk das Talent „Zusätzlicher Ausrüstungsplatz“. Die App prüft diese Voraussetzung noch nicht.','ausr-gestalt-regelhinweis-639'));
    if(wahl.gruppe==='eidolon')inhalt.append(text('small','Eidolons und Paktmagier teilen magische Ausrüstungsplätze. Eine automatische gegenseitige Sperrung erfolgt noch nicht. Evolutionen können die Körperform verändern.','ausr-gestalt-regelhinweis-639'));
    const waffen=document.createElement('div');waffen.className='ausr-gestalt-waffen-639';
    waffen.append(text('h4','Waffenzuordnungen'));
    const waffenRaster=document.createElement('div');waffenRaster.className='ausr-gestalt-waffenraster-639';
    for(const z of EFFEKT_ANGRIFFSZIELE){
      const e=liste.find(v=>istWaffe(v.gegenstand)&&(v.angriffe||[]).includes(z));
      const b=document.createElement('button');b.type='button';b.className='ausr-gestalt-slot-639'+(e?' ausr-belegt':'');
      b.append(text('span',z,'ausr-gestalt-platzname-639'),text('small',e?.gegenstand.name||'Frei'));
      b.setAttribute('aria-label',z+': '+(e?.gegenstand.name||'Waffe zuordnen'));
      b.addEventListener('click',()=>e?zeigeGegenstand(inventarDetails(e),false,e):waffeAuswahl39(c,z));
      waffenRaster.append(b);
    }
    waffen.append(waffenRaster);inhalt.append(waffen);
    sektion.append(inhalt);
    return sektion;
  }

  function darfAufgeladenWerden(c,e) {
    return !!e?.gegenstand && Number(e.anzahl)>0 && !istLadetraeger(e) && !tierOderFahrzeug(e.gegenstand) &&
      !e.angelegt && !e.angriffe?.length && !e.belegtePlaetze?.length &&
      !c.kampfwerte?.angriffe?.some(a=>a.munitionId===e.id);
  }

  function ladeRune(label,fn) {
    const b=rune(aktion(label,fn),'Beutel');
    b.title=label;
    b.setAttribute('aria-label',label);
    return b;
  }

  function ladeAktion(c,traegerId,id,hinein) {
    const traegerZeile=()=>root.querySelector("[data-inventar-id="+CSS.escape(String(traegerId))+"]");
    const vorher=window.scrollY;
    const traegerOben=hinein?null:traegerZeile()?.getBoundingClientRect().top;
    try {
      const gespeichert=inventarAendern(c.id,l=>{
        if(hinein && !darfAufgeladenWerden(c,l.find(e=>e.id===id))) throw Error('Der Gegenstand ist zugeordnet oder ausgerüstet.');
        return beutelVerschieben(l,traegerId,id,hinein,charakterGroesse(c));
      });
      if(gespeichert && !hinein){
        requestAnimationFrame(()=>{
          const box=root.querySelector("#ausrInventar630");
          if(!box?.getClientRects().length || aktiverCharakter()?.id!==c.id)return;
          const jetzt=traegerZeile()?.getBoundingClientRect().top;
          const top=traegerOben!=null && jetzt!=null ? window.scrollY+jetzt-traegerOben : vorher;
          window.scrollTo({top,behavior:"instant"});
        });
      }
      return gespeichert;
    } catch (fehler) {
      alert(fehler.message);
      return false;
    }
  }

  function ladezielWaehlen(c,e,traeger) {
    if(traeger.length===1){ladeAktion(c,traeger[0].id,e.id,true);return;}
    const d=dialog(), el=d.querySelector('#ausruestungPergamentText625');
    el.replaceChildren(text('h2','Ladeziel für '+e.gegenstand.name));
    for(const ziel of traeger) {
      const b=aktion(ziel.gegenstand.name,()=>{if(ladeAktion(c,ziel.id,e.id,true))d.close();});
      el.append(b);
    }
    if(!d.open)d.showModal();
  }

  function ladezeilen(c,e) {
    const block=document.createElement('div');
    block.className='ausr-ladeinhalt-6211';
    const inhalt=beutelInhalt(e), grenze=ladegrenze(e), gewicht=beutelGewicht(inhalt,charakterGroesse(c));
    block.append(text('small',`Inhalt: ${gewicht===null?'unbekannt':formatGm638(gewicht)} / ${grenze===null?'ohne eingetragene Grenze':formatGm638(grenze)+' Pfd.'}`));
    if(istTransport(e.gegenstand)) {
      const label=text('label','Kapazität je Exemplar (Pfd.) ','ausr-eigen-feld');
      const feld=document.createElement('input');
      feld.type='number';feld.min='1';feld.step='any';
      feld.value=grenze===null?'':String(grenze/Math.max(1,Number(e.anzahl)||1));
      feld.addEventListener('change',()=>{
        const n=Number(feld.value), anzahl=Math.max(1,Number(e.anzahl)||1);
        if(!Number.isFinite(n)||n<=0||gewicht===null||gewicht>n*anzahl) {
          feld.value=grenze===null?'':String(grenze/anzahl);
          alert('Die Kapazität muss positiv sein und den vorhandenen Inhalt abdecken.');
          return;
        }
        if(!inventarAendern(c.id,l=>l.map(v=>v.id===e.id?{...v,ladegrenzePfd:n}:v))) {
          feld.value=grenze===null?'':String(grenze/anzahl);
        }
      });
      label.append(feld);
      block.append(label);
    }
    for(const v of inhalt) {
      const zeile=document.createElement('div');
      zeile.className='ausr-ladezeile-6211';
      zeile.append(text('span',`${v.anzahl} × ${v.gegenstand.name}`),
        ladeRune('Auspacken oder abladen: '+v.gegenstand.name,()=>ladeAktion(c,e.id,v.id,false)));
      block.append(zeile);
    }
    return block;
  }

  function inventarRendern() {
    const box = root.querySelector('#ausrInventar630'); if (!box) return;
    const offen = inventarKlappstatus;
    for(const g of box.querySelectorAll('details[data-kategorie]')) offen.set(g.dataset.kategorie,g.open);
    box.replaceChildren();
    const c = aktiverCharakter();
    if (!c || !charakterSpeicherBereit) { box.append(text('p','Kein sicher geladener Charakter.')); return; }
    // Marktwert und Gewicht aus den tatsächlichen Stückzahlen; angelegt zählt
    // nicht ein zweites Mal. Unbekannte Preise/Gewichte werden gekennzeichnet.
    const inventarFuerSumme=Array.isArray(c.ausruestung)?c.ausruestung.filter(e=>e?.gegenstand):[];
    const last=traglast(c);
    let gesamtGm=0, unbekanntePreise=0;
    const unbekannteGewichte=last.unbekannt;
    for(const eintrag of inventarFuerSumme){
      const anzahl=Math.max(0,Number(eintrag.anzahl)||0);
      if(!anzahl) continue;
      for(const bestand of [eintrag,...beutelInhalt(eintrag)]) {
        const preis=bestand.gegenstand.preis_gm;
        if(typeof preis==='number' && Number.isFinite(preis))gesamtGm+=preis*(Number(bestand.anzahl)||0);
        else if(Number(bestand.anzahl)>0)unbekanntePreise++;
      }
    }
    const summen=document.createElement('div');summen.className='ausr-inv-summen-638';
    summen.append(text('span','Gesamtwert: '+formatGm638(gesamtGm)+' GM'+(unbekanntePreise?' *':'')),
      text('span','Getragenes Gesamtgewicht: '+formatGm638(last.gewicht)+' Pfd.'+(unbekannteGewichte?' *':'')));
    const lastName=['Leichte Last','Mittlere Last','Schwere Last','Überlast'][last.stufe];
    summen.append(text('span',lastName+(last.unbekannt?' · vorläufig':''),'ausr-last-'+last.stufe));
    summen.append(text('span',`Traglast · leicht bis ${formatGm638(last.grenzen[0])} · mittel bis ${formatGm638(last.grenzen[1])} · schwer bis ${formatGm638(last.grenzen[2])} Pfd.`));
    if(last.eselsgeschirr) summen.append(text('span','Eselsgeschirr: +8 ST für die Traglast'));
    if(last.stufe===1 || last.stufe===2) {
      const ruestungsmalus=(c.ausruestung||[]).filter(e=>e?.angelegt && e.gegenstand?.ruestungswerte)
        .reduce((sum,e)=>sum+effektiverRuestungsmalus(c,e),0);
      const malus=Math.min(last.malus,ruestungsmalus);
      summen.append(text('span',`Belastung: max. GE +${last.maxGe} auf RK · Fertigkeitsmalus ${malus}${c.volk==="Zwerg"?"":" · reduzierte Bewegung"}`));
    } else if(last.stufe===3) {
      summen.append(text('span','Über der maximalen Traglast. Unter Überlast entfällt der positive GE-Bonus auf RK.'));
    }
    const original = Array.isArray(c.ausruestung) ? c.ausruestung : [];
    const liste = original.map(e=>e?.gegenstand && e.angelegt && !belegungGueltig(e) ? {...e,angelegt:false,belegtePlaetze:[],angriffe:[]} : e).filter(e=>e?.gegenstand);
    if(original.some(e=>e?.gegenstand && e.angelegt && !belegungGueltig(e))) {
      c.ausruestung=original.map(e=>e?.gegenstand && e.angelegt && !belegungGueltig(e)?{...e,angelegt:false,belegtePlaetze:[],angriffe:[]}:e);
      if(!speichereCharaktere()) {c.ausruestung=original;box.append(text('p','Ungültige Belegung konnte nicht gespeichert werden.'));}
    }

    const traeger = liste.filter(istLadetraeger);
    const gestalt = silhouetteBereich39(c,liste,offen.get('__gestalt'));
    gestalt.addEventListener('toggle',()=>offen.set('__gestalt',gestalt.open));
    box.append(gestalt);
    const gruppen = new Map();
    for (const e of liste) {
      if (!e || !e.gegenstand) continue;
      const k = inventarKategorie(e.gegenstand);
      if (!gruppen.has(k)) gruppen.set(k, []); gruppen.get(k).push(e);
    }
    if (!gruppen.size) box.append(text('p','Noch keine Ausrüstung. Gegenstand im Kompendium suchen und hinzufügen.'));
    for (const [k, eintraege] of [...gruppen].sort((a,b)=>inventarKategorien.indexOf(a[0])-inventarKategorien.indexOf(b[0]))) {
      const gruppe = document.createElement('details'); gruppe.open = offen.get(k) ?? true; gruppe.dataset.kategorie=k; gruppe.className = 'ausr-inv-gruppe';
      gruppe.addEventListener('toggle',()=>offen.set(k,gruppe.open));
      gruppe.append(text('summary', `${k} (${eintraege.length})`));
      for (const e of eintraege.sort((a,b)=>String(a.gegenstand.name).localeCompare(String(b.gegenstand.name),'de'))) {
        const zeile = document.createElement('div'); zeile.className = 'ausr-inv-zeile'+(e.angelegt?' ausr-belegt':'');
        zeile.dataset.inventarId=e.id;
        const kombiniert=e.angelegt && e.kombinationsplatz && liste.some(v=>v.id!==e.id && v.angelegt &&
          v.kombinationsplatz===e.kombinationsplatz && v.belegtePlaetze?.includes(e.kombinationsplatz));
        const gegenstandTaste=aktion(e.gegenstand.name+(kombiniert?' (kombiniert)':''), ()=>zeigeGegenstand(inventarDetails(e), false, e));
        const umgang=window.PF_UMGANG?.status(c,e);
        if(umgang){
          const status=text('small',umgang.text,'umgang-status');
          status.dataset.status=umgang.text;
          status.title=umgang.quelle;
          gegenstandTaste.append(status);
        }
        zeile.append(gegenstandTaste);
        const controls = document.createElement('div'); controls.className = 'ausr-inv-controls';
        if(e.gegenstand.id==="ak-0192"){
          zeile.classList.add("ausr-hellschein");
          const maximum=50*Math.max(1,e.anzahl);
          const rest=Math.min(maximum,Math.max(0,Number(e.gegenstand.hellscheinLadungen ?? maximum)||0));
          const ladungen=document.createElement("input");
          ladungen.type="number";ladungen.min="0";ladungen.max=String(maximum);ladungen.step="1";
          ladungen.value=String(rest);ladungen.className="ausr-ladungen48";
          ladungen.setAttribute("aria-label","Verbleibende Ladungen des Edelsteins");
          const speichern=wert=>inventarAendern(c.id,l=>l.map(v=>v.id===e.id
            ? {...v,gegenstand:{...v.gegenstand,hellscheinLadungen:wert}} : v));
          ladungen.onchange=()=>{
            const wert=Number(ladungen.value);
            if(!ladungen.value.trim()||!Number.isInteger(wert)||wert<0||wert>maximum||!speichern(wert))ladungen.value=String(rest);
          };
          const zaehler=document.createElement("label");
          zaehler.className="ausr-hellschein-ladungen";
          zaehler.append(ladungen,text("span","/ "+maximum+" Ladungen"));
          controls.append(zaehler);
          const preis=e.gegenstand.preis_gm;
          if(Number.isFinite(preis))controls.append(text("small",formatGm638(preis)+" GM je Edelstein · fester Preis","ausr-hellschein-preis"));
          for(const [name,kosten] of [["Strahl",1],["Lichtblitz",5]]){
            const taste=aktion(name+" (−"+kosten+")",()=>{if(rest>=kosten)speichern(rest-kosten);});
            taste.classList.add("ausr-hellschein-aktion");
            taste.disabled=rest<kosten;controls.append(taste);
          }
        }else if(e.gegenstand.dynamischerZauberstab48){
          const api=window.PF_ZG48;
          const anzahl=Number(e.gegenstand.dynamischerZauberstab48.ladungen);
          const ladungen=document.createElement('input');ladungen.type='number';ladungen.min='0';ladungen.max='50';ladungen.step='1';
          ladungen.value=String(anzahl);ladungen.className='ausr-ladungen48';
          ladungen.setAttribute('aria-label','Verbleibende Ladungen: '+e.gegenstand.name);
          ladungen.title='Verbleibende Ladungen (0–50)';
          ladungen.addEventListener('change',()=>{
            const wert=Number(ladungen.value);
            try{
              if(ladungen.value.trim()==='')throw Error('Ladungen dürfen nicht leer sein.');
              api.validiereLadungen(wert);
              if(!inventarAendern(c.id,l=>l.map(v=>v.id===e.id?{...v,gegenstand:api.aktualisieren(v.gegenstand,wert)}:v)))ladungen.value=String(anzahl);
            }catch(_err){ladungen.value=String(anzahl);}
          });
          controls.append(ladungen);
          const verbrauch=aktion('–',()=>{
            if(anzahl<=0)return;
            inventarAendern(c.id,l=>l.map(v=>v.id===e.id?{...v,gegenstand:api.aktualisieren(v.gegenstand,Number(v.gegenstand.dynamischerZauberstab48.ladungen)-1)}:v));
          });
          verbrauch.classList.add('ausr-schrift-verbrauch46');verbrauch.disabled=anzahl<=0;
          verbrauch.title='Eine Zauberstab-Ladung verbrauchen (manuell)';
          verbrauch.setAttribute('aria-label','Eine Ladung verbrauchen: '+e.gegenstand.name);
          controls.append(rune(verbrauch,'Zauber'));
        }else{
        const mindestmenge=(istMunition(e.gegenstand)||istWurfpfeil(e.gegenstand)||inventarKategorie(e.gegenstand)==='Schriftrollen')?0:1;
        const menge = document.createElement('input'); menge.type='number'; menge.min=String(mindestmenge); menge.max='999999'; menge.step='1'; menge.value=e.anzahl; menge.setAttribute('aria-label',`Anzahl ${e.gegenstand.name}`);
        menge.addEventListener('change',()=>{
          const n=Number(menge.value);
          if(!Number.isInteger(n)||n<mindestmenge||n>999999){menge.value=e.anzahl;return;}
          if (istTransport(e.gegenstand) && beutelInhalt(e).length) {
            const neu=beutelGewicht(beutelInhalt(e),charakterGroesse(c));
            const grenze=ladegrenze({...e,anzahl:n});
            if (neu===null || grenze===null || neu>grenze+1e-8) {
              menge.value=e.anzahl;
              alert('Die neue Anzahl bietet zu wenig Kapazität für die vorhandene Ladung.');
              return;
            }
          }
          const geaendert=[];
          const ok=inventarAendern(c.id,l=>{
            if(n===0 && istMunition(e.gegenstand)){
              for(const a of c.kampfwerte?.angriffe||[]){
                if(a.munitionId===e.id){geaendert.push(a);a.munitionId=null;}
              }
            }
            return l.map(v=>v.id===e.id?{...v,anzahl:n}:v);
          });
          if(!ok){geaendert.forEach(a=>a.munitionId=e.id);menge.value=e.anzahl;}
        });
        if(inventarSondergegenstand(e.gegenstand) && (e.gegenstand.feuerballKugeln || e.gegenstand.beutelKapazitaet)) {
          menge.disabled=true;
          menge.title='Jede Halskette und jeder Beutel wird einzeln verwaltet';
        }
        controls.append(menge);
        if(inventarKategorie(e.gegenstand)==='Schriftrollen'){
          const abstreichen=aktion('–',()=>{
            if(!Number.isFinite(Number(e.anzahl))||Number(e.anzahl)<=0)return;
            inventarAendern(c.id,l=>l.map(v=>v.id===e.id?{...v,anzahl:Math.max(0,Number(v.anzahl)-1)}:v));
          });
          abstreichen.classList.add('ausr-schrift-verbrauch46');
          abstreichen.disabled=Number(e.anzahl)<=0;
          abstreichen.setAttribute('aria-label','Eine Schriftrolle '+e.gegenstand.name+' verbrauchen');
          abstreichen.title='Schriftrolle verbrauchen (manuell)';
          controls.append(rune(abstreichen,'Zauber'));
        }
        } // Eigene Zauberstab-Ladungen statt allgemeiner Anzahl.
        if (istWaffe(e.gegenstand)) {
          const zu=aktion((e.angriffe||[]).join(',')||'A–',()=>waffeZuweisen(c,e)); zu.title='Angriffe zuordnen'; zu.setAttribute('aria-label','Angriffe zuordnen'); zu.classList.add('ausr-zuordnung'); controls.append(zu);
        } else if (e.angelegt || platzOptionen(e.gegenstand).length) {
          const tragen = aktion(e.angelegt?'✓':'○',()=>e.angelegt?inventarAendern(c.id,l=>l.map(v=>v.id===e.id?{...v,angelegt:false,belegtePlaetze:[]}:v)):anlegen(c,e));
          tragen.classList.add('ausr-tragen'); tragen.setAttribute('aria-label',e.angelegt?'Ablegen':'Anlegen'); tragen.title=e.angelegt?'Ablegen':'Anlegen'; tragen.setAttribute('aria-pressed',String(!!e.angelegt)); controls.append(rune(tragen,'activate'));
        }
        if(istFaustamulett(e.gegenstand))controls.append(aktion((e.angriffe||[]).join(',')||'A–',()=>faustZuweisen(c,e)));
        const entfernen=aktion('✕',()=>{
          if(beutelInhalt(e).length){alert('Den Ladeträger vor dem Entfernen leeren.');return;}
          if(confirm(`${e.gegenstand.name} aus der Ausrüstung entfernen?`)) inventarAendern(c.id,l=>l.filter(v=>v.id!==e.id));
        }); entfernen.setAttribute('aria-label','Entfernen'); entfernen.title='Entfernen'; controls.append(rune(entfernen,'delete'));
        if (traeger.length && darfAufgeladenWerden(c,e)) {
          controls.append(ladeRune('Einpacken oder aufladen: '+e.gegenstand.name,()=>ladezielWaehlen(c,e,traeger)));
        }
        zeile.append(controls); gruppe.append(zeile);
        if(istLadetraeger(e)) gruppe.append(ladezeilen(c,e));
      }
      box.append(gruppe);
    }
    box.append(summen);
    if(unbekanntePreise||unbekannteGewichte)box.append(text('small','* '+(
      unbekanntePreise?unbekanntePreise+' Position(en) ohne Preis. ':'')+
      (unbekannteGewichte?unbekannteGewichte+' Position(en) mit unbekanntem Gewicht.':'')+
      ' Die Summen enthalten nur bekannte Werte.','ausr-summen-hinweis-638'));
  }
  function schriftBeschreibung47(el, db) {
    const details=document.createElement('details');details.className='ausr-schrift-beschreibung47';
    const inhalt=text('p',db.zauberBeschreibung||'Zauberbeschreibung wird geladen …','zauber-pergament-beschreibung-600');
    details.append(text('summary','Zauberbeschreibung'),inhalt);el.append(details);
    if(!db.zauberBeschreibung) window.PF_ZG46.load().then(daten=>{
      const z=daten.find(z=>db.zauberId&&String(z.id)===db.zauberId)||daten.find(z=>z.name===db.zauberName);
      inhalt.textContent=z?.beschreibung||'Keine Zauberbeschreibung in der Datenbank vorhanden.';
    }).catch(()=>{inhalt.textContent='Zauberbeschreibung konnte nicht geladen werden.';});
  }

  function zauberDetails52(el,x){
    const db=x.dynamischerTrank45||x.dynamischeSchriftrolle46||x.dynamischerZauberstab48;
    if(!db||!window.PF_ZG52)return;
    const marker=document.createElement('div'),hinweis=document.createElement('div');el.append(marker);
    schriftBeschreibung47(el,db);el.append(hinweis);
    const rendern=z=>{
      marker.replaceChildren();hinweis.replaceChildren();
      zauberangaben53(marker,z?window.PF_ZG52.daten(z,Number(db.zs||x.zs)||1,db.grad,x.dynamischerTrank45?.art):x.zauberKurzInfo52,db.werte||[],db.grad);
      const t=window.PF_ZG52.nutzung(aktiverCharakter(),x,z);
      if(t)hinweis.append(text('p',t,'ausr-nutzung53'));
    };
    rendern(null);
    window.PF_ZG46.load().then(daten=>{
      const z=daten.find(v=>db.zauberId&&String(v.id)===String(db.zauberId))||daten.find(v=>v.name===db.zauberName);
      if(z&&marker.isConnected)rendern(z);
    }).catch(()=>{});
  }

  function gegenstandsvariante(basis, id) {
    const variante=basis.varianten62?.find(v=>v.id===id);
    if(!variante)return basis;
    return {...basis,name:variante.anzeigeName||basis.name+' ('+variante.name+')',preis_gm:variante.preis_gm,
      preis_original:format(variante.preis_gm)+' GM',erschaffungskosten_gm:variante.erschaffungskosten_gm,
      gewicht:variante.gewicht??basis.gewicht,
      ...(variante.munitionsTyp?{munitionsTyp:variante.munitionsTyp}:{}),
      ...(variante.feuerballKugeln?{feuerballKugeln:{...variante.feuerballKugeln}}:{}),
      ...(variante.beutelKapazitaet?{beutelKapazitaet:variante.beutelKapazitaet}:{}),
      erschaffungsvoraussetzungen:variante.erschaffungsvoraussetzungen,beschreibung:variante.beschreibung,
      ausgewählteVariante62:variante.id};
  }
  function ausruestungsgewicht(gegenstand,groesse){
    const gewicht=gewichtAlsPfund(gegenstand);
    const skalierbar=/^(Gewöhnliche|Magische) (Waffe|Rüstung)$|^(Gewöhnlicher|Magischer) Schild$/.test(gegenstand?.kategorie||"") && !istMunition(gegenstand);
    if(!Number.isFinite(gewicht) || !skalierbar)return gewicht;
    return gewicht*(groesse==="Klein"?.5:groesse==="Groß"?2:1);
  }
  function beutelGewicht(inhalt,groesse) {
    let gesamt=0;
    for (const e of inhalt) {
      const masse=ausruestungsgewicht(e.gegenstand,groesse);
      const anzahl=Number(e.anzahl);
      if (!Number.isFinite(masse) || masse<0 || !Number.isInteger(anzahl) || anzahl<0) return null;
      gesamt+=masse*anzahl;
    }
    return gesamt;
  }

  function beutelInhalt(e) {
    return Array.isArray(e?.beutelInhalt)?e.beutelInhalt:[];
  }

  function inventarSondergegenstand(x) {
    return x?.id===BEUTEL_ID || x?.id===FEUERBALL_ID;
  }

  const TRAGLAST_ST = [0,10,20,30,40,50,60,70,80,90,100,115,130,150,175,200,230,260,300,350,400,460,520,600,700,800,920,1040,1200,1400];
  const ZUGTIERE = new Set(['ark29-0234','ark29-0236','ark29-0244','ark29-0252','ark29-0257','ark29-0261',
    'ark29-0267','ark29-0268','ark29-0282','ark62-pferdegreif-kampf','ark62-axtschnabel-kampf','ark62-hausrind']);
  function istTransport(x) {
    if (!x || x.kategorie!=='Tier / Transport') return false;
    return ZUGTIERE.has(x.id) || /^ark29-02(?:8[4-9]|9[0-7])$/.test(x.id) ||
      /^(?:lasttier|zugtier|reittier|transportmittel|fahrzeug)$/i.test(x.unterkategorie||'') ||
      /^(?:esel|maultier|pferd|zugpferd|reitpferd|pony|karren|wagen|kutsche)(?:$|[ (])/i.test(x.name||'');
  }
  function tierOderFahrzeug(x) {
    if (istTransport(x)) return true;
    if (x?.kategorie!=='Tier / Transport' || /(?:-ei|\bei)$|harnisch|handschuh|sattel|geschirr|zaumzeug|käfig/i.test(x.name||'')) return false;
    return /^ark29-02(?:2[7-9]|[3-7]\d|8[0-2])$/.test(x.id) ||
      /haustier|vertrauter|arbeitstier/i.test(x.unterkategorie||'');
  }

  function ladegrenze(e) {
    const x=e?.gegenstand;
    if (!x) return null;
    if (Number.isFinite(x.beutelKapazitaet)) return x.beutelKapazitaet;
    if (!istTransport(x)) return null;
    let standard=x.traglastPfd;
    if (!Number.isFinite(standard)) {
      if(x.id==='ark29-0236' || ['pony','kriegspony'].includes(x.ausgewählteVariante62)) standard=450;
      if(['reitpferd','leichtes-streitross'].includes(x.ausgewählteVariante62)) standard=525;
      if(['zugpferd','schweres-streitross'].includes(x.ausgewählteVariante62)) standard=690;
      const wagen=/^(leichter|mittlerer|schwerer) wagen\b/i.exec(x.name||'');
      if(wagen)standard={leichter:1000,mittlerer:2000,schwerer:4000}[wagen[1].toLowerCase()];
    }
    const grenze=e.ladegrenzePfd ?? standard;
    return Number.isFinite(grenze) && grenze>0 ? grenze*Math.max(1,Number(e.anzahl)||1) : null;
  }

  function istLadetraeger(e) {
    return !!e?.gegenstand?.beutelKapazitaet || istTransport(e?.gegenstand);
  }

  function ausruestungsLast(charakter) {
    let gewicht=0, unbekannt=0;
    for(const e of charakter?.ausruestung||[]) {
      const anzahl=Number(e?.anzahl)||0;
      if(!e?.gegenstand || anzahl<=0 || tierOderFahrzeug(e.gegenstand)) continue;
      const einzel=ausruestungsgewicht(e.gegenstand,charakterGroesse(charakter));
      if(!Number.isFinite(einzel) || einzel<0) unbekannt++;
      else gewicht+=einzel*anzahl;
    }
    return {gewicht,unbekannt};
  }

  function traglastGrenzen(st,groesse,vierbeinig=false) {
    st=Math.max(0,Math.floor(st));
    const index=st<30?st:20+st%10;
    const faktor=st<30?1:4**Math.floor((st-20)/10);
    const groessen=vierbeinig?[.25,.5,.75,1,1.5,3,6,12,24]:[.125,.25,.5,.75,1,2,4,8,16];
    const klasse=PF_GROESSEN.indexOf(groesse);
    const max=TRAGLAST_ST[index];
    const skala=faktor*(groessen[klasse] ?? groessen[4]);
    return [Math.floor(max/3),Math.floor(max*2/3),max].map(v=>v*skala);
  }

  function traglast(charakter) {
    const last=ausruestungsLast(charakter);
    const eselsgeschirr=(charakter.ausruestung || []).some(e=>e?.angelegt && e.belegtePlaetze?.includes('Schultern') &&
      (e.gegenstand?.id==='ak-0250' || e.grundId==='ak-0250'));
    const st=(attributAktuellerWert(charakter,'ST') ?? 10)+(eselsgeschirr?8:0);
    const grenzen=traglastGrenzen(st,charakterGroesse(charakter),charakter.eidolonGrundform==='vierbeinig' && charakterKlassenstufe(charakter,'Eidolon')>0);
    const index=grenzen.findIndex(grenze=>last.gewicht<=grenze+1e-8);
    const stufe=index<0?3:index;
    return {...last,grenzen,stufe,eselsgeschirr,maxGe:[null,3,1,0][stufe],malus:[0,-3,-6,null][stufe]};
  }
  window.pfTraglast=traglast;

  function beutelVerschieben(liste,beutelId,eintragId,hinein,groesse) {
    const beutel=liste.find(e=>e.id===beutelId);
    if (!istLadetraeger(beutel)) throw Error('Ladeträger nicht verfügbar.');
    const inhalt=beutelInhalt(beutel);
    if (!hinein) {
      const fund=inhalt.find(e=>e.id===eintragId);
      if (!fund || liste.some(e=>e.id===eintragId)) throw Error('Gegenstand kann nicht entnommen werden.');
      return [...liste.map(e=>e===beutel?{...e,beutelInhalt:inhalt.filter(v=>v!==fund)}:e),fund];
    }
    const fund=liste.find(e=>e.id===eintragId);
    if (!fund?.gegenstand || fund===beutel || istLadetraeger(fund) || tierOderFahrzeug(fund.gegenstand) ||
        fund.angelegt || fund.angriffe?.length || fund.belegtePlaetze?.length) {
      throw Error('Gegenstand zuerst ablegen bzw. seine Zuordnungen lösen.');
    }
    const neu=[...inhalt,fund];
    const gewicht=beutelGewicht(neu,groesse);
    if (gewicht===null) throw Error('Das Gewicht des Gegenstands oder Beutelinhalts ist unbekannt.');
    const grenze=ladegrenze(beutel);
    if (grenze===null) throw Error('Bitte zuerst die Ladekapazität eintragen.');
    if (gewicht>grenze+1e-8) throw Error('Der Gegenstand würde die Gewichtsgrenze überschreiten.');
    return liste.filter(e=>e!==fund).map(e=>e===beutel?{...e,beutelInhalt:neu}:e);
  }

  function ausstattungVerwalten(el,x,e) {
    const c=aktiverCharakter();
    const kapsel=document.createElement('section');
    function aendern(fn) {
      if (!c || aktiverCharakter()!==c) return;
      try {
        if (!inventarAendern(c.id,fn)) return;
        const aktuell=c.ausruestung.find(v=>v.id===e.id);
        if(aktuell)zeigeGegenstand(aktuell.gegenstand,false,aktuell);
      } catch(fehler) {
        status.textContent=fehler.message;
      }
    }
    const status=text('p','');
    status.setAttribute('role','status');
    if (x.feuerballKugeln) {
      kapsel.append(text('h3','Verbleibende Feuerballkugeln'));
      for (const [w,n] of Object.entries(x.feuerballKugeln).sort(([a],[b])=>Number(b)-Number(a))) {
        const b=aktion(`Eine Kugel mit ${w}W6 abstreichen`,()=>aendern(l=>l.map(v=>{
          if(v.id!==e.id) return v;
          const kugeln=v.gegenstand.feuerballKugeln;
          if (!kugeln || Number(kugeln[w])<=0) return v;
          const feuerballKugeln={...kugeln,[w]:Number(kugeln[w])-1};
          const preis_gm=Object.entries(feuerballKugeln).reduce((sum,[wuerfel,anzahl])=>sum+Number(wuerfel)*Number(anzahl)*150,0);
          return {...v,gegenstand:{...v.gegenstand,feuerballKugeln,preis_gm,preis_original:format(preis_gm)+' GM'}};
        })));
        b.disabled=n<=0;
        kapsel.append(text('p',`${n} × ${w}W6 Feuer · Reflex SG 14 halbiert`),b);
      }
    }
    kapsel.append(status);
    el.append(kapsel);
  }

  function zeigeGegenstand(basis, hinzufuegen = true, inventarEintrag = null, varianteId = null) {
    basis=sondergegenstandKatalog(basis);
    const x=gegenstandsvariante(basis,varianteId);
    const d = dialog();
    const el = d.querySelector('#ausruestungPergamentText625');
    el.replaceChildren();
    el.append(text('h2', x.name));
    if (x.name_en) el.append(text('p', x.name_en, 'zauber-pergament-englisch-600'));
    const altbestand = inventarEintrag && inventarSondergegenstand(basis) &&
      !basis.feuerballKugeln && !basis.beutelKapazitaet;
    if((hinzufuegen || altbestand) && basis.varianten62?.length){
      const beschriftung=text('label','Variante','ausr-eigen-feld');
      const auswahl=document.createElement('select');
      auswahl.append(new Option('Bitte auswählen',''));
      for(const v of basis.varianten62)auswahl.append(new Option(v.name,v.id));
      auswahl.value=x.ausgewählteVariante62||'';
      auswahl.addEventListener('change',()=>zeigeGegenstand(basis,hinzufuegen,inventarEintrag,auswahl.value));
      beschriftung.append(auswahl);
      el.append(beschriftung);
      if (altbestand) {
        const c=aktiverCharakter();
        const b=aktion('Typ für diesen Inventareintrag übernehmen',()=>{
          if (!c || Number(inventarEintrag.anzahl)!==1) return;
          if(inventarAendern(c.id,l=>l.map(v=>v.id===inventarEintrag.id
            ? {...v,gegenstand:x,angelegt:false,belegtePlaetze:[],angriffe:[]} : v))) {
            const neu=c.ausruestung.find(v=>v.id===inventarEintrag.id);
            zeigeGegenstand(neu.gegenstand,false,neu);
          }
        });
        b.disabled=!x.ausgewählteVariante62 || Number(inventarEintrag.anzahl)!==1;
        if(Number(inventarEintrag.anzahl)!==1)el.append(text('p','Den Typ bitte für jeweils ein einzelnes Exemplar festlegen.'));
        el.append(b);
      }
    }
    const dl = document.createElement('dl');
    const felder = [
      ['Quelle', quellenText(x)],
      ['Kategorie', x.kategorie],
      ['Platz', x.ausruestungsplatz || 'Kein fester Platz'],
      ['Preis', x.preis_original || (x.preis_gm === null || x.preis_gm === undefined || x.preis_gm === '' ? '–' : `${format(x.preis_gm)} GM`)],
      ['Gewicht', x.gewicht],
      ['ZS', x.zs],
      ...(x.dynamischerZauberstab48?[['Ladungen',x.dynamischerZauberstab48.ladungen+' / 50'],
        ['Materialkosten (50 Ladungen)',format(50*x.dynamischerZauberstab48.komponentenGM)+' GM']]:[]),
      ...(x.dynamischeSchriftrolle46?[['Materialkosten',format(x.dynamischeSchriftrolle46.komponentenGM)+' GM']]:[]),
      ['Aura', x.aura],
      [x.dynamischerZauberstab48?'Erschaf. Kosten (50 Ldg.)':'Erschaf. Kosten', x.erschaffungskosten_gm === null || x.erschaffungskosten_gm === undefined || x.erschaffungskosten_gm === '' ? '–' : `${format(x.erschaffungskosten_gm)} GM`]
    ];
    for (const [label, wert] of felder) {
      dl.append(text('dt', ({'Rüstungs-/Schildbonus':'RK-Bonus','Rüstungsbonus':'RK-Bonus','Zauberpatzerchance':'Zauberpatzer'})[label]||label), text('dd', format(wert)));
    }
    if (x.waffenwerte || x.ruestungswerte) {
      for (const [label, wert] of Object.entries(x.waffenwerte || x.ruestungswerte)) {
        dl.append(text('dt', ({'Rüstungs-/Schildbonus':'RK-Bonus','Rüstungsbonus':'RK-Bonus','Zauberpatzerchance':'Zauberpatzer'})[label]||label), text('dd', format(wert)));
      }
    }
    if (x.erschaffungsvoraussetzungen || (x.id && x.id.startsWith('ak-'))) {
      dl.append(text('dt', 'Erschaf. Voraus.'), text('dd', x.erschaffungsvoraussetzungen || 'Noch nicht erfasst.'));
    }
    el.append(dl);
    if(inventarEintrag && x.feuerballKugeln) ausstattungVerwalten(el,x,inventarEintrag);
    if(!inventarEintrag && x.feuerballKugeln) {
      el.append(text('p',Object.entries(x.feuerballKugeln).sort(([a],[b])=>Number(b)-Number(a)).map(([w,n])=>`${n} × ${w}W6`).join(' · ')));
    }
    if(!inventarEintrag && x.beutelKapazitaet) el.append(text('p',`Gewichtskapazität: ${formatGm638(x.beutelKapazitaet)} Pfd.`));
    if(inventarEintrag && x.dynamischerTrank45)el.append(aktion('Zauberstufe / Klasse ändern',()=>trankKonfigurieren(aktiverCharakter(),inventarEintrag)));
    if(inventarEintrag && x.dynamischeSchriftrolle46){
      el.append(aktion('Wirkung / ZS-Anwendung anzeigen',()=>schriftrolleWirkung(aktiverCharakter(),inventarEintrag)));
      el.append(aktion('Schriftrolle bearbeiten',()=>schriftrolleKonfigurieren(aktiverCharakter(),inventarEintrag)));
    }
    if(inventarEintrag && x.dynamischerZauberstab48)el.append(aktion('Zauberstab bearbeiten',()=>zauberstabKonfigurieren(aktiverCharakter(),inventarEintrag)));
    if(inventarEintrag && x.eigen && !x.dynamischerTrank45 && !x.dynamischeSchriftrolle46 && !x.dynamischerZauberstab48)el.append(aktion('Bearbeiten',()=>eigenerGegenstand(aktiverCharakter(),inventarEintrag)));
    if(inventarEintrag && istFaustamulett(x))el.append(aktion('Angriffe zuordnen',()=>faustZuweisen(aktiverCharakter(),inventarEintrag)));
    if (inventarEintrag && window.PF_AUSR?.profilFuer(x)) {
      const c=aktiverCharakter();
      const b=aktion('Bonusstufe / Attribute ändern',()=>magischenGegenstandKonfigurieren(x,c,inventarEintrag));
      b.disabled=!c||!charakterSpeicherBereit;
      el.append(b);
    }
    if (hinzufuegen) {
      const c = aktiverCharakter();
      const istDynamisch = !!window.PF_AUSR?.profilFuer(x);
      if (istDynamisch) {
        const b=aktion('Bonusstufe konfigurieren',()=>magischenGegenstandKonfigurieren(x,c));
        b.disabled=!c||!charakterSpeicherBereit;
        el.append(b);
      }
      if (x.id==='ak-1027') el.append(aktion('Todespfeil konfigurieren',()=>todespfeilKonfigurieren(x,c)));
      else if (!istDynamisch) {
      const b = aktion('Zur Ausrüstung hinzufügen', () => {
        if (!c) return;
        const ok = inventarAendern(c.id, liste => [...liste, {
          id: globalThis.crypto?.randomUUID?.() || neueCharakterId(),
          grundId:x.id, gegenstand:JSON.parse(JSON.stringify(x)), anzahl:istMunition(x)?(Number(x.startmenge)||1):1,
          angelegt:false, belegtePlaetze:[], angriffe:[], material:null,
          qualitaet:null, verbesserungsbonus:0, eigenschaften:[], boni:gegenstandsBoni(x)
        }]);
        if (ok) d.close();
      });
      b.disabled = !c || !charakterSpeicherBereit || (!!basis.varianten62?.length&&!x.ausgewählteVariante62);
      el.append(b);
      if (konfigurierbar(x)) {
        el.append(aktion('Konfigurieren',()=>konfigurieren(x,c)));
      }
      if(istMunition(x) && String(x.id||'').startsWith('ark38-')) {
        el.append(aktion('Munition konfigurieren (Qualität / Magie)',()=>munitionKonfigurieren(x,c)));
      }
      } // Basis-Gegenstände mit auswählbaren Bonusstufen nicht unkonfiguriert hinzufügen.
    }
    el.append(text('h3', 'Beschreibung'));
    if(x.dynamischeSchriftrolle46||x.dynamischerTrank45||x.dynamischerZauberstab48)zauberDetails52(el,x);
    else el.append(text('p', x.beschreibung || 'Noch nicht erfasst.', 'zauber-pergament-beschreibung-600'));
    if (x.pruefstatus) el.append(text('p', x.pruefstatus, 'ausr-pruefung'));
    el.append(text('h3','Boni und Modifikatoren'));
    const boni=gegenstandsBoni(x);
    if(!boni.length) el.append(text('p',window.PF_AUSR?.profilFuer(x)
      ? 'Bonusstufe noch nicht konfiguriert.' : 'Keine strukturierten Boni erfasst.'));
    for(const b of boni) el.append(text('p',b.bedingt?b.bonusart+': '+b.hinweis:b.ziel+' · '+b.bonusart+' · '+(b.hinweis||plus(b.wert))));
    if (!d.open) d.showModal();
  }

  // ARK S. 48–51. Materialauswahl bewusst konservativ für bekannte Grundtypen.
  const zahl = v => /^[-+]?\d+(?:[.,]\d+)?/.test(String(v)) ? Number(String(v).match(/^[-+]?\d+(?:[.,]\d+)?/)[0].replace(',','.')) : null;
  const plus = n => (n>0?'+':'')+n;
  const holzwaffen = new Set(('bo-stab|blasrohr|kampfstab|keule|knuppel|miri-keule|zweihandige keule|holzpflock|' +
    'kurzbogen|langbogen|kompositkurzbogen|kompositlangbogen|kurzspeer|langspeer|speer|wurfspeer|wurfpfeil|sibat|tonfa|pfeilrohre').split('|'));
  const metallwaffen = new Set(('bajonett|bardiche|bastardschwert|beil|chakram|dolch|dreizack|erdspalter|falcata|falchion|gladius|glefe|glefe-guisarme|guisarme|hacke|handaxt|hakenaxt|hakenlanze|hellebarde|hippe|' +
    'hundsschnitter|hunga-munga|kama|katana|kerambit|klingenbrecherdolch|knochelaxt|kopesch|krieghammer|kriegshammer|krummsabel|krummschwert|kukri|kurzschwert|langschwert|lanze|leichter hammer|leichter streitflegel|leichter streithammer|leichter streitkolben|' +
    'meteor-hammer|morgenstern|naginata|neunringbreitschwert|nodachi|ogerhaken|panzerhandschuh|pata|pferdeschlachter|quadrens|ranseur|rapier|rhokaschwert|rhomphaia|sai|saufeder|schang gou|schlagring|schotel|' +
    'schwerer streitflegel|schwerer streitkolben|scizore|sense|siangham|sica|sichel|stachelhandschuh|stachelkette|sternmesser|stossdolch|streitaxt|streithammer|streitkolben|streitsprengel|tekko-kagi|tempelschwert|tigergabel|urumi|wakizashi|wurfaxt|zahnsabel|zweihander|zweihandige axt|zwergische streitaxt').split('|'));
  function istDoppelwaffe(x) {
    return x.doppelwaffe62 === true || /(?:^|[,;/]\s*)doppelwaffe\b/i.test(x.waffenwerte?.Speziell || '') ||
      Object.entries(x.waffenwerte || {}).some(([k,v])=>k.startsWith('Schaden (') && /\d+\s*\/\s*\d/.test(String(v)));
  }
  function konfigurierbar(x) {
    return !istMunition(x) && /^Gewöhnlich/.test(x.kategorie||'') && /Waffe|Rüstung|Schild/.test(x.kategorie||'') &&
      !/shuriken|waffenloser schlag/i.test(x.name) && !x.konfigurationsalias60 &&
      (!istDoppelwaffe(x) || materialien(x).includes('Schwarzholz')) && Number.isFinite(x.preis_gm);
  }
  function materialien(x) {
    const w=istWaffe(x), name=norm(x.name), schild=/schild/i.test(x.kategorie);
    const metall=w?(x.materialbasis==='Metall'||(!x.materialbasis&&metallwaffen.has(name))):/stahl|ketten|ritterrustung|brustplatte|schuppenpanzer|plattenpanzer|schienenpanzer/.test(name);
    const holz=w?(x.materialbasis==='Holz'||(!x.materialbasis&&holzwaffen.has(name))):schild&&/holz/.test(name);
    const gewicht=gewichtAlsPfund(x);
    const m=['Standardmaterial'];
    if(metall && !istDoppelwaffe(x)){if(!schild)m.push('Adamant');if(w)m.push('Kaltes Eisen','Alchemistensilber');if(!w||gewicht!==null)m.push('Mithral');}
    if(holz && gewicht!==null)m.push('Schwarzholz');
    return m;
  }
  // Teilmenge nach ARK S. 114–123 (Rüstungen/Schilde), S. 134–147 (Waffen); Kernregeln zur Befestigung ergänzend.
  // Bonusäquivalente erhöhen den PREIS, nicht den tatsächlichen Verbesserungsbonus.
  const eigenschaftKatalog = [
    {id:'verderben',name:'Verderben',art:'waffe',seite:147,bonus:1,hinweis:'+2 auf den Verbesserungsbonus und +2W6 Schaden gegen den gewählten Feind.'},
    {"id": "distanz", "name": "Distanz", "art": "waffe", "seite": 136, "hinweis": "Verdoppelt die Grundreichweite.", "bonus": 1, "fern": true},
    {"id": "suchen", "name": "Suchen", "art": "waffe", "seite": 145, "hinweis": "Ignoriert Fehlschlagschancen durch Tarnung; Zielfeld muss bekannt sein.", "bonus": 1, "fern": true},
    {"id": "werfen", "name": "Werfen", "art": "waffe", "seite": 148, "hinweis": "Grundreichweite 3 m als Wurfwaffe.", "bonus": 1, "nah": true},
    {"id": "donner", "name": "Donner", "art": "waffe", "seite": 137, "hinweis": "Bei kritischem Treffer zusätzlicher Schallschaden: 1W8 je Multiplikatorstufe über ×1.", "bonus": 1},
    {"id": "gnade", "name": "Gnade", "art": "waffe", "seite": 140, "hinweis": "Aktiv: +1W6 Schaden; sämtlicher Schaden nichttödlich. Abschaltbar.", "bonus": 1},
    {"id": "saeure", "name": "Säure", "art": "waffe", "seite": 144, "hinweis": "Aktiv: +1W6 Säureschaden.", "bonus": 1, "gruppe": "waffensaeure"},
    {"id": "saeureexplosion", "name": "Säureexplosion", "art": "waffe", "seite": 144, "hinweis": "Säureschaden wie Säure; zusätzlicher Säureschaden bei kritischen Treffern.", "bonus": 2, "gruppe": "waffensaeure"},
    {"id": "eisinferno", "name": "Eisinferno", "art": "waffe", "seite": 138, "hinweis": "Wie Eis, zusätzlich Kälteschaden bei kritischen Treffern.", "bonus": 2, "gruppe": "waffeneis"},
    {"id": "blitzinferno", "name": "Blitzinferno", "art": "waffe", "seite": 136, "hinweis": "Wie Blitz, zusätzlich Elektrizitätsschaden bei kritischen Treffern.", "bonus": 2, "gruppe": "waffenblitz"},
    {"id": "geisterruestung", "name": "Geisterhafte Berührung", "art": "beide", "seite": 116, "hinweis": "Schutz wirkt auch gegen körperlose Angriffe gemäß Sonderregel.", "bonus": 3},
    {"id": "geschossabwehr", "name": "Geschossabwehr", "art": "schild", "seite": 116, "hinweis": "Einmal pro Runde Reflexwurf gegen SG 20 plus Verbesserungsbonus des Geschosses bzw. der Waffe.", "bonus": 2},
    {"id": "unverwundbarkeit", "name": "Unverwundbarkeit", "art": "ruestung", "seite": 122, "hinweis": "Schadensreduzierung 5/Magie.", "bonus": 3},
    {"id": "schattenwandeln-verbessert", "name": "Schattenwandeln (verbessert)", "art": "ruestung", "seite": 120, "hinweis": "Kompetenzbonus +10 auf Heimlichkeit.", "festpreis": 15000, "gruppe": "schatten"},
    {"id": "schluepfrigkeit", "name": "Schlüpfrigkeit", "art": "ruestung", "seite": 120, "hinweis": "Kompetenzbonus +5 auf Entfesselungskunst; Rüstungsmalus bleibt.", "festpreis": 3750, "gruppe": "schluepfrigkeit"},
    {"id": "schluepfrigkeit-verbessert", "name": "Schlüpfrigkeit (verbessert)", "art": "ruestung", "seite": 120, "hinweis": "Kompetenzbonus +10 auf Entfesselungskunst; Rüstungsmalus bleibt.", "festpreis": 15000, "gruppe": "schluepfrigkeit"},
    {"id": "schluepfrigkeit-maechtig", "name": "Schlüpfrigkeit (mächtig)", "art": "ruestung", "seite": 120, "hinweis": "Kompetenzbonus +15 auf Entfesselungskunst; Rüstungsmalus bleibt.", "festpreis": 33750, "gruppe": "schluepfrigkeit"},
    {"id": "energieresistenz-feuer-verbessert", "name": "Energieresistenz (verbessert, Feuer)", "art": "beide", "seite": 116, "hinweis": "Resistenz 20 gegen Feuer.", "festpreis": 42000, "gruppe": "energie-feuer"},
    {"id": "energieresistenz-feuer-maechtig", "name": "Energieresistenz (mächtig, Feuer)", "art": "beide", "seite": 116, "hinweis": "Resistenz 30 gegen Feuer.", "festpreis": 66000, "gruppe": "energie-feuer"},
    {"id": "energieresistenz-kaelte-verbessert", "name": "Energieresistenz (verbessert, Kälte)", "art": "beide", "seite": 116, "hinweis": "Resistenz 20 gegen Kälte.", "festpreis": 42000, "gruppe": "energie-kaelte"},
    {"id": "energieresistenz-kaelte-maechtig", "name": "Energieresistenz (mächtig, Kälte)", "art": "beide", "seite": 116, "hinweis": "Resistenz 30 gegen Kälte.", "festpreis": 66000, "gruppe": "energie-kaelte"},
    {"id": "energieresistenz-blitz-verbessert", "name": "Energieresistenz (verbessert, Elektrizität)", "art": "beide", "seite": 116, "hinweis": "Resistenz 20 gegen Elektrizität.", "festpreis": 42000, "gruppe": "energie-blitz"},
    {"id": "energieresistenz-blitz-maechtig", "name": "Energieresistenz (mächtig, Elektrizität)", "art": "beide", "seite": 116, "hinweis": "Resistenz 30 gegen Elektrizität.", "festpreis": 66000, "gruppe": "energie-blitz"},
    {"id": "energieresistenz-saeure", "name": "Energieresistenz (Säure)", "art": "beide", "seite": 116, "hinweis": "Resistenz 10 gegen Säure.", "festpreis": 18000, "gruppe": "energie-saeure"},
    {"id": "energieresistenz-saeure-verbessert", "name": "Energieresistenz (verbessert, Säure)", "art": "beide", "seite": 116, "hinweis": "Resistenz 20 gegen Säure.", "festpreis": 42000, "gruppe": "energie-saeure"},
    {"id": "energieresistenz-saeure-maechtig", "name": "Energieresistenz (mächtig, Säure)", "art": "beide", "seite": 116, "hinweis": "Resistenz 30 gegen Säure.", "festpreis": 66000, "gruppe": "energie-saeure"},
    {"id": "energieresistenz-schall", "name": "Energieresistenz (Schall)", "art": "beide", "seite": 116, "hinweis": "Resistenz 10 gegen Schall.", "festpreis": 18000, "gruppe": "energie-schall"},
    {"id": "energieresistenz-schall-verbessert", "name": "Energieresistenz (verbessert, Schall)", "art": "beide", "seite": 116, "hinweis": "Resistenz 20 gegen Schall.", "festpreis": 42000, "gruppe": "energie-schall"},
    {"id": "energieresistenz-schall-maechtig", "name": "Energieresistenz (mächtig, Schall)", "art": "beide", "seite": 116, "hinweis": "Resistenz 30 gegen Schall.", "festpreis": 66000, "gruppe": "energie-schall"},

    {id:'aufflammen', name:'Aufflammen', art:'waffe', bonus:1, gruppe:'waffenfeuer', hinweis:'+1W6 Feuerschaden (bei Aktivierung).'},
    {id:'frost', gruppe:'waffeneis', name:'Eis', art:'waffe', bonus:1, hinweis:'+1W6 Kälteschaden.'},
    {id:'schock', gruppe:'waffenblitz', name:'Blitz', art:'waffe', bonus:1, hinweis:'+1W6 Elektrizitätsschaden.'},
    {id:'scharf', name:'Schärfe', art:'waffe', bonus:1, nah:true, schneidend:true, hinweis:'Verdoppelt den kritischen Bedrohungsbereich; nicht kumulativ mit Verbesserter Kritischer Treffer.'},
    {id:'geisterberuehrung', name:'Geisterhafte Berührung', art:'waffe', bonus:1, nah:true, hinweis:'Trifft körperlose Gegner regelgemäß.'},
    {id:'verteidigung', name:'Schutz', art:'waffe', bonus:1, nah:true, hinweis:'Verbesserungsbonus kann situativ auf die RK übertragen werden (manuelle Entscheidung).'},
    {id:'heilig', name:'Heilig', art:'waffe', bonus:2, hinweis:'+2W6 Schaden gegen böse Kreaturen.'},
    {id:'unheilig', name:'Unheilig', art:'waffe', bonus:2, hinweis:'+2W6 Schaden gegen gute Kreaturen.'},
    {id:'flammeninferno', name:'Flammeninferno', art:'waffe', bonus:2, gruppe:'waffenfeuer', hinweis:'Aufflammen und zusätzlicher Feuerschaden bei kritischen Treffern.'},
    {id:'schnelligkeit', name:'Schnelligkeit', art:'waffe', bonus:3, hinweis:'Zusätzlicher Angriff bei vollem Angriff (nicht mit Hast kumulativ).'},
    {id:'ausgewogen', name:'Ausgewogen', art:'ruestung', bonus:1, nichtSchwer:true, hinweis:'Sonderregel laut Ausrüstungskompendium.'},
    {id:'befestigung-leicht', name:'Befestigung (leicht)', art:'beide', bonus:1, gruppe:'befestigung', hinweis:'25 % Chance, kritische Treffer und Hinterhältige Angriffe zu vereiteln.'},
    {id:'befestigung-mittel', name:'Befestigung (mittel)', art:'beide', bonus:3, gruppe:'befestigung', hinweis:'50 % Chance, kritische Treffer und Hinterhältige Angriffe zu vereiteln.'},
    {id:'befestigung-schwer', name:'Befestigung (schwer)', art:'beide', bonus:5, gruppe:'befestigung', hinweis:'75 % Chance, kritische Treffer und Hinterhältige Angriffe zu vereiteln.'},
    {id:'schattenwandeln', name:'Schattenwandeln', art:'ruestung', festpreis:3750, gruppe:'schatten', hinweis:'Kompetenzbonus +5 auf Heimlichkeit.'},
    {id:'schattenwandeln-maechtig', name:'Schattenwandeln (mächtig)', art:'ruestung', festpreis:33750, gruppe:'schatten', hinweis:'Kompetenzbonus +15 auf Heimlichkeit.'},
    {id:'schmettern', name:'Schmettern', art:'schild', bonus:1, hinweis:'Verbesserter Schaden beim Schildstoß.'},
    {id:'geschosse-anziehend', name:'Geschosse anziehend', art:'schild', bonus:1, hinweis:'Magische Geschosse können auf den Schild gelenkt werden.'},
    {id:'energieresistenz-feuer', gruppe:'energie-feuer', name:'Energieresistenz (Feuer)', art:'beide', festpreis:18000, hinweis:'Resistenz 10 gegen Feuer.'},
    {id:'energieresistenz-kaelte', gruppe:'energie-kaelte', name:'Energieresistenz (Kälte)', art:'beide', festpreis:18000, hinweis:'Resistenz 10 gegen Kälte.'},
    {id:'energieresistenz-blitz', gruppe:'energie-blitz', name:'Energieresistenz (Elektrizität)', art:'beide', festpreis:18000, hinweis:'Resistenz 10 gegen Elektrizität.'},
  ];
  function istFernkampfwaffe(x) { return /Fernkampfwaffen/i.test(x.waffenwerte?.Art||'') || /armbrust|bogen|schleuder|blasrohr/i.test(x.name||''); }
  function eigenschaftenFuer(x) {
    const w=istWaffe(x), schild=/schild/i.test(x.kategorie||''), art=w?'waffe':schild?'schild':'ruestung';
    return [...eigenschaftKatalog,...eigenschaftenAusDaten].filter(e => (e.art===art || (e.art==='beide' && art!=='waffe')) &&
      (!e.schildLeichtOderSchwer || /^(Leichter|Schwerer)\s+(Holz|Stahl)schild$/i.test(x.name||'')) &&
      (!e.nah || !istFernkampfwaffe(x)) &&
      (!e.fern || istFernkampfwaffe(x)) &&
      (!e.nichtSchwer || !/^Schwere/i.test(String(x.ruestungswerte?.Art||''))) &&
      (!e.schneidend || /H|S/.test(String(x.waffenwerte?.Schadensart||'')))).sort((a,b)=>a.name.localeCompare(b.name,'de'));
  }
  function ausgewaehlteEigenschaften(x, ids) {
    const erlaubt=eigenschaftenFuer(x);
    const vorhandene=new Set(Array.isArray(ids)?ids:[]);
    const verwendet=new Set();
    return erlaubt.filter(e=>{
      if(!vorhandene.has(e.id))return false;
      if(e.gruppe && verwendet.has(e.gruppe))return false;
      if(e.gruppe)verwendet.add(e.gruppe);
      return true;
    });
  }
  function kritBereichScharf(waffenwerte) {
    if(!waffenwerte?.Kritisch) return;
    const alt=String(waffenwerte.Kritisch);
    const treffer=alt.match(/(?:^|\s)(1[5-9]|20)\s*[-–]\s*20/i);
    const start=treffer?Number(treffer[1]):20;
    const neu=Math.max(1,21-2*(21-start));
    waffenwerte.Kritisch=(neu===20?'20':neu+'-20')+'/'+(alt.match(/[x×]\s*[234]/i)?.[0]||'x2').replace('×','x');
  }
  function modifizieren(x,q,n,m,eigenschaften=[]) {
    const w=istWaffe(x), schild=/schild/i.test(x.kategorie), r={...x.ruestungswerte}, art=r.Art||'', gewicht=gewichtAlsPfund(x), mw=q!=='Normal'||['Adamant','Mithral','Schwarzholz'].includes(m);
    const eigenschaftenAuswahl=q==='Magisch'?ausgewaehlteEigenschaften(x,eigenschaften):[];
    const eigBonus=eigenschaftenAuswahl.reduce((sum,e)=>sum+(e.bonus||0),0);
    const gesamtbonus=n+eigBonus;
    if(gesamtbonus>10) throw new RangeError('Verbesserungsbonus und Eigenschaften dürfen zusammen höchstens +10 ergeben.');
    let kosten=x.preis_gm+(mw?(w?(istDoppelwaffe(x)?600:300):150):0)+(w?2000:1000)*gesamtbonus*gesamtbonus+eigenschaftenAuswahl.reduce((sum,e)=>sum+(e.festpreis||0),0), malus=mw?1:0, hinweise=[];
    if(m==='Adamant'){kosten+=(w?3000:/^Leichte/.test(art)?5000:/^Mittelschwere/.test(art)?10000:15000)-(w?300:150);const sr=/^Leichte/.test(art)?1:/^Mittelschwere/.test(art)?2:3;if(!w&&!schild)r.SR=sr+'/–';hinweise.push(w?'Ignoriert Härte unter 20 beim Angriff auf Gegenstände.':'SR '+sr+'/–');}
    if(m==='Kaltes Eisen'){kosten+=x.preis_gm+(n?2000:0);hinweise.push('Kaltes Eisen zur Überwindung von SR.');}
    if(m==='Alchemistensilber'){kosten+=/leicht/i.test(x.waffenwerte?.Art)?20:/zweihand/i.test(norm(x.waffenwerte?.Art))?180:90;hinweise.push('Gilt als Silber zur Überwindung von SR. Bei Hieb- oder Stichschaden −1 Schaden (mindestens 1).');}
    if(m==='Mithral'){kosten+=(w?500*gewicht:schild?1000:/^Leichte/.test(art)?1000:/^Mittelschwere/.test(art)?4000:9000)-(w?300:150);malus=3;hinweise.push(w?'Gilt als Silber zur Überwindung von SR.':'Rüstung gilt für Bewegung als eine Kategorie leichter; Umgang unverändert.');if(!w){if(zahl(r['Max. GE-Bonus'])!==null)r['Max. GE-Bonus']=plus(zahl(r['Max. GE-Bonus'])+2);if(zahl(r.Zauberpatzerchance)!==null)r.Zauberpatzerchance=Math.max(0,zahl(r.Zauberpatzerchance)-10)+' %';}}
    if(m==='Schwarzholz'){kosten+=10*gewicht;if(schild)malus=2;}
    const eigText=eigenschaftenAuswahl.map(e=>e.name).join(', ');
    const g={...x,name:(m==='Standardmaterial'?'':m+' – ')+x.name+(n?' +'+n:mw?' (Meisterarbeit)':'')+(eigText?', '+eigText:''),preis_gm:kosten,preis_original:format(kosten)+' GM',kategorie:n?(w?'Magische Waffe':schild?'Magischer Schild':'Magische Rüstung'):x.kategorie,magischeEigenschaften:eigenschaftenAuswahl.map(e=>({id:e.id,name:e.name,bonus:e.bonus||0,festpreis:e.festpreis||0,hinweis:e.hinweis,seite:e.seite||null})),effektiverBonus:gesamtbonus};
    if(m==='Alchemistensilber')g.material=m;
    if(['Mithral','Schwarzholz'].includes(m)&&gewicht!==null){
      g.einzelgewicht_pfd=gewicht/2;
      g.gewicht=format(gewicht/2)+' Pfd.';
    }
    // v0.61.60: Offizielle reine Materialvarianten werden aus dem regulären
    // Grundgegenstand erzeugt. Die gelisteten Beispiele behalten ihre exakten
    // Buchgewichte und Namen (bei Mithral können diese von Gewicht/2 abweichen).
    const quellvariante60=m==='Standardmaterial'?null:gegenstaende.find(v=>
      v.konfigurationsalias60?.basisId===x.id && v.konfigurationsalias60.material===m &&
      (!v.konfigurationsalias60.qualitaet || mw));
    if(quellvariante60){
      g.name=quellvariante60.name+(n?' +'+n:'')+(eigText?', '+eigText:'');
      g.gewicht=quellvariante60.gewicht;
      if(!n&&!eigenschaftenAuswahl.length){
        g.seite=quellvariante60.seite;
        g.beschreibung=quellvariante60.beschreibung;
        g.aura='Keine Aura (nicht-magisch)';
      }
    }
    if(w){g.waffenwerte={...x.waffenwerte};if(mw)g.waffenwerte.Angriffsbonus=plus(n||1);if(n)g.waffenwerte.Schadensbonus=plus(n);if(eigenschaftenAuswahl.some(e=>e.id==='scharf'))kritBereichScharf(g.waffenwerte);}
    else {g.ausruestungsplatz=schild?'Schild':'Rüstung';const key=schild?'Schildbonus':'Rüstungsbonus';const base=zahl(r[key]??r['Rüstungs-/Schildbonus']);delete r['Rüstungs-/Schildbonus'];if(base!==null)r[key]=plus(base+n);if(zahl(r.Rüstungsmalus)!==null)r.Rüstungsmalus=String(Math.min(0,zahl(r.Rüstungsmalus)+malus));for(const key of Object.keys(r))if(key.startsWith('Bewegung')&&(schild||/^Leichte/.test(art)||(m==='Mithral'&&/^Mittelschwere/.test(art))))delete r[key];g.ruestungswerte=r;}
    if(n){g.zs=3*n;g.aura=(n<=1?'Schwache':n<=3?'Durchschnittliche':'Starke')+' Bannmagie';if(w)g.aura=(n<=1?'Schwache':n<=3?'Durchschnittliche':'Starke')+' Hervorrufungsmagie';}
    hinweise.push(...eigenschaftenAuswahl.map(e=>e.name+': '+e.hinweis+(e.seite?' (ARK S. '+e.seite+')':'')));
    if(hinweise.length)g.beschreibung=(g.beschreibung||x.beschreibung||'')+' '+hinweise.join(' ');return g;
  }

  // Munition wird pro STÜCK gespeichert. Die Ausgangsmenge stammt aus dem
  // Handelsbündel (10 Bolzen / 20 Pfeile), magische Munition startet mit 1.
  function munitionKonfigurieren(basis,c){
    if(!c || !charakterSpeicherBereit || !window.PF_MUNITION)return;
    const api=window.PF_MUNITION;
    const d=dialog(), el=d.querySelector('#ausruestungPergamentText625');
    el.replaceChildren(text('h2','Munition: '+basis.name));
    const feld=(titel,optionen)=>{
      const row=text('label',titel,'ausr-konfig-feld');
      const select=document.createElement('select');
      for(const [name,value] of optionen)select.add(new Option(name,value));
      row.append(select);el.append(row);return [row,select];
    };
    const [,q]=feld('Qualität:',[['Normal','Normal'],['Meisterarbeit','Meisterarbeit'],['Magisch','Magisch']]);
    const [,mat]=feld('Material:',[['Standardmaterial','Standardmaterial'],['Kaltes Eisen','Kaltes Eisen'],['Silber (alchemistisch)','Alchemistensilber'],['Adamant','Adamant']]);
    const [bonusRow,n]=feld('Verbesserungsbonus:',[1,2,3,4,5].map(v=>['+'+v,String(v)]));
    const special=document.createElement('fieldset');special.className='ausr-eigenschaften';
    special.append(text('legend','Besondere Eigenschaften'));
    const checks=api.eigenschaften.map(e=>{
      const lab=text('label','','ausr-eigenschaft'),cb=document.createElement('input');cb.type='checkbox';
      lab.append(cb,text('span',e.name+' (+'+e.bonus+' Bonus)'));special.append(lab);return [e,cb];
    });el.append(special);
    const verderben=kreaturenauswahl(el,true);
    const preis=text('p','','ausr-konfig-preis'),meldung=text('p','','ausr-konfig-meldung');el.append(preis,meldung);
    const speichern=aktion('Zur Ausrüstung hinzufügen',()=>{
      const g=berechnen();if(!g || !aktiverCharakter() || aktiverCharakter().id!==c.id)return;
      const menge=g.munitionsKonfiguration.bonus?1:Number(basis.startmenge)||1;
      if(inventarAendern(c.id,l=>[...l,{id:globalThis.crypto?.randomUUID?.()||neueCharakterId(),grundId:basis.id,
        gegenstand:g,anzahl:menge,angelegt:false,belegtePlaetze:[],angriffe:[],boni:[]}]))d.close();
    });el.append(speichern);
    const berechnen=()=>{
      const magisch=q.value==='Magisch',mw=q.value!=='Normal';
      bonusRow.hidden=!magisch;special.hidden=!magisch;
      try{
        const ids=magisch?checks.filter(([,cb])=>cb.checked).map(([e])=>e.id):[];
        weiterVerderben(verderben,ids);
        const g=api.konfiguriereMunition(basis,q.value,magisch?Number(n.value):0,mat.value,ids);
        speichereVerderben(g,ids,verderben);
        preis.textContent='Einzelpreis: '+g.preis_original+' · Startmenge: '+(magisch?1:Number(basis.startmenge)||1);
        meldung.textContent='';speichern.disabled=false;return g;
      }catch(err){preis.textContent='';meldung.textContent=err.message;speichern.disabled=true;return null;}
    };
    q.onchange=mat.onchange=n.onchange=verderben.select.onchange=verderben.untertyp.oninput=berechnen;
    checks.forEach(([,cb])=>cb.addEventListener('change',berechnen));
    berechnen();if(!d.open)d.showModal();
  }
  function inventarDetails(e){if(e.gegenstand.verderbenZiel)return e.gegenstand;const x=inventarDaten.get(e.grundId);if(x&&e.qualitaet&&typeof x.preis_gm==='number')return modifizieren(x,e.qualitaet,Number(e.verbesserungsbonus)||0,e.material||'Standardmaterial',e.eigenschaften||[]);return e.gegenstand;}
  // Dynamisch skalierende magische Gegenstände, unabhängig von Waffen/Rüstungsqualität.
  function magischenGegenstandKonfigurieren(x,c,bestehend=null) {
    if(!c || !window.PF_AUSR) return;
    const api=window.PF_AUSR, profil=api.profilFuer(x);
    if(!profil) return;
    const basis=gegenstaende.find(v=>v.id===profil.id)||x;
    const alt=bestehend?.gegenstand?.pfKonfiguration;
    const d=dialog(), el=d.querySelector('#ausruestungPergamentText625');
    el.replaceChildren(text('h2',profil.name));
    const stufe=document.createElement('select');
    for(const n of profil.stufen)stufe.append(new Option('+'+n,String(n)));
    stufe.value=String(profil.stufen.includes(Number(alt?.stufe))?alt.stufe:profil.stufen[0]);
    const stufeLabel=text('label','Bonusstufe: ','ausr-konfig-feld');
    stufeLabel.append(stufe);el.append(stufeLabel);
    const eigChecks=[];
    if(profil.id==='ak-0759'){
      const box=document.createElement('fieldset');box.className='ausr-eigenschaften';box.append(text('legend','Besondere Rüstungseigenschaften'));
      for(const e of eigenschaftKatalog.filter(e=>['befestigung-leicht','befestigung-mittel','befestigung-schwer','geisterruestung','unverwundbarkeit'].includes(e.id)).sort((a,b)=>a.name.localeCompare(b.name,'de'))){
        const label=document.createElement('label'), check=document.createElement('input');check.type='checkbox';check.checked=(alt?.eigenschaften||[]).includes(e.id);label.append(check,document.createTextNode(' '+e.name+' (+'+e.bonus+')'));box.append(label);eigChecks.push({check,e});
      }el.append(box);
    }
    const attributFelder=[];
    if(profil.waehle){
      for(let i=0;i<profil.waehle;i++){
        const label=text('label','Attribut '+(i+1)+': ','ausr-konfig-feld');
        const select=document.createElement('select');
        for(const a of profil.gruppe) select.append(new Option(a,a));
        const altAttribut=alt?.attribute?.[i];
        select.value=profil.gruppe.includes(altAttribut)?altAttribut:profil.gruppe[i];
        label.append(select);el.append(label);attributFelder.push(select);
      }
    }else if(profil.attribute){
      el.append(text('p','Attribute: '+profil.attribute.join(', ')));
    }
    const meldung=text('p','','ausr-konfig-meldung');meldung.setAttribute('role','status');
    const preis=text('p','','ausr-konfig-preis');
    const vorschau=document.createElement('div');vorschau.className='ausr-konfig-boni';
    el.append(preis,vorschau,meldung);
    const speichern=aktion(bestehend?'Änderung übernehmen':'Zur Ausrüstung hinzufügen',()=>{
      const g=berechnen();if(!g || !aktiverCharakter() || aktiverCharakter().id!==c.id) return;
      const konfiguration=g.pfKonfiguration;
      const erfolgreich=inventarAendern(c.id,l=>bestehend
        ? l.map(e=>e.id===bestehend.id?{...e,grundId:profil.id,gegenstand:g,
            konfiguration,boni:gegenstandsBoni(g)}:e)
        : [...l,{id:globalThis.crypto?.randomUUID?.()||neueCharakterId(),grundId:profil.id,
            gegenstand:g,anzahl:1,angelegt:false,belegtePlaetze:[],angriffe:[],
            konfiguration,boni:gegenstandsBoni(g)}]);
      if(erfolgreich)d.close();
    });
    el.append(speichern);
    const berechnen=()=>{
      const attribute=attributFelder.map(s=>s.value);
      try{
        const g=api.konfiguriere(basis,Number(stufe.value),attribute,eigChecks.filter(v=>v.check.checked).map(v=>v.e.id));
        preis.textContent='Preis: '+format(g.preis_gm)+' GM · Erschaf. Kosten: '+format(g.erschaffungskosten_gm)+' GM';
        vorschau.replaceChildren(text('h3','Boni und Modifikatoren'));
        for(const b of gegenstandsBoni(g))
          vorschau.append(text('p',b.ziel+' · '+b.bonusart+' · '+(b.hinweis||plus(b.wert))));
        meldung.textContent='';speichern.disabled=false;return g;
      }catch(fehler){
        preis.textContent='';vorschau.replaceChildren();meldung.textContent=fehler.message;
        speichern.disabled=true;return null;
      }
    };
    eigChecks.forEach(v=>v.check.addEventListener('change',berechnen));
    stufe.addEventListener('change',berechnen);
    attributFelder.forEach(s=>s.addEventListener('change',berechnen));
    berechnen();
    if(!d.open)d.showModal();
  }

  function weiterVerderben(feld,ids) {
    feld.label.hidden=!ids.includes('verderben');
    if (!feld.label.hidden && !feld.wert()) throw Error('Bitte den Feind für Verderben auswählen.');
  }
  function speichereVerderben(g,ids,feld) {
    if(!ids.includes('verderben'))return;
    g.verderbenZiel=feld.wert();
    g.name+=' ('+g.verderbenZiel+')';
  }

  function konfigurieren(x,c,vorlage60=null) {
    const d=dialog(), el=d.querySelector('#ausruestungPergamentText625');el.replaceChildren(text('h2',x.name));
    const q=document.createElement('select'), bonus=document.createElement('select'), mat=document.createElement('select');
    for(const v of istDoppelwaffe(x)?['Normal','Meisterarbeit']:['Normal','Meisterarbeit','Magisch'])q.append(new Option(v,v));
    for(let i=1;i<=5;i++)bonus.append(new Option('+'+i,String(i)));
    for(const v of materialien(x))mat.append(new Option(v==="Alchemistensilber"?"Silber (alchemistisch)":v,v));
    if(vorlage60 && [...mat.options].some(o=>o.value===vorlage60.material)){
      mat.value=vorlage60.material;
      q.value='Meisterarbeit';
    }
    // Qualität zuerst, dann Material. Magische Auswahl ist bei Normal/Meisterarbeit vollständig verborgen.
    for(const [t,i] of [['Qualität: ',q],['Material: ',mat]]){
      const l=text('label',t,'ausr-konfig-feld');l.append(i);el.append(l);
    }
    const bl=text('label','Verbesserungsbonus: ','ausr-konfig-feld');bl.append(bonus);el.append(bl);
    const eigBox=document.createElement('fieldset');eigBox.className='ausr-eigenschaften';
    eigBox.append(text('legend','Besondere Eigenschaften (Mehrfachauswahl)'));
    const eigChecks=[];
    for(const e of eigenschaftenFuer(x)) {
      const row=document.createElement('label');row.className='ausr-eigenschaft';
      const cb=document.createElement('input');cb.type='checkbox';cb.value=e.id;
      row.append(cb,text('span',e.name+' ('+(e.bonus?'+'+e.bonus+' Bonus':'+'+format(e.festpreis)+' GM')+')'));
      row.title=e.hinweis; eigBox.append(row);eigChecks.push([e,cb]);
    }
    if(!eigChecks.length)eigBox.append(text('p','Keine kompatiblen Eigenschaften in dieser Ausbaustufe.'));
    el.append(eigBox);
    const verderben=kreaturenauswahl(el,true);
    const preis=text('p','', 'ausr-konfig-preis');const meldung=text('p','', 'ausr-konfig-meldung');
    meldung.setAttribute('role','status');el.append(preis,meldung);
    const auswahl=()=>eigChecks.filter(([,cb])=>cb.checked).map(([e])=>e.id);
    const berechnen=()=>{
      const zwang=['Adamant','Mithral','Schwarzholz'].includes(mat.value);
      if(zwang&&q.value==='Normal')q.value='Meisterarbeit';q.options[0].disabled=zwang;
      const magisch=q.value==='Magisch';bl.hidden=!magisch;eigBox.hidden=!magisch;
      const n=magisch?Number(bonus.value):0;
      const ids=magisch?auswahl():[];
      const eigBonus=ausgewaehlteEigenschaften(x,ids).reduce((s,e)=>s+(e.bonus||0),0);
      const gruppen= new Set();let duplikat=false;
      for(const [e,cb] of eigChecks)if(cb.checked&&e.gruppe){if(gruppen.has(e.gruppe))duplikat=true;gruppen.add(e.gruppe);}
      if(duplikat){meldung.textContent='Pro Eigenschaftsgruppe darf nur eine Variante gewählt werden.';preis.textContent='';return null;}
      if(n+eigBonus>10){meldung.textContent='Effektiver Gesamtbonus darf +10 nicht überschreiten ('+(n+eigBonus)+').';preis.textContent='';return null;}
      meldung.textContent='';
      try{weiterVerderben(verderben,ids);}
      catch(fehler){meldung.textContent=fehler.message;preis.textContent='';return null;}
      const g=modifizieren(x,q.value,n,mat.value,ids);
      speichereVerderben(g,ids,verderben);
      preis.textContent='Preis: '+g.preis_original+(magisch?' · effektiv +'+g.effektiverBonus:'');
      return {n,g,ids};
    };
    q.onchange=bonus.onchange=mat.onchange=verderben.select.onchange=verderben.untertyp.oninput=berechnen;
    eigChecks.forEach(([,cb])=>cb.addEventListener('change',berechnen));
    berechnen();
    const hinzufuegen=aktion('Zur Ausrüstung hinzufügen',()=>{
      if(!c)return;const ergebnis=berechnen();if(!ergebnis)return;
      const {n,g,ids}=ergebnis;
      if(inventarAendern(c.id,l=>[...l,{id:globalThis.crypto?.randomUUID?.()||neueCharakterId(),grundId:x.id,gegenstand:g,anzahl:1,angelegt:false,belegtePlaetze:[],angriffe:[],material:mat.value,qualitaet:q.value,verbesserungsbonus:n,eigenschaften:ids,boni:gegenstandsBoni(g)}]))d.close();
    });
    el.append(hinzufuegen);
    const origBerechnen=berechnen;
    const refresh=()=>{hinzufuegen.disabled=!origBerechnen()||!c||!charakterSpeicherBereit;};
    q.onchange=bonus.onchange=mat.onchange=verderben.select.onchange=verderben.untertyp.oninput=refresh;
    eigChecks.forEach(([,cb])=>cb.addEventListener('change',refresh));
    refresh();
  }
  function trefferAktualisieren() {
    const treffer = root.querySelector('#ausrTreffer625');
    const anzahl = root.querySelector('#ausrAnzahl625');
    if (!treffer || !anzahl) return;
    treffer.replaceChildren();
    const suche = norm(suchtext.trim());
    // Genau wie beim Zauberlexikon: keine Gegenstandsliste, bevor gesucht wird.
    if (!suche) {
      anzahl.textContent = '';
      anzahl.hidden = true;
      return;
    }
    const gefunden = gegenstaende.filter(x => {
      if(!norm(`${x.name || ''} ${x.name_en || ''} ${x.varianten62?.map(v=>v.name).join(' ')||''}`).includes(suche))return false;
      // Materialvarianten nicht zusätzlich zum Grundgegenstand unter normalen
      // Waffen-/Rüstungsbegriffen anbieten. Bei Materialsuche bleiben sie als
      // Einstieg in die passende Konfiguration auffindbar.
      if(x.konfigurationsalias60){
        const {suchpraefix,suchbegriffe}=x.konfigurationsalias60;
        if(suchbegriffe){
          if(!suchbegriffe.some(begriff=>suche.includes(begriff)))return false;
        }else if(suchpraefix?!suche.startsWith(suchpraefix):!/^(adamant|mithral)/.test(suche))return false;
      }
      return true;
    }).sort((a,b) => String(a.name || '').localeCompare(String(b.name || ''), 'de'));
    anzahl.textContent = `${gefunden.length} Treffer`;
    anzahl.hidden = false;
    if (!gefunden.length) {
      treffer.append(text('p', 'Keine passenden Gegenstände gefunden.', 'ausr-hinweis'));
      return;
    }
    for (const x of gefunden.slice(0, 100)) {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'zauber-lexikon-trefferknopf-600 ausr-treffer';
      b.append(text('strong', x.name));
      if(x.konfigurationsalias60){
        const basis=gegenstaende.find(v=>v.id===x.konfigurationsalias60.basisId);
        b.append(text('small',basis
          ? 'Materialvariante · '+basis.name+' konfigurieren'
          : 'Materialvariante'));
        b.addEventListener('click',()=>{
          if(!basis){zeigeGegenstand(x);return;}
          const c=aktiverCharakter();
          if(c&&charakterSpeicherBereit)konfigurieren(basis,c,x.konfigurationsalias60);
          else zeigeGegenstand(basis);
        });
      }else{
        if (x.name_en) b.append(text('small', x.name_en));
        else if (x.kategorie) b.append(text('small', x.kategorie));
        b.addEventListener('click', () => zeigeGegenstand(x));
      }
      treffer.append(b);
    }
    if (gefunden.length > 100) treffer.append(text('p', 'Es werden die ersten 100 Treffer angezeigt. Bitte die Suche verfeinern.', 'ausr-hinweis'));
  }

  function oberflaeche() {
    root.innerHTML = `
      <details class="zauber-lexikon-600 ausr-lexikon" id="ausrLexikon625">
        <summary><img src="assets/runes/Ausruestungskompendium.png" alt="" aria-hidden="true" class="zauber-lexikon-rune-612 ausr-titelrune"><span>Ausrüstungskompendium</span></summary>
        <div class="zauber-lexikon-inhalt-602 ausr-inhalt">
          <div class="zauber-lexikon-suche-600 ausr-suche">
            <input type="search" id="ausrSuche625" autocomplete="off" placeholder="Gegenstandsname …" aria-label="Ausrüstungskompendium durchsuchen">
            <button type="button" class="ausr-suche-leeren rune-action-icon" id="ausrSucheLeeren634" aria-label="Suche löschen" title="Suche löschen"><img src="assets/runes/delete.png?v=06127" alt=""></button>
          </div>

          <div class="ausr-erschaffen-runen47">
            <button type="button" title="Trank / Öl erschaffen" aria-label="Trank / Öl erschaffen" id="ausrTrankAnlegen645"><img src="assets/runes/Trank-Rune.webp?v=61.47" alt=""></button>
            <button type="button" title="Schriftrolle erschaffen" aria-label="Schriftrolle erschaffen" id="ausrSchriftAnlegen646"><img src="assets/runes/Schriftrolle.webp?v=61.47" alt=""></button>
            <button type="button" title="Zauberstab erschaffen / erwerben" aria-label="Zauberstab erschaffen / erwerben" id="ausrZauberstab647"><img src="assets/runes/Zauberstab.webp?v=61.49" alt=""></button>
            <button type="button" title="Gegenstand erschaffen" aria-label="Gegenstand erschaffen" id="ausrErschaffen644"><img src="assets/runes/Gegenstaende.webp?v=61.47" alt=""></button>
          </div>
          <span id="ausrAnzahl625" class="ausr-trefferzahl" aria-live="polite" hidden></span>
          <div class="zauber-lexikon-treffer-600 ausr-trefferliste" id="ausrTreffer625"></div>
        </div>
      </details>
      <details class="ausr-lexikon" open><summary><span>Meine Ausrüstung</span></summary><div class="ausr-inhalt"><div id="ausrInventar630"></div></div></details>`;
    root.querySelector('#ausrErschaffen644').addEventListener('click',ev=>{ev.preventDefault();ev.stopPropagation();const c=aktiverCharakter();if(c&&charakterSpeicherBereit)eigenerGegenstand(c);});
    root.querySelector('#ausrTrankAnlegen645').addEventListener('click',()=>{const c=aktiverCharakter();if(c&&charakterSpeicherBereit)void trankKonfigurieren(c);});
    root.querySelector('#ausrSchriftAnlegen646').addEventListener('click',()=>{const c=aktiverCharakter();if(c&&charakterSpeicherBereit)void schriftrolleKonfigurieren(c);});
    root.querySelector('#ausrZauberstab647').addEventListener('click',()=>{const c=aktiverCharakter();if(c&&charakterSpeicherBereit)void zauberstabKonfigurieren(c);});
    inventarRendern();
    const suchfeld=root.querySelector('#ausrSuche625');
    suchfeld.value=suchtext;
    suchfeld.addEventListener('input',e=>{suchtext=e.target.value;trefferAktualisieren();});
    root.querySelector('#ausrSucheLeeren634').addEventListener('click',()=>{
      suchtext='';suchfeld.value='';trefferAktualisieren();suchfeld.focus();
    });
    trefferAktualisieren();
  }

  let inventarDaten = new Map();
  let eigenschaftenAusDaten = [];

  async function laden() {
    if (ladeversuch) return ladeversuch;
    root.innerHTML = '<p class="ausr-hinweis">Ausrüstungsdaten werden geladen …</p>';
    ladeversuch = (async () => {
      try {
        const antwort = await fetch('data/ausruestung.json?v=62.00');
        if (!antwort.ok) throw new Error(`HTTP ${antwort.status}`);
        const daten = await antwort.json();
        if (!Array.isArray(daten.gegenstaende)) throw new Error('Ungültiges Datenformat');
        katalogBasis = daten;
        katalogAufbauen();
        oberflaeche();
      } catch (fehler) {
        root.replaceChildren(text('p', `Ausrüstungsdaten konnten nicht geladen werden: ${fehler.message}`, 'ausr-hinweis'));
        ladeversuch = null;
      }
    })();
    return ladeversuch;
  }

  async function ladeAdminKatalog() {
    if (!istAdminEntsperrt()) return false;
    await laden();
    if (!istAdminEntsperrt()) return false;
    if (!katalogBasis) {
      alert('Die Ausrüstungsdatenbank konnte nicht geladen werden.');
      return false;
    }
    try {
      katalogAufbauen();
      return true;
    } catch (fehler) {
      alert('Eigene Katalogeinträge konnten nicht geladen werden. '+fehler.message);
      return false;
    }
  }

  async function adminKatalogBearbeiten() {
    if (!await ladeAdminKatalog()) return;
    const d = dialog(), el = d.querySelector('#ausruestungPergamentText625');
    el.replaceChildren(text('h2','Ausrüstungsdatenbank bearbeiten'));
    const suche = document.createElement('input');
    suche.type = 'search';
    suche.placeholder = 'Name oder ID';
    suche.setAttribute('aria-label','Ausrüstung im Katalog suchen');
    const ergebnisse = document.createElement('select');
    ergebnisse.setAttribute('aria-label','Gegenstand zum Bearbeiten');
    const json = document.createElement('textarea');
    json.rows = 20;
    json.style.width = '100%';
    json.setAttribute('aria-label','Gegenstandsdatensatz als JSON');
    const status = text('p','');
    status.setAttribute('role','status');
    let id = '';
    let neu = false;
    function auswahlAktualisieren() {
      const q = norm(suche.value);
      const treffer = gegenstaende.filter(x=>x.id===id || norm(x.name).includes(q) || norm(x.id).includes(q)).slice(0,100);
      const ausgewaehlt = gegenstaende.find(x=>x.id===id);
      if (ausgewaehlt && !treffer.includes(ausgewaehlt)) treffer.unshift(ausgewaehlt);
      ergebnisse.replaceChildren(new Option('Datensatz auswählen',''),...treffer.map(x=>new Option(x.name,x.id)));
      ergebnisse.value = id;
    }
    suche.addEventListener('input',auswahlAktualisieren);
    ergebnisse.addEventListener('change',()=>{
      const x = gegenstaende.find(v=>v.id===ergebnisse.value);
      id = x?.id || '';
      neu = false;
      json.value = x ? JSON.stringify(x,null,2) : '';
      status.textContent = '';
    });
    const anlegen = aktion('Neuer Datensatz',()=>{
      id = 'eigen-'+neueCharakterId();
      neu = true;
      ergebnisse.value = '';
      json.value = JSON.stringify({id,eigen:true,name:'',kategorie:'Abenteurer-Ausrüstung'},null,2);
      status.textContent = '';
      json.focus();
    });
    const speichern = aktion('Datensatz speichern',()=>{
      if (!istAdminEntsperrt() || !id) return;
      try {
        const x = JSON.parse(json.value);
        if (!x || Array.isArray(x) || x.id!==id || typeof x.name!=='string' || !x.name.trim() ||
            typeof x.kategorie!=='string' || !x.kategorie.trim()) {
          throw new Error('ID beibehalten und Name sowie Kategorie angeben.');
        }
        const eintrag = {...x,name:x.name.trim(),...(neu?{eigen:true}:{})};
        katalogSpeichern(eintrag);
        neu = false;
        json.value = JSON.stringify(eintrag,null,2);
        auswahlAktualisieren();
        status.textContent = 'Gespeichert.';
      } catch (fehler) {
        status.textContent = 'Speichern fehlgeschlagen. '+fehler.message;
      }
    });
    el.append(suche,ergebnisse,anlegen,text('p','Materialbasis für Waffen bei Bedarf als materialbasis mit Metall oder Holz angeben.'),json,speichern,status);
    auswahlAktualisieren();
    if (!d.open) d.showModal();
  }

  async function adminKatalogExportieren() {
    if (!await ladeAdminKatalog()) return;
    const daten = {...katalogBasis,gegenstaende};
    if (Array.isArray(daten.archivierte_gegenstaende)) {
      daten.archivierte_gegenstaende = daten.archivierte_gegenstaende.map(korrigiereName);
    }
    const url = URL.createObjectURL(new Blob([JSON.stringify(daten,null,2)+'\n'],{type:'application/json'}));
    const a = document.createElement('a');
    a.href = url;
    a.download = 'ausruestung.json';
    document.body.append(a);
    a.click();
    a.remove();
    setTimeout(()=>URL.revokeObjectURL(url),1000);
  }

  document.getElementById('btnAusruestungAdmin6209')?.addEventListener('click',adminKatalogBearbeiten);
  document.getElementById('btnAusruestungExport6209')?.addEventListener('click',adminKatalogExportieren);

  btn.addEventListener('click', () => {
    zeigeSeite('ausruestung');
    document.querySelectorAll('nav button').forEach(element => element.classList.remove('active'));
    btn.classList.add('active');
    if (!ladeversuch) void laden();
    else inventarRendern();
  });
  function aktualisiereEigeneVorlagen() {
    try {
      const vorlagen = migriereEigeneVorlagen();
      if (katalogBasis) {
        katalogAufbauen(vorlagen);
        trefferAktualisieren();
      }
    } catch (fehler) {
      console.warn('Eigene Ausrüstungsvorlagen konnten nicht übernommen werden.',fehler);
    }
  }
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded',aktualisiereEigeneVorlagen,{once:true});
  } else {
    aktualisiereEigeneVorlagen();
  }
  document.addEventListener('pf-charakter-importiert',()=>{
    aktualisiereEigeneVorlagen();
    inventarRendern();
  });
  // Auch globale Charakterwechsel berücksichtigen, ohne die Suchansicht neu aufzubauen.
  const vorher = window.aktualisiereAlleAnsichten;
  window.aktualisiereAlleAnsichten = function(...args) {
    const result = vorher.apply(this,args); inventarRendern(); return result;
  };
})();

