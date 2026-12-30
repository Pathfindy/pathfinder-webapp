// Commit 24: Angriffe mit Notizen und getrenntem Schaden
(() => {
  const TP_MAX = 9999;
  const ANGRIFF_MAX = 12;
  const WUERFELSEITEN = [0, 2, 3, 4, 6, 8, 10, 12, 20];

  function ganzeZahl(wert, minimum = 0, maximum = TP_MAX) {
    const zahl = Number(wert);
    if (!Number.isFinite(zahl)) return minimum;
    return Math.min(maximum, Math.max(minimum, Math.trunc(zahl)));
  }

  function optionaleGanzeZahl(wert, minimum = -999, maximum = 999) {
    if (wert === "" || wert === null || typeof wert === "undefined") return null;
    const zahl = Number(wert);
    if (!Number.isFinite(zahl)) return null;
    return Math.min(maximum, Math.max(minimum, Math.trunc(zahl)));
  }

  function vorzeichen(wert) {
    const zahl = Number(wert);
    const sicher = Number.isFinite(zahl) ? Math.trunc(zahl) : 0;
    return sicher >= 0 ? `+${sicher}` : String(sicher);
  }

  function normalisiereAngriff(angriff = {}, index = 0) {
    const wuerfelSeiten = WUERFELSEITEN.includes(Number(angriff.wuerfelSeiten))
      ? Number(angriff.wuerfelSeiten)
      : 8;

    return {
      id: typeof angriff.id === "string" && angriff.id
        ? angriff.id
        : `angriff-${Date.now()}-${index}-${Math.random().toString(36).slice(2)}`,
      nameManuell: !!angriff.nameManuell,
      kreaturenziel: typeof angriff.kreaturenziel==="string" ? angriff.kreaturenziel : "",
      kritWaffenId: typeof angriff.kritWaffenId === "string" ? angriff.kritWaffenId : null,
      name: typeof angriff.name === "string" && angriff.name.trim()
        ? angriff.name.trim()
        : `Angriff ${index + 1}`,
      art: angriff.art === "Fern" ? "Fern" : "Nah",
      modus:(()=>{
        const alt=String(angriff.modus||"");
        if(alt==="iterativ") return "haupthand_zusatz";
        if(alt==="einzeln") return "haupthand";
        return ["haupthand","haupthand_zusatz","zweithand","primaer","sekundaer"].includes(alt)
          ?alt
          :"haupthand";
      })(),
      grundAngriff:
        angriff.grundAngriff === "" || angriff.grundAngriff === null || typeof angriff.grundAngriff === "undefined"
          ? 0
          : ganzeZahl(angriff.grundAngriff, -999, 999),
      waffenfinesse: !!angriff.waffenfinesse,
      waffeZweihand: !!angriff.waffeZweihand,
      mitSchild: !!angriff.mitSchild,
      doppelschnitt: !!angriff.doppelschnitt,
      verbesserterZweiwaffenkampf: !!angriff.verbesserterZweiwaffenkampf,
      mehrfachangriff: !!angriff.mehrfachangriff,
      zweithandKlasse: ["leicht","nicht-leicht"].includes(angriff.zweithandKlasse) ? angriff.zweithandKlasse : "",
      doppelEnde: angriff.doppelEnde === 1 ? 1 : angriff.doppelEnde === 0 ? 0 : null,
      einzigerNatuerlicherAngriff: !!angriff.einzigerNatuerlicherAngriff,
      fernkampfWaffentyp:["","bogen","kompositbogen","wurfwaffe"].includes(angriff.fernkampfWaffentyp)
        ?angriff.fernkampfWaffentyp
        :"",
      kompositStaerkeauslegung: Math.max(
        0,
        Math.min(20, ganzeZahl(angriff.kompositStaerkeauslegung, 0, 20))
      ),
      grundreichweite: Math.max(0, Number(angriff.grundreichweite)||0),
      munitionId: typeof angriff.munitionId==='string' ? angriff.munitionId : null,
      reichweitenEinheit: ["m","ft","feld"].includes(angriff.reichweitenEinheit) ? angriff.reichweitenEinheit : "m",
      zielentfernung: Math.max(0, Number(angriff.zielentfernung)||0),
      reichweitenMultiplikator: Math.max(
        1,
        Math.min(10, ganzeZahl(angriff.reichweitenMultiplikator, 1, 10))
      ),
      kritMultiplikator: [1,2,3,4].includes(Number(angriff.kritMultiplikator))
        ? Number(angriff.kritMultiplikator)
        : 1,
      wuerfelAnzahl: ganzeZahl(angriff.wuerfelAnzahl, 0, 20),
      wuerfelSeiten,
      schadenModifikator: optionaleGanzeZahl(angriff.schadenModifikator, -999, 999),
      notiz: typeof angriff.notiz === "string" ? angriff.notiz : "",
      detailsOffen: !!angriff.detailsOffen
    };
  }

  function normalisiereKampfwerte(kampfwerte = {}) {
    const rw = kampfwerte && typeof kampfwerte.rw === "object" ? kampfwerte.rw : {};
    const angriffe = Array.isArray(kampfwerte?.angriffe)
      ? kampfwerte.angriffe.slice(0, ANGRIFF_MAX).map(normalisiereAngriff)
      : [];

    return {
      angriffe,
      aktiverAngriffId: angriffe.some(a=>a.id===kampfwerte?.aktiverAngriffId) ? kampfwerte.aktiverAngriffId : "",
      kmb: Number.isFinite(Number(kampfwerte?.kmb)) ? Number(kampfwerte.kmb) : 0,
      kmv: Number.isFinite(Number(kampfwerte?.kmv)) ? Number(kampfwerte.kmv) : 0,
      rk: Number.isFinite(Number(kampfwerte?.rk)) ? Number(kampfwerte.rk) : 0,
      rw: {
        zaehigkeit: Number.isFinite(Number(rw.zaehigkeit)) ? Number(rw.zaehigkeit) : 0,
        reflex: Number.isFinite(Number(rw.reflex)) ? Number(rw.reflex) : 0,
        wille: Number.isFinite(Number(rw.wille)) ? Number(rw.wille) : 0
      }
    };
  }

  function normalisiereZweiwaffen(charakter) {
    const cfg = charakter.zweiwaffen;
    const angriffe = Array.isArray(charakter.kampfwerte?.angriffe) ? charakter.kampfwerte.angriffe : [];
    return {
      hauptId: typeof cfg?.hauptId === "string" ? cfg.hauptId : "",
      zweitId: typeof cfg?.zweitId === "string" ? cfg.zweitId : "",
      talent: cfg ? Math.max(0, Math.min(3, Math.trunc(Number(cfg.talent) || 0)))
        : angriffe.some(a => a?.verbesserterZweiwaffenkampf) ? 2 : 0,
      verteidigung: cfg?.verteidigung === true,
      doppelschnitt: cfg ? cfg.doppelschnitt === true : angriffe.some(a => a?.doppelschnitt)
    };
  }

  const bisherigeNormalisierung = normalisiereCharakter;
  normalisiereCharakter = function (charakter = {}) {
    const basis = bisherigeNormalisierung(charakter);
    const maxTp = ganzeZahl(charakter.maxTp);
    const aktuelleTpRoh = Number(charakter.aktuelleTp);
    const aktuelleTp = Number.isFinite(aktuelleTpRoh) ? Math.trunc(aktuelleTpRoh) : 0;

    return {
      ...basis,
      maxTp,
      aktuelleTp: charakter.tpAutomatisch === true ? aktuelleTp : Math.min(aktuelleTp, maxTp),
      tpAutomatisch: charakter.tpAutomatisch === true,
      tpAbhaertung: charakter.tpAbhaertung === true,
      tpZusatz: optionaleGanzeZahl(charakter.tpZusatz,-TP_MAX,TP_MAX) ?? 0,
      tpBezugsmaximum: optionaleGanzeZahl(charakter.tpBezugsmaximum,0,TP_MAX),
      temporaereTp: ganzeZahl(charakter.temporaereTp),
      kampfwerte: normalisiereKampfwerte(charakter.kampfwerte),
      zweiwaffen: normalisiereZweiwaffen(charakter)
    };
  };

  const seite = document.getElementById("charakterwerte");
  const btnSeite = document.getElementById("btnCharakterwerte");
  const maxTpFeld = document.getElementById("maxTp");
  const tpAutomatik = document.getElementById("tpAutomatisch");
  const tpStatus = document.getElementById("tpBerechnungStatus");
  const tpBereich = tpStatus.closest("details");
  const tpOptionen = document.getElementById("tpAutoOptionen");
  const tpTrefferwuerfel = document.getElementById("tpTrefferwuerfel");
  const tpAbhaertung = document.getElementById("tpAbhaertung");
  const tpZusatz = document.getElementById("tpZusatz");
  const tpHinweis = document.getElementById("tpBerechnungHinweis");
  const trefferwuerfel = new Map(Object.entries({
    Tiergefährte:8, Eidolon:10, Barbar:12, Blutwüter:10, Kämpfer:10, Ritter:10, Paladin:10, Antipaladin:10,
    Waldläufer:10, Schütze:10, Draufgänger:10, Gestaltwandler:10,
    Alchemist:8, Attentäter:8, Barde:8, Druide:8, Ermittler:8, Inquisitor:8,
    Jäger:8, Kampfmagus:8, Kinetiker:8, Kleriker:8, Kriegspriester:8, Medium:8,
    Mönch:8, Mystiker:8, Ninja:8, Okkultist:8, Paktmagier:8, Raufbold:8,
    Schamane:8, Schurke:8, Skalde:8, Arkanist:6, Hexe:6, Hexenmeister:6, Magier:6
  }));
  const aktuelleTpAusgabe = document.getElementById("aktuelleTp");
  const erlittenerSchadenAusgabe = document.getElementById("erlittenerSchaden");
  const temporaereTpFeld = document.getElementById("temporaereTp");
  const schadenFeld = document.getElementById("schadenEingabe");
  const heilungFeld = document.getElementById("heilungEingabe");
  const meldung = document.getElementById("tpMeldung");
  const angriffeListe = document.getElementById("angriffeListe");
  const angriffeMeldung = document.getElementById("angriffeMeldung");
  const btnAngriffHinzufuegen = document.getElementById("btnAngriffHinzufuegen");

  if (!seite || !btnSeite) return;
  seiten.charakterwerte = seite;

  function zeigeMeldung(text = "", fehler = false) {
    meldung.textContent = text;
    meldung.classList.toggle("fehler", fehler);
  }

  function zeigeAngriffeMeldung(text = "", fehler = false) {
    if (!angriffeMeldung) return;
    angriffeMeldung.textContent = text;
    angriffeMeldung.classList.toggle("fehler", fehler);
  }

  function tpFarbklasse(charakter) {
    if (charakter.aktuelleTp <= 0 || charakter.maxTp <= 0) return "tp-rot";
    const prozent = charakter.aktuelleTp / charakter.maxTp * 100;
    if (prozent > 50) return "tp-gruen";
    if (prozent >= 25) return "tp-gelb";
    return "tp-orange";
  }

  function aktuelleBonuswerte() {
    return typeof berechneBonusErgebnis === "function"
      ? berechneBonusErgebnis(typeof effekte !== "undefined" ? effekte : [])
      : {};
  }

  function nativerAttributModifikator(key) {
    const charakter=aktiverCharakter();
    return charakter && typeof attributModifikator==="function"
      ? Number(attributModifikator(charakter,key)||0)
      : 0;
  }

  function angriffsAttributKey46(angriff) {
    return angriff?.waffenfinesse
      ? "GE"
      : (angriff?.art === "Fern" ? "GE" : "ST");
  }

  function halberStaerkeBonus46(wert) {
    const st=Number(wert)||0;
    // Stärke-Mali werden nie reduziert.
    if(st<0) return st;
    const halb=st*0.5;
    // Pathfinder: Bruchteile bei halbem Stärke-Bonus immer abrunden.
    // Beispiel: ST +1 -> 0,5 -> +0 (ohne Doppelschnitt).
    return Math.floor(halb);
  }

  function anderthalbStaerkeBonus46(wert) {
    const st=Number(wert)||0;
    // Mali werden nicht mit 1,5 vervielfacht.
    if(st<0) return st;
    return Math.floor(st*1.5);
  }

  function staerkeSchadenModifikator46(angriff, charakter=aktiverCharakter()) {
    if(!angriff) return 0;
    const st=charakter && typeof attributModifikator==="function"
      ?Number(attributModifikator(charakter,"ST")||0)
      :nativerAttributModifikator("ST");

    const paar = zweiwaffenPaar(charakter);
    if (paar?.haupt === angriff) return st;
    if (doppelwaffeZweihaendig(angriff,charakter)) return anderthalbStaerkeBonus46(st);
    if (paar?.zweit === angriff) {
      return zweiwaffenDoppelschnitt(charakter) ? st : halberStaerkeBonus46(st);
    }

    if(angriff.art==="Fern"){
      switch(angriff.fernkampfWaffentyp){
        case "wurfwaffe":
          return st;
        case "kompositbogen":{
          if(st<0) return st;
          const auslegung=Math.max(0,Number(angriff.kompositStaerkeauslegung)||0);
          return Math.min(st,auslegung);
        }
        case "bogen":
          return st<0?st:0;
        default:
          return 0;
      }
    }

    switch(angriff.modus){
      case "zweithand":
        return halberStaerkeBonus46(st);
      case "sekundaer":
        return halberStaerkeBonus46(st);
      case "primaer":
        return angriff.einzigerNatuerlicherAngriff
          ?anderthalbStaerkeBonus46(st)
          :st;
      case "haupthand":
      case "haupthand_zusatz":
      default:
        return angriff.waffeZweihand
          ?anderthalbStaerkeBonus46(st)
          :st;
    }
  }

  function kompositbogenAngriffsmalus49(angriff,charakter=aktiverCharakter()){
    if(!angriff || angriff.art!=="Fern" || angriff.fernkampfWaffentyp!=="kompositbogen"){
      return 0;
    }
    const st=charakter && typeof attributModifikator==="function"
      ?Number(attributModifikator(charakter,"ST")||0)
      :nativerAttributModifikator("ST");
    const auslegung=Math.max(0,Number(angriff.kompositStaerkeauslegung)||0);
    return st<auslegung ? -2 : 0;
  }

  const REICHWEITEN_EINHEITEN_511={
    m:{label:"Meter",meter:1,kurz:"m"},
    ft:{label:"Feet",meter:0.3,kurz:"ft"},
    feld:{label:"Felder",meter:1.5,kurz:"Felder"}
  };
  function reichweiteInMeter511(wert,einheit){ return (Number(wert)||0)*(REICHWEITEN_EINHEITEN_511[einheit]?.meter||1); }
  function reichweiteAusMeter511(wert,einheit){ return (Number(wert)||0)/(REICHWEITEN_EINHEITEN_511[einheit]?.meter||1); }
  function rundeReichweite511(wert){
    const n=Math.round((Number(wert)||0)*100)/100;
    return Number.isInteger(n)?String(n):String(n).replace(".",",");
  }
  function reichweitenFaktorFuerZiel511(angriff){
    const grund=Number(grundreichweiteFuerAngriff638(angriff))||0, ziel=Number(angriff?.zielentfernung)||0;
    return grund>0 && ziel>0 ? Math.ceil(ziel/grund) : 1;
  }
  function reichweitenAmplitude511(angriff){
    const grund=Number(grundreichweiteFuerAngriff638(angriff))||0;
    if(grund<=0) return "–";
    const faktor=Math.max(1,Math.min(10,Number(angriff?.reichweitenMultiplikator)||1));
    const suffix=REICHWEITEN_EINHEITEN_511[angriff?.reichweitenEinheit||"m"]?.kurz||"";
    const unten=grund*(faktor-1), oben=grund*faktor;
    if(faktor===1) return `0–${rundeReichweite511(oben)} ${suffix}`;
    const anfang=Number.isInteger(grund)&&Number.isInteger(unten) ? unten+1 : unten;
    return `${rundeReichweite511(anfang)}–${rundeReichweite511(oben)} ${suffix}`;
  }

  function reichweitenAbzug51(angriff) {
    if(!angriff || angriff.art!=="Fern") return 0;
    const faktor=Math.max(1,Math.min(10,Number(angriff.reichweitenMultiplikator)||1));
    return faktor<=1 ? 0 : -2*(faktor-1);
  }

  function angriffsGrundMalus46(angriff) {
    let malus=0;
    if(angriff?.modus==="sekundaer"){
      malus += angriff.mehrfachangriff ? -2 : -5;
    }
    malus += kompositbogenAngriffsmalus49(angriff);
    malus += reichweitenAbzug51(angriff);
    return malus;
  }

  function angriffsBonus(angriff, boni = aktuelleBonuswerte()) {
    const ziel = angriff.art === "Fern" ? "Angriff Fern" : "Angriff Nah";
    const attributKey = angriffsAttributKey46(angriff);
    const groesse=typeof groessenModifikatorAngriffRk==="function"
      ?Number(groessenModifikatorAngriffRk(aktiverCharakter())||0)
      :0;
    return Number(boni[ziel] ?? 0) + nativerAttributModifikator(attributKey) + groesse;
  }

  function schadenBonus(angriff, boni = aktuelleBonuswerte()) {
    const ziel = angriff.art === "Fern" ? "Schaden Fern" : "Schaden Nah";
    return Number(boni[ziel] ?? 0) +
      staerkeSchadenModifikator46(angriff);
  }

  function waffenschaden(waffe, charakter, angriff, ende = null) {
    const groesse = charakterGroesse(charakter);
    if (groesse !== "Klein" && groesse !== "Mittelgroß") return null;
    const schluessel = groesse === "Klein" ? "Schaden (klein)" : "Schaden (mittel)";
    const profil = doppelwaffenProfil(waffe);
    const werte = String(profil?.[schluessel] ?? waffe?.waffenwerte?.[schluessel] ?? "").split("/");
    const index = ende ?? (angriff.modus === "zweithand" ? 1 : 0);
    const roh = (werte[index] || werte[0]).trim();
    const treffer = /^(\d+)\s*[wWdD]\s*(\d+)$/.exec(roh);
    if (treffer) return {anzahl:Number(treffer[1]), seiten:Number(treffer[2]), fest:0};
    return /^\d+$/.test(roh) ? {anzahl:0, seiten:0, fest:Number(roh)} : null;
  }

  function formatiereSchaden(angriff, boni, waffe) {
    const grundwert = angriff.schadenModifikator ?? 0;
    const modifikator = grundwert + schadenBonus(angriff, boni) + (waffe?.fest ?? 0);
    const anzahl = waffe?.anzahl ?? angriff.wuerfelAnzahl;
    const seiten = waffe?.seiten ?? angriff.wuerfelSeiten;
    const wuerfel = anzahl > 0 && seiten > 0
      ? `${anzahl}W${seiten}`
      : "";

    if (!wuerfel) return String(modifikator);
    if (modifikator === 0) return wuerfel;
    return `${wuerfel}${vorzeichen(modifikator)}`;
  }

  function kritischerSchadenText51(angriff, normalText) {
    const mult=[2,3,4].includes(Number(angriff?.kritMultiplikator)) ? Number(angriff.kritMultiplikator) : 1;
    if(mult===1) return normalText;
    const match=String(normalText).trim().match(/^(\d+)W(\d+)([+-]\d+)?$/i);
    if(!match) return `${mult}×(${normalText})`;
    const anzahl=Number(match[1])*mult, seiten=match[2];
    const bonus=match[3] ? Number(match[3])*mult : 0;
    return `${anzahl}W${seiten}${bonus===0 ? "" : vorzeichen(bonus)}`;
  }

  // Effektmodifikatoren sind reine Anzeige-/Rechenwerte; die gespeicherten TP
  // bleiben unverändert, sodass Deaktivieren keine echte Heilung auslöst.
  function tpAusKlassen(charakter) {
    const stufen=new Map();
    for(const {name,stufe} of normalisiereKlassen(charakter.klassen)){
      if(stufe>0){
        const anzahl=name==="Eidolon"?PF_EIDOLON_KAMPFWERTE.gab[stufe-1]
          :name==="Tiergefährte"?PF_TIERGEFAEHRTE_KAMPFWERTE.tw[stufe-1]:stufe;
        stufen.set(name,(stufen.get(name)||0)+anzahl);
      }
    }
    const erstklasse=stufen.keys().next().value;
    if(!erstklasse || [...stufen].some(([name,anzahl])=>!trefferwuerfel.has(name) || !Number.isFinite(anzahl)))return {stufen,erstklasse};
    const ko=attributModifikator(charakter,"KO");
    let gesamtstufe=0, wuerfel=0, minimum=0;
    for(const [name,stufe] of stufen){
      const tw=trefferwuerfel.get(name), schnitt=tw/2+1, erste=name===erstklasse?1:0;
      gesamtstufe+=stufe;
      wuerfel+=erste*tw+(stufe-erste)*schnitt;
      minimum+=erste*Math.max(0,1-tw-ko)+(stufe-erste)*Math.max(0,1-schnitt-ko);
    }
    const abhaertung=charakter.tpAbhaertung?Math.max(3,gesamtstufe):0;
    const zusatz=charakter.tpZusatz||0;
    const koTp=gesamtstufe*ko;
    return {stufen,erstklasse,wuerfel,koTp,minimum,abhaertung,zusatz,maximum:ganzeZahl(wuerfel+koTp+minimum+abhaertung+zusatz)};
  }

  function effektiveTp617(charakter){
    const b=aktuelleBonuswerte();
    const maxBonus=Number(b["Max TP"]||0),aktBonus=Number(b["Aktuelle TP"]||0);
    const auto=charakter.tpAutomatisch?tpAusKlassen(charakter):null;
    const basis=auto?.maximum ?? charakter.maxTp;
    const maximum=Math.max(0,Number(basis||0)+maxBonus);
    const offset=auto?.maximum!=null && charakter.tpBezugsmaximum!=null ? basis-charakter.tpBezugsmaximum : 0;
    const aktuell=Math.min(maximum,Number(charakter.aktuelleTp||0)+offset+aktBonus);
    return {maximum,aktuell,maxBonus,aktBonus,basis,auto,offset};
  }

  function aktualisiereTrefferpunkteAnsicht() {
    const charakter = aktiverCharakter();
    const deaktiviert = !charakter;

    maxTpFeld.disabled = deaktiviert;
    tpAutomatik.disabled = deaktiviert;
    tpOptionen.hidden = !charakter?.tpAutomatisch;
    if(!charakter){tpAutomatik.checked=false;tpHinweis.textContent="";tpStatus.textContent="Manuell";tpBereich.classList.remove("tp-automatik-aktiv");}
    temporaereTpFeld.disabled = deaktiviert;
    schadenFeld.disabled = deaktiviert;
    heilungFeld.disabled = deaktiviert;
    document.getElementById("btnSchadenAnwenden").disabled = deaktiviert;
    document.getElementById("btnHeilungAnwenden").disabled = deaktiviert;

    if (!charakter) {
      maxTpFeld.value = 0;
      temporaereTpFeld.value = 0;
      aktuelleTpAusgabe.value = 0;
      aktuelleTpAusgabe.textContent = "0";
      if (erlittenerSchadenAusgabe) {
        erlittenerSchadenAusgabe.value = 0;
        erlittenerSchadenAusgabe.textContent = "0";
      }
      return;
    }

    const effTp=effektiveTp617(charakter);
    tpAutomatik.checked=charakter.tpAutomatisch;
    tpAbhaertung.checked=charakter.tpAbhaertung;
    tpZusatz.value=String(charakter.tpZusatz||0);
    const auto=effTp.auto;
    const automatisch=auto?.maximum!=null;
    tpStatus.textContent=automatisch?"Automatik aktiv":"Manuell";
    tpBereich.classList.toggle("tp-automatik-aktiv",automatisch);
    if(auto?.maximum!=null && charakter.tpBezugsmaximum==null && charakterSpeicherBereit){
      charakter.tpBezugsmaximum=auto.maximum;
      if(!speichereCharaktere())charakter.tpBezugsmaximum=null;
    }
    tpTrefferwuerfel.textContent=[...(auto?.stufen||[])].map(([name,anzahl])=>{
      const tw=trefferwuerfel.get(name);
      return name+": "+(tw && Number.isFinite(anzahl)?anzahl+" × 1W"+tw:"Trefferwürfel nicht verfügbar")+(name===auto.erstklasse?" (Startklasse)":"");
    }).join(" · ");
    tpHinweis.textContent=auto?.maximum!=null
      ? auto.wuerfel+" aus Trefferwürfeln · KO "+vorzeichen(auto.koTp)+(auto.minimum?" · Mindest-TP +"+auto.minimum:"")+
        " · Abhärtung "+vorzeichen(auto.abhaertung)+" · Zusatz "+vorzeichen(auto.zusatz)+" = "+effTp.basis+" TP"
      : auto?"Für diese Klassen ist die TP-Automatik nicht verfügbar. Max TP können manuell eingetragen werden.":"";
    maxTpFeld.readOnly=auto?.maximum!=null;
    maxTpFeld.value = effTp.basis;
    maxTpFeld.title=`Basismaximum ${effTp.basis}; aktiver Effekt ${effTp.maxBonus}; effektiv ${effTp.maximum}`;
    let maxHint=document.getElementById("tpMaxEffektHinweis612");
    if(!maxHint){maxHint=document.createElement("small");maxHint.id="tpMaxEffektHinweis612";maxTpFeld.insertAdjacentElement("afterend",maxHint)}
    maxHint.textContent=effTp.maxBonus ? `Effektives Maximum: ${effTp.maximum} (${vorzeichen(effTp.maxBonus)} durch Effekte)` : "";
    maxHint.hidden=!effTp.maxBonus;
    temporaereTpFeld.value = charakter.temporaereTp;
    aktuelleTpAusgabe.value = effTp.aktuell;
    aktuelleTpAusgabe.textContent = String(effTp.aktuell);
    aktuelleTpAusgabe.title=`Basis-TP ${charakter.aktuelleTp}; aktiver Effekt ${effTp.aktBonus}; effektiver Wert ${effTp.aktuell}`;
    aktuelleTpAusgabe.className = effTp.aktuell<=0?"tp-rot":effTp.maximum>0 && effTp.aktuell/effTp.maximum>.5?"tp-gruen":effTp.maximum>0&&effTp.aktuell/effTp.maximum>=.25?"tp-gelb":"tp-orange";
    let hint=document.getElementById("tpEffektHinweis617");
    if(!hint){hint=document.createElement("small");hint.id="tpEffektHinweis617";aktuelleTpAusgabe.insertAdjacentElement("afterend",hint)}
    hint.textContent=effTp.maxBonus||effTp.aktBonus?`Effektive TP: ${effTp.aktuell} / ${effTp.maximum} (temporäre Effekte: Max ${vorzeichen(effTp.maxBonus)}, Aktuell ${vorzeichen(effTp.aktBonus)})`:"";
    hint.hidden=!(effTp.maxBonus||effTp.aktBonus);
    if (erlittenerSchadenAusgabe) {
      const schaden = Math.max(0, effTp.maximum - effTp.aktuell);
      erlittenerSchadenAusgabe.value = schaden;
      erlittenerSchadenAusgabe.textContent = String(schaden);
    }
  }

  function speichereTpAenderung() {
    speichereCharaktere();
    aktualisiereTrefferpunkteAnsicht();
  }

  function liesAktionswert(feld) {
    const wert = Number(feld.value);
    if (!Number.isInteger(wert) || wert < 1 || wert > TP_MAX) {
      zeigeMeldung("Bitte eine ganze Zahl zwischen 1 und 9999 eingeben.", true);
      feld.focus();
      return null;
    }
    return wert;
  }

  function anwendenSchaden() {
    const charakter = aktiverCharakter();
    const schaden = liesAktionswert(schadenFeld);
    if (!charakter || schaden === null) return;

    // Commit 37: Normaler Schaden läuft über die zentrale Lebenslogik.
    // Dort wird ggf. Steinhaut berücksichtigt. Energieschaden hat eigene Felder.
    if (typeof window.verarbeiteLebensSchaden === "function") {
      const ergebnis = window.verarbeiteLebensSchaden(charakter, schaden);
      schadenFeld.value = "";
      zeigeMeldung(ergebnis?.meldung || `${schaden} Schaden angewendet.`);
      speichereTpAenderung();
      if (typeof window.rendereEnergieAnsicht === "function") {
        window.rendereEnergieAnsicht();
      }
      return;
    }

    const vonTemp = Math.min(charakter.temporaereTp, schaden);
    charakter.temporaereTp -= vonTemp;
    charakter.aktuelleTp -= schaden - vonTemp;
    schadenFeld.value = "";
    zeigeMeldung(`${schaden} Schaden angewendet.`);
    speichereTpAenderung();
  }

  function anwendenHeilung() {
    const charakter = aktiverCharakter();
    const heilung = liesAktionswert(heilungFeld);
    if (!charakter || heilung === null) return;

    const effTp=effektiveTp617(charakter);
    charakter.aktuelleTp = Math.min(effTp.maximum-effTp.aktBonus-effTp.offset, charakter.aktuelleTp + heilung);
    heilungFeld.value = "";
    zeigeMeldung(`${heilung} Heilung angewendet.`);
    speichereTpAenderung();
  }

  function speichereAngriffsfeld(angriff, feld, eigenschaft, minimum, maximum) {
    const wert = ganzeZahl(feld.value, minimum, maximum);
    angriff[eigenschaft] = wert;
    feld.value = wert;
    speichereCharaktere();
    aktualisiereAngriffeAnsicht();
  }

  function erstelleZahlenfeld(wert, beschriftung, minimum, maximum) {
    const feld = document.createElement("input");
    feld.type = "number";
    feld.value = wert;
    feld.min = String(minimum);
    feld.max = String(maximum);
    feld.step = "1";
    feld.inputMode = "numeric";
    feld.setAttribute("aria-label", beschriftung);
    return feld;
  }

  function anzahlIterativeAngriffe(charakter){
    const gab=typeof charakterGAB==="function"
      ?charakterGAB(charakter)
      :Number(charakter?.gab||0);
    if(gab>=16) return 4;
    if(gab>=11) return 3;
    if(gab>=6) return 2;
    return 1;
  }

  function umgangAngriffMalusse(charakter,angriff){
    const index=charakter?.kampfwerte?.angriffe?.indexOf(angriff)??-1;
    return window.PF_UMGANG?.angriffsMali(charakter,index<0?null:ausruestungsWaffenEintrag(charakter,index))||[];
  }
  window.umgangAngriffMalusse=umgangAngriffMalusse;

  function angriffsfolge(angriff,charakter,gesamtAngriff){
    const paar = zweiwaffenPaar(charakter);
    const umgang=umgangAngriffMalusse(charakter,angriff).reduce((sum,m)=>sum+m.wert,0);
    const basis=gesamtAngriff+angriffsGrundMalus46(angriff)+zweiwaffenMalus(angriff,charakter,paar)+umgang;

    if (paar?.zweit === angriff) {
      const anzahl = Math.max(1, charakter.zweiwaffen.talent);
      return Array.from({length:anzahl}, (_,index)=>basis-index*5);
    }

    if(angriff.modus==="haupthand_zusatz" || paar?.haupt === angriff){
      const anzahl=anzahlIterativeAngriffe(charakter);
      return Array.from({length:anzahl},(_,index)=>basis-(index*5));
    }

    return [basis];
  }

  function formatiereAngriffsfolge(werte){
    return werte.map(vorzeichen).join(" / ");
  }

  function grundreichweiteFuerAngriff638(angriff){
    const charakter=aktiverCharakter();
    const index=charakter?.kampfwerte?.angriffe?.indexOf(angriff)??-1;
    const w=index>=0?ausruestungsWaffeFuerAngriff(charakter,index):null;
    const meter=window.PF_MUNITION?.reichweiteMeter(w);
    return meter!==null && meter!==undefined
      ? Math.round(reichweiteAusMeter511(meter,angriff.reichweitenEinheit||'m')*100)/100
      : Number(angriff?.grundreichweite)||0;
  }
  function munitionFuerAngriff638(charakter,angriff,waffe){
    if(!window.PF_MUNITION || !angriff?.munitionId || !waffe)return null;
    const e=(charakter?.ausruestung||[]).find(e=>e.id===angriff.munitionId && Number(e.anzahl)>0);
    return e && window.PF_MUNITION.kompatibel(waffe,e.gegenstand)?e:null;
  }
  function munitionVerbrauchen638(charakter,angriff,eintrag){
    if(!charakter || !charakterSpeicherBereit || !eintrag || !window.PF_MUNITION)return;
    const aktuell=aktiverCharakter();
    if(aktuell!==charakter)return;
    const bisher=charakter.ausruestung;
    const quelle=bisher.find(e=>e.id===eintrag.id && Number(e.anzahl)>0);
    if(!quelle || !munitionFuerAngriff638(charakter,angriff,ausruestungsWaffeFuerAngriff(charakter,charakter.kampfwerte.angriffe.indexOf(angriff))))return;
    const alteAuswahlen=[];
    const neueAnzahl=Number(quelle.anzahl)-1;
    charakter.ausruestung=bisher.map(e=>e.id===quelle.id?{...e,anzahl:neueAnzahl}:e);
    if(neueAnzahl===0){
      // Wird ein gemeinsamer Vorrat aufgebraucht, gilt das für A1, A2 usw.
      for(const a of charakter.kampfwerte.angriffe){
        if(a.munitionId===quelle.id){alteAuswahlen.push(a);a.munitionId=null;}
      }
    }
    if(!speichereCharaktere()){
      charakter.ausruestung=bisher;alteAuswahlen.forEach(a=>a.munitionId=quelle.id);
      alert('Munitionsverbrauch konnte nicht sicher gespeichert werden.');return;
    }
    if(typeof window.aktualisiereAlleAnsichten==='function')window.aktualisiereAlleAnsichten();
    else aktualisiereAngriffeAnsicht();
  }
  function ausruestungsWaffenEintrag(charakter,index){
    const ziel=`A${index+1}`;
    return (charakter?.ausruestung||[]).find(e=>Array.isArray(e.angriffe)&&e.angriffe.includes(ziel)&&
      !window.PF_MUNITION?.typMunition(e.gegenstand)&&
      (/Waffe/i.test(e.gegenstand?.kategorie||'')||e.gegenstand?.ausruestungsplatz==='Waffenhand'));
  }

  window.pfSilberwaffenSchadensmalus = (charakter,index) => {
    const e=ausruestungsWaffenEintrag(charakter,index);
    if(!e)return null;
    const g=e.gegenstand;
    const silber=[e.material,g.material].some(m=>/^(?:alchemistensilber|silber(?: \(alchemistisch\))?)$/i.test(m||"")) ||
      /^(?:Alchemistensilber|Silber)\s*[-–]/i.test(g.name||"");
    const art=String(g.waffenwerte?.Schadensart||"");
    if(!silber || !/\b(?:[HS]|Hieb|Stich)\b/i.test(art) || /\b(?:W|Wucht)\b/i.test(art))return null;
    const fern=charakter.kampfwerte?.angriffe?.[index]?.art==="Fern";
    return {ziel:fern?"Schaden Fern":"Schaden Nah",bonusart:"Malus",wert:-1,effektName:"Alchemistensilber · "+g.name};
  };

  function ausruestungsWaffeFuerAngriff(charakter,index){
    return ausruestungsWaffenEintrag(charakter,index)?.gegenstand||null;
  }

  function wurfpfeileRegulieren(charakter,index,id,delta){
    if(aktiverCharakter()!==charakter || !charakterSpeicherBereit)return;
    const eintrag=ausruestungsWaffenEintrag(charakter,index);
    if(eintrag?.id!==id || !window.PF_MUNITION?.istWurfpfeil(eintrag.gegenstand))return;
    const vorher=eintrag.anzahl;
    const anzahl=(Number(vorher)||0)+delta;
    if(!Number.isInteger(anzahl)||anzahl<0||anzahl>999999)return;
    eintrag.anzahl=anzahl;
    if(!speichereCharaktere()){
      eintrag.anzahl=vorher;
      return;
    }
    window.aktualisiereAlleAnsichten();
  }

  function eidolonEnergieVerfuegbar(charakter,angriff,waffe){
    return charakterKlassenstufe(charakter,"Eidolon")>=5 &&
      !waffe && angriff.art==="Nah" && ["primaer","sekundaer"].includes(angriff.modus);
  }
  function istHaupthand(angriff) {
    return angriff?.modus === "haupthand";
  }

  function doppelwaffenProfil(waffe) {
    if (!waffe) return null;
    const werte = waffe.waffenwerte ?? {};
    const name = String(waffe.name ?? "").trim();
    if (/\burgrosch\b/i.test(name) || /\burgrosh\b/i.test(waffe.name_en ?? "")) {
      return {
        "Schaden (klein)": "1W6/1W4", "Schaden (mittel)": "1W8/1W6", Kritisch: "×3",
        ...werte, enden:["Axtblatt","Speerspitze"]
      };
    }
    const kampfstab = waffe.id === "ark29-0484" || /^kampfstab(?:$|[ (])/i.test(name);
    if (!kampfstab && !/(?:^|[,;/]\s*)(?:doppelwaffe|double)(?:$|\s*[,;/])/i.test(String(werte.Speziell ?? "").trim())) return null;
    return {...werte, enden:["Ende 1","Ende 2"]};
  }

  function doppelwaffeZweihaendig(angriff,charakter) {
    if (angriff.art !== "Nah" || !["haupthand","haupthand_zusatz"].includes(angriff.modus) ||
        zweiwaffenPaar(charakter)?.haupt === angriff) return false;
    const index = charakter?.kampfwerte?.angriffe?.indexOf(angriff) ?? -1;
    return index >= 0 && !!doppelwaffenProfil(ausruestungsWaffeFuerAngriff(charakter,index));
  }

  function zweiwaffenErlaubteWaffe(angriff, waffe) {
    const api = window.PF_MUNITION;
    if (angriff.waffeZweihand || /(?:zweihandwaffe|zweihändig)/i.test(waffe?.waffenwerte?.Art ?? "") ||
        api?.istGeschosswaffe(waffe)) return false;
    if (angriff.art !== "Fern") return true;
    const name = String(waffe?.name ?? "").trim();
    return angriff.fernkampfWaffentyp === "wurfwaffe" || api?.istWurfpfeil(waffe) ||
      /^(?:wurf|shuriken\b|bolas?\b|netz\b)/i.test(name);
  }

  function zweiwaffenZweittyp(angriff, waffe) {
    const name=String(waffe?.name ?? angriff.name).trim();
    if (/^(unbewaffneter schlag|unbewaffneter angriff)(?:$|[ (])/i.test(name)) return true;
    if (window.PF_MUNITION?.istWurfpfeil(waffe) || /^(?:shuriken|wurfstern)(?:$|[ (])/i.test(name)) return true;
    if (/^(bolas?|wurf(speer|netz)|netz|schleuder)(?:$|[ (])/i.test(name)) return false;
    const art = waffe?.waffenwerte?.Art ?? "";
    if (/Leichte Waffen|Leichte Nahkampfwaffen/i.test(art)) return true;
    if (/Einhandwaffe/i.test(art)) return false;
    if (angriff.zweithandKlasse) return angriff.zweithandKlasse === "leicht";
    return null;
  }

  function zweiwaffenKombination(charakter, haupt, zweit) {
    if (!istHaupthand(haupt) || zweit?.modus !== "zweithand") return null;
    const angriffe = charakter.kampfwerte.angriffe;
    const h = ausruestungsWaffenEintrag(charakter, angriffe.indexOf(haupt));
    const z = ausruestungsWaffenEintrag(charakter, angriffe.indexOf(zweit));
    if (h && z && h.id === z.id) {
      if (haupt.art === "Nah" && zweit.art === "Nah" && doppelwaffenProfil(h.gegenstand)) {
        return {haupt,zweit,leicht:true,doppel:true};
      }
      if (Number(h.anzahl) < 2) return null;
    }
    if (!zweiwaffenErlaubteWaffe(haupt,h?.gegenstand) || !zweiwaffenErlaubteWaffe(zweit,z?.gegenstand)) return null;
    return {haupt,zweit,leicht:zweiwaffenZweittyp(zweit,z?.gegenstand)};
  }

  function zweiwaffenPaar(charakter) {
    const cfg = charakter?.zweiwaffen;
    if (!cfg?.hauptId || !cfg.zweitId) return null;
    const angriffe = charakter.kampfwerte.angriffe;
    const paar = zweiwaffenKombination(charakter,angriffe.find(a=>a.id===cfg.hauptId),angriffe.find(a=>a.id===cfg.zweitId));
    return paar?.leicht != null ? paar : null;
  }

  function schildMoeglich(angriff,waffe,paar){
    return angriff?.art==="Nah" && ["haupthand","haupthand_zusatz"].includes(angriff.modus) &&
      !angriff.waffeZweihand && /Einhandwaffe|Leichte (?:Nahkampf)?waffen/i.test(waffe?.waffenwerte?.Art||"") &&
      !doppelwaffenProfil(waffe) && paar?.haupt!==angriff && paar?.zweit!==angriff;
  }
  window.pfAngriffsverteidigung = charakter => {
    const angriffe=charakter?.kampfwerte?.angriffe || [];
    const index=angriffe.findIndex(a=>a.id===charakter.kampfwerte.aktiverAngriffId);
    if(index<0)return {schild:false,zweiwaffen:false};
    const angriff=angriffe[index], paar=zweiwaffenPaar(charakter);
    const waffe=ausruestungsWaffenEintrag(charakter,index);
    const aktivesPaar=paar && (paar.haupt===angriff || paar.zweit===angriff);
    const fuehrtWaffe = a => {
      const e=ausruestungsWaffenEintrag(charakter,angriffe.indexOf(a));
      return a.art==="Nah" && e?.angelegt && !/waffenlos|unbewaffnet/i.test(e.gegenstand.name||"");
    };
    return {
      schild:!!(angriff.mitSchild && waffe?.angelegt && schildMoeglich(angriff,waffe.gegenstand,paar)),
      zweiwaffen:!!(aktivesPaar && charakter.zweiwaffen.verteidigung && charakter.zweiwaffen.talent>0 &&
        fuehrtWaffe(paar.haupt) && fuehrtWaffe(paar.zweit))
    };
  };

  function zweiwaffenDoppelschnitt(charakter) {
    return charakter.zweiwaffen.talent > 0 && charakter.zweiwaffen.doppelschnitt;
  }

  function zweiwaffenMalus(angriff, charakter=aktiverCharakter(), paar=zweiwaffenPaar(charakter)) {
    if (!paar) return 0;
    const leicht = paar.leicht ? 2 : 0;
    const talent = charakter.zweiwaffen.talent > 0;
    if (paar.haupt === angriff) return -6 + leicht + (talent ? 2 : 0);
    if (paar.zweit === angriff) return -10 + leicht + (talent ? 6 : 0);
    return 0;
  }

  function angriffsAnzeigename(angriff, waffe) {
    return waffe && !angriff.nameManuell && /^Angriff\s*\d+$/i.test(angriff.name)
      ? waffe.name : angriff.name;
  }

  function zweiwaffenOptionen(charakter, angriff) {
    const cfg = charakter.zweiwaffen;
    const angriffe = charakter.kampfwerte.angriffe;
    const auswahl = angriffe.filter(a=>zweiwaffenKombination(charakter,angriff,a));
    const hauptEintrag = ausruestungsWaffenEintrag(charakter,angriffe.indexOf(angriff));
    const profil = angriff.art === "Nah" ? doppelwaffenProfil(hauptEintrag?.gegenstand) : null;
    if (!auswahl.length && !profil) return null;
    const gruppe = document.createElement("details");
    gruppe.className = "angriff-munition-gruppe-638";
    gruppe.open = cfg.hauptId === angriff.id || angriff.zweiwaffenOptionenOffen;
    gruppe.addEventListener("toggle",()=>{angriff.zweiwaffenOptionenOffen=gruppe.open;});
    const titel = document.createElement("summary");
    titel.textContent = profil ? "Doppelwaffe" : "Kampf mit zwei Waffen";
    gruppe.append(titel);
    function wahl(labelText, optionen, wert, aendern) {
      const label = document.createElement("label");
      label.className = "angriff-eidolon-energie-6203";
      const select = document.createElement("select");
      select.setAttribute("aria-label",labelText);
      for (const [id,text] of optionen) select.append(new Option(text,id));
      select.value = String(wert);
      select.addEventListener("change",()=>aendern(select.value));
      label.append(labelText,select);
      gruppe.append(label);
    }
    function speichern(objekt, daten) {
      const vorher = Object.fromEntries(Object.keys(daten).map(key=>[key,objekt[key]]));
      Object.assign(objekt,daten);
      if (!speichereCharaktere()) Object.assign(objekt,vorher);
      angriff.zweiwaffenOptionenOffen=true;
      aktualisiereAlleAnsichten();
    }
    const zweitId = cfg.hauptId === angriff.id ? cfg.zweitId : "";
    const kandidaten = auswahl.map(a=>{
      const index=angriffe.indexOf(a);
      const name = angriffsAnzeigename(a,ausruestungsWaffeFuerAngriff(charakter,index));
      const doppel = zweiwaffenKombination(charakter,angriff,a)?.doppel;
      return [a.id,doppel ? `Mit beiden Enden angreifen · A${index+1}` : `A${index+1} · ${name}`];
    });
    if (zweitId && !auswahl.some(a=>a.id===zweitId)) kandidaten.push([zweitId,"Zweithand nicht verfügbar"]);
    if (auswahl.length || zweitId) {
      wahl("Voller Angriff mit zwei Waffen",[["",profil?"Mit einem Ende angreifen":"Aus"],...kandidaten],zweitId,id=>{
        speichern(cfg,{hauptId:id?angriff.id:"",zweitId:id});
      });
    }
    if (profil && !auswahl.some(a=>zweiwaffenKombination(charakter,angriff,a)?.doppel)) {
      const anlegen = document.createElement("button");
      anlegen.type = "button";
      anlegen.textContent = "Mit beiden Enden angreifen";
      anlegen.disabled = angriffe.length >= EFFEKT_ANGRIFFSZIELE.length;
      anlegen.title = anlegen.disabled ? "Ein Angriffsfeld freimachen oder dieser Doppelwaffe eine Zweithand zuordnen" : "";
      anlegen.addEventListener("click",()=>{
        const ziel = EFFEKT_ANGRIFFSZIELE[angriffe.length];
        if (!ziel || charakter.ausruestung.some(e=>(e.angriffe || []).includes(ziel))) {
          zeigeAngriffeMeldung("Dieses Angriffsfeld ist bereits zugeordnet.",true);
          return;
        }
        const zweit = normalisiereAngriff({modus:"zweithand"},angriffe.length);
        const vorher = {...cfg};
        const inventar = charakter.ausruestung;
        angriffe.push(zweit);
        charakter.ausruestung = inventar.map(e=>e.id===hauptEintrag.id
          ? {...e,angriffe:[...(e.angriffe || []),ziel],angelegt:true} : e);
        Object.assign(cfg,{hauptId:angriff.id,zweitId:zweit.id});
        if (!speichereCharaktere()) {
          angriffe.pop();
          charakter.ausruestung = inventar;
          Object.assign(cfg,vorher);
        }
        aktualisiereAlleAnsichten();
      });
      gruppe.append(anlegen);
    }
    if (profil) {
      const werte = ["Schaden (klein)","Schaden (mittel)"].map(k=>String(profil[k] ?? "").split("/"));
      const unterschiedlicheEnden = werte.some(([a,b])=>!!b && a!==b) || kritischeEnden(profil.Kritisch).length === 2 || profil.enden[0]!=="Ende 1";
      if (unterschiedlicheEnden) {
        const mittel = werte[1];
        wahl("Ende für die Haupthand",profil.enden.map((name,i)=>[i,mittel[i] ? `${name} · ${mittel[i]}` : name]),
          angriff.doppelEnde ?? 0,wert=>speichern(angriff,{doppelEnde:Number(wert)}));
      }
    }
    wahl("Erlerntes Talent",[
      [0,"Keines"],[1,"Kampf mit zwei Waffen"],[2,"Verbesserter Kampf mit zwei Waffen"],[3,"Mächtiger Kampf mit zwei Waffen"]
    ],cfg.talent,wert=>speichern(cfg,{talent:Number(wert)}));
    const doppelschnitt = document.createElement("label");
    const check = document.createElement("input");
    check.type = "checkbox";
    check.checked = cfg.talent > 0 && cfg.doppelschnitt;
    check.disabled = cfg.talent === 0;
    check.title = "Setzt Kampf mit zwei Waffen voraus";
    check.addEventListener("change",()=>speichern(cfg,{doppelschnitt:check.checked}));
    doppelschnitt.append(check," Doppelschnitt");
    gruppe.append(doppelschnitt);
    const verteidigung=document.createElement("label");
    const verteidigungCheck=document.createElement("input");
    verteidigungCheck.type="checkbox";
    verteidigungCheck.checked=cfg.talent>0 && cfg.verteidigung;
    verteidigungCheck.disabled=cfg.talent===0;
    verteidigungCheck.onchange=()=>speichern(cfg,{verteidigung:verteidigungCheck.checked});
    verteidigung.append(verteidigungCheck," Verteidigung mit zwei Waffen");
    gruppe.append(verteidigung);
    const zweit = auswahl.find(a=>a.id===zweitId);
    if (zweit) {
      const konfig = zweiwaffenKombination(charakter,angriff,zweit);
      const waffe = ausruestungsWaffeFuerAngriff(charakter,angriffe.indexOf(zweit));
      if (!konfig.doppel && (konfig.leicht === null || (!waffe || zweit.zweithandKlasse))) {
        wahl("Zweitwaffe einordnen",[["","Automatisch"],["leicht","Leicht"],["nicht-leicht","Nicht leicht"]],
          zweit.zweithandKlasse,wert=>speichern(zweit,{zweithandKlasse:wert}));
      }
      const hinweis = document.createElement("small");
      hinweis.textContent = konfig.leicht === null ? "Bitte die Zweitwaffe einordnen."
        : `Zweitwaffe ${konfig.leicht?"leicht":"nicht leicht"} · Haupthand ${vorzeichen(zweiwaffenMalus(angriff,charakter,konfig))} · Zweithand ${vorzeichen(zweiwaffenMalus(zweit,charakter,konfig))}`;
      gruppe.append(hinweis);
    }
    return gruppe;
  }

  function kritischeEnden(kritisch) {
    return String(kritisch ?? "").split(/(?<=[x×][234])\s*\/\s*/i);
  }

  function kritWerteDerWaffe(waffe, ende){
    const kritisch = doppelwaffenProfil(waffe)?.Kritisch ?? waffe?.waffenwerte?.Kritisch;
    const teile = kritischeEnden(kritisch);
    const roh=String(teile.length===2 && ende != null ? teile[ende] : kritisch ?? '').replace(/\s/g,'');
    if(!roh)return null;
    const mult=roh.match(/[x×](2|3|4)/i);
    if(!mult)return null;
    const start=roh.match(/(1[5-9]|20)[-–]20/);
    return {mult:Number(mult[1]),bereich:start?start[1]+'–20':'20'};
  }
  function aktualisiereAngriffeAnsicht() {
    if (!angriffeListe || !btnAngriffHinzufuegen) return;

    const charakter = aktiverCharakter();
    window.aktualisiereKampfbewegung?.(charakter);
    angriffeListe.innerHTML = "";
    btnAngriffHinzufuegen.disabled = !charakter || charakter.kampfwerte.angriffe.length >= ANGRIFF_MAX;

    if (!charakter) {
      angriffeListe.innerHTML = '<p class="angriffe-leer">Kein aktiver Charakter.</p>';
      return;
    }

    const angriffe = charakter.kampfwerte.angriffe;
    if (angriffe.length === 0) {
      angriffeListe.innerHTML = '<p class="angriffe-leer">Noch keine Angriffe angelegt.</p>';
      return;
    }

    const globaleBoni = aktuelleBonuswerte();

    angriffe.forEach((angriff, index) => {
      const waffenEintrag=ausruestungsWaffenEintrag(charakter,index);
      const zugewieseneWaffe=waffenEintrag?.gegenstand||null;
      const energieVerfuegbar=eidolonEnergieVerfuegbar(charakter,angriff,zugewieseneWaffe);
      const energie=energieVerfuegbar?PF_EIDOLON_ENERGIEARTEN[charakter.eidolonEnergieangriff]:null;
      const paar = zweiwaffenPaar(charakter);
      const hand = paar?.haupt === angriff ? "Haupthand" : paar?.zweit === angriff ? "Zweithand" : "";
      const profil = doppelwaffenProfil(zugewieseneWaffe);
      const hauptEnde = paar?.haupt.doppelEnde ?? 0;
      const ende = !profil ? null : paar?.doppel && hand
        ? (hand==="Haupthand" ? hauptEnde : 1-hauptEnde)
        : angriff.doppelEnde ?? (angriff.modus==="zweithand" ? 1 : 0);
      const waffenKrit=kritWerteDerWaffe(zugewieseneWaffe,ende);
      const munitionsEintrag=munitionFuerAngriff638(charakter,angriff,zugewieseneWaffe);
      const aktiveMunition=munitionsEintrag?.gegenstand||null;
      const sonderziele=[zugewieseneWaffe?.verderbenZiel,aktiveMunition?.verderbenZiel,aktiveMunition?.todespfeil?.kreatur].filter(Boolean);
      const kritOverride=waffenEintrag
        ? angriff.kritWaffenId===waffenEintrag.id ? (waffenKrit?.mult||angriff.kritMultiplikator) : 1
        : Number(angriff.kritMultiplikator);
      const boni = typeof berechneBonusErgebnisFuerAngriff === "function"
        ? berechneBonusErgebnisFuerAngriff(
            typeof effekte !== "undefined" ? effekte : [],
            index
          )
        : globaleBoni;
      // v0.61.8: Arkaner Vorrat wirkt nur auf die ausgewählte Waffe.
      // Bereits vorhandene Waffenverbesserungen werden auf die gemeinsame +5-Grenze angerechnet.
      const arkan=charakter?.zauberklassen?.Kampfmagus?.arkanerVorrat;
      const magusStufe=Number((charakter.klassen||[]).find(k=>k.name==="Kampfmagus")?.stufe||0);
      if(arkan?.aktiv&&Number(arkan.angriff)===index&&magusStufe>0){
        const arkanBonus=Math.max(0,Math.min(5,1+Math.floor((magusStufe-1)/4))-(arkan.waffeneigenschaft&&magusStufe>=5?1:0));
        const vorhandeneMagie=(typeof effekte!=="undefined"?effekte:[]).filter(e=>e.aktiv&&new RegExp(`^Waffe\\s*${index+1}\\s*\\(Magisch\\)$`,"i").test(e.name||""));
        // v0.61.37: Bereits angelegte magische Waffen und Effekte der Bonusart
        // "Verbesserung" zählen zur selben Obergrenze; nicht zweimal addieren.
        const manuelleMagie=typeof sammleAktiveBoni==="function"
          ?sammleAktiveBoni(vorhandeneMagie):[];
        const alleAktivenBoni=typeof sammleAktiveBoni==="function" && typeof effekte!=="undefined"
          ?sammleAktiveBoni(effekte):[];
        const attackZiel=angriff.art==="Fern"?"Angriff Fern":"Angriff Nah";
        const schadenZiel=angriff.art==="Fern"?"Schaden Fern":"Schaden Nah";
        const gehoertZuAngriff=b=>!b.angriffZuweisbar || b.angriffsModus==="alle" ||
          (Array.isArray(b.angriffZiele)&&b.angriffZiele.includes(`A${index+1}`));
        const altManuell=Math.max(0,...manuelleMagie.map(b=>Number(b.wert)||0));
        const bestehend=ziel=>Math.max(altManuell,0,...alleAktivenBoni.filter(b=>
          b.ziel===ziel && b.bonusart==="Verbesserung" && gehoertZuAngriff(b)
        ).map(b=>Number(b.wert)||0));
        const extraAngriff=Math.max(0,Math.min(arkanBonus,5-bestehend(attackZiel)));
        const extraSchaden=Math.max(0,Math.min(arkanBonus,5-bestehend(schadenZiel)));
        if(extraAngriff)boni[attackZiel]=(Number(boni[attackZiel])||0)+extraAngriff;
        if(extraSchaden)boni[schadenZiel]=(Number(boni[schadenZiel])||0)+extraSchaden;
      }
      // Alchemistisches Silber senkt den Schaden um 1 (Mindestschaden 1
      // wird beim tatsächlichen Trefferwurf regelkonform vom Spieler geprüft).
      if(aktiveMunition){
        const minus=window.PF_MUNITION.schadenModifikator(aktiveMunition);
        if(minus)boni['Schaden Fern']=(Number(boni['Schaden Fern'])||0)+minus;
      }
      const karte = document.createElement("article");
      karte.className = "angriff-karte";

      const kopf = document.createElement("div");
      kopf.className = "angriff-kopf";

      const name = document.createElement("input");
      name.type = "text";
      name.className = "angriff-name";
      const endName = paar?.doppel && hand ? profil?.enden[ende] : "";
      const anzeigename = () => angriffsAnzeigename(angriff,zugewieseneWaffe);
      const kurzname = () => hand ? anzeigename().replace(/\s*\(Zwei\s*Waffen\s*Kampf(?:,\s*(?:Haupt|Zweit)hand)?\)\s*$/i,"").trim() || anzeigename() : anzeigename();
      const zeigeKurzname = () => {name.value=kurzname();name.title=name.value;};
      zeigeKurzname();
      name.addEventListener("focus",()=>{name.value=anzeigename();});
      name.addEventListener("blur",zeigeKurzname);
      name.maxLength = 60;
      name.setAttribute("aria-label", `Name von Angriff ${index + 1}`);
      name.addEventListener("change", () => {
        const eingabe = name.value;
        angriff.name = eingabe.trim() || `Angriff ${index + 1}`;
        angriff.nameManuell = !!eingabe.trim();
        speichereCharaktere();
      });

      const umschalten = document.createElement("button");
      umschalten.type = "button";
      umschalten.className = "angriff-toggle";
      umschalten.textContent = "▾";
      umschalten.setAttribute("aria-label", `${angriff.name} Details anzeigen`);
      umschalten.setAttribute("aria-expanded", "false");

      const nummer=document.createElement("button");
      nummer.type="button";
      nummer.className="angriff-nummer-634";
      nummer.textContent="A"+(index+1);
      const aktivId=charakter.kampfwerte.aktiverAngriffId;
      const hauptId=hand==="Zweithand"?paar.haupt.id:angriff.id;
      const aktiv=aktivId===angriff.id || (!!hand && [paar.haupt.id,paar.zweit.id].includes(aktivId));
      karte.classList.toggle("angriff-aktiv",aktiv);
      nummer.setAttribute("aria-label",angriff.name+" aktivieren oder deaktivieren");
      nummer.setAttribute("aria-pressed",String(aktiv));
      nummer.onclick=()=>{
        const vorherAktiv=new Set([aktivId]);
        if(paar && [paar.haupt.id,paar.zweit.id].includes(aktivId)){
          vorherAktiv.add(paar.haupt.id);vorherAktiv.add(paar.zweit.id);
        }
        const offene=angriffe.filter(a=>vorherAktiv.has(a.id) && a.detailsOffen);
        for(const a of offene)a.detailsOffen=false;
        charakter.kampfwerte.aktiverAngriffId=aktiv?"":hauptId;
        if(!speichereCharaktere()){
          charakter.kampfwerte.aktiverAngriffId=aktivId;
          for(const a of offene)a.detailsOffen=true;
        }
        aktualisiereAlleAnsichten();
      };
      const titel=document.createElement("div");
      titel.className="angriff-titel";
      titel.append(name);
      if(hand){
        const handInfo=document.createElement("small");
        handInfo.className="angriff-hand";
        handInfo.textContent=endName ? hand+" · "+endName : hand;
        titel.append(handInfo);
      }
      const waffenUmgang=waffenEintrag&&window.PF_UMGANG?.status(charakter,waffenEintrag);
      if(waffenUmgang){
        const info=document.createElement("small");
        info.className="umgang-status";
        info.dataset.status=waffenUmgang.text;
        info.textContent=waffenUmgang.text;
        info.title=waffenUmgang.quelle;
        titel.append(info);
      }
      kopf.append(nummer,titel,umschalten);

      const ergebnis = document.createElement("div");
      ergebnis.className = "angriff-ergebnis";
      const gab = charakterGAB(charakter);
      const gesamtAngriff = gab + angriff.grundAngriff + angriffsBonus(angriff, boni);
      const folge=angriffsfolge(angriff,charakter,gesamtAngriff);
      const angriffsText=formatiereAngriffsfolge(folge);
      const waffenschadenAktuell=waffenschaden(zugewieseneWaffe,charakter,angriff,ende);
      const normalSchadenText=formatiereSchaden(angriff, boni, waffenschadenAktuell);
      const kritAktiv=[2,3,4].includes(kritOverride);
      const grundSchaden=kritischerSchadenText51({...angriff,kritMultiplikator:kritOverride}, normalSchadenText);
      // Elementare Zusatzwürfel werden NICHT multipliziert.
      // Explosions-Eigenschaften erhalten bei einem Krit. eigene W10.
      const extras=window.PF_MUNITION?.schadenHinweise(zugewieseneWaffe,aktiveMunition)||[];
      if([zugewieseneWaffe,aktiveMunition].some(x=>x?.verderbenZiel && x.verderbenZiel===angriff.kreaturenziel)) {
        extras.push("+2W6 Verderben");
      }
      if(energie)extras.push(`+1W6 ${energie}`);
      const kritExtras=kritAktiv && window.PF_MUNITION?.kritZusatz
        ? window.PF_MUNITION.kritZusatz(zugewieseneWaffe,aktiveMunition,kritOverride):[];
      const schadenText=grundSchaden + (extras.length?' '+extras.join(' '):'')+
        (kritExtras.length?' '+kritExtras.join(' '):'');
      ergebnis.innerHTML = `
        <div class="angriff-ergebnis-haupt-48"><span>Angriff</span><strong>${angriffsText}</strong></div>
        <div class="${kritAktiv ? "angriff-schaden-krit-51" : ""}">
          <span>Schaden${kritAktiv ? ' <span class="krit-totenkopf-51" aria-hidden="true">☠</span>' : ""}</span>
          <strong>${schadenText}</strong>
        </div>
      `;

      const kampfSchnell51=document.createElement("div");
      kampfSchnell51.className="angriff-schnellzeile-51";
      const einstellungen=document.createElement("div");
      einstellungen.className="angriff-einstellungen";
      if(sonderziele.length){
        const label=document.createElement("label");
        const select=document.createElement("select");
        select.append(new Option("Kein passendes Ziel",""),...[...new Set(sonderziele)].map(z=>new Option(z,z)));
        select.value=sonderziele.includes(angriff.kreaturenziel)?angriff.kreaturenziel:"";
        select.onchange=()=>{
          const vorher=angriff.kreaturenziel;
          angriff.kreaturenziel=select.value;
          if(!speichereCharaktere())angriff.kreaturenziel=vorher;
          aktualisiereAngriffeAnsicht();
        };
        label.append("Kreaturenziel ",select);
        kampfSchnell51.append(label);
        const pfeil=aktiveMunition?.todespfeil;
        if(pfeil?.kreatur===angriff.kreaturenziel){
          const hinweis=document.createElement("small");
          hinweis.textContent=`Todespfeil: Zähigkeit SG ${pfeil.sg} · ${pfeil.schaden} Schaden bei Fehlschlag.`;
          kampfSchnell51.append(hinweis);
        }
      }
      if(schildMoeglich(angriff,zugewieseneWaffe,paar)){
        const schild=document.createElement("button");
        schild.type="button";
        schild.setAttribute("aria-label","Mit Schild");
        schild.title="Mit Schild";
        const rune=document.createElement("img");
        rune.src="assets/runes/Schild.png";rune.alt="";
        schild.append("+",rune);
        schild.className="angriff-mit-schild";
        schild.setAttribute("aria-pressed",String(angriff.mitSchild));
        schild.onclick=()=>{
          const vorher=angriff.mitSchild;
          angriff.mitSchild=!vorher;
          if(!speichereCharaktere())angriff.mitSchild=vorher;
          aktualisiereAlleAnsichten();
        };
        kampfSchnell51.append(schild);
      }
      if (istHaupthand(angriff)) {
        const optionen = zweiwaffenOptionen(charakter,angriff);
        if (optionen) einstellungen.append(optionen);
      }

      const reichGrid=angriff.art==="Fern"?document.createElement("div"):null;
      if(reichGrid){
        reichGrid.className="angriff-reichweite-grid-511";

        const grundWrap=document.createElement("label");
        grundWrap.className="angriff-reichweite-feld-511";
        grundWrap.innerHTML="<span>Grundreichw.</span>";
        const grundZeile=document.createElement("div");
        grundZeile.className="angriff-reichweite-inputeinheit-511";
        const grundInput=document.createElement("input");
        grundInput.type="number"; grundInput.min="0"; grundInput.step="0.1"; grundInput.inputMode="decimal";
        grundInput.value=grundreichweiteFuerAngriff638(angriff)||""; grundInput.placeholder="–";
        grundInput.setAttribute("aria-label","Grundreichweite");
        if(window.PF_MUNITION?.reichweiteMeter(zugewieseneWaffe)!=null){
          grundInput.readOnly=true;
          grundInput.title='Aus der zugeordneten Waffe übernommen (inkl. Distanz).';
        }
        const einheitSelect=document.createElement("select");
        Object.entries(REICHWEITEN_EINHEITEN_511).forEach(([wert,daten])=>{
          const option=document.createElement("option"); option.value=wert; option.textContent=daten.kurz; einheitSelect.appendChild(option);
        });
        einheitSelect.value=angriff.reichweitenEinheit||"m";
        einheitSelect.setAttribute("aria-label","Reichweiteneinheit");
        grundZeile.append(grundInput,einheitSelect); grundWrap.appendChild(grundZeile);

        const zielWrap=document.createElement("label");
        zielWrap.className="angriff-reichweite-feld-511"; zielWrap.innerHTML="<span>Zielentf.</span>";
        const zielInput=document.createElement("input");
        zielInput.type="number"; zielInput.min="0"; zielInput.step="0.1"; zielInput.inputMode="decimal";
        zielInput.value=angriff.zielentfernung||""; zielInput.placeholder="–";
        zielInput.setAttribute("aria-label","Zielentfernung");
        zielWrap.appendChild(zielInput);

        const reichLabel=document.createElement("label");
        reichLabel.className="angriff-reichweite-feld-511";
        const reichText=document.createElement("span"); reichText.textContent="Abzug";
        const reichSelect=document.createElement("select");
        reichSelect.setAttribute("aria-label","Reichweitenabzug");
        for(let faktor=1;faktor<=10;faktor++){
          const option=document.createElement("option"); option.value=String(faktor);
          option.textContent=`x${faktor} (${faktor===1 ? "0" : vorzeichen(-2*(faktor-1))})`;
          reichSelect.appendChild(option);
        }
        reichSelect.value=String(Math.max(1,Math.min(10,Number(angriff.reichweitenMultiplikator)||1)));
        reichLabel.append(reichText,reichSelect);

        const amplitude=document.createElement("div"); amplitude.className="angriff-reichweite-amplitude-511";
        const ampTitel=document.createElement("span"); ampTitel.textContent="Bereich";
        ampTitel.title="Reichweitenamplitude";
        const ampWert=document.createElement("strong");
        const setzeAmplitude=()=>{
          const faktor=reichweitenFaktorFuerZiel511(angriff);
          amplitude.classList.toggle("ausserhalb",faktor>10);
          ampWert.textContent=faktor>10 ? "Außerhalb max. Reichweite" : reichweitenAmplitude511(angriff);
        };
        amplitude.append(ampTitel,ampWert);

        grundInput.addEventListener("change",()=>{
          angriff.grundreichweite=Math.max(0,Number(grundInput.value)||0);
          const faktor=reichweitenFaktorFuerZiel511(angriff);
          if(angriff.zielentfernung>0 && faktor<=10) angriff.reichweitenMultiplikator=Math.max(1,faktor);
          speichereCharaktere(); aktualisiereAngriffeAnsicht();
        });
        zielInput.addEventListener("change",()=>{
          angriff.zielentfernung=Math.max(0,Number(zielInput.value)||0);
          const faktor=reichweitenFaktorFuerZiel511(angriff);
          if(angriff.zielentfernung>0 && faktor<=10) angriff.reichweitenMultiplikator=Math.max(1,faktor);
          speichereCharaktere(); aktualisiereAngriffeAnsicht();
        });
        einheitSelect.addEventListener("change",()=>{
          const alt=angriff.reichweitenEinheit||"m", neu=einheitSelect.value;
          if(alt!==neu){
            angriff.grundreichweite=Math.round(reichweiteAusMeter511(reichweiteInMeter511(angriff.grundreichweite,alt),neu)*100)/100;
            angriff.zielentfernung=Math.round(reichweiteAusMeter511(reichweiteInMeter511(angriff.zielentfernung,alt),neu)*100)/100;
            angriff.reichweitenEinheit=neu;
          }
          speichereCharaktere(); aktualisiereAngriffeAnsicht();
        });
        reichSelect.addEventListener("change",()=>{
          angriff.reichweitenMultiplikator=Number(reichSelect.value)||1;
          speichereCharaktere(); aktualisiereAngriffeAnsicht();
        });
        setzeAmplitude();
        reichGrid.append(grundWrap,zielWrap,reichLabel,amplitude);

      }

      if(window.PF_MUNITION?.istWurfpfeil(zugewieseneWaffe)){
        const gruppe=document.createElement("div");
        gruppe.className="angriff-munition-gruppe-638";
        const zeile=document.createElement("div");
        zeile.className="angriff-wurfpfeil-bestand-6203";
        const bestand=Math.max(0,Number(waffenEintrag.anzahl)||0);
        const label=document.createElement("strong");
        label.textContent=`Wurfpfeile · ${bestand} St.`;
        zeile.append(label);
        for(const delta of [-1,1]){
          const button=document.createElement("button");
          button.type="button";
          button.textContent=delta<0?"−":"+";
          button.disabled=delta<0?bestand<=0:bestand>=999999;
          button.setAttribute("aria-label",delta<0?"Einen Wurfpfeil abziehen":"Einen Wurfpfeil hinzufügen");
          button.addEventListener("click",()=>wurfpfeileRegulieren(charakter,index,waffenEintrag.id,delta));
          zeile.append(button);
        }
        gruppe.append(zeile);
        kampfSchnell51.append(gruppe);
      }

      if(angriff.art==='Fern' && window.PF_MUNITION?.typWaffe(zugewieseneWaffe)){
        const api=window.PF_MUNITION;
        const gruppe=document.createElement('div');gruppe.className='angriff-munition-gruppe-638';
        gruppe.append(Object.assign(document.createElement('strong'),{textContent:'Munition'}));
        const passend=(charakter.ausruestung||[]).filter(e=>e?.gegenstand &&
          api.kompatibel(zugewieseneWaffe,e.gegenstand));
        if(!passend.length)gruppe.append(Object.assign(document.createElement('small'),
          {textContent:'Keine passende Munition im Inventar.'}));
        for(const m of passend){
          const zeile=document.createElement('div');zeile.className='angriff-munition-zeile-638';
          const auswahl=document.createElement('button');auswahl.type='button';
          auswahl.className='angriff-munition-wahl-638';
          const bestand=Math.max(0,Number(m.anzahl)||0);
          const aktiv=!!munitionsEintrag&&munitionsEintrag.id===m.id;
          auswahl.textContent=m.gegenstand.name+' · '+bestand+' St.';
          auswahl.disabled=!bestand;
          auswahl.classList.toggle('aktiv',aktiv);
          auswahl.setAttribute('aria-pressed',String(aktiv));
          auswahl.addEventListener('click',()=>{
            const old=angriff.munitionId;
            angriff.munitionId=aktiv?null:m.id;
            if(!speichereCharaktere()){
              angriff.munitionId=old;alert('Munitionsauswahl konnte nicht gespeichert werden.');return;
            }
            aktualisiereAngriffeAnsicht();
          });
          zeile.append(auswahl);
          if(aktiv){
            const verbrauch=document.createElement('button');verbrauch.type='button';
            verbrauch.className='angriff-munition-verbrauch-638';
            verbrauch.title='Ein Geschoss verbrauchen';
            verbrauch.setAttribute('aria-label','Ein '+m.gegenstand.name+' verbrauchen');
            const rune=document.createElement('img');rune.src='assets/runes/Bogen.png?v=06127';
            rune.alt='';rune.setAttribute('aria-hidden','true');verbrauch.append(rune);
            verbrauch.addEventListener('click',()=>munitionVerbrauchen638(charakter,angriff,m));
            zeile.append(verbrauch);
          }
          if(aktiv){
            const bestandLabel=document.createElement("strong");
            bestandLabel.textContent=auswahl.textContent;
            const verbrauch=zeile.lastElementChild;
            zeile.replaceChildren(bestandLabel,verbrauch);
            kampfSchnell51.append(zeile);
            // The assignment remains editable in the details.
            gruppe.append(auswahl);
          }else{
            gruppe.append(zeile);
          }
        }
        einstellungen.append(gruppe);
      }

      const kritGruppe=document.createElement("div");
      kritGruppe.className="angriff-krit-gruppe-51";
      const kritText=document.createElement("span");
      kritText.textContent="Krit.:";
      kritGruppe.appendChild(kritText);
      const multiplikatoren=waffenKrit?[waffenKrit.mult]:[2,3,4];
      multiplikatoren.forEach(mult=>{
        const button=document.createElement("button");
        button.type="button";
        button.className="angriff-krit-button-51";
        button.classList.toggle("aktiv",kritOverride===mult);
        button.setAttribute("aria-pressed",String(kritOverride===mult));
        button.textContent=`x${mult}`;
        button.setAttribute(
          "aria-label",
          kritOverride===mult
            ?`Kritischen Schaden x${mult} ausschalten`
            :`Kritischen Schaden x${mult} anzeigen`
        );
        button.addEventListener("click",()=>{
          const vorher={kritWaffenId:angriff.kritWaffenId,kritMultiplikator:angriff.kritMultiplikator};
          if(waffenKrit && mult!==waffenKrit.mult)return;
          if(waffenEintrag){
            angriff.kritWaffenId=kritOverride===mult?null:waffenEintrag.id;
            if(!waffenKrit && kritOverride!==mult)angriff.kritMultiplikator=mult;
          }else{
            angriff.kritMultiplikator=kritOverride===mult?1:mult;
          }
          if(!speichereCharaktere())Object.assign(angriff,vorher);
          aktualisiereAngriffeAnsicht();
        });
        kritGruppe.appendChild(button);
      });
      if(waffenKrit){
        const bereich=document.createElement('span');bereich.className='angriff-krit-bereich-634';
        bereich.textContent=waffenKrit.bereich;bereich.title='Kritischer Bedrohungsbereich';kritGruppe.append(bereich);
      }
      ergebnis.append(kritGruppe);

      const notiz = document.createElement("textarea");
      notiz.className = "angriff-notiz";
      notiz.value = angriff.notiz;
      notiz.rows = 2;
      notiz.placeholder = "Notiz zum Angriff";
      notiz.setAttribute("aria-label", `Notiz zu ${angriff.name}`);
      const notizvorschau=document.createElement("p");
      notizvorschau.className="angriff-notizvorschau";
      function aktualisiereNotizvorschau(){
        notizvorschau.textContent=notiz.value.trim();
        notizvorschau.hidden=angriff.detailsOffen || !notizvorschau.textContent;
      }
      aktualisiereNotizvorschau();
      notiz.addEventListener("input", () => {
        angriff.notiz = notiz.value;
        aktualisiereNotizvorschau();
        speichereCharaktere();
      });

      const details = document.createElement("div");
      details.className = "angriff-details";
      details.hidden = !angriff.detailsOffen;
      umschalten.textContent = angriff.detailsOffen ? "▴" : "▾";
      umschalten.setAttribute("aria-expanded", String(angriff.detailsOffen));

      const felder = document.createElement("div");
      felder.className = "angriff-felder";

      const modusLabel=document.createElement("label");
      modusLabel.innerHTML="<span>Angriffsmodus</span>";
      const modus=document.createElement("select");
      [
        ["haupthand","Haupthand"],
        ["haupthand_zusatz","Haupth. + Zusatzangriffe"],
        ["zweithand","Zweithand"],
        ["primaer","Primärangriff"],
        ["sekundaer","Sekundärangriff"]
      ].forEach(([wert,text])=>{
        const option=document.createElement("option");
        option.value=wert;
        option.textContent=text;
        option.selected=angriff.modus===wert;
        modus.appendChild(option);
      });
      modus.addEventListener("change",()=>{
        angriff.modus=modus.value;
        speichereCharaktere();
        aktualisiereAlleAnsichten();
      });
      modusLabel.appendChild(modus);

      const artLabel = document.createElement("label");
      artLabel.innerHTML = "<span>Art</span>";
      const art = document.createElement("select");
      ["Nah", "Fern"].forEach(optionWert => {
        const option = document.createElement("option");
        option.value = optionWert;
        option.textContent = optionWert;
        option.selected = angriff.art === optionWert;
        art.appendChild(option);
      });
      art.addEventListener("change", () => {
        angriff.art = art.value === "Fern" ? "Fern" : "Nah";
        speichereCharaktere();
        aktualisiereAlleAnsichten();
      });
      artLabel.appendChild(art);

      const grundLabel = document.createElement("label");
      grundLabel.innerHTML = "<span>Manuelle Modi. für Angriff</span>";
      const grund = erstelleZahlenfeld(angriff.grundAngriff, "Manuelle Modi. Angriff", -999, 999);
      grund.addEventListener("change", () => speichereAngriffsfeld(angriff, grund, "grundAngriff", -999, 999));
      grundLabel.appendChild(grund);

      const wuerfelLabel = document.createElement("label");
      wuerfelLabel.innerHTML = "<span>Schadenswürfel</span>";
      const wuerfelZeile = document.createElement("div");
      wuerfelZeile.className = "wuerfel-zeile";
      const anzahl = erstelleZahlenfeld(waffenschadenAktuell?.anzahl ?? angriff.wuerfelAnzahl, "Anzahl Schadenswürfel", 0, 20);
      const seiten = document.createElement("select");
      const aktuelleSeiten = waffenschadenAktuell?.seiten ?? angriff.wuerfelSeiten;
      const seitenAuswahl = [...new Set([...WUERFELSEITEN, aktuelleSeiten])].sort((a,b)=>a-b);
      if (waffenschadenAktuell) {
        anzahl.readOnly = true;
        seiten.disabled = true;
        wuerfelLabel.title = "Grundschaden aus der zugeordneten Waffe und der Charaktergröße";
      }
      seitenAuswahl.forEach(wert => {
        const option = document.createElement("option");
        option.value = String(wert);
        option.textContent = wert === 0 ? "–" : `W${wert}`;
        option.selected = aktuelleSeiten === wert;
        seiten.appendChild(option);
      });
      anzahl.addEventListener("change", () => speichereAngriffsfeld(angriff, anzahl, "wuerfelAnzahl", 0, 20));
      seiten.addEventListener("change", () => {
        angriff.wuerfelSeiten = Number(seiten.value);
        speichereCharaktere();
        aktualisiereAngriffeAnsicht();
      });
      if (waffenschadenAktuell?.fest && !waffenschadenAktuell.anzahl) {
        const fest = document.createElement("output");
        fest.textContent = String(waffenschadenAktuell.fest);
        wuerfelLabel.firstElementChild.textContent = "Grundschaden (Waffe)";
        wuerfelZeile.append(fest);
      } else {
        wuerfelZeile.append(anzahl, seiten);
      }
      wuerfelLabel.appendChild(wuerfelZeile);

      const schadenLabel = document.createElement("label");
      schadenLabel.innerHTML = "<span>Manuelle Modi. für Schaden</span>";
      const schaden = erstelleZahlenfeld(
        angriff.schadenModifikator === null ? "" : angriff.schadenModifikator,
        "Manuelle Modi. Schaden",
        -999,
        999
      );
      schaden.placeholder = "";
      schaden.addEventListener("change", () => {
        angriff.schadenModifikator = optionaleGanzeZahl(schaden.value, -999, 999);
        schaden.value = angriff.schadenModifikator === null ? "" : angriff.schadenModifikator;
        speichereCharaktere();
        aktualisiereAngriffeAnsicht();
      });
      schadenLabel.appendChild(schaden);

      felder.append(modusLabel, artLabel, grundLabel, wuerfelLabel, schadenLabel);

      const optionen46=document.createElement("div");
      optionen46.className="angriff-optionen-46";

      function checkboxOption46(text,feld){
        const label=document.createElement("label");
        label.className="angriff-option-46";
        const input=document.createElement("input");
        input.type="checkbox";
        input.checked=!!angriff[feld];
        const span=document.createElement("span");
        span.textContent=text;
        label.append(input,span);
        input.addEventListener("change",()=>{
          angriff[feld]=input.checked;
          speichereCharaktere();
          aktualisiereAlleAnsichten();
        });
        return label;
      }

      if(angriff.art==="Fern"){
        function fernkampfTypOption49(text,wert){
          const label=document.createElement("label");
          label.className="angriff-option-46";
          const input=document.createElement("input");
          input.type="radio";
          input.name=`fernkampf-typ-${index}`;
          input.value=wert;
          input.checked=(angriff.fernkampfWaffentyp||"")===wert;
          const span=document.createElement("span");
          span.textContent=text;
          label.append(input,span);
          input.addEventListener("change",()=>{
            if(!input.checked) return;
            angriff.fernkampfWaffentyp=wert;
            speichereCharaktere();
            aktualisiereAngriffeAnsicht();
          });
          return label;
        }

        optionen46.appendChild(fernkampfTypOption49("Ohne Sonderregel",""));
        optionen46.appendChild(fernkampfTypOption49("Bogen","bogen"));
        optionen46.appendChild(fernkampfTypOption49("Kompositbogen","kompositbogen"));
        optionen46.appendChild(fernkampfTypOption49("Wurfwaffe","wurfwaffe"));
      }else{
        optionen46.appendChild(checkboxOption46("Waffenfinesse","waffenfinesse"));

        if(angriff.modus==="haupthand" || angriff.modus==="haupthand_zusatz"){
          optionen46.appendChild(checkboxOption46("Waffe zweihändig","waffeZweihand"));
        }
      }

      if(energieVerfuegbar){
        const label=document.createElement("label");
        label.className="angriff-eidolon-energie-6203";
        const select=document.createElement("select");
        select.append(new Option("Keine", ""));
        for(const [id,name] of Object.entries(PF_EIDOLON_ENERGIEARTEN)){
          select.append(new Option(name,id));
        }
        select.value=charakter.eidolonEnergieangriff;
        select.addEventListener("change",()=>{
          const vorher=charakter.eidolonEnergieangriff;
          charakter.eidolonEnergieangriff=select.value;
          if(!speichereCharaktere())charakter.eidolonEnergieangriff=vorher;
          aktualisiereAngriffeAnsicht();
        });
        label.append("Energieangriff · alle natürlichen Angriffe", select);
        optionen46.append(label);
      }

      if(angriff.modus==="primaer"){
        optionen46.appendChild(
          checkboxOption46("Einziger natürlicher Angriff","einzigerNatuerlicherAngriff")
        );
      }

      if(angriff.modus==="sekundaer"){
        optionen46.appendChild(checkboxOption46("Mehrfachangriff","mehrfachangriff"));
      }

      felder.appendChild(optionen46);

      if(angriff.art==="Fern" && angriff.fernkampfWaffentyp==="kompositbogen"){
        const auslegungZeile=document.createElement("label");
        auslegungZeile.className="komposit-auslegung-49";
        const auslegungText=document.createElement("span");
        auslegungText.textContent="Stärkeauslegung";
        const auslegungInput=document.createElement("input");
        auslegungInput.type="number";
        auslegungInput.min="0";
        auslegungInput.max="20";
        auslegungInput.step="1";
        auslegungInput.inputMode="numeric";
        auslegungInput.value=String(Math.max(0,Number(angriff.kompositStaerkeauslegung)||0));
        auslegungInput.setAttribute("aria-label","Stärkeauslegung des Kompositbogens");
        auslegungInput.addEventListener("change",()=>{
          angriff.kompositStaerkeauslegung=Math.max(
            0,
            Math.min(20,Math.trunc(Number(auslegungInput.value)||0))
          );
          auslegungInput.value=String(angriff.kompositStaerkeauslegung);
          speichereCharaktere();
          aktualisiereAngriffeAnsicht();
        });
        auslegungZeile.append(auslegungText,auslegungInput);
        felder.appendChild(auslegungZeile);

        const kompositInfo=document.createElement("div");
        kompositInfo.className="angriff-iterativ-info-41";
        const malus=kompositbogenAngriffsmalus49(angriff,charakter);
        const schadenSt=staerkeSchadenModifikator46(angriff,charakter);
        kompositInfo.textContent=
          `Kompositbogen: ST auf Schaden ${vorzeichen(schadenSt)} ` +
          `(max. +${angriff.kompositStaerkeauslegung})` +
          (malus ? " · Angriff −2 (ST unter Auslegung)" : "");
        felder.appendChild(kompositInfo);
      }

      if(angriff.modus==="haupthand_zusatz"){
        const folgeInfo=document.createElement("div");
        folgeInfo.className="angriff-iterativ-info-41";
        const gab=typeof charakterGAB==="function"?charakterGAB(charakter):Number(charakter.gab||0);
        const anzahlIter=anzahlIterativeAngriffe(charakter);
        folgeInfo.textContent=anzahlIter===1
          ?`GAB ${vorzeichen(gab)} → 1 Angriff`
          :`GAB ${vorzeichen(gab)} → ${anzahlIter} Angriffe mit −5-Schritten`;
        felder.appendChild(folgeInfo);
      }

      if(angriff.art==="Fern" && angriff.fernkampfWaffentyp==="bogen"){
        const info=document.createElement("div");
        info.className="angriff-iterativ-info-41";
        const st=nativerAttributModifikator("ST");
        info.textContent=st<0
          ?`Bogen: Stärke-Malus ${vorzeichen(st)} auf Schaden`
          :"Bogen: positiver Stärke-Modifikator wird nicht auf Schaden addiert";
        felder.appendChild(info);
      }

      if(angriff.art==="Fern" && angriff.fernkampfWaffentyp==="wurfwaffe"){
        const info=document.createElement("div");
        info.className="angriff-iterativ-info-41";
        const wurfStaerke = staerkeSchadenModifikator46(angriff,charakter);
        info.textContent=`Wurfwaffe: ST auf Schaden ${vorzeichen(wurfStaerke)}`;
        felder.appendChild(info);
      }

      if(angriff.modus==="zweithand"){
        const info=document.createElement("div");
        info.className="angriff-iterativ-info-41";
        const st=staerkeSchadenModifikator46(angriff,charakter);
        info.textContent = paar?.zweit === angriff
          ? `Zweithand: ST auf Schaden ${vorzeichen(st)} · ${folge.length} Angriff(e)`
          : `Zweithand: ST auf Schaden ${vorzeichen(st)}`;
        felder.appendChild(info);
      }

      if(angriff.modus==="sekundaer"){
        const info=document.createElement("div");
        info.className="angriff-iterativ-info-41";
        info.textContent=angriff.mehrfachangriff
          ?"Sekundärangriff: Angriff −2 · halber ST-Modifikator auf Schaden"
          :"Sekundärangriff: Angriff −5 · halber ST-Modifikator auf Schaden";
        felder.appendChild(info);
      }

      if(angriff.modus==="primaer" && angriff.einzigerNatuerlicherAngriff){
        const info=document.createElement("div");
        info.className="angriff-iterativ-info-41";
        info.textContent="Einziger natürlicher Angriff: 1,5 × ST-Modifikator auf Schaden";
        felder.appendChild(info);
      }

      const loeschen = document.createElement("button");
      loeschen.type = "button";
      loeschen.className = "angriff-loeschen";
      loeschen.textContent = "🗑 Löschen";
      loeschen.setAttribute("aria-label", `${angriff.name} löschen`);
      loeschen.addEventListener("click", () => {
        charakter.kampfwerte.angriffe.splice(index, 1);
        speichereCharaktere();
        zeigeAngriffeMeldung("Angriff gelöscht.");
        aktualisiereAlleAnsichten();
      });

      details.append(einstellungen, felder, notiz, loeschen);

      umschalten.addEventListener("click", () => {
        const oeffnen = details.hidden;
        angriff.detailsOffen = oeffnen;
        details.hidden = !oeffnen;
        karte.classList.toggle("angriff-manuell-offen",oeffnen);
        aktualisiereNotizvorschau();
        umschalten.textContent = oeffnen ? "▴" : "▾";
        umschalten.setAttribute("aria-expanded", String(oeffnen));
        speichereCharaktere();
      });

      karte.classList.toggle("angriff-manuell-offen",!!angriff.detailsOffen);
      karte.append(kopf,ergebnis);
      if(kampfSchnell51.childElementCount)karte.append(kampfSchnell51);
      if(reichGrid)karte.append(reichGrid);
      karte.append(notizvorschau,details);
      angriffeListe.appendChild(karte);
    });
  }

  window.erstelleStandardAngriff = index => normalisiereAngriff({}, index);

  function fuegeAngriffHinzu() {
    const charakter = aktiverCharakter();
    if (!charakter) return;

    if (charakter.kampfwerte.angriffe.length >= ANGRIFF_MAX) {
      zeigeAngriffeMeldung(`Es können höchstens ${ANGRIFF_MAX} Angriffe angelegt werden.`, true);
      return;
    }

    charakter.kampfwerte.angriffe.push(window.erstelleStandardAngriff(charakter.kampfwerte.angriffe.length));
    speichereCharaktere();
    zeigeAngriffeMeldung();
    aktualisiereAngriffeAnsicht();
  }

  btnSeite.addEventListener("click", () => {
    zeigeSeite("charakterwerte");
    aktualisiereTrefferpunkteAnsicht();
    aktualisiereAngriffeAnsicht();
  });

  for(const [feld,key,lesen] of [
    [tpAutomatik,"tpAutomatisch",()=>tpAutomatik.checked],
    [tpAbhaertung,"tpAbhaertung",()=>tpAbhaertung.checked],
    [tpZusatz,"tpZusatz",()=>optionaleGanzeZahl(tpZusatz.value,-TP_MAX,TP_MAX) ?? 0]
  ])feld.addEventListener("change",()=>{
    const c=aktiverCharakter();
    if(!c)return;
    const vorher=c[key], alteTp=c.aktuelleTp, alterBezug=c.tpBezugsmaximum;
    const alteWerte=effektiveTp617(c);
    c[key]=lesen();
    if(key==="tpAutomatisch" && c.tpAutomatisch!==vorher){
      const neueBasis=effektiveTp617(c).basis;
      c.aktuelleTp+=alteWerte.offset+neueBasis-alteWerte.basis;
      c.tpBezugsmaximum=c.tpAutomatisch?neueBasis:null;
    }
    if(!speichereCharaktere()){c[key]=vorher;c.aktuelleTp=alteTp;c.tpBezugsmaximum=alterBezug;}
    aktualisiereTrefferpunkteAnsicht();
  });

  maxTpFeld.addEventListener("change", () => {
    if(maxTpFeld.readOnly)return;
    const charakter = aktiverCharakter();
    if (!charakter) return;

    const bisherigesMaximum = charakter.maxTp;
    const neuesMaximum = ganzeZahl(maxTpFeld.value);
    charakter.maxTp = neuesMaximum;

    charakter.aktuelleTp += neuesMaximum - bisherigesMaximum;
    if(charakter.tpAutomatisch)charakter.tpBezugsmaximum=neuesMaximum;

    maxTpFeld.value = neuesMaximum;
    zeigeMeldung();
    speichereTpAenderung();
  });

  temporaereTpFeld.addEventListener("change", () => {
    const charakter = aktiverCharakter();
    if (!charakter) return;
    charakter.temporaereTp = ganzeZahl(temporaereTpFeld.value);
    temporaereTpFeld.value = charakter.temporaereTp;
    zeigeMeldung();
    speichereTpAenderung();
  });

  document.getElementById("btnSchadenAnwenden").addEventListener("click", anwendenSchaden);
  document.getElementById("btnHeilungAnwenden").addEventListener("click", anwendenHeilung);
  btnAngriffHinzufuegen?.addEventListener("click", fuegeAngriffHinzu);

  schadenFeld.addEventListener("keydown", event => {
    if (event.key === "Enter") anwendenSchaden();
  });
  heilungFeld.addEventListener("keydown", event => {
    if (event.key === "Enter") anwendenHeilung();
  });

  const bisherigeCharakterwahl = waehleCharakter;
  waehleCharakter = function (id) {
    const ergebnis = bisherigeCharakterwahl(id);
    if (ergebnis) {
      zeigeMeldung();
      zeigeAngriffeMeldung();
      aktualisiereTrefferpunkteAnsicht();
      aktualisiereAngriffeAnsicht();
    }
    return ergebnis;
  };

  const bisherigesLoeschen = loescheCharakter;
  loescheCharakter = function (id) {
    const ergebnis = bisherigesLoeschen(id);
    if (ergebnis) {
      aktualisiereTrefferpunkteAnsicht();
      aktualisiereAngriffeAnsicht();
    }
    return ergebnis;
  };

  if (typeof berechneWerte === "function") {
    const bisherigeBerechnung = berechneWerte;
    berechneWerte = function (...argumente) {
      const ergebnis = bisherigeBerechnung(...argumente);
      aktualisiereAngriffeAnsicht();
      aktualisiereTrefferpunkteAnsicht();
      return ergebnis;
    };
    window.berechneWerte = berechneWerte;
  }

  window.angriffsAttributKey46 = angriffsAttributKey46;
  window.staerkeSchadenModifikator46 = staerkeSchadenModifikator46;
  window.pfVerderbenBoni = (charakter,index)=>{
    const angriff=charakter?.kampfwerte?.angriffe?.[index];
    if(!angriff?.kreaturenziel)return [];
    const waffe=ausruestungsWaffeFuerAngriff(charakter,index);
    const munition=munitionFuerAngriff638(charakter,angriff,waffe)?.gegenstand;
    const werte=[waffe,munition].filter(x=>x?.verderbenZiel===angriff.kreaturenziel)
      .map(x=>2+(Number(x.verbesserungsbonus ?? x.munitionsKonfiguration?.bonus ?? x.waffenwerte?.Schadensbonus)||0));
    if(!werte.length)return [];
    const art=angriff.art==="Fern"?"Fern":"Nah";
    return ["Angriff ","Schaden "].map(z=>({ziel:z+art,bonusart:"Verbesserung",wert:Math.max(...werte),effektName:"Verderben"}));
  };
  window.angriffsGrundMalus46 = angriffsGrundMalus46;
  window.zweiwaffenMalus = zweiwaffenMalus;
  window.doppelwaffeZweihaendig = doppelwaffeZweihaendig;
  window.zweiwaffenDoppelschnitt = (angriff,charakter) =>
    zweiwaffenPaar(charakter)?.zweit === angriff && zweiwaffenDoppelschnitt(charakter);
  window.reichweitenAbzug51 = reichweitenAbzug51;
  window.kompositbogenAngriffsmalus49 = kompositbogenAngriffsmalus49;
  window.aktualisiereAngriffeAnsicht = aktualisiereAngriffeAnsicht;
  window.aktualisiereTrefferpunkteAnsicht = aktualisiereTrefferpunkteAnsicht;
  aktualisiereTrefferpunkteAnsicht();
  aktualisiereAngriffeAnsicht();
})();
