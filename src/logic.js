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
  const why=HOLIDAYS[d]?`Closed for ${HOLIDAYS[d].replace(" (observed)","")}`:dow(d)%6===0?"Closed for the weekend":"Regular hours are over";
  return{ans:"No",cls:"no",why,next:""};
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
  if(eve===d)return m>=NIGHT?open("Overnight",PRE):{on:false,text:`Overnight trading begins at ${clock(NIGHT)} ET`};
  return{on:false,text:`Overnight trading begins ${eve===add(d,1)?"tomorrow":fmt(eve,{weekday:"long",month:"short",day:"numeric"})} at ${clock(NIGHT)} ET`};
}
const marks=()=>[...Object.entries(HOLIDAYS).map(([d,name])=>({d,name,time:"Closed",cls:"no"})),...Object.entries(EARLY).map(([d,name])=>({d,name,time:"Closes 1 PM",cls:"early"}))];
const byDay=(a,b)=>a.d<b.d?-1:a.d>b.d?1:0;

const row=(e,today)=>`<li${e.d<today?' class="past"':""}><time datetime="${e.d}">${e.long?fmt(e.d,{month:"short",day:"numeric",year:"numeric"}):short(e.d)}</time><div>${e.name}${e.note?`<small>${e.note}</small>`:""}</div><span class="${e.d<today?"":e.cls||""}">${e.time}</span></li>`;
// The day list: two weekdays back, today, then the next ten weekdays
function agenda(t){
  const walk=(n,dir)=>{const o=[];let d=t.d;while(o.length<n){d=add(d,dir);if(dow(d)%6)o.push(d)}return o};
  const days=[...walk(2,-1).reverse(),t.d,...walk(10,1)],off=dow(t.d)%6===0;
  const html=days.map((d,i)=>{
    const ev=[...(HOLIDAYS[d]?[{name:HOLIDAYS[d]}]:[]),...(EARLY[d]?[{name:EARLY[d]}]:[]),...EVENTS.filter(e=>e.d===d),...EARNINGS.filter(e=>e.d===d).map(e=>({name:e.name,time:"Earnings, "+e.time.toLowerCase()}))];
    const wknd=dow(d)%6===0,s=HOLIDAYS[d]||wknd?["Closed","no"]:d===t.d&&t.m>=closeAt(d)?["Done","mute"]:EARLY[d]?["1 PM close","early"]:["Open","yes"];
    return(i&&dow(d)===1&&!(off&&days[i-1]===t.d)?'<li class="wk">Weekend</li>':"")+`<li${d<t.d?' class="past"':d===t.d?' class="now" aria-current="date"':""}><time datetime="${d}"><b>${fmt(d,{weekday:"short"})}</b> ${fmt(d,{month:"short",day:"numeric"})}</time><div>${wknd?"<p>Weekend</p>":ev.map(e=>`<p>${e.name}${e.time?`<small>${e.time}</small>`:""}</p>`).join("")}</div><span class="${s[1]}">${s[0]}</span></li>`;
  }).join("");
  return{html,end:days[days.length-1]};
}
function lists(t){
  const a=agenda(t),lastYear=Math.max(+t.d.slice(0,4)+1,2028);
  const later=[...marks(),...EVENTS,...EARNINGS.map(e=>({...e,note:"Earnings"}))].filter(e=>e.d>a.end).sort(byDay).slice(0,4);
  return{key:t.d+(trades(t.d)&&t.m>=closeAt(t.d)),days:a.html,later:later.map(e=>row(e,t.d)).join(""),
    hols:marks().sort(byDay).filter(e=>e.d>=t.d&&e.d<=lastYear+"-12-31").map(e=>row({...e,long:1},t.d)).join("")};
}
