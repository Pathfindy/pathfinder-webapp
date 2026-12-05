/* v0.61.52: Kompakte Zauberinformationen und Nutzung von Schriftrollen/Zauberstäben.
 * Daten: Zauberlexikon. Unklare Zauber-Formeln bleiben absichtlich unverändert.
 */
(() => {
  'use strict';
  const NUR_KLASSEN=['Magier','Hexenmeister','Kleriker','Druide'];
  const norm=s=>String(s??'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLocaleLowerCase('de');
  const leer=s=>s===null||s===undefined||!String(s).trim()||/^(?:-|–|—)$/u.test(String(s).trim());
  const anzeige=s=>leer(s)?'–':String(s).trim();
  const bild=s=>String(s??'').replace(/\s+/g,' ').trim();
  function kurz(z){
    const s=bild(z?.beschreibung);if(!s)return 'Keine Beschreibung in der Zauberdatenbank vorhanden.';
    if(s.length<=280)return s;
    // Keine willkürliche Worttrennung; abgebrochene Vorschau wird gekennzeichnet.
    const l=s.slice(0,260),ende=l.lastIndexOf(' ');
    return (ende>120?l.slice(0,ende):l)+' …';
  }
  function minimal(z,api){
    const opts=(api?.optionen?.(z)||[]).filter(o=>NUR_KLASSEN.includes(o.klasse));
    // Geringste Herstellungsstufe nach Preisformel, bei Gleichstand Grad und ZS.
    return opts.sort((a,b)=>(a.grad||.5)*a.zs-(b.grad||.5)*b.zs||a.grad-b.grad||a.zs-b.zs||NUR_KLASSEN.indexOf(a.klasse)-NUR_KLASSEN.indexOf(b.klasse))[0]||null;
  }
  function reichweite(z,zs){
    const r=String(z?.reichweite??'').trim();
    const m=r.replace(/\s+/g,'').replace(/,/g,'.').match(/^(\d+(?:\.\d+)?)m\+(\d+(?:\.\d+)?)m\/(\d*)St$/i);
    if(m){const wert=Number(m[1])+Number(m[2])*Math.floor(zs/Number(m[3]||1));return `${wert.toLocaleString('de-DE',{maximumFractionDigits:2})} m (bei ZS ${zs})`;}
    return anzeige(r);
  }
  const RW={R:'Reflex',W:'Wille',Z:'Zähigkeit'};
  function rettungswurf(z){
    const r=anzeige(z?.rettungswurf);if(r.length===1 && RW[r.toUpperCase()])return RW[r.toUpperCase()]+' (Wirkung siehe Zaubertext)';
    return r;
  }
  function zauberresistenz(z,zs){
    const r=z?.zauberresistenz;
    if(r===true||/^(ja|j|true)$/i.test(String(r)))return `Ja · ZR-Wurf: W20 + ${zs} gegen die ZR des Ziels`;
    if(r===false||/^(nein|n|false)$/i.test(String(r)))return 'Nein';
    return anzeige(r);
  }
  const SCHULEN={Er:'Erkenntnismagie',Hv:'Hervorrufung',Vw:'Verwandlung',Be:'Beschwörung',Vz:'Verzauberung',Ba:'Bannmagie',Ne:'Nekromantie',Il:'Illusion',All:'Universale Magie'};
  const ZEIT={A:'1 Standard-Aktion',SA:'1 Schnelle Aktion',AA:'1 Augenblickliche Aktion'};
  function daten(z,zs){
    const d=window.PF_ZG45?.dauer?.(z?.dauer,zs);
    const dauer=anzeige(z?.dauer);
    const werk=[
      ['Schule',SCHULEN[z?.schule]||anzeige(z?.schule)],['Zauberzeit',ZEIT[z?.zeitaufwand]||anzeige(z?.zeitaufwand)],
      ['Komponenten',anzeige(z?.komponenten)],['Reichweite',reichweite(z,zs)],
      ['Wirkungsbereich',anzeige(z?.wirkungsbereich)],['Ziel',anzeige(z?.ziel)],
      ['Wirkungsdauer',d?`${d} (ZS ${zs})`:dauer],
      ['Rettungswurf',rettungswurf(z)],['Zauberresistenz',zauberresistenz(z,zs)]
    ];
    return {kurz:kurz(z),angaben:werk,zauberBeschreibung:String(z?.beschreibung||'')};
  }
  const gleicheKlasse=(a,b)=>norm(a)===norm(b)||({'druiden':'druide','hexen':'hexe','barden':'barde'})[norm(a)]===norm(b);
  function nutzung(c,gegenstand,z){
    const scroll=!!gegenstand?.dynamischeSchriftrolle46;
    const wand=!!gegenstand?.dynamischerZauberstab48;
    if(!scroll&&!wand)return '';
    const eig=scroll?gegenstand.dynamischeSchriftrolle46:gegenstand.dynamischerZauberstab48;
    const zs=Number(eig.zs||gegenstand.zs)||1,grad=Number(eig.grad)||0;
    const klasseneintraege=(Array.isArray(c?.klassen)?c.klassen:[]).filter(k=>Number(k.stufe)>0);
    const verf=window.PF_ZG46?.optionen?.(z)||[];
    const passend=klasseneintraege.some(k=>verf.some(o=>gleicheKlasse(o.klasse,k.name)&&(!scroll||o.art===eig.art)));
    if(wand){
      const status=!c?'':passend?'Zauber steht auf einer deiner Klassenlisten; ohne Fertigkeitswurf nutzbar, sobald die Klasse über Zauberwirken verfügt. ':'Zauber nicht auf einer vorhandenen Klassenliste: '; 
      return `${status}SG 20 auf Magischen Gegenstand benutzen, falls die Zauberauslösung nicht über die eigene Klassenzauberliste erlaubt ist.`;
    }
    let t=(!c?'':passend?'Passende Klassenzauberliste vorhanden; Attribut und ZS dennoch prüfen. ':'Keine passende arkane/göttliche Klassenzauberliste gefunden. ')+
      `Schriftrolle mit Magischen Gegenstand benutzen aktivieren: SG ${20+zs} (20 + ZS ${zs}), falls die reguläre Benutzung nicht möglich ist. `+
      `Schriftrolle entziffern: Zauberkunde SG ${20+grad} oder Magischen Gegenstand benutzen SG ${25+grad} (alternativ Magie lesen). `+
      `Erforderliches Zauberattribut: mindestens ${10+grad}; fehlt es, kann ein zusätzlicher Wurf auf Magischen Gegenstand benutzen (SG ${25+grad}) erforderlich sein.`;
    if(passend)t+=` Bei niedrigerer eigener ZS: ZS-Wurf gegen SG ${zs+1} erforderlich.`;
    return t;
  }
  window.PF_ZG52=Object.freeze({minimal,daten,nutzung,kurz});
})();
