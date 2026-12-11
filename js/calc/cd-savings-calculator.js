window.CALC={inputs:[{id:'d',label:'Starting deposit',value:10000,prefix:'$'},{id:'m',label:'Monthly deposit',value:200,prefix:'$'},{id:'a',label:'APY (yearly yield)',value:4.2,suffix:'%',step:.05},{id:'y',label:'Years',value:5,step:.5,min:.5}],
compute:function(v){var n=Math.round(v.y*12),r=Math.pow(1+v.a/100,1/12)-1,b=v.d;for(var i=0;i<n;i++){b=b*(1+r)+v.m}var dep=v.d+v.m*n;
return{big:['Balance at the end',b],rows:[['Total you deposit',dep],['Interest earned',b-dep]]}}};
withChart(function(v){var n=Math.max(1,Math.round(v.y)),nom=(Math.pow(1+v.a/100,1/12)-1)*1200;return{title:'Balance over time (years)',x:xs(n),series:[{name:'Balance',data:series(n,function(i){return fvm(v.d,v.m,nom,i)})},{name:'Total deposits',data:series(n,function(i){return v.d+v.m*12*i})}]}});
