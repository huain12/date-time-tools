"use strict";
/* Date & Time Tools Hub — all calculations local in the browser. */
function parseDate(v){if(!v)return null;var p=v.split("-").map(Number);if(p.length!==3||p.some(isNaN))return null;var d=new Date(p[0],p[1]-1,p[2]);if(d.getFullYear()!==p[0]||d.getMonth()!==p[1]-1||d.getDate()!==p[2])return null;return d;}
function fmtDate(d){return d.toLocaleDateString("en-US",{weekday:"long",year:"numeric",month:"long",day:"numeric"});}
function isoDate(d){var m=String(d.getMonth()+1).padStart(2,"0"),day=String(d.getDate()).padStart(2,"0");return d.getFullYear()+"-"+m+"-"+day;}
function addCalendar(date,amount,unit){
  var d=new Date(date.getFullYear(),date.getMonth(),date.getDate());
  if(unit==="days")d.setDate(d.getDate()+amount);
  else if(unit==="weeks")d.setDate(d.getDate()+amount*7);
  else if(unit==="months"||unit==="years"){
    var months=unit==="years"?amount*12:amount;
    var day=d.getDate();d.setDate(1);d.setMonth(d.getMonth()+months);
    var last=new Date(d.getFullYear(),d.getMonth()+1,0).getDate();
    d.setDate(Math.min(day,last)); /* Jan 31 + 1 month = Feb 28/29, calendar-aware */
  }
  return d;
}
function daysBetween(a,b){var ms=Date.UTC(b.getFullYear(),b.getMonth(),b.getDate())-Date.UTC(a.getFullYear(),a.getMonth(),a.getDate());return Math.round(ms/86400000);}
function dateDiffYMD(a,b){
  if(b<a){var t=a;a=b;b=t;}
  var months=(b.getFullYear()-a.getFullYear())*12+(b.getMonth()-a.getMonth());
  var anchor=addCalendar(a,months,"months");
  if(anchor>b){months--;anchor=addCalendar(a,months,"months");}
  return{years:Math.floor(months/12),months:months%12,days:daysBetween(anchor,b),totalDays:daysBetween(a,b)};
}
function businessDays(start,end,weekend,holidays){
  if(end<start){var t=start;start=end;end=t;}
  var hol={};(holidays||[]).forEach(function(h){hol[h]=1;});
  var count=0,weekendCount=0,holidayCount=0,total=0;
  var d=new Date(start.getFullYear(),start.getMonth(),start.getDate());
  while(d<=end){total++;
    if(weekend.indexOf(d.getDay())>-1)weekendCount++;
    else if(hol[isoDate(d)])holidayCount++;
    else count++;
    d.setDate(d.getDate()+1);
  }
  return{business:count,weekend:weekendCount,holidays:holidayCount,total:total};
}
function isoWeek(date){
  var d=new Date(Date.UTC(date.getFullYear(),date.getMonth(),date.getDate()));
  var day=d.getUTCDay()||7;d.setUTCDate(d.getUTCDate()+4-day); /* Thursday of this week */
  var yearStart=new Date(Date.UTC(d.getUTCFullYear(),0,1));
  var week=Math.ceil(((d-yearStart)/86400000+1)/7);
  var monday=new Date(Date.UTC(date.getFullYear(),date.getMonth(),date.getDate()));monday.setUTCDate(monday.getUTCDate()-(day-1));
  var sunday=new Date(monday);sunday.setUTCDate(sunday.getUTCDate()+6);
  return{week:week,weekYear:d.getUTCFullYear(),monday:monday,sunday:sunday};
}
function unixToDate(value,unit){
  var n=Number(value);if(!isFinite(n))return null;
  if(unit==="auto")unit=Math.abs(n)>=1e12?"ms":"s";
  var d=new Date(unit==="ms"?n:n*1000);
  return isNaN(d.getTime())?null:{date:d,unit:unit};
}
function shiftMinutes(start,end,breakMin){
  function mins(t){var p=t.split(":").map(Number);return p[0]*60+p[1];}
  var s=mins(start),e=mins(end);if(e<=s)e+=1440; /* overnight */
  return Math.max(0,e-s-(breakMin||0));
}
function fmtDuration(totalMin){
  var h=Math.floor(totalMin/60),m=Math.round(totalMin%60);
  return h+" h "+m+" min";
}
function fmtHMS(ms){
  if(ms<0)ms=0;var s=Math.floor(ms/1000);
  var h=Math.floor(s/3600),m=Math.floor(s%3600/60),sec=s%60;
  return String(h).padStart(2,"0")+":"+String(m).padStart(2,"0")+":"+String(sec).padStart(2,"0");
}
if(typeof module!=="undefined"&&module.exports){module.exports={parseDate,addCalendar,daysBetween,dateDiffYMD,businessDays,isoWeek,unixToDate,shiftMinutes,fmtHMS,isoDate};}

/* ---------- browser UI ---------- */
if(typeof document!=="undefined"){
document.addEventListener("DOMContentLoaded",function(){
  /* theme */
  var saved=localStorage.getItem("dtt-theme");
  if(saved)document.documentElement.setAttribute("data-theme",saved);
  var tb=document.getElementById("themeBtn");
  if(tb)tb.addEventListener("click",function(){
    var cur=document.documentElement.getAttribute("data-theme")==="dark"?"light":"dark";
    document.documentElement.setAttribute("data-theme",cur);localStorage.setItem("dtt-theme",cur);
  });
  var mb=document.getElementById("menuBtn");
  if(mb)mb.addEventListener("click",function(){document.getElementById("mainNav").classList.toggle("open");});
  /* homepage clock + search */
  var clock=document.getElementById("liveClock");
  if(clock){var tick=function(){var n=new Date();clock.textContent=n.toLocaleTimeString("en-US");
    document.getElementById("liveDate").textContent=fmtDate(n)+" · "+Intl.DateTimeFormat().resolvedOptions().timeZone;};
    tick();setInterval(tick,1000);}
  var search=document.getElementById("toolSearch");
  if(search)search.addEventListener("input",function(){
    var q=search.value.toLowerCase();
    document.querySelectorAll(".card[data-name]").forEach(function(c){
      c.style.display=c.dataset.name.toLowerCase().indexOf(q)>-1?"":"none";});
  });
  /* copy / reset */
  document.querySelectorAll("[data-copy]").forEach(function(b){b.addEventListener("click",function(){
    var el=document.getElementById(b.dataset.copy);var txt=el.innerText.trim();
    function done(){b.textContent="Copied ✓";setTimeout(function(){b.textContent="Copy Result";},1600);}
    if(navigator.clipboard&&navigator.clipboard.writeText)navigator.clipboard.writeText(txt).then(done,function(){fallback();});
    else fallback();
    function fallback(){var ta=document.createElement("textarea");ta.value=txt;document.body.appendChild(ta);ta.select();
      try{document.execCommand("copy");done();}catch(e){b.textContent="Select & copy manually";}
      ta.remove();}
  });});
  document.querySelectorAll("[data-reset]").forEach(function(b){b.addEventListener("click",function(){
    var f=document.getElementById(b.dataset.reset);if(f)f.reset();
    var r=document.getElementById("result");if(r)r.innerHTML="Your result will appear here.";
    if(window.__dttReset)window.__dttReset();
  });});
  function out(html){document.getElementById("result").innerHTML=html;}
  function err(msg){out('<span class="err">'+msg+"</span>");}
  function val(id){return document.getElementById(id).value;}
  var tool=document.body.dataset.tool;
  var form=document.getElementById("toolForm");
  function onSubmit(fn){if(form)form.addEventListener("submit",function(e){e.preventDefault();fn();});}

  if(tool==="add-subtract-days")onSubmit(function(){
    var d=parseDate(val("startDate"));if(!d)return err("Please choose a valid start date.");
    var amt=parseInt(val("amount"),10);if(isNaN(amt)||amt<0)return err("Enter an amount of 0 or more.");
    if(val("direction")==="subtract")amt=-amt;
    var r=addCalendar(d,amt,val("unit"));
    out('<div class="big">'+fmtDate(r)+'</div><p>'+Math.abs(amt)+" "+val("unit")+" "+(amt<0?"before":"after")+" "+fmtDate(d)+
      " is <strong>"+isoDate(r)+"</strong> ("+Math.abs(daysBetween(d,r))+" days in total).</p>");
  });
  if(tool==="business-days")onSubmit(function(){
    var a=parseDate(val("startDate")),b=parseDate(val("endDate"));
    if(!a||!b)return err("Please choose both dates.");
    var weekend=[];document.querySelectorAll("input[name=weekend]:checked").forEach(function(c){weekend.push(+c.value);});
    var holidays=val("holidays").split(/[\s,]+/).filter(Boolean);
    for(var i=0;i<holidays.length;i++)if(!parseDate(holidays[i]))return err("Holiday “"+holidays[i]+"” is not a valid YYYY-MM-DD date.");
    var r=businessDays(a,b,weekend,holidays);
    out('<div class="big">'+r.business+" business days</div><p>Between "+fmtDate(a)+" and "+fmtDate(b)+" inclusive: "+
      r.total+" calendar days, "+r.weekend+" weekend days and "+r.holidays+" holidays excluded.</p>");
  });
  if(tool==="days-until")onSubmit(function(){
    var t=val("target");if(!t)return err("Please choose a target date and time.");
    var target=new Date(t);if(isNaN(target))return err("That date is not valid.");
    var now=new Date(),ms=target-now;
    if(ms<0)return out('<div class="big">'+fmtDate(target)+'</div><p>That moment has already passed — it was '+
      Math.abs(Math.floor(ms/86400000))+" days ago.</p>");
    var days=Math.floor(ms/86400000),weeks=Math.floor(days/7),rem=days%7;
    var hours=Math.floor(ms%86400000/3600000),mins=Math.floor(ms%3600000/60000);
    out('<div class="big">'+days+" days to go</div><p>Until "+target.toLocaleString("en-US")+" that is "+weeks+" weeks and "+
      rem+" days, plus "+hours+" hours and "+mins+" minutes from now.</p>");
  });
  if(tool==="date-difference")onSubmit(function(){
    var a=parseDate(val("startDate")),b=parseDate(val("endDate"));
    if(!a||!b)return err("Please choose both dates.");
    var r=dateDiffYMD(a,b);
    out('<div class="big">'+r.totalDays.toLocaleString()+" days</div><p>That is "+r.years+" years, "+r.months+" months and "+
      r.days+" days — or "+Math.floor(r.totalDays/7)+" weeks and "+(r.totalDays%7)+" days, about "+
      Math.round(r.totalDays/30.44*10)/10+" months in total.</p>");
  });
  if(tool==="time-zone-converter")onSubmit(function(){
    var v=val("localTime");if(!v)return err("Please choose a date and time.");
    var base=new Date(v);if(isNaN(base))return err("That date/time is not valid.");
    var zones=[];document.querySelectorAll("input[name=zone]:checked").forEach(function(c){zones.push(c.value);});
    if(!zones.length)return err("Select at least one city.");
    var rows=zones.map(function(z){
      try{var s=new Intl.DateTimeFormat("en-US",{timeZone:z,weekday:"short",year:"numeric",month:"short",day:"numeric",hour:"numeric",minute:"2-digit",timeZoneName:"short"}).format(base);
        return "<tr><td>"+z.replace(/_/g," ")+"</td><td>"+s+"</td></tr>";}
      catch(e){return "<tr><td>"+z+"</td><td>Not supported in this browser</td></tr>";}
    }).join("");
    out("<p>Your selected moment ("+base.toLocaleString("en-US")+" local) around the world:</p><table><tr><th>City / zone</th><th>Local time there</th></tr>"+rows+"</table>");
  });
  if(tool==="unix-timestamp")onSubmit(function(){
    var mode=val("mode");
    if(mode==="toDate"){
      var r=unixToDate(val("tsValue").trim(),val("tsUnit"));
      if(!r)return err("Enter a valid Unix timestamp number.");
      out('<div class="big">'+r.date.toLocaleString("en-US")+'</div><p>Interpreted as '+(r.unit==="ms"?"milliseconds":"seconds")+
        ". UTC: "+r.date.toUTCString()+" · ISO: "+r.date.toISOString()+"</p>");
    }else{
      var v=val("dateValue");if(!v)return err("Choose a date and time.");
      var d=new Date(v);if(isNaN(d))return err("That date/time is not valid.");
      out('<div class="big">'+Math.floor(d.getTime()/1000)+'</div><p>Seconds since 1 Jan 1970 UTC. Milliseconds: '+d.getTime()+"</p>");
    }
  });
  if(tool==="countdown-timer"){
    var cdEnd=0,cdLeft=0,cdTimer=null;
    function cdShow(){out('<div class="big">'+fmtHMS(cdLeft)+"</div><p>"+(cdTimer?"Counting down…":"Ready.")+"</p>");}
    cdLeft=5*60000;cdShow();
    document.getElementById("cdStart").addEventListener("click",function(){
      if(cdTimer)return;
      var mins=parseFloat(val("cdMinutes"));if(!isNaN(mins)&&mins>0&&cdLeft===5*60000)cdLeft=mins*60000;
      if(cdLeft<=0){var m2=parseFloat(val("cdMinutes"));cdLeft=(isNaN(m2)||m2<=0?5:m2)*60000;}
      cdEnd=Date.now()+cdLeft;
      cdTimer=setInterval(function(){cdLeft=cdEnd-Date.now();
        if(cdLeft<=0){cdLeft=0;clearInterval(cdTimer);cdTimer=null;out('<div class="big">00:00:00</div><p><strong>Time is up!</strong></p>');return;}
        cdShow();},200);
    });
    document.getElementById("cdPause").addEventListener("click",function(){
      if(cdTimer){clearInterval(cdTimer);cdTimer=null;cdLeft=Math.max(0,cdEnd-Date.now());cdShow();}});
    window.__dttReset=function(){if(cdTimer)clearInterval(cdTimer);cdTimer=null;cdLeft=5*60000;cdShow();};
  }
  if(tool==="stopwatch"){
    var swStart=0,swElapsed=0,swTimer=null,lapN=0,lastLap=0;
    function swShow(){var el=document.getElementById("swDisplay");
      var ms=swElapsed;var cs=Math.floor(ms%1000/10);
      el.textContent=fmtHMS(ms)+"."+String(cs).padStart(2,"0");}
    document.getElementById("swStart").addEventListener("click",function(){
      if(swTimer)return;swStart=Date.now()-swElapsed;
      swTimer=setInterval(function(){swElapsed=Date.now()-swStart;swShow();},31);});
    document.getElementById("swPause").addEventListener("click",function(){
      if(swTimer){clearInterval(swTimer);swTimer=null;swElapsed=Date.now()-swStart;swShow();}});
    document.getElementById("swLap").addEventListener("click",function(){
      if(!swElapsed)return;lapN++;
      var li=document.createElement("li");
      li.textContent="Lap "+lapN+": "+fmtHMS(swElapsed-lastLap)+" (total "+fmtHMS(swElapsed)+")";
      lastLap=swElapsed;document.getElementById("laps").appendChild(li);});
    window.__dttReset=function(){if(swTimer)clearInterval(swTimer);swTimer=null;swElapsed=0;lapN=0;lastLap=0;
      document.getElementById("laps").innerHTML="";swShow();};
    swShow();
  }
  if(tool==="iso-week")onSubmit(function(){
    var d=parseDate(val("date"));if(!d)return err("Please choose a valid date.");
    var r=isoWeek(d);
    out('<div class="big">Week '+r.week+" of "+r.weekYear+'</div><p>'+fmtDate(d)+" falls in ISO week "+r.week+
      " (week-year "+r.weekYear+"), running Monday "+r.monday.toISOString().slice(0,10)+" to Sunday "+
      r.sunday.toISOString().slice(0,10)+".</p>");
  });
  if(tool==="time-duration"){
    var wrap=document.getElementById("shifts");
    function addRow(s,e,b){
      var div=document.createElement("div");div.className="shiftrow";
      div.innerHTML='<div class="field"><label>Start</label><input type="time" class="sh-start" value="'+(s||"09:00")+'"></div>'+
        '<div class="field"><label>End</label><input type="time" class="sh-end" value="'+(e||"17:00")+'"></div>'+
        '<div class="field"><label>Break (minutes)</label><input type="number" class="sh-break" min="0" value="'+(b||0)+'"></div>'+
        '<button type="button" class="ghost sh-remove">Remove</button>';
      div.querySelector(".sh-remove").addEventListener("click",function(){div.remove();});
      wrap.appendChild(div);
    }
    addRow("09:00","17:00",30);
    document.getElementById("addShift").addEventListener("click",function(){addRow();});
    window.__dttReset=function(){wrap.innerHTML="";addRow("09:00","17:00",30);};
    onSubmit(function(){
      var rows=wrap.querySelectorAll(".shiftrow");if(!rows.length)return err("Add at least one shift.");
      var total=0,lines=[];
      for(var i=0;i<rows.length;i++){
        var s=rows[i].querySelector(".sh-start").value,e=rows[i].querySelector(".sh-end").value;
        var b=parseInt(rows[i].querySelector(".sh-break").value,10)||0;
        if(!s||!e)return err("Every shift needs a start and end time.");
        if(b<0)return err("Break minutes cannot be negative.");
        var m=shiftMinutes(s,e,b);total+=m;
        lines.push("Shift "+(i+1)+": "+s+" → "+e+(e<=s?" (overnight)":"")+" minus "+b+" min break = "+fmtDuration(m));
      }
      out('<div class="big">'+fmtDuration(total)+" total</div><p>"+lines.join("<br>")+"<br><strong>Decimal hours: "+
        (Math.round(total/60*100)/100)+"</strong></p>");
    });
  }
});
}
