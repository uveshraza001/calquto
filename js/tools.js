/* Share-by-link and print for every calculator. */
document.addEventListener('DOMContentLoaded',function(){
  var main=document.querySelector('main');if(!main)return;
  var fields=[].slice.call(main.querySelectorAll('input[id],select[id]')).filter(function(e){return !/file|password|button/.test(e.type)});
  if(!fields.length)return;
  var q=new URLSearchParams(location.hash.slice(1));
  fields.forEach(function(e){if(!q.has(e.id))return;if(e.type==='checkbox')e.checked=q.get(e.id)==='1';else e.value=q.get(e.id);
    e.dispatchEvent(new Event(e.tagName==='SELECT'?'change':'input',{bubbles:true}))});
  var bar=document.createElement('div');bar.className='cq-actions';
  function button(text,fn){var b=document.createElement('button');b.type='button';b.textContent=text;b.addEventListener('click',function(){fn(b)});bar.appendChild(b)}
  button('Copy link to these numbers',function(b){var p=new URLSearchParams();fields.forEach(function(e){p.set(e.id,e.type==='checkbox'?(e.checked?'1':'0'):e.value)});
    var url=location.origin+location.pathname+'#'+p.toString();
    function done(){b.textContent='Link copied';setTimeout(function(){b.textContent='Copy link to these numbers'},2000)}
    if(navigator.clipboard)navigator.clipboard.writeText(url).then(done,function(){prompt('Copy this link',url)});else prompt('Copy this link',url)});
  button('Print or save as PDF',function(){window.print()});
  main.parentNode.insertBefore(bar,main);
});
