const OPEN=570,FULL=960,HALF=780;
const utc=d=>new Date(d+"T12:00:00Z");
const add=(d,n)=>{const x=utc(d);x.setUTCDate(x.getUTCDate()+n);return x.toISOString().slice(0,10)};
const dow=d=>utc(d).getUTCDay();
const fmt=(d,o)=>utc(d).toLocaleDateString("en-US",{timeZone:"UTC",...o});
const short=d=>fmt(d,{weekday:"short",month:"short",day:"numeric"});
const trades=d=>dow(d)%6!==0&&!HOLIDAYS[d];
const closeAt=d=>EARLY[d]?HALF:FULL;
const clock=m=>`${(m/60|0)%12||12}:${String(m%60).padStart(2,"0")} ${m<720?"AM":"PM"}`;
const span=m=>{const h=m/60|0,r=m%60;return[h&&`${h} hr`,(r||!h)&&(h?`${r} min`:`${r} minute${r===1?"":"s"}`)].filter(Boolean).join(" ")};
function eastern(date){
  const p=Object.fromEntries(new Intl.DateTimeFormat("en-US",{timeZone:"America/New_York",hourCycle:"h23",year:"numeric",month:"2-digit",day:"2-digit",hour:"2-digit",minute:"2-digit"}).formatToParts(date).map(x=>[x.type,x.value]));
  return{d:`${p.year}-${p.month}-${p.day}`,m:+p.hour*60+ +p.minute};
}
function answer({d,m}){
  if(d>LAST)return{ans:"?",cls:"early",why:"Dates need an update",next:"Check nyse.com for today’s hours"};
  const end=closeAt(d);
  if(trades(d)&&m>=OPEN&&m<end)return{ans:"Yes",cls:"yes",why:EARLY[d]?`Closes early at ${clock(end)} ET`:`Closes at ${clock(end)} ET`,whyCls:EARLY[d]?"early":"",next:(EARLY[d]?EARLY[d]+" · ":"")+span(end-m)+" left",at:end,verb:"Closes"};
  if(trades(d)&&m<OPEN)return{ans:"No",cls:"no",why:`Opens today at ${clock(OPEN)} ET`,next:`In ${span(OPEN-m)}`,at:OPEN,verb:"Opens"};
  let n=add(d,1);while(!trades(n))n=add(n,1);
  const why=HOLIDAYS[d]?`Closed for ${HOLIDAYS[d].replace(" (observed)","")}`:dow(d)%6===0?"Closed for the weekend":"Regular hours are over";
  const day=n===add(d,1)?"tomorrow":fmt(n,{weekday:"long",month:"short",day:"numeric"});
  return{ans:"No",cls:"no",why,next:`Opens ${day} at ${clock(OPEN)} ET`,at:OPEN,verb:"Opens"};
}
// Extended trading (Nasdaq, NYSE Arca): overnight 9 PM-4 AM before each trading day, pre-market 4-9:30 AM, after-hours to 8 PM (5 PM on early-close days)
const PRE=240,NIGHT=1260,lateEnd=d=>EARLY[d]?1020:1200;
function extended({d,m}){
  if(d>LAST)return null;
  const t=trades(d),open=(name,end)=>({on:true,text:`${name} trading is open until ${clock(end)} ET`});
  if(t&&m<PRE)return open("Overnight",PRE);
  if(t&&m<OPEN)return open("Pre-market",OPEN);
  if(t&&m<closeAt(d))return null;
  if(t&&m<lateEnd(d))return open("After-hours",lateEnd(d));
  let n=add(d,1);while(!trades(n))n=add(n,1);
  const eve=add(n,-1);
  if(eve===d)return m>=NIGHT?open("Overnight",PRE):{on:false,text:`Overnight trading opens at ${clock(NIGHT)} ET`};
  return{on:false,text:`Overnight trading opens ${eve===add(d,1)?"tomorrow":fmt(eve,{weekday:"long",month:"short",day:"numeric"})} at ${clock(NIGHT)} ET`};
}
function weekOf(d){const w=dow(d),mon=add(d,w===6?2:w===0?1:1-w);return[0,1,2,3,4].map(i=>add(mon,i))}
const marks=()=>[...Object.entries(HOLIDAYS).map(([d,name])=>({d,name,time:"Closed",cls:"no"})),...Object.entries(EARLY).map(([d,name])=>({d,name,time:"Closes 1 PM",cls:"early"}))];
const byDay=(a,b)=>a.d<b.d?-1:a.d>b.d?1:0;

const row=(e,today)=>`<li${e.d<today?' class="past"':""}><time datetime="${e.d}">${e.long?fmt(e.d,{month:"short",day:"numeric",year:"numeric"}):short(e.d)}</time><div>${e.name}${e.note?`<small>${e.note}</small>`:""}</div><span class="${e.d<today?"":e.cls||""}">${e.time}</span></li>`;
function strip(t,days,label){
  const done=trades(t.d)&&t.m>=closeAt(t.d),[a,z]=[days[0],days[4]],md=d=>fmt(d,{month:"short",day:"numeric"});
  return`<h3>${label} <span>${md(a)}–${a.slice(5,7)===z.slice(5,7)?+z.slice(8):md(z)}</span></h3><div class="strip">`+days.map(d=>{const s=HOLIDAYS[d]?["Closed","no"]:EARLY[d]?["1 PM","early"]:["Open","yes"];if(d===t.d&&done)s[0]="Done";return`<div${d===t.d?' class="now" aria-current="date"':""}><span>${fmt(d,{weekday:"short"})}</span><b>${+d.slice(8)}</b><i class="${s[1]}"></i><span class="${s[1]==="yes"?"":s[1]}">${s[0]}</span></div>`}).join("")+"</div>";
}
function lists(t){
  const wk=weekOf(t.d),wk2=wk.map(d=>add(d,7)),end=wk2[4],off=dow(t.d)%6===0,all=[...marks(),...EVENTS].filter(e=>e.d>=t.d).sort(byDay);
  const near=[...all,...EARNINGS.filter(e=>e.d>=t.d).map(e=>({...e,note:"Earnings"}))].filter(e=>e.d<=end).sort(byDay);
  const later=all.filter(e=>e.d>end).slice(0,Math.max(0,6-near.length));
  const er=EARNINGS.filter(e=>e.d>end).slice(0,5),anyEr=EARNINGS.some(e=>e.d>=t.d);
  const lastYear=Math.max(+t.d.slice(0,4)+1,2028);
  return{key:t.d+(trades(t.d)&&t.m>=closeAt(t.d)),
    weeks:strip(t,wk,off?"Next week":"This week")+strip(t,wk2,off?"The week after":"Next week"),
    dates:[...near,...later].map(e=>row(e,t.d)).join(""),
    earn:er.map(e=>row(e,t.d)).join(""),
    tba:anyEr?(er.length?TBA:"The next reports are listed above. "+TBA):"No big names have announced dates yet",
    hols:marks().sort(byDay).filter(e=>e.d>=t.d&&e.d<=lastYear+"-12-31").map(e=>row({...e,long:1},t.d)).join("")};
}
