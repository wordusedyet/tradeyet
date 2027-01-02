// Builds the whole site from src/. Runs every morning on GitHub, or by hand: node build.mjs
import fs from "fs";
import guides from "./src/guides.js";
const src=f=>fs.readFileSync("src/"+f,"utf8"),SITE="https://tradeyet.com";
const dates=src("dates.js"),logic=src("logic.js");
const M=new Function(dates+logic+";return{HOLIDAYS,EARLY,EVENTS,EARNINGS,LAST,eastern,lists,fmt,add,dow,trades,utc,row,linked}")();
const now=process.env.NOW?new Date(process.env.NOW):new Date(),t=M.eastern(now),{fmt,add,dow,trades,HOLIDAYS,EARLY}=M;
const LOGO='<div class="logo"><a href="/">Trade<span class="yes">Yet</span>?</a></div>';
const analytics=fs.existsSync("src/analytics.html")?src("analytics.html"):"";
const full=d=>fmt(d,{weekday:"long",month:"long",day:"numeric",year:"numeric"});
const page=({path,title,desc,body,js})=>`<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>${title}</title>
<meta name="description" content="${desc}">
<meta name="theme-color" content="#14132a">
<link rel="canonical" href="${SITE}${path}">
<meta property="og:title" content="${title}">
<meta property="og:description" content="${desc}">
<meta property="og:url" content="${SITE}${path}">
<meta property="og:type" content="website">
<meta property="og:image" content="${SITE}/og-image.png">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta name="twitter:card" content="summary_large_image">
<link rel="icon" type="image/png" sizes="192x192" href="/icon-192.png">
<link rel="apple-touch-icon" href="/apple-touch-icon.png">
<link rel="manifest" href="/manifest.webmanifest">
<meta name="apple-mobile-web-app-capable" content="yes">
<meta name="apple-mobile-web-app-title" content="TradeYet">
<meta name="apple-mobile-web-app-status-bar-style" content="black">
<link rel="preload" href="/fonts/inter.woff2" as="font" type="font/woff2" crossorigin>
<style>
${src("style.css")}</style>
</head>
<body>
${body}
${src("footer.html")}
<script>
{
${js||""}${src("share.js")}}
</script>
${analytics}</body>
</html>
`;
const write=(f,s)=>{const d=f.split("/").slice(0,-1).join("/");if(d)fs.mkdirSync(d,{recursive:true});fs.writeFileSync(f,s)};

// Pages for "is the market open on ...?"
const years=[...new Set(Object.keys(HOLIDAYS).map(d=>d.slice(0,4)))];
const named=n=>Object.keys(HOLIDAYS).filter(d=>HOLIDAYS[d].replace(" (observed)","")===n);
const fixed=md=>years.map(y=>`${y}-${md}`);
const PAGES=[
["new-years-day","New Year’s Day",named("New Year’s Day"),"When January 1 falls on a Saturday, as in 2028, the market does not take a weekday off for it."],
["mlk-day","Martin Luther King Jr. Day",named("MLK Day")],
["presidents-day","Presidents’ Day",named("Presidents’ Day"),"The NYSE lists this holiday as Washington’s Birthday."],
["good-friday","Good Friday",named("Good Friday"),"Good Friday is a stock market holiday even though it is not a federal holiday."],
["easter-monday","Easter Monday",named("Good Friday").map(d=>add(d,3)),"The US market closes for Good Friday, not Easter Monday."],
["memorial-day","Memorial Day",named("Memorial Day")],
["juneteenth","Juneteenth",named("Juneteenth")],
["july-4th","the Fourth of July",named("Independence Day"),"When July 4 falls on a weekend, the market closes on the nearest weekday."],
["labor-day","Labor Day",named("Labor Day")],
["columbus-day","Columbus Day",years.map(y=>{let d=y+"-10-08";while(dow(d)!==1)d=add(d,1);return d}),"Columbus Day, also called Indigenous Peoples’ Day, is a federal holiday, but not a stock market holiday."],
["veterans-day","Veterans Day",fixed("11-11"),"Veterans Day is a federal holiday, but not a stock market holiday."],
["thanksgiving","Thanksgiving",named("Thanksgiving"),"The market reopens the next day, but closes early at 1:00 PM ET."],
["black-friday","Black Friday",named("Thanksgiving").map(d=>add(d,1))],
["christmas-eve","Christmas Eve",fixed("12-24")],
["christmas","Christmas",named("Christmas"),"When December 25 falls on a weekend, the market closes on the nearest weekday."],
["new-years-eve","New Year’s Eve",fixed("12-31"),"New Year’s Eve is not a stock market holiday."]];
const state=d=>HOLIDAYS[d]?["No","no","Closed"]:dow(d)%6===0?["No","no","Weekend"]:EARLY[d]?["Yes","early","Closes 1 PM"]:["Yes","open","Open"];
const plain=(list,here)=>'<ul class="plain">'+list.filter(([slug])=>slug!==here).map(([slug,name])=>`<li><a href="/${slug}/">${name.replace(/^the /,"")}</a></li>`).join("")+"</ul>";
const MORE=here=>`<div id="more">
<details><summary><u>${PAGES.some(p=>p[0]===here)?"Other holidays":"Holidays"}</u></summary>${plain(PAGES,here)}</details>
<details><summary><u>Hours and key dates</u></summary>${plain(G.map(g=>[g.slug,g.link]),here)}</details>
</div>`;
const G=guides({t,M,state,full});
const paths=["/"];
for(const [slug,name,ds,note] of PAGES){
  const up=ds.filter(d=>d>=t.d),d=up[0];if(!d)continue;
  const [ans,cls,tag]=state(d);let n=add(d,1);while(!trades(n))n=add(n,1);
  const holiday=HOLIDAYS[d],obs=holiday&&holiday.replace(" (observed)","")!==name.replace("Martin Luther King Jr. Day","MLK Day").replace("the Fourth of July","Independence Day")?` for ${holiday}`:"";
  const why=tag==="Closed"?`Closed all day${obs}`:tag==="Weekend"?"It falls on a weekend":tag==="Open"?"Open regular hours":"Closes early at 1:00 PM ET";
  const next=ans==="Yes"?(tag==="Open"?"9:30 AM to 4:00 PM ET":"Opens at 9:30 AM ET"):`Reopens ${fmt(n,{weekday:"long",month:"long",day:"numeric"})} at 9:30 AM ET`;
  const y=d.slice(0,4),q=`Is the US stock market open on ${name}?`;
  const say=tag==="Open"?`Yes. The NYSE and Nasdaq are open regular hours on ${full(d)}.`:tag==="Weekend"?`No. ${full(d)} is a weekend, so the NYSE and Nasdaq are closed.`:tag==="Closed"?`No. The NYSE and Nasdaq are closed on ${full(d)}${obs}.`:`Yes, but the NYSE and Nasdaq close early, at 1:00 PM ET, on ${full(d)}.`;
  const rows=ds.map(x=>{const s=state(x);return M.row({d:x,long:1,name:`<i>${fmt(x,{weekday:"long"})}</i>`,time:s[2],cls:s[1]},t.d)}).join("");
  const night=tag==="Closed"?" There is no overnight session the evening before.":"";
  write(`${slug}/index.html`,page({path:`/${slug}/`,title:`Is the Stock Market Open on ${name.replace(/^the /,"")}? (${y}) | TradeYet`,desc:say,body:`<main>
${LOGO}
<h1>${q}</h1>
<section id="box" aria-label="Answer">
<div id="when">${fmt(d,{weekday:"short",month:"short",day:"numeric",year:"numeric"})}</div>
<div id="ans" class="${ans==="Yes"?"open":"no"}">${ans}</div>
<div id="why" class="${cls==="early"?"early":""}">${why}</div>
<div id="next">${next}</div>
</section>
<p class="lead">${say}${night}${note?" "+note:""}</p>
<a class="btn" href="/">Is the market open right now?</a>
<h2>${name.replace(/^the /,"")} by year</h2>
<ul class="rows">${rows}</ul>
${MORE(slug)}
</main>`}));
  paths.push(`/${slug}/`);
}
for(const g of G){
  write(`${g.slug}/index.html`,page({path:`/${g.slug}/`,title:g.title,desc:g.desc,body:`<main>
${LOGO}
<h1>${g.h1}</h1>
<section id="box" aria-label="Answer">
<div id="when">${g.when}</div>
<div id="ans" class="${g.cls}${g.ans.includes("<br>")?" date":g.ans.length>7?" long xl":g.ans.length>3?" long":""}">${g.ans}</div>
<div id="why"${g.gray?' class="mute"':""}>${g.why}</div>
<div id="next">${g.next}</div>
</section>
${g.lead?`<p class="lead">${g.lead}</p>
`:""}<a class="btn" href="/">Is the market open right now?</a>
${g.more}
${MORE(g.slug)}
</main>`}));
  paths.push(`/${g.slug}/`);
}
const l=M.lists({d:t.d,m:0});
const KEYLINKS=plain(G.filter(g=>!["market-holidays","early-close"].includes(g.slug)).map(g=>[g.slug,g.link]));
const fill={...l,LOGO,KEYLINKS};
write("index.html",page({path:"/",title:"Is the Stock Market Open? Live Yes or No | TradeYet",desc:"Is the US stock market open right now? Yes or no, plus overnight and after-hours status, market holidays, early closes and this week’s key dates.",body:src("home.html").replace(/\{\{(\w+)\}\}/g,(_,k)=>{if(!(k in fill))throw Error(k);return fill[k]}),js:dates+logic+src("page.js")}));
write("privacy/index.html",page({path:"/privacy/",title:"Privacy and Disclaimer | TradeYet",desc:"TradeYet has no accounts, ads or cookies. This site is for general information only and is not financial advice.",body:`<main>
${LOGO}
<h1 class="gap">Privacy</h1>
<p class="lead">TradeYet has no accounts, ads or cookies, and we don’t sell or collect your personal information. The company that hosts this site may log basic details such as your internet address to keep the site running.</p>
<p class="lead">We count visits with a privacy-friendly tool that does not use cookies. It shows us totals, such as how many people visit and which pages they read, not who you are.</p>
<p class="lead">Links to other sites, such as UsedYet, follow those sites’ own privacy policies.</p>
<h2>Disclaimer</h2>
<p class="lead">This site is for general information only and is not financial advice. We work to keep it accurate, but dates and hours can change and mistakes can happen. Check with your broker or the exchange before you trade. You use this site at your own risk.</p>
<p class="lead">TradeYet is not affiliated with the NYSE, Nasdaq or any company or agency named here.</p>
<p class="lead mute">Last updated January 2, 2027</p>
<a class="btn" href="/">Is the market open right now?</a>
</main>`}));
paths.push("/privacy/");
write("404.html",page({path:"/404.html",title:"Page not found | TradeYet",desc:"Page not found.",body:`<main>${LOGO}<h1>That page doesn’t exist.</h1><a class="btn" href="/">Is the market open right now?</a></main>`}).replace("<title>",'<meta name="robots" content="noindex">\n<title>'));
write("sitemap.xml",`<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${paths.map(p=>`<url><loc>${SITE}${p}</loc><lastmod>${t.d}</lastmod></url>`).join("\n")}\n</urlset>\n`);
write("robots.txt",`User-agent: *\nAllow: /\n\nSitemap: ${SITE}/sitemap.xml\n`);
write("manifest.webmanifest",JSON.stringify({name:"TradeYet",short_name:"TradeYet",start_url:"/",scope:"/",display:"standalone",background_color:"#14132a",theme_color:"#14132a",icons:[{src:"/icon-192.png",sizes:"192x192",type:"image/png"},{src:"/icon-512.png",sizes:"512x512",type:"image/png"},{src:"/icon-maskable-512.png",sizes:"512x512",type:"image/png",purpose:"maskable"}]},null,1)+"\n");
write(".nojekyll","");write("CNAME","tradeyet.com\n");
console.log(paths.length,"pages for",t.d);
