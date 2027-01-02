// Tests the answers and warns before the dates run out. A failed run shows red on GitHub.
import fs from "fs";
const f=new Function(fs.readFileSync("src/dates.js","utf8")+fs.readFileSync("src/logic.js","utf8")+";return{resume,answer,extended,trades,dow,add,eastern,HOLIDAYS,EARLY,EVENTS,EARNINGS}")();
const bad=[],is=(d,m,ans,ext)=>{const a=f.answer({d,m}).ans,x=!!f.extended({d,m})?.on;if(a!==ans||x!==ext)bad.push(`${d} ${m}: got ${a}/${x}`)};
is("2027-01-01",600,"No",false);is("2027-01-03",1260,"No",true);is("2027-01-04",569,"No",true);is("2027-01-04",570,"Yes",false);
is("2027-01-04",959,"Yes",false);is("2027-01-04",960,"No",true);is("2027-01-04",1230,"No",false);is("2027-01-17",1300,"No",false);
is("2027-01-18",1270,"No",true);is("2027-11-26",779,"Yes",false);is("2027-11-26",780,"No",true);is("2027-11-26",1030,"No",false);is("2028-07-03",800,"No",true);
for(const [d,m,want] of[["2027-01-01",1200,"Monday, Jan 4"],["2027-01-03",1270,"tomorrow"],["2027-01-17",700,"Tuesday, Jan 19"],["2027-01-04",600,""],["2027-01-04",500,""],["2027-01-04",1000,"tomorrow"],["2027-11-26",800,"Monday, Nov 29"]])if(f.resume({d,m})!==(want&&"Regular hours resume "+want))bad.push(`resume ${d}: ${f.resume({d,m})}`);
for(const e of[...f.EVENTS,...f.EARNINGS])if(!f.trades(e.d))bad.push(`${e.name} is on a closed day: ${e.d}`);
for(const d of[...Object.keys(f.HOLIDAYS),...Object.keys(f.EARLY)])if(f.dow(d)%6===0)bad.push(`holiday on a weekend: ${d}`);
if(process.argv[2]==="dates"){
  const {d}=f.eastern(new Date()),last=n=>f.EVENTS.filter(e=>e.name===n).map(e=>e.d).sort().pop();
  for(const n of["Jobs report","Inflation (CPI)","Fed rate decision"])if(last(n)<f.add(d,45))bad.push(`Add new dates for: ${n} (last is ${last(n)})`);
  if(Object.keys(f.HOLIDAYS).sort().pop()<f.add(d,180))bad.push("Add new market holidays");
}
if(bad.length){console.error(bad.join("\n"));process.exit(1)}console.log("All good");
