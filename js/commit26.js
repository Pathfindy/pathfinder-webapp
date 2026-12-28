// Commit 36.1: Spezial-Rettungswürfe mit gemeinsamer Stapelregel auf der Werte-Seite
(() => {
  "use strict";

  const WERTE = [
    {
      key: "rk",
      ziel: "Rüstungsklasse",
      label: "Rüstungsklasse (GE)",
      gruppe: "Rüstungsklasse",
      eingabe: true,
      festerGrundwert: 10,
      notizKey: "notizen.rk"
    },
    {
      key: "rw.reflex",
      ziel: "RW-Reflex",
      label: "Reflex (GE)",
      gruppe: "Rettungswürfe",
      eingabe: true
    },
    {
      key: "rw.wille",
      ziel: "RW-Wille",
      label: "Wille (WE)",
      gruppe: "Rettungswürfe",
      eingabe: true
    },
    {
      ziel: "RW-Furcht",
      label: "RW-Furcht",
      gruppe: "Rettungswürfe",
      eingabe: false,
      basisKey: "rw.wille",
      basisZiel: "RW-Wille"
    },
    {
      ziel: "RW-Bezauberung",
      label: "RW-Bezauberung",
      gruppe: "Rettungswürfe",
      eingabe: false,
      basisKey: "rw.wille",
      basisZiel: "RW-Wille"
    },
    {
      ziel: "RW-Verzauberung",
      label: "RW-Verzauberung",
      gruppe: "Rettungswürfe",
      eingabe: false,
      basisKey: "rw.wille",
      basisZiel: "RW-Wille"
    },
    {
      key: "rw.zaehigkeit",
      ziel: "RW-Zähigkeit",
      label: "Zähigkeit (KO)",
      gruppe: "Rettungswürfe",
      eingabe: true
    },
    {
      ziel: "RW-Gift",
      label: "RW-Gift",
      gruppe: "Rettungswürfe",
      eingabe: false,
      basisKey: "rw.zaehigkeit",
      basisZiel: "RW-Zähigkeit"
    },
    {
      key: "kmb",
      ziel: "KMB",
      label: "KMB (ST)",
      gruppe: "Kampfmanöver",
      eingabe: true,
      notizKey: "notizen.kmb"
    },
    {
      key: "kmv",
      ziel: "KMV",
      label: "KMV (ST + GE)",
      gruppe: "Kampfmanöver",
      eingabe: true,
      festerGrundwert: 10,
      notizKey: "notizen.kmv"
    }
  ];

  const spezialfelder = WERTE.filter(e=>e.eingabe && e.key.startsWith("rw."));
  for(const basis of spezialfelder){
    const index=WERTE.lastIndexOf(WERTE.findLast(e=>e===basis || e.basisZiel===basis.ziel));
    WERTE.splice(index+1,0,{
      ziel:basis.ziel+"-Illusionen",label:"RW-Illusion",gruppe:basis.gruppe,
      eingabe:false,basisKey:basis.key,basisZiel:basis.ziel
    });
  }

  const RK_VARIANTEN_47=[
    {id:"rk-normal",label:"Rüstungsklasse",modus:"normal"},
    {id:"rk-falscher-fuss",label:"Auf dem falschen Fuß",modus:"falscherFuss"},
    {id:"rk-beruehrung",label:"Berührung",modus:"beruehrung"},
    {id:"rk-koerperlos",label:"Berührung gegen Körperlose",modus:"koerperlos"}
  ];

  function geGrenzeDerRuestung(charakter){
    const werte=(Array.isArray(charakter?.ausruestung)?charakter.ausruestung:[])
      .filter(e=>e?.angelegt===true&&e?.gegenstand&&
        (e.belegtePlaetze||[]).includes('Rüstung')&&
        /^(Gewöhnliche|Magische) Rüstung$/.test(e.gegenstand.kategorie||''))
      .map(e=>String(e.gegenstand.ruestungswerte?.['Max. GE-Bonus']??'').trim())
      .filter(s=>/^[+]?\d+$/.test(s)).map(Number);
    return werte.length?Math.min(...werte):null;
  }
  function maxGeAusRuestung52(charakter){
    const grenze=geGrenzeDerRuestung(charakter);
    return grenze===null?null:grenze+ruestungstraining(charakter);
  }
  function maxGeRk47(charakter){
    if(!charakter)return null;
    const automatisch=maxGeAusRuestung52(charakter);
    const wert=charakter?.kampfwerte?.maxGeRk;
    const manuell=wert==null || wert==="" ? null : Math.max(0,ganzeZahl(wert));
    const last=window.pfTraglast?.(charakter)?.maxGe ?? null;
    const grenzen=[automatisch ?? manuell,last].filter(v=>v!==null);
    return grenzen.length?Math.min(...grenzen):null;
  }

  function begrenzterGeMod47(charakter,aufFalschemFuss=false){
    const ge=attributMod26(charakter,"GE");
    // Negative GE-Modifikatoren bleiben immer bestehen.
    if(ge<=0) return ge;
    if(aufFalschemFuss) return 0;
    const maximum=maxGeRk47(charakter);
    return maximum===null?ge:Math.min(ge,maximum);
  }

  // Natürliche Rüstung wird gelegentlich als Verbesserungsbonus auf die RK
  // modelliert (z. B. Amulett der natürlichen Rüstung). Bei Berührung zählt
  // die Art der Rüstung, nicht allein der Name der Bonusart.
  function istNatuerlicheRuestung47(bonus){
    const name=String(bonus?.effektName||"")
      .normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase();
    return bonus?.bonusart==="Natürliche Rüstung" ||
      /naturlichen?\s+rustung/.test(name) ||
      /\brindenhaut\b/.test(name);
  }

  function rkBonusIgnoriert47(bonus,modus){
    const art=bonus.bonusart;
    if(modus==="falscherFuss" && art==="Ausweichen") return "entfällt auf dem falschen Fuß";
    if(modus==="beruehrung" || modus==="koerperlos"){
      if(istNatuerlicheRuestung47(bonus)) return "natürliche Rüstung – bei Berührung ignoriert";
      if(["Rüstung","Schild"].includes(art)){
        if(modus==="beruehrung") return "bei Berührung ignoriert";
        if(!bonus.wirktGegenKoerperloseBeruehrung) return "nicht gegen körperlose Berührung wirksam";
      }
    }
    return "";
  }

  function rkBoniBewertet47(modus="normal"){
    const alle=aktiveBoniFuerZiel("Rüstungsklasse");
    return bewerteBonusListe47(alle.filter(bonus=>!rkBonusIgnoriert47(bonus,modus)));
  }

  function bewerteBonusListe47(boni=[]){
    return bewerteBonusStapelung(boni);
  }

  function summeBewerteteBoni47(boni=[]){
    return boni.filter(b=>b.beruecksichtigt).reduce((sum,b)=>sum+ganzeZahl(b.wert),0);
  }

  function rkWert47(charakter,modus="normal"){
    if(!charakter) return 0;
    const grund=10;
    const ge=begrenzterGeMod47(charakter,modus==="falscherFuss");
    const groesse=typeof groessenModifikatorAngriffRk==="function"
      ?ganzeZahl(groessenModifikatorAngriffRk(charakter)):0;
    const boni=rkBoniBewertet47(modus);
    return grund+ge+groesse+summeBewerteteBoni47(boni);
  }

  function ganzeZahl(wert) {
    if (wert === "" || wert === null || typeof wert === "undefined") return 0;
    const zahl = Number(wert);
    return Number.isFinite(zahl) ? Math.trunc(zahl) : 0;
  }

  function lesePfad(objekt, pfad) {
    return pfad.split(".").reduce((wert, teil) => wert?.[teil], objekt);
  }

  function schreibePfad(objekt, pfad, wert) {
    const teile = pfad.split(".");
    let ziel = objekt;

    teile.slice(0, -1).forEach(teil => {
      if (!ziel[teil] || typeof ziel[teil] !== "object") ziel[teil] = {};
      ziel = ziel[teil];
    });

    ziel[teile.at(-1)] = wert;
  }

  function formatiereBonus(wert) {
    const zahl = ganzeZahl(wert);
    return zahl > 0 ? `+${zahl}` : String(zahl);
  }

  function formatiereGesamt(wert) {
    return String(ganzeZahl(wert));
  }

  const bisherigeNormalisierung = normalisiereCharakter;
  normalisiereCharakter = function (charakter = {}) {
    const basis = bisherigeNormalisierung(charakter);
    const kampfwerteQuelle =
      charakter.kampfwerte && typeof charakter.kampfwerte === "object"
        ? charakter.kampfwerte
        : {};
    const rwQuelle =
      kampfwerteQuelle.rw && typeof kampfwerteQuelle.rw === "object"
        ? kampfwerteQuelle.rw
        : {};

    return {
      ...basis,
      kampfwerte: {
        ...basis.kampfwerte,
        rk: ganzeZahl(kampfwerteQuelle.rk ?? basis.kampfwerte?.rk),
        maxGeRk: (kampfwerteQuelle.maxGeRk === "" ||
                  kampfwerteQuelle.maxGeRk === null ||
                  typeof kampfwerteQuelle.maxGeRk === "undefined")
          ? null
          : Math.max(0, ganzeZahl(kampfwerteQuelle.maxGeRk)),
        kmb: ganzeZahl(kampfwerteQuelle.kmb ?? basis.kampfwerte?.kmb),
        flinkeManoever: !!(kampfwerteQuelle.flinkeManoever ?? basis.kampfwerte?.flinkeManoever),
        kmv: ganzeZahl(kampfwerteQuelle.kmv ?? basis.kampfwerte?.kmv),
        notizen: {
          ...(basis.kampfwerte?.notizen || {}),
          rk:
            typeof kampfwerteQuelle.notizen?.rk === "string"
              ? kampfwerteQuelle.notizen.rk
              : "",
          kmb:
            typeof kampfwerteQuelle.notizen?.kmb === "string"
              ? kampfwerteQuelle.notizen.kmb
              : "",
          kmv:
            typeof kampfwerteQuelle.notizen?.kmv === "string"
              ? kampfwerteQuelle.notizen.kmv
              : ""
        },
        rw: {
          ...(basis.kampfwerte?.rw || {}),
          reflex: ganzeZahl(rwQuelle.reflex ?? basis.kampfwerte?.rw?.reflex),
          wille: ganzeZahl(rwQuelle.wille ?? basis.kampfwerte?.rw?.wille),
          zaehigkeit: ganzeZahl(
            rwQuelle.zaehigkeit ?? basis.kampfwerte?.rw?.zaehigkeit
          )
        }
      }
    };
  };

  function bonusErgebnis() {
    if (typeof berechneBonusErgebnis !== "function") return {};

    const effektListe = typeof effekte !== "undefined" ? effekte : [];
    const ergebnis = berechneBonusErgebnis(effektListe);

    // Dieselbe Spezial-RW-Berechnung wie im Dashboard verwenden:
    // Haupt-RW-Boni + Spezial-RW-Boni werden VOR der Stapelprüfung kombiniert.
    if (typeof berechneSpezialRettungswurfBoni === "function") {
      Object.assign(
        ergebnis,
        berechneSpezialRettungswurfBoni(effektListe)
      );
    }

    return ergebnis;
  }

  function bonusFuerZiel(ziel, ergebnis = bonusErgebnis()) {
    return ganzeZahl(ergebnis[ziel] || 0);
  }

  function attributMod26(charakter,key) {
    return charakter && typeof attributModifikator==="function"
      ? ganzeZahl(attributModifikator(charakter,key))
      : 0;
  }

  function attributModFuerWert26(eintrag,charakter) {
    switch(eintrag.ziel) {
      case "Rüstungsklasse": return begrenzterGeMod47(charakter,false);
      case "RW-Reflex": return attributMod26(charakter,"GE");
      case "RW-Zähigkeit": return attributMod26(charakter,"KO");
      case "RW-Wille": return attributMod26(charakter,"WE");
      case "KMB":
        return (charakter?.kampfwerte?.flinkeManoever ||
                (typeof kmbVerwendetGeschickWegenGroesse==="function" &&
                 kmbVerwendetGeschickWegenGroesse(charakter)))
          ? attributMod26(charakter,"GE")
          : attributMod26(charakter,"ST");
      case "KMV":
        return attributMod26(charakter,"ST") + attributMod26(charakter,"GE");
      default: return 0;
    }
  }

  function groessenModFuerWert45(eintrag,charakter){
    if(eintrag.ziel==="Rüstungsklasse"){
      return typeof groessenModifikatorAngriffRk==="function"
        ?ganzeZahl(groessenModifikatorAngriffRk(charakter))
        :0;
    }
    if(eintrag.ziel==="KMB" || eintrag.ziel==="KMV"){
      return typeof groessenModifikatorKmbKmv==="function"
        ?ganzeZahl(groessenModifikatorKmbKmv(charakter))
        :0;
    }
    return 0;
  }


  let spiegelbilderIds;
  let spiegelbilderLadevorgang;

  function istSpiegelbilder(name) {
    return /^(spiegelbilder|mirror image)$/i.test(String(name ?? "").trim());
  }

  function spiegelbilderSchriftrolle(charakter) {
    return (charakter.ausruestung || []).some(({gegenstand:g,anzahl}) => {
      if (!g || !(Number(anzahl) > 0)) return false;
      if (g.dynamischeSchriftrolle46) return istSpiegelbilder(g.dynamischeSchriftrolle46.zauberName);
      if (!/^schriftrolle(n)?$/i.test(g.kategorie || "")) return false;
      return /^(?:schriftrolle\s*[:–-]?\s*(?:des zaubers\s+)?|scroll of\s+)?(?:spiegelbilder|mirror image)(?:\s*\([^)]*\))?$/i.test(String(g.name ?? "").trim());
    });
  }

  function gelernteZauberIds(charakter) {
    return (charakter.klassen || []).flatMap(({name,stufe}) => {
      const cfg = stufe > 0 ? charakter.zauberklassen?.[name] : null;
      if (!cfg) return [];
      return [
        ...Object.values(cfg.gelernt || {}).filter(Array.isArray).flat(),
        ...(Array.isArray(cfg.vorbereitungen) ? cfg.vorbereitungen.map(v=>v?.zid) : []),
        ...Object.values(cfg.vorbereitungenMigriert5510 ? {} : cfg.vorbereitet || {}).flatMap(grad =>
          Object.entries(grad || {}).filter(([,anzahl])=>Number(anzahl)>0).map(([id])=>id))
      ].filter(id=>id!=null).map(String);
    });
  }

  function rendereSpiegelbilder(charakter) {
    const banner = document.getElementById("spiegelbilder6204");
    if (!banner) return;
    const anzahl = charakter?.spiegelbilder || 0;
    const ids = charakter ? gelernteZauberIds(charakter) : [];
    const verfuegbar = !!charakter && (spiegelbilderSchriftrolle(charakter) ||
      ids.some(id => spiegelbilderIds?.has(id)));
    const laden = window.PF_ZG45?.load;
    if (ids.length && !verfuegbar && !spiegelbilderIds && !spiegelbilderLadevorgang && laden) {
      spiegelbilderLadevorgang = laden().then(zauber => {
        spiegelbilderIds = new Set(zauber.filter(z=>istSpiegelbilder(z.name) || istSpiegelbilder(z.name_en)).map(z=>String(z.id)));
        rendereSpiegelbilder(aktiverCharakter());
      }).catch(() => { spiegelbilderLadevorgang = null; });
    }

    banner.hidden = !verfuegbar && !anzahl;
    if (banner.hidden) return;
    const rk = rkWert47(charakter);
    banner.querySelector("[data-spiegelbereich]").textContent = `Knapper Fehlschlag: ${rk-5}–${rk-1} bei RK ${rk}`;
    banner.querySelector("input").value = String(anzahl);
    banner.querySelector("[data-spiegeldelta='-1']").disabled = anzahl <= 0;
    banner.querySelector("[data-spiegeldelta='1']").disabled = anzahl >= 8;
  }

  function zauberHinweisBanner(typ) {
    const banner = document.createElement("section");
    banner.className = "spiegelbilder-6204";
    banner.dataset.zauberHinweis = typ;
    banner.hidden = true;
    return banner;
  }
  function rendereZauberHinweise() {
    const bannerListe = document.querySelectorAll("[data-zauber-hinweis]");
    if (!bannerListe.length) return;
    let aktiv;
    const differenz = (ziel,boni) => {
      aktiv ??= sammleAktiveBoni(effekte);
      const vorhanden = aktiv.filter(b => b.ziel === ziel);
      const summe = liste => summeBewerteteBoni47(bewerteBonusStapelung(liste));
      return summe([...vorhanden,...boni]) - summe(vorhanden);
    };
    bannerListe.forEach(banner => {
      const rk = banner.dataset.zauberHinweis === "rk";
      const hinweise = window.pfSituationsZauberHinweise?.(effekte,rk) || [];
      banner.replaceChildren(...hinweise.map(({name,bedingung,boni}) => {
        const ziele = [...new Set(boni.map(b => b.ziel))];
        const werte = ziele.map(ziel => differenz(ziel,boni.filter(b => b.ziel === ziel)));
        const mitVorzeichen = n => (n >= 0 ? "+" : "") + n;
        const ergebnis = rk || (ziele.length === 3 && werte.every(w => w === werte[0]))
          ? mitVorzeichen(werte[0]) + (rk ? " RK" : " auf alle RW")
          : ziele.map((ziel,i) => ziel.replace(/^RW-/,"") + " " + mitVorzeichen(werte[i])).join(", ");
        const zeile = document.createElement("div");
        const titel = document.createElement("strong");
        titel.textContent = name;
        zeile.append(titel, " · Gegen " + bedingung + ": zusätzlich " + ergebnis);
        return zeile;
      }));
      if (rk && hinweise.length > 1) {
        const regel = document.createElement("small");
        regel.textContent = "Wenn mehrere dieser Hinweise zutreffen, gilt der höchste Zusatzbonus.";
        banner.append(regel);
      }
      banner.hidden = !hinweise.length;
    });
  }

  function erstelleSpiegelbilderBanner() {
    const banner = document.createElement("section");
    banner.id = "spiegelbilder6204";
    banner.className = "spiegelbilder-6204";
    banner.hidden = true;
    banner.innerHTML = `
      <strong>Spiegelbilder</strong>
      <span data-spiegelbereich></span>
      <div class="spiegelbilder-anzahl-6204">
        <button type="button" data-spiegeldelta="-1" aria-label="Ein Spiegelbild abziehen">−</button>
        <label>Anzahl <input type="number" min="0" max="8" step="1" inputmode="numeric"></label>
        <button type="button" data-spiegeldelta="1" aria-label="Ein Spiegelbild hinzufügen">+</button>
      </div>`;
    function setzeAnzahl(ermittleAnzahl) {
      const charakter = aktiverCharakter();
      if (!charakter || banner.hidden) return;
      const vorher = charakter.spiegelbilder;
      charakter.spiegelbilder = Math.max(0, Math.min(8, ganzeZahl(ermittleAnzahl(vorher || 0))));
      if (!speichereCharaktere()) charakter.spiegelbilder = vorher;
      rendereSpiegelbilder(charakter);
    }
    const input = banner.querySelector("input");
    input.addEventListener("change", () => setzeAnzahl(() => input.value));
    banner.querySelectorAll("[data-spiegeldelta]").forEach(button => {
      button.addEventListener("click", () => setzeAnzahl(alt => alt + Number(button.dataset.spiegeldelta)));
    });
    return banner;
  }

  function grundwertFuer(eintrag, charakter) {
    if (eintrag.ziel === "KMB" || eintrag.ziel === "KMV") {
      return charakterGAB(charakter) + (eintrag.festerGrundwert ?? 0);
    }
    if (Number.isFinite(Number(eintrag.festerGrundwert))) {
      return ganzeZahl(eintrag.festerGrundwert);
    }
    const pfad = eintrag.eingabe ? eintrag.key : eintrag.basisKey;
    if (pfad.startsWith("rw.")) {
      const automatisch = automatischeKlassenkampfwerte(charakter)?.[pfad.slice(3)];
      if (automatisch != null) return automatisch;
    }
    return ganzeZahl(lesePfad(charakter?.kampfwerte, pfad));
  }

  function manuelleManoeverModi(eintrag, charakter) {
    return eintrag.ziel === "KMB" ? ganzeZahl(charakter?.kampfwerte?.kmb) : 0;
  }

  function gesamtwertFuer(eintrag, charakter, ergebnis) {
    const grundwert = grundwertFuer(eintrag, charakter);

    if (eintrag.eingabe) {
      return grundwert + manuelleManoeverModi(eintrag,charakter) +
        attributModFuerWert26(eintrag,charakter) +
        groessenModFuerWert45(eintrag,charakter) +
        bonusFuerZiel(eintrag.ziel, ergebnis);
    }

    // Spezial-RW erben den Attributsmodifikator ihres Haupt-RW genau einmal.
    const basisEintrag=WERTE.find(wert=>wert.ziel===eintrag.basisZiel);
    const attribut=basisEintrag ? attributModFuerWert26(basisEintrag,charakter) : 0;
    return grundwert + attribut + bonusFuerZiel(eintrag.ziel, ergebnis);
  }

  function aktiveBoniFuerZiel(ziel) {
    if (typeof sammleAktiveBoni !== "function") return [];

    return sammleAktiveBoni(
      typeof effekte !== "undefined" ? effekte : []
    ).filter(bonus => bonus.ziel === ziel);
  }

  function bewerteteBoni(ziel) {
    return bewerteBonusStapelung(aktiveBoniFuerZiel(ziel));
  }

  function bewerteteBoniFuerSpezial(eintrag) {
    if (!eintrag || eintrag.eingabe || typeof sammleAktiveBoni !== "function") {
      return [];
    }

    const boni = sammleAktiveBoni(
      typeof effekte !== "undefined" ? effekte : []
    )
      .filter(bonus =>
        bonus.ziel === eintrag.basisZiel ||
        bonus.ziel === eintrag.ziel
      )
      .map(bonus => ({
        ...bonus,
        ursprungsZiel: bonus.ziel,
        ziel: eintrag.ziel
      }));

    return bewerteBonusStapelung(boni);
  }

  function erstelleBereich() {
    document.getElementById("grundwerte26")?.remove();

    const angriffe = document.querySelector(
      "#charakterwerte .angriffe-bereich"
    );
    if (!angriffe) return;

    const bereich = document.createElement("div");
    bereich.id = "grundwerte26";
    bereich.className = "grundwerte-26";

    ["Rüstungsklasse", "Rettungswürfe", "Kampfmanöver"].forEach(
      gruppenname => {
        const gruppe = document.createElement("section");
        gruppe.className = "grundwerte-gruppe-26";
        gruppe.innerHTML = `<h3>${gruppenname}</h3>`;

        if(gruppenname==="Rüstungsklasse"){
          const maxGeZeile=document.createElement("label");
          maxGeZeile.className="rk-max-ge-47";
          const maxGeText=document.createElement("span");
          maxGeText.textContent="Max. GE-Bonus durch Rüstung";
          const maxGeInput=document.createElement("input");
          maxGeInput.type="number";
          maxGeInput.min="0";
          maxGeInput.max="99";
          maxGeInput.step="1";
          maxGeInput.inputMode="numeric";
          maxGeInput.placeholder="–";
          maxGeInput.title="Leer = keine Begrenzung. Negative GE-Modifikatoren werden nie begrenzt.";
          maxGeInput.dataset.maxGeRk47="1";
          maxGeInput.addEventListener("change",()=>{
            const charakter=aktiverCharakter();
            if(!charakter) return;
            if(maxGeAusRuestung52(charakter)!==null){aktualisiereAnsicht();return;}
            const roh=maxGeInput.value.trim();
            charakter.kampfwerte.maxGeRk=roh===""?null:Math.max(0,ganzeZahl(roh));
            maxGeInput.value=charakter.kampfwerte.maxGeRk===null
              ?""
              :String(charakter.kampfwerte.maxGeRk);
            speichereCharaktere();
            aktualisiereAnsicht();
          });
          maxGeZeile.append(maxGeText,maxGeInput);

          const rkRaster=document.createElement("div");
          rkRaster.className="rk-varianten-47";
          RK_VARIANTEN_47.forEach(variante=>{
            const karte=document.createElement("button");
            karte.type="button";
            karte.className="rk-variante-47";
            if(variante.modus==="normal") karte.classList.add("rk-variante-haupt-472");
            karte.dataset.rkModus47=variante.modus;
            karte.innerHTML=`<span>${variante.label}</span><strong>10</strong>`;
            karte.addEventListener("click",()=>zeigeRkDetails47(variante.modus,variante.label));
            rkRaster.appendChild(karte);
          });
          gruppe.appendChild(rkRaster);
          gruppe.appendChild(erstelleSpiegelbilderBanner());
          gruppe.appendChild(zauberHinweisBanner("rk"));
          gruppe.appendChild(maxGeZeile);
          bereich.appendChild(gruppe);
          return;
        }

        const kopf = document.createElement("div");
        kopf.className = "grundwerte-kopf-26";
        const mittelTitel=gruppenname==="Kampfmanöver" ? "Manuelle Modi." : "Grundwert";
        kopf.innerHTML =
          `<span>Wert</span><span>${mittelTitel}</span><span>Gesamt</span>`;
        if (gruppenname === "Rettungswürfe") gruppe.appendChild(zauberHinweisBanner("rw"));
        gruppe.appendChild(kopf);

        WERTE.filter(eintrag => eintrag.gruppe === gruppenname)
          .forEach(eintrag => {
            const zeile = document.createElement("div");
            zeile.className = "grundwert-zeile-26";
            zeile.dataset.bonusZiel = eintrag.ziel;

            if (!eintrag.eingabe) {
              zeile.classList.add("spezial-rw-27");
            }

            const label = document.createElement("label");
            const labelTreffer=String(eintrag.label).match(/^(.*?)\s*(\([^)]*\))$/);
            if(labelTreffer){
              const haupt=document.createElement("span");
              haupt.className="grundwert-label-haupt-48";
              haupt.textContent=labelTreffer[1].trim();
              const attribut=document.createElement("span");
              attribut.className="grundwert-label-attribut-48";
              attribut.textContent=labelTreffer[2];
              label.append(haupt,attribut);
            }else{
              label.textContent=eintrag.label;
            }

            let mitte;

            if (eintrag.eingabe && Number.isFinite(Number(eintrag.festerGrundwert))) {
              const basis=document.createElement("span");
              basis.className="fester-grundwert-442";
              basis.textContent=String(eintrag.festerGrundwert);
              basis.title=eintrag.ziel==="KMV"?"Grundwert der KMV (10 + GAB)":"Fester Pathfinder-Grundwert";
              mitte=basis;
            } else if (eintrag.eingabe) {
              const input = document.createElement("input");
              input.id =
                `grundwert26-${eintrag.key.replace(".", "-")}`;
              input.type = "number";
              input.step = "1";
              input.min = "-999";
              input.max = "999";
              input.inputMode = "numeric";
              input.setAttribute(
                "aria-label",
                `${eintrag.label} ${eintrag.ziel==="KMB" ? "Manuelle Modi." : "Grundwert"}`
              );
              label.htmlFor = input.id;

              input.addEventListener("change", () => {
                const charakter = aktiverCharakter();
                if (!charakter || input.readOnly) return;

                const wert = ganzeZahl(input.value);
                input.value = String(wert);
                schreibePfad(charakter.kampfwerte, eintrag.key, wert);
                speichereCharaktere();
                aktualisiereAnsicht();
              });

              mitte = input;
            } else {
              const basis = document.createElement("span");
              basis.className = "spezial-rw-basis-27";
              basis.textContent = `aus ${eintrag.basisZiel}`;
              mitte = basis;
            }

            const gesamt = document.createElement("button");
            gesamt.type = "button";
            gesamt.className = "grundwert-gesamt-26";
            if(["RW-Reflex","RW-Wille","RW-Zähigkeit","KMB","KMV"].includes(eintrag.ziel)){
              gesamt.classList.add("grundwert-gesamt-haupt-48");
            }
            gesamt.setAttribute(
              "aria-label",
              `${eintrag.label} Bonusdetails anzeigen`
            );
            gesamt.addEventListener("click", () =>
              zeigeDetails(eintrag)
            );

            zeile.append(label, mitte, gesamt);
            gruppe.appendChild(zeile);

            if (eintrag.ziel === "KMB") {
              const flinkLabel=document.createElement("label");
              flinkLabel.className="flinke-manoever-431";
              const flink=document.createElement("input");
              flink.type="checkbox";
              flink.dataset.flinkeManoever="1";
              const flinkText=document.createElement("span");
              flinkText.textContent="Flinke Manöver – GE statt ST für KMB";
              flinkLabel.append(flink,flinkText);
              flink.addEventListener("change",()=>{
                const charakter=aktiverCharakter();
                if(!charakter) return;
                charakter.kampfwerte.flinkeManoever=flink.checked;
                speichereCharaktere();
                aktualisiereAnsicht();
              });
              gruppe.appendChild(flinkLabel);
            }

            if (eintrag.notizKey) {
              const notizFeld = document.createElement("textarea");
              notizFeld.className = "grundwert-notiz-28";
              notizFeld.rows = 3;
              notizFeld.placeholder = "Freitext …";
              notizFeld.dataset.notizKey = eintrag.notizKey;
              notizFeld.setAttribute(
                "aria-label",
                `Freitext zu ${eintrag.label}`
              );

              notizFeld.addEventListener("input", () => {
                const charakter = aktiverCharakter();
                if (!charakter) return;

                schreibePfad(
                  charakter.kampfwerte,
                  eintrag.notizKey,
                  notizFeld.value
                );
                speichereCharaktere();
              });

              gruppe.appendChild(notizFeld);
            }
          });

        bereich.appendChild(gruppe);
      }
    );

    angriffe.after(bereich);
  }

  function detailDialog() {
    let dialog = document.getElementById("bonusDetailDialog");
    if (dialog) return dialog;

    dialog = document.createElement("dialog");
    dialog.id = "bonusDetailDialog";
    dialog.className = "bonus-detail-dialog";
    dialog.innerHTML = `
      <div class="bonus-detail-kopf">
        <h3 id="bonusDetailTitel">Bonusdetails</h3>
        <button type="button" id="bonusDetailSchliessen" aria-label="Schließen">×</button>
      </div>
      <div id="bonusDetailInhalt"></div>
    `;

    document.body.appendChild(dialog);
    dialog.querySelector("#bonusDetailSchliessen")
      .addEventListener("click", () => dialog.close());

    return dialog;
  }

  function fuegeBonusListeHinzu(inhalt, titel, ziel) {
    const ueberschrift = document.createElement("h4");
    ueberschrift.className = "bonus-detail-untertitel-27";
    ueberschrift.textContent = titel;
    inhalt.appendChild(ueberschrift);

    const boni = bewerteteBoni(ziel);

    if (!boni.length) {
      const leer = document.createElement("p");
      leer.textContent = "Keine aktiven Boni.";
      inhalt.appendChild(leer);
      return;
    }

    const liste = document.createElement("div");
    liste.className = "bonus-detail-liste";

    boni.forEach(bonus => {
      const zeile = document.createElement("div");
      zeile.className = "bonus-detail-zeile";

      if (!bonus.beruecksichtigt) {
        zeile.classList.add("nicht-beruecksichtigt");
      }

      zeile.innerHTML = `
        <strong>${formatiereBonus(bonus.wert)}</strong>
        <span>${bonus.bonusart}</span>
        <span>${bonus.effektName || "Unbenannter Effekt"}</span>
        <small>${bonus.beruecksichtigt
          ? "berücksichtigt"
          : "nicht stapelbar – nicht berücksichtigt"}</small>
      `;

      liste.appendChild(zeile);
    });

    inhalt.appendChild(liste);
  }

  function zeigeRkDetails47(modus,label){
    const charakter=aktiverCharakter();
    if(!charakter) return;
    const grund=10;
    const ge=begrenzterGeMod47(charakter,modus==="falscherFuss");
    const groesse=typeof groessenModifikatorAngriffRk==="function"
      ?ganzeZahl(groessenModifikatorAngriffRk(charakter)):0;
    const alle=aktiveBoniFuerZiel("Rüstungsklasse");
    const bewertet=rkBoniBewertet47(modus);
    const bonusSumme=summeBewerteteBoni47(bewertet);
    const gesamt=grund+ge+groesse+bonusSumme;

    const dialog=detailDialog();
    dialog.querySelector("#bonusDetailTitel").textContent=label;
    const inhalt=dialog.querySelector("#bonusDetailInhalt");
    inhalt.innerHTML="";

    const summe=document.createElement("p");
    summe.className="bonus-detail-summe";
    summe.textContent=`Grundwert 10 + GE ${formatiereBonus(ge)} + Größe ${formatiereBonus(groesse)} + sonstige Boni ${formatiereBonus(bonusSumme)} = ${gesamt}`;
    inhalt.appendChild(summe);

    const max=maxGeRk47(charakter);
    const geInfo=document.createElement("p");
    geInfo.className="rk-detail-hinweis-47";
    geInfo.textContent=modus==="falscherFuss"
      ?"Auf dem falschen Fuß: positiver GE-Bonus und Ausweichen-Boni entfallen; ein GE-Malus bleibt bestehen."
      :`Max. GE-Bonus aus Rüstung, manueller Grenze und Belastung: ${max===null?"keine Begrenzung":`+${max}`}.`;
    inhalt.appendChild(geInfo);
    const ruestungsgrenze=geGrenzeDerRuestung(charakter);
    const training=ruestungstraining(charakter);
    if(ruestungsgrenze!==null && training){
      const bemerkung=document.createElement("p");
      bemerkung.className="rk-detail-hinweis-47";
      bemerkung.textContent="Rüstungsgrenze "+formatiereBonus(ruestungsgrenze)+" + Rüstungstraining "+formatiereBonus(training)+
        " = "+formatiereBonus(ruestungsgrenze+training)+". GE-Modifikator des Charakters: "+formatiereBonus(attributMod26(charakter,"GE"))+".";
      const last=window.pfTraglast?.(charakter)?.maxGe;
      if(last!=null && last<ruestungsgrenze+training)bemerkung.append(" Die Belastung begrenzt den GE-Bonus auf "+formatiereBonus(last)+".");
      inhalt.appendChild(bemerkung);
    }

    const liste=document.createElement("div");
    liste.className="bonus-detail-liste";

    // Separate Schleife ohne Identitätsannahmen: gleiche Stapellogik anhand Reihenfolge/Art/Wert.
    const bewertetKopie=[...bewertet];
    alle.forEach(bonus=>{
      let status=rkBonusIgnoriert47(bonus,modus);
      const ignoriert=!!status;

      let beruecksichtigt=false;
      if(!ignoriert){
        const idx=bewertetKopie.findIndex(x=>
          x.effektId===bonus.effektId &&
          x.bonusart===bonus.bonusart &&
          x.wert===bonus.wert
        );
        if(idx>=0){
          beruecksichtigt=!!bewertetKopie[idx].beruecksichtigt;
          bewertetKopie.splice(idx,1);
        }
        status=beruecksichtigt?"berücksichtigt":"nicht stapelbar – nicht berücksichtigt";
      }

      const zeile=document.createElement("div");
      zeile.className="bonus-detail-zeile";
      if(ignoriert || !beruecksichtigt) zeile.classList.add("nicht-beruecksichtigt");
      zeile.innerHTML=`<strong>${formatiereBonus(bonus.wert)}</strong><span>${bonus.bonusart}</span><span>${bonus.effektName||"Unbenannter Effekt"}</span><small>${status}</small>`;
      liste.appendChild(zeile);
    });
    if(!alle.length){
      const leer=document.createElement("p");
      leer.textContent="Keine aktiven RK-Boni.";
      inhalt.appendChild(leer);
    }else{
      inhalt.appendChild(liste);
    }
    dialog.showModal();
  }

  function zeigeDetails(eintrag) {
    const charakter = aktiverCharakter();
    if (!charakter) return;

    const ergebnis = bonusErgebnis();
    const grundwert = grundwertFuer(eintrag, charakter);
    const attributGesamt = eintrag.eingabe
      ? attributModFuerWert26(eintrag,charakter)
      : (() => {
          const basisEintrag=WERTE.find(wert=>wert.ziel===eintrag.basisZiel);
          return basisEintrag ? attributModFuerWert26(basisEintrag,charakter) : 0;
        })();
    const groesseGesamt = eintrag.eingabe
      ? groessenModFuerWert45(eintrag,charakter)
      : 0;
    const bonusGesamt = bonusFuerZiel(eintrag.ziel, ergebnis);
    const manuelleModi = manuelleManoeverModi(eintrag,charakter);
    const gesamt = grundwert + manuelleModi + attributGesamt + groesseGesamt + bonusGesamt;

    const dialog = detailDialog();
    dialog.querySelector("#bonusDetailTitel").textContent =
      eintrag.label;

    const inhalt = dialog.querySelector("#bonusDetailInhalt");
    inhalt.innerHTML = "";

    const summe = document.createElement("p");
    summe.className = "bonus-detail-summe";

    if (eintrag.eingabe) {
      const basisLabel = eintrag.ziel === "KMB" ? "Grundwert (GAB)"
        : eintrag.ziel === "KMV" ? "Grundwert (10 + GAB)" : "Grundwert";
      const modiText = eintrag.ziel === "KMB" ? `+ Manuelle Modi. ${formatiereBonus(manuelleModi)} ` : "";
      summe.textContent =
        `${basisLabel} ${formatiereGesamt(grundwert)} ` + modiText +
        `+ Attribut ${formatiereBonus(attributGesamt)} ` +
        `+ Größe ${formatiereBonus(groesseGesamt)} ` +
        `+ sonstige Boni ${formatiereBonus(bonusGesamt)} ` +
        `= ${formatiereGesamt(gesamt)}`;
    } else {
      summe.textContent =
        `Grundwert ${formatiereGesamt(grundwert)} ` +
        `+ Attribut ${formatiereBonus(attributGesamt)} ` +
        `+ gemeinsam gestapelte Boni aus ${eintrag.basisZiel} und ${eintrag.label} ` +
        `${formatiereBonus(bonusGesamt)} ` +
        `= ${formatiereGesamt(gesamt)}`;
    }

    inhalt.appendChild(summe);

    if (eintrag.eingabe) {
      fuegeBonusListeHinzu(
        inhalt,
        `Boni auf ${eintrag.label}`,
        eintrag.ziel
      );
    } else {
      const ueberschrift = document.createElement("h4");
      ueberschrift.className = "bonus-detail-untertitel-27";
      ueberschrift.textContent =
        `Gemeinsame Stapelprüfung: ${eintrag.basisZiel} + ${eintrag.label}`;
      inhalt.appendChild(ueberschrift);

      const boni = bewerteteBoniFuerSpezial(eintrag);
      if (!boni.length) {
        const leer = document.createElement("p");
        leer.textContent = "Keine aktiven Boni.";
        inhalt.appendChild(leer);
      } else {
        const liste = document.createElement("div");
        liste.className = "bonus-detail-liste";

        boni.forEach(bonus => {
          const zeile = document.createElement("div");
          zeile.className = "bonus-detail-zeile";
          if (!bonus.beruecksichtigt) {
            zeile.classList.add("nicht-beruecksichtigt");
          }

          zeile.innerHTML = `
            <strong>${formatiereBonus(bonus.wert)}</strong>
            <span>${bonus.bonusart}</span>
            <span>${bonus.effektName || "Unbenannter Effekt"}</span>
            <small>${bonus.ursprungsZiel}: ${
              bonus.beruecksichtigt
                ? "berücksichtigt"
                : "nicht stapelbar – nicht berücksichtigt"
            }</small>
          `;
          liste.appendChild(zeile);
        });

        inhalt.appendChild(liste);
      }
    }

    dialog.showModal();
  }

  function aktualisiereAnsicht() {
    if (!document.getElementById("grundwerte26")) {
      erstelleBereich();
    }

    const charakter = aktiverCharakter();
    const ergebnis = bonusErgebnis();

    const maxGeInput47=document.querySelector("[data-max-ge-rk47]");
    if(maxGeInput47){
      const vonRuestung=maxGeAusRuestung52(charakter);
      maxGeInput47.disabled=!charakter||vonRuestung!==null;
      maxGeInput47.title=vonRuestung!==null?'Automatisch aus der getragenen Rüstung (max. GE +'+vonRuestung+'). Nach Ablegen wieder manuell einstellbar.':'Leer = keine Begrenzung. Negative GE-Modifikatoren bleiben bestehen.';
      const eingabe=vonRuestung ?? charakter?.kampfwerte?.maxGeRk;
      maxGeInput47.value=eingabe==null ? "" : String(eingabe);
    }
    document.querySelectorAll(".rk-variante-47").forEach(karte=>{
      const stark=karte.querySelector("strong");
      if(!charakter){
        karte.disabled=true;
        if(stark) stark.textContent="0";
      }else{
        karte.disabled=false;
        if(stark) stark.textContent=String(rkWert47(charakter,karte.dataset.rkModus47||"normal"));
      }
    });

    rendereSpiegelbilder(charakter);
    rendereZauberHinweise();
    const automatischeWerte = automatischeKlassenkampfwerte(charakter);
    document.querySelectorAll(".grundwert-zeile-26")
      .forEach(zeile => {
        const eintrag = WERTE.find(
          wert => wert.ziel === zeile.dataset.bonusZiel
        );
        if (!eintrag) return;

        const input = zeile.querySelector("input");
        const gesamt = zeile.querySelector(
          ".grundwert-gesamt-26"
        );

        if (!charakter) {
          if (input) {
            input.disabled = true;
            input.value = "0";
          }
          gesamt.disabled = true;
          gesamt.textContent = "0";
          return;
        }

        if (input) {
          input.disabled = false;
          if (eintrag.key.startsWith("rw.")) {
            input.readOnly = automatischeWerte?.[eintrag.key.slice(3)] != null;
            input.title = input.readOnly
              ? "Automatischer Grundwert aus den Klassenstufen. Manuelle Eingabe auf der Charakterseite aktivieren."
              : "Manueller Grundwert des Rettungswurfs";
          }
          input.value = String(
            eintrag.ziel === "KMB" ? manuelleManoeverModi(eintrag,charakter) : grundwertFuer(eintrag, charakter)
          );
        }
        if (eintrag.ziel === "KMV") {
          zeile.querySelector(".fester-grundwert-442").textContent = String(grundwertFuer(eintrag,charakter));
        }

        gesamt.disabled = false;
        gesamt.textContent = formatiereGesamt(
          gesamtwertFuer(eintrag, charakter, ergebnis)
        );
      });

    const flink=document.querySelector('[data-flinke-manoever="1"]');
    if(flink){
      flink.disabled=!charakter;
      flink.checked=!!charakter?.kampfwerte?.flinkeManoever;
    }

    document.querySelectorAll(".grundwert-notiz-28").forEach(notizFeld => {
      if (!charakter) {
        notizFeld.disabled = true;
        notizFeld.value = "";
        return;
      }

      notizFeld.disabled = false;
      notizFeld.value = String(
        lesePfad(charakter.kampfwerte, notizFeld.dataset.notizKey) || ""
      );
    });

    const dashboardRk=document.getElementById("rk");
    if(dashboardRk && charakter){
      dashboardRk.textContent=String(rkWert47(charakter,"normal"));
    }
  }

  function initialisiereCommit27() {
    erstelleBereich();
    aktualisiereAnsicht();
    document.getElementById("btnCharakterwerte")?.addEventListener("click", aktualisiereAnsicht);

    const alteWahl =
      typeof waehleCharakter === "function"
        ? waehleCharakter
        : null;

    if (alteWahl) {
      waehleCharakter = function (id) {
        const ergebnis = alteWahl(id);
        if (ergebnis) aktualisiereAnsicht();
        return ergebnis;
      };
    }

    // Das ursprüngliche berechneWerte aktualisiert weiterhin ausschließlich
    // das Dashboard mit Effektboni. Danach aktualisieren wir separat die
    // Charakterwerte-Seite. Dashboard-Grundwerte werden niemals überschrieben.
    const alteBerechnung =
      typeof berechneWerte === "function"
        ? berechneWerte
        : null;

    if (alteBerechnung) {
      berechneWerte = function (...argumente) {
        const ergebnis = alteBerechnung(...argumente);
        aktualisiereAnsicht();
        return ergebnis;
      };
      window.berechneWerte = berechneWerte;
    }

    document.addEventListener(
      "pf-charakter-importiert",
      aktualisiereAnsicht
    );
  }

  if (document.readyState === "loading") {
    document.addEventListener(
      "DOMContentLoaded",
      initialisiereCommit27,
      { once: true }
    );
  } else {
    initialisiereCommit27();
  }
})();
