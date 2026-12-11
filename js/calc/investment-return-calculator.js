window.CALC={inputs:[{id:'s',label:'Starting balance',value:10000,prefix:'$'},{id:'m',label:'Monthly contribution',value:500,prefix:'$'},{id:'y',label:'Years',value:20,step:1,min:1},{id:'r',label:'Expected yearly return',value:7,suffix:'%',step:.1}],
compute:function(v){var n=Math.round(v.y*12),r=v.r/1200,b=v.s;for(var i=0;i<n;i++)b=b*(1+r)+v.m;var d=v.s+v.m*n;
return{big:['Balance at the end',b],rows:[['Total you put in',d],['Growth from returns',b-d],['Years to double (rule of 72)',v.r>0?(72/v.r).toFixed(1)+' years':'n/a','str']]}}};
withChart(function(v){var n=Math.round(v.y);return{title:'Growth over time (years)',x:xs(n),series:[{name:'Balance',data:series(n,function(i){return fvm(v.s,v.m,v.r,i)})},{name:'Total you put in',data:series(n,function(i){return v.s+v.m*12*i})}]}});
