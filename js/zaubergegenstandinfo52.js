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
    const r=anzeige(z?.rettungswurf);if(z?.name==='Feuerball'&&/^R(?: ½)?$/.test(r))return 'Reflex, halbiert';if(r.length===1 && RW[r.toUpperCase()])return RW[r.toUpperCase()]+' (Wirkung siehe Zaubertext)';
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
  function mitSG(r,grad){
    if(grad===null||grad===undefined||!Number.isInteger(Number(grad))||Number(grad)<0||Number(grad)>9)return r;
    if(!/^(Reflex|Willen?|Wille|Zähigkeit|Ja\b|R(?:\s|$)|W(?:\s|$)|Z(?:\s|$))/i.test(r)||/\bSG\s*\d/i.test(r))return r;
    return `${r} (SG ${10+Number(grad)+Math.floor(Number(grad)/2)})`;
  }
  function daten(z,zs,grad){
    const d=window.PF_ZG45?.dauer?.(z?.dauer,zs);
    const dauer=anzeige(z?.dauer);
    const werk=[
      ['Schule',SCHULEN[z?.schule]||anzeige(z?.schule)],['Zauberzeit',ZEIT[z?.zeitaufwand]||anzeige(z?.zeitaufwand)],
      ['Komponenten',anzeige(z?.komponenten)],['Reichweite',reichweite(z,zs)],
      ['Wirkungsbereich',anzeige(z?.wirkungsbereich)],['Ziel',anzeige(z?.ziel)],
      ['Wirkungsdauer',d?`${d} (ZS ${zs})`:dauer],
      ['Rettungswurf',mitSG(rettungswurf(z),grad)],['Zauberresistenz',zauberresistenz(z,zs)]
    ];
    return {angaben:werk,zauberBeschreibung:String(z?.beschreibung||'')};
  }
  const gleicheKlasse=(a,b)=>norm(a)===norm(b)||({'druiden':'druide','hexen':'hexe','barden':'barde'})[norm(a)]===norm(b);
  function nutzung(c,gegenstand,z){
    const scroll=!!gegenstand?.dynamischeSchriftrolle46;
    const wand=!!gegenstand?.dynamischerZauberstab48;
    if(!scroll&&!wand)return '';
    const eig=scroll?gegenstand.dynamischeSchriftrolle46:gegenstand.dynamischerZauberstab48;
    const zs=Number(eig.zs||gegenstand.zs)||1,grad=Number(eig.grad)||0;
    if(!c||!z)return '';
    const klasseneintraege=(Array.isArray(c.klassen)?c.klassen:[]).filter(k=>Number(k.stufe)>0);
    const verf=window.PF_ZG46?.optionen?.(z)||[];
    const passend=klasseneintraege.some(k=>verf.some(o=>gleicheKlasse(o.klasse,k.name)&&(!scroll||o.art===eig.art)));
    if(passend)return '';
    return `Magischen Gegenstand benutzen: SG ${wand?20:20+zs}`;

  }
  window.PF_ZG52=Object.freeze({minimal,daten,nutzung,kurz,mitSG});
})();
