/* Health and safety content, shared by /guides/health-and-safety/ and the full guide at /guide/.
   One fragment (health.html) holds the text, tables and data so the two pages never drift apart. */
(function () {
  var box = document.getElementById('health-content');
  if (!box) return;
  fetch('/assets/health.html').then(function (r) { return r.text(); }).then(function (h) {
    box.innerHTML = h;
    init();
    if (location.hash) { var t = document.getElementById(location.hash.slice(1)); if (t) t.scrollIntoView(); }
  }).catch(function () { box.innerHTML = '<p>Could not load the health and safety guide. Please refresh the page.</p>'; });
  function init() {

(function(){var D=[{"n":"Bandage","w":"Self","k":"Wound Care","c":[["Minor Incision","",0],["Minor Cut","",0],["Contaminated Cut","",0],["Open Wound","",0]]},{"n":"Antiseptics","w":"Self","k":"Wound Care","c":[["Necrotic Burn","moderate",0],["Moderate Incision","",0],["Infected Wound","",0]]},{"n":"Suture Needle","w":"Doctor","k":"Wound Care","c":[["Moderate Cut","",0],["Spreading Infection","",0]]},{"n":"Surgical Repair Kit","w":"Doctor","k":"Wound Care 20","c":[["Severe Incision","",1],["Deep Cut","",0],["Torn Back Muscle","",0],["Torn Muscle","",0],["Skull Fracture","",0]]},{"n":"Cooling Gel","w":"Self","k":"Burn Care","c":[["Minor Burn","",0],["Moderate Burn","",0],["Superficial Burn","",0],["Scalded Skin","",0],["First-Degree Burn","",0],["Mild Sunburn","",0],["Painful Sunburn","",0]]},{"n":"Burn Cream","w":"Doctor","k":"Burn Care","c":[["Infected Burn","",0],["Second-Degree Burn","",0],["Blistering Sunburn","severe",0]]},{"n":"Advanced Burn Treatment Kit","w":"Doctor","k":"Burn Care 20","c":[["Severe Burn","",1],["Third-Degree Burn","",0]]},{"n":"Cold Compress","w":"Self","k":"Traumatology","c":[["Bump","",0]]},{"n":"Compression Wrap","w":"Doctor","k":"Traumatology","c":[["Sprain","",0]]},{"n":"Healing Salve","w":"Self","k":"Traumatology","c":[["Dry Skin","",0],["Bruise","",0]]},{"n":"Penlight","w":"Doctor","k":"Traumatology","c":[["Concussion","",0]]},{"n":"Splint","w":"Doctor","k":"Traumatology 25","c":[["Fracture","severe",0]]},{"n":"Muscle Relaxant","w":"Self","k":"Physiotherapy","c":[["Minor Strain","",0],["Moderate Strain","",0],["Muscle Strain","",0],["Jaw Tension","",0],["Lumbago","",0]]},{"n":"Muscle Balm","w":"Self","k":"Physiotherapy","c":[["Sore Muscle","",0]]},{"n":"Heat Patch","w":"Self","k":"Physiotherapy","c":[["Back Soreness","",0]]},{"n":"Anesthetic","w":"Doctor","k":"Physiotherapy 20","c":[["Severe Strain","",1],["Jaw Paralysis","",1]]},{"n":"Antibiotics","w":"Self","k":"Infectiology","c":[["Minor Infection","",0],["Moderate Infection","",0],["Severe Infection","",1],["Eye Infection","",0],["Bladder Stones","",0]]},{"n":"Antacids","w":"Self","k":"Gastroenterology","c":[["Indigestion","",0],["Gastritis","",0]]},{"n":"Antispasmodic","w":"Self","k":"Gastroenterology","c":[["Stomach Ache","",0]]},{"n":"Laxative","w":"Self","k":"Gastroenterology","c":[["Sluggish Gut","",0]]},{"n":"Probiotics","w":"Doctor","k":"Gastroenterology","c":[["Constipation","",0],["Stomach Flu","",0]]},{"n":"Liver Pills","w":"Self","k":"Gastroenterology","c":[["Jaundice","",0],["Vitamin Overload","",0]]},{"n":"Liver Tonic","w":"Doctor","k":"Gastroenterology","c":[["Liver Inflammation","",0],["Vitamin Toxicity","",0]]},{"n":"Endoscope","w":"Doctor","k":"Gastroenterology 20","c":[["Impacted Bowel","",0],["Stomach Ulcer","",0]]},{"n":"Scalpel","w":"Doctor","k":"Gastroenterology 20","c":[["Dysentery","severe",0]]},{"n":"Heart Pills","w":"Self","k":"Cardiology","c":[["Palpitations","",0]]},{"n":"Heart Spray","w":"Doctor","k":"Cardiology","c":[["Chest Pain","",0]]},{"n":"Defibrillator","w":"Doctor","k":"Cardiology 20","c":[["Heart Failure","",1]]},{"n":"Blood Pressure Pills","w":"Self","k":"First Aid","c":[["Poor Circulation","",0]]},{"n":"Painkillers","w":"Self","k":"First Aid","c":[["Headache","",0],["Toothache","",0],["Kidney Gravel","",0],["Head Tension","",0]]},{"n":"Cough Syrup","w":"Self","k":"First Aid","c":[["Cough","",0]]},{"n":"Inhaler","w":"Doctor","k":"First Aid","c":[["Bronchitis","",0]]},{"n":"Heparin Gel","w":"Doctor","k":"First Aid","c":[["Phlebitis","",0]]},{"n":"Eye Drops","w":"Self","k":"Ophthalmology","c":[["Eye Irritation","",0]]},{"n":"Eye Speculum","w":"Doctor","k":"Ophthalmology 20","c":[["Vision Loss","severe",0]]},{"n":"Ultrasound Probe","w":"Doctor","k":"Nephrology 20","c":[["Kidney Stones","",0],["Blocked Bladder","",1]]},{"n":"Mouthwash","w":"Doctor","k":"Dentistry","c":[["Gum Inflammation","",0]]},{"n":"Dental Treatment Kit","w":"Doctor","k":"Dentistry 20","c":[["Tooth Abscess","severe",0]]},{"n":"Vitamin Pills","w":"Self","k":"Neurology","c":[["Bleeding Gums","",0],["Tingling","",0]]},{"n":"Strong Painkillers","w":"Doctor","k":"Neurology","c":[["Migraine","",0],["Nerve Pain","",0]]},{"n":"Syringe","w":"Doctor","k":"Neurology 20","c":[["Low Blood Sugar","",0],["Nerve Failure","",0]]},{"n":"Herbal Ointment","w":"Self","k":"?","c":[["Bladder Irritation","",0]]},{"n":"Glucose Tablets","w":"Self","k":"?","c":[["Blood Sugar Dip","",0]]},{"n":"Insulin Pen","w":"Self","k":"?","c":[["Sugar Overload","",0]]},{"n":"Electrolyte Salts","w":"Self","k":"?","c":[["Diluted Blood","",0]]},{"n":"Algae Oil Capsules","w":"Self","k":"?","c":[["Fatty Acid Deficiency","",0]]},{"n":"Diuretic Pills","w":"Doctor","k":"?","c":[["Water Intoxication","",0]]},{"n":"Saline Drip","w":"Doctor","k":"Medicine 20","c":[["High Blood Sugar","",0]]},{"n":"Hypertonic Saline","w":"Doctor","k":"?","c":[["Brain Swelling","",0]]},{"n":"Nutrient Drip","w":"Doctor","k":"?","c":[["Wasting","",0],["Severe Hypoglycemia","",0],["Advanced Scurvy","",1]]},{"n":"Critical Care Kit","w":"Doctor","k":"?","c":[["Nerve Damage","",0],["Liver Damage","",0],["Kidney Failure","",1]]},{"n":"IV Catheter","w":"Doctor","k":"Medicine 20","c":[["Burn Sepsis","",1],["Necrotic Sepsis","",1],["Thrombosis","",1],["Liver Failure","",1],["Systemic Sepsis","",1],["Wound Sepsis","",1],["Brain Inflammation","",1],["Scurvy","",0]]},{"n":"Oxygen Mask","w":"Doctor","k":"Medicine 20","c":[["Pneumonia","",1]]}];
var $=function(i){return document.getElementById(i)},q=$('hq'),hi=$('hi'),hc=$('hc'),hw=$('hw'),hk=$('hk'),hf=$('hf2'),res=$('hres'),cnt=$('hcount');
var CM={};D.forEach(function(d){d.c.forEach(function(c){(CM[c[0]]=CM[c[0]]||{f:0,i:[]});CM[c[0]].i.push(d.n);if(c[2])CM[c[0]].f=1})});
var CN=Object.keys(CM).sort();
D.map(function(d){return d.n}).sort().forEach(function(n){hi.add(new Option(n,n))});
CN.forEach(function(n){hc.add(new Option(n,n))});
function esc(t){return t.replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
function skillOf(d){return d.k.replace(/\s*\d+$/,'')}
function itemOk(d){if(hw.value&&d.w!==hw.value)return false;if(hk.value&&skillOf(d)!==hk.value)return false;if(hf.value&&!d.c.some(function(c){return c[2]}))return false;return true}
function run(){var t=q.value.trim().toLowerCase(),it=hi.value,co=hc.value,rows=document.querySelectorAll('#rt tbody tr'),shown=0,ms=[],mi=[];
D.forEach(function(d){var ok=itemOk(d);
 var nameHit=t&&d.n.toLowerCase().indexOf(t)>-1;
 var cs=d.c.filter(function(c){return (!hf.value||c[2])&&(!t||c[0].toLowerCase().indexOf(t)>-1)});
 var condHit=t&&cs.length>0&&d.c.some(function(c){return c[0].toLowerCase().indexOf(t)>-1});
 if(t&&!nameHit&&!condHit)ok=false;
 if(it&&d.n!==it)ok=false;
 if(co&&!d.c.some(function(c){return c[0]===co}))ok=false;
 d._ok=ok;d._nameHit=nameHit;if(ok)shown++});
rows.forEach(function(r){var d=D.filter(function(x){return x.n===r.getAttribute('data-i')})[0];r.hidden=!(d&&d._ok)});
var active=t||it||co||hw.value||hk.value||hf.value;
var h='';
if(active){
 var seenC={};
 D.forEach(function(d){if(!d._ok)return;d.c.forEach(function(c){var show=false;
  if(co)show=c[0]===co;else if(t&&c[0].toLowerCase().indexOf(t)>-1)show=true;
  if(show&&(!hf.value||c[2]))seenC[c[0]]=1})});
 var cl=Object.keys(seenC).sort();
 if(cl.length){h+='<h3>Conditions</h3>';cl.forEach(function(n){var items=CM[n].i.filter(function(x){var d=D.filter(function(y){return y.n===x})[0];return itemOk(d)});
  h+='<div class="bxbox'+(CM[n].f?' warn':'')+'"><strong>'+esc(n)+'</strong>'+(CM[n].f?' (can be fatal if untreated)':'')+'<br>Treated by: '+items.map(function(x){return'<button type="button" class="btn small" data-pick="'+esc(x)+'" style="margin:2px 4px 2px 0">'+esc(x)+'</button>'}).join('')+'</div>'})}
 var il=D.filter(function(d){return d._ok&&(it?d.n===it:(d._nameHit||(!t&&(hw.value||hk.value||hf.value)&&false)))});
 if(il.length){h+='<h3>Items</h3>';il.forEach(function(d){h+='<div class="bxbox note"><strong>'+esc(d.n)+'</strong> ('+esc(d.w)+(d.k&&d.k!=='?'?', '+esc(d.k):'')+')<br>Treats: '+(d.c.length?d.c.map(function(c){return esc(c[0])+(c[1]?' ('+esc(c[1])+')':'')+(c[2]?' (fatal)':'')}).join(', '):'no conditions listed')+'</div>'})}
}
res.innerHTML=h;
cnt.textContent=active?(shown+' of '+D.length+' items match'+(shown?'':'. Nothing found. Try one word, such as "burn", or press Clear.')):'';
}
[q,hi,hc,hw,hk,hf].forEach(function(e){e.addEventListener(e===q?'input':'change',run)});
$('hclr').addEventListener('click',function(){q.value='';hi.value='';hc.value='';hw.value='';hk.value='';hf.value='';run()});
res.addEventListener('click',function(e){var b=e.target.closest('[data-pick]');if(b){hi.value=b.getAttribute('data-pick');run();window.scrollTo({top:$('hf').offsetTop-20,behavior:'smooth'})}});
run()})();

  }
})();
