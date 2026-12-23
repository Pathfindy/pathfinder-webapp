(() => {
  "use strict";

  const gruppen = {
    einfach:"Einfache Waffen", krieg:"Kriegswaffen", exotisch:"Exotische Waffen",
    leicht:"Leichte Rüstungen", mittel:"Mittelschwere Rüstungen", schwer:"Schwere Rüstungen",
    schild:"Schilde", turm:"Turmschilde"
  };
  const norm = wert => String(wert ?? "").normalize("NFC").trim().toLocaleLowerCase("de");
  const waffenname = wert => norm(wert).replace(/^komposit[- ]?/,"");
  const katalog = new Map(PF_UMGANG_KATALOG);
  const alleRuestungen = "leicht mittel schwer schild";
  const kriegswaffen = "einfach krieg";
  const profil = (gruppen,waffen=[]) => ({gruppen:gruppen.split(" ").filter(Boolean),waffen:waffen.map(waffenname)});
  const klassen = {
    barbar: profil(kriegswaffen+" leicht mittel schild"),
    barde: profil("einfach leicht schild",["Langschwert","Rapier","Totschläger","Kurzschwert","Kurzbogen","Peitsche"]),
    druide: profil("leicht mittel schild",["Keule","Dolch","Wurfpfeil","Kampfstab","Krummsäbel","Sense","Sichel","Kurzspeer","Schleuder","Speer"]),
    hexenmeister: profil("einfach"),
    kämpfer: profil(kriegswaffen+" "+alleRuestungen+" turm"),
    kleriker: profil("einfach leicht mittel schild"),
    magier: profil("",["Keule","Dolch","Kampfstab","Leichte Armbrust","Schwere Armbrust"]),
    mönch: profil("",["Keule","Leichte Armbrust","Schwere Armbrust","Dolch","Handaxt","Wurfspeer","Kama","Nunchaku","Kampfstab","Sai","Kurzspeer","Kurzschwert","Shuriken","Siangham","Schleuder","Speer"]),
    paladin: profil(kriegswaffen+" "+alleRuestungen),
    schurke: profil("einfach leicht",["Handarmbrust","Rapier","Totschläger","Kurzbogen","Kurzschwert"]),
    waldläufer: profil(kriegswaffen+" leicht mittel schild"),
    alchemist: profil("einfach leicht"),
    antipaladin: profil(kriegswaffen+" "+alleRuestungen),
    hexe: profil("einfach"),
    inquisitor: profil("einfach leicht mittel schild",["Handarmbrust","Langbogen","Kurzbogen","Repetierarmbrust","Repetierhandarmbrust","Leichte Repetierarmbrust","Schwere Repetierarmbrust"]),
    mystiker: profil("einfach leicht mittel schild"),
    paktmagier: profil("einfach leicht"),
    ritter: profil(kriegswaffen+" "+alleRuestungen),
    kampfmagus: profil(kriegswaffen+" leicht"),
    eidolon: profil("")
  };
  const voelkisch = {
    Elf: {waffen:["Langschwert","Rapier","Langbogen","Kurzbogen"],kennung:/\belf(?:en|isch)/i},
    Zwerg: {waffen:["Streitaxt","Hacke","Schwere Spitzhacke","Schwere Kriegshacke","Kriegshammer"],kennung:/\bzwerg/i},
    Gnom: {waffen:[],kennung:/\bgnom/i},
    Halbling: {waffen:["Schleuder"],kennung:/\bhalbling/i},
    "Halb-Ork": {waffen:["Zweihändige Axt","Krummschwert"],kennung:/\bork(?:isch|en)/i},
    Drow: {waffen:["Handarmbrust","Rapier","Kurzschwert"]}
  };

  function grundname(e) {
    return katalog.get(e.grundId)||katalog.get(e.gegenstand?.id)||e.gegenstand?.name||"";
  }

  function art(e) {
    const g=e.gegenstand;
    if(!g)return null;
    const r=norm(g.ruestungswerte?.Art);
    if(g.ruestungswerte){
      if(r.includes("schild")||g.ausruestungsplatz==="Schild")
        return /turmschild/i.test(grundname(e))?"turm":"schild";
      if(r.startsWith("leicht"))return "leicht";
      if(r.startsWith("mittelschwer"))return "mittel";
      if(r.startsWith("schwer"))return "schwer";
      return "";
    }
    const w=norm(g.waffenwerte?.Umgang);
    if(w.startsWith("einfach"))return "einfach";
    if(w.startsWith("krieg"))return "krieg";
    if(w.startsWith("exotisch"))return "exotisch";
    return g.waffenwerte?"":null;
  }

  function status(c,e) {
    const gruppe=art(e);
    if(gruppe===null)return null;
    const name=waffenname(grundname(e));
    const daten=c.ausruestungsumgang||{};
    const istWaffe=!!e.gegenstand.waffenwerte;
    const freigaben=Array.isArray(daten.freigaben)?daten.freigaben:[];
    const manuell=freigaben.find(v=>v.key==="g:"+gruppe || (istWaffe&&v.key==="w:"+name));
    if(manuell)return {text:"Geübt",quelle:manuell.quelle||"Manuelle Freischaltung"};
    const rasse=daten.volksmerkmalAus?null:voelkisch[c.volk];
    if(istWaffe&&rasse?.waffen.some(v=>waffenname(v)===name))
      return {text:"Geübt",quelle:"Volksmerkmal "+c.volk};
    const vertraut=gruppe==="exotisch"&&rasse?.kennung?.test(grundname(e));
    const effektiv=vertraut?"krieg":gruppe;
    const basis=normalisiereKlassen(c.klassen).filter(k=>k.stufe>0);
    const fund=basis.find(k=>{
      const key=norm(k.name), p=Object.hasOwn(klassen,key)?klassen[key]:null;
      return p&&(p.gruppen.includes(effektiv)||(istWaffe&&p.waffen.includes(name))||
        (key==="kampfmagus"&&((effektiv==="mittel"&&k.stufe>=7)||(effektiv==="schwer"&&k.stufe>=13))));
    });
    if(fund)return {text:"Geübt",quelle:fund.name+(vertraut?" + Volksmerkmal "+c.volk:"")};
    const gruppenfreigabe=vertraut&&freigaben.find(v=>v.key==="g:krieg");
    if(gruppenfreigabe)return {text:"Geübt",quelle:(gruppenfreigabe.quelle||"Freischaltung")+" + Volksmerkmal "+c.volk};
    if(!gruppe||!basis.length||basis.some(k=>!Object.hasOwn(klassen,norm(k.name)))||
        (istWaffe&&basis.some(k=>["kleriker","inquisitor"].includes(norm(k.name)))))
      return {text:"Ungeklärt",quelle:"Umgang am Charakter prüfen"};
    return {text:"Ungeübt",quelle:vertraut?"Als Kriegswaffe behandelt":"Kein passender Umgang"};
  }

  function ruestungsMali(c) {
    return (c?.ausruestung||[]).flatMap(e=>{
      if(!e?.angelegt||!e.gegenstand?.ruestungswerte||status(c,e)?.text!=="Ungeübt")return [];
      const wert=Number(String(e.gegenstand.ruestungswerte.Rüstungsmalus??"").replace("−","-"));
      return Number.isFinite(wert)&&wert<0?[{name:"Ungeübt mit "+e.gegenstand.name,wert}]:[];
    });
  }

  function angriffsMali(c,e) {
    const mali=ruestungsMali(c);
    if(e&&status(c,e)?.text==="Ungeübt")mali.push({name:"Ungeübt mit "+e.gegenstand.name,wert:-4});
    return mali;
  }

  const panel=document.getElementById("umgangVerwaltung");
  const auswahl=panel.querySelector("select");
  const quelle=panel.querySelector("[data-umgang-quelle]");
  const liste=panel.querySelector("ul");
  const volksfeld=panel.querySelector("[data-umgang-volk]");
  const form=panel.querySelector("form");

  function speichern(c,daten){
    if(aktiverCharakter()?.id!==c.id)return;
    const vorher=c.ausruestungsumgang;
    c.ausruestungsumgang=daten;
    if(!speichereCharaktere())c.ausruestungsumgang=vorher;
    window.aktualisiereAlleAnsichten();
  }

  function render(){
    const c=aktiverCharakter();
    panel.querySelector("[data-umgang-leer]").hidden=!!c;
    for(const element of [volksfeld.closest("label"),form,liste,panel.querySelector("[data-umgang-klassen]")]){
      element.hidden=!c;
    }
    if(!c)return;
    const daten=c.ausruestungsumgang||{};
    const freigaben=Array.isArray(daten.freigaben)?daten.freigaben:[];
    volksfeld.checked=daten.volksmerkmalAus!==true;
    const klassenInfo=panel.querySelector("[data-umgang-klassen]");
    klassenInfo.replaceChildren();
    for(const k of normalisiereKlassen(c.klassen).filter(e=>e.stufe>0)){
      const key=norm(k.name), p=Object.hasOwn(klassen,key)?klassen[key]:null;
      const klassenGruppen=p?[...p.gruppen]:[];
      if(key==="kampfmagus"&&k.stufe>=7)klassenGruppen.push("mittel");
      if(key==="kampfmagus"&&k.stufe>=13)klassenGruppen.push("schwer");
      const zeile=document.createElement("p");
      const umgaenge=p?[...klassenGruppen.map(g=>gruppen[g]),...p.waffen].join(", "):"Manuelle Zuordnung erforderlich";
      zeile.textContent=k.name+" · "+(umgaenge||"Umgang durch Freischaltungen");
      klassenInfo.append(zeile);
    }
    const behalten=auswahl.value;
    const waffen=new Map([...katalog.values(),...(c.ausruestung||[]).filter(e=>e.gegenstand?.waffenwerte).map(grundname)]
      .map(name=>["w:"+waffenname(name),name]));
    auswahl.replaceChildren(...Object.entries(gruppen).map(([key,label])=>new Option(label,"g:"+key)),
      ...[...waffen].sort((a,b)=>a[1].localeCompare(b[1],"de")).map(([key,label])=>new Option(label,key)));
    if([...auswahl.options].some(o=>o.value===behalten))auswahl.value=behalten;

    liste.replaceChildren();
    for(const eintrag of freigaben){
      const li=document.createElement("li"), entfernen=document.createElement("button");
      li.append((eintrag.label||eintrag.key)+(eintrag.quelle?" · "+eintrag.quelle:"")+" ");
      entfernen.type="button";
      entfernen.textContent="Entfernen";
      entfernen.onclick=()=>speichern(c,{...daten,freigaben:freigaben.filter(v=>v!==eintrag)});
      li.append(entfernen);
      liste.append(li);
    }
    volksfeld.onchange=()=>speichern(c,{...daten,volksmerkmalAus:!volksfeld.checked});
    form.onsubmit=event=>{
      event.preventDefault();
      const option=auswahl.selectedOptions[0];
      if(!option)return;
      const eintrag={key:option.value,label:option.textContent,quelle:quelle.value.trim()};
      quelle.value="";
      speichern(c,{...daten,freigaben:[...freigaben.filter(v=>v.key!==eintrag.key),eintrag]});
    };
  }
  panel.addEventListener("toggle",()=>{if(panel.open)render();});
  const zeige=zeigeSeite;
  zeigeSeite=function(name){
    zeige(name);
    if(name==="charaktere")render();
  };
  window.PF_UMGANG={status,ruestungsMali,angriffsMali,render};
})();
