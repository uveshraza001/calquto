/* Calquto calculator engine v2. A page defines window.CALC = {inputs, compute}. */
(function(){
var U=window.CQU={
 pmt:function(P,r,n){return r?P*r/(1-Math.pow(1+r,-n)):P/n},
 usd:function(n){return (n<0?'-':'')+Math.abs(n).toLocaleString('en-US',{style:'currency',currency:'USD',maximumFractionDigits:0})},
 usd2:function(n){return n.toLocaleString('en-US',{style:'currency',currency:'USD'})},
 pct:function(n){return (Math.round(n*10)/10)+'%'},
 num:function(n){return Math.round(n).toLocaleString('en-US')},
 dur:function(m){if(!isFinite(m)||m>=1200)return 'Never at this payment';var y=Math.floor(m/12),r=Math.round(m%12);if(r===12){y++;r=0}return (y?y+' yr':'')+((r||!y)?(y?' ':'')+r+' mo':'')},
 str:function(s){return s},pct2:function(n){return n.toFixed(2)+'%'},yrs:function(n){return isFinite(n)?(Math.round(n*10)/10)+' years':'Never'},mult:function(n){return n.toFixed(2)+'x'},
 k:function(n){var a=Math.abs(n),s=n<0?'-':'';return a>=1e6?s+'$'+(a/1e6).toFixed(1)+'M':a>=1e3?s+'$'+Math.round(a/1e3)+'k':s+'$'+Math.round(a)}
};
var C=window.CALC,app=document.getElementById('app');if(!C||!app)return;
var snap=null,last=null;
var f='';C.inputs.forEach(function(i){
 var w;
 if(i.options){w='<div class="nc-w"><select id="'+i.id+'">'+i.options.map(function(o){return '<option value="'+o[0]+'"'+(o[0]==i.value?' selected':'')+'>'+o[1]+'</option>'}).join('')+'</select></div>'}
 else w='<div class="nc-w'+(i.prefix?' hp':'')+(i.suffix?' hs':'')+'">'+(i.prefix?'<i class="p">'+i.prefix+'</i>':'')+'<input type="number" inputmode="decimal" id="'+i.id+'" value="'+i.value+'"'+(i.step?' step="'+i.step+'"':'')+(i.min!=null?' min="'+i.min+'"':'')+'>'+(i.suffix?'<i class="s">'+i.suffix+'</i>':'')+'</div>';
 f+='<div class="nc-f"><label for="'+i.id+'">'+i.label+'</label>'+w+'</div>'});
app.innerHTML='<div class="nc-grid"><div class="nc-card"><h2>'+(C.inTitle||'Your numbers')+'</h2>'+f+'</div><div class="nc-card nc-res" aria-live="polite"><h2>Results</h2><div id="res"></div><div class="nc-tools"><button type="button" class="nc-btn" id="b-copy">Copy link</button><button type="button" class="nc-btn" id="b-print">Print or save PDF</button><button type="button" class="nc-btn" id="b-snap">Save as scenario A</button><button type="button" class="nc-btn" id="b-reset">Reset</button></div></div></div><div id="chart"></div><div id="tbl"></div>';
var $=function(i){return document.getElementById(i)};
try{if(window.CQTax&&CQTax.isStale()){var sm=document.createElement('p');sm.className='nc-msg';sm.style.margin='0 0 16px';sm.textContent='Tax figures on this page are for '+CQTax.year()+', the latest in our data. Figures for '+new Date().getFullYear()+' have not been added yet, so results may differ.';app.insertBefore(sm,app.firstChild)}}catch(e){}
function val(i){var e=$(i.id);return i.options?e.value:(parseFloat(e.value)||0)}
function item(x){return{label:x[0],raw:x[1],fmt:x[2]||'usd'}}
function fm(x,v){return U[x.fmt](v===undefined?x.raw:v)}
function delta(x,s){if(!s)return '';if(typeof x.raw==='number'&&typeof s.raw==='number'&&isFinite(x.raw)&&isFinite(s.raw)&&x.fmt!=='str'){var d=x.raw-s.raw;if(Math.abs(d)<1e-9)return '<small class="nc-d">Same as scenario A</small>';return '<small class="nc-d">Scenario A: '+fm(s)+' ('+(d>0?'+':'\u2212')+fm(x,Math.abs(d))+')</small>'}
 if(x.fmt==='str'&&s.raw!==x.raw)return '<small class="nc-d">Scenario A: '+s.raw+'</small>';return ''}
function chart(c){if(!c||!c.series||!c.series.length||c.x.length<2)return '';
 var W=720,H=300,L=64,R=16,T=18,B=40,n=c.x.length,all=[];c.series.forEach(function(s){all=all.concat(s.data)});var mx=Math.max.apply(null,all),mn=Math.min(0,Math.min.apply(null,all));if(mx===mn)mx=mn+1;
 function X(i){return L+(W-L-R)*i/(n-1)}function Y(v){return T+(H-T-B)*(1-(v-mn)/(mx-mn))}
 var col=['var(--blue)','#d97706','#16a34a'],g='';
 for(var t=0;t<=4;t++){var v=mn+(mx-mn)*t/4,y=Y(v);g+='<line x1="'+L+'" x2="'+(W-R)+'" y1="'+y+'" y2="'+y+'" stroke="var(--cq-line)"/><text x="'+(L-8)+'" y="'+(y+4)+'" text-anchor="end" font-size="12" fill="var(--cq-muted)">'+U.k(v)+'</text>'}
 var st=Math.max(1,Math.ceil(n/8));for(var i=0;i<n;i+=st)g+='<text x="'+X(i)+'" y="'+(H-16)+'" text-anchor="middle" font-size="12" fill="var(--cq-muted)">'+c.x[i]+'</text>';
 c.series.forEach(function(s,k){g+='<polyline fill="none" stroke="'+col[k%3]+'" stroke-width="2.5" stroke-linejoin="round" points="'+s.data.map(function(v,i){return X(i).toFixed(1)+','+Y(v).toFixed(1)}).join(' ')+'"/>'});
 var lg=c.series.map(function(s,k){return '<span><i style="background:'+col[k%3]+'"></i>'+s.name+'</span>'}).join('');
 return '<div class="nc-card nc-chart" style="margin-top:24px"><h2>'+c.title+'</h2><div class="nc-lg">'+lg+'</div><div class="nc-cw"><svg viewBox="0 0 '+W+' '+H+'" role="img" aria-label="'+c.title+'">'+g+'<line id="cx" y1="'+T+'" y2="'+(H-B)+'" stroke="var(--cq-muted)" stroke-dasharray="4" style="display:none"/></svg><div id="ct" class="nc-tip" hidden></div></div></div>'}
function hook(c){var cw=document.querySelector('.nc-cw');if(!cw||!c)return;var svg=cw.querySelector('svg'),cx=$('cx'),tip=$('ct'),n=c.x.length;
 cw.addEventListener('mousemove',function(e){var r=svg.getBoundingClientRect(),px=(e.clientX-r.left)/r.width*720,i=Math.round((px-64)/(720-64-16)*(n-1));if(i<0||i>=n)return;var x=64+(720-80)*i/(n-1);cx.setAttribute('x1',x);cx.setAttribute('x2',x);cx.style.display='';tip.hidden=false;tip.innerHTML='<b>'+c.x[i]+'</b>'+c.series.map(function(s){return '<div>'+s.name+': '+U.usd(s.data[i])+'</div>'}).join('');tip.style.left=Math.min(r.width-170,Math.max(0,x/720*r.width+10))+'px'});
 cw.addEventListener('mouseleave',function(){cx.style.display='none';tip.hidden=true})}
function qs(){var p=[];C.inputs.forEach(function(i){var e=$(i.id);if(String(e.value)!==String(i.value))p.push(i.id+'='+encodeURIComponent(e.value))});try{history.replaceState(null,'',location.pathname+(p.length?'?'+p.join('&'):''))}catch(e){}}
function run(){var v={};C.inputs.forEach(function(i){v[i.id]=val(i)});var r=C.compute(v),h='';last={};
 if(r.msg)h+='<p class="nc-msg">'+r.msg+'</p>';
 var items=[];if(r.big){var b=item([r.big[0],r.big[1],r.big[2]]);b.big=1;items.push(b)}(r.rows||[]).forEach(function(x){items.push(item(x))});
 last.items=items;
 items.forEach(function(x,k){var s=snap&&snap.items[k]&&snap.items[k].label===x.label?snap.items[k]:null;
  if(x.big)h+='<div class="nc-big"><small>'+x.label+'</small><output>'+fm(x)+'</output>'+delta(x,s)+'</div>';
  else h+='<div class="nc-row"><span>'+x.label+'</span><b>'+fm(x)+delta(x,s)+'</b></div>'});
 $('res').innerHTML=h;
 var ch=chart(r.chart);$('chart').innerHTML=ch;hook(r.chart);
 var t=r.table,th='';last.table=t||null;
 if(t){th='<div class="nc-card nc-tbl" style="margin-top:24px"><h2>'+t.title+'</h2><div class="nc-tbl" style="margin:0"><table><thead><tr>'+t.head.map(function(x){return '<th>'+x+'</th>'}).join('')+'</tr></thead><tbody>'+t.rows.map(function(r){return '<tr>'+r.map(function(c){return '<td>'+c+'</td>'}).join('')+'</tr>'}).join('')+'</tbody></table></div><div class="nc-tools"><button type="button" class="nc-btn" id="b-csv">Download CSV</button></div></div>'}
 $('tbl').innerHTML=th;var cb=$('b-csv');if(cb)cb.onclick=csv;qs()}
function csv(){var t=last.table,q=function(s){return '"'+String(s).replace(/<[^>]+>/g,'').replace(/"/g,'""')+'"'},o=[t.head.map(q).join(',')].concat(t.rows.map(function(r){return r.map(q).join(',')})).join('\n'),a=document.createElement('a');a.href=URL.createObjectURL(new Blob([o],{type:'text/csv'}));a.download='calquto-'+location.pathname.split('/').pop().replace('.html','')+'.csv';document.body.appendChild(a);a.click();a.remove()}
function flash(b,t){var o=b.textContent;b.textContent=t;setTimeout(function(){b.textContent=snap&&b.id==='b-snap'?'Clear scenario A':o},1400)}
$('b-copy').onclick=function(){var b=this,u=location.href;if(navigator.clipboard)navigator.clipboard.writeText(u).then(function(){flash(b,'Link copied')},function(){flash(b,'Press Ctrl+C')});else{prompt('Copy this link',u)}};
$('b-print').onclick=function(){window.print()};
$('b-snap').onclick=function(){if(snap){snap=null;this.textContent='Save as scenario A'}else{snap={items:last.items.slice()};this.textContent='Clear scenario A'}run()};
$('b-reset').onclick=function(){C.inputs.forEach(function(i){$(i.id).value=i.value});snap=null;$('b-snap').textContent='Save as scenario A';run()};
try{var P=new URLSearchParams(location.search);C.inputs.forEach(function(i){if(P.has(i.id))$(i.id).value=P.get(i.id)})}catch(e){}
app.addEventListener('input',run);app.addEventListener('change',run);run();
})();
