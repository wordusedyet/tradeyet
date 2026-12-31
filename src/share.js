  document.getElementById("share").addEventListener("click",async()=>{
    const url="https://tradeyet.com",say=s=>{document.getElementById("shareText").textContent=s;setTimeout(()=>document.getElementById("shareText").textContent="Share TradeYet",2500)};
    if(navigator.share)try{await navigator.share({title:"TradeYet: is the US stock market open?",url});return}catch(e){if(e.name==="AbortError")return}
    try{await navigator.clipboard.writeText(url);say("Link copied")}catch{say("tradeyet.com")}
  });
