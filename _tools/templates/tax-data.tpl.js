/* GENERATED FILE. Do not edit by hand. Edit _data/federal-rates.json and run: python3 _tools/build_rates.py
   Federal figures used by Calquto calculators. Sources: IRS revenue procedures and the Social Security Administration. */
(function(){
var I=Infinity;
function b(a){var r=[.10,.12,.22,.24,.32,.35,.37];return a.concat(I).map(function(c,i){return [c,r[i]]})}
var Y={/*YEARS*/
};
function norm(s){return s==='head'?'hoh':s}
function auto(now){var y=(now||new Date()).getFullYear(),ks=Object.keys(Y).map(Number).sort(function(a,b){return a-b}),pick=ks[0];ks.forEach(function(k){if(k<=y)pick=k});return pick}
function stale(now){return (now||new Date()).getFullYear()>Math.max.apply(null,Object.keys(Y).map(Number))}
function year(){var e=document.getElementById('taxYear');return e?+e.value:auto()}
function tax(t,s,y){var sum=0,prev=0;Y[y||year()].brackets[norm(s)].forEach(function(p){if(t>prev){sum+=(Math.min(t,p[0])-prev)*p[1]}prev=p[0]});return sum}
function marginal(t,s,y){var l=Y[y||year()].brackets[norm(s)];for(var i=0;i<l.length;i++)if(t<=l[i][0])return l[i][1];return .37}
function addlLimit(s){s=norm(s);return s==='married'?250000:s==='mfs'?125000:200000}
function fica(w,s,y){var d=Y[y||year()];return {ss:Math.min(w,d.wageBase)*.062,medicare:w*.0145+Math.max(0,w-addlLimit(s))*.009}}
function selfEmployment(profit,s,wages,y){var d=Y[y||year()];wages=wages||0;var base=Math.max(0,profit)*.9235;if(base<400)return {total:0,deduction:0};
 var ss=Math.min(base,Math.max(0,d.wageBase-wages))*.124,med=base*.029,extra=Math.max(0,base-Math.max(0,addlLimit(s)-wages))*.009;return {total:ss+med+extra,deduction:(ss+med)/2}}
window.CQTax={meta:/*META*/,years:Y,autoYear:auto,isStale:stale,norm:norm,year:year,tax:tax,marginal:marginal,fica:fica,selfEmployment:selfEmployment,std:function(s,y){return Y[y||year()].std[norm(s)]}};
})();
