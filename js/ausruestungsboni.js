// v0.61.37 – Reine, nicht persistierende Ausrüstungsboni.
// Die Profile basieren auf dem Ausrüstungskompendium (2. Auflage):
// Ring S. 175, Gürtel S. 223–225, Amulett S. 229, Umhang S. 265,
// Stirnreife S. 272–273. Unbekannte Gegenstände bekommen keinen erfundenen Bonus.
(() => {
  'use strict';

  const KOERPERLICH = Object.freeze(['ST', 'GE', 'KO']);
  const GEISTIG = Object.freeze(['IN', 'WE', 'CH']);
  const EINS_BIS_FUENF = Object.freeze([1, 2, 3, 4, 5]);
  const ZWEI_BIS_SECHS = Object.freeze([2, 4, 6]);
  const ARMSCHIENEN_EIG = Object.freeze({
    'befestigung-leicht':{name:'Befestigung (leicht)',bonus:1,gruppe:'befestigung',hinweis:'25 % Chance, kritische Treffer und Hinterhältige Angriffe zu vereiteln.'},
    'befestigung-mittel':{name:'Befestigung (mittel)',bonus:3,gruppe:'befestigung',hinweis:'50 % Chance, kritische Treffer und Hinterhältige Angriffe zu vereiteln.'},
    'befestigung-schwer':{name:'Befestigung (schwer)',bonus:5,gruppe:'befestigung',hinweis:'75 % Chance, kritische Treffer und Hinterhältige Angriffe zu vereiteln.'},
    geisterruestung:{name:'Geisterhafte Berührung',bonus:3,hinweis:'Schutz gegen körperlose Angriffe gemäß Sonderregel.'},
    unverwundbarkeit:{name:'Unverwundbarkeit',bonus:3,hinweis:'SR 5/Magie.'}
  });
  const PROFILE = Object.freeze({
    'ak-0027':{name:'Amulett der Mächtigen Fäuste',stufen:EINS_BIS_FUENF,faktor:4000,slot:'Hals',typ:'faeuste',zs:5,aura:'Schwache Hervorrufung',seite:229},
    'ak-0759': {name:'Rüstungsarmschienen', stufen:Object.freeze([1,2,3,4,5,6,7,8]), faktor:1000, slot:'Handgelenke', typ:'ruestung', zs:7, aura:'Durchschnittliche Beschwörung', seite:240},
    'ak-0700': {name:'Resistenzumhang', stufen:EINS_BIS_FUENF, faktor:1000, slot:'Schultern', typ:'resistenz', zs:5, aura:'Schwache Bannmagie', seite:265},
    'ak-0809': {name:'Schutzring', stufen:EINS_BIS_FUENF, faktor:2000, slot:'Ring', typ:'ablenkung', zs:5, aura:'Schwache Bannmagie', seite:175},
    'ak-0028': {name:'Amulett der Natürlichen Rüstung', stufen:EINS_BIS_FUENF, faktor:2000, slot:'Hals', typ:'natuerlich', zs:5, aura:'Schwache Verwandlung', seite:229},
    'ak-0370': {name:'Gürtel der Großen Konstitution', stufen:ZWEI_BIS_SECHS, faktor:1000, slot:'Gürtel', typ:'attribute', attribute:['KO'], zs:8, aura:'Durchschnittliche Verwandlung', seite:223},
    'ak-0375': {name:'Gürtel der Riesenstärke', stufen:ZWEI_BIS_SECHS, faktor:1000, slot:'Gürtel', typ:'attribute', attribute:['ST'], zs:8, aura:'Durchschnittliche Verwandlung', seite:224},
    'ak-0377': {name:'Gürtel der Unglaublichen Geschicklichkeit', stufen:ZWEI_BIS_SECHS, faktor:1000, slot:'Gürtel', typ:'attribute', attribute:['GE'], zs:8, aura:'Durchschnittliche Verwandlung', seite:224},
    'ak-0371': {name:'Gürtel der Körperkraft', stufen:ZWEI_BIS_SECHS, faktor:2500, slot:'Gürtel', typ:'attribute', waehle:2, gruppe:KOERPERLICH, zs:12, aura:'Starke Verwandlung', seite:223},
    'ak-0381': {name:'Gürtel des Perfekten Körpers', stufen:ZWEI_BIS_SECHS, faktor:4000, slot:'Gürtel', typ:'attribute', attribute:KOERPERLICH, zs:16, aura:'Starke Verwandlung', seite:225},
    'ak-0968': {name:'Stirnreif der Enormen Intelligenz', stufen:ZWEI_BIS_SECHS, faktor:1000, slot:'Stirn', typ:'attribute', attribute:['IN'], zs:8, aura:'Durchschnittliche Verwandlung', seite:272},
    'ak-0970': {name:'Stirnreif der Erwachten Weisheit', stufen:ZWEI_BIS_SECHS, faktor:1000, slot:'Stirn', typ:'attribute', attribute:['WE'], zs:8, aura:'Durchschnittliche Verwandlung', seite:272},
    'ak-0972': {name:'Stirnreif der Geistigen Stärke', stufen:ZWEI_BIS_SECHS, faktor:2500, slot:'Stirn', typ:'attribute', waehle:2, gruppe:GEISTIG, zs:12, aura:'Starke Verwandlung', seite:272},
    'ak-1221-stirnreif-charisma': {name:'Stirnreif des Verführerischen Charismas', stufen:ZWEI_BIS_SECHS, faktor:1000, slot:'Stirn', typ:'attribute', attribute:['CH'], zs:8, aura:'Durchschnittliche Verwandlung', seite:275},
    'ak-0973': {name:'Stirnreif der Geistigen Überlegenheit', stufen:ZWEI_BIS_SECHS, faktor:4000, slot:'Stirn', typ:'attribute', attribute:GEISTIG, zs:16, aura:'Variiert', seite:273}
  });
  const nameZuId = new Map(Object.entries(PROFILE).map(([id, p]) => [normalisiere(p.name), id]));
  // Ein früherer Standarddatensatz wird nur für die Lesbarkeit bestehender Inventare aufgelöst.
  const alteIds = Object.freeze({'ak-standard-1220':'ak-0809'});
  function normalisiere(s) {
    return String(s||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').trim().toLowerCase();
  }
  function profilId(x) {
    if (!x || x.eigen || typeof x !== 'object') return null;
    const id = String(x.pfKonfiguration?.profil || x.id || '');
    if (PROFILE[id]) return id;
    if (alteIds[id]) return alteIds[id];
    const basisname = String(x.name || '').replace(/\s*\+\d+(?:\s*\([^)]*\))?\s*$/,'');
    return nameZuId.get(normalisiere(basisname)) || null;
  }
  function profilFuer(x) {
    const id=profilId(x);
    return id ? {id, ...PROFILE[id]} : null;
  }
  function valideAttribute(profil, attribute) {
    if (profil.typ !== 'attribute') return [];
    if (profil.attribute) return [...profil.attribute];
    const auswahl = Array.isArray(attribute) ? attribute : [];
    if (auswahl.length !== profil.waehle || new Set(auswahl).size !== profil.waehle ||
      !auswahl.every(a => profil.gruppe.includes(a))) throw new Error('Zwei unterschiedliche Attribute auswählen.');
    return [...auswahl];
  }
  function boniAusProfil(profil, stufe, attribute) {
    const bonus = (ziel, bonusart) => ({ziel, bonusart, wert:stufe, wertQuelle:'fest'});
    if (profil.typ==='faeuste') return ['Angriff Nah','Schaden Nah'].map(z=>bonus(z,'Verbesserung'));
    if (profil.typ==='resistenz') return ['RW-Reflex','RW-Wille','RW-Zähigkeit'].map(z => bonus(z,'Resistenz'));
    if (profil.typ==='ruestung') return [bonus('Rüstungsklasse','Rüstung')];
    if (profil.typ==='ablenkung') return [bonus('Rüstungsklasse','Ablenkung')];
    if (profil.typ==='natuerlich') return [bonus('Rüstungsklasse','Verbesserung')];
    if (profil.typ==='attribute') return attribute.map(a => bonus('Attribut '+a,'Verbesserung'));
    return [];
  }
  function konfiguriere(x, stufe, attribute=[], eigenschaften=[]) {
    const profil = profilFuer(x);
    if (!profil) throw new Error('Kein Profil für diesen Gegenstand vorhanden.');
    const n=Number(stufe);
    if (!profil.stufen.includes(n)) throw new Error('Ungültige Bonusstufe.');
    const attr=valideAttribute(profil,attribute);
    const ids=[...new Set(eigenschaften)];
    if(ids.length && (profil.id!=='ak-0759'||ids.some(id=>!ARMSCHIENEN_EIG[id])))throw new Error('Unzulässige Eigenschaft.');
    const eig=ids.map(id=>({id,...ARMSCHIENEN_EIG[id]}));
    if(eig.filter(e=>e.gruppe==='befestigung').length>1)throw new Error('Nur eine Befestigungsstufe auswählen.');
    const gesamt=n+eig.reduce((sum,e)=>sum+e.bonus,0);
    if(profil.id==='ak-0759'&&gesamt>8)throw new Error('Gesamtbonus darf +8 nicht überschreiten.');
    const kosten=profil.faktor*gesamt*gesamt;
    // ARK S. 225/273 druckt bei den Dreifachattribut-Gegenständen +6
    // ausdrücklich 77.000 GM Erschaffungskosten (abweichend von 72.000 GM).
    const erschaffungskosten=(n===6 && ['ak-0381','ak-0973'].includes(profil.id)) ? 77000 : kosten/2;
    const anhang = profil.waehle ? ` (${attr.join(', ')})` : '';
    const boni=boniAusProfil(profil,n,attr);
    // Keine Änderung am Grunddatensatz: Kopie für das Charakterinventar.
    return {
      ...x,
      id:profil.id,
      name:`${profil.name} +${n}${anhang}${eig.length?", "+eig.map(e=>e.name).join(", "):""}`,
      kategorie:profil.id==='ak-0809'?'Ring':'Wundersamer Gegenstand',
      ausruestungsplatz:profil.slot,
      preis_gm:kosten,
      preis_original:`${new Intl.NumberFormat('de-DE').format(kosten)} GM`,
      erschaffungskosten_gm:erschaffungskosten,
      zs:profil.zs,
      aura:profil.aura,
      gewicht: x.gewicht || (['Ring','Hals'].includes(profil.slot)?'–':'1 Pfd.'),
      pfKonfiguration:{profil:profil.id,stufe:n,attribute:attr,eigenschaften:ids},
      magischeEigenschaften:eig,
      boni,
      beschreibung:x.beschreibung || (profil.typ==='attribute'
        ? 'Gewährt einen Verbesserungsbonus auf die gewählten Attribute. Während der ersten 24 Stunden des Tragens gilt der Bonus als temporärer Attributsbonus.'
        : profil.typ==='natuerlich'
          ? 'Gewährt einen Verbesserungsbonus auf die natürliche Rüstung.'
          : profil.typ==='resistenz'
            ? 'Gewährt einen Resistenzbonus auf alle drei Rettungswürfe.'
            : profil.typ==='ruestung' ? 'Gewährt einen Rüstungsbonus auf die RK.' : 'Gewährt einen Ablenkungsbonus auf die Rüstungsklasse.')
    };
  }
  function stufeAusGegenstand(x) {
    const p=profilFuer(x);
    if(!p) return null;
    const gespeicherte=Number(x.pfKonfiguration?.stufe);
    if(p.stufen.includes(gespeicherte)) return gespeicherte;
    const name=String(x.name||'').match(/\+(\d+)(?:\s*\([^)]*\))?\s*$/);
    const ausName=name ? Number(name[1]) : null;
    return p.stufen.includes(ausName) ? ausName : null;
  }
  function attributeAusGegenstand(x,p) {
    if(p.attribute) return [...p.attribute];
    if(!p.waehle) return [];
    const gespeichert=x.pfKonfiguration?.attribute;
    if(Array.isArray(gespeichert) && gespeichert.length===p.waehle &&
       new Set(gespeichert).size===p.waehle && gespeichert.every(a=>p.gruppe.includes(a))) return [...gespeichert];
    const match=String(x.name||'').match(/\(([^)]+)\)\s*$/);
    const ausName=match ? match[1].split(',').map(s=>s.trim()) : [];
    if(ausName.length===p.waehle && new Set(ausName).size===p.waehle && ausName.every(a=>p.gruppe.includes(a))) return ausName;
    return [];
  }
  function zahl(v) {
    const m=String(v??'').replace(',','.').match(/^\s*([+-]?\d+(?:\.\d+)?)/);
    return m ? Number(m[1]) : null;
  }
  function istWaffe(x) { return !window.PF_MUNITION?.typMunition(x) && /^(Gewöhnliche|Magische) Waffe$/.test(x?.kategorie||''); }
  function istRuestung(x) { return /^(Gewöhnliche|Magische) Rüstung$/.test(x?.kategorie||''); }
  function istSchild(x) { return /^(Gewöhnlicher|Magischer) Schild$/.test(x?.kategorie||''); }
  function istFernkampf(x) { return /Fernkampfwaffen/i.test(x?.waffenwerte?.Art||'') || /armbrust|bogen|schleuder|blasrohr/i.test(x?.name||''); }
  function boniFuerGegenstand(x) {
    if (!x) return [];
    if(x.eigen)return (Array.isArray(x.eigeneBoni)?x.eigeneBoni:[]).filter(b=>b&&typeof b.ziel==='string'&&typeof b.bonusart==='string'&&Number.isFinite(b.wert)).map(b=>({...b,wertQuelle:['attributmod','klassenstufe'].includes(b.wertQuelle)?b.wertQuelle:'fest'}));
    if(Array.isArray(x.regelBoni)) return x.regelBoni.map(b=>({...b}));
    const p=profilFuer(x);
    if(p) {
      const stufe=stufeAusGegenstand(x);
      if(stufe===null) return []; // Unkonfigurierter Basisgegenstand bleibt wirkungslos.
      const attribute=attributeAusGegenstand(x,p);
      if(p.waehle && attribute.length!==p.waehle) return [];
      return boniAusProfil(p,stufe,attribute);
    }
    if(x.id==='ak-0521')return [
      {ziel:'Landbewegung (m)',bonusart:'Verbesserung',wert:3},
      {ziel:'Fertigkeit: Akrobatik (Springen)',bonusart:'Kompetenz',wert:5}
    ];
    if(x.id==='ak-1086')return [{ziel:'Rüstungsklasse',bonusart:'Ablenkung',wert:1,wertQuelle:'fest'}];
    const boni=[];
    const add=(ziel,art,wert)=>{if(Number.isFinite(wert)&&wert!==0) boni.push({ziel,bonusart:art,wert,wertQuelle:'fest'});};
    if (istWaffe(x)) {
      const art=istFernkampf(x)?'Fern':'Nah';
      add('Angriff '+art,'Verbesserung',zahl(x.waffenwerte?.Angriffsbonus));
      add('Schaden '+art,'Verbesserung',zahl(x.waffenwerte?.Schadensbonus));
    } else if (istRuestung(x)||istSchild(x)) {
      const schild=istSchild(x), r=x.ruestungswerte||{};
      add('Rüstungsklasse',schild?'Schild':'Rüstung',zahl(r[schild?'Schildbonus':'Rüstungsbonus']??r['Rüstungs-/Schildbonus']));
    }
    // Nicht geprüfte Spezialeffekte (z.B. zusätzliche W6) bleiben Hinweise, keine fiktiven Zahlenboni.
    return boni;
  }
  function gueltigAngelegt(e) {
    if(!e?.angelegt || !e.gegenstand) return false;
    const x=e.gegenstand;
    if(istWaffe(x)) return Array.isArray(e.angriffe) && e.angriffe.some(a=>/^A(?:[1-9]|1[0-2])$/.test(a));
    const plaetze=Array.isArray(e.belegtePlaetze)?e.belegtePlaetze:[];
    if (istRuestung(x)) return plaetze.length===1 && plaetze[0]==='Rüstung';
    if (istSchild(x)) return plaetze.length===1 && plaetze[0]==='Schild';
    if (x.kategorie==='Ring') return plaetze.length===1 && ['Ring links','Ring rechts'].includes(plaetze[0]);
    if(x.platzlosAktivierbar===true) return plaetze.length===0;
    const slot=x.ausruestungsplatz;
    return x.kategorie==='Wundersamer Gegenstand' && slot && plaetze.length===1 && plaetze[0]===slot;
  }
  function schutzgewandRuestungsdaten(e) {
    if (!gueltigAngelegt(e)) return null;
    const g = e.gegenstand;
    if (!istRuestung(g) && !istSchild(g)) return null;
    const art = istSchild(g) ? "Schild" : "Rüstung";
    const bonus = boniFuerGegenstand(g).find(b => b.ziel === "Rüstungsklasse" && b.bonusart === art);
    const namensbonus = g.name?.match(/\+([1-5])(?:\b|$)/)?.[1];
    const vorhanden = Number(g.verbesserungsbonus ?? namensbonus ?? (e.qualitaet ? e.verbesserungsbonus : undefined));
    if (!bonus || (!Number.isFinite(vorhanden) && /^Magisch/.test(g.kategorie))) return null;
    return {bonus,verbesserung:vorhanden || 0};
  }
  function schutzgewandZiele(c) {
    return (c?.ausruestung || []).filter(e => e.id && schutzgewandRuestungsdaten(e));
  }
  function schutzgewandWirkung(effekt,c) {
    const id = effektOptionenFuerCharakter(effekt.id,c?.id).schutzgewandZiel;
    if (!id) return null;
    const treffer = (c?.ausruestung || []).filter(z => z.id === id);
    const e = treffer.length === 1 ? treffer[0] : null;
    const daten = schutzgewandRuestungsdaten(e);
    if (!daten) return null;
    const zauberbonus = effektStufenwert(effekt,c);
    return {e,...daten,zauberbonus,zuwachs:Math.max(0,zauberbonus-daten.verbesserung)};
  }
  function effekteFuerCharakter(c,schutzgewand) {
    if(!c || !Array.isArray(c.ausruestung)) return [];
    const wirkung = schutzgewand && schutzgewandWirkung(schutzgewand,c);
    const verteidigung=window.pfAngriffsverteidigung?.(c);
    const angelegteEffekte = c.ausruestung.filter(gueltigAngelegt).flatMap(e=>{
      if(istSchild(e.gegenstand) && !verteidigung?.schild)return [];
      const boni=boniFuerGegenstand(e.gegenstand);
      const verzaubert=wirkung?.e===e && wirkung.zuwachs>0;
      if (verzaubert) {
        const bonus=boni.find(b=>b.ziel===wirkung.bonus.ziel && b.bonusart===wirkung.bonus.bonusart);
        bonus.wert+=wirkung.zuwachs;
      }
      if(!boni.length) return [];
      const waffe=istWaffe(e.gegenstand)||profilFuer(e.gegenstand)?.typ==='faeuste';
      const angriffZiele=waffe?[...new Set((e.angriffe||[]).filter(a=>/^A(?:[1-9]|1[0-2])$/.test(a)))]:[];
      return [{id:'ausr:'+e.id, name:e.gegenstand.name+(verzaubert ? " · "+schutzgewand.name : ""), aktiv:true,
        pfAusrustung:true, angriffZuweisbar:waffe, angriffZiele, boni}];
    });
    if(verteidigung?.zweiwaffen)angelegteEffekte.push({
      id:"verteidigung-mit-zwei-waffen",name:"Verteidigung mit zwei Waffen",aktiv:true,
      pfAusrustung:true,angriffZiele:[],boni:[{ziel:"Rüstungsklasse",bonusart:"Schild",wert:1}]
    });
    // Nur tatsächlich ausgewählte und noch vorhandene Munition liefert einen Bonus.
    // Die vorhandene Effekt-Engine wählt den HÖCHSTEN Verbesserungsbonus
    // von Waffe und Munition, sowohl auf Angriff als auch Schaden.
    const munition=window.PF_MUNITION;
    if(!munition || !Array.isArray(c.kampfwerte?.angriffe)) return angelegteEffekte;
    const projekte=c.kampfwerte.angriffe.flatMap((angriff,index)=>{
      if(!angriff?.munitionId) return [];
      const waffeneintrag=c.ausruestung.find(e=>e.angelegt &&
        (e.angriffe||[]).includes(`A${index+1}`) && istWaffe(e.gegenstand));
      const m=c.ausruestung.find(e=>e.id===angriff.munitionId &&
        munition.typMunition(e.gegenstand) && Number(e.anzahl)>0);
      if(!waffeneintrag || !m || !munition.kompatibel(waffeneintrag.gegenstand,m.gegenstand))return [];
      const n=munition.verbesserung(m.gegenstand);
      const angriffBonus=munition.angriffsbonus(m.gegenstand);
      if(!n && !angriffBonus)return [];
      return [{id:'munition:'+m.id+':A'+(index+1),name:m.gegenstand.name,aktiv:true,
        pfAusrustung:true,angriffZuweisbar:true,angriffZiele:[`A${index+1}`],
        boni:[...(angriffBonus?[{ziel:'Angriff Fern',bonusart:'Verbesserung',wert:angriffBonus,wertQuelle:'fest'}]:[]),
          ...(n?[{ziel:'Schaden Fern',bonusart:'Verbesserung',wert:n,wertQuelle:'fest'}]:[])]}];
    });
    return angelegteEffekte.concat(projekte);
  }
  window.PF_AUSR=Object.freeze({profilFuer,konfiguriere,boniFuerGegenstand,effekteFuerCharakter,schutzgewandZiele,schutzgewandWirkung});
})();
