/* Simple passcode screen for the public business license maker.
   Note: this site is static and public, so this only keeps casual visitors out.
   To change the passcode, replace HASH with the SHA-256 hex of the new passcode. */
(function(){
  var HASH='3919d585342f97c8938e50d345960833c12da22bf3df9de366929023f502eb92';
  var KEY='fg-license-unlocked';
  try{ if(sessionStorage.getItem(KEY)===HASH) return; }catch(e){}
  document.documentElement.classList.add('fg-locked');
  var css=document.createElement('style');
  css.textContent='html.fg-locked body>*:not(#fg-gate){display:none!important}'+
  '#fg-gate{position:fixed;inset:0;display:grid;place-items:center;padding:20px;background:linear-gradient(135deg,#1e6bff,#6a3fb8 70%,#c2338a);font:16px/1.5 Nunito,system-ui,sans-serif;z-index:99}'+
  '#fg-gate form{background:#fff;color:#141b33;border-radius:20px;padding:28px;max-width:380px;width:100%;box-shadow:0 20px 50px -20px #000}'+
  '#fg-gate h1{font:800 26px/1.1 "Baloo 2",system-ui,sans-serif;color:#1e6bff;margin:0 0 6px}'+
  '#fg-gate p{margin:0 0 14px;color:#56607a}'+
  '#fg-gate input{width:100%;box-sizing:border-box;font:16px Nunito,system-ui,sans-serif;padding:12px;border:1px solid #d6e0f5;border-radius:10px;margin-bottom:12px}'+
  '#fg-gate button{width:100%;font:800 16px Nunito,system-ui,sans-serif;background:#d42a83;color:#fff;border:0;border-radius:999px;padding:12px;cursor:pointer}'+
  '#fg-gate .err{color:#c0183f;min-height:1.5em;margin:8px 0 0}'+
  '#fg-gate a{color:#1e6bff}';
  document.head.appendChild(css);
  function hex(buf){return Array.prototype.map.call(new Uint8Array(buf),function(b){return ('0'+b.toString(16)).slice(-2)}).join('')}
  function show(){
    var g=document.createElement('div');g.id='fg-gate';
    g.innerHTML='<form><h1>Business license</h1><p>Enter the passcode you were given when your business was approved. Ask a Feels Good leader on Discord if you need it.</p>'+
      '<label for="fg-pass" style="font-weight:700">Passcode</label><input id="fg-pass" type="password" autocomplete="current-password" required>'+
      '<button type="submit">Unlock</button><p class="err" role="alert"></p><p><a href="/">← Back to the Feels Good site</a></p></form>';
    document.body.prepend(g);
    var f=g.querySelector('form'),i=g.querySelector('input'),e=g.querySelector('.err');i.focus();
    f.addEventListener('submit',function(ev){ev.preventDefault();
      crypto.subtle.digest('SHA-256',new TextEncoder().encode(i.value)).then(function(b){
        if(hex(b)===HASH){try{sessionStorage.setItem(KEY,HASH)}catch(x){}document.documentElement.classList.remove('fg-locked');g.remove();}
        else{e.textContent='That passcode isn\'t right. Try again.';i.select();}
      });
    });
  }
  if(document.body) show(); else document.addEventListener('DOMContentLoaded',show);
})();
