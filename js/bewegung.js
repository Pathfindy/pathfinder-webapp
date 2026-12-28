(() => {
  "use strict";

  const panel = document.getElementById("kampfBewegung");
  if (!panel) return;

  const ausgabe = panel.querySelector("output");
  const tabelle = panel.querySelector(".kampf-bewegung-land tbody");
  const herkunft = panel.querySelector(".kampf-bewegung-herkunft");
  const gelaende = panel.querySelector("[data-gelaende]");
  const bewegungsarten = [...panel.querySelectorAll("[data-bewegungsart]")];
  const schwierigesGelaende = new Map();
  const format = new Intl.NumberFormat("de-DE", {maximumFractionDigits: 2});
  let aktuell = null;

  function entfernung(felder) {
    return `${format.format(felder * 1.5)} m / ${format.format(felder)} ${felder === 1 ? "Feld" : "Felder"} / ${format.format(felder * 5)} ft`;
  }

  function ruestungsstufe(eintrag) {
    const art = eintrag.gegenstand?.ruestungswerte?.Art || "";
    const stufe = /^schwer/i.test(art) && !/schild/i.test(art) ? 2 : /^mittelschwer/i.test(art) ? 1 : 0;
    return /mithral/i.test(eintrag.material || eintrag.gegenstand?.name || "") ? Math.max(0, stufe - 1) : stufe;
  }

  function zeile(name, aktion, wert) {
    const tr = tabelle.insertRow();
    const titel = document.createElement("th");
    titel.scope = "row";
    const handlung=document.createElement("small");
    handlung.textContent=aktion;
    titel.append(name,handlung);
    tr.append(titel);
    tr.insertCell().textContent = wert;
  }

  function tempoMitZauber(felder,hast,langsam){
    if(hast) return felder + Math.min(6,felder);
    return langsam ? Math.floor(felder / 2) : felder;
  }

  function zeigeBewegungsarten(charakter,hast,langsam) {
    const daten=charakter.bewegungsarten;
    for(const zeile of bewegungsarten){
      const meter=daten[zeile.dataset.bewegungsart];
      const eingabe=zeile.querySelector("[data-grundrate]");
      if(document.activeElement!==eingabe)eingabe.value=meter??"";
      const klasse=zeile.querySelector("[data-manoevrier]");
      if(klasse)klasse.value=daten.manoevrierfaehigkeit;
      zeile.querySelector("output").textContent=meter ? entfernung(tempoMitZauber(meter/1.5,hast,langsam)) : "–";
    }
  }

  function aktualisieren(charakter) {
    aktuell = charakter;
    panel.hidden = !charakter;
    if (!charakter) return;

    const schwierig = schwierigesGelaende.get(charakter.id) === true;
    gelaende.checked = schwierig;

    const grund = Math.round((volksprofil(charakter)?.tempo ?? 9) / 1.5);
    const ruestung = (charakter.ausruestung || []).filter(e => e?.angelegt).map(ruestungsstufe);
    const ruestungsklasse = Math.max(0, ...ruestung);
    const last = window.pfTraglast?.(charakter);
    const belastung = last?.stufe ?? 0;
    const zwerg = charakter.volk === "Zwerg";
    const training = ruestungstraining(charakter);
    const ruestungBremst = ruestungsklasse > Math.min(2,training);
    const reduziert = (ruestungBremst || belastung > 0) && !zwerg;
    const tempo = reduziert ? {4: 3, 6: 4}[grund] ?? grund : grund;
    const status=ladeStatus();
    const aktiveZauber=window.pfAktiveTempozauber?.(status);
    const hastAktiv=aktiveZauber?.hast || !!status.Hast;
    const langsamAktiv=aktiveZauber?.langsam || !!status.Verlangsamen;
    const hast=hastAktiv && !langsamAktiv;
    const langsam=langsamAktiv && !hastAktiv;
    const tempoBoni=sammleAktiveBoni(effekte).filter(b=>b.ziel==="Landbewegung (m)");
    const bewertet=bewerteBonusStapelung(tempoBoni);
    const landBonus=bewertet.filter(b=>b.beruecksichtigt).reduce((sum,b)=>sum+b.wert,0)/1.5;
    const verbesserterGrund=grund+landBonus;
    const ausgestattet=reduziert?Math.ceil(verbesserterGrund*2/3):verbesserterGrund;
    const felder=hast?Math.max(ausgestattet,tempoMitZauber(tempo,true,false)):tempoMitZauber(ausgestattet,false,langsam);
    zeigeBewegungsarten(charakter,hast,langsam);
    const rennen = Math.max(ruestungsklasse, belastung) >= 2 ? 3 : 4;
    const lastText = ["Leichte Last", "Mittlere Last", "Schwere Last", "Überlast"][belastung];
    const zeilen = ["Grundtempo"+(charakter.volk?" ("+charakter.volk+")":"")+": "+entfernung(grund)];
    const meterMitVorzeichen = n => (n>=0?"+":"−")+format.format(Math.abs(n*1.5))+" m";
    const hastBestimmtTempo=hast && felder>ausgestattet;
    for(const bonus of bewertet){
      const status=!bonus.beruecksichtigt?" · durch Stapelregel verdrängt":hastBestimmtTempo?" · durch Hast übertroffen":"";
      zeilen.push((bonus.effektName || "Effekt")+": "+meterMitVorzeichen(bonus.wert/1.5)+" ("+bonus.bonusart+")"+status);
    }
    if(reduziert){
      const grundDerReduktion=[ruestungBremst?(ruestungsklasse===2?"Schwere Rüstung":"Mittlere Rüstung"):"",belastung?lastText:""].filter(Boolean).join(" und ");
      const basis=hastBestimmtTempo?grund:verbesserterGrund;
      const reduziertAuf=hastBestimmtTempo?tempo:ausgestattet;
      zeilen.push(grundDerReduktion+": "+meterMitVorzeichen(reduziertAuf-basis)+" → "+entfernung(reduziertAuf));
    }
    if(ruestungsklasse && !ruestungBremst)zeilen.push("Rüstungstraining "+training+": keine Temporeduktion durch Rüstung");
    if(zwerg && (ruestungBremst || belastung>0) && belastung<3)zeilen.push("Zwergisches Grundtempo bleibt erhalten");
    if(hast)zeilen.push("Hast: "+meterMitVorzeichen(hastBestimmtTempo?felder-tempo:0));
    if(langsam)zeilen.push("Verlangsamen: halbiertes Tempo, auf ganze Felder abgerundet ("+meterMitVorzeichen(felder-ausgestattet)+")");
    if(hastAktiv && langsamAktiv)zeilen.push("Hast und Verlangsamen gleichzeitig aktiv. Bitte Zaubereffekte prüfen.");
    if(schwierig)zeilen.push("Schwieriges Gelände: je Schritt 2 Bewegungspunkte gerade oder 3 diagonal.");
    if(last?.unbekannt)zeilen.push("Traglast vorläufig, da Gewichte fehlen.");
    if(!last)zeilen.push("Traglast noch nicht verfügbar.");
    zeilen.push(belastung===3?"Ergebnis: Überlast":"Aktuelles Bewegungstempo: "+entfernung(felder));
    herkunft.replaceChildren(...zeilen.map(text=>{
      const punkt=document.createElement("li");
      punkt.textContent=text;
      return punkt;
    }));

    tabelle.replaceChildren();
    if (belastung === 3) {
      ausgabe.textContent = "Überlast";
      if (!langsam && !schwierig && last.gewicht <= 2 * last.grenzen[2]) {
        zeile("Unter Überlast bewegen", "Volle Aktion", entfernung(1));
      } else {
        zeile("Bewegung", "–", "Unter diesen Bedingungen keine reguläre Bewegung");
      }
      return;
    }

    const reichweite = budget => schwierig
      ? `${entfernung(Math.floor(budget / 2))} gerade · ${Math.floor(budget / 3)} diagonal`
      : entfernung(budget);

    ausgabe.textContent = reichweite(felder);
    zeile("Grundbewegung ×1", "Bewegungsaktion", reichweite(felder));
    zeile("Doppelte Bewegung ×2", "2 Bewegungsaktionen (ganze Runde)", langsam ? "Gesperrt durch Verlangsamen" : reichweite(2 * felder));
    const rennHindernis = langsam ? "Gesperrt durch Verlangsamen" : schwierig ? "Gesperrt im schwierigen Gelände" : "";
    zeile(`Rennen ×${rennen}`, "Volle Aktion", rennHindernis || entfernung(rennen * felder));
    const sturmHindernis = schwierig ? "Gesperrt im schwierigen Gelände" : felder < (langsam ? 2 : 1) ? "Zu wenig Bewegung" : "";
    zeile(langsam ? "Sturmangriff ×1" : "Sturmangriff ×2",
      langsam ? "Standardaktion bei eingeschränkten Aktionen" : "Volle Aktion",
      sturmHindernis || entfernung((langsam ? 1 : 2) * felder));
  }

  gelaende.addEventListener("change",()=>{
    if(!aktuell)return;
    schwierigesGelaende.set(aktuell.id,gelaende.checked);
    aktualisieren(aktuell);
  });

  for(const zeile of bewegungsarten){
    zeile.addEventListener("change",event=>{
      if(!aktuell)return;
      const feld=event.target;
      const vorher=aktuell.bewegungsarten;
      const schluessel=feld.matches("[data-manoevrier]")?"manoevrierfaehigkeit":zeile.dataset.bewegungsart;
      aktuell.bewegungsarten=normalisiereBewegungsarten({...vorher,[schluessel]:feld.value});
      if(!speichereCharaktere())aktuell.bewegungsarten=vorher;
      feld.value=aktuell.bewegungsarten[schluessel]??"";
      aktualisieren(aktuell);
    });
  }
  window.aktualisiereKampfbewegung = aktualisieren;
})();
