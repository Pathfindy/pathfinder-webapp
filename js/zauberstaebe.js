/* Das azlantische Helferlein v0.61.48 – dynamische Zauberstäbe.
 * Ein Gegenstand je Stab, unabhängig verwaltete Ladungen (0–50).
 * Pathfinder 1: ein Stab enthält einen Zauber von Grad 0–4; Erschaffung
 * stets mit 50 Ladungen; der Wert teilweise verbrauchter Stäbe ist anteilig.
 * Reine Gegenstandsverwaltung, keine automatische Zauber-/Zeitaktivierung.
 */
(() => {
  'use strict';
  const runde = n => Math.round((n + Number.EPSILON) * 100) / 100;
  const fmt = n => Number(n).toLocaleString('de-DE',{maximumFractionDigits:2});
  const norm = s => String(s ?? '').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLocaleLowerCase('de');
  const hilfe = 'Zauberstäbe enthalten genau einen Zauber bis Grad 4. Neu erschaffene Stäbe haben immer 50 Ladungen. Beim Kauf/Fund sind 1–50 verbleibende Ladungen möglich. Bekannte Materialkosten werden vorgeschlagen; unklare Kosten bitte prüfen und manuell ergänzen.';
  const load = () => window.PF_ZG46.load();
  const optionen = z => window.PF_PREIS59.optionen(z,window.PF_ZG46.roheOptionen(z).filter(o => o.grad <= 4),true);
  function validiereLadungen(wert, min=0) {
    if (!Number.isInteger(wert) || wert < min || wert > 50) throw new Error('Ladungen müssen zwischen '+min+' und 50 liegen.');
    return wert;
  }
  function aktualisieren(g, ladungen) {
    validiereLadungen(ladungen);
    if (!g?.dynamischerZauberstab48) throw new Error('Kein dynamischer Zauberstab.');
    const db = g.dynamischerZauberstab48;
    const vollpreis = Number(db.vollpreisGM);
    if (!Number.isFinite(vollpreis) || vollpreis < 0) throw new Error('Ungültiger Zauberstab-Vollpreis.');
    const preis = runde(vollpreis * ladungen / 50);
    return {
      ...g, preis_gm:preis,
      preis_original:fmt(preis)+' GM ('+ladungen+' von 50 Ladungen)',
      // Herstellung ist auch nach Verbrauch nur für einen neuen vollen Stab möglich.
      erschaffungskosten_gm:Number(db.vollErschaffungskostenGM),
      dynamischerZauberstab48:{...db,ladungen}
    };
  }
  function berechne(z,klasse,zs,komponentenGM=0,ladungen=50) {
    if (!z?.name) throw new Error('Kein Zauber ausgewählt.');
    const o=optionen(z).find(o=>o.klasse===klasse);
    if (!o) throw new Error('Zaubergrad oder Klasse für Zauberstäbe nicht zulässig (maximal Grad 4).');
    if (!Number.isInteger(zs) || zs<o.zs || zs>30) throw new Error('Zauberstufe muss zwischen '+o.zs+' und 30 liegen.');
    if (typeof komponentenGM!=='number' || !Number.isFinite(komponentenGM) || komponentenGM<0)
      throw new Error('Ungültige Kosten für Materialkomponenten.');
    validiereLadungen(ladungen);
    const grund=window.PF_PREIS59.grundpreis(o,zs,true);
    const zusatz = 50*komponentenGM;
    const vollpreis = runde(grund+zusatz);
    const vollkosten = runde(grund/2+zusatz);
    const werte=window.PF_ZG46.wirkungen(z,zs);
    const info=window.PF_ZG52?.daten(z,zs,o.grad);
    const beschreibung=werte.map(([k,v])=>k+': '+v).join(' · ') || 'Keine automatisch berechenbaren Zahlenwerte vorhanden.';
    const g={
      id:'zauberstab48-'+String(z.id||norm(z.name))+'-'+klasse+'-'+zs,
      name:'Zauberstab: '+z.name,name_en:'',kategorie:'Zauberstab',ausruestungsplatz:'',
      preis_gm:vollpreis,preis_original:fmt(vollpreis)+' GM',
      erschaffungskosten_gm:vollkosten,
      einzelgewicht_pfd:0,gewicht:'0 Pfd.',zs,
      aura:'',quelle:o.tabelle?'ARK S. '+o.tabelle.page+' / Tabelle 7–'+o.tabelle.t:(z.regelwerk?String(z.regelwerk):'Zauberdatenbank'),eigen:true,
      erschaffungsvoraussetzungen:'Zauberstab herstellen (ZS mindestens 5); '+z.name+' ('+klasse+', Grad '+o.grad+', '+o.art+'); nur mit 50 Ladungen erschaffbar',
      beschreibung,zauberKurzInfo52:info||null,
      dynamischerZauberstab48:{schema:1,zauberId:String(z.id||''),zauberName:z.name,
        art:o.art,klasse,grad:o.grad,zs,komponentenGM,werte,
        zauberBeschreibung:String(z.beschreibung||''),
        vollpreisGM:vollpreis,vollErschaffungskostenGM:vollkosten,
        ladungen:50,maxLadungen:50,
        hinweis:werte.some(([k])=>!['Dauer','Reichweite'].includes(k))?'':'Weitere Zauberwirkungen sind nicht automatisch aufgelöst.'}
    };
    return aktualisieren(g,ladungen);
  }
  window.PF_ZG48=Object.freeze({load,optionen,berechne,aktualisieren,validiereLadungen,hilfe});
})();

