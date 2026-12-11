/* GENERATED FILE. Do not edit by hand. Edit _data/state-rates.json (or run _tools/update_state_rates.py) and then python3 _tools/build_rates.py
   State individual income tax rates. Source: Tax Foundation, from state statutes and forms.
   Not modeled: local taxes, state payroll taxes, phase-outs, itemized deductions and federal-tax deductions some states allow. */
window.ST=/*ST*/;
window.ST_META=/*STMETA*/;
window.stateTax=function(code,fs,gross,k401){var S=ST[code];if(!S||!S.s)return 0;var c=fs==='married'?1:0,agi=Math.max(0,gross-(S.no401k?0:k401)),pe=S.pe?S.pe[c]:0;
 if(S.oh){pe=agi>=5e5?0:(agi<=4e4?2400:agi<=8e4?2150:1900)*(c?2:1)}
 var ti=Math.max(0,agi-(S.sd?S.sd[c]:0)-pe),br=c&&S.m?S.m:S.s;
 if(S.ar&&ti<=92300)br=[[0,0],[5500,2],[10900,3],[15600,3.4],[25700,3.9]];
 var t=0;for(var i=0;i<br.length;i++){var lo=br[i][0],hi=i+1<br.length?br[i+1][0]:Infinity;if(ti>lo)t+=(Math.min(ti,hi)-lo)*br[i][1]/100}
 var cr=S.cr?S.cr[c]:0;if(S.ut)cr=Math.max(0,(c?1932:966)-.013*Math.max(0,agi-(c?36426:18213)));
 return Math.max(0,t-cr)};
