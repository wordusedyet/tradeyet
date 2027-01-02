// Pages for the other questions people search. Uses the helpers in build.mjs.
const about=(what,whatText,why,qa)=>`<h2>${what}</h2><p class="lead">${whatText}</p>
<h2>Why it matters</h2><p class="lead">${why}</p>
<h2>Questions and answers</h2>
<div class="qa">${qa.map(([q,a])=>`<details><summary><u>${q}</u></summary><p>${a}</p></details>`).join("\n")}</div>
`;
const INFO={
jobs:about("What is the jobs report?","The jobs report is a monthly update on hiring in the US. It shows how many jobs were added or lost, the unemployment rate and how fast pay is rising. The Bureau of Labor Statistics publishes it, and its official name is the Employment Situation.",
"Jobs mean paychecks, and paychecks drive spending, so this is one of the quickest ways to see how the economy is doing. It also shapes what investors expect the Federal Reserve to do with interest rates. Stocks can move quickly when the numbers are a surprise.",[
["What time does the jobs report come out?","8:30 AM Eastern Time, an hour before the stock market opens."],
["Is the jobs report always on the first Friday?","Often, but not always. Some months it comes out on the second Friday. The dates below are the official ones."],
["What are nonfarm payrolls?","It is the main number in the report: how many jobs US employers added or lost that month. It leaves out farm workers, the self-employed and a few smaller groups."],
["Is a strong jobs report good for stocks?","Not always. More hiring is a good sign for the economy, but it can also make investors expect higher interest rates, and that can push stocks down."],
["Why do the numbers change later?","The first count comes out before every employer has answered the survey. It is updated over the next two months, and again once a year."]]),
cpi:about("What is CPI?","CPI stands for Consumer Price Index. It tracks how prices change for everyday things like groceries, rent, gas and medical care, and it is the best-known measure of US inflation. The Bureau of Labor Statistics publishes it once a month.",
"Inflation decides how far your paycheck goes. The Federal Reserve aims for 2% inflation, so a high number can lead to higher interest rates, and a low one can make cuts more likely. That is why stocks often move right after the report.",[
["What time does the CPI report come out?","8:30 AM Eastern Time, an hour before the stock market opens."],
["What is core CPI?","CPI without food and energy. Those prices jump around a lot, so core CPI can give a steadier view of inflation."],
["If CPI goes down, are prices falling?","Usually not. A lower inflation rate means prices are still rising, just more slowly. Prices are falling only when the rate is below zero."],
["Is CPI the number the Fed uses?","The Fed’s 2% goal is based on a different measure, called the PCE price index. CPI usually comes out first each month, so investors watch it closely."],
["Does CPI affect Social Security?","Yes. The yearly Social Security increase is based on a version of CPI called CPI-W."]]),
fed:about("What is a Fed meeting?","The Federal Reserve is the central bank of the US. A group of its leaders, called the FOMC, meets for two days at a time through the year. At most meetings, they vote on whether to raise, lower or hold the Fed’s main interest rate.",
"The Fed’s rate affects what people pay on credit cards, car loans and business loans, and what they earn on savings. Higher rates tend to slow spending and inflation. Lower rates do the opposite. Stocks often swing in the minutes after a decision.",[
["What time is the Fed decision?","2:00 PM Eastern Time on the second day of the meeting, while the stock market is open. The Fed Chair usually takes questions from reporters soon after."],
["What does it mean when the Fed holds rates?","It means the rate stays where it is."],
["Is a rate cut good for stocks?","Often, because borrowing gets cheaper. But if the Fed is cutting because the economy is weak, stocks can still fall."],
["Does the Fed set mortgage rates?","Not directly. Mortgage rates are set by lenders and tend to follow long-term bond rates, which move with what investors expect from the Fed."],
["What are Fed minutes?","Detailed notes from a meeting. They usually come out three weeks after the decision, at 2:00 PM Eastern Time."],
["Can the Fed change these dates?","Yes. The Fed calls its schedule tentative, and it can also meet at other times if it needs to."]]),
earnings:about("What are earnings?","Earnings reports are how public companies show investors how business is going: how much they sold, how much they made and what they expect next. Most big US companies report four times a year.",
"A company’s stock can jump or drop right after it reports. When very large companies report, they can move the whole market, and the big banks give an early look at how people and businesses are spending and borrowing.",[
["What do “before open” and “after close” mean?","Before open means the report comes out before regular trading starts at 9:30 AM Eastern Time. After close means it comes out after trading ends at 4:00 PM."],
["What is earnings season?","The few weeks when most big companies report. It starts about two weeks after each quarter ends, so around the middle of January, April, July and October. Big banks usually go first."],
["Why do stocks fall after good earnings?","Investors often expect good news ahead of time. If the results or the outlook are not as good as they hoped, the stock can fall anyway."],
["Is this every company?","No. It is a short list of big names that many people follow."],
["Why is a company missing?","We add a company once it confirms its date. Dates can change, so check the company’s investor page before you count on one."]])};
export default function guides({t,M,state,full}){
  const {fmt,row,linked,HOLIDAYS,EARLY,EVENTS,EARNINGS}=M;
  const big=d=>fmt(d,{month:"short",day:"numeric"}),nth=n=>n+(n%100>10&&n%100<14?"th":["th","st","nd","rd"][n%10]||"th"),say=d=>`${fmt(d,{weekday:"long"})}<br>${fmt(d,{month:"long"})} ${nth(+d.slice(8))}`,year=d=>d.slice(0,4),wd=d=>fmt(d,{weekday:"long"});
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
    h1:"When is the next stock market holiday?",when:"Next market holiday",ans:say(h),cls:"no",why:HOLIDAYS[h],next:"Closed all day",
    lead:"The NYSE and Nasdaq close for 10 holidays in a normal year. Columbus Day and Veterans Day are not on the list, even though they are federal holidays. Good Friday is on it, even though it is not a federal holiday.",
    more:byYear(hol,"Stock market holidays",d=>linked(HOLIDAYS[d]),d=>`<i>${wd(d)}</i>`,"no")+`\n<p class="lead">When a holiday lands on a Saturday, the market usually closes on Friday. When it lands on a Sunday, it closes on Monday. New Year’s Day on a Saturday gets no weekday off, which is why 2028 has only nine.</p>`});
  if(e)G.push({slug:"early-close",link:"Early close days",title:`Stock Market Early Close Days ${year(e)} | TradeYet`,
    desc:`The next early close for the US stock market is ${full(e)}. The NYSE and Nasdaq close at 1:00 PM ET.`,
    h1:"When does the stock market close early?",when:"Next early close",ans:say(e),cls:"early",why:EARLY[e],next:"Closes at 1:00 PM ET",
    lead:"On a few days a year, the NYSE and Nasdaq open at 9:30 AM as usual but close at 1:00 PM Eastern Time. After-hours trading then ends at 5:00 PM instead of 8:00 PM.",
    more:byYear(early,"Early closes in",d=>EARLY[d]==="Day before July 4"?EARLY[d]:linked(EARLY[d]),()=>"1:00 PM","early")+`\n<p class="lead">The day after Thanksgiving is always an early close. The days before July 4 and Christmas are early closes only in some years, depending on where the holiday lands.</p>`});
  const Z=[["Eastern","America/New_York"],["Central","America/Chicago"],["Mountain","America/Denver"],["Pacific","America/Los_Angeles"],["Alaska","America/Anchorage"]],V=[["Arizona","America/Phoenix"],["Hawaii","Pacific/Honolulu"]];
  G.push({slug:"market-hours",link:"Market hours by time zone",title:"What Time Does the Stock Market Open and Close? | TradeYet",
    desc:"The US stock market opens at 9:30 AM and closes at 4:00 PM Eastern Time, Monday to Friday. See the hours in your time zone.",
    h1:"What time does the stock market open and close?",when:"Open Monday to Friday",ans:"Opens 9:30 AM ET<br>Closes 4:00 PM ET",cls:"open times",why:"",next:"Except market holidays and early closes",
    lead:"Regular hours for the NYSE and Nasdaq are 9:30 AM to 4:00 PM Eastern Time. The market does not close for lunch.",
    more:`<h2>Market hours by time zone</h2>${plain(Z.map(([n,z])=>[n,zone(z,"w")]))}
<h2>Places that don’t change clocks</h2>${plain(V.flatMap(([n,z])=>[[n,zone(z,"w"),"November to March"],[n,zone(z,"s"),"March to November"]]))}
<h2>All sessions, Eastern Time</h2>${plain([["Overnight","9:00 PM – 4:00 AM","Sunday to Thursday nights"],["Pre-market","4:00 AM – 9:30 AM"],["Regular hours","9:30 AM – 4:00 PM"],["After-hours","4:00 PM – 8:00 PM"]])}`});
  G.push({slug:"after-hours",link:"Pre-market and after-hours",title:"After-Hours and Pre-Market Trading Hours | TradeYet",
    desc:"After-hours trading runs 4:00 PM to 8:00 PM ET. Pre-market runs 4:00 AM to 9:30 AM ET, Monday to Friday.",
    h1:"What are after-hours trading hours?",when:"After-hours trading",ans:"Starts 4:00 PM ET<br>Ends 8:00 PM ET",cls:"open times",why:"Pre-market: 4:00 to 9:30 AM ET",next:"On days the market is open",
    lead:"You can trade many US stocks before and after regular hours if your broker allows it. Many brokers offer a shorter window than the full one, so check yours.",
    more:`<h2>Extended trading, Eastern Time</h2>${plain([["Pre-market","4:00 AM – 9:30 AM"],["After-hours","4:00 PM – 8:00 PM"],["After-hours on early-close days","1:00 PM – 5:00 PM"],["Overnight","9:00 PM – 4:00 AM","Sunday to Thursday nights"]])}
<h2>What is different after hours?</h2><p class="lead">Fewer people are trading, so prices can jump around more and the gap between the buying and selling price is often wider. Many companies report earnings after the close, which is why prices often move then.</p>`});
  G.push({slug:"overnight-trading",link:"Overnight trading",title:"Is the Stock Market Open 24 Hours? Overnight Trading Hours | TradeYet",
    desc:"Not quite. US stocks can trade about 23 hours a day, five days a week. Overnight trading runs 9:00 PM to 4:00 AM ET, Sunday to Thursday nights.",
    h1:"Is the stock market open 24 hours?",when:"",ans:"No",cls:"no",why:"Up to 23 hours a day on weekdays",next:"Pre-market 4:00 AM – 9:30 AM ET<br>Regular hours 9:30 AM – 4:00 PM ET<br>After-hours 4:00 PM – 8:00 PM ET",
    lead:"Since December 6, 2026, Nasdaq and NYSE Arca have run an overnight session. Including pre-market, regular and after-hours trading, that makes 23 hours a day, five days a week.",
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
    h1:"When is the next Fed meeting?",when:"Next rate decision",ans:say(f),cls:"yes",why:"at 2:00 PM ET",next:`Meeting dates: ${two(f)}, ${year(f)}`,
    lead:"",
    more:INFO.fed+byYear(fed,"Fed meetings in",d=>`Rate decision<small>Meeting ${two(d)}</small>`,()=>"2:00 PM")+(t.d<="2027-10-27"?`\n<p class="lead">The Fed also meets October 26–27, 2027, but plans to discuss long-term strategy, with no rate decision.</p>`:"")});
  if(j)G.push({slug:"jobs-report",link:"Jobs report dates",title:`Next Jobs Report: ${year(j)} Release Dates | TradeYet`,
    desc:`The next US jobs report is ${full(j)} at 8:30 AM ET, covering ${month(j)}.`,
    h1:"When is the next jobs report?",when:"Next jobs report",ans:say(j),cls:"yes",why:"at 8:30 AM ET",next:`Covers ${month(j)}`,
    lead:"",
    more:INFO.jobs+byYear(jobs,"Jobs report dates",month,()=>"8:30 AM")});
  if(c)G.push({slug:"cpi-report",link:"Inflation (CPI) dates",title:`Next CPI Report: ${year(c)} Inflation Release Dates | TradeYet`,
    desc:`The next CPI inflation report is ${full(c)} at 8:30 AM ET, covering ${month(c)}.`,
    h1:"When is the next CPI inflation report?",when:"Next CPI report",ans:say(c),cls:"yes",why:"at 8:30 AM ET",next:`Covers ${month(c)}`,
    lead:"",
    more:INFO.cpi+byYear(cpi,"CPI release dates",month,()=>"8:30 AM")});
  const due=EARNINGS.filter(x=>x.d>=t.d),er=due[0];
  G.push({slug:"earnings",link:"Earnings dates",title:er?`Upcoming Earnings Dates ${year(er.d)}: Big Companies | TradeYet`:"Upcoming Earnings Dates: Big Companies | TradeYet",
    desc:er?`Next up: ${er.name} on ${full(er.d)}, ${er.time.toLowerCase()}. See confirmed earnings dates for big US companies.`:"Confirmed earnings dates for big US companies, and what earnings reports mean.",
    h1:"Which big companies report earnings next?",when:"Next big earnings",ans:er?say(er.d):"Soon",cls:"yes",why:er?er.name:"No dates confirmed yet",next:er?er.time:"We add companies once they confirm",
    lead:"",more:INFO.earnings+(er?`<h2>Confirmed earnings dates</h2><ul class="rows">${due.map(x=>row({...x,long:1},t.d)).join("")}</ul>`:"")});
  return G;
}
