const names=["MA","DI","WO","DO","VR","ZA","ZO"], key="myweek-events-v1";
const $=id=>document.getElementById(id);
const monday=d=>{d=new Date(d);d.setHours(0,0,0,0);d.setDate(d.getDate()-((d.getDay()+6)%7));return d};
const plus=(d,n)=>{let x=new Date(d);x.setDate(x.getDate()+n);return x};
const iso=d=>`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,"0")}-${String(d.getDate()).padStart(2,"0")}`;
const fmt=d=>d.toLocaleDateString("nl-BE",{day:"numeric",month:"long"});
const pad=n=>String(n).padStart(2,"0");
const toMinutes=t=>{const [h,m]=t.split(":").map(Number);return h*60+m};
const fromParts=(h,m)=>`${h}:${m}`;
let start=monday(new Date()), selected=new Date();selected.setHours(0,0,0,0);
let editingId=null;
let events;
try{events=JSON.parse(localStorage.getItem(key))}catch{}
if(!Array.isArray(events)){events=[];}
events=events.map(e=>({...e,startTime:e.startTime||e.time||"09:00",endTime:e.endTime||"10:00"}));
events=events.map(e=>({...e,startTime:e.startTime||e.time||"09:00",endTime:e.endTime||"10:00"}));
function save(){localStorage.setItem(key,JSON.stringify(events))}
function fillTimeSelectors(){
  for(const id of ["start-hour","end-hour"]){
    $(id).innerHTML=Array.from({length:24},(_,h)=>`<option value="${pad(h)}">${pad(h)}</option>`).join("");
  }
  for(const id of ["start-minute","end-minute"]){
    $(id).innerHTML=Array.from({length:12},(_,i)=>i*5).map(m=>`<option value="${pad(m)}">${pad(m)}</option>`).join("");
  }
}
function setTime(prefix,value){
  const [h,m]=value.split(":");
  $(prefix+"-hour").value=h;
  // Round to the closest 5-minute option for older saved appointments
  $(prefix+"-minute").value=pad(Math.round(Number(m)/5)*5 % 60);
}
function getTime(prefix){return fromParts($(prefix+"-hour").value,$(prefix+"-minute").value)}
function render(){
 $("range").textContent=fmt(start)+" – "+fmt(plus(start,6));
 $("days").innerHTML="";
 for(let i=0;i<7;i++){
   let d=plus(start,i),b=document.createElement("button");
   b.className="day"+(iso(d)===iso(selected)?" selected":"");
   b.innerHTML=`<strong>${names[i]}</strong><span>${d.getDate()}</span>${events.some(e=>e.date===iso(d))?'<i class="dot"></i>':''}`;
   b.onclick=()=>{selected=d;render()};$("days").append(b);
 }
 $("date-title").textContent=names[(selected.getDay()+6)%7]+" "+fmt(selected);
 let list=events.filter(e=>e.date===iso(selected)).sort((a,b)=>a.startTime.localeCompare(b.startTime));
 $("count").textContent=list.length+" geplande "+(list.length===1?"activiteit":"activiteiten");
 $("events").innerHTML="";
 if(!list.length){
   $("events").innerHTML='<div class="empty"><b>Nog niets gepland</b><p>Voeg een les, werkshift of activiteit toe aan deze dag.</p><button id="empty-add">＋ Activiteit toevoegen</button></div>';
   $("empty-add").onclick=openNew;return;
 }
 list.forEach(e=>{
   let row=document.createElement("button");row.type="button";row.className="event event-button";row.setAttribute("aria-label",`Bewerk ${e.title}`);
   let time=document.createElement("div");time.className="time";time.textContent=e.startTime;
   let card=document.createElement("div");card.className="card "+e.category.toLowerCase();
   let top=document.createElement("div");top.className="cardtop";
   let title=document.createElement("span");title.textContent=e.title;
   let cat=document.createElement("span");cat.className="cat";cat.textContent=e.category;
   let detail=document.createElement("div");detail.className="detail";
   detail.textContent=`${e.startTime} – ${e.endTime}${e.detail?" · "+e.detail:""}`;
   top.append(title,cat);card.append(top,detail);row.append(time,card);
   row.onclick=()=>openEdit(e.id);$("events").append(row);
 });
}
function openNew(){
 editingId=null;$("form").reset();$("dialog-title").textContent="Nieuwe activiteit";
 $("delete-event").hidden=true;$("category").value="School";
 setTime("start","09:00");setTime("end","10:00");$("dlg").showModal();
}
function openEdit(id){
 const e=events.find(x=>x.id===id);if(!e)return;
 editingId=id;$("dialog-title").textContent="Activiteit bewerken";
 $("title").value=e.title;$("detail").value=e.detail||"";
 $("category").value=e.category;setTime("start",e.startTime);setTime("end",e.endTime);
 $("delete-event").hidden=false;$("dlg").showModal();
}
function closeDialog(){$("dlg").close();editingId=null}
$("add").onclick=openNew;$("close").onclick=closeDialog;
$("delete-event").onclick=()=>{
 if(!editingId)return;
 if(confirm("Wil je deze activiteit verwijderen?")){
   events=events.filter(e=>e.id!==editingId);save();closeDialog();render();
 }
};
$("form").onsubmit=e=>{
 e.preventDefault();
 const title=$("title").value.trim(),startTime=getTime("start"),endTime=getTime("end");
 if(!title)return;
 if(toMinutes(endTime)<=toMinutes(startTime)){
   alert("Het einduur moet later zijn dan het startuur.");return;
 }
 const data={date:iso(selected),startTime,endTime,title,detail:$("detail").value.trim(),category:$("category").value};
 if(editingId){events=events.map(e=>e.id===editingId?{...e,...data}:e);}
 else{events.push({id:(crypto.randomUUID?crypto.randomUUID():String(Date.now())),...data});}
 save();closeDialog();render();
};
$("prev").onclick=()=>{start=plus(start,-7);selected=new Date(start);render()};
$("next").onclick=()=>{start=plus(start,7);selected=new Date(start);render()};
$("today").onclick=()=>{selected=new Date();selected.setHours(0,0,0,0);start=monday(selected);render()};
document.querySelectorAll("nav button").forEach((b,i)=>b.onclick=()=>{
 if(i){alert("Deze pagina bouwen we in een volgende versie.");return}
 document.querySelectorAll("nav button").forEach(x=>x.classList.remove("active"));b.classList.add("active");
});
fillTimeSelectors();
if("serviceWorker"in navigator)addEventListener("load",()=>navigator.serviceWorker.register("./sw.js").catch(()=>{}));
render();
