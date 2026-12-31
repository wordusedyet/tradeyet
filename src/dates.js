// All dates live here. Sources: nyse.com/trade/hours-calendars, federalreserve.gov (FOMC calendar),
// bls.gov/schedule, and each company's own announcement for earnings.
const HOLIDAYS={
"2027-01-01":"New Year’s Day","2027-01-18":"MLK Day","2027-02-15":"Presidents’ Day","2027-03-26":"Good Friday","2027-05-31":"Memorial Day","2027-06-18":"Juneteenth (observed)","2027-07-05":"Independence Day (observed)","2027-09-06":"Labor Day","2027-11-25":"Thanksgiving","2027-12-24":"Christmas (observed)",
"2028-01-17":"MLK Day","2028-02-21":"Presidents’ Day","2028-04-14":"Good Friday","2028-05-29":"Memorial Day","2028-06-19":"Juneteenth","2028-07-04":"Independence Day","2028-09-04":"Labor Day","2028-11-23":"Thanksgiving","2028-12-25":"Christmas",
"2029-01-01":"New Year’s Day","2029-01-15":"MLK Day","2029-02-19":"Presidents’ Day","2029-03-30":"Good Friday","2029-05-28":"Memorial Day","2029-06-19":"Juneteenth","2029-07-04":"Independence Day","2029-09-03":"Labor Day","2029-11-22":"Thanksgiving","2029-12-25":"Christmas"};
const EARLY={"2027-11-26":"Day after Thanksgiving","2028-07-03":"Day before July 4","2028-11-24":"Day after Thanksgiving","2029-07-03":"Day before July 4","2029-11-23":"Day after Thanksgiving","2029-12-24":"Christmas Eve"};
const list=(name,time,days)=>days.map(d=>({d,name,time}));
const EVENTS=[
{d:"2026-12-30",name:"Fed meeting minutes",note:"From the Dec 8–9 meeting",time:"2:00 PM"},
...list("Jobs report","8:30 AM",["2027-01-08","2027-02-05","2027-03-05","2027-04-02","2027-05-07","2027-06-04","2027-07-02","2027-08-06","2027-09-03","2027-10-08","2027-11-05","2027-12-03"]),
...list("Inflation (CPI)","8:30 AM",["2027-01-13","2027-02-11","2027-03-10","2027-04-13","2027-05-12","2027-06-10","2027-07-14","2027-08-11","2027-09-14","2027-10-14","2027-11-10","2027-12-10"]),
...list("Fed rate decision","2:00 PM",["2027-01-27","2027-03-17","2027-04-28","2027-06-09","2027-07-28","2027-09-15","2027-11-17","2028-01-26"]),
{d:"2027-10-27",name:"Fed strategy meeting ends",time:""}];
const EARNINGS=[
{d:"2027-01-14",name:"JPMorgan, Citi, Wells Fargo",time:"Before open"},
{d:"2027-01-15",name:"Bank of America",time:"Before open"},
{d:"2027-01-19",name:"Goldman Sachs",time:"Before open"},
{d:"2027-01-21",name:"Netflix",time:"After close"}];
const TBA="Not announced yet: Apple, Microsoft, Meta, Tesla";
const LAST="2029-12-31";
