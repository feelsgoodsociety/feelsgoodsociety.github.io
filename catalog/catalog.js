(function(){
var $=function(i){return document.getElementById(i)};
fetch('/catalog/data.json').then(function(r){return r.json()}).then(function(D){
var M=D.meta,items=D.items,by={},used={};
items.forEach(function(it){by[it.name]=it;it.cs=it.cat.split('/')});
items.forEach(function(it){it.r.forEach(function(r){r.i.forEach(function(p){(used[p[0]]=used[p[0]]||{})[it.name]=1})})});
$('ver').innerHTML='Game data: SEED <b>'+M.version+'</b> ('+M.date+'), from '+M.source+'. Latest patch: <b>'+M.latest+'</b>. See the notes at the bottom.';
var ORDER=['Raw resources','Processed materials','Components','Production','Power','Tools','Foods','Medicine','Seeds','Clothing','Furniture','Storage','Sanitation','Lighting','Building Attachments','Decor','Recreation','Society builds','Other'];
function top(it){return it.cs[0]}
function opt(sel,vals){vals.forEach(function(v){var o=document.createElement('option');o.value=o.textContent=v;$(sel).appendChild(o)})}
var cats={},skills={},levels={},machines={};
items.forEach(function(it){cats[it.cat]=1;it.r.forEach(function(r){if(r.s){skills[r.s[0]]=1;levels[r.s[1]]=1}r.m.forEach(function(m){machines[m]=1})})});
opt('fc',Object.keys(cats).sort());opt('fs',Object.keys(skills).sort());
opt('fl',Object.keys(levels).map(Number).sort(function(a,b){return a-b}).map(String));opt('fm',Object.keys(machines).sort());
function esc(s){return String(s).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
function link(n){var it=by[n];return it?'<a href="#'+it.id+'" data-open="'+it.id+'">'+esc(n)+'</a>':esc(n)}
function sk(r){return r.s?esc(r.s[0])+' '+r.s[1]:'none listed'}
// steps from raw materials
function plan(it,ri){
 var crafts={},raw={},order=[],stack={};
 function need(name,qty,depth){
  var x=by[name];
  if(!x||!x.r.length||stack[name]||depth>12){raw[name]=(raw[name]||0)+qty;return}
  var r=x.r[0];
  if(r.e){raw[name]=(raw[name]||0)+qty;return}
  stack[name]=1;
  var n=Math.ceil(qty/(r.y||1));
  r.i.forEach(function(p){need(p[0],p[1]*n,depth+1)});
  delete stack[name];
  if(!crafts[name]){crafts[name]={n:0,r:r,x:x};order.push(name)}
  crafts[name].n+=n;
 }
 var r0=it.r[ri];
 r0.i.forEach(function(p){need(p[0],p[1],0)});
 return {crafts:crafts,raw:raw,order:order};
}
function recipeHtml(it,r,ri){
 var h='<div class="rc"><b>'+(it.r.length>1?'Recipe '+(ri+1)+': ':'')+(r.y?'makes '+r.y:'makes 1 item')+'</b>';
 if(r.b)h+=' <span class="pill">society build</span>';
 if(r.w)h+=' <span class="pill">from the fan wiki, Sept 2026 data</span>';
 h+='<h4>Materials</h4>';
 h+=r.i.length?'<ul>'+r.i.map(function(p){return '<li>'+p[1]+' × '+link(p[0])+'</li>'}).join('')+'</ul>':'<p>'+(r.e?'None. It comes out of a machine placed on a deposit.':'None listed.')+'</p>';
 h+='<h4>Machine</h4><p>'+(r.m.length?r.m.map(function(m){return link(m)}).join(' or '):(r.b?'Built by the society':'none listed'))+'</p>';
 h+='<h4>Skill needed</h4><p>'+(r.s?esc(r.s[0])+', level '+r.s[1]:'None listed')+'</p>';
 if(r.same&&r.same.length)h+='<p class="small">Same recipe as: '+r.same.map(link).join(', ')+'</p>';
 if(r.i.length){
  var P=plan(it,ri),steps=P.order.map(function(n){var c=P.crafts[n];return '<li>Craft '+c.n+'× <b>'+link(n)+'</b> (makes '+c.n*(c.r.y||1)+') at '+(c.r.m.map(esc).join(' or ')||'?')+', '+sk(c.r)+'</li>'});
  var rk=Object.keys(P.raw);
  h+='<h4>Steps from raw materials</h4>';
  if(rk.length)h+='<p>1. Get: '+rk.map(function(n){return P.raw[n]+' × '+link(n)}).join(', ')+'.</p>';
  if(steps.length)h+='<ol start="2">'+steps.join('')+'</ol>';
  h+='<p>'+(steps.length?(steps.length+2)+'. ':'2. ')+'Craft '+link(it.name)+' at '+(r.m.map(esc).join(' or ')||'?')+' ('+sk(r)+').</p>';
  var hi=0;[r].concat(Object.keys(P.crafts).map(function(n){return P.crafts[n].r})).forEach(function(q){if(q.s&&q.s[1]>hi)hi=q.s[1]});
  h+='<p class="small">Highest skill level in this chain: '+hi+'. Uses the first recipe for each part.</p>';
 }
 return h+'</div>';
}
function bodyHtml(it){
 var h='';
 if(it.get){h+='<p><span class="pill">'+esc(it.get)+'</span> '+esc(it.note)+'</p>'}
 else it.r.forEach(function(r,i){h+=recipeHtml(it,r,i)});
 if(it.si)h+='<p><span class="pill">Seed Industries buys this</span> It is on the list of goods Seed Industries always buys on the global market. See the business guides for the price rule.</p>';
 var u=Object.keys(used[it.name]||{}).sort();
 if(u.length)h+='<h4>Used in</h4><p>'+u.map(link).join(', ')+'</p>';
 return h;
}
function fill(el){if(el.getAttribute('data-f'))return;el.setAttribute('data-f','1');el.querySelector('.body').innerHTML=bodyHtml(by[el.getAttribute('data-n')])}
function itemHtml(it){
 var r0=it.r[0],meta=it.cs.slice(1).join(' / ')||it.cs[0];
 var sm=r0?(r0.s?esc(r0.s[0])+' '+r0.s[1]:''):'';
 return '<details class="it" id="'+it.id+'" data-n="'+esc(it.name)+'"><summary><b>'+esc(it.name)+'</b><span class="meta">'+esc(meta)+(sm?' · '+sm:'')+'</span></summary><div class="body"></div></details>';
}
function render(){
 var q=$('q').value.trim().toLowerCase(),fc=$('fc').value,fs=$('fs').value,fl=$('fl').value,fm=$('fm').value;
 var res=items.filter(function(it){
  if(fc&&it.cat!==fc)return false;
  if(q&&it.name.toLowerCase().indexOf(q)<0)return false;
  if(fs||fl||fm){return it.r.some(function(r){return (!fs||(r.s&&r.s[0]===fs))&&(!fl||(r.s&&String(r.s[1])===fl))&&(!fm||r.m.indexOf(fm)>=0)})}
  return true});
 $('count').textContent=res.length+' of '+items.length+' items';
 var g={};res.forEach(function(it){(g[top(it)]=g[top(it)]||[]).push(it)});
 var keys=Object.keys(g).sort(function(a,b){var x=ORDER.indexOf(a),y=ORDER.indexOf(b);return (x<0?99:x)-(y<0?99:y)});
 var big=res.length>150&&!q&&!fc&&!fs&&!fl&&!fm;
 $('list').innerHTML=keys.map(function(k){
  var sub={};g[k].forEach(function(it){var s=it.cs.slice(1).join(' / ')||'';(sub[s]=sub[s]||[]).push(it)});
  return '<section class="cg" id="g-'+k.toLowerCase().replace(/[^a-z]+/g,'-')+'"><h2>'+esc(k)+' <span class="small">('+g[k].length+')</span></h2>'+Object.keys(sub).sort().map(function(s){return (s?'<h3>'+esc(s)+'</h3>':'')+sub[s].map(itemHtml).join('')}).join('')+'</section>'}).join('')||'<p>Nothing matches. Try fewer filters.</p>';
 openHash();
}
function openHash(){var id=location.hash.slice(1);if(!id)return;var e=document.getElementById(id);if(!e){['q','fc','fs','fl','fm'].forEach(function(i){$(i).value=''});return}
 fill(e);e.open=true;e.scrollIntoView({block:'start'})}
['q','fc','fs','fl','fm'].forEach(function(i){$(i).addEventListener('input',render)});
$('fr').addEventListener('click',function(){['q','fc','fs','fl','fm'].forEach(function(i){$(i).value=''});render()});
document.addEventListener('click',function(e){var a=e.target.closest&&e.target.closest('a[data-open]');if(!a)return;var id=a.getAttribute('data-open'),el=document.getElementById(id);
 if(!el){['q','fc','fs','fl','fm'].forEach(function(i){$(i).value=''});render();el=document.getElementById(id)}
 if(el){e.preventDefault();history.replaceState(null,'','#'+id);fill(el);el.open=true;el.scrollIntoView({block:'start'})}});
window.addEventListener('hashchange',function(){if(!document.getElementById(location.hash.slice(1)))render();openHash()});
$('list').addEventListener('toggle',function(e){if(e.target.open)fill(e.target)},true);
render();
}).catch(function(){$('list').innerHTML='<p>Could not load the catalog. Try again, or see the <a href="/guide/catalog/">older list</a>.</p>'});
})();
