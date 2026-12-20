(() => {
  "use strict";

  const panel = document.getElementById("kampfBewegung");
  if (!panel) return;

  const ausgabe = panel.querySelector("output");
  const tabelle = panel.querySelector("tbody");
  const herkunft = panel.querySelector(".kampf-bewegung-herkunft");
  const gelaende = panel.querySelector("[data-gelaende]");
  const zauber = panel.querySelector("[data-tempozauber]");
  const situationen = new Map();
  const format = new Intl.NumberFormat("de-DE");
  let aktuell = null;

  function entfernung(felder) {
    return `${format.format(felder * 1.5)} m / ${felder} ${felder === 1 ? "Feld" : "Felder"} / ${felder * 5} ft`;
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
    titel.textContent = name;
    tr.append(titel);
    tr.insertCell().textContent = aktion;
    tr.insertCell().textContent = wert;
  }

  function aktualisieren(charakter) {
    aktuell = charakter;
    panel.hidden = !charakter;
    if (!charakter) return;

    const lage = situationen.get(charakter.id) || { schwierig: false, zauber: "" };
    gelaende.checked = lage.schwierig;
    zauber.value = lage.zauber;

    const grund = Math.round((volksprofil(charakter)?.tempo ?? 9) / 1.5);
    const ruestung = (charakter.ausruestung || []).filter(e => e?.angelegt).map(ruestungsstufe);
    const ruestungsklasse = Math.max(0, ...ruestung);
    const last = window.pfTraglast?.(charakter);
    const belastung = last?.stufe ?? 0;
    const zwerg = charakter.volk === "Zwerg";
    const reduziert = Math.max(ruestungsklasse, belastung) > 0 && !zwerg;
    const tempo = reduziert ? {4: 3, 6: 4}[grund] ?? grund : grund;
    const aktiv = new Set(effekte.filter(e => e.aktiv).map(e => String(e.name).trim().toLowerCase()));
    const hast = lage.zauber === "hast" || (!lage.zauber && aktiv.has("hast") && !aktiv.has("verlangsamen"));
    const langsam = lage.zauber === "langsam" || (!lage.zauber && aktiv.has("verlangsamen") && !aktiv.has("hast"));
    const felder = hast ? tempo + Math.min(6, tempo) : langsam ? Math.floor(tempo / 2) : tempo;
    const rennen = Math.max(ruestungsklasse, belastung) >= 2 ? 3 : 4;
    const lastText = ["Leichte Last", "Mittlere Last", "Schwere Last", "Überlast"][belastung];
    const hinweise = [
      `Grundtempo ${entfernung(grund)}${charakter.volk ? " (" + charakter.volk + ")" : ""}`,
      ["Ohne mittlere oder schwere Rüstung", "Mittelschwere Rüstung", "Schwere Rüstung"][ruestungsklasse],
      lastText
    ];
    if (zwerg && Math.max(ruestungsklasse, belastung) > 0 && belastung < 3) hinweise.push("Zwergisches Grundtempo bleibt erhalten");
    if (last?.unbekannt) hinweise.push("Traglast vorläufig, da Gewichte fehlen");
    if (!last) hinweise.push("Traglast noch nicht verfügbar");
    if (hast || langsam) hinweise.push(hast ? "Hast" : "Verlangsamen");
    if (!lage.zauber && aktiv.has("hast") && aktiv.has("verlangsamen")) hinweise.push("Hast und Verlangsamen gleichzeitig aktiv. Bitte Zaubereffekt prüfen.");
    herkunft.textContent = hinweise.join(" · ");

    tabelle.replaceChildren();
    if (belastung === 3) {
      ausgabe.textContent = "Überlast";
      if (!langsam && !lage.schwierig && last.gewicht <= 2 * last.grenzen[2]) {
        zeile("Unter Überlast bewegen", "Volle Aktion", entfernung(1));
      } else {
        zeile("Bewegung", "–", "Unter diesen Bedingungen keine reguläre Bewegung");
      }
      return;
    }

    const reichweite = budget => lage.schwierig
      ? `${entfernung(Math.floor(budget / 2))} gerade · ${Math.floor(budget / 3)} diagonal`
      : entfernung(budget);

    ausgabe.textContent = reichweite(felder);
    zeile("Grundbewegung ×1", "Bewegungsaktion", reichweite(felder));
    zeile("Doppelte Bewegung ×2", "2 Bewegungsaktionen (ganze Runde)", langsam ? "Gesperrt durch Verlangsamen" : reichweite(2 * felder));
    const rennHindernis = langsam ? "Gesperrt durch Verlangsamen" : lage.schwierig ? "Gesperrt im schwierigen Gelände" : "";
    zeile(`Rennen ×${rennen}`, "Volle Aktion", rennHindernis || entfernung(rennen * felder));
    const sturmHindernis = lage.schwierig ? "Gesperrt im schwierigen Gelände" : felder < (langsam ? 2 : 1) ? "Zu wenig Bewegung" : "";
    zeile(langsam ? "Sturmangriff ×1" : "Sturmangriff ×2",
      langsam ? "Standardaktion bei eingeschränkten Aktionen" : "Volle Aktion",
      sturmHindernis || entfernung((langsam ? 1 : 2) * felder));
  }

  function lageAendern() {
    if (!aktuell) return;
    situationen.set(aktuell.id, { schwierig: gelaende.checked, zauber: zauber.value });
    aktualisieren(aktuell);
  }

  gelaende.addEventListener("change", lageAendern);
  zauber.addEventListener("change", lageAendern);
  window.aktualisiereKampfbewegung = aktualisieren;
})();
