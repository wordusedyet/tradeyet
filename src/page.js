const $=i=>document.getElementById(i);
let drawn="";
function draw(){
  const real=new Date(),t=eastern(real),a=answer(t),x=extended(t);
  $("when").textContent="Current time - "+fmt(t.d,{weekday:"long",month:"long",day:"numeric"});$("time").textContent=`${clock(t.m)} ET`;
  if($("ans").textContent!==a.ans)$("ans").textContent=a.ans;
  $("ans").className=a.cls;$("why").className=a.whyCls||"";$("next").textContent=a.next;
  $("why").textContent=x&&x.on&&a.ans==="No"&&!trades(t.d)?"Regular trading is closed":a.why;
  $("ext").innerHTML=x?(x.on?"":"<b>Next session:</b> ")+x.text+(resume(t)?`<div>${resume(t)}</div>`:""):"";$("ext").className=x&&x.on?"on":"";
  const here=real.getHours()*60+real.getMinutes(),off=((here-t.m)%1440+2160)%1440-720;
  $("local").textContent=off&&a.at!=null?`${a.verb} at ${clock((a.at+off+1440)%1440)} your time`:"";
  const l=lists(t);if(drawn===l.key)return;drawn=l.key;
  for(const k of["days","hols"])$(k).innerHTML=l[k];
  
}
draw();setInterval(draw,10000);
document.addEventListener("visibilitychange",()=>document.hidden||draw());
