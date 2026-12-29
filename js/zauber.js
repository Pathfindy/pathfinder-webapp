// Commit 55.13: Zauberseite – Hotfix Sticky-Gradbanner
(() => {
  "use strict";
  const page=document.getElementById("zauber"), btn=document.getElementById("btnZauber"), root=document.getElementById("zauberInhalt55");
  if(!page||!btn||!root) return;

  const EINHEIT_KEY="pf-reichweiten-einheit";
  const BENUTZER_KEY="pf-benutzer-zauber";
  const ADMIN_AENDERUNGEN_KEY="pf-admin-zauber-aenderungen";
  const ADMIN_NEU_KEY="pf-admin-zauber-neu";
  const METAMAGIE_KEY="pf-metamagie-erlernt";
  const METAMAGIE_ANWENDUNG_KEY="pf-metamagie-anwendung";
  const ZAUBERKLASSEN=new Set(["Alchemist","Antipaladin","Arkanist","Barde","Blutwüter","Druide","Ermittler","Hexe","Hexenmeister","Inquisitor","Jäger","Kampfmagus","Kleriker","Kriegspriester","Magier","Mystiker","Paladin","Paktmagier","Schamane","Skalde","Waldläufer"]);
  // PF1: Energie fokussieren. Mystiker/Schamane nur mit passender Offenbarung/Geist,
  // Kriegspriester über Inbrunst (kein eigenständiger täglicher Fokuspool).
  const FOKUS_KLASSEN={
    Kleriker:"Energie fokussieren",
    Paladin:"Positive Energie fokussieren (ab Stufe 4; verbraucht Handauflegen-Anwendungen)",
    Antipaladin:"Negative Energie fokussieren (ab Stufe 4; verbraucht Verderbnis-Anwendungen)",
    Mystiker:"Nur mit passender Offenbarung, z. B. Mysterium des Lebens",
    Schamane:"Nur mit passender Geisterfähigkeit, z. B. Lebensgeist",
    Kriegspriester:"Energie fokussieren über Inbrunst (Kosten beachten)"
  };
  // v0.61.0: PDF-geprüfte GRW/EXP/ABR/ABR II-Vorlagen; Zauber ausschließlich aus zauber.json.
  const BONUS_VORLAGEN={"Kleriker":{"Adels":{"art":"slots","zauber":{"1":"Göttliche Gunst","2":"Fesseln","3":"Magisches Schutzgewand","4":"Lügen erkennen","5":"Mächtiger Befehl","6":"Geas/Auftrag","7":"Abstoßung","8":"Aufforderung","9":"Sturm der Vergeltung"},"quelle":"GRW"},"Aufopferung":{"art":"slots","zauber":{"1":"Göttliche Gunst","2":"Anderen schützen","3":"Magisches Schutzgewand","4":"Lügen erkennen","5":"Mächtiger Befehl","6":"Eid der Aufopferung","7":"Abstoßung","8":"Aufforderung","9":"Sturm der Vergeltung"},"quelle":"EXP","ober":"Adels"},"Führung":{"art":"slots","zauber":{"1":"Segnen","2":"Fesseln","3":"Gebet","4":"Lügen erkennen","5":"Mächtiger Befehl","6":"Geniale Eingebung","7":"Abstoßung","8":"Aufforderung","9":"Sturm der Vergeltung"},"quelle":"EXP","ober":"Adels"},"Befreiung":{"art":"slots","zauber":{"1":"Furcht bannen","2":"Lähmung aufheben","3":"Fluch brechen","4":"Bewegungsfreiheit","5":"Verzauberung brechen","6":"Mächtige Magie bannen","7":"Zuflucht","8":"Gedankenleere","9":"Befreiung"},"quelle":"GRW"},"Freiheit":{"art":"slots","zauber":{"1":"Heiligtum","2":"Lähmung aufheben","3":"Fluch brechen","4":"Bewegungsfreiheit","5":"Ebenenwechsel","6":"Mächtige Magie bannen","7":"Zuflucht","8":"Gedankenleere","9":"Befreiung"},"quelle":"EXP","ober":"Befreiung"},"Revolution":{"art":"slots","zauber":{"1":"Furcht bannen","2":"Fesseln","3":"Fluch brechen","4":"Bewegungsfreiheit","5":"Verzauberung brechen","6":"Symbol der Überredung","7":"Zuflucht","8":"Gedankenleere","9":"Befreiung"},"quelle":"EXP","ober":"Befreiung"},"Bösen":{"art":"slots","zauber":{"1":"Schutz vor Gutem","2":"Waffengesinnung","3":"Schutzkreis gegen Gutes","4":"Unheilige Plage","5":"Gutes bannen","6":"Untote erschaffen","7":"Blasphemie","8":"Unheilige Aura","9":"Monster herbeizaubern IX"},"quelle":"GRW"},"Daimonen":{"art":"slots","zauber":{"1":"Furcht auslösen","2":"Waffengesinnung","3":"Vampirgriff","4":"Unheilige Plage","5":"Gutes bannen","6":"Bindender Ruf","7":"Blasphemie","8":"Unheilige Aura","9":"Monster herbeizaubern IX"},"quelle":"EXP","ober":"Bösen"},"Dämonen (Böses)":{"art":"slots","zauber":{"1":"Unheil","2":"Waffengesinnung","3":"Wut","4":"Unheilige Plage","5":"Gutes bannen","6":"Bindender Ruf","7":"Blasphemie","8":"Unheilige Aura","9":"Monster herbeizaubern IX"},"quelle":"EXP","ober":"Bösen"},"Furcht":{"art":"slots","zauber":{"1":"Furcht auslösen","2":"Waffengesinnung","3":"Erschrecken","4":"Furcht","5":"Gutes bannen","6":"Untote erschaffen","7":"Blasphemie","8":"Unheilige Aura","9":"Monster herbeizaubern IX"},"quelle":"GRW","ober":"Bösen"},"Teufel (Böses)":{"art":"slots","zauber":{"1":"Befehl","2":"Waffengesinnung","3":"Einflüsterung","4":"Unheilige Plage","5":"Gutes bannen","6":"Bindender Ruf","7":"Blasphemie","8":"Unheilige Aura","9":"Monster herbeizaubern IX"},"quelle":"EXP","ober":"Bösen"},"Chaos":{"art":"slots","zauber":{"1":"Schutz vor Ordnung","2":"Waffengesinnung","3":"Schutzkreis gegen Ordnung","4":"Chaoshammer","5":"Rechtschaffenes bannen","6":"Gegenstände beleben","7":"Wort des Chaos","8":"Schutzmantel des Chaos","9":"Monster herbeizaubern IX"},"quelle":"GRW"},"Azata (Chaos)":{"art":"slots","zauber":{"1":"Rascher Rückzug","2":"Waffengesinnung","3":"Fliegen","4":"Chaoshammer","5":"Rechtschaffenes bannen","6":"Verbündeter aus den Ebenen","7":"Wort des Chaos","8":"Schutzmantel des Chaos","9":"Monster herbeizaubern IX"},"quelle":"EXP","ober":"Chaos"},"Dämonen (Chaos)":{"art":"slots","zauber":{"1":"Unheil","2":"Waffengesinnung","3":"Wut","4":"Chaoshammer","5":"Rechtschaffenes bannen","6":"Bindender Ruf","7":"Wort des Chaos","8":"Schutzmantel des Chaos","9":"Monster herbeizaubern IX"},"quelle":"EXP","ober":"Chaos"},"Entropie":{"art":"slots","zauber":{"1":"Entropieschild","2":"Waffengesinnung","3":"Magie bannen","4":"Chaoshammer","5":"Verwirrung","6":"Gegenstände beleben","7":"Zerstörung","8":"Schutzmantel des Chaos","9":"Monster herbeizaubern IX"},"quelle":"GRW","ober":"Chaos"},"Launenhaftigkeit":{"art":"slots","zauber":{"1":"Fürchterlicher Lachanfall","2":"Waffengesinnung","3":"Schutzkreis gegen Ordnung","4":"Verwirrung","5":"Rechtschaffenes bannen","6":"Traumumhang","7":"Wort des Chaos","8":"Schutzmantel des Chaos","9":"Monster herbeizaubern IX"},"quelle":"GRW","ober":"Chaos"},"Proteaner":{"art":"slots","zauber":{"1":"Schwächere Verwirrung","2":"Waffengesinnung","3":"Standort vortäuschen","4":"Chaoshammer","5":"Rechtschaffenes bannen","6":"Bindender Ruf","7":"Wort des Chaos","8":"Schutzmantel des Chaos","9":"Monster herbeizaubern IX"},"quelle":"EXP","ober":"Chaos"},"Schwelgerei":{"art":"slots","zauber":{"1":"Schutz vor Ordnung","2":"Fürchterlicher Lachanfall","3":"Feste Hoffnung","4":"Chaoshammer","5":"Rechtschaffenes bannen","6":"Heldenmahl","7":"Wort des Chaos","8":"Unwiderstehlicher Tanz","9":"Monster herbeizaubern IX"},"quelle":"GRW","ober":"Chaos"},"Dunkelheit":{"art":"slots","zauber":{"1":"Verhüllender Nebel","2":"Blind- oder Taubheit verursachen","3":"Tiefere Dunkelheit","4":"Schattenbeschwörung","5":"Monster herbeizaubern V","6":"Schattenreise","7":"Wort der Macht: Blindheit","8":"Mächtige Schattenhervorrufung","9":"Schatten"},"quelle":"GRW"},"Mondes":{"art":"slots","zauber":{"1":"Feenfeuer","2":"Blind- oder Taubheit verursachen","3":"Tiefere Dunkelheit","4":"Mondsucht","5":"Monster herbeizaubern V","6":"Traum","7":"Wort der Macht: Blindheit","8":"Mächtige Schattenhervorrufung","9":"Schatten"},"quelle":"GRW","ober":"Dunkelheit"},"Nacht":{"art":"slots","zauber":{"1":"Schlaf","2":"Blind- oder Taubheit verursachen","3":"Tiefere Dunkelheit","4":"Schattenbeschwörung","5":"Monster herbeizaubern V","6":"Albtraum","7":"Wort der Macht: Blindheit","8":"Mächtige Schattenhervorrufung","9":"Schatten"},"quelle":"EXP","ober":"Dunkelheit"},"Verlustes":{"art":"slots","zauber":{"1":"Verhüllender Nebel","2":"Blind- oder Taubheit verursachen","3":"Tiefere Dunkelheit","4":"Schattenbeschwörung","5":"Entkräftung","6":"Erinnerung verändern","7":"Wort der Macht: Blindheit","8":"Mächtige Schattenhervorrufung","9":"Entzug von Lebenskraft"},"quelle":"EXP","ober":"Dunkelheit"},"Erde":{"art":"slots","zauber":{"1":"Magischer Stein","2":"Erde und Gestein erweichen","3":"Stein formen","4":"Steindornen","5":"Steinwand","6":"Steinhaut","7":"Elementargestalt IV","8":"Erdbeben","9":"Elementarhorde"},"quelle":"GRW"},"Höhlen":{"art":"slots","zauber":{"1":"Magischer Stein","2":"Grube erschaffen","3":"Mördergrube","4":"Steindornen","5":"Steinwand","6":"Hungrige Grube","7":"Elementargestalt IV","8":"Erdbeben","9":"Elementarhorde"},"quelle":"EXP","ober":"Erde"},"Metalle":{"art":"slots","zauber":{"1":"Magischer Stein","2":"Metall erhitzen","3":"Stein formen","4":"Steindornen","5":"Steinwand","6":"Eisenwand","7":"Elementargestalt IV","8":"Eiserner Körper","9":"Elementarhorde"},"quelle":"EXP","ober":"Erde"},"Feuers":{"art":"slots","zauber":{"1":"Brennende Hände","2":"Flammen erzeugen","3":"Feuerball","4":"Feuerwand","5":"Feuerschild","6":"Feuersaat","7":"Elementargestalt IV","8":"Flammende Wolke","9":"Elementarhorde"},"quelle":"GRW"},"Asche":{"art":"slots","zauber":{"1":"Brennende Hände","2":"Flammen erzeugen","3":"Feuerball","4":"Feuerwand","5":"Feuerschild","6":"Feuersaat","7":"Auflösung","8":"Flammende Wolke","9":"Feurige Gestalt"},"quelle":"EXP","ober":"Feuers"},"Brandstiftung":{"art":"slots","zauber":{"1":"Brennende Hände","2":"Flammenkugel","3":"Feuerball","4":"Feuerwand","5":"Flammenschlag","6":"Feuersaat","7":"Spätzündender Feuerball","8":"Flammende Wolke","9":"Elementarhorde"},"quelle":"GRW","ober":"Feuers"},"Rauches":{"art":"slots","zauber":{"1":"Brennende Hände","2":"Feuerwerk","3":"Stinkende Wolke","4":"Feuerwand","5":"Feuerschild","6":"Feuersaat","7":"Elementargestalt IV","8":"Flammende Wolke","9":"Elementarhorde"},"quelle":"EXP","ober":"Feuers"},"Gemeinschaft":{"art":"slots","zauber":{"1":"Segnen","2":"Anderen schützen","3":"Gebet","4":"Zustand","5":"Telepathisches Band","6":"Heldenmahl","7":"Zuflucht","8":"Massen-Kritische Wunden heilen","9":"Wunder"},"quelle":"GRW"},"Familie":{"art":"slots","zauber":{"1":"Segnen","2":"Gefühle besänftigen","3":"Nahrung und Wasser erschaffen","4":"Zustand","5":"Telepathisches Band","6":"Heldenmahl","7":"Zuflucht","8":"Massen-Kritische Wunden heilen","9":"Wunder"},"quelle":"EXP","ober":"Gemeinschaft"},"Heimes":{"art":"slots","zauber":{"1":"Alarm","2":"Anderen schützen","3":"Glyphe der Abwehr","4":"Zustand","5":"Telepathisches Band","6":"Heldenmahl","7":"Wächter und Hüter","8":"Massen-Kritische Wunden heilen","9":"Wunder"},"quelle":"EXP","ober":"Gemeinschaft"},"Zusammenarbeit":{"art":"slots","zauber":{"1":"Fertigkeit ausborgen","2":"Sprache weitergeben","3":"Konzentrierte Aktion","4":"Zustand","5":"Telepathisches Band","6":"Heldenmahl","7":"Zuflucht","8":"Massen-Kritische Wunden heilen","9":"Wunder"},"quelle":"GRW","ober":"Gemeinschaft"},"Glücks":{"art":"slots","zauber":{"1":"Zielsicherer Schlag","2":"Beistand","3":"Schutz vor Energien","4":"Bewegungsfreiheit","5":"Verzauberung brechen","6":"Ablenkung","7":"Zauber zurückwerfen","8":"Moment der Eingebung","9":"Wunder"},"quelle":"GRW"},"Flüche":{"art":"slots","zauber":{"1":"Verfluchen","2":"Beistand","3":"Fluch","4":"Bewegungsfreiheit","5":"Verzauberung brechen","6":"Böser Blick","7":"Zauber zurückwerfen","8":"Moment der Eingebung","9":"Wunder"},"quelle":"EXP","ober":"Glücks"},"Schicksals":{"art":"slots","zauber":{"1":"Zielsicherer Schlag","2":"Vorahnung","3":"Glück ausborgen","4":"Bewegungsfreiheit","5":"Verzauberung brechen","6":"Ablenkung","7":"Zauber zurückwerfen","8":"Moment der Eingebung","9":"Wunder"},"quelle":"EXP","ober":"Glücks"},"Guten":{"art":"slots","zauber":{"1":"Schutz vor Bösem","2":"Waffengesinnung","3":"Schutzkreis gegen Böses","4":"Heiliger Schlag","5":"Böses bannen","6":"Klingenbarriere","7":"Heiliges Wort","8":"Heilige Aura","9":"Monster herbeizaubern IX"},"quelle":"GRW"},"Agathionen":{"art":"slots","zauber":{"1":"Schild des Glaubens","2":"Waffengesinnung","3":"Zungen","4":"Heiliger Schlag","5":"Böses bannen","6":"Verbündeter aus den Ebenen","7":"Heiliges Wort","8":"Heilige Aura","9":"Monster herbeizaubern IX"},"quelle":"EXP","ober":"Guten"},"Archonten (Gutes)":{"art":"slots","zauber":{"1":"Göttliche Gunst","2":"Waffengesinnung","3":"Gebet","4":"Heiliger Schlag","5":"Böses bannen","6":"Verbündeter aus den Ebenen","7":"Heiliges Wort","8":"Heilige Aura","9":"Monster herbeizaubern IX"},"quelle":"EXP","ober":"Guten"},"Azata (Gutes)":{"art":"slots","zauber":{"1":"Rascher Rückzug","2":"Waffengesinnung","3":"Fliegen","4":"Heiliger Schlag","5":"Böses bannen","6":"Verbündeter aus den Ebenen","7":"Heiliges Wort","8":"Heilige Aura","9":"Monster herbeizaubern IX"},"quelle":"EXP","ober":"Guten"},"Freundschaft":{"art":"slots","zauber":{"1":"Schutz vor Bösem","2":"Anderen schützen","3":"Schutzkreis gegen Böses","4":"Heiliger Schlag","5":"Telepathisches Band","6":"Klingenbarriere","7":"Heiliges Wort","8":"Heilige Aura","9":"Monster herbeizaubern IX"},"quelle":"GRW","ober":"Guten"},"Handwerks":{"art":"slots","zauber":{"1":"Seil beleben","2":"Holz formen","3":"Stein formen","4":"Niedere Erschaffung","5":"Verarbeitung","6":"Höhere Erschaffung","7":"Eisenwand","8":"Sofortige Herbeizauberung","9":"Regenbogensphäre"},"quelle":"GRW"},"Konstrukte":{"art":"slots","zauber":{"1":"Seil beleben","2":"Holz formen","3":"Stein formen","4":"Niedere Erschaffung","5":"Verarbeitung","6":"Höhere Erschaffung","7":"Begrenzter Wunsch","8":"Beliebiges verwandeln","9":"Regenbogensphäre"},"quelle":"EXP","ober":"Handwerks"},"Mühen":{"art":"slots","zauber":{"1":"Befehl","2":"Holz formen","3":"Stein formen","4":"Niedere Erschaffung","5":"Wellen der Entkräftung","6":"Höhere Erschaffung","7":"Wellen der Erschöpfung","8":"Sofortige Herbeizauberung","9":"Regenbogensphäre"},"quelle":"EXP","ober":"Handwerks"},"Heilung":{"art":"slots","zauber":{"1":"Leichte Wunden heilen","2":"Mittelschwere Wunden heilen","3":"Schwere Wunden heilen","4":"Kritische Wunden heilen","5":"Lebensatem","6":"Heilung","7":"Regeneration","8":"Massen-Kritische Wunden heilen","9":"Massenheilung"},"quelle":"GRW"},"Genesung":{"art":"slots","zauber":{"1":"Leichte Wunden heilen","2":"Krankheit kurieren","3":"Schwere Wunden heilen","4":"Gift neutralisieren","5":"Verzauberung brechen","6":"Heilung","7":"Regeneration","8":"Massen-Kritische Wunden heilen","9":"Massenheilung"},"quelle":"EXP","ober":"Heilung"},"Wiederbelebung":{"art":"slots","zauber":{"1":"Leichte Wunden heilen","2":"Mittelschwere Wunden heilen","3":"Schwere Wunden heilen","4":"Kritische Wunden heilen","5":"Tote erwecken","6":"Heilung","7":"Auferstehung","8":"Massen-Kritische Wunden heilen","9":"Wahre Auferstehung"},"quelle":"EXP","ober":"Heilung"},"Herrlichkeit":{"art":"slots","zauber":{"1":"Schild des Glaubens","2":"Waffe weihen","4":"Heiliger Schlag","5":"Gerechte Macht","6":"Tod den Untoten","7":"Heiliges Schwert","8":"Heilige Aura","9":"Tor"},"quelle":"GRW"},"Ehre":{"art":"slots","zauber":{"1":"Schild des Glaubens","2":"Zone der Wahrheit","4":"Heiliger Schlag","5":"Gerechte Macht","6":"Geas/Auftrag","7":"Heiliges Schwert","8":"Heilige Aura","9":"Tor"},"quelle":"EXP","ober":"Herrlichkeit"},"Heldentums":{"art":"slots","zauber":{"1":"Schild des Glaubens","2":"Waffe weihen","3":"Heldenmut","4":"Heiliger Schlag","5":"Gerechte Macht","6":"Großer Heldenmut","7":"Heiliges Schwert","8":"Heilige Aura","9":"Tor"},"quelle":"EXP","ober":"Herrlichkeit"},"Krieges":{"art":"slots","zauber":{"1":"Magische Waffe","2":"Waffe des Glaubens","3":"Magisches Schutzgewand","4":"Göttliche Macht","5":"Flammenschlag","6":"Klingenbarriere","7":"Wort der Macht: Blindheit","8":"Wort der Macht: Betäubung","9":"Wort der Macht: Tod"},"quelle":"GRW"},"Blutes":{"art":"slots","zauber":{"1":"Magische Waffe","2":"Waffe des Glaubens","3":"Vampirgriff","4":"Göttliche Macht","5":"Dornenwand","6":"Klingenbarriere","7":"Massen-Schwere Wunden verursachen","8":"Wort der Macht: Betäubung","9":"Wort der Macht: Tod"},"quelle":"EXP","ober":"Krieges"},"Taktik":{"art":"slots","zauber":{"1":"Magische Waffe","2":"Beistand","3":"Magisches Schutzgewand","4":"Göttliche Macht","5":"Mächtiger Befehl","6":"Klingenbarriere","7":"Wort der Macht: Blindheit","8":"Mächtiger Verbündeter aus den Ebenen","9":"Wort der Macht: Tod"},"quelle":"EXP","ober":"Krieges"},"Luft":{"art":"slots","zauber":{"1":"Verhüllender Nebel","2":"Windwall","3":"Gasförmige Gestalt","4":"Luftweg","5":"Windkontrolle","6":"Kugelblitz","7":"Elementargestalt IV","8":"Wirbelwind","9":"Elementarhorde"},"quelle":"GRW"},"Windes":{"art":"slots","zauber":{"1":"Windgeflüster","2":"Windwall","3":"Gasförmige Gestalt","4":"Luftweg","5":"Windkontrolle","6":"Windwandeln","7":"Elementargestalt IV","8":"Wirbelwind","9":"Winde der Vergeltung"},"quelle":"EXP","ober":"Luft"},"Wolken":{"art":"slots","zauber":{"1":"Verhüllender Nebel","2":"Windwall","3":"Gasförmige Gestalt","4":"Fester Nebel","5":"Windkontrolle","6":"Kugelblitz","7":"Elementargestalt IV","8":"Wirbelwind","9":"Sturm der Vergeltung"},"quelle":"EXP","ober":"Luft"},"Magie":{"art":"slots","zauber":{"1":"Identifizieren","2":"Magischer Mund","3":"Magie bannen","4":"Zauberkräfte verleihen","5":"Zauberresistenz","6":"Antimagisches Feld","7":"Zauber zurückwerfen","8":"Schutz vor Zaubern","9":"Magische Auftrennung"},"quelle":"GRW"},"Arkanen":{"art":"slots","zauber":{"1":"Magische Aura","2":"Magischer Mund","3":"Magie bannen","4":"Arkanes Auge","5":"Zauberresistenz","6":"Zauber analysieren","7":"Zauber zurückwerfen","8":"Schutz vor Zaubern","9":"Magische Auftrennung"},"quelle":"EXP","ober":"Magie"},"Göttlichen":{"art":"slots","zauber":{"1":"Identifizieren","2":"Wasser weihen","3":"Magie bannen","4":"Zauberkräfte verleihen","5":"Reinigung","6":"Antimagisches Feld","7":"Auferstehung","8":"Schutz vor Zaubern","9":"Wunder"},"quelle":"EXP","ober":"Magie"},"Ordnung":{"art":"slots","zauber":{"1":"Schutz vor Chaos","2":"Waffengesinnung","3":"Schutzkreis gegen Chaos","4":"Zorn der Ordnung","5":"Chaotisches bannen","6":"Monster festhalten","7":"Diktum","8":"Schild der Ordnung","9":"Monster herbeizaubern IX"},"quelle":"GRW"},"Archonten (Ordnung)":{"art":"slots","zauber":{"1":"Göttliche Gunst","2":"Waffengesinnung","3":"Gebet","4":"Zorn der Ordnung","5":"Chaotisches bannen","6":"Verbündeter aus den Ebenen","7":"Diktum","8":"Schild der Ordnung","9":"Monster herbeizaubern IX"},"quelle":"EXP","ober":"Ordnung"},"Loyalität":{"art":"slots","zauber":{"1":"Furcht bannen","2":"Waffengesinnung","3":"Schutzkreis gegen Chaos","4":"Zorn der Ordnung","5":"Mächtiger Befehl","6":"Monster festhalten","7":"Diktum","8":"Schild der Ordnung","9":"Monster herbeizaubern IX"},"quelle":"GRW","ober":"Ordnung"},"Sklaverei":{"art":"slots","zauber":{"1":"Person bezaubern","2":"Waffengesinnung","3":"Schutzkreis gegen Chaos","4":"Zorn der Ordnung","5":"Person beherrschen","6":"Monster festhalten","7":"Diktum","8":"Magische Bande","9":"Monster herbeizaubern IX"},"quelle":"GRW","ober":"Ordnung"},"Teufel (Ordnung)":{"art":"slots","zauber":{"1":"Befehl","2":"Waffengesinnung","3":"Einflüsterung","4":"Zorn der Ordnung","5":"Chaotisches bannen","6":"Bindender Ruf","7":"Diktum","8":"Schild der Ordnung","9":"Monster herbeizaubern IX"},"quelle":"EXP","ober":"Ordnung"},"Tyrannei":{"art":"slots","zauber":{"1":"Befehl","2":"Waffengesinnung","3":"Fluch","4":"Zorn der Ordnung","5":"Chaotisches bannen","6":"Monster festhalten","7":"Symbol der Überredung","8":"Schild der Ordnung","9":"Monster herbeizaubern IX"},"quelle":"GRW","ober":"Ordnung"},"Unvermeidbaren":{"art":"slots","zauber":{"1":"Schutz vor Chaos","2":"Waffengesinnung","3":"Untote befehligen","4":"Zorn der Ordnung","5":"Mächtiger Befehl","6":"Bindender Ruf","7":"Diktum","8":"Schild der Ordnung","9":"Monster herbeizaubern IX"},"quelle":"EXP","ober":"Ordnung"},"Urteils":{"art":"slots","zauber":{"1":"Schutz vor Chaos","2":"Tadel","3":"Schutzkreis gegen Chaos","4":"Bestrafung","5":"Mal der Gerechtigkeit","6":"Monster festhalten","7":"Diktum","8":"Schild der Ordnung","9":"Monster herbeizaubern IX"},"quelle":"GRW","ober":"Ordnung"},"Pflanzen":{"art":"slots","zauber":{"1":"Verstricken","2":"Rindenhaut","3":"Pflanzenwachstum","4":"Pflanzen befehligen","5":"Dornenwand","6":"Holz zurücktreiben","7":"Pflanzen beleben","8":"Pflanzen kontrollieren","9":"Modernder Schlurfer"},"quelle":"GRW"},"Lesniks":{"art":"slots","zauber":{"1":"Baum","2":"Rindenhaut","3":"Pflanzenwachstum","4":"Pflanzen befehligen","5":"Einswerden mit der Natur","6":"Holz zurücktreiben","7":"Pflanzen beleben","8":"Pflanzen kontrollieren","9":"Modernder Schlurfer"},"quelle":"GRW","ober":"Pflanzen"},"Verwesung":{"art":"slots","zauber":{"1":"Verstricken","2":"Rindenhaut","3":"Ansteckung","4":"Vergiften","5":"Dornenwand","6":"Leid","7":"Pflanzen beleben","8":"Pflanzen kontrollieren","9":"Modernder Schlurfer"},"quelle":"EXP","ober":"Pflanzen"},"Wachstums":{"art":"slots","zauber":{"1":"Person vergrößern","2":"Rindenhaut","3":"Pflanzenwachstum","4":"Pflanzen befehligen","5":"Gerechte Macht","6":"Holz zurücktreiben","7":"Pflanzen beleben","8":"Pflanzen kontrollieren","9":"Modernder Schlurfer"},"quelle":"EXP","ober":"Pflanzen"},"Reisen":{"art":"slots","zauber":{"1":"Lange Schritte","2":"Gegenstand aufspüren","3":"Fliegen","4":"Dimensionstür","5":"Teleportieren","6":"Weg finden","7":"Mächtiges Teleportieren","8":"Äthertor","9":"Astrale Projektion"},"quelle":"GRW"},"Erforschung":{"art":"slots","zauber":{"1":"Rascher Rückzug","2":"Gegenstand aufspüren","3":"Fliegen","4":"Kreatur aufspüren","5":"Teleportieren","6":"Weg finden","7":"Mächtiges Teleportieren","8":"Äthertor","9":"Weltenwoge"},"quelle":"EXP","ober":"Reisen"},"Handels":{"art":"slots","zauber":{"1":"Schwebende Scheibe","2":"Gegenstand aufspüren","3":"Fliegen","4":"Dimensionstür","5":"Überlandflug","6":"Weg finden","7":"Mächtiges Teleportieren","8":"Äthertor","9":"Tor"},"quelle":"EXP","ober":"Reisen"},"Ruhe":{"art":"slots","zauber":{"1":"Totenwache","2":"Sanfte Ruhe","3":"Mit Toten sprechen","4":"Todesschutz","5":"Schneller Tod","6":"Tod den Untoten","7":"Zerstörung","8":"Wellen der Entkräftung","9":"Wehgeschrei der Todesfee"},"quelle":"GRW"},"Ahnen":{"art":"slots","zauber":{"1":"Totenwache","2":"Sanfte Ruhe","3":"Mit Toten sprechen","4":"Ewige Ruhe","5":"Schneller Tod","6":"Geas/Auftrag","7":"Zerstörung","8":"Wellen der Entkräftung","9":"Wehgeschrei der Todesfee"},"quelle":"EXP","ober":"Ruhe"},"Seelen":{"art":"slots","zauber":{"1":"Totenwache","2":"Sanfte Ruhe","3":"Tote beleben","4":"Todesschutz","5":"Schneller Tod","6":"Schutzhülle gegen Lebendes","7":"Zerstörung","8":"Wellen der Entkräftung","9":"Seelenfalle"},"quelle":"EXP","ober":"Ruhe"},"Runen":{"art":"slots","zauber":{"1":"Austilgen","2":"Verborgene Seite","3":"Glyphe der Abwehr","4":"Explosive Runen","5":"Schwächerer Bindender Ruf","7":"Sofortige Herbeizauberung","8":"Symbol des Todes","9":"Kreis der Teleportation"},"quelle":"GRW"},"Schutzzeichen":{"art":"slots","zauber":{"1":"Arkanes Schloss","2":"Verborgene Seite","3":"Glyphe der Abwehr","4":"Dimensionsanker","5":"Schwächerer Bindender Ruf","6":"Wächter und Hüter","7":"Sofortige Herbeizauberung","8":"Symbol des Todes","9":"Kreis der Teleportation"},"quelle":"EXP","ober":"Runen"},"Sprachen":{"art":"slots","zauber":{"1":"Sprachen verstehen","2":"Sprache weitergeben","3":"Zungen","4":"Explosive Runen","5":"Telepathisches Band","7":"Sofortige Herbeizauberung","8":"Symbol des Todes","9":"Kreis der Teleportation"},"quelle":"EXP","ober":"Runen"},"Schutzes":{"art":"slots","zauber":{"1":"Heiligtum","2":"Anderen schützen","3":"Schutz vor Energien","4":"Immunität gegen Zauber","5":"Zauberresistenz","6":"Antimagisches Feld","7":"Abstoßung","8":"Gedankenleere","9":"Regenbogensphäre"},"quelle":"GRW"},"Reinheit":{"art":"slots","zauber":{"2":"Anderen schützen","3":"Blind- oder Taubheit kurieren","4":"Immunität gegen Zauber","5":"Buße","6":"Antimagisches Feld","7":"Abstoßung","8":"Gedankenleere","9":"Regenbogensphäre"},"quelle":"EXP","ober":"Schutzes"},"Verteidigung":{"art":"slots","zauber":{"1":"Schild","2":"Rindenhaut","3":"Schutz vor Energien","4":"Immunität gegen Zauber","5":"Zauberresistenz","6":"Antimagisches Feld","7":"Angriff zurückwerfen","8":"Gedankenleere","9":"Regenbogensphäre"},"quelle":"EXP","ober":"Schutzes"},"Sonne":{"art":"slots","zauber":{"1":"Elementen trotzen","2":"Metall erhitzen","4":"Feuerschild","5":"Flammenschlag","6":"Feuersaat","7":"Sonnenstrahl","8":"Sonnenfeuer","9":"Regenbogensphäre"},"quelle":"GRW"},"Lichts":{"art":"slots","zauber":{"1":"Feenfeuer","2":"Metall erhitzen","3":"Tageslicht","4":"Feuerschild","5":"Flammenschlag","6":"Feuersaat","7":"Sonnenstrahl","8":"Sonnenfeuer","9":"Regenbogensphäre"},"quelle":"EXP","ober":"Sonne"},"Tages":{"art":"slots","zauber":{"1":"Elementen trotzen","2":"Dauerhafte Flamme","3":"Tageslicht","4":"Feuerschild","5":"Flammenschlag","6":"Feuersaat","7":"Sonnenstrahl","8":"Sonnenfeuer","9":"Regenbogensphäre"},"quelle":"EXP","ober":"Sonne"},"Stärke":{"art":"slots","zauber":{"1":"Person vergrößern","2":"Bärenstärke","3":"Magisches Schutzgewand","4":"Immunität gegen Zauber","5":"Gerechte Macht","6":"Steinhaut","7":"Zugreifende Hand","8":"Geballte Faust","9":"Zerdrückende Hand"},"quelle":"GRW"},"Entschlossenheit":{"art":"slots","zauber":{"1":"Segnen","2":"Bärenstärke","3":"Magisches Schutzgewand","4":"Immunität gegen Zauber","5":"Gerechte Macht","6":"Heldenmahl","7":"Zugreifende Hand","8":"Geballte Faust","9":"Zerdrückende Hand"},"quelle":"EXP","ober":"Stärke"},"Wildheit":{"art":"slots","zauber":{"1":"Person vergrößern","2":"Bärenstärke","3":"Wut","4":"Immunität gegen Zauber","5":"Gerechte Macht","6":"Massen-Bärenstärke","7":"Zugreifende Hand","8":"Geballte Faust","9":"Zerdrückende Hand"},"quelle":"EXP","ober":"Stärke"},"Tiere":{"art":"slots","zauber":{"1":"Tiere beruhigen","2":"Tier festhalten","3":"Tier beherrschen","4":"Verbündeten der Natur herbeizaubern IV","5":"Bestiengestalt III","6":"Schutzhülle gegen Lebendes","7":"Tierform","8":"Verbündeten der Natur herbeizaubern VIII","9":"Gestaltwandel"},"quelle":"GRW"},"Federn":{"art":"slots","zauber":{"1":"Tiere beruhigen","2":"Federfall","3":"Fliegen","4":"Verbündeten der Natur herbeizaubern IV","5":"Bestiengestalt III","6":"Massen-Fliegen","7":"Tierform","8":"Verbündeten der Natur herbeizaubern VIII","9":"Gestaltwandel"},"quelle":"EXP","ober":"Tiere"},"Felle":{"art":"slots","zauber":{"1":"Magische Fänge","2":"Tier festhalten","4":"Verbündeten der Natur herbeizaubern IV","5":"Bestiengestalt III","6":"Schutzhülle gegen Lebendes","7":"Tierform","8":"Verbündeten der Natur herbeizaubern VIII","9":"Gestaltwandel"},"quelle":"EXP","ober":"Tiere"},"Todes":{"art":"slots","zauber":{"1":"Furcht auslösen","2":"Totenglocke","3":"Tote beleben","4":"Todesschutz","5":"Schneller Tod","6":"Untote erschaffen","7":"Zerstörung","8":"Mächtigere Untote erschaffen","9":"Wehgeschrei der Todesfee"},"quelle":"GRW"},"Mordes":{"art":"slots","zauber":{"1":"Furcht auslösen","2":"Totenglocke","3":"Schärfen","4":"Todesschutz","5":"Ersticken","6":"Untote erschaffen","7":"Zerstörung","8":"Mächtigere Untote erschaffen","9":"Massen-Ersticken"},"quelle":"EXP","ober":"Todes"},"Untodes":{"art":"slots","zauber":{"1":"Furcht auslösen","2":"Ghulhand","3":"Tote beleben","4":"Entkräftung","5":"Schneller Tod","6":"Untote erschaffen","7":"Zerstörung","8":"Mächtigere Untote erschaffen","9":"Entzug von Lebenskraft"},"quelle":"EXP","ober":"Todes"},"Tricks":{"art":"slots","zauber":{"1":"Selbstverkleidung","2":"Unsichtbarkeit","3":"Unauffindbarkeit","4":"Verwirrung","5":"Falsche Erkenntnis","6":"Ablenkung","7":"Abschirmung","8":"Massenunsichtbarkeit","9":"Zeitstopp"},"quelle":"GRW"},"Diebstahls":{"art":"slots","zauber":{"1":"Selbstverkleidung","2":"Unsichtbarkeit","3":"Gegenstand aufspüren","4":"Verwirrung","5":"Falsche Erkenntnis","6":"Ablenkung","7":"Ätherischer Ausflug","8":"Massenunsichtbarkeit","9":"Zeitstopp"},"quelle":"EXP","ober":"Tricks"},"Täuschung":{"art":"slots","zauber":{"1":"Selbstverkleidung","2":"Spiegelbilder","3":"Unauffindbarkeit","4":"Verwirrung","5":"Falsche Erkenntnis","6":"Ablenkung","7":"Projiziertes Ebenbild","8":"Massenunsichtbarkeit","9":"Zeitstopp"},"quelle":"EXP","ober":"Tricks"},"Verzauberung":{"art":"slots","zauber":{"1":"Person bezaubern","2":"Gefühle besänftigen","3":"Einflüsterung","4":"Heldenmut","5":"Monster bezaubern","6":"Geas/Auftrag","7":"Wahnsinn","8":"Aufforderung","9":"Monster beherrschen"},"quelle":"GRW"},"Liebe":{"art":"slots","zauber":{"1":"Person bezaubern","2":"Fesseln","3":"Einflüsterung","4":"Heldenmut","5":"Monster bezaubern","6":"Geas/Auftrag","7":"Wahnsinn","8":"Fröhliche Gelassenheit","9":"Monster beherrschen"},"quelle":"EXP","ober":"Verzauberung"},"Lust":{"art":"slots","zauber":{"1":"Person bezaubern","2":"Hauch des Stumpfsinns","3":"Einflüsterung","4":"Verwirrung","5":"Monster bezaubern","6":"Geas/Auftrag","7":"Wahnsinn","8":"Aufforderung","9":"Monster beherrschen"},"quelle":"EXP","ober":"Verzauberung"},"Wahnsinns":{"art":"slots","zauber":{"1":"Schwächere Verwirrung","2":"Hauch des Stumpfsinns","3":"Wut","4":"Verwirrung","5":"Albtraum","6":"Tödliches Phantom","7":"Wahnsinn","8":"Schillerndes Muster","9":"Unheimliches Schicksal"},"quelle":"GRW"},"Albträume":{"art":"slots","zauber":{"1":"Schwächere Verwirrung","2":"Hauch des Stumpfsinns","3":"Wut","4":"Tödliches Phantom","5":"Albtraum","6":"Traumumhang","7":"Wahnsinn","8":"Schillerndes Muster","9":"Unheimliches Schicksal"},"quelle":"EXP","ober":"Wahnsinns"},"Irrsinns":{"art":"slots","zauber":{"1":"Schwächere Verwirrung","2":"Hauch des Stumpfsinns","3":"Wut","4":"Mondsucht","5":"Albtraum","6":"Phantomnetz","7":"Wahnsinn","8":"Schillerndes Muster","9":"Unheimliches Schicksal"},"quelle":"EXP","ober":"Wahnsinns"},"Wassers":{"art":"slots","zauber":{"1":"Verhüllender Nebel","2":"Nebelwolke","3":"Wasser atmen","4":"Wasser kontrollieren","5":"Eissturm","6":"Kältekegel","7":"Elementargestalt IV","8":"Verdorren","9":"Elementarhorde"},"quelle":"GRW"},"Eises":{"art":"slots","zauber":{"1":"Verhüllender Nebel","2":"Nebelwolke","3":"Wasser atmen","4":"Wasser kontrollieren","5":"Eissturm","6":"Kältekegel","7":"Frostsphäre","8":"Verdorren","9":"Elementarhorde"},"quelle":"EXP","ober":"Wassers"},"Flüsse":{"art":"slots","zauber":{"1":"Wasserstrahl","2":"Wellenritt","3":"Wasser atmen","4":"Wasser kontrollieren","5":"Elementargestalt II","6":"Flüssige Gestalt","7":"Elementargestalt IV","8":"Verdorren","9":"Elementarhorde"},"quelle":"GRW","ober":"Wassers"},"Meere":{"art":"slots","zauber":{"1":"Verhüllender Nebel","2":"Wellenritt","3":"Auf Wasser gehen","4":"Wasser kontrollieren","5":"Eissturm","6":"Kältekegel","7":"Elementargestalt IV","8":"Verdorren","9":"Tsunami"},"quelle":"EXP","ober":"Wassers"},"Treibguts":{"art":"slots","zauber":{"1":"Verhüllender Nebel","2":"Reparieren","3":"Wasser atmen","4":"Wasser kontrollieren","5":"Höhere Erschaffung","6":"Gegenstände beleben","7":"Elementargestalt IV","8":"Verdorren","9":"Elementarhorde"},"quelle":"GRW","ober":"Wassers"},"Wetters":{"art":"slots","zauber":{"1":"Verhüllender Nebel","2":"Nebelwolke","3":"Blitze herbeirufen","4":"Schneesturm","5":"Eissturm","6":"Windkontrolle","7":"Wetterkontrolle","8":"Wirbelwind","9":"Sturm der Vergeltung"},"quelle":"GRW"},"Jahreszeiten":{"art":"slots","zauber":{"1":"Gute Beeren","2":"Nebelwolke","3":"Blitze herbeirufen","4":"Dürre","5":"Eissturm","6":"Windkontrolle","7":"Wetterkontrolle","8":"Sonnenfeuer","9":"Sturm der Vergeltung"},"quelle":"EXP","ober":"Wetters"},"Stürme":{"art":"slots","zauber":{"1":"Verhüllender Nebel","2":"Nebelwolke","3":"Blitze herbeirufen","4":"Schneesturm","5":"Gewittersturm herbeirufen","6":"Scirocco","7":"Wetterkontrolle","8":"Wirbelwind","9":"Sturm der Vergeltung"},"quelle":"EXP","ober":"Wetters"},"Wissens":{"art":"slots","zauber":{"1":"Sprachen verstehen","2":"Gedanken wahrnehmen","3":"Mit Toten sprechen","4":"Weissagung","5":"Wahrer Blick","6":"Weg finden","7":"Sagenkunde","8":"Aufspüren","9":"Sechster Sinn"},"quelle":"GRW"},"Erinnerungen":{"art":"slots","zauber":{"1":"Sprachen verstehen","2":"Gedächtnislücke","3":"Mit Toten sprechen","4":"Weissagung","5":"Wahrer Blick","6":"Erinnerung verändern","7":"Sagenkunde","8":"Moment der Eingebung","9":"Sechster Sinn"},"quelle":"EXP","ober":"Wissens"},"Gedanken":{"art":"slots","zauber":{"1":"Sprachen verstehen","2":"Gedanken wahrnehmen","3":"Gedanken suchen","4":"Weissagung","5":"Telepathisches Band","6":"Weg finden","7":"Sagenkunde","8":"Gedankenleere","9":"Sechster Sinn"},"quelle":"EXP","ober":"Wissens"},"Zerstörung":{"art":"slots","zauber":{"1":"Zielsicherer Schlag","2":"Zerbersten","3":"Wut","4":"Kritische Wunden verursachen","5":"Brüllen","6":"Leid","7":"Auflösung","8":"Erdbeben","9":"Implosion"},"quelle":"GRW"},"Folter":{"art":"slots","zauber":{"1":"Zielsicherer Schlag","2":"Brennende Schmerzen","3":"Wut","4":"Kritische Wunden verursachen","5":"Symbol des Schmerzes","6":"Leid","7":"Auflösung","8":"Aufforderung","9":"Implosion"},"quelle":"GRW","ober":"Zerstörung"},"Katastrophen":{"art":"slots","zauber":{"1":"Zielsicherer Schlag","2":"Windstoß","3":"Blitze herbeirufen","4":"Kritische Wunden verursachen","5":"Brüllen","6":"Leid","7":"Wetterkontrolle","8":"Erdbeben","9":"Implosion"},"quelle":"EXP","ober":"Zerstörung"},"Wut":{"art":"slots","zauber":{"1":"Zielsicherer Schlag","2":"Bärenstärke","3":"Wut","4":"Kritische Wunden verursachen","5":"Brüllen","6":"Mondsucht","7":"Auflösung","8":"Erdbeben","9":"Implosion"},"quelle":"EXP","ober":"Zerstörung"}},"Druide":{"Erde":{"art":"slots","zauber":{"1":"Magischer Stein","2":"Erde und Gestein erweichen","3":"Stein formen","4":"Steindornen","5":"Steinwand","6":"Steinhaut","7":"Elementargestalt IV","8":"Erdbeben","9":"Elementarhorde"},"quelle":"GRW"},"Höhlen":{"art":"slots","zauber":{"1":"Magischer Stein","2":"Grube erschaffen","3":"Mördergrube","4":"Steindornen","5":"Steinwand","6":"Hungrige Grube","7":"Elementargestalt IV","8":"Erdbeben","9":"Elementarhorde"},"quelle":"EXP","ober":"Erde"},"Metalle":{"art":"slots","zauber":{"1":"Magischer Stein","2":"Metall erhitzen","3":"Stein formen","4":"Steindornen","5":"Steinwand","6":"Eisenwand","7":"Elementargestalt IV","8":"Eiserner Körper","9":"Elementarhorde"},"quelle":"EXP","ober":"Erde"},"Feuers":{"art":"slots","zauber":{"1":"Brennende Hände","2":"Flammen erzeugen","3":"Feuerball","4":"Feuerwand","5":"Feuerschild","6":"Feuersaat","7":"Elementargestalt IV","8":"Flammende Wolke","9":"Elementarhorde"},"quelle":"GRW"},"Asche":{"art":"slots","zauber":{"1":"Brennende Hände","2":"Flammen erzeugen","3":"Feuerball","4":"Feuerwand","5":"Feuerschild","6":"Feuersaat","7":"Auflösung","8":"Flammende Wolke","9":"Feurige Gestalt"},"quelle":"EXP","ober":"Feuers"},"Brandstiftung":{"art":"slots","zauber":{"1":"Brennende Hände","2":"Flammenkugel","3":"Feuerball","4":"Feuerwand","5":"Flammenschlag","6":"Feuersaat","7":"Spätzündender Feuerball","8":"Flammende Wolke","9":"Elementarhorde"},"quelle":"GRW","ober":"Feuers"},"Rauches":{"art":"slots","zauber":{"1":"Brennende Hände","2":"Feuerwerk","3":"Stinkende Wolke","4":"Feuerwand","5":"Feuerschild","6":"Feuersaat","7":"Elementargestalt IV","8":"Flammende Wolke","9":"Elementarhorde"},"quelle":"EXP","ober":"Feuers"},"Luft":{"art":"slots","zauber":{"1":"Verhüllender Nebel","2":"Windwall","3":"Gasförmige Gestalt","4":"Luftweg","5":"Windkontrolle","6":"Kugelblitz","7":"Elementargestalt IV","8":"Wirbelwind","9":"Elementarhorde"},"quelle":"GRW"},"Windes":{"art":"slots","zauber":{"1":"Windgeflüster","2":"Windwall","3":"Gasförmige Gestalt","4":"Luftweg","5":"Windkontrolle","6":"Windwandeln","7":"Elementargestalt IV","8":"Wirbelwind","9":"Winde der Vergeltung"},"quelle":"EXP","ober":"Luft"},"Wolken":{"art":"slots","zauber":{"1":"Verhüllender Nebel","2":"Windwall","3":"Gasförmige Gestalt","4":"Fester Nebel","5":"Windkontrolle","6":"Kugelblitz","7":"Elementargestalt IV","8":"Wirbelwind","9":"Sturm der Vergeltung"},"quelle":"EXP","ober":"Luft"},"Pflanzen":{"art":"slots","zauber":{"1":"Verstricken","2":"Rindenhaut","3":"Pflanzenwachstum","4":"Pflanzen befehligen","5":"Dornenwand","6":"Holz zurücktreiben","7":"Pflanzen beleben","8":"Pflanzen kontrollieren","9":"Modernder Schlurfer"},"quelle":"GRW"},"Lesniks":{"art":"slots","zauber":{"1":"Baum","2":"Rindenhaut","3":"Pflanzenwachstum","4":"Pflanzen befehligen","5":"Einswerden mit der Natur","6":"Holz zurücktreiben","7":"Pflanzen beleben","8":"Pflanzen kontrollieren","9":"Modernder Schlurfer"},"quelle":"GRW","ober":"Pflanzen"},"Verwesung":{"art":"slots","zauber":{"1":"Verstricken","2":"Rindenhaut","3":"Ansteckung","4":"Vergiften","5":"Dornenwand","6":"Leid","7":"Pflanzen beleben","8":"Pflanzen kontrollieren","9":"Modernder Schlurfer"},"quelle":"EXP","ober":"Pflanzen"},"Wachstums":{"art":"slots","zauber":{"1":"Person vergrößern","2":"Rindenhaut","3":"Pflanzenwachstum","4":"Pflanzen befehligen","5":"Gerechte Macht","6":"Holz zurücktreiben","7":"Pflanzen beleben","8":"Pflanzen kontrollieren","9":"Modernder Schlurfer"},"quelle":"EXP","ober":"Pflanzen"},"Tiere":{"art":"slots","zauber":{"1":"Tiere beruhigen","2":"Tier festhalten","3":"Tier beherrschen","4":"Verbündeten der Natur herbeizaubern IV","5":"Bestiengestalt III","6":"Schutzhülle gegen Lebendes","7":"Tierform","8":"Verbündeten der Natur herbeizaubern VIII","9":"Gestaltwandel"},"quelle":"GRW"},"Federn":{"art":"slots","zauber":{"1":"Tiere beruhigen","2":"Federfall","3":"Fliegen","4":"Verbündeten der Natur herbeizaubern IV","5":"Bestiengestalt III","6":"Massen-Fliegen","7":"Tierform","8":"Verbündeten der Natur herbeizaubern VIII","9":"Gestaltwandel"},"quelle":"EXP","ober":"Tiere"},"Felle":{"art":"slots","zauber":{"1":"Magische Fänge","2":"Tier festhalten","4":"Verbündeten der Natur herbeizaubern IV","5":"Bestiengestalt III","6":"Schutzhülle gegen Lebendes","7":"Tierform","8":"Verbündeten der Natur herbeizaubern VIII","9":"Gestaltwandel"},"quelle":"EXP","ober":"Tiere"},"Wassers":{"art":"slots","zauber":{"1":"Verhüllender Nebel","2":"Nebelwolke","3":"Wasser atmen","4":"Wasser kontrollieren","5":"Eissturm","6":"Kältekegel","7":"Elementargestalt IV","8":"Verdorren","9":"Elementarhorde"},"quelle":"GRW"},"Eises":{"art":"slots","zauber":{"1":"Verhüllender Nebel","2":"Nebelwolke","3":"Wasser atmen","4":"Wasser kontrollieren","5":"Eissturm","6":"Kältekegel","7":"Frostsphäre","8":"Verdorren","9":"Elementarhorde"},"quelle":"EXP","ober":"Wassers"},"Flüsse":{"art":"slots","zauber":{"1":"Wasserstrahl","2":"Wellenritt","3":"Wasser atmen","4":"Wasser kontrollieren","5":"Elementargestalt II","6":"Flüssige Gestalt","7":"Elementargestalt IV","8":"Verdorren","9":"Elementarhorde"},"quelle":"GRW","ober":"Wassers"},"Meere":{"art":"slots","zauber":{"1":"Verhüllender Nebel","2":"Wellenritt","3":"Auf Wasser gehen","4":"Wasser kontrollieren","5":"Eissturm","6":"Kältekegel","7":"Elementargestalt IV","8":"Verdorren","9":"Tsunami"},"quelle":"EXP","ober":"Wassers"},"Treibguts":{"art":"slots","zauber":{"1":"Verhüllender Nebel","2":"Reparieren","3":"Wasser atmen","4":"Wasser kontrollieren","5":"Höhere Erschaffung","6":"Gegenstände beleben","7":"Elementargestalt IV","8":"Verdorren","9":"Elementarhorde"},"quelle":"GRW","ober":"Wassers"},"Wetters":{"art":"slots","zauber":{"1":"Verhüllender Nebel","2":"Nebelwolke","3":"Blitze herbeirufen","4":"Schneesturm","5":"Eissturm","6":"Windkontrolle","7":"Wetterkontrolle","8":"Wirbelwind","9":"Sturm der Vergeltung"},"quelle":"GRW"},"Jahreszeiten":{"art":"slots","zauber":{"1":"Gute Beeren","2":"Nebelwolke","3":"Blitze herbeirufen","4":"Dürre","5":"Eissturm","6":"Windkontrolle","7":"Wetterkontrolle","8":"Sonnenfeuer","9":"Sturm der Vergeltung"},"quelle":"EXP","ober":"Wetters"},"Stürme":{"art":"slots","zauber":{"1":"Verhüllender Nebel","2":"Nebelwolke","3":"Blitze herbeirufen","4":"Schneesturm","5":"Gewittersturm herbeirufen","6":"Scirocco","7":"Wetterkontrolle","8":"Wirbelwind","9":"Sturm der Vergeltung"},"quelle":"EXP","ober":"Wetters"}},"Hexenmeister":{"Abnormale Blutlinie":{"art":"bekannt","zauber":{"1":"Person vergrößern","2":"Unsichtbares sehen","3":"Zungen","4":"Schwarze Tentakel","5":"Schwachsinn","6":"Schleier","7":"Ebenenwechsel","8":"Gedankenleere","9":"Gestaltwandel"},"quelle":"GRW"},"Mutierte Blutlinie":{"art":"bekannt","zauber":{"1":"Person vergrößern","2":"Unsichtbares sehen","3":"Zungen","4":"Schwarze Tentakel","5":"Schwachsinn","6":"Schleier","7":"Ebenenwechsel","8":"Gedankenleere","9":"Gestaltwandel"},"quelle":"ABR"},"Aquatische Blutlinie":{"art":"bekannt","zauber":{"1":"Wasserstrahl","2":"Wellenritt","3":"Wasserkugel","4":"Geysir","5":"Wasser kontrollieren","7":"Bestiengestalt IV","8":"Mantel der See","9":"Weltenwoge"},"quelle":"EXP"},"Meeresblutlinie":{"art":"bekannt","zauber":{"1":"Wasserstrahl","2":"Wellenritt","3":"Wasserkugel","4":"Geysir","5":"Wasser kontrollieren","7":"Bestiengestalt IV","8":"Mantel der See","9":"Weltenwoge"},"quelle":"ABR"},"Arkane Blutlinie":{"art":"bekannt","zauber":{"1":"Identifizieren","2":"Unsichtbarkeit","3":"Magie bannen","4":"Dimensionstür","5":"Überlandflug","6":"Wahrer Blick","7":"Mächtiges Teleportieren","8":"Wort der Macht: Betäubung","9":"Wunsch"},"quelle":"GRW"},"Blutlinie der Gelehrten":{"art":"bekannt","zauber":{"1":"Identifizieren","2":"Unsichtbarkeit","3":"Magie bannen","4":"Dimensionstür","5":"Überlandflug","6":"Wahrer Blick","7":"Mächtiges Teleportieren","8":"Wort der Macht: Betäubung","9":"Wunsch"},"quelle":"ABR"},"Arktische Blutlinie":{"art":"bekannt","zauber":{"1":"Person vergrößern","2":"Wut","3":"Elementaraura","4":"Eiswand","5":"Kältekegel","6":"Umwandlung","7":"Riesengestalt I","8":"Polarstrahl","9":"Meteoritenschwarm"},"quelle":"EXP"},"Eisige Blutlinie":{"art":"bekannt","zauber":{"1":"Person vergrößern","2":"Wut","3":"Elementaraura","4":"Eiswand","5":"Kältekegel","6":"Umwandlung","7":"Riesengestalt I","8":"Polarstrahl","9":"Meteoritenschwarm"},"quelle":"ABR"},"Dämonische Blutlinie":{"art":"bekannt","zauber":{"1":"Furcht auslösen","2":"Bärenstärke","3":"Wut","4":"Steinhaut","5":"Fortschicken","6":"Umwandlung","7":"Mächtiges Teleportieren","8":"Unheilige Aura","9":"Monster herbeizaubern IX"},"quelle":"GRW"},"Blutlinie der Brutalität":{"art":"bekannt","zauber":{"1":"Furcht auslösen","2":"Bärenstärke","3":"Wut","4":"Steinhaut","5":"Fortschicken","6":"Umwandlung","7":"Mächtiges Teleportieren","8":"Unheilige Aura","9":"Monster herbeizaubern IX"},"quelle":"ABR"},"Drachenblutlinie":{"art":"bekannt","zauber":{"1":"Magierrüstung","2":"Energien widerstehen","3":"Fliegen","4":"Furcht","5":"Zauberresistenz","6":"Drachengestalt I","7":"Drachengestalt II","8":"Drachengestalt III","9":"Wunsch"},"quelle":"GRW"},"Lindwurmblutlinie":{"art":"bekannt","zauber":{"1":"Magierrüstung","2":"Energien widerstehen","3":"Fliegen","4":"Furcht","5":"Zauberresistenz","6":"Drachengestalt I","7":"Drachengestalt II","8":"Drachengestalt III","9":"Wunsch"},"quelle":"ABR"},"Dschinn-Blutlinie":{"art":"bekannt","zauber":{"1":"Schockgriff","2":"Unsichtbarkeit","3":"Fliegen","4":"Niedere Erschaffung","5":"Überlandflug","6":"Kugelblitz","7":"Ebenenwechsel","8":"Mächtiger Bindender Ruf","9":"Wunsch"},"quelle":"ABR"},"Elementare Blutlinie":{"art":"bekannt","zauber":{"1":"Brennende Hände","2":"Sengender Strahl","3":"Schutz vor Energien","4":"Elementargestalt I","5":"Elementargestalt II","6":"Elementargestalt III","7":"Elementargestalt IV","8":"Monster herbeizaubern VII","9":"Elementarhorde"},"quelle":"GRW"},"Urzeitliche Blutlinie":{"art":"bekannt","zauber":{"1":"Brennende Hände","2":"Sengender Strahl","3":"Schutz vor Energien","4":"Elementargestalt I","5":"Elementargestalt II","6":"Elementargestalt III","7":"Elementargestalt IV","8":"Monster herbeizaubern VII","9":"Elementarhorde"},"quelle":"ABR"},"Feenblutlinie":{"art":"bekannt","zauber":{"1":"Verstricken","2":"Fürchterlicher Lachanfall","3":"Tiefschlaf","4":"Vergiften","5":"Hölzerner Weg","6":"Ablenkung","7":"Äthertor","8":"Unwiderstehlicher Tanz","9":"Gestaltwandel"},"quelle":"GRW"},"Blutlinie des Grabes":{"art":"bekannt","zauber":{"1":"Kalte Hand","2":"Falsches Leben","3":"Vampirgriff","4":"Tote beleben","5":"Wellen der Erschöpfung","6":"Tod den Untoten","7":"Finger des Todes","8":"Verdorren","9":"Entzug von Lebenskraft"},"quelle":"GRW"},"Vampirblutlinie":{"art":"bekannt","zauber":{"1":"Kalte Hand","2":"Falsches Leben","3":"Vampirgriff","4":"Tote beleben","5":"Wellen der Erschöpfung","6":"Tod den Untoten","7":"Finger des Todes","8":"Verdorren","9":"Entzug von Lebenskraft"},"quelle":"ABR"},"Himmlische Blutlinie":{"art":"bekannt","zauber":{"1":"Segnen","2":"Energien widerstehen","3":"Schutzkreis gegen Böses","4":"Fluch brechen","5":"Flammenschlag","6":"Mächtige Magie bannen","7":"Verbannung","8":"Sonnenfeuer","9":"Tor"},"quelle":"GRW"},"Blutlinie des Himmels":{"art":"bekannt","zauber":{"1":"Segnen","2":"Energien widerstehen","3":"Schutzkreis gegen Böses","4":"Fluch brechen","5":"Flammenschlag","6":"Mächtige Magie bannen","7":"Verbannung","8":"Sonnenfeuer","9":"Tor"},"quelle":"ABR"},"Ifrit-Blutlinie":{"art":"bekannt","zauber":{"1":"Person vergrößern","2":"Sengender Strahl","3":"Feuerball","4":"Feuerwand","5":"Eigenständiges Trugbild","6":"Bindender Ruf","7":"Ebenenwechsel","8":"Riesengestalt II","9":"Wunsch"},"quelle":"ABR"},"Immergrüne Blutlinie":{"art":"bekannt","zauber":{"1":"Verstricken","2":"Rindenhaut","3":"Mit Pflanzen sprechen","4":"Pflanzen befehligen","5":"Dornenwand","6":"Pflanzentor","7":"Pflanzengestalt III","8":"Pflanzen beleben","9":"Modernder Schlurfer"},"quelle":"EXP"},"Haingeborene Blutlinie":{"art":"bekannt","zauber":{"1":"Verstricken","2":"Rindenhaut","3":"Mit Pflanzen sprechen","4":"Pflanzen befehligen","5":"Dornenwand","6":"Pflanzentor","7":"Pflanzengestalt III","8":"Pflanzen beleben","9":"Modernder Schlurfer"},"quelle":"ABR"},"Blutlinie des Maestros":{"art":"bekannt","zauber":{"1":"Bauchreden","2":"Fürchterlicher Lachanfall","3":"Einflüsterung","4":"Brüllen","5":"Person beherrschen","6":"Masseneinflüsterung","7":"Wort der Macht: Blindheit","8":"Mächtiges Brüllen","9":"Wehgeschrei der Todesfee"},"quelle":"ABR"},"Mariden-Blutlinie":{"art":"bekannt","zauber":{"1":"Verhüllender Nebel","2":"Unsichtbares sehen","3":"Gasförmige Gestalt","4":"Eiswand","5":"Eigenständiges Trugbild","6":"Elementargestalt III","7":"Ebenenwechsel","8":"Polarstrahl","9":"Wunsch"},"quelle":"ABR"},"Proteanische Blutlinie":{"art":"bekannt","zauber":{"1":"Entropieschild","2":"Verschwimmen","3":"Gasförmige Gestalt","4":"Verwirrung","5":"Höhere Erschaffung","6":"Auflösung","7":"Mächtige Verwandlung","8":"Beliebiges verwandeln","9":"Gestaltwandel"},"quelle":"EXP"},"Blutlinie der Anarchie":{"art":"bekannt","zauber":{"1":"Entropieschild","2":"Verschwimmen","3":"Gasförmige Gestalt","4":"Verwirrung","5":"Höhere Erschaffung","6":"Auflösung","7":"Mächtige Verwandlung","8":"Beliebiges verwandeln","9":"Gestaltwandel"},"quelle":"ABR"},"Rakschasa-Blutlinie":{"art":"bekannt","zauber":{"1":"Person bezaubern","2":"Unsichtbarkeit","3":"Einflüsterung","4":"Ausspähung entdecken","5":"Ausspähende Augen","6":"Masseneinflüsterung","7":"Mächtige Verwandlung","8":"Gedankenleere","9":"Monster beherrschen"},"quelle":"ABR"},"Schaitan-Blutlinie":{"art":"bekannt","zauber":{"1":"Zielsicherer Schlag","2":"Glitzerstaub","3":"Mächtige Magische Waffe","4":"Steinhaut","5":"Steinwand","6":"Eisenwand","7":"Ebenenwechsel","8":"Eiserner Körper","9":"Wunsch"},"quelle":"ABR"},"Schattenblutlinie":{"art":"bekannt","zauber":{"1":"Schwächestrahl","2":"Dunkelsicht","3":"Tiefere Dunkelheit","4":"Schattenbeschwörung","5":"Schattenhervorrufung","6":"Schattenreise","7":"Wort der Macht: Blindheit","8":"Mächtige Schattenbeschwörung","9":"Schatten"},"quelle":"EXP"},"Blutlinie des Zwielichts":{"art":"bekannt","zauber":{"1":"Schwächestrahl","2":"Dunkelsicht","3":"Tiefere Dunkelheit","4":"Schattenbeschwörung","5":"Schattenhervorrufung","6":"Schattenreise","7":"Wort der Macht: Blindheit","8":"Mächtige Schattenbeschwörung","9":"Schatten"},"quelle":"ABR"},"Schicksalhafte Blutlinie":{"art":"bekannt","zauber":{"1":"Alarm","2":"Verschwimmen","3":"Schutz vor Energien","4":"Bewegungsfreiheit","5":"Verzauberung brechen","6":"Ablenkung","7":"Zauber zurückwerfen","8":"Moment der Eingebung","9":"Sechster Sinn"},"quelle":"GRW"},"Karmische Blutlinie":{"art":"bekannt","zauber":{"1":"Alarm","2":"Verschwimmen","3":"Schutz vor Energien","4":"Bewegungsfreiheit","5":"Verzauberung brechen","6":"Ablenkung","7":"Zauber zurückwerfen","8":"Moment der Eingebung","9":"Sechster Sinn"},"quelle":"ABR"},"Schlangenblutlinie":{"art":"bekannt","zauber":{"1":"Hypnose","2":"Gift verzögern","3":"Monster herbeizaubern III","4":"Vergiften","5":"Monster festhalten","6":"Masseneinflüsterung","7":"Monster herbeizaubern VII","8":"Unwiderstehlicher Tanz","9":"Monster beherrschen"},"quelle":"EXP"},"Giftige Blutlinie":{"art":"bekannt","zauber":{"1":"Hypnose","2":"Gift verzögern","3":"Monster herbeizaubern III","4":"Vergiften","5":"Monster festhalten","6":"Masseneinflüsterung","7":"Monster herbeizaubern VII","8":"Unwiderstehlicher Tanz","9":"Monster beherrschen"},"quelle":"ABR"},"Sternenblutlinie":{"art":"bekannt","zauber":{"1":"Unauffälliger Diener","2":"Glitzerstaub","3":"Flimmern","4":"Gewittersturm herbeirufen","5":"Überlandflug","6":"Abstoßung","7":"Schwerkraft umkehren","8":"Mächtige Ausspähende Augen","9":"Meteoritenschwarm"},"quelle":"EXP"},"Leereberührte Blutlinie":{"art":"bekannt","zauber":{"1":"Unauffälliger Diener","2":"Glitzerstaub","3":"Flimmern","4":"Gewittersturm herbeirufen","5":"Überlandflug","6":"Abstoßung","7":"Schwerkraft umkehren","8":"Mächtige Ausspähende Augen","9":"Meteoritenschwarm"},"quelle":"ABR"},"Sturmblutlinie":{"art":"bekannt","zauber":{"1":"Schockgriff","2":"Windstoß","3":"Blitz","4":"Brüllen","5":"Überlandflug","6":"Kugelblitz","7":"Wetterkontrolle","8":"Wirbelwind","9":"Sturm der Vergeltung"},"quelle":"EXP"},"Blutlinie des Windes":{"art":"bekannt","zauber":{"1":"Schockgriff","2":"Windstoß","3":"Blitz","4":"Brüllen","5":"Überlandflug","6":"Kugelblitz","7":"Wetterkontrolle","8":"Wirbelwind","9":"Sturm der Vergeltung"},"quelle":"ABR"},"Teuflische Blutlinie":{"art":"bekannt","zauber":{"1":"Schutz vor Gutem","2":"Sengender Strahl","3":"Einflüsterung","4":"Monster bezaubern","5":"Person beherrschen","6":"Bindender Ruf","7":"Mächtiges Teleportieren","8":"Wort der Macht: Betäubung","9":"Meteoritenschwarm"},"quelle":"GRW"},"Höllische Blutlinie":{"art":"bekannt","zauber":{"1":"Schutz vor Gutem","2":"Sengender Strahl","3":"Einflüsterung","4":"Monster bezaubern","5":"Person beherrschen","6":"Bindender Ruf","7":"Mächtiges Teleportieren","8":"Wort der Macht: Betäubung","9":"Meteoritenschwarm"},"quelle":"ABR"},"Tiefenblutlinie":{"art":"bekannt","zauber":{"1":"Rasches Graben","2":"Dunkelsicht","3":"Versanden","4":"Steinhaut","5":"Steindornen","6":"Erzählende Steine","7":"Metall oder Stein zurücktreiben","8":"Erdbeben","9":"Zerschmetternde Felsen"},"quelle":"EXP"},"Blutlinie des Gesteins":{"art":"bekannt","zauber":{"1":"Rasches Graben","2":"Dunkelsicht","3":"Versanden","4":"Steinhaut","5":"Steindornen","6":"Erzählende Steine","7":"Metall oder Stein zurücktreiben","8":"Erdbeben","9":"Zerschmetternde Felsen"},"quelle":"ABR"},"Traumblutlinie":{"art":"bekannt","zauber":{"1":"Schlaf","2":"Vorahnung","3":"Tiefschlaf","4":"Weissagung","5":"Traum","6":"Schattenreise","7":"Vision","8":"Moment der Eingebung","9":"Astrale Projektion"},"quelle":"EXP"},"Visionäre Blutlinie":{"art":"bekannt","zauber":{"1":"Schlaf","2":"Vorahnung","3":"Tiefschlaf","4":"Weissagung","5":"Traum","6":"Schattenreise","7":"Vision","8":"Moment der Eingebung","9":"Astrale Projektion"},"quelle":"ABR"},"Verfluchte Blutlinie":{"art":"bekannt","zauber":{"1":"Schwächestrahl","2":"Hauch des Stumpfsinns","3":"Entkräftender Strahl","4":"Verfluchen","5":"Schwachsinn","6":"Böser Blick","7":"Wahnsinn","8":"Dimensionsschloss","9":"Entzug von Lebenskraft"},"quelle":"ABR"}},"Hexe":{"Beweglichkeit":{"art":"bekannt","quelle":"EXP/ABR","zauber":{"1":"Springen","2":"Katzenhafte Anmut","3":"Hast","4":"Bewegungsfreiheit","5":"Verwandlung","6":"Massen-Katzenhafte Anmut","7":"Ätherischer Ausflug","8":"Tierform","9":"Gestaltwandel"}},"Seuche":{"art":"bekannt","quelle":"EXP/ABR","zauber":{"1":"Untote entdecken","2":"Untote befehligen","3":"Ansteckung","4":"Tote beleben","5":"Riesenhaftes Ungeziefer","6":"Untote erschaffen","7":"Untote Kontrollieren","8":"Mächtigere Untote erschaffen","9":"Entzug von Lebenskraft"}},"Schatten":{"art":"bekannt","quelle":"EXP/ABR","zauber":{"1":"Stilles Trugbild","2":"Dunkelheit","3":"Tiefere Dunkelheit","4":"Schattenbeschwörung","5":"Schattenhervorrufung","6":"Schattenreise","7":"Mächtige Schattenbeschwörung","8":"Mächtige Schattenhervorrufung","9":"Schatten"}},"Stärke":{"art":"bekannt","quelle":"EXP/ABR","zauber":{"1":"Göttliche Gunst","2":"Bärenstärke","3":"Mächtige Magische Waffe","4":"Göttliche Macht","5":"Gerechte Macht","6":"Massen-Bärenstärke","7":"Riesengestalt I","8":"Riesengestalt II","9":"Gestaltwandel"}},"Verwandlung":{"art":"bekannt","quelle":"EXP/ABR","zauber":{"1":"Springen","2":"Ausdauer des Ochsen","3":"Bestiengestallt I","4":"Bestiengestalt II","5":"Bestiengestalt III","6":"Drachengestalt I","7":"Drachengestalt II","8":"Drachengestalt III","9":"Gestaltwandel"}},"List":{"art":"bekannt","quelle":"EXP/ABR","zauber":{"1":"Seil beleben","2":"Spiegelbilder","3":"Mächtiges Trugbild","4":"Scheingelände","5":"Arkane Spiegelung","6":"Ablenkung","7":"Schwerkraft umkehren","8":"Abschirmung","9":"Zeitstopp"}},"Wasser":{"art":"bekannt","quelle":"EXP/ABR","zauber":{"1":"Wasser weihen","2":"Windstrom","3":"Wasser atmen","4":"Wasser kontrollieren","5":"Geysir","6":"Elementargestalt III","7":"Elementargestalt IV","8":"Mantel der See","9":"Tsunami"}},"Weisheit":{"art":"bekannt","quelle":"EXP/ABR","zauber":{"1":"Schild des Glaubens","2":"Weisheit der Eule","3":"Magisches Schutzgewand","4":"Schwächere Kugel der Unverwundbarkeit","5":"Traum","6":"Kugel der Unverwundbarkeit","7":"Zauber zurückwerfen","8":"Schutz vor Zaubern","9":"Magische Auftrennung"}},"Ahnen":{"art":"bekannt","quelle":"EXP/ABR","zauber":{"1":"Segnen","2":"Beistand","3":"Gebet","4":"Segen des Eifers","5":"Heiliges Gespräch","6":"Großer Heldenmut","7":"Zuflucht","8":"Fröhliche Gelassenheit","9":"Unheimliches Schicksal"}},"Tod":{"art":"bekannt","quelle":"EXP/ABR","zauber":{"1":"Totenwache","2":"Segen von Mut und Lebenskraft","3":"Mit Toten sprechen","4":"Ewige Ruhe","5":"Ersticken","6":"Todeskreis","7":"Finger des Todes","8":"Symbol des Todes","9":"Wort der Macht: Tod"}},"Verzauberung":{"art":"bekannt","quelle":"EXP/ABR","zauber":{"1":"Verlangen","2":"Gefühle besänftigen","3":"Abscheu","4":"Überwältigende Trauer","5":"Person beherrschen","6":"Geas/Auftrag","7":"Fröhliche Gelassenheit","8":"Aufforderung","9":"Monster beherrschen"}},"Heilung":{"art":"bekannt","quelle":"EXP/ABR","zauber":{"1":"Furcht bannen","2":"Teilweise Genesung","3":"Krankheit kurieren","4":"Genesung","5":"Reinigung","6":"Säule des Lebens","7":"Vollständige Genesung","8":"Massen-Kritische Wunden heilen","9":"Wahre Auferstehung"}},"Wahnsinn":{"art":"bekannt","quelle":"EXP/ABR","zauber":{"1":"Gedächtnislücke","2":"Fürchterlicher Lachanfall","3":"Störende Kakophonie","4":"Verwirrung","5":"Gedankennebel","6":"Zwanghafter Neid","7":"Wahnsinn","8":"Symbol des Wahnsinns","9":"Überwältigende Ehrfurcht"}},"Licht":{"art":"bekannt","quelle":"EXP/ABR","zauber":{"1":"Tanzende Laterne","2":"Dauerhafte Flamme","3":"Tageslicht","4":"Regenbogenmuster","5":"Feuerschlange","6":"Scirocco","7":"Sonnenstrahl","8":"Sonnenfeuer","9":"Feurige Gestalt"}},"Mond":{"art":"bekannt","quelle":"EXP/ABR","zauber":{"1":"Dunkelheit","2":"Dunkelsicht","3":"Weisheit der Eule","4":"Mondsucht","5":"Aspekt des Wolfes","6":"Wasser kontrollieren","7":"Mondschatten","8":"Verdorren","9":"Meteoritenschwarm"}},"Okkultes":{"art":"bekannt","quelle":"EXP/ABR","zauber":{"1":"Untote entdecken","2":"Untote befehligen","3":"Zwielichtsklinge","4":"Schwarze Tentakel","5":"Schlangenstab","6":"Untote erschaffen","7":"Wellen der Entkräftung","8":"Seelenfalle","9":"Tor"}},"Vorzeichen":{"art":"bekannt","quelle":"EXP/ABR","zauber":{"1":"Schlechtes Omen","2":"Gegenstand aufspüren","3":"Geschichte des Blutes","4":"Weissagung","5":"Kontakt zu anderen Ebenen","6":"Sagenkunde","7":"Vision","8":"Moment der Eingebung","9":"Sechster Sinn"}},"Geister":{"art":"bekannt","quelle":"EXP/ABR","zauber":{"1":"Klagelied des Geisterbanns","2":"Unsichtbarkeit","3":"Mit Toten sprechen","4":"Verbündeter des Glaubens","5":"Massen-Klagelied des Geisterbanns","6":"Schattenreise","7":"Ätherischer Ausflug","8":"Verbündeter aus den Ebenen","9":"Ätherische Gestalten"}},"Sterne":{"art":"bekannt","quelle":"EXP/ABR","zauber":{"1":"Feenfeuer","2":"Dämmerstaub","3":"Leitstern","4":"Wanderndes Sternenfunkeln","5":"Traum","6":"Traumumhang","7":"Schutzkreis der Klarheit","8":"Fröhliche Gelassenheit","9":"Astrale Projektion"}},"Zeit":{"art":"bekannt","quelle":"EXP/ABR","zauber":{"1":"Bauchreden","2":"Stille","3":"Hast","4":"Dreigestalt","5":"Teleportieren","6":"Auflösung","7":"Erzwungene Verschwendung","8":"Temporäre Stasis","9":"Zeitstopp"}},"Rache":{"art":"bekannt","quelle":"EXP/ABR","zauber":{"1":"Brennende Hände","2":"Brennender Blick","3":"Brennende Schmerzen","4":"Brüllen","5":"Symbol des Schmerzes","6":"Massen-Brennende Schmerzen","7":"Rachsüchtiges Phantom","8":"Flammende Wolke","9":"Winde der Vergeltung"}},"Winter":{"art":"bekannt","quelle":"EXP/ABR","zauber":{"1":"Schüttelfrost","2":"Energien widerstehen","3":"Eissturm","4":"Eiswand","5":"Kältekegel","6":"Frostsphäre","7":"Wetterkontrolle","8":"Polarstrahl","9":"Polarnacht"}},"Tiere":{"art":"bekannt","quelle":"EXP/ABR","zauber":{"1":"Tier bezaubern","2":"Mit Tieren sprechen","3":"Tier beherrschen","4":"Verbündeten der Natur herbeizaubern IV","5":"Tierwachstum","6":"Schutzhülle gegen Lebendes","7":"Bestiengestalt IV","8":"Tierform","9":"Verbündeten der Natur herbeizaubern IX"}},"Täuschung":{"art":"bekannt","quelle":"EXP/ABR","zauber":{"1":"Bauchreden","2":"Unsichtbarkeit","3":"Flimmern","4":"Verwirrung","5":"Wände passieren","6":"Vorbestimmtes Trugbild","7":"Massenunsichtbarkeit","8":"Schillerndes Muster","9":"Zeitstopp"}},"Elemente":{"art":"bekannt","quelle":"EXP/ABR","zauber":{"1":"Schockgriff","2":"Flammenkugel","3":"Feuerball","4":"Eiswand","5":"Flammenschlag","6":"Frostsphäre","7":"Strudel","8":"Feuersturm","9":"Meteoritenschwarm"}}},"Mystiker":{"Kampf":{"art":"bekannt","quelle":"EXP","zauber":{"1":"Person vergrößern","2":"Nebelwolke","3":"Magisches Schutzgewand","4":"Feuerwand","5":"Gerechte Macht","6":"Massen-Bärenstärke","7":"Wetterkontrolle","8":"Erdbeben","9":"Sturm der Vergeltung"}},"Knochen":{"art":"bekannt","quelle":"EXP","zauber":{"1":"Furcht auslösen","2":"Falsches Leben","3":"Tote beleben","4":"Furcht","5":"Schneller Tod","6":"Todeskreis","7":"Untote Kontrollieren","8":"Verdorren","9":"Wehgeschrei der Todesfee"}},"Flammen":{"art":"bekannt","quelle":"EXP","zauber":{"1":"Brennende Hände","2":"Energien widerstehen","3":"Feuerball","4":"Feuerwand","5":"Monster herbeizaubern V","6":"Feuersaat","7":"Feuersturm","8":"Flammende Wolke","9":"Feurige Gestalt"}},"Himmel":{"art":"bekannt","quelle":"EXP","zauber":{"1":"Sprühende Farben","2":"Hypnotisches Muster","3":"Tageslicht","4":"Regenbogenmuster","5":"Überlandflug","6":"Kugelblitz","7":"Regenbogenspiel","8":"Sonnenfeuer","9":"Meteoritenschwarm"}},"Wissen":{"art":"bekannt","quelle":"EXP","zauber":{"1":"Sprachen verstehen","2":"Gedanken wahrnehmen","3":"Gegenstand aufspüren","4":"Sagenkunde","5":"Kontakt zu anderen Ebenen","6":"Wahrer Blick","7":"Vision","8":"Moment der Eingebung","9":"Zeitstopp"}},"Natur":{"art":"bekannt","quelle":"EXP","zauber":{"1":"Tier bezaubern","2":"Rindenhaut","3":"Mit Pflanzen sprechen","4":"Hain der Erholung","5":"Erwecken","6":"Erzählende Steine","7":"Kriechender Tod","8":"Tierform","9":"Weltenwoge"}},"Stein":{"art":"bekannt","quelle":"EXP","zauber":{"1":"Magischer Stein","2":"Steinschlag","3":"Mit Stein verschmelzen","4":"Stein formen","5":"Steinhaut","6":"Steinwand","7":"Statue","8":"Erdbeben","9":"Zerschmetternde Felsen"}},"Wellen":{"art":"bekannt","quelle":"EXP","zauber":{"1":"Hauch der See","2":"Windstrom","3":"Wasser atmen","4":"Wasser kontrollieren","5":"Geysir","6":"Flüssige Gestalt","7":"Strudel","8":"Mantel der See","9":"Tsunami"}}}};
  const STANDARD={Alchemist:["IN","vorbereitet"],Antipaladin:["CH","vorbereitet"],Arkanist:["IN","vorbereitet"],Barde:["CH","spontan"],Blutwüter:["CH","spontan"],Druide:["WE","vorbereitet"],Ermittler:["IN","vorbereitet"],Hexe:["IN","vorbereitet"],Hexenmeister:["CH","spontan"],Inquisitor:["WE","spontan"],Jäger:["WE","spontan"],Kampfmagus:["IN","vorbereitet"],Kleriker:["WE","vorbereitet"],Kriegspriester:["WE","vorbereitet"],Magier:["IN","vorbereitet"],Mystiker:["CH","spontan"],Paladin:["CH","vorbereitet"],Paktmagier:["CH","spontan"],Schamane:["WE","vorbereitet"],Skalde:["CH","spontan"],Waldläufer:["WE","vorbereitet"]};
  // Klassenstufe, auf der der jeweilige Zaubergrad erstmals verfügbar wird.
  const GRAD_START={
    voll:{0:1,1:1,2:3,3:5,4:7,5:9,6:11,7:13,8:15,9:17},
    spontan9:{0:1,1:1,2:4,3:6,4:8,5:10,6:12,7:14,8:16,9:18},
    sechs:{0:1,1:1,2:4,3:7,4:10,5:13,6:16},
    vier:{1:4,2:7,3:10,4:13}
  };
  const KLASSEN_PROGRESSION={Alchemist:"sechs",Antipaladin:"vier",Arkanist:"voll",Barde:"sechs",Blutwüter:"vier",Druide:"voll",Ermittler:"sechs",Hexe:"voll",Hexenmeister:"spontan9",Inquisitor:"sechs",Jäger:"sechs",Kampfmagus:"sechs",Kleriker:"voll",Kriegspriester:"sechs",Magier:"voll",Mystiker:"spontan9",Paladin:"vier",Paktmagier:"sechs",Schamane:"voll",Skalde:"sechs",Waldläufer:"vier"};

  let kompakteZauberliste=false,zauberVerwaltungOffen=false;
  let basisDaten=null,daten={zauber:[]},klasseAktiv="",suche="",offeneGrade=new Set(),editorId=null,editorStandard=false,metamagieOffen=false,fokusOffen=false,faehigkeitenOffen=false,offeneKlassen=new Set();

  const METAMAGIE=[
    {id:"ausdehnen",name:"Zauber ausdehnen",quelle:"GRW",slot:1,typ:"dauer",faktor:2,hinweis:"Verdoppelt die Wirkungsdauer."},
    {id:"gestenlos",name:"Gestenlos zaubern",quelle:"GRW",slot:1,typ:"komponenten",hinweis:"Somatische Komponente entfällt."},
    {id:"lautlos",name:"Lautlos zaubern",quelle:"GRW",slot:1,typ:"komponenten",hinweis:"Verbale Komponente entfällt."},
    {id:"reichweite",name:"Zauberreichweite erhöhen",quelle:"GRW",slot:1,typ:"reichweite",faktor:2,hinweis:"Verdoppelt berechenbare Reichweiten."},
    {id:"verstarken",name:"Zauber verstärken",quelle:"GRW",slot:2,typ:"sonder",hinweis:"Variable numerische Wirkungen werden um 50 % verstärkt."},
    {id:"maximieren",name:"Zaubereffekt maximieren",quelle:"GRW",slot:3,typ:"sonder",hinweis:"Variable numerische Wirkungen werden maximiert."},
    {id:"bereich",name:"Zauberbereich erweitern",quelle:"GRW",slot:3,typ:"sonder",hinweis:"Verdoppelt geeignete Flächenmaße."},
    {id:"schnell",name:"Schnell zaubern",quelle:"GRW",slot:4,typ:"sonder",hinweis:"Verändert den Zeitaufwand des Zaubers."},
    {id:"erhohen",name:"Zaubergrad erhöhen",quelle:"GRW",slot:"variabel",typ:"hoehen",hinweis:"Erhöht tatsächlichen Zaubergrad und damit u. a. den SG."},
    {id:"benommen",name:"Benommen machender Zauber",quelle:"EXP",slot:3,typ:"sonder",hinweis:"Schadenszauber können das Ziel zusätzlich benommen machen."},
    {id:"elementar",name:"Elementarer Zauber",quelle:"EXP",slot:1,typ:"sonder",hinweis:"Kann die Energieart eines geeigneten Zaubers ändern."},
    {id:"intensiviert",name:"Intensivierter Zauber",quelle:"EXP",slot:1,typ:"sonder",hinweis:"Erhöht bei geeigneten Zaubern die ZS-Obergrenze für Schadenswürfel."},
    {id:"nachhaltig",name:"Nachhaltiger Zauber",quelle:"EXP",slot:2,typ:"sonder",hinweis:"Erzwingt bei geeigneten Zaubern einen zweiten Rettungswurf."},
    {id:"selektiv",name:"Selektiver Zauber",quelle:"EXP",slot:1,typ:"sonder",hinweis:"Kann ausgewählte Kreaturen aus Flächeneffekten ausnehmen."},
    {id:"widerstand",name:"Zauberresistenz durchdringen",quelle:"ABR",slot:1,typ:"zr",hinweis:"Erleichtert das Überwinden von Zauberresistenz bei diesem Zauber."},
    {id:"echo",name:"Echozauber",quelle:"ABR",slot:3,typ:"sonder",hinweis:"Der Zauber kann ein weiteres Mal genutzt werden."},
    {id:"eisig",name:"Eisiger Zauber",quelle:"ABR",slot:1,typ:"sonder",hinweis:"Kältezauber können das Ziel zusätzlich verstricken."},
    {id:"umstossend",name:"Umstoßender Zauber",quelle:"ABR",slot:1,typ:"sonder",hinweis:"Machtzauber können einen Zu-Fall-Bringen-Versuch auslösen."},
    {id:"threnodisch",name:"Threnodischer Zauber",quelle:"ABR",slot:2,typ:"sonder",hinweis:"Bestimmte geistesbeeinflussende Zauber können Untote betreffen."}
  ];
  const esc=s=>String(s??"").replace(/[&<>\"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
  const ch=()=>typeof aktiverCharakter==="function"?aktiverCharakter():null;
  const readJson=(key,standard)=>{try{const v=JSON.parse(localStorage.getItem(key)||"null");return v??standard}catch{return standard}};
  const writeJson=(key,v)=>localStorage.setItem(key,JSON.stringify(v));
  function adminAktiv(){return typeof istAdminEntsperrt==="function"?!!istAdminEntsperrt():false}
  function zauberKlassen(c){return (c?.klassen||[]).filter(k=>ZAUBERKLASSEN.has(k.name));}
  function config(c,name){
    c.zauberklassen=c.zauberklassen&&typeof c.zauberklassen==="object"?c.zauberklassen:{};
    const d=STANDARD[name]||["IN","vorbereitet"], klassenstufe=Number((c.klassen||[]).find(k=>k.name===name)?.stufe||0);
    const cfg=c.zauberklassen[name]||(c.zauberklassen[name]={
      attribut:d[0],art:d[1],zs:klassenstufe,zsAuto:true,letzteKlassenstufe:klassenstufe,
      konzBonus:0,zrBonus:0,sgBonus:0,aktiveGrade:[],gradeAuto:true,slots:{},gelernt:{},vorbereitet:{},vorbereitungen:[],nurGelernt:{},verbraucht:{}
    });
    cfg.bonus=cfg.bonus&&typeof cfg.bonus==="object"?cfg.bonus:{quelle:"",art:"bekannt",zauber:{},verbraucht:{}};
    cfg.bonus.zauber=cfg.bonus.zauber&&typeof cfg.bonus.zauber==="object"?cfg.bonus.zauber:{};
    cfg.bonus.verbraucht=cfg.bonus.verbraucht&&typeof cfg.bonus.verbraucht==="object"?cfg.bonus.verbraucht:{};
    cfg.fokus=cfg.fokus&&typeof cfg.fokus==="object"?cfg.fokus:{max:0,verbraucht:0};
    cfg.fokus.max=Math.max(0,Math.min(99,Math.trunc(Number(cfg.fokus.max)||0)));
    cfg.fokus.verbraucht=Math.max(0,Math.min(cfg.fokus.max,Math.trunc(Number(cfg.fokus.verbraucht)||0)));
    cfg.slots=cfg.slots&&typeof cfg.slots==="object"?cfg.slots:{};
    cfg.gelernt=cfg.gelernt&&typeof cfg.gelernt==="object"?cfg.gelernt:{};
    cfg.vorbereitet=cfg.vorbereitet&&typeof cfg.vorbereitet==="object"?cfg.vorbereitet:{};
    cfg.vorbereitungen=Array.isArray(cfg.vorbereitungen)?cfg.vorbereitungen:[];
    if(!cfg.vorbereitungenMigriert5510){for(const [g,o] of Object.entries(cfg.vorbereitet||{})){if(!o||typeof o!=="object")continue;for(const [zid,n0] of Object.entries(o)){const n=Math.max(0,Math.trunc(Number(n0)||0));for(let i=0;i<n;i++)cfg.vorbereitungen.push({id:"m"+Date.now().toString(36)+g+i+Math.random().toString(36).slice(2,5),zid:String(zid),basisGrad:Number(g),slotGrad:Number(g),meta:[]})}}cfg.vorbereitungenMigriert5510=true;}
    if(typeof cfg.gradeAuto!=="boolean") cfg.gradeAuto=cfg.aktiveGrade.length===0;
    cfg.nurGelernt=cfg.nurGelernt&&typeof cfg.nurGelernt==="object"?cfg.nurGelernt:{};
    cfg.verbraucht=cfg.verbraucht&&typeof cfg.verbraucht==="object"?cfg.verbraucht:{};
    if(!Array.isArray(cfg.aktiveGrade)) cfg.aktiveGrade=[];
    cfg.aktiveGrade=[...new Set(cfg.aktiveGrade.map(Number).filter(g=>Number.isInteger(g)&&g>=0&&g<=9))].sort((a,b)=>a-b);
    if(typeof cfg.zsAuto!=="boolean") cfg.zsAuto=Number(cfg.zs||0)===Number(cfg.letzteKlassenstufe??klassenstufe);
    const vorher=Number(cfg.letzteKlassenstufe??klassenstufe);
    if(cfg.zsAuto || Number(cfg.zs||0)===vorher) cfg.zs=klassenstufe;
    cfg.letzteKlassenstufe=klassenstufe;
    return cfg;
  }
  function save(){if(typeof speichereCharaktere==="function")speichereCharaktere();}
  function mod(c,key){return typeof attributModifikator==="function"?Number(attributModifikator(c,key)||0):0;}
  function attrWert(c,key){return typeof attributAktuellerWert==="function"?Number(attributAktuellerWert(c,key)||0):Number(c?.attribute?.[key]||10);}
  function maxGrad(c,x){return Math.max(-1,Math.min(9,Math.floor(attrWert(c,x.attribut)-10)));}
  function klassenMaxGrad(k){const typ=KLASSEN_PROGRESSION[k.name],t=GRAD_START[typ]||{},st=Number(k.stufe||0);let max=-1;for(const [g,start] of Object.entries(t))if(st>=start)max=Math.max(max,Number(g));return max;}
  function autoGrade(k,x,c){const max=Math.min(klassenMaxGrad(k),maxGrad(c,x));return Array.from({length:Math.max(0,max+1)},(_,g)=>g).filter(g=>gradVorhanden(k,g)||bonusEintraege(k,x).some(e=>e.g===g));}
  function effektiveGrade(k,x,c){if(x.gradeAuto){x.aktiveGrade=autoGrade(k,x,c)}const max=Math.min(klassenMaxGrad(k),maxGrad(c,x));return x.aktiveGrade.filter(g=>g<=max);}
  function hoechsterGrad(k,x,c){const a=effektiveGrade(k,x,c);return a.length?Math.max(...a):-1;}
  function ids(x,g){const a=x.gelernt[g];return Array.isArray(a)?a:[]}
  function prep(x,g){const o=x.vorbereitet[g];return o&&typeof o==="object"?o:{}}
  function slotMax(x,g){return Math.max(0,Math.trunc(Number(x.slots[g])||0))}
  function prepAnzahl(x,g){return Object.values(prep(x,g)).reduce((a,b)=>a+Math.max(0,Math.trunc(Number(b)||0)),0)}
  function prepInstanzen(x){return Array.isArray(x.vorbereitungen)?x.vorbereitungen:[];}
  function prepSlotAnzahl(x,g){return prepInstanzen(x).filter(v=>Number(v.slotGrad)===Number(g)).length;}
  function prepZauberAnzahl(x,zid){return prepInstanzen(x).filter(v=>String(v.zid)===String(zid)).length;}
  function prepVariantenText(x,zid){const a=prepInstanzen(x).filter(v=>String(v.zid)===String(zid));if(!a.length)return "";const gruppen={};for(const v of a){const defs=metaDefs(v.meta||[]),n=defs.length?defs.map(m=>m.name.replace(/^Zauber /,"").replace(/ zaubern$/,"")).join(" + "):"normal";const key=`${n}|${v.slotGrad}`;gruppen[key]=(gruppen[key]||0)+1}return Object.entries(gruppen).map(([key,n])=>{const [name,sg]=key.split("|");return `${n}× ${name} (Slot ${sg})`}).join(" · ");}
  function prepHinzufuegen(x,z,g,meta){const defs=metaDefs(meta),slotGrad=metaSlotGrad(g,defs);if(slotGrad>9||prepSlotAnzahl(x,slotGrad)>=slotMax(x,slotGrad))return false;x.vorbereitungen.push({id:"p"+Date.now().toString(36)+Math.random().toString(36).slice(2,6),zid:String(z.id),basisGrad:Number(g),slotGrad,meta:[...meta]});return true;}
  function prepEntfernen(x,zid){for(let i=x.vorbereitungen.length-1;i>=0;i--)if(String(x.vorbereitungen[i].zid)===String(zid)){x.vorbereitungen.splice(i,1);return true}return false;}
  function verbraucht(x,g){return Math.max(0,Math.min(slotMax(x,g),Math.trunc(Number(x.verbraucht[g])||0)))}
  function fmt(n){return n>0?`+${n}`:String(n)}
  function einheit(){return localStorage.getItem(EINHEIT_KEY)||"m"}
  function runde(n){n=Math.round(n*100)/100;return Number.isInteger(n)?String(n):String(n).replace(".",",")}
  function reichweiteMeter(text,zs){let t=String(text||"").replace(/,/g,".");if(!t)return null;if(/berührung|du|persönlich|unbegrenzt/i.test(t))return null;let m=t.match(/(\d+(?:\.\d+)?)m(?:\+(\d+(?:\.\d+)?)m\/(\d*)St)?/i);if(!m)return null;let wert=Number(m[1]);if(m[2])wert+=Number(m[2])*Math.floor(zs/Math.max(1,Number(m[3]||1)));return wert;}
  function reichweiteText(text,zs){const m=reichweiteMeter(text,zs);if(m===null)return text||"–";const e=einheit();if(e==="ft")return `${runde(m/0.3)} ft`;if(e==="feld")return `${runde(m/1.5)} Felder`;return `${runde(m)} m`;}
  // Entfernungen in Wirkungsbereich und Ziel unabhängig vom Reichweiten-Rechner umrechnen.
  // Nur explizite Maße ändern; Regeln, Formeln und "siehe Text" bleiben erhalten.
  function massangabenText(text){
    const original=String(text??"").trim();
    if(!original)return "-";
    const e=einheit();
    if(e==="m")return original;
    return original.replace(/(^|[^\p{L}\p{N}])([0-9]+(?:[.,][0-9]+)?)\s*(m|meter|metern|ft|feet|fuß)(?=$|[^\p{L}])/giu,(match,prefix,num,unit)=>{
      const zahl=Number(num.replace(",","."));
      const meter=/^(m|meter|metern)$/i.test(unit)?zahl:zahl*0.3;
      const umgerechnet=e==="ft"?`${runde(meter/0.3)} ft`:`${runde(meter/1.5)} Felder`;
      return prefix+umgerechnet;
    });
  }
  function normZauber(z){const klassen=z?.klassen&&typeof z.klassen==="object"?z.klassen:{};return {...z,id:String(z.id||("u"+Date.now().toString(36)+Math.random().toString(36).slice(2,7))),name:String(z.name||"").trim(),name_en:String(z.name_en||"").trim(),regelwerk_en:String(z.regelwerk_en||""),seite_en:z.seite_en??null,schule:String(z.schule||""),beschreibung:String(z.beschreibung||""),zeitaufwand:String(z.zeitaufwand||""),komponenten:String(z.komponenten||""),reichweite:String(z.reichweite||""),wirkungsbereich:String(z.wirkungsbereich||""),ziel:String(z.ziel||""),dauer:String(z.dauer||""),rettungswurf:String(z.rettungswurf||""),zauberresistenz:z.zauberresistenz??"",regelwerk:String(z.regelwerk||""),seite:z.seite===""||z.seite==null?"":Number(z.seite),klassen};}
  // Startwerte für Altinstallationen. Im Zauberdatensatz gespeicherte Werte haben Vorrang.
  const bisherigeZauberwirkungen = {
  "z38": {
    "id": "standard-admin-19bb9efe-70be-40bf-b98c-515efcd374e7",
    "name": "Andere Schützen",
    "kategorie": "Zauber",
    "aktiv": false,
    "beschreibung": "ANDEREN SCHÜTZEN\nSchule: Bannzauber; Grad: KLE 2, PAL 2\nZeitaufwand: 1 Standard-Aktion\nKomponenten: V, G, F (ein Paar Platinringe im Wert von 50 GM, \ndie von dir und dem Ziel getragen werden müssen)\nReichweite: Nah (7,50 m + 1,50 m/2 Stufen)\nZiel: Eine Kreatur\nWirkungsdauer: 1 Stunde/Stufe (A)\nRettungswurf: Willen, keine Wirkung (harmlos); Zauberresistenz: \nJa (harmlos) \nDer Zauber schützt das Ziel und erschafft ein mystisches Band \nzwischen dem Geschützten und dir, so dass einige seiner \nWunden auf dich übertragen werden. Das Ziel erhält einen \nAblenkungsbonus von +1 auf seine RK und einen Resistenzbonus \nvon +1 für Rettungswürfe. Es nimmt außerdem nur den halben \nSchaden von  Wunden und Angriffen (auch von Schaden, der durch \nbesondere Fähigkeiten verursacht wird), die Trefferpunktschaden \nverursachen. Die andere Hälfte des Schadens erleidest du. Andere \nFormen von Schaden, die nicht die Trefferpunkte betreffen, wie etwa \nBezauberungseffekte, temporärer Attributsschaden, Stufenentzug \nund Todeseffekte werden nicht geteilt. Verliert der Geschützte \nTrefferpunkte, weil seine Konstitution sinkt, wird dies nicht unter \neuch beiden aufgeteilt, da es sich nicht um Trefferpunkteschaden \nhandelt. Endet der Zauber, wird der Schaden nicht mehr zwischen \neuch aufgeteilt, allerdings wird bereits aufgeteilter Schaden auch \nnicht wieder zurückgelenkt. \nBewegt sich einer von euch beiden außerhalb der Reichweite des \nanderen, endet der Zauber.",
    "quelle": "GRW S. 243",
    "angriffZuweisbar": false,
    "nutzerBonus": {
      "aktiv": false,
      "min": 1,
      "max": 20,
      "standard": 1
    },
    "stufenlogik": {
      "aktiv": false,
      "bezug": "charakter",
      "klasse": "",
      "bereiche": []
    },
    "boni": [
      {
        "ziel": "Rüstungsklasse",
        "bonusart": "Ablenkung",
        "wert": 1,
        "wertQuelle": "fest",
        "attributQuelle": "CH",
        "klassenQuelle": "",
        "stufenFaktor": 1,
        "wirktGegenKoerperloseBeruehrung": false
      },
      {
        "ziel": "RW-Reflex",
        "bonusart": "Resistenz",
        "wert": 1,
        "wertQuelle": "fest",
        "attributQuelle": "CH",
        "klassenQuelle": "",
        "stufenFaktor": 1,
        "wirktGegenKoerperloseBeruehrung": false
      },
      {
        "ziel": "RW-Wille",
        "bonusart": "Resistenz",
        "wert": 1,
        "wertQuelle": "fest",
        "attributQuelle": "CH",
        "klassenQuelle": "",
        "stufenFaktor": 1,
        "wirktGegenKoerperloseBeruehrung": false
      },
      {
        "ziel": "RW-Zähigkeit",
        "bonusart": "Resistenz",
        "wert": 1,
        "wertQuelle": "fest",
        "attributQuelle": "CH",
        "klassenQuelle": "",
        "stufenFaktor": 1,
        "wirktGegenKoerperloseBeruehrung": false
      }
    ],
    "gebiet": "selbst",
    "dauer": "1 Std./Stufe"
  },
  "z108": {
    "id": "standard-admin-b202a69e-2c47-4ab0-a310-934466466df9",
    "name": "Ausdauer des Ochsen (+4 KO)",
    "kategorie": "Zauber",
    "aktiv": false,
    "beschreibung": "AUSDAUER DES OCHSEN\nSchule: Verwandlung; Grad: KLE 2, DRU 2, WAL 2, HXM/MAG 2\nZeitaufwand: 1 Standard-Aktion\nKomponenten: V, G, M/GF (ein paar Haare oder ein wenig Dung \neines Ochsen)\nReichweite: Berührung\nZiel: Berührte Kreatur\nWirkungsdauer: 1 Min./Stufe\nRettungswurf: Willen, keine Wirkung (harmlos);  \nZauberresistenz: Ja \nDie betroffene Kreatur erhält eine erhöhte Lebenskraft und \nAusdauer. Der Zauber gewährt ihr einen Verbesserungsbonus \nvon +4 auf Konstitution, der auch die üblichen Vorteile auf die \nTrefferpunkte, den Zähigkeitswurf, Konstitutionswürfe usw. \nverleiht.\nTrefferpunkte, die durch diesen zeitweiligen Anstieg der \nKonstitution gewonnen wurden, gelten nicht als temporäre \nTrefferpunkte. Sie verschwinden, wenn der Konstitutionswert des \nZiels wieder auf den normalen Wert sinkt. Sie gehen nicht wie \ntemporäre Trefferpunkte zuerst verloren.",
    "quelle": "GRW S.247",
    "angriffZuweisbar": false,
    "nutzerBonus": {
      "aktiv": false,
      "min": 1,
      "max": 20,
      "standard": 1
    },
    "stufenlogik": {
      "aktiv": false,
      "bezug": "charakter",
      "klasse": "",
      "bereiche": []
    },
    "boni": [
      {
        "ziel": "Attribut KO",
        "bonusart": "Verbesserung",
        "wert": 4,
        "wertQuelle": "fest",
        "attributQuelle": "CH",
        "klassenQuelle": "",
        "stufenFaktor": 1,
        "wirktGegenKoerperloseBeruehrung": false
      }
    ],
    "gebiet": "",
    "dauer": "1 Min./Stufe"
  },
  "z119": {
    "id": 1,
    "name": "Bärenstärke",
    "kategorie": "Zauber",
    "aktiv": false,
    "beschreibung": "BÄRENSTÄRKE\n\nSchule: Verwandlung; Grad: KLE 2, DRU 2, PAL 2, HXM/MAG 2\nZeitaufwand: 1 Standard-Aktion\nKomponenten: V, G, M/GF (ein paar Haare oder ein wenig Dung \nvon einem Bären)\nReichweite: Berührung\nZiel: Berührte Kreatur\nWirkungsdauer: 1 Min./Stufe\nRettungswurf: Willen, keine Wirkung (harmlos);  \nZauberresistenz: Ja (harmlos) \n\nDas Ziel wird stärker. Der Zauber verleiht einen Verbesserungsbonus \nvon +4 auf Stärke, was auch die üblichen Vorteile für Nahkampf-\nangriffe, Schadenswürfe im Nahkampf und andere Verwendungen \ndes Stärkemodifikators mit sich bringt.",
    "quelle": "GRW S.249",
    "angriffZuweisbar": false,
    "nutzerBonus": {
      "aktiv": false,
      "min": 1,
      "max": 20,
      "standard": 1
    },
    "stufenlogik": {
      "aktiv": false,
      "bezug": "charakter",
      "klasse": "",
      "bereiche": []
    },
    "boni": [
      {
        "ziel": "Attribut ST",
        "bonusart": "Verbesserung",
        "wert": 4,
        "wertQuelle": "fest",
        "attributQuelle": "CH",
        "klassenQuelle": "",
        "stufenFaktor": 1,
        "wirktGegenKoerperloseBeruehrung": false
      }
    ],
    "gebiet": "",
    "dauer": "1 Min./Stufe"
  },
  "z132": {
    "id": "standard-admin-44c61dea-9fd7-47d5-bcdc-df1e125220e4",
    "name": "Beistand",
    "kategorie": "Zauber",
    "aktiv": false,
    "beschreibung": "BEISTAND\nSchule: Verzauberung (Zwang) [Geistesbeeinflussung]; Grad: KLE 2\nZeitaufwand: 1 Standard-Aktion\nKomponenten: V, G, GF\nReichweite: Berührung\nZiel: Berührte lebende Kreatur\nWirkungsdauer: 1 Min./Stufe\nRettungswurf: Nein; Zauberresistenz: Ja (harmlos)\nBeistand verleiht dem Ziel einen Moralbonus von +1 auf Angriffs-\nwürfe und Rettungswürfe gegen Furchteffekte, so wie eine Anzahl \ntemporärer Trefferpunkte, die 1W8 + deiner Zauberstufe entspricht \n(bis zu einem Maximum von 1W8+10 temporären Trefferpunkten \nauf der 10. Zauberstufe).",
    "quelle": "GRW S. 251",
    "angriffZuweisbar": false,
    "nutzerBonus": {
      "aktiv": false,
      "min": 1,
      "max": 20,
      "standard": 1
    },
    "stufenlogik": {
      "aktiv": false,
      "bezug": "charakter",
      "klasse": "",
      "bereiche": []
    },
    "boni": [
      {
        "ziel": "Angriff Nah",
        "bonusart": "Moral",
        "wert": 1,
        "wertQuelle": "fest",
        "attributQuelle": "CH",
        "klassenQuelle": "",
        "stufenFaktor": 1,
        "wirktGegenKoerperloseBeruehrung": false
      },
      {
        "ziel": "RW-Furcht",
        "bonusart": "Moral",
        "wert": 1,
        "wertQuelle": "fest",
        "attributQuelle": "CH",
        "klassenQuelle": "",
        "stufenFaktor": 1,
        "wirktGegenKoerperloseBeruehrung": false
      }
    ],
    "gebiet": "Berührung",
    "dauer": "1 Min./Stufe"
  },
  "z503": {
    "id": 2,
    "name": "Gebet",
    "kategorie": "Zauber",
    "aktiv": false,
    "beschreibung": "GEBET\n\nSchule: Verzauberung (Zwang) [Geistesbeeinflussung];  \nGrad: KLE 3, PAL 3\nZeitaufwand: 1 Standard-Aktion\nKomponenten: V, G, GF\nReichweite: 12 m\nWirkungsbereich: Alle Verbündeten und Feinde in einem  \nExplosionsradius von 12 m mit dir im Zentrum\nWirkungsdauer: 1 Runde/Stufe\nRettungswurf: Nein; Zauberresistenz: Ja\n\nDu verschaffst dir und deinen Verbündeten das besondere \nWohlwollen deiner Gottheit und strafst deine Feinde mit der \nMissgunst jener Gottheit. Du und alle deine Verbündeten erhalten \neinen Glücksbonus von +1 auf Angriffs-, Waffenschadens-, \nRettungs- und Fertigkeitswürfe. Deine Feinde erhalten einen \nMalus von – 1 auf dieselben Würfe.",
    "quelle": "GRW S. 279",
    "angriffZuweisbar": false,
    "nutzerBonus": {
      "aktiv": false,
      "min": 1,
      "max": 20,
      "standard": 1
    },
    "stufenlogik": {
      "aktiv": false,
      "bezug": "charakter",
      "klasse": "",
      "bereiche": []
    },
    "boni": [
      {
        "ziel": "Angriff Nah",
        "bonusart": "Glück",
        "wert": 1,
        "wertQuelle": "fest",
        "attributQuelle": "CH",
        "klassenQuelle": "",
        "stufenFaktor": 1,
        "wirktGegenKoerperloseBeruehrung": false
      },
      {
        "ziel": "Angriff Fern",
        "bonusart": "Glück",
        "wert": 1,
        "wertQuelle": "fest",
        "attributQuelle": "CH",
        "klassenQuelle": "",
        "stufenFaktor": 1,
        "wirktGegenKoerperloseBeruehrung": false
      },
      {
        "ziel": "RW-Reflex",
        "bonusart": "Glück",
        "wert": 1,
        "wertQuelle": "fest",
        "attributQuelle": "CH",
        "klassenQuelle": "",
        "stufenFaktor": 1,
        "wirktGegenKoerperloseBeruehrung": false
      },
      {
        "ziel": "RW-Wille",
        "bonusart": "Glück",
        "wert": 1,
        "wertQuelle": "fest",
        "attributQuelle": "CH",
        "klassenQuelle": "",
        "stufenFaktor": 1,
        "wirktGegenKoerperloseBeruehrung": false
      },
      {
        "ziel": "RW-Zähigkeit",
        "bonusart": "Glück",
        "wert": 1,
        "wertQuelle": "fest",
        "attributQuelle": "CH",
        "klassenQuelle": "",
        "stufenFaktor": 1,
        "wirktGegenKoerperloseBeruehrung": false
      },
      {
        "ziel": "Schaden Nah",
        "bonusart": "Glück",
        "wert": 1,
        "wertQuelle": "fest",
        "attributQuelle": "CH",
        "klassenQuelle": "",
        "stufenFaktor": 1,
        "wirktGegenKoerperloseBeruehrung": false
      },
      {
        "ziel": "Schaden Fern",
        "bonusart": "Glück",
        "wert": 1,
        "wertQuelle": "fest",
        "attributQuelle": "CH",
        "klassenQuelle": "",
        "stufenFaktor": 1,
        "wirktGegenKoerperloseBeruehrung": false
      },
      {
        "ziel": "KMB",
        "bonusart": "Glück",
        "wert": 1,
        "wertQuelle": "fest",
        "attributQuelle": "CH",
        "klassenQuelle": "",
        "stufenFaktor": 1,
        "wirktGegenKoerperloseBeruehrung": false
      }
    ],
    "gebiet": "",
    "dauer": "1 Runde/Stufe"
  },
  "z633": {
    "id": "standard-admin-7fe36631-7d99-47be-af87-b5486e4c05c2",
    "name": "Göttliche Gunst",
    "kategorie": "Zauber",
    "aktiv": false,
    "beschreibung": "GÖTTLICHE GUNST\nSchule: Hervorrufung; Grad: KLE 1, PAL 1\nZeitaufwand: 1 Standard-Aktion\nKomponenten: V, G, GF\nReichweite: Persönlich\nZiel: Du\nWirkungsdauer: 1 Minute\nDu rufst die Stärke und Weisheit einer Gottheit an und erhältst \ndadurch einen Glücksbonus von +1 pro drei Zauberstufen\n(mindestens +1, maximal +3) auf Angriffs- und Schadenswürfe mit \ndeiner Waffe. Der Bonus gilt nicht für Schaden, der durch Zauber \nverursacht wird.",
    "quelle": "GRW S. 285",
    "angriffZuweisbar": false,
    "nutzerBonus": {
      "aktiv": false,
      "min": 1,
      "max": 20,
      "standard": 1
    },
    "stufenlogik": {
      "aktiv": true,
      "bezug": "manuell",
      "klasse": "",
      "bereiche": [
        {
          "min": 1,
          "max": 3,
          "wert": 1
        },
        {
          "min": 4,
          "max": 6,
          "wert": 2
        },
        {
          "min": 7,
          "max": 20,
          "wert": 3
        }
      ]
    },
    "boni": [
      {
        "ziel": "Angriff Nah",
        "bonusart": "Glück",
        "wert": 1,
        "wertQuelle": "stufenwert",
        "attributQuelle": "CH",
        "klassenQuelle": "",
        "stufenFaktor": 1,
        "wirktGegenKoerperloseBeruehrung": false
      },
      {
        "ziel": "Angriff Fern",
        "bonusart": "Glück",
        "wert": 1,
        "wertQuelle": "stufenwert",
        "attributQuelle": "CH",
        "klassenQuelle": "",
        "stufenFaktor": 1,
        "wirktGegenKoerperloseBeruehrung": false
      }
    ],
    "gebiet": "selbst",
    "dauer": ""
  },
  "pdf0038": {
    "id": "standard-admin-75538f17-4740-4735-99e8-c72d73f5f0a0",
    "name": "Großer Heldenmut",
    "kategorie": "Zauber",
    "aktiv": false,
    "beschreibung": "GROSSER HELDENMUT\nSchule: Verzauberung (Zwang) [Geistesbeeinflussung];  \nGrad: BAR 5, HXM/MAG 6\nWirkungsdauer: 1 Min./Stufe\nDieser Zauber funktioniert wie Heldenmut, verleiht der betroffenen \nKreatur aber einen Moralbonus von +4 auf Angriffs-, Rettungs- und \nFertigkeitswürfe, eine Immunität gegen Furchteffekte und so viele \ntemporäre Trefferpunkte, wie es deiner Zauberstufe entspricht \n(maximal 20).",
    "quelle": "GRW S. 285",
    "angriffZuweisbar": false,
    "nutzerBonus": {
      "aktiv": false,
      "min": 1,
      "max": 20,
      "standard": 1
    },
    "stufenlogik": {
      "aktiv": false,
      "bezug": "charakter",
      "klasse": "",
      "bereiche": []
    },
    "boni": [
      {
        "ziel": "Angriff Nah",
        "bonusart": "Moral",
        "wert": 4,
        "wertQuelle": "fest",
        "attributQuelle": "CH",
        "klassenQuelle": "",
        "stufenFaktor": 1,
        "wirktGegenKoerperloseBeruehrung": false
      },
      {
        "ziel": "Angriff Fern",
        "bonusart": "Moral",
        "wert": 4,
        "wertQuelle": "fest",
        "attributQuelle": "CH",
        "klassenQuelle": "",
        "stufenFaktor": 1,
        "wirktGegenKoerperloseBeruehrung": false
      },
      {
        "ziel": "RW-Reflex",
        "bonusart": "Moral",
        "wert": 4,
        "wertQuelle": "fest",
        "attributQuelle": "CH",
        "klassenQuelle": "",
        "stufenFaktor": 1,
        "wirktGegenKoerperloseBeruehrung": false
      },
      {
        "ziel": "RW-Wille",
        "bonusart": "Moral",
        "wert": 4,
        "wertQuelle": "fest",
        "attributQuelle": "CH",
        "klassenQuelle": "",
        "stufenFaktor": 1,
        "wirktGegenKoerperloseBeruehrung": false
      },
      {
        "ziel": "RW-Zähigkeit",
        "bonusart": "Moral",
        "wert": 4,
        "wertQuelle": "fest",
        "attributQuelle": "CH",
        "klassenQuelle": "",
        "stufenFaktor": 1,
        "wirktGegenKoerperloseBeruehrung": false
      }
    ],
    "gebiet": "Berührung",
    "dauer": "1 Min./Stufe"
  },
  "z663": {
    "id": 3,
    "name": "Hast",
    "kategorie": "Zauber",
    "aktiv": false,
    "beschreibung": "HAST\n\nSchule: Verwandlung; Grad: BAR 3, HXM/MAG 3\nZeitaufwand: 1 Standard-Aktion\nKomponenten: V, G, M (ein Stückchen einer Süßholzwurzel)\nReichweite: Nah (7,50 m + 1,50 m/2 Stufen)\nZiele: Eine Kreatur/Stufe, zwei beliebige Ziele dürfen nicht weiter \nals 9 m voneinander entfernt sein\nWirkungsdauer: 1 Runde/Stufe\nRettungswurf: Zähigkeit, keine Wirkung (harmlos);  \nZauberresistenz: Ja (harmlos) \n\nDie verwandelte Kreatur kann sich schneller bewegen und \nschneller handeln als normal. Diese zusätzliche Geschwindigkeit \nhat mehrere Effekte.\n Bei einer vollen Aktion kann der Betroffene einen weiteren \nzusätzlichen  Angriff mit einer natürlichen oder einer hergestellten \nWaffe ausführen. Dabei darf der volle GAB verwendet werden + \nallen Modifikatoren, die der Situation angemessen sind. (Dieser \nEffekt ist weder kumulativ mit ähnlichen Effekten, wie etwa denen \neiner Waffe der Geschwindigkeit, noch gewährt er dem Betroffenen \nwirklich eine zusätzliche Aktion. Du kannst die zweite Aktion also \nnicht dafür verwenden, einen weiteren Zauber zu wirken oder sonst \neine andere Art von zweiter Aktion in der Runde auszuführen.)\n Der Betroffene erhält außerdem einen Bonus von +1 auf Angriffs- \nund Reflexwürfe, sowie einen Ausweichbonus von +1 auf die RK. \nJeglicher Umstand, der den Verlust des Geschicklichkeitsbonus \nfür die RK mit sich bringt, lässt dich auch diese Ausweichboni \nverlieren. \n Alle Bewegungsraten der betroffenen Kreatur (also bei der \nBewegung zu Lande, sowie beim Graben, Klettern, Fliegen und \nSchwimmen) steigen um 9 m, bis zu einem Maximum, das dem \nDoppelten der jeweiligen normalen Bewegungsrate der Kreatur \nentspricht. Diese Steigerung zählt als Verbesserungsbonus und \nbetrifft auch die Sprungreichweite der Kreatur, wie es bei einer \ngesteigerten Bewegungsrate der Fall ist. \nHast ist nicht mit sich selbst kumulativ. Hast bannt und ist der \nGegenzauber zu Verlangsamen.",
    "quelle": "GRW S. 286",
    "angriffZuweisbar": false,
    "nutzerBonus": {
      "aktiv": false,
      "min": 1,
      "max": 20,
      "standard": 1
    },
    "stufenlogik": {
      "aktiv": false,
      "bezug": "charakter",
      "klasse": "",
      "bereiche": []
    },
    "boni": [
      {
        "ziel": "Angriff Nah",
        "bonusart": "Namenlos",
        "wert": 1,
        "wertQuelle": "fest",
        "attributQuelle": "CH",
        "klassenQuelle": "",
        "stufenFaktor": 1,
        "wirktGegenKoerperloseBeruehrung": false
      },
      {
        "ziel": "Angriff Fern",
        "bonusart": "Namenlos",
        "wert": 1,
        "wertQuelle": "fest",
        "attributQuelle": "CH",
        "klassenQuelle": "",
        "stufenFaktor": 1,
        "wirktGegenKoerperloseBeruehrung": false
      },
      {
        "ziel": "Rüstungsklasse",
        "bonusart": "Ausweichen",
        "wert": 1,
        "wertQuelle": "fest",
        "attributQuelle": "CH",
        "klassenQuelle": "",
        "stufenFaktor": 1,
        "wirktGegenKoerperloseBeruehrung": false
      },
      {
        "ziel": "RW-Reflex",
        "bonusart": "Namenlos",
        "wert": 1,
        "wertQuelle": "fest",
        "attributQuelle": "CH",
        "klassenQuelle": "",
        "stufenFaktor": 1,
        "wirktGegenKoerperloseBeruehrung": false
      },
      {
        "ziel": "KMB",
        "bonusart": "Namenlos",
        "wert": 1,
        "wertQuelle": "fest",
        "attributQuelle": "CH",
        "klassenQuelle": "",
        "stufenFaktor": 1,
        "wirktGegenKoerperloseBeruehrung": false
      },
      {
        "ziel": "KMV",
        "bonusart": "Ausweichen",
        "wert": 1,
        "wertQuelle": "fest",
        "attributQuelle": "CH",
        "klassenQuelle": "",
        "stufenFaktor": 1,
        "wirktGegenKoerperloseBeruehrung": false
      }
    ],
    "gebiet": "",
    "dauer": "1 Runde/Stufe"
  },
  "z670": {
    "id": "standard-admin-44f2d12a-01ca-4129-8b35-0ec199dcb9e5",
    "name": "Heilige Aura",
    "kategorie": "Zauber",
    "aktiv": false,
    "beschreibung": "HEILIGE AURA \nSchule: Bannzauber [Gutes]; Grad: KLE 8\nZeitaufwand: 1 Standard-Aktion\nKomponenten: V, G, F (eine kleine Reliquie im Wert von 500 GM)\nReichweite: 6 m\nZiele: Eine Kreatur/Stufe in einem Explosionsradius von 6 m mit \ndir im Zentrum\nWirkungsdauer: 1 Runde/Stufe (A)\nRettungswurf: Siehe Text; Zauberresistenz: Ja (harmlos) \nEine leuchtende göttliche Aura umgibt das Ziel und schützt es vor \nAngriffen, verleiht ihm eine Resistenz gegen Zauber, die von bösen \nKreaturen gewirkt werden, und lässt böse Kreaturen erblinden, die \nes treffen. Der Bannzauber hat vier Effekte.\nErstens erhält jede geschützte Kreatur einen Ablenkungsbonus von \n+4 auf ihre RK und einen Resistenzbonus von +4 auf Rettungswürfe. \nIm Gegensatz zu Schutz vor Bösem gelten diese Vorteile gegen alle \nAngriffe, nicht nur gegen die von bösen Kreaturen. \nZweitens erhalten alle Geschützten eine Zauberresistenz von 25 \ngegen böse Zauber und gegen Zauber, die von bösen Kreaturen \ngewirkt werden.\nDrittens verhindert dieser Bannzauber Besessenheit und geistige \nBeeinflussung, wie es auch Schutz vor Bösem tut.\nViertens erblindet eine böse Kreatur, die einen erfolgreichen \nNahkampfangriff gegen einen Geschützten ausführt (ein \nerfolgreicher Zähigkeitswurf verhindert dies wie auch bei \nBlind- oder Taubheit verursachen, als SG für den Rettungswurf gilt \nallerdings der von Heilige Aura).",
    "quelle": "GRW S. 286",
    "angriffZuweisbar": false,
    "nutzerBonus": {
      "aktiv": false,
      "min": 1,
      "max": 20,
      "standard": 1
    },
    "stufenlogik": {
      "aktiv": false,
      "bezug": "charakter",
      "klasse": "",
      "bereiche": []
    },
    "boni": [
      {
        "ziel": "Rüstungsklasse",
        "bonusart": "Ablenkung",
        "wert": 4,
        "wertQuelle": "fest",
        "attributQuelle": "CH",
        "klassenQuelle": "",
        "stufenFaktor": 1,
        "wirktGegenKoerperloseBeruehrung": false
      },
      {
        "ziel": "RW-Reflex",
        "bonusart": "Resistenz",
        "wert": 4,
        "wertQuelle": "fest",
        "attributQuelle": "CH",
        "klassenQuelle": "",
        "stufenFaktor": 1,
        "wirktGegenKoerperloseBeruehrung": false
      },
      {
        "ziel": "RW-Wille",
        "bonusart": "Resistenz",
        "wert": 4,
        "wertQuelle": "fest",
        "attributQuelle": "CH",
        "klassenQuelle": "",
        "stufenFaktor": 1,
        "wirktGegenKoerperloseBeruehrung": false
      },
      {
        "ziel": "RW-Zähigkeit",
        "bonusart": "Resistenz",
        "wert": 4,
        "wertQuelle": "fest",
        "attributQuelle": "CH",
        "klassenQuelle": "",
        "stufenFaktor": 1,
        "wirktGegenKoerperloseBeruehrung": false
      }
    ],
    "gebiet": "",
    "dauer": "1 Runde/Stufe"
  },
  "z689": {
    "id": "standard-admin-0971dd97-ed91-4505-ad8b-0bd8fbaef78e",
    "name": "Heldenmahl",
    "kategorie": "Zauber",
    "aktiv": false,
    "beschreibung": "HELDENMAHL\nSchule: Beschwörung [Erschaffung]; Grad: BAR 6, KLE 6\nZeitaufwand: 10 Minuten\nKomponenten: V, G, GF\nReichweite: Nah (7,50 m + 1,50 m/2 Stufen)\nEffekt: Mahlzeit für eine Kreatur/Stufe\nWirkungsdauer: 1 Stunde plus 12 Stunden; siehe Text\nRettungswurf: Nein; Zauberresistenz: Nein\n\nDu erschaffst ein großartiges Festmahl, inklusive Tisch, Stühlen, \nGeschirr, Besteck und natürlich Speisen und Getränken. Das \nVerzehren des Festmahls dauert 1 Stunde und die wohltätigen \nEffekte setzen erst ein, nachdem diese Stunde vergangen ist. \nJede Kreatur, die an dem Heldenmahl teilnimmt, wird von allen \nKrankheiten und Übelkeit geheilt, erhält die vorteilhafte Wirkung \nvon Gift neutralisieren und Krankheit kurieren und 1W8 temporäre \nTrefferpunkte + 1 pro 2 Zauberstufen (maximal +10), nachdem sie \ndie nektarartigen Getränke zu sich genommen hat, die Teil des \nFestmahls sind. Die Speisen gleichen Ambrosia und ihr Verzehr \nverleiht jeder Kreatur 12 Stunden lang einen Moralbonus von +1 \nauf Angriffs- und Willenswürfe und einen Moralbonus von +4 auf \nRettungswürfe gegen Gifte und Furchteffekte.\nWird das Festmahl aus irgendeinem Grund unterbrochen, ist der \nZauber ruiniert und alle Effekte werden aufgehoben.",
    "quelle": "GRW S. 288",
    "angriffZuweisbar": false,
    "nutzerBonus": {
      "aktiv": false,
      "min": 1,
      "max": 20,
      "standard": 1
    },
    "stufenlogik": {
      "aktiv": false,
      "bezug": "charakter",
      "klasse": "",
      "bereiche": []
    },
    "boni": [
      {
        "ziel": "Angriff Nah",
        "bonusart": "Moral",
        "wert": 1,
        "wertQuelle": "fest",
        "attributQuelle": "CH",
        "klassenQuelle": "",
        "stufenFaktor": 1,
        "wirktGegenKoerperloseBeruehrung": false
      },
      {
        "ziel": "Angriff Fern",
        "bonusart": "Moral",
        "wert": 1,
        "wertQuelle": "fest",
        "attributQuelle": "CH",
        "klassenQuelle": "",
        "stufenFaktor": 1,
        "wirktGegenKoerperloseBeruehrung": false
      },
      {
        "ziel": "RW-Wille",
        "bonusart": "Moral",
        "wert": 1,
        "wertQuelle": "fest",
        "attributQuelle": "CH",
        "klassenQuelle": "",
        "stufenFaktor": 1,
        "wirktGegenKoerperloseBeruehrung": false
      },
      {
        "ziel": "RW-Gift",
        "bonusart": "Moral",
        "wert": 4,
        "wertQuelle": "fest",
        "attributQuelle": "CH",
        "klassenQuelle": "",
        "stufenFaktor": 1,
        "wirktGegenKoerperloseBeruehrung": false
      },
      {
        "ziel": "RW-Furcht",
        "bonusart": "Moral",
        "wert": 4,
        "wertQuelle": "fest",
        "attributQuelle": "CH",
        "klassenQuelle": "",
        "stufenFaktor": 1,
        "wirktGegenKoerperloseBeruehrung": false
      },
      {
        "ziel": "KMB",
        "bonusart": "Moral",
        "wert": 1,
        "wertQuelle": "fest",
        "attributQuelle": "CH",
        "klassenQuelle": "",
        "stufenFaktor": 1,
        "wirktGegenKoerperloseBeruehrung": false
      }
    ],
    "gebiet": "",
    "dauer": ""
  },
  "z690": {
    "id": "standard-admin-32579b31-6a8d-4551-93b0-fa333610addc",
    "name": "Heldenmut",
    "kategorie": "Zauber",
    "aktiv": false,
    "beschreibung": "HELDENMUT\nSchule: Verzauberung (Zwang) [Geistesbeeinflussung];  \nGrad: BAR 2, HXM/MAG 3\nZeitaufwand: 1 Standard-Aktion\nKomponenten: V, G\nReichweite: Berührung\nZiel: Berührte Kreatur\nWirkungsdauer: 10 Min./Stufe\nRettungswurf: Willen, keine Wirkung (harmlos);  \nZauberresistenz: Ja (harmlos) \n\nDer Zauber verleiht einer Kreatur großen Mut und Kampfmoral. \nSie erhält einen Moralbonus von +2 auf Angriffs-, Rettungs- und \nFertigkeitswürfe.",
    "quelle": "GRW S. 288",
    "angriffZuweisbar": false,
    "nutzerBonus": {
      "aktiv": false,
      "min": 1,
      "max": 20,
      "standard": 1
    },
    "stufenlogik": {
      "aktiv": false,
      "bezug": "charakter",
      "klasse": "",
      "bereiche": []
    },
    "boni": [
      {
        "ziel": "Angriff Nah",
        "bonusart": "Moral",
        "wert": 2,
        "wertQuelle": "fest",
        "attributQuelle": "CH",
        "klassenQuelle": "",
        "stufenFaktor": 1,
        "wirktGegenKoerperloseBeruehrung": false
      },
      {
        "ziel": "Angriff Fern",
        "bonusart": "Moral",
        "wert": 2,
        "wertQuelle": "fest",
        "attributQuelle": "CH",
        "klassenQuelle": "",
        "stufenFaktor": 1,
        "wirktGegenKoerperloseBeruehrung": false
      },
      {
        "ziel": "RW-Reflex",
        "bonusart": "Moral",
        "wert": 2,
        "wertQuelle": "fest",
        "attributQuelle": "CH",
        "klassenQuelle": "",
        "stufenFaktor": 1,
        "wirktGegenKoerperloseBeruehrung": false
      },
      {
        "ziel": "RW-Wille",
        "bonusart": "Moral",
        "wert": 2,
        "wertQuelle": "fest",
        "attributQuelle": "CH",
        "klassenQuelle": "",
        "stufenFaktor": 1,
        "wirktGegenKoerperloseBeruehrung": false
      },
      {
        "ziel": "RW-Zähigkeit",
        "bonusart": "Moral",
        "wert": 2,
        "wertQuelle": "fest",
        "attributQuelle": "CH",
        "klassenQuelle": "",
        "stufenFaktor": 1,
        "wirktGegenKoerperloseBeruehrung": false
      },
      {
        "ziel": "KMB",
        "bonusart": "Moral",
        "wert": 2,
        "wertQuelle": "fest",
        "attributQuelle": "CH",
        "klassenQuelle": "",
        "stufenFaktor": 1,
        "wirktGegenKoerperloseBeruehrung": false
      }
    ],
    "gebiet": "",
    "dauer": "10 Min./Stufe"
  },
  "z770": {
    "id": "standard-admin-0d91c5be-156a-40e9-871b-9b968d798abe",
    "name": "Katzenhafte Anmut",
    "kategorie": "Zauber",
    "aktiv": false,
    "beschreibung": "KATZENHAFTE ANMUT\nSchule: Verwandlung; Grad: BAR 2, DRU 2, WAL 2, HXM/MAG 2\nZeitaufwand: 1 Standard-Aktion\nKomponenten: V, G, M (ein Stückchen Katzenfell)\nReichweite: Berührung \nZiel: Berührte Kreatur\nWirkungsdauer: 1 Min./Stufe\nRettungswurf: Willen, keine Wirkung (harmlos);  \nZauberresistenz: Ja \n\nDer Berührte wird anmutiger, beweglicher und kann sich \nkontrollierter bewegen. Der Zauber verleiht einen Verbesserungs-\nbonus von +4 auf Geschicklichkeit, was auch die üblichen \nVorteile für die RK, Reflexwürfe und andere Verwendungen des \nGE-Modifikators mit sich bringt.",
    "quelle": "GRW S. 292",
    "angriffZuweisbar": false,
    "nutzerBonus": {
      "aktiv": false,
      "min": 1,
      "max": 20,
      "standard": 1
    },
    "stufenlogik": {
      "aktiv": false,
      "bezug": "charakter",
      "klasse": "",
      "bereiche": []
    },
    "boni": [
      {
        "ziel": "Attribut GE",
        "bonusart": "Verbesserung",
        "wert": 4,
        "wertQuelle": "fest",
        "attributQuelle": "CH",
        "klassenQuelle": "",
        "stufenFaktor": 1,
        "wirktGegenKoerperloseBeruehrung": false
      }
    ],
    "gebiet": "",
    "dauer": "1 Min./Stufe"
  },
  "z933": {
    "id": "standard-admin-d118065c-88af-45fe-84bd-a93c39f92ac4",
    "name": "Mächtige magische Fänge",
    "kategorie": "Zauber",
    "aktiv": false,
    "beschreibung": "MÄCHTIGE MAGISCHE FÄNGE \nSchule: Verwandlung; Grad: DRU 3, WAL 3\nReichweite: Nah (7,50 m + 1,50 m/2 Stufen)\nZiel: Eine lebende Kreatur\nWirkungsdauer: 1 Stunde/Stufe\nFunktioniert wie Magische Fänge, der Verbesserungsbonus auf \nAngriffs- und Schadenswürfe steigt aber alle 4 Zauberstufen um +1 \n(maximal +5). Der Bonus ermöglicht es natürlichen Waffen jedoch \nnicht, Schadensreduzierung außer gegen Magie zu umgehen.\nDu kannst alternativ dazu auch allen natürlichen Waffen des Ziels \neinen Verbesserungsbonus von +1 verleihen (ungeachtet deiner \nZauberstufe).\nMächtige Magische Fänge kann mit Dauerhaftigkeit permanent \ngemacht werden.",
    "quelle": "GRW S. 302",
    "angriffZuweisbar": true,
    "nutzerBonus": {
      "aktiv": false,
      "min": 1,
      "max": 20,
      "standard": 1
    },
    "stufenlogik": {
      "aktiv": true,
      "bezug": "manuell",
      "klasse": "",
      "bereiche": [
        {
          "min": 1,
          "max": 7,
          "wert": 1
        },
        {
          "min": 8,
          "max": 11,
          "wert": 2
        },
        {
          "min": 12,
          "max": 15,
          "wert": 3
        },
        {
          "min": 16,
          "max": 19,
          "wert": 4
        },
        {
          "min": 20,
          "max": 99,
          "wert": 5
        }
      ]
    },
    "boni": [
      {
        "ziel": "Angriff Nah",
        "bonusart": "Verbesserung",
        "wert": 1,
        "wertQuelle": "stufenwert",
        "attributQuelle": "CH",
        "klassenQuelle": "",
        "stufenFaktor": 1,
        "wirktGegenKoerperloseBeruehrung": false
      },
      {
        "ziel": "Schaden Nah",
        "bonusart": "Verbesserung",
        "wert": 1,
        "wertQuelle": "stufenwert",
        "attributQuelle": "CH",
        "klassenQuelle": "",
        "stufenFaktor": 1,
        "wirktGegenKoerperloseBeruehrung": false
      }
    ],
    "gebiet": "",
    "dauer": "1 Std./Stufe",
    "angriffsModus": "mehrere"
  },
  "z970": {
    "id": "standard-admin-be4af10c-8c17-4cac-a70c-5879f7123a04",
    "name": "Magierrüstung",
    "kategorie": "Zauber",
    "aktiv": false,
    "beschreibung": "MAGIERRÜSTUNG\nSchule: Beschwörung (Erschaffung) [Energie]; Grad: HXM/MAG 1\nZeitaufwand: 1 Standard-Aktion\nKomponenten: V, G, F (ein Stückchen gehärtetes Leder)\nReichweite: Berührung\nZiel: Berührte Kreatur\nWirkungsdauer: 1 Stunde/Stufe (A)\nRettungswurf: Willen, keine Wirkung (harmlos);  \nZauberresistenz: Nein \nEin unsichtbares aber spürbares Energiefeld umgibt das Ziel des \nZaubers und verleiht ihm einen Rüstungsbonus von +4 auf die RK. \nIm Gegensatz zu normalen Rüstungen bringt die Magierrüstung \nkeine Rüstungsmali, keine Chance für arkane Zauberpatzer und keine \nVerringerung der Bewegungsrate mit sich. Da die Magierrüstung aus \nEnergie besteht, können körperlose Kreaturen sie nicht umgehen, \nwie sie es bei normalen Rüstungen können",
    "quelle": "GRW S.300",
    "angriffZuweisbar": false,
    "nutzerBonus": {
      "aktiv": false,
      "min": 1,
      "max": 20,
      "standard": 1
    },
    "stufenlogik": {
      "aktiv": false,
      "bezug": "charakter",
      "klasse": "",
      "bereiche": []
    },
    "boni": [
      {
        "ziel": "Rüstungsklasse",
        "bonusart": "Rüstung",
        "wert": 4,
        "wertQuelle": "fest",
        "attributQuelle": "CH",
        "klassenQuelle": "",
        "stufenFaktor": 1,
        "wirktGegenKoerperloseBeruehrung": true
      }
    ],
    "gebiet": "",
    "dauer": "1 Std./Stufe"
  },
  "z975": {
    "id": "standard-admin-960d5448-ca3e-468d-8d9e-a04eccf31d4c",
    "name": "Magische Fänge",
    "kategorie": "Zauber",
    "aktiv": false,
    "beschreibung": "MAGISCHE FÄNGE\nSchule: Verwandlung; Grad: DRU 1, WAL 1\nZeitaufwand: 1 Standard-Aktion\nKomponenten: V, G, GF\nReichweite: Berührung\nZiel: Lebende, berührte Kreatur\nWirkungsdauer: 1 Min./Stufe\nRettungswurf: Willen, keine Wirkung (harmlos);  \nZauberresistenz: Ja (harmlos)\nMagische Fänge verleiht der natürlichen Waffe oder dem \nwaffenlosen Schlag des Ziels einen Verbesserungsbonus von +1 auf \nAngriffs- und Schadenswürfe. Der Zauber wirkt auf einen Hieb, \neine Faust, einen Biss oder irgendeine andere natürliche Waffe. \nEr verwandelt jedoch nicht den nichttödlichen Schaden eines \nwaffenlosen Angriffs in tödlichen Schaden.\nMagische Fänge kann mit Dauerhaftigkeit permanent gemacht \nwerden.",
    "quelle": "GRW S. 301",
    "angriffZuweisbar": true,
    "nutzerBonus": {
      "aktiv": false,
      "min": 1,
      "max": 20,
      "standard": 1
    },
    "stufenlogik": {
      "aktiv": false,
      "bezug": "charakter",
      "klasse": "",
      "bereiche": []
    },
    "boni": [
      {
        "ziel": "Angriff Nah",
        "bonusart": "Verbesserung",
        "wert": 1,
        "wertQuelle": "fest",
        "attributQuelle": "CH",
        "klassenQuelle": "",
        "stufenFaktor": 1,
        "wirktGegenKoerperloseBeruehrung": false
      },
      {
        "ziel": "Schaden Nah",
        "bonusart": "Verbesserung",
        "wert": 1,
        "wertQuelle": "fest",
        "attributQuelle": "CH",
        "klassenQuelle": "",
        "stufenFaktor": 1,
        "wirktGegenKoerperloseBeruehrung": false
      }
    ],
    "gebiet": "Berührung",
    "dauer": "1 Min./Stufe",
    "angriffsModus": "mehrere"
  },
  "z1143": {
    "id": "standard-admin-7467bc5a-1ef2-4a89-9944-69960bcf29ef",
    "name": "Person vergrößern",
    "kategorie": "Zauber",
    "aktiv": false,
    "beschreibung": "PERSON VERGRÖSSERN\n\nSchule: Verwandlung; Grad: HXM/MAG 1\nZeitaufwand: 1 Runde\nKomponenten: V, G, M (Eisenpulver)\nReichweite: Nah (7,50 m + 1,50 m/2 Stufen)\nZiel: Eine humanoide Kreatur\nWirkungsdauer: 1 Min./Stufe\nRettungswurf: Zähigkeit, keine Wirkung; Zauberresistenz: Ja\n\nDieser Zauber lässt eine humanoide Kreatur sofort auf das Doppelte \nihrer Größe anwachsen und achtmal so schwer werden. Die Kreatur \nwächst so um eine Größenkategorie. Sie erhält einen Größenbonus \nvon +2 auf Stärke, einen Größenmalus von – 2 auf Geschicklichkeit \n(bis zu einem Minimum von 1) und aufgrund der gesteigerten \nGröße einen Malus von – 1 auf Angriffswürfe und die RK. \nEine humanoide Kreatur, die dadurch „groß“ wird, hat eine \nAngriffsfläche von 3 m und eine natürliche Reichweite von 3 m. Die \nBewegungsrate des Ziels verändert sich nicht.\nSollte nicht genug Raum für das Wachstum vorhanden sein, \nnimmt die Kreatur die maximal mögliche Größe an und darf einen \nStärkewurf machen (mit der erhöhten Stärke), um ihr Gefängnis \nzu sprengen. Schlägt dieser Wurf fehl, wird die Kreatur von dem \nsie umgebenden Material eingeschränkt, ohne dadurch Schaden \nzu erleiden – der Zauber kann nicht verwendet werden, um eine \nKreatur aufgrund ihrer Größe zu zerquetschen.\nJegliche Ausrüstung, die von der Kreatur getragen wird, wird \nebenfalls vergrößert. Nahkampfwaffen verursachen dadurch \nmehr Schaden. Andere magische Eigenschaften werden durch den \nZauber nicht betroffen. Jeder vergrößerte Gegenstand, der den \nBesitz einer vergrößerten Kreatur verlässt (auch geworfene oder \nverschossene Projektile), nimmt sofort wieder seine ursprüngliche \nGröße an. Wurf- und Projektilwaffen verursachen also ihren \nnormalen Schaden und Projektile verursachen soviel Schaden, wie \nes die Größe der Waffe vorgibt, mit der sie abgefeuert wurden. Die \nmagischen Eigenschaften von vergrößerten Waffen werden nicht \ndurch den Zauber verbessert.\nUnterschiedliche magische Effekte, welche die Größe erhöhen, \nsind nicht kumulativ.\nPerson vergrößern bannt und ist der Gegenzauber zu Person \nverkleinern.\nPerson vergrößern kann mit Hilfe von Dauerhaftigkeit permanent \ngemacht werden.",
    "quelle": "GRW S. 312",
    "angriffZuweisbar": false,
    "nutzerBonus": {
      "aktiv": false,
      "min": 1,
      "max": 20,
      "standard": 1
    },
    "stufenlogik": {
      "aktiv": false,
      "bezug": "charakter",
      "klasse": "",
      "bereiche": []
    },
    "boni": [
      {
        "ziel": "Attribut ST",
        "bonusart": "Größe",
        "wert": 2,
        "wertQuelle": "fest",
        "attributQuelle": "CH",
        "klassenQuelle": "",
        "stufenFaktor": 1,
        "wirktGegenKoerperloseBeruehrung": false
      },
      {
        "ziel": "Attribut GE",
        "bonusart": "Malus",
        "wert": -2,
        "wertQuelle": "fest",
        "attributQuelle": "CH",
        "klassenQuelle": "",
        "stufenFaktor": 1,
        "wirktGegenKoerperloseBeruehrung": false
      },
      {
        "ziel": "Angriff Nah",
        "bonusart": "Malus",
        "wert": -1,
        "wertQuelle": "fest",
        "attributQuelle": "CH",
        "klassenQuelle": "",
        "stufenFaktor": 1,
        "wirktGegenKoerperloseBeruehrung": false
      },
      {
        "ziel": "Angriff Fern",
        "bonusart": "Malus",
        "wert": -1,
        "wertQuelle": "fest",
        "attributQuelle": "CH",
        "klassenQuelle": "",
        "stufenFaktor": 1,
        "wirktGegenKoerperloseBeruehrung": false
      },
      {
        "ziel": "Rüstungsklasse",
        "bonusart": "Malus",
        "wert": -1,
        "wertQuelle": "fest",
        "attributQuelle": "CH",
        "klassenQuelle": "",
        "stufenFaktor": 1,
        "wirktGegenKoerperloseBeruehrung": false
      }
    ],
    "gebiet": "",
    "dauer": ""
  },
  "z1144": {
    "id": "standard-admin-d70e1442-b55d-4f08-9d4a-7b5ad3fc67df",
    "name": "Person verkleinern",
    "kategorie": "Zauber",
    "aktiv": false,
    "beschreibung": "PERSON VERKLEINERN\nSchule: Verwandlung; Grad: HXM/MAG 1\nZeitaufwand: 1 Runde \nKomponenten: V, G, M (ein wenig Eisenpulver)\nReichweite: Nah (7,50 m + 1,50 m/2 Stufen)\nZiel: Eine humanoide Kreatur\nWirkungsdauer: 1 Min./Stufe\nRettungswurf: Zähigkeit, keine Wirkung; Zauberresistenz: Ja\n\nDieser Zauber lässt eine humanoide Kreatur sofort schrumpfen, so \ndass sie nur noch halb so groß und breit ist und nur noch ein Achtel \nsoviel wiegt. Die Größenkategorie sinkt dadurch um einen Schritt. \nDas Ziel erhält einen Größenbonus von +2 auf seine Geschicklichkeit, \neinen Größenmalus von – 2 auf seine Stärke (bis zu einem Minimum \nvon 1) und einen Bonus von +1 auf Angriffswürfe und die RK.\nEine kleine humanoide Kreatur, die durch den Zauber sehr klein \nwird, hat eine Angriffsfläche von 75 cm und eine natürliche Reichweite \nvon 0 m (was bedeutet, dass sie das Feld eines Gegners betreten \nmuss, um diesen anzugreifen). Eine große Kreatur, die durch den \nZauber mittelgroß wird, hat eine Angriffsfläche von 1,50 m und eine \nnatürliche Reichweite von 1,50 m. Die Bewegungsrate ändert sich \ndurch den Zauber nicht.\nJegliche Ausrüstung, die von dem Betroffenen getragen wird, \nwird durch den Zauber ebenfalls verkleinert.\nNahkampf- und Fernkampfwaffen verursachen weniger Schaden. \nAndere magische Eigenschaften werden durch den Zauber nicht \nbetroffen. Ein verkleinerter Gegenstand, der den Besitz einer \nverkleinerten Kreatur verlässt (auch Projektile und Wurfwaffen), \nnimmt sofort wieder seine normale Größe an. Das bedeutet, dass \nWurfwaffen normalen Schaden verursachen (Projektile hingegen \nverursachen Schaden, der auf der Größe der Waffe basiert, mit der \nsie verschossen werden).\nMehrere magische Effekte, die jemanden verkleinern, sind nicht \nkumulativ. Person verkleinern bannt und ist der Gegenzauber zu \nPerson vergrößern. \nPerson verkleinern kann mit Dauerhaftigkeit permanent gemacht \nwerden.",
    "quelle": "GRW S.313",
    "angriffZuweisbar": false,
    "nutzerBonus": {
      "aktiv": false,
      "min": 1,
      "max": 20,
      "standard": 1
    },
    "stufenlogik": {
      "aktiv": false,
      "bezug": "charakter",
      "klasse": "",
      "bereiche": []
    },
    "boni": [
      {
        "ziel": "Attribut GE",
        "bonusart": "Größe",
        "wert": 2,
        "wertQuelle": "fest",
        "attributQuelle": "CH",
        "klassenQuelle": "",
        "stufenFaktor": 1,
        "wirktGegenKoerperloseBeruehrung": false
      },
      {
        "ziel": "Attribut ST",
        "bonusart": "Malus",
        "wert": -2,
        "wertQuelle": "fest",
        "attributQuelle": "CH",
        "klassenQuelle": "",
        "stufenFaktor": 1,
        "wirktGegenKoerperloseBeruehrung": false
      },
      {
        "ziel": "Angriff Nah",
        "bonusart": "Namenlos",
        "wert": 1,
        "wertQuelle": "fest",
        "attributQuelle": "CH",
        "klassenQuelle": "",
        "stufenFaktor": 1,
        "wirktGegenKoerperloseBeruehrung": false
      },
      {
        "ziel": "Angriff Fern",
        "bonusart": "Namenlos",
        "wert": 1,
        "wertQuelle": "fest",
        "attributQuelle": "CH",
        "klassenQuelle": "",
        "stufenFaktor": 1,
        "wirktGegenKoerperloseBeruehrung": false
      },
      {
        "ziel": "Rüstungsklasse",
        "bonusart": "Namenlos",
        "wert": 1,
        "wertQuelle": "fest",
        "attributQuelle": "CH",
        "klassenQuelle": "",
        "stufenFaktor": 1,
        "wirktGegenKoerperloseBeruehrung": false
      }
    ],
    "gebiet": "",
    "dauer": "1 Min./Stufe"
  },
  "z1221": {
    "id": "standard-admin-d383c6c2-20d7-4bc0-92f2-a775cfcea71d",
    "name": "Rindenhaut",
    "kategorie": "Zauber",
    "aktiv": false,
    "beschreibung": "RINDENHAUT\nSchule: Verwandlung; Grad: DRU 2, WAL 2\nZeitaufwand: 1 Standard-Aktion\nKomponenten: V, G, GF\nReichweite: Berührung\nZiel: Berührte lebende Kreatur\nWirkungsdauer: 10 Min./Stufe\nRettungswurf: Nein; Zauberresistenz: Ja (harmlos)\n\nRindenhaut macht die Haut einer Kreatur widerstandsfähiger. Der \nEffekt verleiht dem Ziel einen Verbesserungsbonus von +2 auf \neinen bereits vorhandenen natürlichen Rüstungsbonus. Dieser \nVerbesserungsbonus steigt alle 3 Zauberstufen über der dritten \num +1, bis zu einem Maximum von +5 auf der 12. Stufe.\n Der Verbesserungsbonus von Rindenhaut ist mit dem natürlichen \nRüstungsbonus des Ziels kumulativ. Eine Kreatur ohne natürliche \nRüstung hat einen effektiven natürlichen Rüstungsbonus von 0",
    "quelle": "GRW S. 319",
    "angriffZuweisbar": false,
    "nutzerBonus": {
      "aktiv": false,
      "min": 1,
      "max": 20,
      "standard": 1
    },
    "stufenlogik": {
      "aktiv": true,
      "bezug": "manuell",
      "klasse": "",
      "bereiche": [
        {
          "min": 1,
          "max": 5,
          "wert": 2
        },
        {
          "min": 6,
          "max": 8,
          "wert": 3
        },
        {
          "min": 9,
          "max": 11,
          "wert": 4
        },
        {
          "min": 12,
          "max": 20,
          "wert": 5
        }
      ]
    },
    "boni": [
      {
        "ziel": "Rüstungsklasse",
        "bonusart": "Natürliche Rüstung",
        "wert": 2,
        "wertQuelle": "stufenwert",
        "attributQuelle": "CH",
        "klassenQuelle": "",
        "stufenFaktor": 1,
        "wirktGegenKoerperloseBeruehrung": false
      }
    ],
    "gebiet": "Berührung",
    "dauer": "10 Min./Stufe"
  },
  "z1282": {
    "id": "standard-admin-0861078d-9185-4c55-8969-5e929b1f1001",
    "name": "Schild",
    "kategorie": "Zauber",
    "aktiv": false,
    "beschreibung": "SCHILD\nSchule: Bannzauber [Energie]; Grad: HXM/MAG 1\nZeitaufwand: 1 Standard-Aktion\nKomponenten: V, G\nReichweite: Persönlich\nZiel: Du\nWirkungsdauer: 1 Min./Stufe\n\nMit diesem Zauber erschaffst du eine unsichtbare bewegliche \nScheibe aus Energie, die vor dir in der Luft schwebt. Sie hebt \nMagische Geschosse auf, die gegen dich gerichtet sind. Außerdem \nverleiht sie dir einen Schildbonus von +4 auf deine RK. Dieser \nBonus gilt auch gegen körperlose Berührungsangriffe, da es \nsich um einen Energieeffekt handelt. Der Schild verursacht keine \nRüstungsmali und auch keine Chance für arkane Zauberpatzer.",
    "quelle": "GRW S. 322",
    "angriffZuweisbar": false,
    "nutzerBonus": {
      "aktiv": false,
      "min": 1,
      "max": 20,
      "standard": 1
    },
    "stufenlogik": {
      "aktiv": false,
      "bezug": "charakter",
      "klasse": "",
      "bereiche": []
    },
    "boni": [
      {
        "ziel": "Rüstungsklasse",
        "bonusart": "Schild",
        "wert": 4,
        "wertQuelle": "fest",
        "attributQuelle": "CH",
        "klassenQuelle": "",
        "stufenFaktor": 1,
        "wirktGegenKoerperloseBeruehrung": true
      }
    ],
    "gebiet": "selbst",
    "dauer": "1 Min./Stufe"
  },
  "z1286": {
    "id": "standard-admin-d26af6c7-0797-4ea4-a61f-a6f86e23f885",
    "name": "Schild des Glaubens",
    "kategorie": "Zauber",
    "aktiv": false,
    "beschreibung": "SCHILD DES GLAUBENS\nSchule: Bannzauber; Grad: KLE 1\nZeitaufwand: 1 Standard-Aktion\nKomponenten: V, G, M (Pergament, auf dem ein heiliger Text \nsteht)\nReichweite: Berührung\nZiel: Berührte Kreatur\nWirkungsdauer: 1 Min./Stufe\nRettungswurf: Willen, keine Wirkung (harmlos);  \nZauberresistenz: Ja (harmlos)\n\nDieser Zauber erschafft ein schimmerndes, magisches Feld um die \nberührte Kreatur, das Angriffe ablenkt. Er verleiht dem Ziel einen \nAblenkungsbonus von +2 auf die RK +1 pro sechs Zauberstufen \n(maximaler Ablenkungsbonus von +5 auf der 18. Stufe)",
    "quelle": "GRW S. 323",
    "angriffZuweisbar": false,
    "nutzerBonus": {
      "aktiv": false,
      "min": 1,
      "max": 20,
      "standard": 1
    },
    "stufenlogik": {
      "aktiv": true,
      "bezug": "zauberstufe",
      "klasse": "",
      "bereiche": [
        {
          "min": 1,
          "max": 5,
          "wert": 2
        },
        {
          "min": 6,
          "max": 11,
          "wert": 3
        },
        {
          "min": 12,
          "max": 17,
          "wert": 4
        },
        {
          "min": 18,
          "max": 20,
          "wert": 5
        }
      ]
    },
    "boni": [
      {
        "ziel": "Rüstungsklasse",
        "bonusart": "Ablenkung",
        "wert": 2,
        "wertQuelle": "stufenwert",
        "attributQuelle": "CH",
        "klassenQuelle": "",
        "stufenFaktor": 1,
        "wirktGegenKoerperloseBeruehrung": false
      }
    ],
    "gebiet": "",
    "dauer": "1 Min./Stufe"
  },
  "z1417": {
    "id": "standard-admin-6e5b933e-4640-4332-8078-9f060755713f",
    "name": "Segen",
    "kategorie": "Zauber",
    "aktiv": false,
    "beschreibung": "SEGNEN\nSchule: Verzauberung (Zwang) [Geistesbeeinflussung];  \nGrad: KLE 1, PAL 1\nZeitaufwand: 1 Standard-Aktion\nKomponenten: V, G, GF\nReichweite: 15 m\nWirkungsbereich: Der Zaubernde und alle Verbündeten innerhalb \neines Explosionsradius von 15 m, der vom Zaubernden ausgeht\nWirkungsdauer: 1 Min./Stufe\nRettungswurf: Nein; Zauberresistenz: Ja (harmlos) \n\nSegnen erfüllt deine Gefährten mit Mut. Jeder Verbündete erhält \neinen Moralbonus von +1 auf Angriffswürfe und Rettungswürfe \ngegen Furchteffekte.\nSegnen bannt und ist der Gegenzauber zu Verfluchen.",
    "quelle": "GRW S. 330",
    "angriffZuweisbar": false,
    "nutzerBonus": {
      "aktiv": false,
      "min": 1,
      "max": 20,
      "standard": 1
    },
    "stufenlogik": {
      "aktiv": false,
      "bezug": "charakter",
      "klasse": "",
      "bereiche": []
    },
    "boni": [
      {
        "ziel": "Angriff Nah",
        "bonusart": "Moral",
        "wert": 1,
        "wertQuelle": "fest",
        "attributQuelle": "CH",
        "klassenQuelle": "",
        "stufenFaktor": 1,
        "wirktGegenKoerperloseBeruehrung": false
      },
      {
        "ziel": "Angriff Fern",
        "bonusart": "Moral",
        "wert": 1,
        "wertQuelle": "fest",
        "attributQuelle": "CH",
        "klassenQuelle": "",
        "stufenFaktor": 1,
        "wirktGegenKoerperloseBeruehrung": false
      },
      {
        "ziel": "RW-Furcht",
        "bonusart": "Moral",
        "wert": 1,
        "wertQuelle": "fest",
        "attributQuelle": "CH",
        "klassenQuelle": "",
        "stufenFaktor": 1,
        "wirktGegenKoerperloseBeruehrung": false
      },
      {
        "ziel": "KMB",
        "bonusart": "Moral",
        "wert": 1,
        "wertQuelle": "fest",
        "attributQuelle": "CH",
        "klassenQuelle": "",
        "stufenFaktor": 1,
        "wirktGegenKoerperloseBeruehrung": false
      }
    ],
    "gebiet": "",
    "dauer": "1 Min./Stufe"
  },
  "z1636": {
    "id": "standard-admin-c7207538-3323-478b-9288-d407efda201e",
    "name": "Unsichtbarkeit",
    "kategorie": "Zauber",
    "aktiv": false,
    "beschreibung": "UNSICHTBARKEIT\n\nSchule: Illusion (Fehlgefühl); Grad: BAR 2, HXM/MAG 2\nZeitaufwand: 1 Standard-Aktion\nKomponenten: V, G, M/GF (eine in Gummiarabikum eingelassene \nWimper)\nReichweite: Persönlich oder Berührung\nZiel: Du oder eine Kreatur oder ein Gegenstand, die nicht mehr \nals 100 Pfd./Stufe wiegen dürfen\nWirkungsdauer: 1 Min./Stufe\nRettungswurf: Willen, keine Wirkung (harmlos) oder Willen, keine \nWirkung (harmlos, Gegenstand); Zauberresistenz: Ja (harmlos) \noder ja (harmlos, Gegenstand)\n\nDie berührte Kreatur oder der berührte Gegenstand werden \nunsichtbar und verschwinden aus dem Sichtfeld. Auch getragene \nAusrüstung verschwindet. Wirkst du den Zauber auf jemand \nanderen, können weder du noch deine Verbündeten diese Kreatur \nsehen, solange du Unsichtbares nicht sehen kannst oder Magie \nbenutzt, um dies zu tun.\nGegenstände, die der Unsichtbare fallen lässt oder ablegt, \nwerden sichtbar. Gegenstände, die er aufhebt, werden unsichtbar, \nwenn er sie unter seine Kleidung oder in getragene Beutel steckt. \nLicht jedoch wird niemals unsichtbar, höchstens die Quelle des \nLichts (es wäre dann ein Licht ohne offensichtliche Quelle zu sehen). \nTrägt der Unsichtbare einen Gegenstand mit Teilen, die weiter als \n3 m abstehen, werden diese Teile sichtbar. \nDas Ziel des Zaubers steht nicht unter dem Einfluss magischer \nStille. Aber auch andere Umstände können dazu führen, dass der \nUnsichtbare entdeckt wird (etwa wenn er in Wasser schwimmt \noder in eine Pfütze tritt). Ist ein Wurf erforderlich, erhält ein \nUnsichtbarer, der sich nicht bewegt, einen Bonus von +40 auf \nWürfe auf Heimlichkeit. Bewegt die Kreatur sich, sinkt der Bonus \nauf +20. Der Zauber endet, wenn der Unsichtbare eine Kreatur \nangreift. Für die Zwecke von Unsichtbarkeit gilt auch ein gezielter \nZauber auf einen Feind oder auf ein Gebiet, in dem sich ein Gegner \naufhält, als Angriff. Wer aber nun genau als Feind gilt, hängt von der \nWahrnehmung des Charakters ab. Aktionen, die auf Gegenstände \nzielen, die nicht getragen werden, beenden den Zauber nicht. \nIndirekt Schaden zu verursachen, gilt ebenfalls nicht als Angriff. \nEin Unsichtbarer kann also Türen öffnen, sprechen, essen, Treppen \nsteigen, Monster beschwören und diese angreifen lassen, die \nSeile einer Hängebrücke zerschneiden, während sich Gegner auf \nihr befinden, ein Fallgitter öffnen, um Hunde zu befreien, die \ndann angreifen usw. Greift er aber selbst an, wird er sofort mit all \nseiner Ausrüstung sichtbar. Zauber wie Segnen, die nur Verbündete \nbetreffen, gelten hier auch nicht als Angriff, selbst wenn Feinde in \ndem betroffenen Gebiet stehen.\nUnsichtbarkeit kann mit Dauerhaftigkeit permanent gemacht \nwerden (allerdings nur für Gegenstände).\n\nIgnoriere die GE-Boni der RK beim Gegener",
    "quelle": "GRW S. 349 / 568",
    "angriffZuweisbar": false,
    "nutzerBonus": {
      "aktiv": false,
      "min": 1,
      "max": 20,
      "standard": 1
    },
    "stufenlogik": {
      "aktiv": false,
      "bezug": "charakter",
      "klasse": "",
      "bereiche": []
    },
    "boni": [
      {
        "ziel": "Angriff Nah",
        "bonusart": "Situation",
        "wert": 2,
        "wertQuelle": "fest",
        "attributQuelle": "CH",
        "klassenQuelle": "",
        "stufenFaktor": 1,
        "wirktGegenKoerperloseBeruehrung": false
      },
      {
        "ziel": "Angriff Fern",
        "bonusart": "Situation",
        "wert": 2,
        "wertQuelle": "fest",
        "attributQuelle": "CH",
        "klassenQuelle": "",
        "stufenFaktor": 1,
        "wirktGegenKoerperloseBeruehrung": false
      },
      {
        "ziel": "KMB",
        "bonusart": "Situation",
        "wert": 2,
        "wertQuelle": "fest",
        "attributQuelle": "CH",
        "klassenQuelle": "",
        "stufenFaktor": 1,
        "wirktGegenKoerperloseBeruehrung": false
      }
    ],
    "gebiet": "",
    "dauer": "1 Min./Stufe"
  },
  "z1772": {
    "id": "standard-admin-a7a742e2-bebf-4a78-9b22-6dcb4cc6ffc2",
    "name": "Weisheit der Eule (+4 WE)",
    "kategorie": "Zauber",
    "aktiv": false,
    "beschreibung": "WEISHEIT DER EULE\n\nSchule: Verwandlung;  \nGrad: KLE 2, DRU 2, PAL 2, WAL 2, HXM/MAG 2\nZeitaufwand: 1 Standard-Aktion\nKomponenten: V, G, M/GF (Federn oder Dung von einer Eule)\nReichweite: Berührung\nZiel: Berührte Kreatur\nWirkungsdauer: 1 Min./Stufe\nRettungswurf: Willen, keine Wirkung (harmlos);  \nZauberresistenz: Ja \n\nDer Verwandelte wird weiser. Der Zauber verleiht ihm einen \nVerbesserungsbonus von +4 auf Weisheit, was auch die üblichen \nVorteile für Fertigkeitswürfe mit sich bringt, die auf Weisheit basieren. \nKleriker, Druiden und Waldläufer (und andere Zauberkundige, deren \nZauberkraft von ihrer Weisheit abhängt) erhalten durch Weisheit \nder Eule keine Bonuszauber, der SG für Rettungswürfe gegen ihre \nZauber steigt jedoch.",
    "quelle": "GRW S. 362",
    "angriffZuweisbar": false,
    "nutzerBonus": {
      "aktiv": false,
      "min": 1,
      "max": 20,
      "standard": 1
    },
    "stufenlogik": {
      "aktiv": false,
      "bezug": "charakter",
      "klasse": "",
      "bereiche": []
    },
    "boni": [
      {
        "ziel": "Attribut WE",
        "bonusart": "Verbesserung",
        "wert": 4,
        "wertQuelle": "fest",
        "attributQuelle": "CH",
        "klassenQuelle": "",
        "stufenFaktor": 1,
        "wirktGegenKoerperloseBeruehrung": false
      }
    ],
    "gebiet": "",
    "dauer": "1 Min./Stufe"
  },
  "z1827": {
    "id": "standard-admin-cd552f0a-ccf7-4edb-893a-8fc4626fe9d4",
    "name": "Wut",
    "kategorie": "Zauber",
    "aktiv": false,
    "beschreibung": "WUT\nSchule: Verzauberung (Zwang) [Geistesbeeinflussung];  \nGrad: BAR 2, HXM/MAG 3\nZeitaufwand: 1 Standard-Aktion\nKomponenten: V, G\nReichweite: Mittel (30 m + 3 m/Stufe)\nZiele: Eine bereitwillige Kreatur pro 3 Stufen, keine zwei  \nbeliebigen Ziele dürfen weiter als 9 m voneinander entfernt sein\nWirkungsdauer: Konzentration + 1 Runde/Stufe (A)\nRettungswurf: Nein; Zauberresistenz: Ja \nJede betroffene Kreatur erhält einen Moralbonus von +2 auf Stärke \nund Konstitution, einen Moralbonus von +1 auf Willenswürfe und \neinen Malus von – 2 auf die RK. Der Effekt ist ansonsten mit dem\nbarbarischen Kampfrausch identisch, außer dass das Ziel am Ende \ndes Kampfrauschs nicht erschöpft ist.",
    "quelle": "GRW S. 367",
    "angriffZuweisbar": false,
    "nutzerBonus": {
      "aktiv": false,
      "min": 1,
      "max": 20,
      "standard": 1
    },
    "stufenlogik": {
      "aktiv": false,
      "bezug": "charakter",
      "klasse": "",
      "bereiche": []
    },
    "boni": [
      {
        "ziel": "Angriff Nah",
        "bonusart": "Modifikator Attribut",
        "wert": 1,
        "wertQuelle": "fest",
        "attributQuelle": "CH",
        "klassenQuelle": "",
        "stufenFaktor": 1,
        "wirktGegenKoerperloseBeruehrung": false
      },
      {
        "ziel": "Schaden Nah",
        "bonusart": "Modifikator Attribut",
        "wert": 1,
        "wertQuelle": "fest",
        "attributQuelle": "CH",
        "klassenQuelle": "",
        "stufenFaktor": 1,
        "wirktGegenKoerperloseBeruehrung": false
      },
      {
        "ziel": "KMB",
        "bonusart": "Modifikator Attribut",
        "wert": 1,
        "wertQuelle": "fest",
        "attributQuelle": "CH",
        "klassenQuelle": "",
        "stufenFaktor": 1,
        "wirktGegenKoerperloseBeruehrung": false
      },
      {
        "ziel": "RW-Wille",
        "bonusart": "Moral",
        "wert": 1,
        "wertQuelle": "fest",
        "attributQuelle": "CH",
        "klassenQuelle": "",
        "stufenFaktor": 1,
        "wirktGegenKoerperloseBeruehrung": false
      },
      {
        "ziel": "RW-Zähigkeit",
        "bonusart": "Modifikator Attribut",
        "wert": 1,
        "wertQuelle": "fest",
        "attributQuelle": "CH",
        "klassenQuelle": "",
        "stufenFaktor": 1,
        "wirktGegenKoerperloseBeruehrung": false
      },
      {
        "ziel": "Rüstungsklasse",
        "bonusart": "Malus",
        "wert": -2,
        "wertQuelle": "fest",
        "attributQuelle": "CH",
        "klassenQuelle": "",
        "stufenFaktor": 1,
        "wirktGegenKoerperloseBeruehrung": false
      }
    ],
    "gebiet": "",
    "dauer": ""
  }
};

  bisherigeZauberwirkungen.z1706={
    id:"zauberwirkung-z1706",name:"Verlangsamen",kategorie:"Zauber",
    dauer:"1 Runde/Stufe",
    boni:["Angriff Nah","Angriff Fern","Rüstungsklasse","RW-Reflex"]
      .map(ziel=>({ziel,bonusart:"Malus",wert:-1}))
  };

  for (const [id,art,wert] of [["z503","Glück",1],["z690","Moral",2],["pdf0038","Moral",4]]) {
    bisherigeZauberwirkungen[id].boni.push({ziel:"Fertigkeitswürfe",bonusart:art,wert,wertQuelle:"fest"});
  }
  const goettlicheGunst = bisherigeZauberwirkungen.z633;
  goettlicheGunst.stufenlogik.bereiche = [{min:1,max:5,wert:1},{min:6,max:8,wert:2},{min:9,max:99,wert:3}];
  for (const b of [...goettlicheGunst.boni]) {
    goettlicheGunst.boni.push({...b,ziel:b.ziel.replace("Angriff","Schaden")});
  }

  function zauberwirkung(z) {
    return z && (Object.hasOwn(z,"wirkung") ? z.wirkung : bisherigeZauberwirkungen[z.id]);
  }

  window.pfAktiveTempozauber = status => {
    const aktiv = id => {
      const z=daten.zauber.find(spell=>spell.id===id);
      const wirkung=zauberwirkung(z);
      return !!(wirkung && status[wirkung.name]);
    };
    return {hast:aktiv("z663"),langsam:aktiv("z1706")};
  };

  window.pfZauberEffekte = async () => {
    await load();
    return daten.zauber.map(z=>zauberwirkung(z)).filter(e=>e?.boni?.length);
  };

  function faengeArt(z) {
    return z.id==="z933"?2:z.id==="z975"?1:0;
  }
  function passendeFaengeAngriffe(c) {
    return (c?.kampfwerte?.angriffe || []).slice(0,6).flatMap((a,i)=>{
      const ziel="A"+(i+1);
      const waffe=(c.ausruestung||[]).some(e=>(e.angriffe||[]).includes(ziel) && /Waffe$/.test(e.gegenstand?.kategorie||""));
      return a.art==="Nah" && !waffe &&
        (["primaer","sekundaer"].includes(a.modus) || /waffenlos|unbewaffnet/i.test(a.name||""))
        ? [{ziel,name:a.name}] : [];
    });
  }
  window.pfFaengeZiele = (effekt,c,ziele) => {
    if (![bisherigeZauberwirkungen.z933.id,bisherigeZauberwirkungen.z975.id].includes(effekt.id)) return null;
    const alle=passendeFaengeAngriffe(c).map(a=>a.ziel);
    const alleAktiv=effekt.id===bisherigeZauberwirkungen.z933.id && (effektOptionenFuerCharakter(effekt.id,c?.id).faengeAlle ??
      effektOptionenFuerCharakter(effekt.id,c?.id).modus!=="einzeln")===true;
        const gespeichert=effektOptionenFuerCharakter(effekt.id,c?.id).faengeAngriffId;
    const index=gespeichert ? c?.kampfwerte?.angriffe?.findIndex(a=>a.id===gespeichert) : null;
    const auswahl=gespeichert ? ["A"+(index+1)] : ziele;
    return {ziele:alleAktiv?alle:auswahl.filter(z=>alle.includes(z)).slice(0,1),alle:alleAktiv};
  };

  const waffenZauberIds = ["z976", "z934"];
  function passendeWaffenZauberZiele(c) {
    const angriffe = c?.kampfwerte?.angriffe || [];
    const inventar = c?.ausruestung || [];
    const istWaffe = e => e.angelegt &&
      /^(Gewöhnliche|Magische) Waffe$/.test(e.gegenstand?.kategorie || "") &&
      !window.PF_MUNITION?.typMunition(e.gegenstand);
    const waffen = inventar.filter(e => e.id && istWaffe(e))
      .map(e => ({ id: "waffe:" + e.id, name: e.gegenstand.name,
        ziele: (e.angriffe || []).filter(z => /^A(?:[1-9]|1[0-2])$/.test(z) && angriffe[Number(z.slice(1))-1]) }))
      .filter(e => e.ziele.length);
    if (normalisiereKlassen(c?.klassen).some(k => k.name === "Mönch" && k.stufe > 0)) {
      for (const [index, a] of angriffe.entries()) {
        const ziel = "A" + (index + 1);
        const zugeordnet = inventar.some(e => istWaffe(e) && (e.angriffe || []).includes(ziel));
        if (a.id && a.art === "Nah" && !zugeordnet && /waffenlos|unbewaffnet/i.test(a.name || "")) {
          waffen.push({ id: "angriff:" + a.id, name: a.name, ziele: [ziel] });
        }
      }
    }
    return waffen;
  }
  window.pfIstWaffenZauber = id => waffenEffektIds.has(id);
  window.pfWaffenZauberZiele = (effekt, c) => {
    if (!window.pfIstWaffenZauber(effekt.id)) return null;
    const id = effektOptionenFuerCharakter(effekt.id, c?.id).waffenZauberZiel;
    return passendeWaffenZauberZiele(c).find(z => z.id === id)?.ziele || [];
  };

  const situationsZauber = {...{"z213":"böse Kreaturen","z238":"chaotische Kreaturen","z649":"gute Kreaturen","pdf0029":"rechtschaffene Kreaturen"},"z1329":"böse Kreaturen","z1331":"chaotische Kreaturen","z1335":"gute Kreaturen","z1337":"rechtschaffene Kreaturen","z1580":"Todeszauber und magische Todeseffekte"};
  let zauberNachId = new Map();
  let waffenEffektIds = new Set();
  let situationsEffektIds = new Set();
  let schutzgewandEffektId;
  window.pfIstSituationsZauber = id => situationsEffektIds.has(id);
  window.pfIstSchutzgewand = id => schutzgewandEffektId != null && id === schutzgewandEffektId;
  window.pfSituationsZauberHinweise = (liste,rk) => Object.entries(situationsZauber).flatMap(([id,bedingung]) => {
    const w = zauberwirkung(zauberNachId.get(id));
    const e = w && liste.find(e => e.id === w.id && e.aktiv);
    const boni = e?.boni?.filter(b => rk ? b.ziel === "Rüstungsklasse" : b.ziel.startsWith("RW-"))
      .map(b => {
        const bonus = normalisiereBerechnungsBonus(b);
        return {...bonus,wert:dynamischerBonuswert(e,b,bonus)};
      }) || [];
    return boni.length ? [{name:e.name,bedingung,boni}] : [];
  });

  function wirkungDialog(z,zs,danach) {
    const w=zauberwirkung(z), c=ch();
    if(!c || !w) return;
    if(document.getElementById("zauberWirkungDialog")) return;
    const d=document.createElement("dialog");
    d.id="zauberWirkungDialog";
    const form=document.createElement("form");
    d.append(form);
    const titel=document.createElement("h3");
    titel.textContent=z.name;
    form.append(titel);
    const feld=document.createElement("input");
    feld.type="number"; feld.required=true; feld.min="1"; feld.max="99"; feld.step="1";
    feld.value=String(zs ?? (effektStufeFuerCharakter(w.id)||""));
    feld.readOnly=zs!=null;
    const label=document.createElement("label");
    label.append("Zauberstufe ",feld);
    form.append(label);
    const art=faengeArt(z);
    const waffenZauber=waffenZauberIds.includes(z.id);
    const schutzgewand=z.id==="z982";
    const ziel=document.createElement("select");
    if(art){
      ziel.append(new Option("Angriff auswählen",""));
      if(art===2)ziel.append(new Option("Alle natürlichen Angriffe (+1)","alle"));
      for(const a of passendeFaengeAngriffe(c)) ziel.append(new Option(a.ziel+" · "+a.name,a.ziel));
      ziel.required=true;
      const l=document.createElement("label");l.append("Ziel ",ziel);form.append(l);
    }
    if (schutzgewand) {
      ziel.append(new Option("Rüstung oder Schild auswählen", ""));
      const auswahl = window.PF_AUSR?.schutzgewandZiele(c) || [];
      for (const e of auswahl) {
        const art = e.belegtePlaetze[0];
        ziel.append(new Option(art+" · "+e.gegenstand.name,e.id));
      }
      ziel.value = effektOptionenFuerCharakter(w.id,c.id).schutzgewandZiel || "";
      if (ziel.selectedIndex < 0) ziel.selectedIndex = 0;
      ziel.required = true;
      ziel.addEventListener("change",()=>ziel.setCustomValidity(""));
      const l = document.createElement("label");
      l.append("Ziel ",ziel);
      form.append(l);
      if (!auswahl.length) {
        const hinweis = document.createElement("p");
        hinweis.textContent = "Lege eine Rüstung oder einen Schild mit bekannten RK- und Verbesserungswerten an.";
        form.append(hinweis);
      }
    }
    if (waffenZauber) {
      ziel.append(new Option("Waffe auswählen", ""));
      const waffen = passendeWaffenZauberZiele(c);
      for (const waffe of waffen) {
        ziel.append(new Option(waffe.ziele.join(", ") + " · " + waffe.name, waffe.id));
      }
      ziel.value = effektOptionenFuerCharakter(w.id,c.id).waffenZauberZiel || "";
      if (ziel.selectedIndex < 0) ziel.selectedIndex = 0;
      ziel.required = true;
      const l = document.createElement("label");
      l.append("Ziel ", ziel);
      form.append(l);
      if (!waffen.length) {
        const hinweis = document.createElement("p");
        hinweis.textContent = "Lege eine Waffe an und ordne sie einem Angriff zu.";
        form.append(hinweis);
      }
    }
    const knopf=(name,fn)=>{const b=document.createElement("button");b.type="button";b.textContent=name;b.onclick=fn;form.append(b);return b};
    const save=knopf("Wirkung anwenden",null);save.type="submit";
    const beenden=knopf("Wirkung beenden",()=>aendern(false));
    beenden.hidden=!ladeStatus()[w.name];
    knopf("Schließen",()=>d.close());
    function aendern(aktiv){
      if(ch()?.id!==c.id) return;
      const e=effekte.find(e=>e.id===w.id);
      if(!e) return;
      if(aktiv){
        if (schutzgewand && !window.PF_AUSR?.schutzgewandZiele(c).some(e=>e.id===ziel.value)) {
          ziel.setCustomValidity("Bitte wähle eine aktuell getragene Rüstung oder einen Schild.");
          ziel.reportValidity();
          return;
        }
        setzeEffektStufeFuerCharakter(e.id,Number(feld.value),c.id);
        if (schutzgewand) {
          setzeEffektOptionenFuerCharakter(e.id,{schutzgewandZiel:ziel.value},c.id);
        }
        if (waffenZauber) {
          setzeEffektOptionenFuerCharakter(e.id,{waffenZauberZiel:ziel.value},c.id);
        }
        if(art){
          setzeEffektOptionenFuerCharakter(e.id,{faengeAlle:ziel.value==="alle",modus:ziel.value==="alle"?"alle":"einzeln",faengeAngriffId:c.kampfwerte?.angriffe?.[Number(ziel.value.slice(1))-1]?.id ?? null},c.id);
          setzeAngriffszieleFuerEffekt(e,ziel.value==="alle"?[]:[ziel.value],c.id);
        }
      }
      const status=ladeStatus();
      if(aktiv && (z.id==="z663" || z.id==="z1706")){
        const gegenId=z.id==="z663"?"z1706":"z663";
        const gegenWirkung=zauberwirkung(daten.zauber.find(spell=>spell.id===gegenId));
        const gegeneffekt=effekte.find(eintrag=>eintrag.id===gegenWirkung?.id);
        if(gegeneffekt && status[gegeneffekt.name]){
          status[gegeneffekt.name]=false;
          gegeneffekt.aktiv=false;
          window.pfZeitEffektAktiviert?.(c.id,gegeneffekt,false);
        }
      }
      status[e.name]=aktiv;
      speichereStatus(status);
      e.aktiv=aktiv;
      window.pfZeitEffektAktiviert?.(c.id,e,aktiv);
      baueEffektliste();aktualisiereAlleAnsichten();
      d.close();danach?.();
    }
    form.onsubmit=event=>{event.preventDefault();aendern(true)};
    d.addEventListener("close",()=>d.remove(),{once:true});
    document.body.append(d);d.showModal();
  }
  window.pfZauberEffektDialog = (id,danach) => {
    const z=daten.zauber.find(v=>zauberwirkung(v)?.id===id);
    if(!z) return false;
    wirkungDialog(z,null,danach);
    return true;
  };
  function zauberBearbeitenKnopf(z,vorher){
    const button=document.createElement("button");
    button.type="button";
    button.className="icon-button";
    button.textContent="✎";
    button.title="Zauber bearbeiten";
    button.setAttribute("aria-label",z.name+" bearbeiten");
    button.onclick=()=>{
      if(!adminAktiv())return;
      vorher?.();
      oeffneZauberEditor(z,null,null,!!z.standard);
    };
    return button;
  }
  window.pfZauberBearbeitenAktion = effektId => {
    if(!adminAktiv())return null;
    const z=daten.zauber.find(spell=>zauberwirkung(spell)?.id===effektId);
    return z?zauberBearbeitenKnopf(z):null;
  };

  function wirkungRune(z,zs,danach){
    const b=document.createElement("button");b.type="button";
    const aktiv=!!ladeStatus()[zauberwirkung(z).name];
    b.setAttribute("aria-label","Zauberwirkung: "+z.name);
    b.setAttribute("aria-pressed",String(aktiv));
    b.className="zauberwirkung-rune"+(aktiv?" aktiv":"");
    if(aktiv){const img=document.createElement("img");img.src="assets/runes/Zauber.png";img.alt="";b.append(img);}
    b.onclick=()=>wirkungDialog(z,zs,danach);
    return b;
  }

  function kombiniereDaten(){
    const basis=(basisDaten?.zauber||[]).map(normZauber), aender=readJson(ADMIN_AENDERUNGEN_KEY,{}), benutzer=readJson(BENUTZER_KEY,[]), adminNeu=readJson(ADMIN_NEU_KEY,[]);
    const merged=basis.map(z=>{
      if(!aender[z.id])return z;
      const override={...aender[z.id]};
      // Alte lokale Admin-Kurztexte dürfen aktualisierte PDF-Beschreibungen nicht verdecken.
      if(String(z.beschreibung||"").length>300 && String(override.beschreibung||"").length<300)delete override.beschreibung;
      return normZauber({...z,...override,id:z.id});
    });
    daten={zauber:[...merged,...benutzer.map(normZauber),...adminNeu.map(z=>normZauber({...z,standard:true}))].map(z=>{
      const wirkung=zauberwirkung(z);
      return wirkung ? {...z,wirkung} : z;
    })};
    zauberNachId = new Map(daten.zauber.map(z => [z.id,z]));
    const effektId = id => zauberwirkung(zauberNachId.get(id))?.id;
    waffenEffektIds = new Set(waffenZauberIds.map(effektId).filter(Boolean));
    situationsEffektIds = new Set(Object.keys(situationsZauber).map(effektId).filter(Boolean));
    schutzgewandEffektId = effektId("z982");
  }
  async function load(){if(basisDaten)return;try{const r=await fetch("data/zauber.json?v=62.42");if(!r.ok)throw new Error();basisDaten=await r.json()}catch{basisDaten={zauber:[]}}kombiniereDaten();}
  // Datenbank benutzt den historischen Klassenschlüssel „Kampfmagier“.
  // Anzeige und Charakterdaten verwenden „Kampfmagus“; keine Datenbankmutation.
  const ZAUBERKLASSEN_DATENBANK = Object.freeze({
    Alchemist:"Alchemisten", Barde:"Barden", Druide:"Druiden", Hexe:"Hexen", Kampfmagus:"Kampfmagier"
  });
  function zauberKlassenKey(name){
    return Object.hasOwn(ZAUBERKLASSEN_DATENBANK,name)?ZAUBERKLASSEN_DATENBANK[name]:name;
  }
  function zauberGrad(z,name){
    const grad=z?.klassen?.[zauberKlassenKey(name)]??z?.klassen?.[name];
    return grad===undefined?undefined:Number(grad);
  }
  function gradVorhanden(k,g){
    return daten.zauber.some(z=>zauberGrad(z,k.name)===Number(g));
  }
  function touchWert(fern=false){const c=ch(),gab=typeof charakterGAB==="function"?Number(charakterGAB(c)||0):Number(c?.gab||0),a=mod(c,fern?"GE":"ST"),groesse=typeof groessenModifikatorAngriffRk==="function"?Number(groessenModifikatorAngriffRk(c)||0):0;return gab+a+groesse;}

  function metaErlernt(c){const raw=c?.metamagieErlernt;return Array.isArray(raw)?raw:[]}
  function metaSetErlernt(c,ids){c.metamagieErlernt=[...new Set(ids)].filter(id=>METAMAGIE.some(m=>m.id===id));save()}
  function metaAnwendung(c,zid){c.zauberMetamagie=c.zauberMetamagie&&typeof c.zauberMetamagie==="object"?c.zauberMetamagie:{};const a=c.zauberMetamagie[zid];return Array.isArray(a)?a:[]}
  function metaSetAnwendung(c,zid,ids){c.zauberMetamagie=c.zauberMetamagie&&typeof c.zauberMetamagie==="object"?c.zauberMetamagie:{};c.zauberMetamagie[zid]=[...new Set(ids)].filter(id=>METAMAGIE.some(m=>m.id===id));save()}
  function metaDefs(ids){return ids.map(id=>METAMAGIE.find(m=>m.id===id)).filter(Boolean)}
  function metaSlotZusatz(defs){return defs.reduce((n,m)=>n+(Number.isFinite(Number(m.slot))?Number(m.slot):0),0)}
  function metaHoehenZusatz(defs){const m=defs.find(x=>x.typ==="hoehen");return m?1:0}
  function metaEffektiverGrad(g,defs){return Math.min(9,Number(g)+metaHoehenZusatz(defs))}
  function metaSlotGrad(g,defs){return Math.min(9,Number(g)+metaSlotZusatz(defs)+metaHoehenZusatz(defs))}
  function metaReichweiteText(z,x,defs){const basis=reichweiteMeter(z.reichweite,x.zs);const faktor=defs.some(m=>m.typ==="reichweite")?2:1;if(basis===null)return reichweiteText(z.reichweite,x.zs);const e=einheit(),m=basis*faktor;if(e==="ft")return `${runde(m/0.3)} ft`;if(e==="feld")return `${runde(m/1.5)} Felder`;return `${runde(m)} m`}
  function metaDauerText(z,x,defs){const r=dauerRunden(z.dauer,Number(x.zs||0));if(r===null)return String(z.dauer||"");const faktor=defs.some(m=>m.typ==="dauer")?2:1;const rr=r*faktor;return `${z.dauer} (${formatDauerWert(z.dauer,rr)})`}
  function metaNameZusatz(defs){return defs.length?` [${defs.map(m=>m.name.replace(/^Zauber /,"").replace(/ zaubern$/,"" )).join(", ")}]`:""}

  function renderMetamagie(c){
    const box=document.createElement("section");box.className="zauber-karte-55 zauber-metamagie-558";
    const gelernt=new Set(metaErlernt(c));
    box.innerHTML=`<div class="zauber-metamagie-kopf-5512"><strong>Metamagie-Talente</strong><span>${gelernt.size} erlernt</span><button type="button" class="zauber-toggle-5512" data-meta-toggle aria-expanded="${metamagieOffen}" aria-label="Metamagische Talente ${metamagieOffen?"zuklappen":"aufklappen"}">${metamagieOffen?"▴":"▾"}</button></div><div class="zauber-metamagie-inhalt-5512" ${metamagieOffen?"":"hidden"}><div class="zauber-hinweis-55">Quellen: GRW, EXP und ABR.</div><div class="zauber-metamagie-grid-558">${METAMAGIE.map(m=>`<label class="zauber-meta-talent-558${gelernt.has(m.id)?" aktiv":""}"><input type="checkbox" data-meta-lernen="${m.id}" ${gelernt.has(m.id)?"checked":""}><span><strong>${esc(m.name)}</strong><small>${m.quelle} · Slot +${m.slot==="variabel"?"variabel":m.slot}</small><em>${esc(m.hinweis)}</em></span></label>`).join("")}</div></div>`;
    root.append(box);
    box.querySelector('[data-meta-toggle]').onclick=()=>{metamagieOffen=!metamagieOffen;render()};
    box.querySelectorAll('[data-meta-lernen]').forEach(el=>el.onchange=()=>{metamagieOffen=true;const ids=new Set(metaErlernt(c));el.checked?ids.add(el.dataset.metaLernen):ids.delete(el.dataset.metaLernen);metaSetErlernt(c,[...ids]);render()});
  }

  function renderKlassen(c,klassen){
    const box=document.createElement("section");box.className="zauber-karte-55 zauber-klassenbox-5510";box.classList.toggle("zauber-mehrklassen-612",klassen.length>1);
    for(const k of klassen){
      const x=config(c,k.name),panel=document.createElement("div"),offen=offeneKlassen.has(k.name);panel.className="zauber-klassendetails-5510"+(k.name===klasseAktiv?" aktiv":"");
      panel.innerHTML=`<div class="zauber-klassenkopf-5512"><button type="button" class="zauber-klassenwahl-55" data-klasse aria-pressed="${k.name===klasseAktiv}" title="${esc(k.name)} als aktive Zauberklasse wählen"><span class="zauber-klassenname-5512">${esc(k.name)}</span><span class="zauber-klassenstufe-5512"> ${Number(k.stufe||0)}</span></button><span class="zauber-klasseninfo-5512">${x.attribut} · ${x.art} · ZS ${Number(x.zs||0)}</span><button type="button" class="zauber-toggle-5512" data-klasse-toggle aria-expanded="${offen}" aria-label="Einstellungen für ${esc(k.name)} ${offen?"zuklappen":"aufklappen"}">${offen?"▴":"▾"}</button></div><div class="zauber-klasseninhalt-5512" ${offen?"":"hidden"}><div class="zauber-klassenzeile-55"><label>Attribut <select data-a>${["ST","GE","KO","IN","WE","CH"].map(a=>`<option ${a===x.attribut?"selected":""}>${a}</option>`).join("")}</select></label><label>Art <select data-art><option value="vorbereitet" ${x.art==="vorbereitet"?"selected":""}>vorbereitet</option><option value="spontan" ${x.art==="spontan"?"selected":""}>spontan</option></select></label><label>ZS <input data-zs type="number" min="0" max="99" value="${Number(x.zs||0)}"></label></div></div>`;
      panel.querySelector('[data-klasse]').onclick=()=>{klasseAktiv=k.name;render()};
      panel.querySelector('[data-klasse-toggle]').onclick=()=>{offen?offeneKlassen.delete(k.name):offeneKlassen.add(k.name);render()};
      panel.querySelector('[data-a]').onchange=e=>{offeneKlassen.add(k.name);x.attribut=e.target.value;save();render()};
      panel.querySelector('[data-art]').onchange=e=>{offeneKlassen.add(k.name);x.art=e.target.value;save();render()};
      panel.querySelector('[data-zs]').onchange=e=>{offeneKlassen.add(k.name);x.zs=Math.max(0,Number(e.target.value)||0);x.zsAuto=x.zs===Number(k.stufe||0);x.letzteKlassenstufe=Number(k.stufe||0);save();render()};
      box.append(panel);
    }root.append(box);
  }

  function renderFokus(k,x){
    if(!Object.prototype.hasOwnProperty.call(FOKUS_KLASSEN,k.name))return;
    const box=document.createElement("section");box.className="zauber-karte-55 zauber-fokus-591";
    const max=x.fokus.max,used=x.fokus.verbraucht;
    const st=Number(k.stufe||0),chMod=mod(ch(),"CH");
    const berechnung=k.name==="Kleriker"?`Regelwert: 3 + CH-Modifikator (${fmt(chMod)}) = ${Math.max(0,3+chMod)} Anwendungen/Tag; Maximum manuell anpassbar.`:k.name==="Paladin"||k.name==="Antipaladin"?"Ab Stufe 4; verbraucht normalerweise zwei Anwendungen von Handauflegen bzw. Verderbnis je Fokussierung. Maximum manuell festlegen.":k.name==="Kriegspriester"?"Energie fokussieren kostet Inbrunst-Anwendungen; keine eigenen täglichen Fokus-Anwendungen. Maximum manuell festlegen.":"Nur mit passender Klassenfähigkeit. Anzahl richtet sich nach dieser Fähigkeit; Maximum manuell festlegen.";
    box.innerHTML=`<div class="zauber-metamagie-kopf-5512 pf-ressourcen-kopf-618"><strong>Energie fokussieren</strong><span>${max-used} frei / ${max} gesamt</span><button type="button" class="zauber-toggle-5512" data-fokus-toggle aria-expanded="${fokusOffen}" aria-label="Energie fokussieren ${fokusOffen?"zuklappen":"aufklappen"}">${fokusOffen?"▴":"▾"}</button></div><div class="pf-aufklapp-inhalt-616" ${fokusOffen?"":"hidden"}><div class="pf-fokus-eingabe-616"><label>Maximum <input type="number" min="0" max="99" inputmode="numeric" data-fokus-max value="${max}" aria-label="Maximale Anwendungen Energie fokussieren"></label></div><p class="zauber-fokus-hinweis-591"><em>${esc(berechnung)}</em></p><div class="zauber-fokus-slots-591" aria-label="Anwendungen Energie fokussieren">${Array.from({length:max},(_,i)=>`<button type="button" class="zauber-slot-554${i<used?" verbraucht":""}" data-fokus-slot="${i}" aria-label="${i<used?"Verbrauchte Anwendung wiederherstellen":"Anwendung verbrauchen"}" title="${i<used?"Wiederherstellen":"Verbrauchen"}">${i<used?'<img src="assets/runes/delete.png" alt="" aria-hidden="true">':''}</button>`).join("")}</div></div>`;
    root.append(box);
    box.querySelector('[data-fokus-toggle]').onclick=()=>{fokusOffen=!fokusOffen;render()};
    box.querySelector('[data-fokus-max]').onchange=e=>{x.fokus.max=Math.max(0,Math.min(99,Math.trunc(Number(e.target.value)||0)));x.fokus.verbraucht=Math.min(x.fokus.verbraucht,x.fokus.max);save();render()};
    box.querySelectorAll('[data-fokus-slot]').forEach(b=>b.onclick=()=>{const i=Number(b.dataset.fokusSlot);x.fokus.verbraucht=i<used?i:i+1;save();render()});
  }

  // Kampfmagus: Der arkane Vorrat ist ausschließlich eine Slot-Anzeige.
  // Die Waffenverstärkung wird als Sondereffekt auf der Effektseite aktiviert.
  function renderArkanerVorrat(k,x){
    if(k.name!=="Kampfmagus")return;
    const st=Math.max(0,Number(k.stufe||0));
    const regelwert=Math.max(0,Math.floor(st/2)+mod(ch(),"IN"));
    const a=x.arkanerVorrat||(x.arkanerVorrat={verbraucht:0});
    const max=Number.isFinite(Number(a.max))?Math.max(0,Math.min(99,Math.trunc(Number(a.max)))):regelwert;
    a.verbraucht=Math.min(max,Math.max(0,Number(a.verbraucht)||0));
    const box=document.createElement("section");box.className="zauber-karte-55 zauber-fokus-591";
    box.innerHTML=`<div class="zauber-fokus-kopf-591"><h3>Arkaner Vorrat · Kampfmagus</h3><label>Maximum <input type="number" min="0" max="99" inputmode="numeric" data-arkan-max value="${max}" aria-label="Maximale Punkte Arkaner Vorrat"></label></div><p class="zauber-fokus-hinweis-591"><em>Regelwert: ⌊Kampfmagus-Stufe ${st}/2⌋ + IN-Modifikator (${fmt(mod(ch(),"IN"))}) = ${regelwert} Punkte/Tag. Maximum manuell anpassbar. Waffenverstärkung auf der Effektseite aktivieren (Punkte manuell verwalten, Dauer 1 Minute).</em><br>${max-a.verbraucht} frei / ${max} gesamt</p><div class="zauber-fokus-slots-591" aria-label="Punkte Arkaner Vorrat">${Array.from({length:max},(_,i)=>`<button type="button" class="zauber-slot-554${i<a.verbraucht?" verbraucht":""}" data-arkan-slot="${i}" aria-label="${i<a.verbraucht?"Verbrauchten Punkt wiederherstellen":"Punkt verbrauchen"}" title="${i<a.verbraucht?"Wiederherstellen":"Verbrauchen"}">${i<a.verbraucht?'<img src="assets/runes/delete.png" alt="" aria-hidden="true">':''}</button>`).join("")}</div>`;
    root.append(box);
    box.querySelector('[data-arkan-max]').onchange=e=>{a.max=Math.max(0,Math.min(99,Math.trunc(Number(e.target.value)||0)));a.verbraucht=Math.min(a.verbraucht,a.max);save();render()};
    box.querySelectorAll('[data-arkan-slot]').forEach(el=>el.onclick=()=>{const i=Number(el.dataset.arkanSlot);a.verbraucht=i<a.verbraucht?i:i+1;save();render()});
  }
  // Klassenfähigkeiten: getrennte, manuell geführte Tageskontingente pro Charakter/Klasse.
  // Vorlagen sind Vorschläge, keine automatisch zugesicherten Klassenmerkmale.
  const FAeHIGKEIT_VORLAGEN={
    Alchemist:["Bomben","Mutagene"],Antipaladin:["Verderbnis","Grausamkeiten"],Arkanist:["Arkaner Vorrat"],
    Barbar:["Kampfrausch (Runden)"],Barde:["Bardenauftritt (Runden)"],Blutwüter:["Blutrausch (Runden)"],
    Druide:["Tiergestalt"],Ermittler:["Inspiration"],Hexe:["Hexereien (Anwendungen)"],
    Hexenmeister:["Macht des Blutes"],Inquisitor:["Richtspruch","Verderben (Runden)"],
    Jäger:["Tieraspekt (Minuten)"],Kampfmagus:[],Kämpfer:["Waffentraining / Sonderfähigkeiten"],
    Kleriker:["Domänenfähigkeiten"],Kriegspriester:["Inbrunst","Segnungen"],
    Magier:["Arkane Schule / Schulkräfte"],Mönch:["Ki-Vorrat"],Mystiker:["Offenbarungen"],
    Paladin:["Handauflegen","Böses niederstrecken"],Paktmagier:["Monster herbeizaubern"],
    Ritter:["Herausforderung"],Samurai:["Herausforderung"],Schamane:["Geisterfähigkeiten"],
    Schurke:["Schurkentricks (begrenzte Anwendungen)"],Skalde:["Wütender Gesang (Runden)"],
    Waldläufer:["Bevorzugter Feind / Sonderfähigkeiten"],Schütze:["Schneid (Punkte)"],
    Ninja:["Ki-Vorrat"],Raufbold:["Kampfflexibilität"],Mentalist:["Mentalmagie / Disziplinfähigkeiten"],
    Medium:["Geisterfähigkeiten"],Okkultist:["Mentalfokus"],Kinetiker:["Elementare Fähigkeiten"]
  };
  const VOLKSFAEHIGKEITEN={
    Gnom:["Tanzende Lichter","Geisterhaftes Geräusch","Zaubertrick","Mit Tieren sprechen"],
    Aasimar:["Tageslicht"],
    Drow:["Tanzende Lichter","Dunkelheit","Feenfeuer"],
    Tiefling:["Dunkelheit"],
    Katzenvolk:["Katzenglück"],
    "Halb-Ork":["Orkische Wildheit"]
  };

  function zeigeVolksfaehigkeit(c,name){
    const datenName={
      "Tanzende Lichter":"Dancing Lights",
      "Geisterhaftes Geräusch":"Ghost Sound",
      "Zaubertrick":"Prestidigitation",
      "Mit Tieren sprechen":"Speak with Animals",
      Tageslicht:"Daylight",Dunkelheit:"Darkness",Feenfeuer:"Faerie Fire"
    }[name];
    const ident=s=>String(s||"").trim().toLowerCase();
    const z=daten.zauber.find(v=>ident(v.name)===ident(name) || (datenName && ident(v.name_en)===ident(datenName)));
    if(z){
      const zs=Math.max(1,charakterGesamtstufe(c));
      const grade={Tageslicht:3,Dunkelheit:2,Feenfeuer:1,"Mit Tieren sprechen":1};
      const sg=10+(grade[name]??0)+mod(c,"CH");
      oeffneZauberPergament(z,{zs,sg});return;
    }
    const hinweise={
      Katzenglück:"Einmal pro Tag vor einem Reflexwurf ansagen. Würfle zweimal und verwende das bessere Ergebnis.",
      "Orkische Wildheit":"Einmal pro Tag kannst du nach dem Fall unter 0 TP für eine Runde weiterkämpfen, solange du noch lebst."
    };
    oeffneZauberPergament({name,beschreibung:hinweise[name]||"Der Zauber wurde im Lexikon nicht gefunden."});
  }

  function renderVolksfaehigkeiten(c,inhalt,namen){
    const gruppe=document.createElement("section");
    gruppe.className="pf-faehigkeiten-klasse pf-volksfaehigkeiten";
    const titel=document.createElement("h4");
    titel.textContent="Volksfähigkeiten · "+c.volk;
    gruppe.append(titel);
    if(c.volk==="Gnom" && attributAktuellerWert(c,"CH")<11){
      const hinweis=document.createElement("p");
      hinweis.textContent="Zauberähnliche Volksfähigkeiten erfordern Charisma 11.";
      gruppe.append(hinweis);
      inhalt.append(gruppe);
      return;
    }
    const stand=c.volksFaehigkeiten || (c.volksFaehigkeiten={});
    const verbraucht=stand[c.volk] || (stand[c.volk]={});
    for(const name of namen){
      const zeile=document.createElement("div");
      zeile.className="pf-faehigkeit-zeile";
      const details=document.createElement("button");
      details.type="button";
      details.className="pf-volksfaehigkeit-detail";
      details.textContent=name;
      details.title="Beschreibung anzeigen";
      let druck=null, timer=null, langerKlick=false;
      const abbrechen=()=>{
        clearTimeout(timer);
        timer=null;
        druck=null;
      };
      zeile.onpointerdown=e=>{
        if(!e.isPrimary || e.button!==0)return;
        abbrechen();
        langerKlick=false;
        druck={id:e.pointerId,x:e.clientX,y:e.clientY};
        timer=setTimeout(()=>{
          langerKlick=true;
          zeigeVolksfaehigkeit(c,name);
        },550);
      };
      zeile.onpointermove=e=>{
        if(druck?.id===e.pointerId && Math.hypot(e.clientX-druck.x,e.clientY-druck.y)>10)abbrechen();
      };
      zeile.onpointerup=zeile.onpointercancel=abbrechen;
      zeile.onpointerleave=e=>{if(e.pointerType==="mouse")abbrechen();};
      zeile.oncontextmenu=e=>{e.preventDefault();};
      zeile.addEventListener("click",e=>{
        if(!langerKlick || e.detail===0)return;
        langerKlick=false;
        e.stopImmediatePropagation();
      },true);
      details.onclick=()=>zeigeVolksfaehigkeit(c,name);
      const slots=document.createElement("div");
      slots.className="zauber-fokus-slots-591 pf-faehigkeit-slots";
      const slot=document.createElement("button");
      slot.type="button";
      function aktualisieren(){
        const genutzt=verbraucht[name]===true;
        slot.className="zauber-slot-554"+(genutzt?" verbraucht":"");
        slot.setAttribute("aria-label",name+(genutzt?" wiederherstellen":" verbrauchen"));
        slot.setAttribute("aria-pressed",String(genutzt));
        slot.replaceChildren();
        if(genutzt){const img=document.createElement("img");img.src="assets/runes/delete.png";img.alt="";slot.append(img);}
      }
      slot.onclick=()=>{
        const vorher=verbraucht[name];
        verbraucht[name]=vorher!==true;
        if(!speichereCharaktere())verbraucht[name]=vorher;
        aktualisieren();
      };
      aktualisieren();
      slots.append(slot);
      zeile.append(details,slots);gruppe.append(zeile);
    }
    inhalt.append(gruppe);
  }

  function renderKlassenFaehigkeiten(c){
    const klassen=Array.isArray(c.klassen)?c.klassen.filter(k=>k&&k.name&&Number(k.stufe||0)>0):[];
    const volksnamen=Object.hasOwn(VOLKSFAEHIGKEITEN,c.volk)?VOLKSFAEHIGKEITEN[c.volk]:[];
    if(!klassen.length && !volksnamen.length)return;
    c.klassenFaehigkeiten=c.klassenFaehigkeiten&&typeof c.klassenFaehigkeiten==='object'?c.klassenFaehigkeiten:{};
    const sek=document.createElement('section');sek.className='zauber-karte-55 pf-faehigkeiten-615';
    sek.innerHTML=`<div class="zauber-metamagie-kopf-5512 pf-ressourcen-kopf-618"><strong>Klassenfähigkeiten${volksnamen.length?' + Volksfähigkeiten':''}</strong><span></span><button type="button" class="zauber-toggle-5512" data-faehigkeiten-toggle aria-expanded="${faehigkeitenOffen}" aria-label="Klassenfähigkeiten ${faehigkeitenOffen?'zuklappen':'aufklappen'}">${faehigkeitenOffen?'▴':'▾'}</button></div>`;
    const inhalt=document.createElement('div');inhalt.className='pf-aufklapp-inhalt-616';inhalt.hidden=!faehigkeitenOffen;sek.append(inhalt);
    for(const k of klassen){
      const key=k.name,st=c.klassenFaehigkeiten[key]||(c.klassenFaehigkeiten[key]={eintraege:[],initialisiert:false});
      if(!Array.isArray(st.eintraege))st.eintraege=[];
      if(!st.initialisiert){st.eintraege=(FAeHIGKEIT_VORLAGEN[key]||[]).map(n=>({name:n,max:0,verbraucht:0}));st.initialisiert=true;}
      const wrap=document.createElement('div');wrap.className='pf-faehigkeiten-klasse';
      wrap.innerHTML='<h4>'+esc(key)+' · Stufe '+Number(k.stufe||0)+'</h4>';
      st.eintraege.forEach((e,j)=>{
        e.max=Math.max(0,Math.min(120,Math.trunc(Number(e.max)||0)));
        e.verbraucht=Math.max(0,Math.min(e.max,Math.trunc(Number(e.verbraucht)||0)));
        const row=document.createElement('div');row.className='pf-faehigkeit-zeile';
        row.innerHTML=`<div class="pf-faehigkeit-kopf"><label>Fähigkeit <input data-f-name value="${esc(e.name)}" aria-label="Name der Fähigkeit"></label><label>Maximum <input data-f-max type="number" inputmode="numeric" min="0" max="120" value="${e.max}"></label><button type="button" data-f-remove title="Fähigkeit entfernen">✕</button></div><small>${e.max-e.verbraucht} verfügbar / ${e.verbraucht} verbraucht · ${e.max} gesamt</small><div class="zauber-fokus-slots-591 pf-faehigkeit-slots">${Array.from({length:e.max},(_,i)=>`<button type="button" class="zauber-slot-554${i<e.verbraucht?' verbraucht':''}" data-f-slot="${i}" title="${i<e.verbraucht?'Wiederherstellen':'Verbrauchen'}" aria-label="${i<e.verbraucht?'Wiederherstellen':'Verbrauchen'}">${i<e.verbraucht?'<img src="assets/runes/delete.png" alt="" aria-hidden="true">':''}</button>`).join('')}</div>`;
        row.querySelector('[data-f-name]').onchange=ev=>{e.name=ev.target.value.trim();save();render()};
        row.querySelector('[data-f-max]').onchange=ev=>{e.max=Math.max(0,Math.min(120,Math.trunc(Number(ev.target.value)||0)));e.verbraucht=Math.min(e.max,e.verbraucht);save();render()};
        row.querySelector('[data-f-remove]').onclick=()=>{st.eintraege.splice(j,1);save();render()};
        row.querySelectorAll('[data-f-slot]').forEach(b=>b.onclick=()=>{const i=Number(b.dataset.fSlot);e.verbraucht=i<e.verbraucht?i:i+1;save();render()});
        wrap.append(row);
      });
      const add=document.createElement('button');add.type='button';add.className='pf-faehigkeit-add';add.textContent='+ Fähigkeit hinzufügen';add.onclick=()=>{st.eintraege.push({name:'Neue Fähigkeit',max:0,verbraucht:0});save();render()};wrap.append(add);inhalt.append(wrap);
    }
    if(volksnamen.length)renderVolksfaehigkeiten(c,inhalt,volksnamen);
    root.append(sek);
    sek.querySelector('[data-faehigkeiten-toggle]').onclick=()=>{faehigkeitenOffen=!faehigkeitenOffen;render()};
  }
  function bonusState(x){
    const b=x.bonus;
    if(!Array.isArray(b.quellen)){
      const old=String(b.quelle||"").replace(/^Domäne: |^Blutlinie: /,"");
      b.quellen=old&&BONUS_VORLAGEN[klasseAktiv]?.[old]?[old]:[];
      b.aenderungen={};
      if(b.quellen.length&&b.zauber&&Object.keys(b.zauber).length){
        const orig=BONUS_VORLAGEN[klasseAktiv][old].zauber;
        for(const [g,name] of Object.entries(b.zauber))if(name!==orig[g])b.aenderungen[old+":"+g]=name;
      }
    }
    b.aenderungen=b.aenderungen&&typeof b.aenderungen==="object"?b.aenderungen:{};
    b.verbraucht=b.verbraucht&&typeof b.verbraucht==="object"?b.verbraucht:{};
    b.vorbereitet=b.vorbereitet&&typeof b.vorbereitet==="object"?b.vorbereitet:{};
    return b;
  }
  function bonusEintraege(k,x){
    const b=bonusState(x),vorlagen=BONUS_VORLAGEN[k.name]||{},result=[];
    for(const quelle of b.quellen){
      const preset=vorlagen[quelle];if(!preset)continue;
      for(const [grad,standard] of Object.entries(preset.zauber)){
        const g=Number(grad),key=quelle+":"+g;
        const name=Object.prototype.hasOwnProperty.call(b.aenderungen,key)?b.aenderungen[key]:standard;
        if(name&&bonusDatenZauber(name))result.push({g,quelle,name,art:preset.art,abStufe:k.name==="Hexenmeister"?g*2+1:(k.name==="Hexe"||k.name==="Mystiker")?g*2:(GRAD_START[KLASSEN_PROGRESSION[k.name]]||{})[g]||99});
      }
    }
    return result;
  }
  function renderBonus(k,x){
    const vorlagen=BONUS_VORLAGEN[k.name]||{},b=bonusState(x),dom=k.name==="Kleriker"||k.name==="Druide";
    const titel=dom?"Domänen":k.name==="Hexenmeister"?"Blutlinie":k.name==="Hexe"?"Schutzherr":k.name==="Mystiker"?"Mysterium":"Bonuszauber & Sonderzauber";
    const box=document.createElement("details");box.className="zauber-karte-55 zauber-bonus-592 zauber-bonus-593";box.open=!!x.bonusOffen593;
    const eintraege=bonusEintraege(k,x);
    const optionen=Object.keys(vorlagen).sort((a,b)=>a.localeCompare(b,"de"));
    const auswahl=(nr)=>`<label>${dom?`Domäne ${nr}`:titel} <select data-bonus-auswahl594="${nr}"><option value="">– auswählen –</option>${optionen.map(q=>`<option value="${esc(q)}" ${b.quellen[nr-1]===q?"selected":""}>${esc(q)}${vorlagen[q].ober?` (Unterdomäne von ${esc(vorlagen[q].ober)})`:""} · ${esc(vorlagen[q].quelle||"")}</option>`).join("")}</select></label>`;
    const hinweis=dom?(k.name==="Druide"?"Naturdomäne anstelle des Tiergefährten. Unterdomänen ersetzen die zugehörige Domäne; sie werden nicht zusätzlich gewählt.":"Zwei verschiedene Domänen; ein gemeinsamer Domänenzauberplatz je Grad. Unterdomänen ersetzen die jeweilige Oberdomäne."):k.name==="Hexenmeister"?"Blutlinienzauber ab Klassenstufe 3, danach alle zwei Stufen.":k.name==="Hexe"?"Schutzherrenzauber ab Klassenstufe 2, danach alle zwei Stufen; die Zauber werden dem Vertrauten hinzugefügt.":k.name==="Mystiker"?"Mysteriumszauber ab Klassenstufe 2, danach alle zwei Stufen automatisch bekannt.":"Für diese Klasse sind in den vier gewählten Regelwerken keine entsprechenden Bonuszauber-Vorlagen hinterlegt.";
    box.innerHTML=`<summary class="zauber-bonus-kopf-592"><h3>${titel}</h3><span>${b.quellen.length?esc(b.quellen.join(" · ")):"Auswählen"} ▾</span></summary><div class="zauber-bonus-inhalt-592"><p class="zauber-bonus-hinweis-592"><em>${esc(hinweis)} Nur Zauber aus der bestehenden Datenbank werden angezeigt.</em></p><div class="zauber-bonus-quellen-593 zauber-bonus-selects-594">${optionen.length?auswahl(1)+(k.name==="Kleriker"?auswahl(2):""):"Keine Vorlagen aus den vier Regelwerken."}</div><div class="zauber-bonus-zeilen-592">${eintraege.sort((a,b)=>a.g-b.g||a.quelle.localeCompare(b.quelle,"de")).map(e=>`<div class="zauber-bonus-zeile-592${Number(k.stufe||0)>=e.abStufe?" zauber-bonus-verfuegbar-612":""}"><span class="zauber-bonus-grad-612">Grad ${e.g} · ${esc(e.quelle)}</span><label class="zauber-bonus-name-612"><span class="sr-only">Zauber</span><input aria-label="Zauber Grad ${e.g} ${esc(e.quelle)}" data-bonus-name593="${esc(e.quelle+":"+e.g)}" value="${esc(e.name)}" list="bonus-zauber-datenbank-610"></label><small>${Number(k.stufe||0)>=e.abStufe?"":`Ab Stufe ${e.abStufe}`}</small></div>`).join("")}</div></div>`;
    if(eintraege.length){const dl=document.createElement('datalist');dl.id='bonus-zauber-datenbank-610';dl.innerHTML=(daten.zauber||[]).map(z=>`<option value="${esc(z.name)}"></option>`).join('');box.append(dl)}
    root.append(box);
    box.addEventListener("toggle",()=>{x.bonusOffen593=box.open;save()});
    box.querySelectorAll('[data-bonus-auswahl594]').forEach(el=>el.onchange=()=>{
      const selections=[...box.querySelectorAll('[data-bonus-auswahl594]')].map(v=>v.value).filter(Boolean);
      if(dom&&selections.length===2){const [a,bv]=selections,pa=vorlagen[a]?.ober||a,pb=vorlagen[bv]?.ober||bv;if(pa===pb){el.value="";alert("Diese Unterdomänen gehören zur selben Oberdomäne. Bitte zwei verschiedene Domänen wählen.");return;}}
      b.quellen=selections;x.bonusOffen593=true;save();render();
    });
    box.querySelectorAll('[data-bonus-name593]').forEach(el=>el.onchange=()=>{const value=el.value.trim();if(!bonusDatenZauber(value)){alert("Nur Zauber aus der vorhandenen zauber.json sind zulässig.");render();return;}b.aenderungen[el.dataset.bonusName593]=value;save();render()});
    box.querySelectorAll('[data-bonus-reset593]').forEach(el=>el.onclick=()=>{delete b.aenderungen[el.dataset.bonusReset593];save();render()});
  }
  function effektBoni616(){
    if(typeof berechneBonusErgebnis!=="function")return {};
    return berechneBonusErgebnis(typeof effekte!=="undefined"?effekte:[]);
  }
  function detailsWert616(label,teile,effektZiel){
    const alle=typeof sammleAktiveBoni==="function"?sammleAktiveBoni(typeof effekte!=="undefined"?effekte:[]).filter(b=>b.ziel===effektZiel):[];
    const boni=typeof berechneBonusErgebnis==="function"?berechneBonusErgebnis(typeof effekte!=="undefined"?effekte:[]):{};
    const effektWert=Number(boni[effektZiel]||0), basis=teile.reduce((sum,p)=>sum+Number(p[1]||0),0),sum=basis+effektWert;
    const fmtNum=v=>fmt(Number(v||0));
    const summary=teile.map(([name,w])=>`${esc(name)} ${fmtNum(w)}`).join(" · ")+` · Effekte ${fmtNum(effektWert)} = ${fmtNum(sum)}`;
    const komponenten=teile.map(([name,w])=>`<div class="bonus-detail-zeile"><strong>${fmtNum(w)}</strong><span>Grundwert</span><span>${esc(name)}</span><small>berücksichtigt</small></div>`).join("");
    const effe=alle.map(b=>`<div class="bonus-detail-zeile"><strong>${fmtNum(b.wert)}</strong><span>${esc(b.bonusart)}</span><span>${esc(b.effektName||"Effekt")}</span><small>Aktiver Effekt – Stapelregeln gelten</small></div>`).join("");
    return {sum,html:`<p class="bonus-detail-summe">${summary}</p><div class="bonus-detail-liste">${komponenten}${effe||'<p>Keine weiteren aktiven Effekte.</p>'}</div>`};
  }
  function renderWerte(c,k,x){
    const am=mod(c,x.attribut),aw=attrWert(c,x.attribut),boni=effektBoni616(),
      zsBasis=Number(x.zs||0), zsEffekt=Number(boni["Zauberstufe (ZS)"]||0),zs=zsBasis+zsEffekt,
      gab=typeof charakterGAB==="function"?Number(charakterGAB(c)||0):Number(c?.gab||0),
      groesse=typeof groessenModifikatorAngriffRk==="function"?Number(groessenModifikatorAngriffRk(c)||0):0,
      konzD=detailsWert616("Konzentration",[["Zauberstufe",zs],[x.attribut+"-Modifikator",am],["Manueller Bonus",Number(x.konzBonus||0)]],"Konzentration"),
      zrD=detailsWert616("ZR überwinden",[["Zauberstufe",zs],["Manueller Bonus",Number(x.zrBonus||0)]],"ZR überwinden"),
      nahD=detailsWert616("Berührung Nah",[["Grundangriffsbonus",gab],["ST-Modifikator",mod(c,"ST")],["Größenmodifikator",groesse]],"Angriff Nah"),
      fernD=detailsWert616("Berührung Fern",[["Grundangriffsbonus",gab],["GE-Modifikator",mod(c,"GE")],["Größenmodifikator",groesse]],"Angriff Fern"),
      konz=konzD.sum,zr=zrD.sum,mg=maxGrad(c,x),kg=klassenMaxGrad(k),nah=nahD.sum,fern=fernD.sum;
    effektiveGrade(k,x,c);
    const box=document.createElement("section");box.className="zauber-karte-55";
    box.innerHTML=`<div class="zauber-kopf-55"><h3>${esc(k.name)} ${Number(k.stufe||0)} · ZS ${zs} · ${x.attribut} ${aw} (${fmt(am)})</h3><label>Reichweite <select id="zauberEinheit55"><option value="m">Meter</option><option value="feld">Felder</option><option value="ft">Feet</option></select></label></div><div class="zauber-werte-55"><div class="zauber-wert-55" data-wert616="konz" role="button" tabindex="0" title="Berechnung anzeigen">Konzentration<strong>W20 ${fmt(konz)}</strong><small>ZS ${fmt(zs)} + ${x.attribut}-Mod ${fmt(am)}</small></div><div class="zauber-wert-55" data-wert616="zr" role="button" tabindex="0" title="Berechnung anzeigen">ZR überwinden<strong>W20 ${fmt(zr)}</strong><small>Zauberstufe ${fmt(zs)}</small></div><div class="zauber-wert-55" data-wert616="nah" role="button" tabindex="0" title="Berechnung anzeigen">Berührung Nah<strong>W20 ${fmt(nah)}</strong><small>GAB + ST-Mod + Größe + Effekte</small></div><div class="zauber-wert-55" data-wert616="fern" role="button" tabindex="0" title="Berechnung anzeigen">Berührung Fern<strong>W20 ${fmt(fern)}</strong><small>GAB + GE-Mod + Größe + Effekte</small></div></div><div class="zauber-gradmodus-5510"><label><input type="checkbox" id="zauberGradeAuto5510" ${x.gradeAuto?"checked":""}> Zaubergrade automatisch nach Klassenstufe</label><small>Klassenmaximum: Grad ${kg<0?"–":kg} · Attributsmaximum: Grad ${mg<0?"–":mg}</small></div><div class="zauber-sg-grid-55">${Array.from({length:10},(_,g)=>{const aktiv=x.aktiveGrade.includes(g),vorhanden=gradVorhanden(k,g),attributOk=g<=mg,klasseOk=g<=kg;return `<button type="button" class="zauber-sg-55${aktiv?" aktiv":""}" data-grad="${g}" ${vorhanden&&attributOk&&klasseOk&&!x.gradeAuto?"":"disabled"} aria-pressed="${aktiv}" title="${x.gradeAuto?"Automatische Freischaltung aktiv":!vorhanden?"Für diese Klasse sind in der Datenbank keine Zauber dieses Grades vorhanden":!klasseOk?`Klassenstufe ${Number(k.stufe||0)} reicht noch nicht für Grad ${g}`:!attributOk?`${x.attribut} ${aw}: Für Grad ${g} wird mindestens ${10+g} benötigt`:"Grad für diesen Charakter ein-/ausblenden"}">Grad ${g}</button>`}).join("")}</div>`;
    root.append(box);
    const wertDetails616={konz:konzD,zr:zrD,nah:nahD,fern:fernD};
    box.querySelectorAll('[data-wert616]').forEach(el=>{const show=()=>{const d=wertDetails616[el.dataset.wert616];let dlg=document.getElementById('zauberWertDialog616');if(!dlg){dlg=document.createElement('dialog');dlg.id='zauberWertDialog616';dlg.className='zauber-wert-dialog-616';document.body.append(dlg)}dlg.innerHTML=`<div class="bonus-detail-kopf"><h3>${esc(el.textContent.split('W20')[0].trim())}</h3><button type="button" aria-label="Schließen">×</button></div><div class="zauber-dialog-inhalt-617">${d.html}</div>`;dlg.querySelector('button').onclick=()=>dlg.close();dlg.showModal()};el.onclick=show;el.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();show()}}});
    box.querySelector('#zauberGradeAuto5510').onchange=e=>{x.gradeAuto=e.target.checked;if(x.gradeAuto)x.aktiveGrade=autoGrade(k,x,c);save();render()};const sel=box.querySelector('#zauberEinheit55');sel.value=einheit();sel.onchange=()=>{localStorage.setItem(EINHEIT_KEY,sel.value);render()};
    box.querySelectorAll('[data-grad]').forEach(b=>b.onclick=()=>{const g=Number(b.dataset.grad);if(g>mg||g>kg||x.gradeAuto)return;x.aktiveGrade=x.aktiveGrade.includes(g)?x.aktiveGrade.filter(v=>v!==g):[...x.aktiveGrade,g].sort((a,b)=>a-b);save();render()});
  }

  const QUELLEN_KUERZEL={"Grundregelwerk":"GRW","Expertenregeln":"EXP","Ausbauregeln: Magie":"ABR","Ausbauregeln II: Kampf":"ABR II"};
  function quellenText(z){const de=z.regelwerk?`${QUELLEN_KUERZEL[z.regelwerk]||z.regelwerk}${z.seite?` S. ${z.seite}`:""}`:"";const en=z.regelwerk_en?`${z.regelwerk_en}${z.seite_en?` p. ${z.seite_en}`:""}`:"";return [de,en].filter(Boolean).join(" / ")}
  function dauerRunden(text,zs){
    const t=String(text||"").replace(/\s+/g,"").replace(/Min/g,"min"); if(!t)return null; let m;
    if((m=t.match(/^(\d*)Rd\/St$/i)))return (Number(m[1]||1)*zs);
    if((m=t.match(/^(\d*)Rd\/(\d+)St$/i)))return Number(m[1]||1)*Math.floor(zs/Number(m[2]));
    if((m=t.match(/^(\d*)min\/St$/i)))return Number(m[1]||1)*10*zs;
    if((m=t.match(/^(\d*)h\/St$/i)))return Number(m[1]||1)*600*zs;
    if((m=t.match(/^(\d*)Tag\/St$/i)))return Number(m[1]||1)*14400*zs;
    if((m=t.match(/^(\d+)Rd$/i)))return Number(m[1]);
    if((m=t.match(/^(\d+)min$/i)))return Number(m[1])*10;
    if((m=t.match(/^(\d+)h$/i)))return Number(m[1])*600;
    if((m=t.match(/^(\d+)Rd\+(\d*)Rd\/St$/i)))return Number(m[1])+Number(m[2]||1)*zs;
    return null;
  }
  function dauerIstStundenProStufe(text){
    const t=String(text||"").replace(/\s+/g,"").replace(/Stunden?/gi,"h").replace(/Std\.?/gi,"h");
    return /^(?:\d*)h\/St$/i.test(t)||/^(?:\d*)Tag\/St$/i.test(t);
  }
  function formatDauerWert(text,runden){
    const r=Math.max(0,Number(runden)||0);
    if(dauerIstStundenProStufe(text)){
      const stunden=r/600;
      return `${runde(stunden)} Std.`;
    }
    return `${runde(r)} Runde${r===1?"":"n"}`;
  }
  function dauerText(text,zs){const r=dauerRunden(text,zs);return r===null?String(text||""):`${text} (${formatDauerWert(text,r)})`}
  function rwText(text,sg){const t=String(text||"").trim();if(!t)return "";const hatRw=!/^-$/.test(t)&&!/^kein/i.test(t);return hatRw?`${t} (SG ${sg})`:t}
  function zeitText(t){const v=String(t||"").trim();const m={A:"1 Standard-Aktion",SA:"1 Schnelle Aktion",AA:"1 Augenblickliche Aktion"};return m[v]||v.replace(/^(\d+)Rd$/i,"$1 Runde(n)").replace(/^(\d+)min$/i,"$1 Minute(n)").replace(/^(\d+)h$/i,"$1 Stunde(n)")||"–"}
  function komponentenText(t){const v=String(t||"").trim();if(!v)return "–";const a=[];if(/v/i.test(v))a.push("V");if(/g/.test(v))a.push("G");if(/m/i.test(v))a.push("M");if(/f/i.test(v))a.push("F");if(/[A-Z]G/.test(v)||v.includes("G"))a.push("GF");return [...new Set(a)].join(", ")||v}
  function reichweitenArt(t){const v=String(t||"").trim();if(!v)return "–";if(/berührung/i.test(v))return "Berührung";if(/^(du|persönlich)$/i.test(v))return "Persönlich";if(/∞|unbegrenzt/i.test(v))return "Unbegrenzt";if(/^7[,.]5m\+1[,.]5m\/2St$/i.test(v))return "Nah";if(/^30m\+3m\/St$/i.test(v))return "Mittel";if(/^120m\+12m\/St$/i.test(v))return "Weit";return "Fest/Sonder"}
  function reichweiteMitArt(z,x,defs){const art=reichweitenArt(z.reichweite);const wert=metaReichweiteText(z,x,defs);return art==="–"?wert:(art==="Berührung"||art==="Persönlich"||art==="Unbegrenzt")?art:`${art} (${wert})`}
  function zrInfo(z,x,boni){const raw=z.zauberresistenz;if(raw===true||/^(ja|j|yes)$/i.test(String(raw||"")))return `Ja · W20 ${fmt(Number(x.zs||0)+Number(boni["Zauberstufe (ZS)"]||0)+Number(x.zrBonus||0)+Number(boni["ZR überwinden"]||0))}`;if(raw===false||/^(nein|n|no)$/i.test(String(raw||"")))return "Nein";if(/siehe\s*text/i.test(String(raw||"")))return "siehe Text";return "–"}
  function zauberHtml(z,k,x,g,{c,boni,attributMod,maxGradVerf}){
    const erlernt=new Set(metaErlernt(c)), angewandt=metaAnwendung(c,z.id).filter(id=>erlernt.has(id)), defs=metaDefs(angewandt), effGrad=metaEffektiverGrad(g,defs), slotGrad=metaSlotGrad(g,defs), sg=10+effGrad+attributMod+Number(x.sgBonus||0),source=quellenText(z),spontan=x.art==="spontan",gelernt=ids(x,g).includes(z.id),p=prepZauberAnzahl(x,z.id),slotFrei=slotGrad<=maxGradVerf&&(spontan||prepSlotAnzahl(x,slotGrad)<slotMax(x,slotGrad));
    const varianten=prepVariantenText(x,z.id);
    const control=spontan?`<div class="zauber-lerncheck-55"><input type="checkbox" data-lern="${esc(z.id)}" ${gelernt?"checked":""} aria-label="${gelernt?"Zauber deaktivieren":"Zauber aktivieren"}: ${esc(z.name)}" title="Nur über die Rune aktivieren oder deaktivieren"><span>gelernt / verfügbar</span></div>`:`<div class="zauber-prep-wrap-5510"><div class="zauber-prep-55"><button type="button" data-minus="${esc(z.id)}" ${p<=0?"disabled":""}>−</button><strong>${p}× vorbereitet</strong><button type="button" data-plus="${esc(z.id)}" ${!slotFrei?"disabled":""}>+</button></div>${varianten?`<small class="zauber-prep-varianten-5510">${esc(varianten)}</small>`:""}</div>`;
    const editierbar=!z.standard||adminAktiv(), lernbare=METAMAGIE.filter(m=>erlernt.has(m.id));
    const meta=lernbare.length?`<details class="zauber-meta-anwendung-558"><summary>Metamagie${defs.length?` · Slot Grad ${slotGrad}`:""}</summary><div class="zauber-meta-auswahl-558">${lernbare.map(m=>{const test=metaDefs([...new Set([...angewandt.filter(id=>id!==m.id),m.id])]),bedarf=metaSlotGrad(g,test),ok=bedarf<=maxGradVerf;return `<label class="${ok?"":"nicht-verfuegbar-5510"}"><input type="checkbox" data-meta-anwenden="${m.id}" data-zid="${esc(z.id)}" ${angewandt.includes(m.id)?"checked":""} ${!ok&&!angewandt.includes(m.id)?"disabled":""}><span>${esc(m.name)} <small>${m.quelle} · +${m.slot==="variabel"?"variabel":m.slot}${!ok?` · benötigt Grad ${bedarf}`:""}</small></span></label>`}).join("")}</div>${defs.length?`<div class="zauber-meta-ergebnis-558">Effektiver Zaubergrad: <strong>${effGrad}</strong> · benötigter Slot: <strong>Grad ${slotGrad}</strong>${slotGrad>maxGradVerf?` · <strong>nicht verfügbar</strong>`:spontan?` · Slotverbrauch manuell`:""}</div>`:""}</details>`:"";
    return `<article class="zauber-eintrag-55" data-zauber-id="${esc(z.id)}"><div class="zauber-eintrag-kopf-55"><h4>${esc(z.name)}${z.name_en?` <span class="zauber-name-en-596">(${esc(z.name_en)})</span>`:""}${esc(metaNameZusatz(defs))}</h4><div class="zauber-eintrag-aktionen-554">${editierbar?`<button type="button" data-edit="${esc(z.id)}" title="Zauber bearbeiten" aria-label="Zauber bearbeiten"><img src="assets/runes/Bearbeiten.png" alt="" aria-hidden="true"></button>`:""}</div></div>${control}<details class="zauber-eintrag-details-615"><summary>Zauberdetails anzeigen</summary>${meta}<div class="zauber-meta-55 zauber-meta-werte-556">${source?`<span>Quelle: <strong class="zauber-detail-559">${esc(source)}</strong></span>`:''}<span>Zeitaufwand: <strong class="zauber-detail-559">${esc(zeitText(z.zeitaufwand))}</strong></span><span>Komponenten: <strong class="zauber-detail-559">${esc(komponentenText(z.komponenten))}</strong></span><span>Defensiv: <strong class="zauber-detail-559">W20 ${fmt(Number(x.zs||0)+Number(boni["Zauberstufe (ZS)"]||0)+attributMod+Number(x.konzBonus||0)+Number(boni["Konzentration"]||0))} gegen SG ${15+2*effGrad}</strong></span><span>ZR: <strong class="zauber-detail-559">${esc(zrInfo(z,x,boni))}</strong></span><span>Reichweite: <strong class="zauber-reichweite-55">${esc(reichweiteMitArt(z,x,defs))}</strong></span><span>Schule: <strong class="zauber-detail-559">${esc(z.schule||"-")}</strong></span><span>Wirkungsbereich: <strong class="zauber-detail-559">${esc(massangabenText(z.wirkungsbereich))}</strong></span><span>Ziel: <strong class="zauber-detail-559">${esc(massangabenText(z.ziel))}</strong></span><span>Dauer: <strong class="zauber-dauer-556">${esc(z.dauer?metaDauerText(z,x,defs):"-")}</strong></span><span>RW: <strong class="zauber-rw-556">${esc(z.rettungswurf?rwText(z.rettungswurf,sg):"-")}</strong></span></div>${defs.filter(m=>m.typ==="sonder"||m.typ==="komponenten"||m.typ==="zr").length?`<div class="zauber-meta-hinweise-558">${defs.filter(m=>m.typ==="sonder"||m.typ==="komponenten"||m.typ==="zr").map(m=>`<span><strong>${esc(m.name)}:</strong> ${esc(m.hinweis)}</span>`).join("")}</div>`:""}${z.beschreibung?`<div class="zauber-beschreibung-55">${esc(z.beschreibung)}</div>`:''}</details></article>`;
  }

  function renderGradListen(k,x){
    const box=document.createElement("section");box.className="zauber-karte-55";const aktive=effektiveGrade(k,x,ch()).filter(g=>gradVorhanden(k,g)||bonusEintraege(k,x).some(e=>e.g===g));
    const filter=document.createElement("div");filter.className="zauber-filter-55 zauber-filter-mit-loeschen-554";filter.innerHTML=`<input id="zauberSuche55" placeholder="Zauber suchen … in den verfügbaren Zaubergraden" value="${esc(suche)}"><button type="button" id="btnZauberSucheLeeren554" aria-label="Zaubersuche leeren" title="Suche leeren"><img src="assets/runes/delete.png" alt="" aria-hidden="true"></button><button type="button" id="btnNeuerZauber554">+ Zauber</button>`;box.append(filter);
    const werkzeuge=document.createElement("section");
    werkzeuge.className="zauber-karte-55 zauber-werkzeuge";
    werkzeuge.append(filter);
    zauberLexikon(werkzeuge);
    const auswahl=document.createElement("div");
    auswahl.className="zauber-ansichtswahl";
    auswahl.setAttribute("role","group");
    auswahl.setAttribute("aria-label","Zauberansicht");
    for(const [kompakt,name] of [[false,"Zauberbuch"],[true,"Kompakt"]]){
      const button=document.createElement("button");
      button.type="button";button.textContent=name;
      button.setAttribute("aria-pressed",String(kompakteZauberliste===kompakt));
      button.onclick=()=>{kompakteZauberliste=kompakt;render();};
      auswahl.append(button);
    }
    werkzeuge.append(auswahl);
    root.prepend(werkzeuge);
    box.classList.toggle("zauber-kompaktansicht",kompakteZauberliste);
    const listen=document.createElement("div");listen.className="zauber-gradlisten-55";box.append(listen);root.append(box);
    const sucheEl=filter.querySelector('#zauberSuche55'),clear=filter.querySelector('#btnZauberSucheLeeren554');
    const updateClear=()=>clear.classList.toggle('sichtbar',!!sucheEl.value);
    sucheEl.oninput=e=>{suche=e.target.value;updateClear();renderGradInhalte(listen,k,x)};clear.onclick=()=>{suche="";sucheEl.value="";updateClear();renderGradInhalte(listen,k,x);sucheEl.focus()};updateClear();
    filter.querySelector('#btnNeuerZauber554').onclick=()=>oeffneZauberEditor(null,k,x,false);
    if(!aktive.length){listen.innerHTML='<p class="zauber-leer-55">Bitte oben einen oder mehrere verfügbare Zaubergrade aktivieren.</p>';return}renderGradInhalte(listen,k,x);
  }

  function renderSlotsSpontan(summary,x,g){
    const max=slotMax(x,g),used=verbraucht(x,g),box=document.createElement('span');box.className='zauber-slotkaestchen-554';
    for(let i=0;i<max;i++){const b=document.createElement('button');b.type='button';b.className='zauber-slot-554'+(i<used?' verbraucht':'');b.dataset.slotUse=String(i);b.title=i<used?'Slot verbraucht – anklicken zum Wiederherstellen':'Freier Slot – anklicken zum Verbrauchen';b.setAttribute('aria-label',b.title);b.innerHTML=i<used?'<img src="assets/runes/delete.png" alt="" aria-hidden="true">':'';box.append(b)}summary.append(box);
    box.querySelectorAll('[data-slot-use]').forEach(b=>b.onclick=e=>{e.preventDefault();e.stopPropagation();const i=Number(b.dataset.slotUse);x.verbraucht[g]=i<used?i:i+1;save();render()});
  }

  function bonusDatenZauber(name){
    const normal=v=>String(v||"").normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLocaleLowerCase("de").replace(/[^a-z0-9]/g,"");
    const ziel=normal(name);
    return (daten.zauber||[]).find(z=>normal(z.name)===ziel)||null;
  }
  function bonusKarte594(e,k,x,g,werte){
    const z=bonusDatenZauber(e.name),dom=e.art==="slots",selected=x.bonus.vorbereitet?.[g]===e.quelle;
    const card=document.createElement("div");card.className="zauber-bonus-karte-594";
    if(z){card.innerHTML=zauberHtml(z,k,x,g,werte);}
    else {card.innerHTML=`<article class="zauber-eintrag-55"><div class="zauber-eintrag-kopf-55"><h4>${esc(e.name)}</h4></div><p class="zauber-bonus-hinweis-592">Für diesen Zauber ist kein passender Datenbankeintrag vorhanden.</p></article>`;}
    const article=card.querySelector('article');article.classList.add("zauber-bonus-eintrag-594");
    const head=article.querySelector('.zauber-eintrag-kopf-55');
    const edit=head.querySelector('[data-edit]');if(edit)edit.remove();
    const badge=document.createElement('small');badge.className='zauber-bonus-badge-594';badge.textContent=dom?`Domänenzauber · ${e.quelle}`:k.name==="Hexe"?`Schutzherrenzauber · ${e.quelle}`:k.name==="Mystiker"?`Mysteriumszauber · ${e.quelle}`:`Blutlinienzauber · ${e.quelle}`;head.after(badge);
    if(dom){
      // Domain spells have a separate daily preparation and slot pool.
      const control=article.querySelector('.zauber-prep-wrap-5510, .zauber-lerncheck-55');if(control)control.remove();
      const label=document.createElement('button');label.type='button';label.className='zauber-dom-vorbereiten-594';label.classList.add('zauber-dom-rune-595');label.setAttribute('aria-pressed',String(selected));label.innerHTML=`<span class="zauber-dom-rune-bild-595">${selected?'<img src="assets/runes/Zauber.png" alt="">':''}</span><span>${selected?'Gelernt':'Lernen'}</span>`;
      label.onclick=()=>{x.bonus.vorbereitet=x.bonus.vorbereitet||{};x.bonus.vorbereitet[g]=selected?'':e.quelle;save();render()};badge.after(label);
    } else {
      const learn=article.querySelector('.zauber-lerncheck-55');if(learn){learn.remove();const info=document.createElement('small');info.textContent='Automatisch bekannt (Blutlinie)';badge.after(info);}
    }
    return card;
  }
  function renderGradInhalte(container,k,x){
    const q=suche.trim().toLocaleLowerCase('de');container.innerHTML='';
    const c=ch(), grade=effektiveGrade(k,x,c);
    const werte={c,boni:effektBoni616(),attributMod:mod(c,x.attribut),maxGradVerf:grade.length?Math.max(...grade):-1};
    for(const g of grade.filter(g=>gradVorhanden(k,g)||bonusEintraege(k,x).some(e=>e.g===g))){
      const all=(daten.zauber||[]).filter(z=>zauberGrad(z,k.name)===g).sort((a,b)=>a.name.localeCompare(b.name,'de')),known=ids(x,g),prepared=prep(x,g),only=kompakteZauberliste||!!x.nurGelernt[g];
      const extras=bonusEintraege(k,x).filter(e=>e.g===g&&Number(k.stufe||0)>=e.abStufe&&(!q||(e.name+' '+(bonusDatenZauber(e.name)?.name_en||'')).toLocaleLowerCase('de').includes(q))&&(!only||e.art!=="slots"||x.bonus.vorbereitet?.[g]===e.quelle));
      const bonusIds=new Set(extras.map(e=>bonusDatenZauber(e.name)?.id).filter(Boolean));
      let list=all.filter(z=>!bonusIds.has(z.id)).filter(z=>!q||(z.name+' '+(z.name_en||'')).toLocaleLowerCase('de').includes(q)).filter(z=>!only||(x.art==="spontan"?known.includes(z.id):prepZauberAnzahl(x,z.id)>0));
      const max=slotMax(x,g),used=x.art==="vorbereitet"?prepSlotAnzahl(x,g):verbraucht(x,g),frei=Math.max(0,max-used),details=document.createElement('details');details.className='zauber-gradgruppe-55';details.open=(q||kompakteZauberliste)?(list.length>0||extras.length>0):offeneGrade.has(g);
      details.innerHTML=`<summary><span>Grad ${g}</span><span class="zauber-gradstatus-55"><label onclick="event.stopPropagation()">pro Tag <input data-slot="${g}" type="number" min="0" max="99" value="${max}"></label><strong>${frei} frei / verfügbar</strong><label ${kompakteZauberliste?'class="zauber-kompakt-filter"':""} onclick="event.stopPropagation()"><input data-only="${g}" type="checkbox" ${only?"checked":""}> ${x.art==="spontan"?"nur gelernte":"nur vorbereitete"}</label><span>${list.length+extras.length} Zauber</span></span></summary><div class="zauber-liste-55">${list.length?list.map(z=>zauberHtml(z,k,x,g,werte)).join(''):'<p class="zauber-leer-55">Keine passenden Zauber gefunden.</p>'}</div>`;
      const extra=extras;
      if(extra.length){
        const target=details.querySelector('.zauber-liste-55');
        const empty=target.querySelector('.zauber-leer-55');if(empty)empty.remove();
        for(const e of [...extra].sort((a,b)=>a.art===b.art?a.name.localeCompare(b.name,"de"):(a.art==="slots"?-1:1))){
          target.prepend(bonusKarte594(e,k,x,g,werte));
        }
      }
      const dom=bonusEintraege(k,x).filter(e=>e.g===g&&e.art==="slots"&&Number(k.stufe||0)>=e.abStufe);
      if(dom.length){
        const status=details.querySelector('summary .zauber-gradstatus-55');
        const wrapper=document.createElement('span');wrapper.className='zauber-dom-status-594';
        const chosen=dom.find(e=>e.quelle===x.bonus.vorbereitet?.[g]);
        const used=!!x.bonus.verbraucht[g];
        wrapper.innerHTML=`<span>Domäne (1 pro Tag) · ${chosen?`${used?"0 verfügbar (verbraucht)":"1 verfügbar"} (${esc(chosen.name)})`:'0 verfügbar – keinen Domänenzauber gelernt'}</span>`;
        status.append(wrapper);
      }
      container.append(details);details.addEventListener('toggle',()=>{if(details.open)offeneGrade.add(g);else offeneGrade.delete(g)});
      if(x.art==="spontan")renderSlotsSpontan(details.querySelector('summary .zauber-gradstatus-55'),x,g);
      details.querySelector('[data-slot]').onchange=e=>{x.slots[g]=Math.max(0,Math.trunc(Number(e.target.value)||0));x.verbraucht[g]=Math.min(verbraucht(x,g),x.slots[g]);offeneGrade.add(g);save();renderGradInhalte(container,k,x)};
      details.querySelector('[data-only]').onchange=e=>{x.nurGelernt[g]=e.target.checked;offeneGrade.add(g);save();renderGradInhalte(container,k,x)};
      details.querySelectorAll('[data-zauber-id]').forEach(el=>{
      const z=zauberNachId.get(el.dataset.zauberId);
      if (!zauberwirkung(z)?.boni?.length) return;
      if (x.art==="spontan" ? !ids(x,g).includes(z.id) : !prepZauberAnzahl(x,z.id)) return;
      const zs=Math.max(1,Number(x.zs||0)+Number(werte.boni["Zauberstufe (ZS)"]||0));
      el.querySelector(".zauber-eintrag-aktionen-554")?.prepend(wirkungRune(z,zs,()=>renderGradInhalte(container,k,x)));
    });
      details.querySelectorAll('[data-lern]').forEach(el=>el.onchange=()=>{let a=ids(x,g).slice();a=el.checked?[...new Set([...a,el.dataset.lern])]:a.filter(id=>id!==el.dataset.lern);x.gelernt[g]=a;offeneGrade.add(g);save();renderGradInhalte(container,k,x)});
      details.querySelectorAll('[data-plus]').forEach(el=>el.onclick=()=>{const z=daten.zauber.find(v=>String(v.id)===String(el.dataset.plus));if(!z)return;const meta=metaAnwendung(ch(),z.id).filter(id=>metaErlernt(ch()).includes(id));if(prepHinzufuegen(x,z,g,meta)){offeneGrade.add(g);save();renderGradInhalte(container,k,x)}});
      details.querySelectorAll('[data-minus]').forEach(el=>el.onclick=()=>{if(prepEntfernen(x,el.dataset.minus)){offeneGrade.add(g);save();renderGradInhalte(container,k,x)}});
      details.querySelectorAll('[data-edit]').forEach(el=>el.onclick=()=>{const z=daten.zauber.find(v=>String(v.id)===String(el.dataset.edit));if(z)oeffneZauberEditor(z,k,x,!!z.standard)});
      details.querySelectorAll('[data-meta-anwenden]').forEach(el=>el.onchange=()=>{const c=ch(),id=el.dataset.zid,ids=new Set(metaAnwendung(c,id));el.checked?ids.add(el.dataset.metaAnwenden):ids.delete(el.dataset.metaAnwenden);metaSetAnwendung(c,id,[...ids]);offeneGrade.add(g);renderGradInhalte(container,k,x)});
    }
  }

  function stelleEditorBereit(){
    if(document.getElementById('zauberDialog554'))return;const d=document.createElement('dialog');d.id='zauberDialog554';d.className='zauber-dialog-554';d.innerHTML=`<form method="dialog" id="zauberForm554"><h3 id="zauberDialogTitel554">Zauber</h3><div class="zauber-editor-grid-554"><label>Name<input id="zauberName554" required></label><label>Schule<input id="zauberSchule554"></label><label>Regelwerk<input id="zauberRegelwerk554"></label><label>Seite<input id="zauberSeite554" type="number" min="1"></label><label>Zeitaufwand<input id="zauberZeit554"></label><label>Komponenten<input id="zauberKomponenten554"></label><label>Reichweite<input id="zauberReichweite554"></label><label>Ziel<input id="zauberZiel554"></label><label>Dauer<input id="zauberDauer554"></label><label>Rettungswurf<input id="zauberRw554"></label><label>ZR (Ja/Nein)<input id="zauberZr559"></label></div><fieldset><legend>Klassen / Grad</legend><div id="zauberKlassenEditor554" class="zauber-editor-klassen-554"></div></fieldset><label>Beschreibung<textarea id="zauberBeschreibung554" rows="5"></textarea></label><div class="dialog-aktionen"><button type="submit" id="btnZauberSpeichern554">Speichern</button><button type="button" id="btnZauberAbbrechen554">Abbrechen</button></div></form>`;document.body.append(d);d.querySelector('#btnZauberAbbrechen554').onclick=()=>d.close();d.querySelector('#zauberForm554').onsubmit=e=>{e.preventDefault();speichereZauberEditor()};
  }
  function oeffneZauberEditor(z,k,x,standard){
    stelleEditorBereit();const d=document.getElementById('zauberDialog554');editorId=z?.id||null;editorStandard=!!standard;document.getElementById('zauberDialogTitel554').textContent=z?'Zauber bearbeiten':'Neuen Zauber anlegen';
    d.querySelector("#zauberWirkungEditor")?.parentElement.remove();
    const wirkung=document.createElement("textarea");
    wirkung.id="zauberWirkungEditor";wirkung.rows=10;
    wirkung.value=z?.wirkung?JSON.stringify(z.wirkung,null,2):"";
    const wirkungLabel=document.createElement("label");
    wirkungLabel.append("Wirkung auf Charakterwerte (JSON)",wirkung);
    d.querySelector("form").insertBefore(wirkungLabel,d.querySelector(".dialog-aktionen"));
    const set=(id,v)=>document.getElementById(id).value=v??'';set('zauberName554',z?.name);set('zauberSchule554',z?.schule);set('zauberRegelwerk554',z?.regelwerk);set('zauberSeite554',z?.seite);set('zauberZeit554',z?.zeitaufwand);set('zauberKomponenten554',z?.komponenten);set('zauberReichweite554',z?.reichweite);set('zauberZiel554',z?.ziel);set('zauberDauer554',z?.dauer);set('zauberRw554',z?.rettungswurf);set('zauberZr559',z?.zauberresistenz===true?'Ja':z?.zauberresistenz===false?'Nein':z?.zauberresistenz);set('zauberBeschreibung554',z?.beschreibung);
    const ce=document.getElementById('zauberKlassenEditor554');ce.innerHTML='';[...ZAUBERKLASSEN].sort((a,b)=>a.localeCompare(b,'de')).forEach(name=>{const val=zauberGrad(z,name),row=document.createElement('label');row.innerHTML=`<span>${esc(name)}</span><input type="number" min="0" max="9" data-editor-klasse="${esc(name)}" placeholder="–" value="${val===undefined?'':Number(val)}">`;ce.append(row)});d.showModal();
  }
  function editorDaten(){const klassen={};document.querySelectorAll('[data-editor-klasse]').forEach(i=>{if(i.value!=="")klassen[zauberKlassenKey(i.dataset.editorKlasse)]=Math.max(0,Math.min(9,Number(i.value)||0))});return normZauber({id:editorId||undefined,name:document.getElementById('zauberName554').value,schule:document.getElementById('zauberSchule554').value,regelwerk:document.getElementById('zauberRegelwerk554').value,seite:document.getElementById('zauberSeite554').value,zeitaufwand:document.getElementById('zauberZeit554').value,komponenten:document.getElementById('zauberKomponenten554').value,reichweite:document.getElementById('zauberReichweite554').value,ziel:document.getElementById('zauberZiel554').value,dauer:document.getElementById('zauberDauer554').value,rettungswurf:document.getElementById('zauberRw554').value,zauberresistenz:(()=>{const v=document.getElementById('zauberZr559').value.trim();return /^ja$/i.test(v)?true:/^nein$/i.test(v)?false:v})(),beschreibung:document.getElementById('zauberBeschreibung554').value,klassen});}
  async function speichereZauberEditor(){let z=editorDaten();if(editorId){const old=(daten.zauber||[]).find(v=>String(v.id)===String(editorId));if(old)z={...old,...z,id:old.id,wirkungsbereich:old.wirkungsbereich};}if(!z.name){document.getElementById('zauberName554').focus();return}
    try {
      const roh=document.getElementById("zauberWirkungEditor").value.trim();
      const aktuell=editorId?daten.zauber.find(v=>v.id===editorId):null;
      const w=roh?JSON.parse(roh):null;
      if(w && (!Array.isArray(w.boni) || !w.boni.length || w.boni.some(b=>!b?.ziel || !b?.bonusart || !Number.isFinite(b.wert)))) throw Error("Boni mit Ziel, Bonusart und Zahlenwert angeben.");
      z.wirkung=w?{...w,id:aktuell?.wirkung?.id || "zauberwirkung-"+z.id,name:aktuell?.wirkung?.name || z.name,kategorie:"Zauber",aktiv:false}:null;
    } catch (e) {alert(e.message);return;}
    if(editorId){const basis=(basisDaten?.zauber||[]).some(v=>String(v.id)===String(editorId));if(basis){if(!adminAktiv()){alert('Standardzauber können nur im entsperrten Admin-Modus geändert werden.');return}const o=readJson(ADMIN_AENDERUNGEN_KEY,{});o[editorId]=z;writeJson(ADMIN_AENDERUNGEN_KEY,o)}else{for(const key of [BENUTZER_KEY,ADMIN_NEU_KEY]){const a=readJson(key,[]),idx=a.findIndex(v=>String(v.id)===String(editorId));if(idx>=0){a[idx]=z;writeJson(key,a);break}}}}else{const key=adminAktiv()?ADMIN_NEU_KEY:BENUTZER_KEY,a=readJson(key,[]);a.push(z);writeJson(key,a)}kombiniereDaten();await ladeEffekte();document.getElementById('zauberDialog554').close();render();}

  // Unabhängiges Zauberlexikon: alle Datenbankzauber, auch ohne Zauberklasse.
  function zauberLexikon(ziel=root){
    const box=document.createElement('details');box.className='zauber-lexikon-600';
    box.innerHTML=`<summary><img src="assets/runes/Lexikon.png" alt="" aria-hidden="true" class="zauber-lexikon-rune-612"><span>Zauberlexikon</span></summary><div class="zauber-lexikon-inhalt-602"><p class="zauber-lexikon-hinweis-602">Alle Zauber nach deutschem oder englischem Namen durchsuchen – unabhängig von Klasse und Zaubergrad.</p><div class="zauber-lexikon-suche-600"><input id="zauberLexikonSuche600" type="search" autocomplete="off" placeholder="Deutscher oder englischer Zaubername …" aria-label="Zauberlexikon durchsuchen"><span id="zauberLexikonAnzahl600"></span></div><div id="zauberLexikonTreffer600" class="zauber-lexikon-treffer-600"></div></div>`;
    ziel.append(box);
    const input=box.querySelector('#zauberLexikonSuche600'),treffer=box.querySelector('#zauberLexikonTreffer600'),zahl=box.querySelector('#zauberLexikonAnzahl600');
    function update(){const q=input.value.trim().toLocaleLowerCase('de');treffer.replaceChildren();if(!q){zahl.textContent=`${daten.zauber.length} Zauber verfügbar`;treffer.textContent='Zum Nachschlagen einen Namen eingeben (deutsch oder englisch).';return}
      const list=daten.zauber.filter(z=>(z.name+' '+(z.name_en||'')).toLocaleLowerCase('de').includes(q)).sort((a,b)=>a.name.localeCompare(b.name,'de'));zahl.textContent=`${list.length} Treffer`;
      if(!list.length){treffer.textContent='Keine Zauber gefunden.';return}
      for(const z of list.slice(0,100)){const b=document.createElement('button');b.type='button';b.className='zauber-lexikon-trefferknopf-600';const name=document.createElement('strong');name.textContent=z.name;b.append(name);if(z.name_en){const en=document.createElement('small');en.textContent=z.name_en;b.append(en)}b.onclick=()=>oeffneZauberPergament(z);treffer.append(b)}
      if(list.length>100){const info=document.createElement('p');info.textContent='Die ersten 100 Treffer werden angezeigt. Bitte Suche verfeinern.';treffer.append(info)}
    }input.oninput=update;update();

    return box;
  }
  function oeffneZauberPergament(z,volkszauber=null){
    let dialog=document.getElementById('zauberPergament600');if(!dialog){dialog=document.createElement('dialog');dialog.id='zauberPergament600';dialog.className='zauber-pergament-600';dialog.innerHTML='<div class="zauber-pergament-inhalt-600"><button type="button" class="zauber-pergament-schliessen-600" aria-label="Schließen">✕</button><div id="zauberPergamentText600"></div></div>';document.body.append(dialog);dialog.querySelector('button').onclick=()=>dialog.close();let hintergrundGedrueckt=false;dialog.onpointerdown=e=>{hintergrundGedrueckt=e.target===dialog};dialog.onclick=e=>{if(hintergrundGedrueckt && e.target===dialog)dialog.close();hintergrundGedrueckt=false}}
    const el=dialog.querySelector('#zauberPergamentText600');el.replaceChildren();const heading=document.createElement('h2');heading.textContent=z.name;el.append(heading);
    if(ch() && zauberwirkung(z)?.boni?.length) el.append(wirkungRune(z,volkszauber?.zs??null,()=>oeffneZauberPergament(z,volkszauber)));
    if(adminAktiv())el.append(zauberBearbeitenKnopf(z,()=>dialog.close()));
    if(z.name_en){const sub=document.createElement('p');sub.className='zauber-pergament-englisch-600';sub.textContent=z.name_en;el.append(sub)}
    const fields=[['Quelle',quellenText(z)],['Schule',z.schule],['Zaubergrad / Klassen',Object.entries(z.klassen||{}).map(([k,g])=>k+' '+g).join(' · ')],['Zeitaufwand',zeitText(z.zeitaufwand)],['Komponenten',komponentenText(z.komponenten)],['Reichweite',z.reichweite],['Wirkungsbereich',massangabenText(z.wirkungsbereich)],['Ziel',massangabenText(z.ziel)],['Wirkungsdauer',z.dauer],['Rettungswurf',z.rettungswurf],['Zauberresistenz',z.zauberresistenz===true?'Ja':z.zauberresistenz===false?'Nein':z.zauberresistenz]];
    if(volkszauber){
      const {zs,sg}=volkszauber;
      const felder=Object.fromEntries(fields);
      const reichweite=reichweiteMitArt(z,{zs},[]);
      if(z.reichweite)felder.Reichweite=reichweite;
      if(z.dauer)felder.Wirkungsdauer=metaDauerText(z,{zs},[]);
      if(z.rettungswurf && !/^(?:nein|keiner|keine|none|[-–—]|:?text)$/i.test(String(z.rettungswurf).trim()))
        felder.Rettungswurf=z.rettungswurf+" · SG "+sg;
      fields.splice(0,fields.length,["Zauberstufe",zs],...Object.entries(felder));
    }
    const dl=document.createElement('dl');for(const [key,value] of fields){if(value===undefined||value===null||value==='')continue;const dt=document.createElement('dt'),dd=document.createElement('dd');dt.textContent=key;dd.textContent=String(value);dl.append(dt,dd)}el.append(dl);
    if(z.beschreibung){const h=document.createElement('h3');h.textContent='Beschreibung';const p=document.createElement('p');p.className='zauber-pergament-beschreibung-600';p.textContent=z.beschreibung;el.append(h,p)}dialog.showModal();
  }
  function exportiereZauberJson(){
    if(!adminAktiv()){alert('Der Export der zentralen Zauberdatenbank ist nur im Admin-Modus möglich.');return}
    const basis=basisDaten&&typeof basisDaten==='object'?basisDaten:{};
    const aender=readJson(ADMIN_AENDERUNGEN_KEY,{}),neu=readJson(ADMIN_NEU_KEY,[]);
    // Nur Basiszauber und Admin-Ergänzungen: private Benutzerzauber bleiben privat.
        const result=(basis.zauber||[]).map(z=>{
      const datensatz=aender[z.id]?{...z,...aender[z.id],id:z.id}:z;
      const wirkung=zauberwirkung(datensatz);
      return wirkung?{...datensatz,wirkung}:datensatz;
    });
    const ids=new Set(result.map(z=>String(z.id)));
    for(const z of neu){if(ids.has(String(z.id)))continue;result.push({...z,standard:true});ids.add(String(z.id))}
    const payload={...basis,anzahl:result.length,zauber:result};
    const blob=new Blob([JSON.stringify(payload,null,2)+'\n'],{type:'application/json;charset=utf-8'}),url=URL.createObjectURL(blob),link=document.createElement('a');link.href=url;link.download='zauber.json';document.body.append(link);link.click();link.remove();setTimeout(()=>URL.revokeObjectURL(url),1000);
  }

  window.pfZauberDatenExport616=async function(){await load();exportiereZauberJson()};
  async function render(){await load();root.innerHTML='';const c=ch();if(!c){zauberLexikon();return}const klassen=zauberKlassen(c);if(!klassen.length){renderKlassenFaehigkeiten(c);zauberLexikon();save();return}if(!klassen.some(k=>k.name===klasseAktiv))klasseAktiv=klassen[0].name;renderKlassen(c,klassen);const k=klassen.find(k=>k.name===klasseAktiv),x=config(c,k.name);const beginn=root.lastElementChild;
renderWerte(c,k,x);renderFokus(k,x);renderArkanerVorrat(k,x);renderKlassenFaehigkeiten(c);renderMetamagie(c);renderBonus(k,x);
const verwaltung=document.createElement("details");
verwaltung.className="zauber-karte-55 zauber-verwaltung";
verwaltung.open=zauberVerwaltungOffen;verwaltung.ontoggle=()=>{zauberVerwaltungOffen=verwaltung.open;};
const titel=document.createElement("summary");titel.textContent="Zauberwerte & Klassenoptionen";verwaltung.append(titel);
while(beginn.nextElementSibling)verwaltung.append(beginn.nextElementSibling);
root.append(verwaltung);
renderGradListen(k,x);save();}

  // Zauberdaten sind Teil des Charakterobjekts und müssen Import/Export-Normalisierung überleben.
  if(typeof normalisiereCharakter==="function"&&!normalisiereCharakter.__zauber5510){const altNormalisiere=normalisiereCharakter;const neu=function(charakter={}){const basis=altNormalisiere(charakter);return {...basis,volksFaehigkeiten:charakter.volksFaehigkeiten && typeof charakter.volksFaehigkeiten==="object" && !Array.isArray(charakter.volksFaehigkeiten)?charakter.volksFaehigkeiten:{},zauberklassen:charakter.zauberklassen&&typeof charakter.zauberklassen==="object"?charakter.zauberklassen:(basis.zauberklassen||{}),metamagieErlernt:Array.isArray(charakter.metamagieErlernt)?charakter.metamagieErlernt:(basis.metamagieErlernt||[]),zauberMetamagie:charakter.zauberMetamagie&&typeof charakter.zauberMetamagie==="object"?charakter.zauberMetamagie:(basis.zauberMetamagie||{})}};neu.__zauber5510=true;normalisiereCharakter=neu;}

  const oldShow=zeigeSeite;zeigeSeite=function(name){oldShow(name);if(name==='zauber')render()};btn.onclick=()=>zeigeSeite('zauber');
  if(typeof waehleCharakter==='function'){const old=waehleCharakter;waehleCharakter=function(id){const r=old(id);if(r&&page.style.display!=='none')render();return r}}
  if(typeof setzeCharakterKlassen==='function'){const oldSet=setzeCharakterKlassen;setzeCharakterKlassen=function(id,klassen){const r=oldSet(id,klassen);if(r&&id===aktiverCharakterId&&page.style.display!=='none')render();return r}}
  window.pfZauber55={render};
})();
