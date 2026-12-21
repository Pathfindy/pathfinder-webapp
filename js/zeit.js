// Commit 54: persönliche Kampfrunden-, Initiative- und Effektzeitverwaltung
(() => {
  "use strict";
  const KEY="pf-zeit-kampagnen-v54";
  const page=document.getElementById("zeit"), btn=document.getElementById("btnZeit");
  if(!page||!btn) return;
  const read=()=>{try{return JSON.parse(localStorage.getItem(KEY)||"{}")||{}}catch{return {}}};
  const write=v=>localStorage.setItem(KEY,JSON.stringify(v));
  const campaign=()=>typeof aktiveKampagne==="function"?aktiveKampagne():"Standard";
  const chars=()=>Array.isArray(charaktere)?charaktere.filter(c=>(c.kampagne||"Standard")===campaign()):[];
  const blank=()=>({runde:0,initiative:[],timers:{},freie:[],seq:0,gefaehrten:[]});
  function state(k=campaign()){
    const all=read();
    const st={...blank(),...(Object.hasOwn(all,k)?all[k]:{})};
    if(!Array.isArray(st.gefaehrten))st.gefaehrten=[];
    return st;
  }
  function save(st,k=campaign()){write({...read(),[k]:st});}
  const uid=()=>"z"+Date.now().toString(36)+Math.random().toString(36).slice(2,7);
  const esc=s=>String(s??"").replace(/[&<>\"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
  function eligible(effect){const d=String(effect?.dauer||"").trim();return ["1 Runde/Stufe","1 Min./Stufe","10 Runden/Stufe","Nach Angabe SL","1 Min.","10 Min.","1 Stunde","1 Tag"].includes(d)}
  function activeEffects(){const out=[];for(const ch of chars()){const stat=typeof ladeStatusFuerCharakter==="function"?ladeStatusFuerCharakter(ch.id):{};for(const e of (Array.isArray(effekte)?effekte:[])){if(stat?.[e.name]&&eligible(e))out.push({ch,e,key:ch.id+"::"+(e.id||e.name)})}}return out}
  const festeDauer={"1 Min.":10,"10 Min.":100,"1 Stunde":600,"1 Tag":14400};
  window.pfZeitEffektAktiviert=function(charId,effekt,aktiv){
    if(!charId||!effekt)return;
    const st=state(),key=charId+"::"+(effekt.id||effekt.name);
    if(!aktiv){delete st.timers[key];save(st);return;}
    const dauer=festeDauer[String(effekt.dauer||"").trim()];
    if(dauer){st.timers[key]={start:st.runde,dauer};save(st);}
  };
  function fillChars(){
    const select=document.getElementById("zeitFreierZiel");
    const vorher=select.value;
    select.replaceChildren(new Option("Freies Ziel",""),...chars().map(c=>new Option(c.name||"Unbenannt",c.id)));
    if([...select.options].some(o=>o.value===vorher))select.value=vorher;
  }
  function render(){const st=state();document.getElementById("zeitRunde").textContent=st.runde;fillChars();renderInit(st);renderEffects(st);renderFree(st)}
  function renderInit(st){const el=document.getElementById("zeitInitiativeListe");el.innerHTML="";const list=[...st.initiative].filter(x=>Number.isFinite(Number(x.rang))).sort((a,b)=>Number(b.rang)-Number(a.rang)||Number(a.order)-Number(b.order));if(!list.length){el.innerHTML='<p class="zeit-leer-54">Noch keine Teilnehmer.</p>';return}list.forEach((x,i)=>{const same=list.filter(y=>Number(y.rang)===Number(x.rang));const pos=same.findIndex(y=>y.id===x.id);const row=document.createElement("div");row.className="zeit-init-54";row.innerHTML=`<input type="number" step="1" inputmode="numeric" value="${Number(x.rang)}" aria-label="Initiative ändern"><span>${esc(x.name)}</span><span class="zeit-init-actions-54"><button type="button" data-up ${pos===0?"disabled":""}> <img src="assets/runes/up.png" alt="Hoch"> </button><button type="button" data-down ${pos===same.length-1?"disabled":""}> <img src="assets/runes/down.png" alt="Runter"> </button><button type="button" data-del><img src="assets/runes/delete.png" alt="Entfernen"></button></span>`;row.querySelector("input").onchange=e=>{const wert=e.target.valueAsNumber;if(Number.isSafeInteger(wert)){x.rang=wert;save(st);}render()};const swap=dir=>{const group=[...st.initiative].filter(y=>Number(y.rang)===Number(x.rang)).sort((a,b)=>a.order-b.order),p=group.findIndex(y=>y.id===x.id),q=p+dir;if(q<0||q>=group.length)return;[group[p].order,group[q].order]=[group[q].order,group[p].order];save(st);render()};row.querySelector("[data-up]").onclick=()=>swap(-1);row.querySelector("[data-down]").onclick=()=>swap(1);row.querySelector("[data-del]").onclick=()=>{st.initiative=st.initiative.filter(y=>y.id!==x.id);save(st);render()};el.append(row)})}
  function statusText(start,dauer,runde){const end=start+dauer-1;if(runde<start)return `Start Runde ${start} · beginnt in ${start-runde} Runde(n) · Ende Runde ${end}`;const rest=Math.max(0,end-runde+1);return rest>0?`Runde ${start} → ${end} · noch ${rest} Runde(n)`:`Runde ${start} → ${end} · ABGELAUFEN`}
  function renderEffects(st){const el=document.getElementById("zeitEffektListe");el.innerHTML="";const list=activeEffects();if(!list.length){el.innerHTML='<p class="zeit-leer-54">Keine geeigneten aktiven Effekte in der aktiven Kampagne.</p>';return}for(const x of list){const t=st.timers[x.key], row=document.createElement("div");const expired=!!t&&st.runde>t.start+t.dauer-1;row.className="zeit-effekt-54"+(expired?" zeit-effekt-abgelaufen-54":"");row.innerHTML=`<strong>${esc(x.e.name)} · ${esc(x.ch.name)}</strong>`;if(t){const p=document.createElement("div");p.className="zeit-rest-54"+(expired?" zeit-abgelaufen-54":"");p.textContent=statusText(t.start,t.dauer,st.runde);const rem=document.createElement("button");rem.type="button";rem.textContent="Timer entfernen";rem.onclick=()=>{delete st.timers[x.key];save(st);render();aktualisiereEffektTimerBanner()};row.append(p,rem)}else{const controls=document.createElement("div");controls.className="zeit-start-54";controls.innerHTML='<span class="zeit-dauer-label-54">Dauer:</span><input class="zeit-dauer-wert-54" type="number" min="1" max="9999" step="1" placeholder="1"><select class="zeit-dauer-art-54" aria-label="Einheit der Effektdauer"><option value="runden">Runden</option><option value="minuten">Minuten</option></select><button type="button">Jetzt starten</button><span>oder Start in Runde</span><input class="zeit-start-runde-54" type="number" min="0" max="9999"><button type="button">Starten</button>';const bs=controls.querySelectorAll("button"),art=controls.querySelector(".zeit-dauer-art-54"),wert=controls.querySelector(".zeit-dauer-wert-54"),startInp=controls.querySelector(".zeit-start-runde-54");const dauer=()=>{const v=Math.max(0,Number(wert.value)||0);return art.value==="minuten"?v*10:v};bs[0].onclick=()=>{const d=dauer();if(d<1){wert.focus();return}st.timers[x.key]={start:st.runde,dauer:d};save(st);render();aktualisiereEffektTimerBanner()};bs[1].onclick=()=>{const d=dauer();if(d<1){wert.focus();return}if(startInp.value===""){startInp.focus();return}st.timers[x.key]={start:Math.max(0,Number(startInp.value)||0),dauer:d};save(st);render();aktualisiereEffektTimerBanner()};const fest=festeDauer[String(x.e.dauer||"").trim()];if(fest){wert.value=fest/10;art.value="minuten";}
row.append(controls)}el.append(row)}}
  function renderFree(st){const el=document.getElementById("zeitFreieEffekte");el.innerHTML="";if(!st.freie.length){el.innerHTML='<p class="zeit-leer-54">Keine freien Effekte.</p>';return}for(const x of st.freie){const row=document.createElement("div");row.className="zeit-effekt-54";row.innerHTML=`<strong>${esc(x.name)}${x.ziel?" · "+esc(x.ziel):""}</strong><div class="zeit-rest-54">${esc(statusText(x.start,x.dauer,st.runde))}</div><button type="button">🗑 Löschen</button>`;row.querySelector("button").onclick=()=>{st.freie=st.freie.filter(y=>y.id!==x.id);save(st);render()};el.append(row)}}
  document.getElementById("btnZeitVorherigeRunde").onclick=()=>{const st=state();st.runde=Math.max(0,st.runde-1);save(st);render();aktualisiereEffektTimerBanner()};
  document.getElementById("btnZeitNaechsteRunde").onclick=()=>{const st=state();st.runde++;save(st);render();aktualisiereEffektTimerBanner()};
  document.getElementById("btnZeitReset").onclick=()=>{if(!confirm("Kampf beendet? Runde, Initiative, freie Effekte und gestartete Timer werden gelöscht. Aktive Charaktereffekte bleiben erhalten."))return;save({...blank(),gefaehrten:state().gefaehrten});render();aktualisiereEffektTimerBanner()};
  const teilnehmerDialog=document.getElementById("zeitTeilnehmerDialog");
  const poolDialog=document.getElementById("zeitGefaehrtenDialog");
  const teilnehmerForm=document.getElementById("zeitTeilnehmerForm");
  const typ=document.getElementById("zeitTeilnehmerTyp");
  const auswahl=document.getElementById("zeitTeilnehmerAuswahl");
  const nameFeld=document.getElementById("zeitTeilnehmerName");
  const rang=document.getElementById("zeitTeilnehmerRang");
  const poolName=document.getElementById("zeitGefaehrtenName");
  const meldung=document.getElementById("zeitInitiativeMeldung");
  let dialogKampagne="";

  function auswahlAktualisieren(){
    const st=state(dialogKampagne);
    const frei=typ.value==="frei";
    const optionen=typ.value==="gefaehrte"?st.gefaehrten:chars();
    auswahl.replaceChildren(...optionen.map(e=>new Option(e.name||"Unbenannt",e.id)));
    document.getElementById("zeitTeilnehmerNameFeld").hidden=!frei;
    document.getElementById("zeitTeilnehmerAuswahlFeld").hidden=frei;
    nameFeld.disabled=!frei;
    nameFeld.required=frei;
    auswahl.disabled=frei;
    teilnehmerForm.querySelector('button[type="submit"]').disabled=!frei && !optionen.length;
  }

  document.getElementById("btnZeitTeilnehmer").onclick=()=>{
    dialogKampagne=campaign();
    teilnehmerForm.reset();
    typ.options[0].disabled=!chars().length;
    typ.options[1].disabled=!state(dialogKampagne).gefaehrten.length;
    typ.value=typ.options[0].disabled?(typ.options[1].disabled?"frei":"gefaehrte"):"charakter";
    auswahlAktualisieren();
    teilnehmerDialog.showModal();
  };
  typ.onchange=auswahlAktualisieren;
  teilnehmerForm.onsubmit=event=>{
    event.preventDefault();
    if(dialogKampagne!==campaign())return teilnehmerDialog.close();
    const st=state(dialogKampagne);
    const quelle=typ.value==="gefaehrte"?st.gefaehrten:chars();
    const name=typ.value==="frei"?nameFeld.value.trim():quelle.find(e=>e.id===auswahl.value)?.name;
    if(!name){
      nameFeld.setCustomValidity("Bitte einen Namen eingeben.");
      nameFeld.reportValidity();
      return;
    }
    const wert=rang.valueAsNumber;
    if(!Number.isSafeInteger(wert))return;
    st.seq=Math.max(Number(st.seq)||0,...st.initiative.map(e=>Number(e.order)||0))+1;
    st.initiative.push({id:uid(),name,rang:wert,order:st.seq});
    save(st,dialogKampagne);
    teilnehmerDialog.close();
    render();
    meldung.textContent=name+" hinzugefügt.";
  };
  nameFeld.oninput=()=>nameFeld.setCustomValidity("");
  teilnehmerDialog.addEventListener("close",()=>nameFeld.setCustomValidity(""));

  function poolAnzeigen(){
    const st=state(dialogKampagne);
    document.getElementById("zeitGefaehrtenKampagne").textContent=dialogKampagne;
    const liste=document.getElementById("zeitGefaehrtenListe");
    liste.replaceChildren();
    for(const eintrag of st.gefaehrten){
      const li=document.createElement("li");
      const label=document.createElement("span");
      label.textContent=eintrag.name;
      const entfernen=document.createElement("button");
      entfernen.type="button";
      entfernen.textContent="Entfernen";
      entfernen.setAttribute("aria-label",eintrag.name+" aus dem Pool entfernen");
      entfernen.onclick=()=>{
        if(dialogKampagne!==campaign())return poolDialog.close();
        const aktuell=state(dialogKampagne);
        aktuell.gefaehrten=aktuell.gefaehrten.filter(e=>e.id!==eintrag.id);
        save(aktuell,dialogKampagne);
        poolAnzeigen();
      };
      li.append(label,entfernen);
      liste.append(li);
    }
  }

  document.getElementById("btnZeitGefaehrten").onclick=()=>{
    dialogKampagne=campaign();
    poolName.value="";
    poolName.setCustomValidity("");
    poolAnzeigen();
    poolDialog.showModal();
  };
  document.getElementById("zeitGefaehrtenForm").onsubmit=event=>{
    event.preventDefault();
    if(dialogKampagne!==campaign())return poolDialog.close();
    const st=state(dialogKampagne), name=poolName.value.trim();
    const doppelt=st.gefaehrten.some(e=>e.name.toLocaleLowerCase("de")===name.toLocaleLowerCase("de"));
    if(!name || doppelt){
      poolName.setCustomValidity(doppelt?"Dieser Name steht bereits im Pool.":"Bitte einen Namen eingeben.");
      poolName.reportValidity();
      return;
    }
    st.gefaehrten.push({id:uid(),name});
    st.gefaehrten.sort((a,b)=>a.name.localeCompare(b.name,"de"));
    save(st,dialogKampagne);
    poolName.value="";
    poolAnzeigen();
    poolName.focus();
  };
  poolName.oninput=()=>poolName.setCustomValidity("");
  for(const dialog of [teilnehmerDialog,poolDialog]){
    dialog.querySelector("[data-zeit-schliessen]").onclick=()=>dialog.close();
  }
  document.getElementById("btnZeitFreierEffekt").onclick=()=>{const st=state(),n=document.getElementById("zeitFreierName"),sel=document.getElementById("zeitFreierZiel"),zt=document.getElementById("zeitFreierZielText"),d=document.getElementById("zeitFreierDauer"),sr=document.getElementById("zeitFreierStart");const name=n.value.trim(),dauer=Math.max(1,Number(d.value)||0);if(!name||!dauer)return;const ch=chars().find(c=>c.id===sel.value);st.freie.push({id:uid(),name,ziel:(ch?.name||zt.value||"").trim(),dauer,start:sr.value===""?st.runde:Math.max(0,Number(sr.value)||0)});save(st);n.value=zt.value=d.value=sr.value="";render()};
  function timerInfoFuerEffekt(charId,effekt){const st=state(),key=charId+"::"+(effekt.id||effekt.name),t=st.timers[key];if(!t)return null;const end=t.start+t.dauer-1;if(st.runde<t.start)return {text:`Beginnt in ${t.start-st.runde} Runde(n)`,expired:false};const rest=Math.max(0,end-st.runde+1);return rest>0?{text:`Dauer noch ${rest} Runde(n)`,expired:false}:{text:"Abgelaufen",expired:true};}
  function aktualisiereEffektTimerBanner(){const ch=typeof aktiverCharakter==="function"?aktiverCharakter():null;if(!ch)return;document.querySelectorAll("#boniListe .effekt").forEach(karte=>{karte.querySelectorAll(".effekt-zeitstatus-54").forEach(el=>el.remove());const name=karte.querySelector(".effekt-name")?.textContent||"",e=(Array.isArray(effekte)?effekte:[]).find(x=>x.name===name);if(!e||!eligible(e))return;const info=timerInfoFuerEffekt(ch.id,e);if(!info)return;const ziel=karte.querySelector(".effekt-info");if(!ziel)return;const el=document.createElement("div");el.className="effekt-zeitstatus-54"+(info.expired?" effekt-zeitstatus-abgelaufen-54":"");el.textContent=info.text;ziel.appendChild(el);});}
  const alteBaueEffektliste54=typeof baueEffektliste==="function"?baueEffektliste:null;if(alteBaueEffektliste54){baueEffektliste=function(){alteBaueEffektliste54();aktualisiereEffektTimerBanner();};}
  const oldShow=zeigeSeite;
  zeigeSeite=function(name){
    oldShow(name);
    if(name==="zeit") render();
  };
  btn.onclick=()=>zeigeSeite("zeit");
  document.getElementById("btnDashboard")?.remove();
  const nav=document.querySelector("nav"), admin=document.getElementById("btnAdmin");if(nav&&admin)nav.insertBefore(btn,document.getElementById("btnVermoegen"));
  if(typeof initialisiereCommit21==="undefined"){} // Marker für Commit 54
})();
