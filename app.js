const names=["MA","DI","WO","DO","VR","ZA","ZO"], key="myweek-events-v1";
const $=id=>document.getElementById(id);
const monday=d=>{d=new Date(d);d.setHours(0,0,0,0);d.setDate(d.getDate()-((d.getDay()+6)%7));return d};
const plus=(d,n)=>{let x=new Date(d);x.setDate(x.getDate()+n);return x};
const iso=d=>`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,"0")}-${String(d.getDate()).padStart(2,"0")}`;
const fmt=d=>d.toLocaleDateString("nl-BE",{day:"numeric",month:"long"});
let start=monday(new Date()), selected=new Date();selected.setHours(0,0,0,0);
let events;try{events=JSON.parse(localStorage.getItem(key))}catch{} 
if(!Array.isArray(events)){events=[{date:iso(start),time:"08:30",title:"Wiskunde",detail:"Les · School",category:"School"},{date:iso(start),time:"12:00",title:"Werk",detail:"Studentenjob",category:"Werk"},{date:iso(start),time:"16:00",title:"Examen voorbereiden",detail:"Geschiedenis",category:"Examen"}];}
function save(){localStorage.setItem(key,JSON.stringify(events))}
function render(){
 $("range").textContent=fmt(start)+" – "+fmt(plus(start,6));
 $("days").innerHTML="";
 for(let i=0;i<7;i++){let d=plus(start,i),b=document.createElement("button");b.className="day"+(iso(d)===iso(selected)?" selected":"");b.innerHTML=`<strong>${names[i]}</strong><span>${d.getDate()}</span>${events.some(e=>e.date===iso(d))?'<i class="dot"></i>':''}`;b.onclick=()=>{selected=d;render()};$("days").append(b)}
 $("date-title").textContent=names[(selected.getDay()+6)%7]+" "+fmt(selected);
 let list=events.filter(e=>e.date===iso(selected)).sort((a,b)=>a.time.localeCompare(b.time));$("count").textContent=list.length+" geplande "+(list.length===1?"activiteit":"activiteiten");$("events").innerHTML="";
 if(!list.length){$("events").innerHTML='<div class="empty"><b>Nog niets gepland</b><p>Voeg een les, werkshift of activiteit toe aan deze dag.</p><button id="empty-add">＋ Activiteit toevoegen</button></div>';$("empty-add").onclick=openDialog;return}
 list.forEach(e=>{let row=document.createElement("div");row.className="event";let time=document.createElement("div");time.className="time";time.textContent=e.time;let card=document.createElement("div");card.className="card "+e.category.toLowerCase();let top=document.createElement("div");top.className="cardtop";let title=document.createElement("span");title.textContent=e.title;let cat=document.createElement("span");cat.className="cat";cat.textContent=e.category;let detail=document.createElement("div");detail.className="detail";detail.textContent=e.detail||e.category;top.append(title,cat);card.append(top,detail);row.append(time,card);$("events").append(row)})
}
function openDialog(){$("form").reset();$("time").value="09:00";$("dlg").showModal()}
$("add").onclick=openDialog;$("close").onclick=()=>$("dlg").close();
$("form").onsubmit=e=>{e.preventDefault();events.push({date:iso(selected),time:$("time").value,title:$("title").value.trim(),detail:$("detail").value.trim(),category:$("category").value});save();$("dlg").close();render()};
$("prev").onclick=()=>{start=plus(start,-7);selected=new Date(start);render()};
$("next").onclick=()=>{start=plus(start,7);selected=new Date(start);render()};
$("today").onclick=()=>{selected=new Date();selected.setHours(0,0,0,0);start=monday(selected);render()};
document.querySelectorAll("nav button").forEach((b,i)=>b.onclick=()=>{if(i){alert("Deze pagina bouwen we in een volgende versie.");return}document.querySelectorAll("nav button").forEach(x=>x.classList.remove("active"));b.classList.add("active")});
if("serviceWorker"in navigator)addEventListener("load",()=>navigator.serviceWorker.register("./sw.js").catch(()=>{}));
render();
