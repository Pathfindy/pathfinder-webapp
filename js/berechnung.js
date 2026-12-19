// Das azlantische Helferlein der Boni
// berechnung.js
// Commit 36: Spezial-Rettungswürfe erben Haupt-RW-Boni mit gemeinsamer Stapelregel

const STAPELBARE_BONUSARTEN = new Set([
    "Ausweichen",
    "Situation",
    "Namenlos",
    "Malus",
    "Modifikator Attribut",
    "Natürliche Rüstung"
]);

function normalisiereBerechnungsBonusart(bonusart) {
    const wert = typeof bonusart === "string" ? bonusart.trim() : "Namenlos";
    const migration = {
        "Ausweich": "Ausweichen",
        "Umstand": "Situation",
        "Unbenannt": "Namenlos",
        "Unbekannt": "Namenlos",
        "Natürlich": "Natürliche Rüstung",
        "Natürliche": "Natürliche Rüstung",
        "Natür. Rüstung": "Natürliche Rüstung",
        "Attributs Modifikator": "Namenlos"
    };
    return migration[wert] || wert;
}

function normalisiereBerechnungsBonus(bonus = {}) {
    const wert = Number(bonus.wert);

    return {
        ziel: typeof bonus.ziel === "string" ? bonus.ziel.trim() : "",
        bonusart: normalisiereBerechnungsBonusart(bonus.bonusart),
        wert: Number.isFinite(wert) ? wert : 0,
        wertQuelle: ["stufenwert","nutzerwert","attributmod","klassenstufe"].includes(bonus.wertQuelle) ? bonus.wertQuelle : "fest",
        attributQuelle: ["ST","GE","KO","IN","WE","CH"].includes(String(bonus.attributQuelle||"").toUpperCase())
            ? String(bonus.attributQuelle).toUpperCase()
            : "CH",
        klassenQuelle: typeof bonus.klassenQuelle === "string" ? bonus.klassenQuelle.trim() : "",
        stufenFaktor: Number.isFinite(Number(bonus.stufenFaktor)) ? Number(bonus.stufenFaktor) : 1,
        wirktGegenKoerperloseBeruehrung: !!bonus.wirktGegenKoerperloseBeruehrung
    };
}

function effektOptionenBerechnung(effekt){
    return typeof effektOptionenFuerCharakter === "function"
        ? effektOptionenFuerCharakter(effekt?.id)
        : {};
}

// Commit 52.2: Schutz vor rekursiver Auswertung dynamischer Attributquellen.
// attributModifikator() berücksichtigt aktive Attributseffekte und ruft dafür
// berechneBonusErgebnis() auf. Ohne Schutz würde eine Bonuszeile mit
// Wertquelle „Attribut-Mod.“ sich dabei selbst erneut auswerten.
const DYNAMISCHE_ATTRIBUT_QUELLEN_GUARD_522 = new Set();

function dynamischerBonuswert(effekt, bonus, normalisiert) {
    if (!effekt || !bonus) return normalisiert.wert;

    // Commit 40.2:
    // "Boni nach Nutzereingabe" ist eine globale Effekt-Einstellung.
    // Ist sie aktiv, ersetzt der im Effektbanner gewählte Wert den
    // Grundwert ALLER Bonuszeilen des Effekts. Dadurch genügt es,
    // die Bonuszeilen normal mit +1 anzulegen.
    if (effekt?.nutzerBonus?.aktiv && /negative stufe\s*\/\s*leben(?:s)?kraftentzug/i.test(String(effekt.name||""))) {
        const auswahl = Number.isFinite(Number(effekt.nutzerBonusWertAktuell))
            ? Number(effekt.nutzerBonusWertAktuell)
            : (typeof nutzerBonusWertFuerEffekt === "function" ? Number(nutzerBonusWertFuerEffekt(effekt)) : 1);
        const stufen = Math.max(0, Number.isFinite(auswahl) ? auswahl : 1);
        return (normalisiert.ziel === "Max TP" || normalisiert.ziel === "Aktuelle TP" ? -5 : -1) * stufen;
    }

    if (effekt?.nutzerBonus?.aktiv) {
        if (Number.isFinite(Number(effekt.nutzerBonusWertAktuell))) {
            return Number(effekt.nutzerBonusWertAktuell);
        }
        if (typeof nutzerBonusWertFuerEffekt === "function") {
            return nutzerBonusWertFuerEffekt(effekt);
        }
        return 1;
    }

    if (normalisiert.wertQuelle === "attributmod") {
        const charakter = typeof aktiverCharakter === "function" ? aktiverCharakter() : null;
        const key = normalisiert.attributQuelle || "CH";
        if (!charakter || typeof attributModifikator !== "function") return 0;

        // attributModifikator -> attributAktuellerWert -> berechneBonusErgebnis
        // kann dieselbe dynamische Bonuszeile erneut erreichen. In diesem
        // inneren Durchlauf wird genau diese Attributquelle deshalb mit 0
        // behandelt; reguläre aktive Attributboni werden weiterhin berechnet.
        if (DYNAMISCHE_ATTRIBUT_QUELLEN_GUARD_522.has(key)) return 0;
        DYNAMISCHE_ATTRIBUT_QUELLEN_GUARD_522.add(key);
        try {
            const wert = Number(attributModifikator(charakter, key));
            return Number.isFinite(wert) ? wert : 0;
        } finally {
            DYNAMISCHE_ATTRIBUT_QUELLEN_GUARD_522.delete(key);
        }
    }

    if (normalisiert.wertQuelle === "klassenstufe") {
        const charakter = typeof aktiverCharakter === "function" ? aktiverCharakter() : null;
        const klasse = normalisiert.klassenQuelle || "";
        if (charakter && klasse && typeof charakterKlassenstufe === "function") {
            const wert = Number(charakterKlassenstufe(charakter, klasse));
            return Number.isFinite(wert) ? wert : 0;
        }
        return 0;
    }

    if (effekt.sonderlogik === "heftiger-angriff") {
        const stufe = typeof effektStufenwert === "function" ? effektStufenwert(effekt) : 0;
        const optionen = effektOptionenBerechnung(effekt);
        if (bonus.ziel === "Angriff Nah" || bonus.ziel === "KMB") return -stufe;
        if (bonus.ziel === "Schaden Nah") {
            const faktor = optionen.schadensart === "zweihand"
                ? 3
                : optionen.schadensart === "zweithand"
                    ? 1
                    : 2;
            return stufe * faktor;
        }
    }

    if (effekt.sonderlogik === "maechtige-magische-faenge") {
        const optionen = effektOptionenBerechnung(effekt);
        if (optionen.modus === "einzeln") {
            return typeof effektStufenwert === "function" ? effektStufenwert(effekt) : 1;
        }
        return 1;
    }

    if (
        normalisiert.wertQuelle === "stufenwert" &&
        effekt?.stufenlogik?.aktiv &&
        typeof effektStufenwert === "function"
    ) {
        const faktor = Number.isFinite(Number(bonus.stufenFaktor))
            ? Number(bonus.stufenFaktor)
            : 1;

        // Commit 40.3: Stufenwert bestimmt die Höhe; das Vorzeichen
        // bleibt vom angelegten Grundwert der Bonuszeile erhalten.
        const grundwert = Number(normalisiert.wert);
        const vorzeichen = Number.isFinite(grundwert) && grundwert < 0 ? -1 : 1;
        return effektStufenwert(effekt) * faktor * vorzeichen;
    }

    return normalisiert.wert;
}

function effektiverAngriffsModusBerechnung(effekt){
    if(effekt?.sonderlogik==="maechtige-magische-faenge"){
        const optionen=effektOptionenBerechnung(effekt);
        return optionen.modus==="einzeln"?"einer":"alle";
    }
    return effekt?.angriffZuweisbar?"einer":"alle";
}

function sammleAktiveBoni(effektListe = []) {
    if (!Array.isArray(effektListe)) return [];

    // v0.61.37: Nur bei der tatsächlichen globalen Effektliste ergänzen.
    // Teilmengen (z.B. arkaner Vorrat) und Testlisten bleiben unangetastet.
    const istGlobaleListe = typeof effekte !== 'undefined' && effektListe === effekte;
    const ausruestungsEffekte = istGlobaleListe && typeof window !== 'undefined' &&
      typeof window.PF_AUSR?.effekteFuerCharakter === 'function' &&
      typeof aktiverCharakter === 'function' &&
      (typeof charakterSpeicherBereit === 'undefined' || charakterSpeicherBereit)
        ? window.PF_AUSR.effekteFuerCharakter(aktiverCharakter()) : [];
    const charakter=istGlobaleListe && typeof aktiverCharakter==="function" ? aktiverCharakter() : null;
    const rassenboni=charakter && typeof volksboni==="function" ? volksboni(charakter) : [];
    const alleEffekte = effektListe.concat(ausruestungsEffekte);

    return alleEffekte
        .filter(effekt => effekt && effekt.aktiv &&
            (!charakter || typeof istAutomatischesAltesVolksmerkmal!=="function" || !istAutomatischesAltesVolksmerkmal(effekt,charakter)) &&
            (typeof istEntfallenerGabEffekt !== "function" || !istEntfallenerGabEffekt(effekt)))
        .flatMap(effekt => {
            if (!Array.isArray(effekt.boni)) return [];

            const bisherigeZiele = effekt.pfAusrustung ? effekt.angriffZiele : typeof angriffszieleFuerEffekt === "function"
                ? angriffszieleFuerEffekt(effekt)
                : (typeof angriffszielFuerEffekt === "function"
                    ? [angriffszielFuerEffekt(effekt)].filter(ziel => ziel && ziel !== "-")
                    : []);

            const faenge=window.pfFaengeZiele?.(effekt,aktiverCharakter(),bisherigeZiele);
            const angriffZiele=faenge?.ziele ?? bisherigeZiele;
            return effekt.boni.map(bonus => {
                const normalisiert = normalisiereBerechnungsBonus(bonus);
                const dynamischerWert =
                    faenge?.alle ? 1 : dynamischerBonuswert(effekt, bonus, normalisiert);

                return {
                    ...normalisiert,
                    wert: Number(dynamischerWert) || 0,
                    effektId: effekt.id || null,
                    effektName: effekt.name || "",
                    angriffZuweisbar: !!effekt.angriffZuweisbar,
                    angriffsModus: faenge ? "einer" : effektiverAngriffsModusBerechnung(effekt),
                    angriffZiele,
                    angriffZiel: angriffZiele[0] || "-"
                };
            });
        })
        .filter(bonus => bonus.ziel && bonus.wert !== 0)
        .concat(rassenboni);
}

const ANGRIFFSGEBUNDENE_ZIELE = new Set([
    "Angriff Nah",
    "Angriff Fern",
    "Schaden Nah",
    "Schaden Fern"
]);

function berechneBonusErgebnisAusBoni(bonusListe = []) {
    const gruppen = new Map();

    bonusListe.forEach(bonus => {
        if (!gruppen.has(bonus.ziel)) {
            gruppen.set(bonus.ziel, {
                stapelbar: 0,
                nachBonusart: new Map()
            });
        }

        const zielGruppe = gruppen.get(bonus.ziel);

        if (STAPELBARE_BONUSARTEN.has(bonus.bonusart)) {
            zielGruppe.stapelbar += bonus.wert;
            return;
        }

        if (!zielGruppe.nachBonusart.has(bonus.bonusart)) {
            zielGruppe.nachBonusart.set(bonus.bonusart, {
                hoechsterBonus: 0,
                niedrigsterMalus: 0
            });
        }

        const artGruppe = zielGruppe.nachBonusart.get(bonus.bonusart);

        if (bonus.wert > 0) {
            artGruppe.hoechsterBonus = Math.max(
                artGruppe.hoechsterBonus,
                bonus.wert
            );
        } else {
            artGruppe.niedrigsterMalus = Math.min(
                artGruppe.niedrigsterMalus,
                bonus.wert
            );
        }
    });

    const ergebnis = {};

    gruppen.forEach((zielGruppe, ziel) => {
        let gesamt = zielGruppe.stapelbar;

        zielGruppe.nachBonusart.forEach(artGruppe => {
            gesamt += artGruppe.hoechsterBonus + artGruppe.niedrigsterMalus;
        });

        ergebnis[ziel] = gesamt;
    });

    return ergebnis;
}

function berechneBonusErgebnis(effektListe = []) {
    return berechneBonusErgebnisAusBoni(sammleAktiveBoni(effektListe));
}


const SPEZIAL_RW_BASIS = {
    "RW-Furcht": "RW-Wille",
    "RW-Verzauberung": "RW-Wille",
    "RW-Bezauberung": "RW-Wille",
    "RW-Gift": "RW-Zähigkeit",
    "RW-Reflex-Illusionen": "RW-Reflex",
    "RW-Wille-Illusionen": "RW-Wille",
    "RW-Zähigkeit-Illusionen": "RW-Zähigkeit",
    "RW-Reflex-Zauber": "RW-Reflex",
    "RW-Wille-Zauber": "RW-Wille",
    "RW-Zähigkeit-Zauber": "RW-Zähigkeit"
};

function berechneSpezialRettungswurfBoni(effektListe = []) {
    const alleBoni = sammleAktiveBoni(effektListe);
    const ergebnis = {};

    Object.entries(SPEZIAL_RW_BASIS).forEach(([spezialZiel, hauptZiel]) => {
        // Für den Spezial-RW werden Boni des Haupt-RW und des Spezial-RW
        // gemeinsam gestapelt. Dadurch gilt die Stapelregel über beide Ziele hinweg.
        const kombiniert = alleBoni
            .filter(bonus => bonus.ziel === hauptZiel || bonus.ziel === spezialZiel)
            .map(bonus => ({ ...bonus, ziel: spezialZiel }));

        const kombiniertErgebnis = berechneBonusErgebnisAusBoni(kombiniert);
        ergebnis[spezialZiel] = Number(kombiniertErgebnis[spezialZiel] ?? 0);
    });

    return ergebnis;
}

function berechneBonusErgebnisFuerAngriff(effektListe = [], angriffsIndex = 0) {
    const angriffsZiel = `A${Number(angriffsIndex) + 1}`;
    const boni = sammleAktiveBoni(effektListe).filter(bonus => {
        if (!ANGRIFFSGEBUNDENE_ZIELE.has(bonus.ziel)) return true;
        if (!bonus.angriffZuweisbar) return true;
        if (bonus.angriffsModus === "alle") return true;

        const ziele=Array.isArray(bonus.angriffZiele)
            ?bonus.angriffZiele
            :(bonus.angriffZiel && bonus.angriffZiel!=="-"?[bonus.angriffZiel]:[]);

        // Ein zuweisbarer Effekt im Einzelmodus wirkt nur auf explizit gewählte Ziele.
        return ziele.includes(angriffsZiel);
    });
    if(typeof window.pfVerderbenBoni==="function") {
        boni.push(...window.pfVerderbenBoni(aktiverCharakter(),angriffsIndex));
    }
    return berechneBonusErgebnisAusBoni(boni);
}

const DASHBOARD_ZIELE = {
    "Angriff Nah": "angriffNah",
    "Angriff Fern": "angriffFern",
    "Schaden Nah": "schadenNah",
    "Schaden Fern": "schadenFern",
    "Rüstungsklasse": "rk",
    "RW-Zähigkeit": "zaehigkeit",
    "RW-Gift": "gift",
    "KMB": "kmb",
    "KMV": "kmv",
    "RW-Reflex": "reflex",
    "RW-Wille": "wille",
    "RW-Furcht": "furcht",
    "RW-Verzauberung": "verzauberung",
    "RW-Bezauberung": "bezauberung"
};

function formatiereDashboardWert(wert) {
    const zahl = Number(wert);
    const sichererWert = Number.isFinite(zahl) ? zahl : 0;
    return sichererWert > 0 ? `+${sichererWert}` : String(sichererWert);
}

function aktualisiereDashboard(ergebnis = {}) {
    if (typeof document === "undefined") return ergebnis;

    Object.entries(DASHBOARD_ZIELE).forEach(([ziel, elementId]) => {
        const element = document.getElementById(elementId);
        if (element) {
            const gab = typeof gabGrundwertFuerZiel === "function" ? gabGrundwertFuerZiel(ziel) : null;
            element.textContent = formatiereDashboardWert((ergebnis[ziel] ?? 0) + (gab ?? 0));
        }
    });

    return ergebnis;
}

function berechneWerte() {
    const effektListe = typeof effekte !== "undefined" ? effekte : [];
    const ergebnis = berechneBonusErgebnis(effektListe);
    const spezialRw = berechneSpezialRettungswurfBoni(effektListe);

    Object.assign(ergebnis, spezialRw);

    const altSchaden = Number(ergebnis.Schaden ?? 0);
    ergebnis["Schaden Nah"] = Number(ergebnis["Schaden Nah"] ?? 0) + altSchaden;
    ergebnis["Schaden Fern"] = Number(ergebnis["Schaden Fern"] ?? 0) + altSchaden;
    aktualisiereDashboard(ergebnis);
    if (typeof window !== "undefined" &&
        typeof window.aktualisiereAttributeAnsicht44 === "function") {
        window.aktualisiereAttributeAnsicht44();
    }
    return ergebnis;
}

if (typeof window !== "undefined") {
    window.STAPELBARE_BONUSARTEN = STAPELBARE_BONUSARTEN;
    window.DASHBOARD_ZIELE = DASHBOARD_ZIELE;
    window.sammleAktiveBoni = sammleAktiveBoni;
    window.berechneBonusErgebnis = berechneBonusErgebnis;
    window.berechneSpezialRettungswurfBoni = berechneSpezialRettungswurfBoni;
    window.berechneBonusErgebnisFuerAngriff = berechneBonusErgebnisFuerAngriff;
    window.aktualisiereDashboard = aktualisiereDashboard;
    window.berechneWerte = berechneWerte;
}
