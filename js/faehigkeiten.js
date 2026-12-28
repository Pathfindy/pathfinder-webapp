(() => {
  "use strict";

  const fertigkeiten = [
    ["ak","Akrobatik","GE",true], ["au","Auftreten","CH"], ["be","Beruf","WE",false,true],
    ["bl","Bluffen","CH"], ["di","Diplomatie","CH"], ["ei","Einschüchtern","CH"],
    ["en","Entfesselungskunst","GE",true], ["fi","Fingerfertigkeit","GE",true,true],
    ["fl","Fliegen","GE",true], ["ha","Handwerk","IN"], ["he","Heilkunde","WE"],
    ["hm","Heimlichkeit","GE",true], ["kl","Klettern","ST",true],
    ["mg","Magischen Gegenstand benutzen","CH",false,true], ["me","Mechanismus ausschalten","GE",true,true],
    ["mi","Motiv erkennen","WE"], ["re","Reiten","GE",true], ["sa","Schätzen","IN"], ["sc","Schwimmen","ST",true],
    ["sp","Sprachenkunde","IN",false,true], ["ti","Mit Tieren umgehen","CH",false,true],
    ["ue","Überlebenskunst","WE"], ["ve","Verkleiden","CH"], ["wa","Wahrnehmung","WE"],
    ["za","Zauberkunde","IN",false,true],
    ...["Adel","Arkanes","Baukunst","Die Ebenen","Geographie","Geschichte","Gewölbe","Lokales","Natur","Religion"]
      .map((name,index)=>["w"+index,"Wissen ("+name+")","IN",false,true])
  ].sort((a,b)=>a[1].localeCompare(b[1],"de"));

  const klassen = {
    Barbar: [4,"ak ei ha kl re sc ti ue wa w8"],
    Barde: [6,"ak au be bl di ei en fi ha hm kl mg mi sa sp ve wa za w*"],
    Druide: [4,"be fl ha he kl re sc ti ue wa za w4 w8"],
    Hexenmeister: [2,"be bl ei fl ha mg sa za w1"],
    Kämpfer: [2,"be ei ha kl re sc ti ue w2 w6"],
    Kleriker: [2,"be di ha he mi sa sp za w0 w1 w3 w5 w9"],
    Magier: [2,"be fl ha sa sp za w*"],
    Mönch: [4,"ak au be ei en ha hm kl mi re sc wa w5 w9"],
    Paladin: [2,"be di ha he mi re ti za w0 w9"],
    Schurke: [8,"ak au be bl di ei en fi ha hm kl me mg mi sa sc sp ve wa w6 w7"],
    Waldläufer: [6,"be ei ha he hm kl re sc ti ue wa za w4 w6 w8"],
    Alchemist: [4,"be fi fl ha he me mg sa ue wa za w1 w8"],
    Hexe: [2,"be ei fl ha he mg za w1 w3 w5 w8"],
    Inquisitor: [6,"be bl di ei ha he hm kl mi re sc ue ve wa za w1 w3 w6 w8 w9"],
    Mystiker: [4,"be di ha he mi za w3 w5 w9"],
    Paktmagier: [2,"be fl ha mg re sp ti za w*"],
    Ritter: [4,"be bl di ei ha kl mi re sc ti"],
    Eidolon: [null,"bl ha hm mi wa w3"],
    Tiergefährte: [null,"ak fl hm kl sc wa"]
  };

  const schluessel=name=>name.toLocaleLowerCase("de").replace(/ä/g,"ae").replace(/ö/g,"oe").replace(/ü/g,"ue").trim();
  const klassenprofile=new Map(Object.entries(klassen).map(([name,profil])=>[schluessel(name),profil]));

  const volksboni = {
    Elf: {wa:2}, Halbelf: {wa:2}, Halbling: {wa:2,ak:2,kl:2}, "Halb-Ork": {ei:2},
    Gnom: {wa:2}, Aasimar: {di:2,wa:2}, Drow: {wa:2},
    Katzenvolk: {hm:2,wa:2,ue:2}, Rattenvolk: {mg:2,wa:2}, Tiefling: {bl:2,hm:2}
  };
  const page=document.getElementById("faehigkeiten");
  const liste=document.getElementById("fertigkeitenListe");
  const budgetEl=document.getElementById("fertigkeitsbudget");
  const budgetFeld=document.getElementById("fertigkeitsbudgetManuell");
  const filter=document.getElementById("fertigkeitenNurGeuebt");
  const klassenEl=document.getElementById("fertigkeitsklassen");
  const dialog=document.getElementById("fertigkeitsdetail");
  const regelDialog=document.getElementById("fertigkeitsregel");
  const vorzeichen=wert=>wert>0?"+"+wert:String(wert);
  const anzahl=wert=>Math.max(0,Math.min(9999,Math.trunc(Number(wert)||0)));
  const kleineGanzzahl=wert=>Math.max(-99,Math.min(99,Math.trunc(Number(wert)||0)));

  function werte(c){
    const daten=c.fertigkeiten;
    return {
      raenge:daten.raenge||{}, eigeneKlassenfertigkeiten:daten.eigeneKlassenfertigkeiten||{},
      eigeneBoni:daten.eigeneBoni||{}, fachgebiete:daten.fachgebiete||{},
      fokus:daten.fokus||{}, eigeneAttribute:daten.eigeneAttribute||{},
      auftritte:Array.isArray(daten.auftritte)?daten.auftritte.filter(id=>typeof id==="string"&&/^au-[a-z0-9-]+$/.test(id)):[],
      budget:daten.budget??null
    };
  }

  function profil(c){
    const stufe=charakterGesamtstufe(c);
    const intMod=attributModifikatorAusWert(attributGrundwert(c,"IN")+volksAttributsbonus(c,"IN"));
    const basis=normalisiereKlassen(c.klassen).filter(k=>k.stufe>0)
      .map(k=>({...k,profil:klassenprofile.get(schluessel(k.name))}));
    const unbekannt=basis.filter(k=>k.profil?.[0]==null).map(k=>k.name);
    const budget=basis.reduce((sum,k)=>sum+(k.profil?.[0]!=null?Math.max(1,k.profil[0]+intMod)*k.stufe:0),0)
      +(c.volk==="Mensch"?stufe:0);
    const klassencodes=new Set(basis.flatMap(k=>k.profil?.[1].split(" ")||[]));
    if(basis.some(k=>schluessel(k.name)==="eidolon") && c.bewegungsarten?.fliegen>0)klassencodes.add("fl");
    const ruestung=c.ausruestung.filter(e=>e.angelegt).reduce((sum,e)=>sum+effektiverRuestungsmalus(c,e),0);
    const last=window.pfTraglast?.(c);
    const umgang=window.PF_UMGANG?.ruestungsMali(c)||[];
    const effektboni=sammleAktiveBoni(effekte).filter(b=>b.ziel.startsWith("Fertigkeitswürfe") || b.ziel.startsWith("Fertigkeit: "));
    return {stufe,intMod,budget,unbekannt,klassencodes,ruestung,traglast:last?.malus??0,umgang,effektboni};
  }

  const fertigkeitZiel = name => "Fertigkeit: "+name;
  const sprungziel = fertigkeitZiel("Akrobatik (Springen)");
  window.pfFertigkeitsBonusziele = () => [...fertigkeiten.map(([,name])=>fertigkeitZiel(name)),sprungziel];
  function berechne(c,daten,p,[id,name,attribut,ruestungsmalus,,basisId=id],springen=false){
    const rang=anzahl(daten.raenge[id]);
    const klasse=p.klassencodes.has(basisId) || (/^w\d+$/.test(basisId)&&p.klassencodes.has("w*")) || daten.eigeneKlassenfertigkeiten[id]===true;
    const umgang=!ruestungsmalus&&["ST","GE"].includes(attribut)?p.umgang.map(m=>[m.name,m.wert]):[];
    const basisname=fertigkeiten.find(f=>f[0]===basisId)?.[1] || name;
    const passendeBoni=p.effektboni.filter(b=>b.ziel==="Fertigkeitswürfe" || b.ziel==="Fertigkeitswürfe ("+attribut+")" || b.ziel===fertigkeitZiel(basisname) || (springen && b.ziel===sprungziel));
    const effektTeile=bewerteBonusStapelung(passendeBoni).filter(b=>b.beruecksichtigt)
      .map(b=>[b.effektName+" ("+b.bonusart+")",b.wert]);
    const teile=[
      ["Ränge",rang], [attribut+"-Modifikator",attributModifikator(c,attribut)],
      ["Klassenfertigkeit",klasse&&rang>0?3:0], ["Fertigkeitsfokus",daten.fokus[id]===true?(rang>=10?6:3):0], ["Volksmerkmal",volksboni[c.volk]?.[basisId]||0],
      ["Rüstung oder Belastung",ruestungsmalus?Math.min(p.ruestung,p.traglast):0], ["Eigener Modifikator",kleineGanzzahl(daten.eigeneBoni[id])], ...umgang, ...effektTeile
    ];
    return {rang,klasse,teile,gesamt:teile.reduce((sum,[,wert])=>sum+wert,0)};
  }

  function aendern(c,daten){
    if(aktiverCharakter()?.id!==c.id)return;
    const vorher=c.fertigkeiten;
    c.fertigkeiten=daten;
    if(!speichereCharaktere())c.fertigkeiten=vorher;
    render();
  }

  function detail(c,skill,springen=false){
    const [id,name,,,geuebt]=skill, daten=werte(c), p=profil(c);
    const result=berechne(c,daten,p,skill,springen);
    const fach=daten.fachgebiete[id];
    const gesamt=geuebt&&!result.rang?"–":vorzeichen(result.gesamt);
    dialog.querySelector("h3").textContent=name+(springen?" (Springen)":"")+(fach?" ("+fach+")":"")+" "+gesamt;
    const dl=dialog.querySelector("dl");
    dl.replaceChildren();
    for(const [text,wert] of result.teile){
      const dt=document.createElement("dt"), dd=document.createElement("dd");
      dt.textContent=text;dd.textContent=vorzeichen(wert);dl.append(dt,dd);
    }
    const hinweis=dialog.querySelector("p");
    hinweis.textContent=geuebt&&!result.rang
      ? (/^w\d+$/.test(id) ? "Ohne Rang nur allgemein bekannte Informationen (SG bis 10)." : "Für reguläre Würfe ist mindestens ein Rang erforderlich.")
      : c.volk==="Zwerg"&&id==="wa" ? "Bei ungewöhnlichem Mauerwerk zusätzlich +2." : "";

    dialog.querySelector(".fertigkeit-eigen")?.remove();
    const box=document.createElement("div");
    box.className="fertigkeit-eigen";
    const klasselabel=document.createElement("label"), klasse=document.createElement("input");
    klasse.type="checkbox";
    klasse.checked=daten.eigeneKlassenfertigkeiten[id]===true;
    klasselabel.append(klasse," Zusätzliche Klassenfertigkeit");
    klasse.onchange=()=>{
      aendern(c,{...daten,eigeneKlassenfertigkeiten:{...daten.eigeneKlassenfertigkeiten,[id]:klasse.checked}});
      detail(c,skill,springen);
    };
    const bonuslabel=document.createElement("label"), bonus=document.createElement("input");
    bonus.type="number";bonus.min="-99";bonus.max="99";bonus.step="1";
    bonus.value=daten.eigeneBoni[id]??"";
    bonuslabel.append("Eigener Modifikator ",bonus);
    bonus.onchange=()=>{
      aendern(c,{...daten,eigeneBoni:{...daten.eigeneBoni,[id]:kleineGanzzahl(bonus.value)}});
      detail(c,skill,springen);
    };
    const fokusLabel=document.createElement("label"), fokus=document.createElement("input");
    fokus.type="checkbox";
    fokus.checked=daten.fokus[id]===true;
    fokusLabel.append(fokus," Fertigkeitsfokus");
    fokus.onchange=()=>{
      aendern(c,{...daten,fokus:{...daten.fokus,[id]:fokus.checked}});
      detail(c,skill,springen);
    };
    box.append(klasselabel,fokusLabel,bonuslabel);
    dialog.querySelector("button").before(box);
    if(!dialog.open)dialog.showModal();
  }

  function regelAnzeigen(skill){
    const [id,name,,,,basisId=id]=skill;
    const regel=PF_FERTIGKEITSREGELN[/^w\d+$/.test(basisId)?"wissen":basisId];
    regelDialog.querySelector("h3").textContent=name;
    regelDialog.querySelector("p").textContent=regel?.[1]||"Eigene Fertigkeit. Die Regeln richten sich nach der Vereinbarung am Spieltisch.";
    regelDialog.querySelector("small").textContent=regel?"Grundregelwerk, S. "+regel[0]+" · Regelzusammenfassung":"";
    if(!regelDialog.open)regelDialog.showModal();
  }

  function fertigkeitenFuer(daten){
    return fertigkeiten.flatMap(skill=>skill[0]==="au"
      ? [skill,...daten.auftritte.map(id=>[id,"Auftreten","CH",false,false,"au"])]
      : [skill]).concat([1,2].map(n=>{
        const id="frei"+n;
        const attribut=daten.eigeneAttribute[id];
        return [id,"Eigene Fertigkeit "+n,PF_ATTRIBUTE.includes(attribut)?attribut:"IN"];
      }));
  }

  function render(){
    const c=aktiverCharakter();
    liste.replaceChildren();
    klassenEl.replaceChildren();
    budgetFeld.disabled=!c;
    if(!c){budgetEl.textContent="Kein aktiver Charakter.";return;}
    const daten=werte(c), p=profil(c);
    const eigen=daten.budget!==null;
    const komplett=eigen || !p.unbekannt.length;
    const budget=eigen?anzahl(daten.budget):p.budget;
    const skills=fertigkeitenFuer(daten);
    const vergeben=skills.reduce((sum,[id])=>sum+anzahl(daten.raenge[id]),0);
    budgetEl.textContent=komplett
      ? `${vergeben} / ${budget} Ränge vergeben · ${vergeben>budget?`${vergeben-budget} zu viel`:`${budget-vergeben} frei`}`
      : `${vergeben} Ränge vergeben · Rangbudget für weitere Klassen ergänzen`;
    budgetEl.toggleAttribute("data-warnung",komplett&&vergeben>budget);
    budgetFeld.value=daten.budget??"";
    const nachweis=document.createElement("p");
    nachweis.textContent=`Schätzung mit dauerhaftem IN-Modifikator ${vorzeichen(p.intMod)}${p.unbekannt.length?" · Manuelles Budget für "+p.unbekannt.join(", "):""}. Nutze bei historischen Änderungen oder Bonusrängen dein tatsächliches Rangbudget.`;
    klassenEl.append(nachweis);
    budgetFeld.onchange=()=>aendern(c,{...daten,budget:budgetFeld.value===""?null:anzahl(budgetFeld.value)});

    for(const skill of skills){
      const [id,name,attribut,,geuebt,basisId=id]=skill;
      const result=berechne(c,daten,p,skill);
      if(filter.checked&&!result.rang)continue;
      const row=document.createElement("div");
      row.className="fertigkeit-zeile";
      const titel=document.createElement("div");
      titel.className="fertigkeit-titel";
      const label=document.createElement("div");
      const rangId="fert-rang-"+id;
      const nameEl=document.createElement("button");
      nameEl.type="button";
      nameEl.className="fertigkeit-name";
      nameEl.textContent=name;
      nameEl.title="Regelbeschreibung öffnen";
      nameEl.onclick=()=>regelAnzeigen(skill);
      let timer;
      const abbrechen=()=>clearTimeout(timer);
      nameEl.onpointerdown=e=>{if(e.isPrimary && e.button===0)timer=setTimeout(()=>regelAnzeigen(skill),550);};
      nameEl.onpointerup=nameEl.onpointercancel=nameEl.onpointerleave=abbrechen;
      nameEl.oncontextmenu=e=>e.preventDefault();
      if(geuebt&&!result.rang)nameEl.classList.add("fertigkeit-ungeuebt");
      label.append(nameEl," ("+attribut+")");
      if(result.klasse){
        const rune=document.createElement("img");
        rune.className="fertigkeit-klassenrune";
        rune.src="assets/runes/Faehigkeiten.png";
        rune.alt="Klassenfertigkeit";
        rune.title=rune.alt;
        label.append(" ",rune);
      }
      titel.append(label);
      if(id==="ak"){
        const sprung=document.createElement("button");
        sprung.type="button";sprung.className="fertigkeit-name";
        sprung.textContent="Springen "+vorzeichen(berechne(c,daten,p,skill,true).gesamt);
        sprung.onclick=()=>detail(c,skill,true);
        titel.append(sprung);
      }
      const frei=id.startsWith("frei");
      if(id==="be" || id==="ha" || basisId==="au" || frei){
        const fach=document.createElement("input");
        fach.className="fertigkeit-fachgebiet";
        fach.value=daten.fachgebiete[id]||"";
        fach.maxLength=80;
        fach.placeholder=id==="be"?"Beruf eintragen":id==="ha"?"Handwerk eintragen":frei?"Fertigkeitsname":"Disziplin eintragen";
        fach.setAttribute("aria-label",fach.placeholder);
        fach.onchange=()=>{
          const aktuell=werte(c);
          aendern(c,{...aktuell,fachgebiete:{...aktuell.fachgebiete,[id]:fach.value.trim()}});
        };
        titel.append(fach);
        if(frei){
          const attr=document.createElement("select");
          attr.setAttribute("aria-label","Attribut für "+name);
          attr.append(...PF_ATTRIBUTE.map(key=>new Option(key,key)));
          attr.value=attribut;
          attr.onchange=()=>{const aktuell=werte(c);aendern(c,{...aktuell,eigeneAttribute:{...aktuell.eigeneAttribute,[id]:attr.value}});};
          titel.append(attr);
        }
      }
      const feld=document.createElement("input");
      feld.id=rangId;feld.type="number";feld.inputMode="numeric";feld.min="0";feld.max=String(Math.max(p.stufe,result.rang));feld.step="1";
      feld.className="fertigkeit-rang";
      feld.value=String(result.rang);
      feld.setAttribute("aria-label","Ränge "+name);
      feld.onchange=()=>{
        const neueRaenge=Math.min(Math.max(p.stufe,result.rang),anzahl(feld.value));
        const aktuell=werte(c);
        aendern(c,{...aktuell,raenge:{...aktuell.raenge,[id]:neueRaenge}});
      };
      const gesamt=document.createElement("button");
      gesamt.type="button";gesamt.className="fertigkeit-gesamt";gesamt.textContent=geuebt&&!result.rang?"–":vorzeichen(result.gesamt);
      gesamt.setAttribute("aria-label",name+" Berechnung "+gesamt.textContent);
      gesamt.onclick=()=>detail(c,skill);
      row.append(titel,feld,gesamt);liste.append(row);
      if(basisId==="au" && id===(daten.auftritte.at(-1)||"au")){
        const add=document.createElement("button");
        add.type="button";add.textContent="+ Auftreten-Disziplin";
        add.onclick=()=>{const aktuell=werte(c);aendern(c,{...aktuell,auftritte:[...aktuell.auftritte,"au-"+crypto.randomUUID()]});};
        liste.append(add);
      }
    }
  }

  filter.onchange=render;
  regelDialog.querySelector("button").onclick=()=>regelDialog.close();
  dialog.querySelector("button").onclick=()=>dialog.close();
  document.getElementById("btnFaehigkeiten").onclick=()=>zeigeSeite("faehigkeiten");
  const zeige=zeigeSeite;
  zeigeSeite=function(name){
    zeige(name);
    if(name==="faehigkeiten")render();
  };
  const berechnung=berechneWerte;
  berechneWerte=function(...argumente){
    const ergebnis=berechnung(...argumente);
    if(page.style.display==="block")render();
    return ergebnis;
  };
})();
