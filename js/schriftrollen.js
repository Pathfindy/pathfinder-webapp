/* Das azlantische Helferlein v0.61.46 – dynamische Schriftrollen.
 * Grundlage: GRW 7. Auflage S. 489–490, 547, 551–552.
 * Grund-/Herstellungspreise bleiben immer an die gespeicherte Gegenstands-ZS gebunden.
 * Die alternative Anwender-ZS verändert nur die angezeigte Wirkung (Hausregel).
 */
(() => {
  'use strict';
  const START={
    voll:[1,1,3,5,7,9,11,13,15,17],
    spontan9:[1,1,4,6,8,10,12,14,16,18],
    sechs:[1,1,4,7,10,13,16],
    vier:[null,4,7,10,13], blut:[null,4,7,10,13], arkanist:[1,1,4,6,8,10,12,14,16,18], pakt:[1,1,4,7,10,13,16]
  };
  const KLASSEN={
    Antipaladin:['vier','göttlich'],Arkanist:['arkanist','arkan'],Barde:['sechs','arkan'],
    Blutwüter:['blut','arkan'],Druide:['voll','göttlich'],Hexe:['voll','arkan'],
    Hexenmeister:['spontan9','arkan'],Inquisitor:['sechs','göttlich'],Jäger:['sechs','göttlich'],
    Kampfmagus:['sechs','arkan'],Kleriker:['voll','göttlich'],Kriegspriester:['sechs','göttlich'],
    Magier:['voll','arkan'],Mystiker:['spontan9','göttlich'],Paladin:['vier','göttlich'],
    Paktmagier:['pakt','arkan'],Schamane:['voll','göttlich'],Skalde:['sechs','arkan'],
    Waldläufer:['vier','göttlich']
    // Alchemist/Ermittler: Extrakte sind keine üblichen Schriftrollenzauber.
  };
  const ALIASE={Barden:'Barde',Druiden:'Druide',Hexen:'Hexe',Kampfmagier:'Kampfmagus'};
  const norm=s=>String(s??'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLocaleLowerCase('de');
  const runde=n=>Math.round((n+Number.EPSILON)*100)/100;
  const format=n=>Number(n).toLocaleString('de-DE',{maximumFractionDigits:2});
  const hilfe='Bekannte Materialkosten werden vorgeschlagen; unklare Kosten bitte manuell ergänzen. Foki werden nicht aufgebraucht.';
  async function load(){return window.PF_ZG45.load();}
  function minZS(klasse,grad){
    const konfig=KLASSEN[klasse];if(!konfig||!Number.isInteger(grad)||grad<0||grad>9)return null;
    const start=START[konfig[0]]?.[grad];return start==null?null:konfig[0]==='vier'?start-3:start;
  }
  function roheOptionen(z){
    return Object.entries(z?.klassen||{}).map(([klasse0,grad0])=>{
      const klasse=ALIASE[klasse0]||klasse0,grad=grad0===null||grad0===''?NaN:Number(grad0),zs=minZS(klasse,grad),art=KLASSEN[klasse]?.[1];
      return {klasse,grad,zs,art};
    }).filter(o=>Number.isInteger(o.grad)&&o.grad>=0&&o.grad<=9&&o.zs!==null&&o.zs>=1)
      .sort((a,b)=>(a.grad||.5)*a.zs-(b.grad||.5)*b.zs||a.zs-b.zs||a.klasse.localeCompare(b.klasse,'de'));
  }
  function optionen(z){return window.PF_PREIS59.optionen(z,roheOptionen(z),false);}
  // Nur bekannte, eindeutig stufenabhängige Grundwirkungen ergänzen.
  // Mythic/Legendär, Metamagie und Sondervarianten werden nicht ungeprüft übernommen.
  function wirkungen(z,zs){
    const werte=window.PF_ZG45.wirkungen(z,zs).map(x=>[...x]);
    const add=(art,wert)=>{if(!werte.some(([k])=>k===art))werte.push([art,wert]);};
    const n=norm(z.name).trim();
    const dur=String(z.dauer||'').trim().replace(/\s+/g,'');
    const rund=dur.match(/^(\d+)RdSt$/i);
    if(rund)add('Dauer',format(Number(rund[1])*zs)+' Runden');
    const ziel=String(z.ziel||'').replace(/\s+/g,'');
    if(/^1Kreatur\/St$/i.test(ziel))add('Ziele',format(zs)+' Kreaturen');
    if(n==='feuerball'){
      add('Schaden',Math.min(zs,10)+'W6 Feuerschaden');add('Wirkungsbereich','Radius 6 m');
    }else if(n==='blitz'){
      add('Schaden',Math.min(zs,10)+'W6 Elektrizitätsschaden');add('Wirkungsbereich','Linie 36 m');
    }else if(n==='kaltekegel'){
      add('Schaden',Math.min(zs,15)+'W6 Kälteschaden');add('Wirkungsbereich','Kegel 18 m');
    }else if(n==='magisches geschoss'){
      add('Geschosse',Math.min(5,1+Math.floor((zs-1)/2))+' Geschoss(e), je 1W4+1 Energieschaden');
    }else if(n==='sengender strahl'){
      add('Strahlen',Math.min(3,1+Math.max(0,Math.floor((zs-3)/4)))+' Strahl(en), je 4W6 Feuerschaden');
    }else if(n==='schutz vor energien'){
      add('Absorption',Math.min(120,zs*12)+' Punkte der gewählten Energieart');
    }else if(n==='energien widerstehen'){
      add('Energieresistenz',String(zs>=11?30:zs>=7?20:10));
    }else if(n==='magie bannen'){
      add('Bannwurf-Bonus','+'+Math.min(zs,10));
    }else if(n==='fliegen'){
      add('Bonus auf Fliegen-Würfe','+'+Math.floor(zs/2));
    }else if(n==='kritische wunden heilen'){
      add('Heilung','4W8+'+Math.min(zs,20)+' TP');
    }
    return werte;
  }
  function berechne(z,klasse,zs,komponentenGM=0){
    if(!z||!z.name)throw Error('Kein Zauber ausgewählt.');
    const o=optionen(z).find(o=>o.klasse===klasse);
    if(!o)throw Error('Klasse oder Zaubergrad für Schriftrollen nicht verfügbar.');
    if(!Number.isInteger(zs)||zs<o.zs||zs>30)throw Error('Zauberstufe muss zwischen '+o.zs+' und 30 liegen.');
    if(typeof komponentenGM!=='number'||!Number.isFinite(komponentenGM)||komponentenGM<0)throw Error('Ungültige Materialkosten.');
    const grund=window.PF_PREIS59.grundpreis(o,zs,false);
    const preis=runde(grund+komponentenGM),kosten=runde(grund/2+komponentenGM);
    const werte=wirkungen(z,zs);
    const info=window.PF_ZG52?.daten(z,zs,o.grad);
    const beschreibung=werte.map(([k,v])=>k+': '+v).join(' · ')||'Keine automatisch berechenbaren Zahlenwerte vorhanden.';
    return {
      id:'schriftrolle46-'+String(z.id||norm(z.name))+'-'+klasse+'-'+zs,
      name:'Schriftrolle: '+z.name,name_en:'',kategorie:'Schriftrolle',ausruestungsplatz:'',
      preis_gm:preis,preis_original:format(preis)+' GM',erschaffungskosten_gm:kosten,
      einzelgewicht_pfd:0,gewicht:'0 Pfd.',zs,
      aura:'',quelle:o.tabelle?'ARK S. '+o.tabelle.page+' / Tabelle 7–'+o.tabelle.t:(z.regelwerk?String(z.regelwerk):'Zauberdatenbank'),eigen:true,
      erschaffungsvoraussetzungen:'Schriftrolle anfertigen (ZS mindestens 1); '+z.name+' ('+klasse+', Grad '+o.grad+', '+o.art+')',
      beschreibung,zauberKurzInfo52:info||null,
      dynamischeSchriftrolle46:{schema:1,zauberId:String(z.id||''),zauberName:z.name,
        art:o.art,klasse,grad:o.grad,zs,komponentenGM,werte,zauberBeschreibung:String(z.beschreibung||''),
        hinweis:werte.some(([k])=>!['Dauer','Reichweite'].includes(k))?'':'Weitere Zauberwirkungen sind nicht automatisch aufgelöst.'}
    };
  }
  function kompatibel(a,b){
    // Nur völlig identische, unbenutzte Konfigurationen zusammenfassen.
    const x=a?.dynamischeSchriftrolle46,y=b?.dynamischeSchriftrolle46;
    return !!x&&!!y&&['zauberId','zauberName','art','klasse','grad','zs','komponentenGM'].every(k=>x[k]===y[k]);
  }
  function anwenderZS(c,klasse){
    if(!c||!KLASSEN[klasse])return null;
    const eintrag=(c.klassen||[]).find(k=>k.name===klasse);
    if(!eintrag||Number(eintrag.stufe)<1)return null;
    const konfig=c.zauberklassen?.[klasse];
    const basis=konfig&&Number.isFinite(Number(konfig.zs))?Number(konfig.zs):Number(eintrag.stufe);
    const zs=KLASSEN[klasse][0]==='vier'?basis-3:basis;
    return Number.isInteger(zs)&&zs>=1?zs:null;
  }
  function anwenderKlassen(c,z){
    return optionen(z).filter(o=>anwenderZS(c,o.klasse)!==null&&anwenderZS(c,o.klasse)>=o.zs);
  }
  window.PF_ZG46=Object.freeze({load,optionen,roheOptionen,minZS,berechne,wirkungen,kompatibel,anwenderZS,anwenderKlassen,hilfe});
})();

