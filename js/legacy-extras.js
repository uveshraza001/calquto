/* Adds scenario compare and charts to the original Calquto calculator pages without changing them. */
(function(){
var slug=location.pathname.split('/').pop().replace('.html','');
var $=function(i){var e=document.getElementById(i);return e?(e.tagName==='SELECT'?parseFloat(e.value)||0:parseFloat(e.value)||0):0};
function usd(n){return (n<0?'-':'')+'$'+Math.abs(Math.round(n)).toLocaleString('en-US')}
function k(n){var a=Math.abs(n),s=n<0?'-':'';return a>=1e6?s+'$'+(a/1e6).toFixed(1)+'M':a>=1e3?s+'$'+Math.round(a/1e3)+'k':s+'$'+Math.round(a)}
/* ---------- scenario compare ---------- */
var card=document.querySelector('.card.results')||(function(){var e=document.querySelector('.result-big,.res-big');return e?e.closest('.card')||e.parentNode:null})();
var LS='.result-big-label,.res-big-lbl,.lbl',VS='.result-big-num,.res-big-num,.val';
function read(){if(!card)return[];var out=[];card.querySelectorAll('.result-big,.res-big,.result-row,.res-row').forEach(function(r){var l=r.querySelector(LS)||r.firstElementChild,v=r.querySelector(VS)||r.lastElementChild;if(!l||!v||l===v)return;var vt=(v.getAttribute('data-v')||v.textContent).trim();out.push({el:v,label:l.textContent.trim(),text:v.firstChild&&v.firstChild.nodeType===3?v.firstChild.textContent.trim():vt})});return out}
function num(t){var m=String(t).replace(/,/g,'').match(/-?\$?\s*-?\d+(\.\d+)?/);return m?parseFloat(m[0].replace('$','')):NaN}
var snap=null,busy=false,mo=null;
function apply(){if(!card||busy)return;busy=true;if(mo)mo.disconnect();
 card.querySelectorAll('.cq-delta').forEach(function(x){x.remove()});
 if(snap){read().forEach(function(it,i){var s=snap[i];if(!s||s.label!==it.label)return;var a=num(it.text),b=num(s.text),h='';
  if(!isNaN(a)&&!isNaN(b)&&it.text!==s.text){var d=a-b,unit=/%/.test(it.text)?'%':'';h='Scenario A: '+s.text+' ('+(d>0?'+':'\u2212')+(/\$/.test(it.text)?usd(Math.abs(d)).replace('-',''):Math.abs(Math.round(d*100)/100)+unit)+')'}
  else if(it.text!==s.text)h='Scenario A: '+s.text;else h='Same as scenario A';
  var sm=document.createElement('small');sm.className='cq-delta nc-d';sm.textContent=h;it.el.parentNode.appendChild(sm)})}
 observe();busy=false}
function observe(){if(card){if(!mo)mo=new MutationObserver(function(){if(!busy)setTimeout(apply,0)});mo.observe(card,{childList:true,subtree:true,characterData:true})}}
if(card&&card.querySelector('.result-big,.res-big,.result-row,.res-row')){
 var bar=document.createElement('div');bar.className='nc-tools';bar.innerHTML='<button type="button" class="nc-btn" id="cq-snap">Save as scenario A</button>';card.appendChild(bar);
 bar.firstChild.addEventListener('click',function(){if(snap){snap=null;this.textContent='Save as scenario A'}else{snap=read().map(function(i){return{label:i.label,text:i.text}});this.textContent='Clear scenario A'}apply()});
 observe()}
/* ---------- charts ---------- */
function bal(P,r,n,p){var b=P,B=[b];for(var m=1;m<=n;m++){b=Math.max(0,b*(1+r)-p);if(m%12===0)B.push(b)}return B}
function fvy(s,c,r,y){var o=[s],b=s;for(var i=1;i<=y;i++){b=b*(1+r/100)+c;o.push(b)}return o}
function xs(n,o){var a=[];for(var i=0;i<=n;i++)a.push(i+(o||0));return a}
function pmt(P,r,n){return r?P*r/(1-Math.pow(1+r,-n)):P/n}
var CH={
'mortgage-calculator':function(){var P=$('homePrice')-$('downPayment'),r=$('rate')/1200,y=$('termRange')||30,n=y*12,p=pmt(P,r,n),b=P,ci=0,B=[P],I=[0];for(var m=1;m<=n;m++){var i=b*r;b=Math.max(0,b-(p-i));ci+=i;if(m%12===0){B.push(b);I.push(ci)}}return{title:'Loan balance and interest paid (years)',x:xs(y),s:[['Remaining balance',B],['Interest paid so far',I]]}},
'loan-calculator':function(){var P=$('amount'),r=$('rate')/1200,n=Math.round($('termR')),p=pmt(P,r,n),b=P,ci=0,B=[P],I=[0],x=[0];for(var m=1;m<=n;m++){var i=b*r;b=Math.max(0,b-(p-i));ci+=i;if(m%Math.max(1,Math.round(n/12))===0||m===n){B.push(b);I.push(ci);x.push(m)}}return{title:'Loan balance and interest paid (months)',x:x,s:[['Remaining balance',B],['Interest paid so far',I]]}},
'car-loan-calculator':function(){var t=$('term'),n=t>12?t:t*12,P=$('price')*(1+$('taxRate')/100)-$('down')-$('tradeIn'),r=$('rate')/1200,p=pmt(Math.max(0,P),r,n),b=Math.max(0,P),ci=0,x=[0],B=[b],I=[0],st=Math.max(1,Math.round(n/12));for(var m=1;m<=n;m++){var i=b*r;b=Math.max(0,b-(p-i));ci+=i;if(m%st===0||m===n){x.push(m);B.push(b);I.push(ci)}}return{title:'Car loan balance and interest paid (months)',x:x,s:[['Remaining balance',B],['Interest paid so far',I]]}},
'401k-calculator':function(){var a=$('age'),ra=$('retireAge'),y=Math.max(1,ra-a),s=$('salary'),me=s*Math.min($('contribRate'),$('matchCap'))/100*$('matchPct')/100,c=s*$('contribRate')/100+me,r=$('returnRate');return{title:'401(k) balance by age',x:xs(y,a),s:[['Balance',fvy(0,c,r,y)],['Total contributed',xs(y).map(function(i){return c*i})]]}},
'student-loan-payoff':function(){var P=$('balance'),r=$('rate')/1200,p=$('payment'),e=$('extra'),A=[P],B=[P],a=P,b=P,y=0;for(var m=1;m<=360&&(a>.005||b>.005);m++){a=Math.max(0,a*(1+r)-p);b=Math.max(0,b*(1+r)-p-e);if(m%12===0){A.push(a);B.push(b);y++}}return{title:'Loan balance over time (years)',x:xs(y),s:[['Current payment',A],['With extra payment',B]]}},
'fire-calculator':function(){var t=$('spending')/($('swrRange')/100||.04),b=$('current'),c=$('monthly')*12,r=$('returnRange')/100,a=$('age'),B=[b],T=[t],x=[a];for(var i=1;i<=50&&b<t;i++){b=b*(1+r)+c;B.push(b);T.push(t);x.push(a+i)}return{title:'Path to financial independence (age)',x:x,s:[['Your savings',B],['FI number',T]]}},
'hsa-calculator':function(){var y=Math.max(1,Math.round($('years'))),c=$('contrib'),r=$('returnRate');return{title:'HSA balance over time (years)',x:xs(y),s:[['HSA balance',fvy(0,c,r,y)],['Total contributed',xs(y).map(function(i){return c*i})]]}},
'roth-ira-vs-traditional':function(){var y=Math.max(1,$('retireAge')-$('age')),c=$('contrib'),r=$('returnRate');return{title:'Account balance by age (before tax)',x:xs(y,$('age')),s:[['Balance',fvy(0,c,r,y)],['Total contributed',xs(y).map(function(i){return c*i})]]}},
'credit-card-payoff':function(){var P=$('balance'),r=$('apr')/1200,p=$('minPayment'),e=$('extraPayment'),a=P,b=P,A=[P],B=[P],x=[0];for(var m=1;m<=240&&(a>.005||b>.005);m++){a=Math.max(0,a*(1+r)-p);b=Math.max(0,b*(1+r)-p-e);if(m%6===0){A.push(a);B.push(b);x.push(m)}}return{title:'Card balance over time (months)',x:x,s:[['Minimum payment only',A],['With extra payment',B]]}}};
if(CH[slug]){
 var anchor=card?(card.closest('.calc-grid')||card.parentNode):(function(){var r=document.querySelector('.compare-row');return r?(r.closest('.card')||r.parentNode):null})();if(!anchor)return;
 var box=document.createElement('div');box.className='card nc-chart';box.style.cssText='margin-top:24px';anchor.insertAdjacentElement('afterend',box);
 var col=['var(--blue)','#d97706'];
 function draw(){var c;try{c=CH[slug]()}catch(e){return}if(!c||c.x.length<2){box.hidden=true;return}box.hidden=false;
  var W=720,H=300,L=64,R=16,T=18,B=40,n=c.x.length,all=[];c.s.forEach(function(s){all=all.concat(s[1])});var mx=Math.max.apply(null,all),mn=Math.min(0,Math.min.apply(null,all));if(mx===mn)mx=mn+1;
  function X(i){return L+(W-L-R)*i/(n-1)}function Y(v){return T+(H-T-B)*(1-(v-mn)/(mx-mn))}
  var g='';for(var t=0;t<=4;t++){var v=mn+(mx-mn)*t/4,y=Y(v);g+='<line x1="'+L+'" x2="'+(W-R)+'" y1="'+y+'" y2="'+y+'" stroke="var(--cq-line)"/><text x="'+(L-8)+'" y="'+(y+4)+'" text-anchor="end" font-size="12" fill="var(--cq-muted)">'+k(v)+'</text>'}
  var st=Math.max(1,Math.ceil(n/8));for(var i=0;i<n;i+=st)g+='<text x="'+X(i)+'" y="'+(H-16)+'" text-anchor="middle" font-size="12" fill="var(--cq-muted)">'+c.x[i]+'</text>';
  c.s.forEach(function(s,j){g+='<polyline fill="none" stroke="'+col[j%2]+'" stroke-width="2.5" stroke-linejoin="round" points="'+s[1].map(function(v,i){return X(i).toFixed(1)+','+Y(v).toFixed(1)}).join(' ')+'"/>'});
  box.innerHTML='<h2>'+c.title+'</h2><div class="nc-lg">'+c.s.map(function(s,j){return '<span><i style="background:'+col[j%2]+'"></i>'+s[0]+'</span>'}).join('')+'</div><div class="nc-cw"><svg viewBox="0 0 '+W+' '+H+'" role="img" aria-label="'+c.title+'">'+g+'</svg></div>'}
 document.addEventListener('input',function(){setTimeout(draw,0)});document.addEventListener('change',function(){setTimeout(draw,0)});document.addEventListener('click',function(e){if(e.target.closest&&e.target.closest('button'))setTimeout(draw,50)});
 setTimeout(draw,200)}
})();
