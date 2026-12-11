/* GENERATED FILE. Do not edit by hand. Edit _data/federal-rates.json and run: python3 _tools/build_rates.py
   Federal figures used by Calquto calculators. Sources: IRS revenue procedures and the Social Security Administration. */
(function(){
var I=Infinity;
function b(a){var r=[.10,.12,.22,.24,.32,.35,.37];return a.concat(I).map(function(c,i){return [c,r[i]]})}
var Y={
 2026:{std:{single:16100,married:32200,hoh:24150,mfs:16100},wageBase:184500,
  brackets:{single:b([12400,50400,105700,201775,256225,640600]),married:b([24800,100800,211400,403550,512450,768700]),hoh:b([17700,67450,105700,201750,256200,640600]),mfs:b([12400,50400,105700,201775,256225,384350])},
  gains:{single:[49450,545500],married:[98900,613700],hoh:[66200,579600],mfs:[49450,306850]},k401:24500,catch50:8000,catch60:11250,hsa:{self:4400,family:8750}},
 2027:{std:{single:16600,married:33200,hoh:24925,mfs:16600},wageBase:192300,
  brackets:{single:b([12800,52025,109125,208325,264550,661375]),married:b([25600,104050,218250,416650,529100,793650]),hoh:b([18250,69650,109100,208300,264550,661350]),mfs:b([12800,52025,109125,208325,264550,396825])},
  gains:{single:[51050,563200],married:[102100,633600],hoh:[68350,598400],mfs:[51050,316800]},k401:25500,catch50:8500,catch60:11750,hsa:{self:4500,family:9000}}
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
window.CQTax={meta:{"reviewed":"2026-12"},years:Y,autoYear:auto,isStale:stale,norm:norm,year:year,tax:tax,marginal:marginal,fica:fica,selfEmployment:selfEmployment,std:function(s,y){return Y[y||year()].std[norm(s)]}};
})();
