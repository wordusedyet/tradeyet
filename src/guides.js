// Pages for the other questions people search. Uses the helpers in build.mjs.
export default function guides({t,M,state,full}){
  const {fmt,row,linked,HOLIDAYS,EARLY,EVENTS}=M;
  const big=d=>fmt(d,{month:"short",day:"numeric"}),year=d=>d.slice(0,4),wd=d=>fmt(d,{weekday:"long"});
  const next=ds=>ds.filter(d=>d>=t.d).sort()[0];
  const plain=rows=>`<ul class="rows">${rows.map(([a,b,s])=>`<li><div>${a}${s?`<small>${s}</small>`:""}</div><span>${b}</span></li>`).join("")}</ul>`;
  const table=(ds,name,time,cls="")=>`<ul class="rows">${ds.filter(d=>d>=t.d).map(d=>row({d,long:1,name:name(d),time:time(d),cls},t.d)).join("")}</ul>`;
  const byYear=(ds,h,name,time,cls)=>[...new Set(ds.filter(d=>d>=t.d).map(year))].map(y=>`<h2>${h} ${y}</h2>${table(ds.filter(d=>year(d)===y),name,time,cls)}`).join("\n");
  const zone=(tz,date)=>{const f=u=>new Date(u).toLocaleTimeString("en-US",{timeZone:tz,hour:"numeric",minute:"2-digit"}),o=date==="s"?13.5:14.5,b=Date.UTC(2027,date==="s"?6:0,14);return`${f(b+o*36e5)} – ${f(b+(o+6.5)*36e5)}`};
  const hol=Object.keys(HOLIDAYS),early=Object.keys(EARLY),ev=n=>EVENTS.filter(e=>e.name===n).map(e=>e.d);
  const fed=ev("Fed rate decision"),jobs=ev("Jobs report"),cpi=ev("Inflation (CPI)");
  const h=next(hol),e=next(early),f=next(fed),j=next(jobs),c=next(cpi),G=[];
  const month=d=>{const [y,m]=d.split("-").map(Number);return new Date(Date.UTC(y,m-2,15)).toLocaleDateString("en-US",{timeZone:"UTC",month:"long",year:"numeric"})};
  const two=d=>{const p=M.add(d,-1);return`${fmt(p,{month:"short",day:"numeric"})}–${p.slice(5,7)===d.slice(5,7)?+d.slice(8):big(d)}`};

  if(h)G.push({slug:"market-holidays",link:"Market holidays",title:`Stock Market Holidays ${year(h)}: Full List | TradeYet`,
    desc:`The next US stock market holiday is ${HOLIDAYS[h].replace(" (observed)","")}, ${full(h)}. See every day the NYSE and Nasdaq are closed.`,
    h1:"When is the next stock market holiday?",when:"Next market holiday",ans:big(h),cls:"no",why:HOLIDAYS[h],next:`${wd(h)} · Closed all day`,
    lead:"The NYSE and Nasdaq close for 10 holidays in a normal year. Columbus Day and Veterans Day are not on the list, even though they are federal holidays. Good Friday is on it, even though it is not a federal holiday.",
    more:byYear(hol,"Stock market holidays",d=>linked(HOLIDAYS[d]),d=>`<i>${wd(d)}</i>`,"no")+`\n<p class="lead">When a holiday lands on a Saturday, the market usually closes on Friday. When it lands on a Sunday, it closes on Monday. New Year’s Day on a Saturday gets no weekday off, which is why 2028 has only nine.</p>`});
  if(e)G.push({slug:"early-close",link:"Early close days",title:`Stock Market Early Close Days ${year(e)} | TradeYet`,
    desc:`The next early close for the US stock market is ${full(e)}. The NYSE and Nasdaq close at 1:00 PM ET.`,
    h1:"When does the stock market close early?",when:"Next early close",ans:big(e),cls:"early",why:EARLY[e],next:`${wd(e)} · Closes at 1:00 PM ET`,
    lead:"On a few days a year, the NYSE and Nasdaq open at 9:30 AM as usual but close at 1:00 PM Eastern Time. After-hours trading then ends at 5:00 PM instead of 8:00 PM.",
    more:byYear(early,"Early closes in",d=>EARLY[d]==="Day before July 4"?EARLY[d]:linked(EARLY[d]),()=>"1:00 PM","early")+`\n<p class="lead">The day after Thanksgiving is always an early close. The days before July 4 and Christmas are early closes only in some years, depending on where the holiday lands.</p>`});
  const Z=[["Eastern","America/New_York"],["Central","America/Chicago"],["Mountain","America/Denver"],["Pacific","America/Los_Angeles"],["Alaska","America/Anchorage"]],V=[["Arizona","America/Phoenix"],["Hawaii","Pacific/Honolulu"]];
  G.push({slug:"market-hours",link:"Market hours by time zone",title:"What Time Does the Stock Market Open and Close? | TradeYet",
    desc:"The US stock market opens at 9:30 AM and closes at 4:00 PM Eastern Time, Monday to Friday. See the hours in your time zone.",
    h1:"What time does the stock market open and close?",when:"Monday to Friday, Eastern Time",ans:"9:30–4:00",cls:"yes",why:"Opens 9:30 AM, closes 4:00 PM ET",next:"Except market holidays and early closes",
    lead:"Regular hours for the NYSE and Nasdaq are 9:30 AM to 4:00 PM Eastern Time. The market does not close for lunch.",
    more:`<h2>Market hours by time zone</h2>${plain(Z.map(([n,z])=>[n,zone(z,"w")]))}
<h2>Places that don’t change clocks</h2>${plain(V.flatMap(([n,z])=>[[n,zone(z,"w"),"November to March"],[n,zone(z,"s"),"March to November"]]))}
<h2>All sessions, Eastern Time</h2>${plain([["Overnight","9:00 PM – 4:00 AM","Sunday to Thursday nights"],["Pre-market","4:00 AM – 9:30 AM"],["Regular hours","9:30 AM – 4:00 PM"],["After-hours","4:00 PM – 8:00 PM"]])}`});
  G.push({slug:"after-hours",link:"Pre-market and after-hours",title:"After-Hours and Pre-Market Trading Hours | TradeYet",
    desc:"After-hours trading runs 4:00 PM to 8:00 PM ET. Pre-market runs 4:00 AM to 9:30 AM ET, Monday to Friday.",
    h1:"What are after-hours trading hours?",when:"After-hours, Eastern Time",ans:"4–8 PM",cls:"yes",why:"Pre-market is 4:00 to 9:30 AM ET",next:"On days the market is open",
    lead:"You can trade many US stocks before and after regular hours if your broker allows it. Many brokers offer a shorter window than the full one, so check yours.",
    more:`<h2>Extended trading, Eastern Time</h2>${plain([["Pre-market","4:00 AM – 9:30 AM"],["After-hours","4:00 PM – 8:00 PM"],["After-hours on early-close days","1:00 PM – 5:00 PM"],["Overnight","9:00 PM – 4:00 AM","Sunday to Thursday nights"]])}
<h2>What is different after hours?</h2><p class="lead">Fewer people are trading, so prices can jump around more and the gap between the buying and selling price is often wider. Many companies report earnings after the close, which is why prices often move then.</p>`});
  G.push({slug:"overnight-trading",link:"Overnight trading",title:"Is the Stock Market Open 24 Hours? Overnight Trading Hours | TradeYet",
    desc:"Not quite. US stocks can trade about 23 hours a day, five days a week. Overnight trading runs 9:00 PM to 4:00 AM ET, Sunday to Thursday nights.",
    h1:"Is the stock market open 24 hours?",when:"Close, but not quite",ans:"No",cls:"no",why:"Up to 23 hours a day on weekdays",next:"Overnight trading is 9:00 PM to 4:00 AM ET",
    lead:"Since December 6, 2026, Nasdaq and NYSE Arca have run an overnight session. Added to pre-market, regular and after-hours trading, that makes 23 hours a day, five days a week.",
    more:`<h2>The trading day, Eastern Time</h2>${plain([["Overnight","9:00 PM – 4:00 AM","Sunday to Thursday nights"],["Pre-market","4:00 AM – 9:30 AM"],["Regular hours","9:30 AM – 4:00 PM"],["After-hours","4:00 PM – 8:00 PM"],["Pause","8:00 PM – 9:00 PM"]])}
<h2>When is there no overnight trading?</h2><p class="lead">Friday and Saturday nights, and the night before a market holiday.</p>
<h2>Can I trade overnight?</h2><p class="lead">Only if your broker offers it, and not every stock may be available. Fewer people trade overnight, so prices can be worse and jump around more.</p>`});
  G.push({slug:"weekends",link:"Weekends",title:"Is the Stock Market Open on Weekends? Saturday and Sunday | TradeYet",
    desc:"No. The NYSE and Nasdaq are closed on Saturday and Sunday. Overnight trading starts Sunday at 9:00 PM ET.",
    h1:"Is the stock market open on weekends?",when:"Saturday and Sunday",ans:"No",cls:"no",why:"Closed Saturday and Sunday",next:"Regular hours resume Monday at 9:30 AM ET",
    lead:"The NYSE and Nasdaq do not have regular trading on Saturday or Sunday. If Monday is a market holiday, regular trading resumes on Tuesday.",
    more:`<h2>Weekend trading, Eastern Time</h2>${plain([["Friday","Ends 8:00 PM","After-hours trading"],["Saturday","Closed"],["Sunday","Opens 9:00 PM","Overnight trading only, when Monday is a trading day"]])}
<h2>Can I place an order on the weekend?</h2><p class="lead">Many brokers let you enter an order on the weekend. It waits until the market opens, and the price may be different by then.</p>`});
  if(f)G.push({slug:"fed-meetings",link:"Fed meeting dates",title:`Next Fed Meeting: ${year(f)} Fed Meeting Dates | TradeYet`,
    desc:`The next Fed rate decision is ${full(f)} at 2:00 PM ET. See all scheduled Fed meeting dates.`,
    h1:"When is the next Fed meeting?",when:"Next rate decision",ans:big(f),cls:"yes",why:`${wd(f)} at 2:00 PM ET`,next:`Meeting dates: ${two(f)}, ${year(f)}`,
    lead:"The Federal Reserve sets its main interest rate at these two-day meetings. The decision comes out at 2:00 PM Eastern Time on the second day. The dates are tentative, so the Fed can change them.",
    more:byYear(fed,"Fed meetings in",d=>`Rate decision<small>Meeting ${two(d)}</small>`,()=>"2:00 PM")+(t.d<="2027-10-27"?`\n<p class="lead">The Fed also meets October 26–27, 2027, but plans to discuss long-term strategy, with no rate decision.</p>`:"")});
  if(j)G.push({slug:"jobs-report",link:"Jobs report dates",title:`Next Jobs Report: ${year(j)} Release Dates | TradeYet`,
    desc:`The next US jobs report is ${full(j)} at 8:30 AM ET, covering ${month(j)}.`,
    h1:"When is the next jobs report?",when:"Next jobs report",ans:big(j),cls:"yes",why:`${wd(j)} at 8:30 AM ET`,next:`Covers ${month(j)}`,
    lead:"The jobs report shows how many jobs the US added or lost and the unemployment rate. The Bureau of Labor Statistics publishes it, usually on a Friday, an hour before the stock market opens.",
    more:byYear(jobs,"Jobs report dates",month,()=>"8:30 AM")});
  if(c)G.push({slug:"cpi-report",link:"Inflation (CPI) dates",title:`Next CPI Report: ${year(c)} Inflation Release Dates | TradeYet`,
    desc:`The next CPI inflation report is ${full(c)} at 8:30 AM ET, covering ${month(c)}.`,
    h1:"When is the next CPI inflation report?",when:"Next CPI report",ans:big(c),cls:"yes",why:`${wd(c)} at 8:30 AM ET`,next:`Covers ${month(c)}`,
    lead:"The Consumer Price Index, or CPI, tracks how much prices are rising. The Bureau of Labor Statistics publishes it once a month, an hour before the stock market opens.",
    more:byYear(cpi,"CPI release dates",month,()=>"8:30 AM")});
  return G;
}
