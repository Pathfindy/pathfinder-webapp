(() => {
  "use strict";

  const gruppen = {
    einfach:"Einfache Waffen", krieg:"Kriegswaffen", exotisch:"Exotische Waffen", natur:"Natürliche Waffen und Angriffe",
    leicht:"Leichte Rüstungen", mittel:"Mittelschwere Rüstungen", schwer:"Schwere Rüstungen",
    schild:"Schilde", turm:"Turmschilde"
  };
  const norm = wert => String(wert ?? "").normalize("NFC").trim().toLocaleLowerCase("de");
  const waffenname = wert => norm(wert).replace(/^(?:komposit[- ]?|adamant[- ]?)/,"");
  const katalog = new Map(PF_UMGANG_KATALOG.map(([id,name])=>[id,name]));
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
    const manuell=freigaben.find(v=>v.key==="g:"+gruppe || (istWaffe&&v.key?.startsWith("w:")&&waffenname(v.key.slice(2))===name) || v.key==="s:"+name);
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

  const offeneBanner=new Set();
  const vorlage=document.getElementById("umgangVorlage");

  function aktiveUmgaenge(c) {
    const aktiv=new Map();
    for(const k of normalisiereKlassen(c.klassen).filter(e=>e.stufe>0)){
      const key=norm(k.name), p=Object.hasOwn(klassen,key)?klassen[key]:null;
      if(!p)continue;
      const gruppenrechte=[...p.gruppen];
      if(key==="kampfmagus"&&k.stufe>=7)gruppenrechte.push("mittel");
      if(key==="kampfmagus"&&k.stufe>=13)gruppenrechte.push("schwer");
      for(const g of gruppenrechte)aktiv.set("g:"+g,{label:gruppen[g],quelle:k.name});
      for(const name of p.waffen)aktiv.set("w:"+name,{label:name,quelle:k.name});
    }
    const daten=c.ausruestungsumgang||{};
    const volk=daten.volksmerkmalAus?null:voelkisch[c.volk];
    if(volk){
      for(const name of volk.waffen)aktiv.set("w:"+waffenname(name),{label:name,quelle:"Volksmerkmal "+c.volk});
      if(volk.kennung)aktiv.set("volk",{label:"Volkseigene exotische Waffen gelten als Kriegswaffen",quelle:c.volk});
    }
    for(const freigabe of daten.freigaben||[]){
      const key=freigabe.key.startsWith("w:")?"w:"+waffenname(freigabe.key.slice(2)):freigabe.key;
      const original=PF_UMGANG_KATALOG.find(([,name])=>"w:"+waffenname(name)===key);
      aktiv.set(key,{...freigabe,label:original?.[1]||freigabe.label||key,manuell:freigabe});
    }
    return aktiv;
  }

  function banner(id) {
    const panel=vorlage.content.firstElementChild.cloneNode(true);
    const select=panel.querySelector("select"), form=panel.querySelector("form");
    const quelle=form.querySelector("input"), liste=panel.querySelector("ul");
    const volksfeld=panel.querySelector("[data-umgang-volk]");
    panel.open=offeneBanner.has(id);
    panel.addEventListener("toggle",()=>{
      if(panel.open){offeneBanner.add(id);render();}
      else offeneBanner.delete(id);
    });

    function speichern(aendern){
      const c=findeCharakter(id);
      if(!c)return;
      const vorher=c.ausruestungsumgang;
      c.ausruestungsumgang=aendern(vorher||{});
      if(!speichereCharaktere())c.ausruestungsumgang=vorher;
      render();
      window.aktualisiereAlleAnsichten();
    }

    function render(){
      const c=findeCharakter(id);
      if(!c)return;
      const daten=c.ausruestungsumgang||{};
      volksfeld.checked=daten.volksmerkmalAus!==true;
      volksfeld.closest("label").hidden=!voelkisch[c.volk];
      const aktiv=aktiveUmgaenge(c);
      const vorher=select.value;
      select.replaceChildren(new Option("Waffe oder Gruppe wählen",""));
      const bekannteNamen=new Map(PF_UMGANG_KATALOG.map(([,name])=>["w:"+waffenname(name),name]));
      const oben=document.createElement("optgroup");
      oben.label="Aktive Umgänge und Volksmerkmale";
      liste.replaceChildren();
      for(const [key,e] of aktiv){
        const label=bekannteNamen.get(key)||e.label;
        const text="● "+label+(e.quelle?" · "+e.quelle:"");
        const li=document.createElement("li");li.textContent=text;
        if(e.manuell){
          const button=document.createElement("button");
          button.type="button";button.textContent="Entfernen";
          button.onclick=()=>speichern(d=>({...d,freigaben:(d.freigaben||[]).filter(v=>v.key!==e.manuell.key)}));
          li.append(button);
        }
        liste.append(li);
        const opt=new Option(text,"aktiv:"+key);
        opt.dataset.aktiv="";opt.disabled=true;oben.append(opt);
      }
      if(oben.children.length)select.append(oben);
      for(const [key,label] of Object.entries(gruppen)){
        const block=document.createElement("optgroup");block.label=label;
        function option(text,id,geuebt){
          const opt=new Option((geuebt?"● ":"")+text,id);
          if(geuebt)opt.dataset.aktiv="";
          block.append(opt);
        }
        option("Ganze Gruppe: "+label,"g:"+key,aktiv.has("g:"+key));
        const einzel=PF_UMGANG_KATALOG.filter(([, ,g])=>g===key).sort((a,b)=>a[1].localeCompare(b[1],"de"));
        for(const [id,name] of einzel){
          const schild=key==="schild"||key==="turm";
          const ziel=(schild?"s:":"w:")+waffenname(name);
          const probe={gegenstand:schild?{id,name,ruestungswerte:{Art:"Schilde"}}:{id,name,waffenwerte:{Umgang:label}}};
          option(name,ziel,status(c,probe)?.text==="Geübt");
        }
        select.append(block);
      }
      if([...select.options].some(o=>!o.disabled&&o.value===vorher))select.value=vorher;
    }

    volksfeld.onchange=()=>speichern(d=>({...d,volksmerkmalAus:!volksfeld.checked}));
    form.onsubmit=event=>{
      event.preventDefault();
      const option=select.selectedOptions[0];
      if(!option?.value||option.disabled)return;
      const eintrag={key:option.value,label:option.textContent.replace(/^● /,"").replace(/^Ganze Gruppe: /,""),quelle:quelle.value.trim()};
      quelle.value="";
      speichern(d=>({...d,freigaben:[...(d.freigaben||[]).filter(v=>v.key!==eintrag.key),eintrag]}));
    };
    if(panel.open)render();
    return panel;
  }

  window.PF_UMGANG={status,ruestungsMali,angriffsMali,banner};
})();
