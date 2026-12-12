/* Das azlantische Helferlein 0.61.45 – Tränke und Öle.
 * Daten: vorhandene Zauberdatenbank + lokale Benutzer-/Admin-Zauber.
 * Die Berechnung ist absichtlich getrennt von automatischen Effekten/Zeit.
 */
(() => {
  'use strict';
  const ALIASE = Object.freeze({
    Barden:'Barde', Druiden:'Druide', Alchemisten:'Alchemist', Hexen:'Hexe',
    Kampfmagier:'Kampfmagus'
  });
  // Dieselben Grad-Anfangsstufen wie in zauber.js (0.61.44).
  const START = Object.freeze({
    voll:{0:1,1:1,2:3,3:5},
    spontan9:{0:1,1:1,2:4,3:6},
    sechs:{0:1,1:1,2:4,3:7},
    vier:{1:4,2:7,3:10}
  });
  const TYP = Object.freeze({
    Alchemist:'sechs',Antipaladin:'vier',Arkanist:'voll',Barde:'sechs',
    Blutwüter:'vier',Druide:'voll',Ermittler:'sechs',Hexe:'voll',
    Hexenmeister:'spontan9',Inquisitor:'sechs',Jäger:'sechs',
    Kampfmagus:'sechs',Kleriker:'voll',Kriegspriester:'sechs',
    Magier:'voll',Mystiker:'spontan9',Paladin:'vier',Paktmagier:'sechs',
    Schamane:'voll',Skalde:'sechs',Waldläufer:'vier'
  });
  const EINSCHRAENKUNG = 'Keine automatische Eignungsprüfung für Sonderfälle; Zauberbeschreibung und Voraussetzungen prüfen.';
  const norm = s => String(s||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLocaleLowerCase('de');
  function readJson(key, fallback) {
    try {const v=JSON.parse(localStorage.getItem(key));return v === null ? fallback : v;}
    catch {return fallback;}
  }
  let daten = null, versuch = null;
  function kombiniere(raw) {
    const aenderungen=readJson('pf-admin-zauber-aenderungen',{});
    const eigene=readJson('pf-benutzer-zauber',[]);
    const adminNeu=readJson('pf-admin-zauber-neu',[]);
    const grund=raw.map(z=>{const override={...(aenderungen[z.id]||{})};
      // Gleiche Priorität wie zauber.js: ein altes knappes Override darf nicht
      // die aktualisierte vollständige Regelbeschreibung ersetzen.
      if(String(z.beschreibung||'').length>300&&String(override.beschreibung||'').length<300)delete override.beschreibung;
      return {...z,...override,id:z.id};});
    return [...grund,...(Array.isArray(eigene)?eigene:[]),...(Array.isArray(adminNeu)?adminNeu:[])].filter(z=>z&&z.name);
  }
  async function load() {
    if(daten)return kombiniere(daten);
    if(versuch)return versuch.then(()=>kombiniere(daten));
    versuch=(async()=>{
      const r=await fetch('data/zauber.json?v=61.45');
      if(!r.ok)throw new Error('Zauberdaten konnten nicht geladen werden (HTTP '+r.status+').');
      const json=await r.json();
      if(!Array.isArray(json.zauber))throw new Error('Ungültige Zauberdaten.');
      daten=json.zauber;
      return kombiniere(daten);
    })();
    try{return await versuch;}catch(e){versuch=null;throw e;}
  }
  function minZS(klasse, grad) {
    return window.PF_ZG46.minZS(klasse,grad);
  }
  function optionen(z) {
    const rezept=z?.arkTrankrezept;
    if(!rezept)return window.PF_ZG46.optionen(z).filter(o=>o.grad<=3);
    const passend=window.PF_ZG46.roheOptionen(z).filter(o=>o.grad===rezept.grad&&o.zs<=rezept.zs);
    const klasse=passend[0]?.klasse||'ARK-Tabelle';
    return [{klasse,grad:rezept.grad,zs:rezept.zs,tabelle:rezept}];
  }
  function trankauswahl(daten) {
    const nachId=new Map(daten.map(z=>[String(z.id),z]));
    const rezepte=window.PF_PREIS59.trankrezepte.flatMap(rezept=>{
      const zauber=nachId.get(rezept.zauberId);
      if(!zauber)return [];
      const eintrag={...zauber,...rezept.zauberdaten,arkTrankrezept:rezept,auswahlId:rezept.id};
      return optionen(eintrag).length?[eintrag]:[];
    });
    const offiziell=new Set(rezepte.map(z=>String(z.id)));
    return [...rezepte,...daten.filter(z=>!offiziell.has(String(z.id)))];
  }
  function zielart(z) {
    const ziel=norm(z.ziel), rw=norm(z.reichweite);
    if(/^(du|personlich)$/.test(rw)||/^du$/.test(ziel)||/personlich/.test(rw)&&!/beruhrung/.test(rw))return null;
    if(!ziel||ziel==='-'||/radius|kegel|linie|ausbreitung|strahl|kugel|explosion|umkreis|bereich/.test(ziel))return null;
    // Flächen und "Effekt" sind keine direkten Ziele für Tränke.
    if(ziel==='beruhrung'&&/waffengesinnung/.test(norm(z.name)))return 'Öl';
    if(/kreatur|person|humanoid|tier|lebewesen|beruhrung|ziel|eidolon|verbundet/.test(ziel))return 'Trank';
    if(/gegenstand|waffe|rustung|schild|objekt|munition/.test(ziel))return 'Öl';
    return null;
  }
  function zeitOK(z) {
    const t=norm(z.zeitaufwand).replace(/\s+/g,'');
    if(!t||t==='-')return false;
    if(['a','sa','aa','1standard-aktion','1schnelleaktion','1augenblicklicheaktion'].includes(t))return true;
    if(/^\d+(?:rd|runde|runden)$/.test(t))return Number(t.match(/^\d+/)[0])<=9;
    return false;
  }
  function eignung(z) {
    if(!optionen(z).length)return {ok:false,grund:'Kein verfügbarer Zaubergrad bis 3.'};
    if(z.arkTrankrezept)return {ok:true,art:z.arkTrankrezept.art};
    if(!zeitOK(z))return {ok:false,grund:'Zauberzeit nicht unter 1 Minute oder nicht eindeutig.'};
    const art=zielart(z);
    if(!art)return {ok:false,grund:'Kein eindeutig geeignetes Ziel (Kreatur/Objekt) oder persönliche Reichweite.'};
    return {ok:true,art};
  }
  const komma=n=>Number(n).toLocaleString('de-DE',{maximumFractionDigits:2});
  function dauer(t,zs) {
    const s=String(t||'').trim().replace(/\s+/g,'').replace(/Stufe(n)?/gi,'St').replace(/Min(?:uten)?\.?/gi,'min').replace(/Std\.?/gi,'h');
    if(!s||s==='-')return null;
    if(/^(sofort|augenblicklich)$/i.test(s))return 'Sofort';
    const m=s.match(/^(\d*)(Rd|min|h|Tag)\/(\d*)St$/i);
    if(m){const menge=Number(m[1]||1)*Math.floor(zs/Number(m[3]||1));const einheit=m[2].toLowerCase();return `${komma(menge)} ${einheit==='rd'?'Runden':einheit==='min'?'Minuten':einheit==='h'?'Stunden':'Tage'}`;}
    const f=s.match(/^(\d+)(Rd|min|h|Tag)$/i);
    if(f){const u=f[2].toLowerCase();return `${komma(f[1])} ${u==='rd'?'Runden':u==='min'?'Minuten':u==='h'?'Stunden':'Tage'}`;}
    return null;
  }
  function reichweite(z,zs) {
    const raw=String(z.reichweite||'').trim();
    if(/berührung/i.test(raw))return 'Berührung';
    const s=raw.replace(/\s+/g,'').replace(/,/g,'.');
    const m=s.match(/^(\d+(?:\.\d+)?)m(?:\+(\d+(?:\.\d+)?)m\/(\d*)St)?$/i);
    if(m)return komma(Number(m[1])+(m[2]?Number(m[2])*Math.floor(zs/Number(m[3]||1)):0))+' m';
    return null;
  }
  const fix = (name,zs) => {
    const n=norm(name).replace(/[\s-]+/g,' ').trim();
    if(n==='leichte wunden heilen')return `Heilung: 1W8+${Math.min(zs,5)} TP`;
    if(n==='mittelschwere wunden heilen')return `Heilung: 2W8+${Math.min(zs,10)} TP`;
    if(n==='schwere wunden heilen')return `Heilung: 3W8+${Math.min(zs,15)} TP`;
    if(n==='leichte wunden verursachen')return `Schaden: 1W8+${Math.min(zs,5)} TP`;
    if(n==='mittelschwere wunden verursachen')return `Schaden: 2W8+${Math.min(zs,10)} TP`;
    if(n==='schwere wunden verursachen')return `Schaden: 3W8+${Math.min(zs,15)} TP`;
    if(n==='rindenhaut')return `Verbesserungsbonus auf natürliche Rüstung: +${Math.min(5,2+Math.max(0,Math.floor((zs-3)/3)))}`;
    if(n==='schild des glaubens')return `Ablenkungsbonus auf RK: +${Math.min(5,2+Math.floor(zs/6))}`;
    if(n==='magierrüstung'||n==='magier rustung'||n==='magier rüstung')return 'Rüstungsbonus auf RK: +4';
    if(n==='magische waffe')return 'Verbesserungsbonus auf Angriff/Schaden: +1';
    if(n==='fliegen')return 'Flugbewegungsrate: 18 m (mittlere/schwere Rüstung oder Last: 12 m), gute Manövrierfähigkeit';
    if(n==='verschwimmen')return 'Fehlschlagschance: 20 %';
    if(n==='flimmern')return 'Fehlschlagschance: normalerweise 50 % (Sonderregeln beachten)';
    if(n==='unsichtbarkeit')return 'Unsichtbar; endet nach einem Angriff';
    if(n==='schritt auf dem wasser'||n==='wasser gehen')return 'Bewegung über Wasser und ähnliche Flüssigkeiten möglich';
    return null;
  };
  function wirkungen(z,zs) {
    const result=[];
    const d=dauer(z.dauer,zs);if(d)result.push(['Dauer',d]);
    const r=reichweite(z,zs);if(r)result.push(['Reichweite',r]);
    const f=fix(z.name,zs);if(f)result.push(['Wirkung',f]);
    return result;
  }
  function berechne(z,klasse,zs,art,komponentenGM=0) {
    const e=eignung(z);
    if(!e.ok)throw new Error(e.grund);
    if(art!==e.art)throw new Error('Dieser Zauber ist nicht für '+art+' geeignet.');
    const o=optionen(z).find(x=>x.klasse===klasse);
    if(!o)throw new Error('Klasse oder Zaubergrad ist nicht zulässig.');
    if(!Number.isInteger(zs)||zs<o.zs||zs>30)throw new Error('Ungültige ZS (mindestens '+o.zs+', höchstens 30).');
    if(!Number.isFinite(komponentenGM)||komponentenGM<0)throw new Error('Ungültige Komponentenkosten.');
    const preisGrad=o.grad===0?0.5:o.grad;
    const rezept=z.arkTrankrezept;
    const grund=rezept&&zs===rezept.zs?rezept.preis-rezept.material:preisGrad*zs*50;
    const preis=Math.round((grund+komponentenGM)*100)/100;
    const kosten=Math.round((grund/2+komponentenGM)*100)/100;
    const werte=wirkungen(z,zs);
    const info=window.PF_ZG52?.daten(z,zs,o.grad,art);
    const beschreibung=werte.map(([k,v])=>k+': '+v).join(' · ');
    const titel=(art==='Öl'?'Öl':'Trank')+': '+(rezept?.name||z.name);
    return {
      id:'zaubertrank45-'+String(z.id||norm(z.name))+(rezept?'-'+rezept.id:''),name:titel,name_en:'',
      kategorie:art,ausruestungsplatz:'',preis_gm:preis,
      preis_original:komma(preis)+' GM',erschaffungskosten_gm:kosten,materialkosten_gm:komponentenGM,
      einzelgewicht_pfd:0.1,gewicht:'0,1 Pfd.',zs,
      aura:'',quelle:rezept?'ARK S. '+rezept.page+' / Tabelle 7–'+rezept.t:(z.regelwerk?String(z.regelwerk):'Zauberdatenbank'),eigen:true,
      erschaffungsvoraussetzungen:'Trank brauen (ZS mindestens 3); '+z.name+' ('+klasse+', Grad '+o.grad+')',
      beschreibung:beschreibung||'Keine automatisch berechenbaren Zahlenwerte vorhanden.',
      zauberKurzInfo52:info||null,
      dynamischerTrank45:{schema:1,zauberId:String(z.id||''),zauberName:z.name,
        art,klasse,grad:o.grad,zs,komponentenGM,werte,...(rezept?{arkRezeptId:rezept.id}:{}),
        zauberBeschreibung:String(z.beschreibung||''),
        hinweis:werte.some(([k])=>k==='Wirkung')?'':'Weitere Zauberwirkungen sind nicht automatisch aufgelöst.'}
    };
  }
  window.PF_ZG45=Object.freeze({load,trankauswahl,optionen,eignung,berechne,minZS,dauer,reichweite,wirkungen,EINSCHRAENKUNG});
})();

