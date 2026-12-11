/* Helpers shared by Calquto calculator configs */
var FS=[['single','Single'],['married','Married filing jointly'],['hoh','Head of household'],['mfs','Married filing separately']];
function n(id,l,v,u,s){var o={id:id,label:l,value:v};if(u==='$')o.prefix='$';else if(u)o.suffix=u;if(s)o.step=s;return o}
function sel(id,l,v,o){return{id:id,label:l,value:v,options:o}}
function C(i,f){window.CALC={inputs:i,compute:f}}
function fvm(s,m,r,y){var k=Math.round(y*12),i=r/1200;return i?s*Math.pow(1+i,k)+m*(Math.pow(1+i,k)-1)/i:s+m*k}
function pm(P,r,y){return CQU.pmt(P,r/1200,Math.round(y*12))}
function pay(b,r,p){var m=0,t=0,i=r/1200;while(b>.005&&m<1200){var x=b*i;t+=x;b+=x-p;m++}return b>.005?{m:Infinity,i:Infinity}:{m:m,i:t}}
function tx(ti,f){return CQTax.tax(Math.max(0,ti),f||'single')}
function sd(f){return CQTax.std(f||'single')}
function mg(ti,f){return CQTax.marginal(Math.max(0,ti),f||'single')}
function wbase(){return CQTax.years[CQTax.year()].wageBase}
function setax(np){var b=Math.max(0,np)*.9235;return Math.min(b,wbase())*.124+b*.029}
function aprOf(P,p,k){var lo=0,hi=.2;for(var i=0;i<60;i++){var m=(lo+hi)/2;if(CQU.pmt(P,m,k)>p)hi=m;else lo=m}return (lo+hi)/2*1200}
function withChart(fn){var o=window.CALC.compute;window.CALC.compute=function(v){var r=o(v);if(!r.msg){try{var c=fn(v,r);if(c)r.chart=c}catch(e){}}return r}}
function series(n,f){var a=[];for(var i=0;i<=n;i++)a.push(f(i));return a}
function xs(n,o){var a=[];for(var i=0;i<=n;i++)a.push(i+(o||0));return a}
