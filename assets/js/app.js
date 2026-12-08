/* Utatane-Space — static GitHub Pages build.
   Entry behaviour reproduces the white knock-door prototype exactly:
   3 knocks, dots, voice lines, real MP3s, left-hinge swing, sparkle. */
(function(){
'use strict';
var $ = function(s, r){ return (r||document).querySelector(s); };
var $$ = function(s, r){ return Array.prototype.slice.call((r||document).querySelectorAll(s)); };

/* ---------- data ---------- */
var CHARACTERS = [], SITE = null, DISTRIBUTED = [];
var TAG_EN = {'人間':'Human','猫獣人':'Cat Beastman','犬獣人':'Dog Beastman','狐獣人':'Fox Beastman','虎獣人':'Tiger Beastman','蛸獣人':'Octopus Beastman','zetaプロットキャラ':'Zeta Plot Characters'};
var ALL_TAGS = ['人間','猫獣人','犬獣人','狐獣人','虎獣人','蛸獣人','zetaプロットキャラ'];

function loadJSON(path){
  return fetch(path).then(function(r){
    if(!r.ok) throw new Error('failed to load '+path);
    return r.json();
  });
}
function esc(s){
  return String(s==null?'':s).replace(/&/g,'&amp;').replace(/</g,'&lt;')
    .replace(/>/g,'&gt;').replace(/"/g,'&quot;');
}
function byId(id){ for(var i=0;i<CHARACTERS.length;i++) if(CHARACTERS[i].id===id) return CHARACTERS[i]; return null; }
function charIndex(id){ for(var i=0;i<CHARACTERS.length;i++) if(CHARACTERS[i].id===id) return i; return -1; }
function tagCount(t){ var n=0; CHARACTERS.forEach(function(c){ if(c.tags.indexOf(t)>=0) n++; }); return n; }

/* ---------- sounds ---------- */
var soundOn = true;
var knockAudio = new Audio('assets/sounds/knock.mp3');
var openAudio = new Audio('assets/sounds/door-open.mp3');
var closeAudio = new Audio('assets/sounds/door-close.mp3');
[knockAudio, openAudio, closeAudio].forEach(function(a){ a.preload='auto'; });
function playClip(a){
  if(!soundOn) return;
  try{ a.currentTime = 0; var p = a.play(); if(p && p.catch) p.catch(function(){}); }catch(e){}
}
function setSound(on){
  soundOn = on;
  var b = $('#soundToggle');
  if(b){ b.textContent = on ? '音：オン' : '音：オフ'; b.setAttribute('aria-pressed', String(on)); }
  try{ localStorage.setItem('utatane-sound', on ? 'on' : 'off'); }catch(e){}
  if(on) playClip(knockAudio);
}

/* ---------- sparkle (everywhere except buttons/links/inputs) ---------- */
document.addEventListener('pointerdown', function(e){
  if(e.target.closest('a, input, textarea, select, label, [data-no-sparkle]')) return;
  if(e.target.closest('button') && !e.target.closest('#doorBtn')) return;
  var img = document.createElement('img');
  img.className = 'sparkle';
  img.src = 'assets/rose/sparkle.png';
  img.alt = '';
  img.style.left = e.clientX + 'px';
  img.style.top = e.clientY + 'px';
  document.body.appendChild(img);
  setTimeout(function(){ img.remove(); }, 700);
});

/* ---------- entry: knock door ---------- */
var LINES = [
  '…………',
  '……Oh my, a guest?<br>The door opens at the third knock.',
  'How lovely — welcome in.<br>The room is yours to wander.'
];
var knocks = 0, busy = false, opened = false, closing = false, unlocked = false;
var reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

function showVoice(n){
  var v = $('#voice');
  v.classList.remove('show');
  setTimeout(function(){
    v.innerHTML = LINES[n];
    v.classList.add('show');
  }, reduced ? 60 : 260);
}
function lightDot(n){
  var dots = $$('#dots i');
  if(dots[n]) dots[n].classList.add('lit');
}
function clearDoorFx(){
  $$('.door-fx').forEach(function(el){ el.remove(); });
}
function spawnDoorFx(e, door){
  var r = door.getBoundingClientRect();
  var x = e.clientX - r.left, y = e.clientY - r.top;
  var ring = document.createElement('span');
  ring.className = 'door-fx ring';
  ring.style.left = x+'px'; ring.style.top = y+'px';
  door.parentNode.appendChild(ring);
  var rib = document.createElement('img');
  rib.className = 'door-fx ribbon';
  rib.src = 'assets/rose/ribbon-black.png'; rib.alt = '';
  rib.style.left = x+'px'; rib.style.top = y+'px';
  door.parentNode.appendChild(rib);
  setTimeout(function(){ ring.remove(); rib.remove(); }, 750);
}
function knock(e){
  if(busy || opened) return;
  if(!unlocked){
    unlocked = true;
    // unlock iOS audio: play open/close once silently, then restore
    [openAudio, closeAudio].forEach(function(a){
      try{ a.volume = 0; var p = a.play(); if(p && p.catch) p.catch(function(){}); a.pause(); a.currentTime = 0; a.volume = 1; }catch(err){}
    });
  }
  clearDoorFx();
  knocks++;
  playClip(knockAudio);
  var door = $('#doorBtn');
  door.classList.remove('shake'); void door.offsetWidth; door.classList.add('shake');
  lightDot(knocks-1);
  showVoice(knocks-1);
  if(knocks < 3 && e && e.clientX) spawnDoorFx(e, door);
  if(knocks >= 3){
    busy = true;
    door.setAttribute('aria-label','扉が開きます');
    setTimeout(function(){ playClip(openAudio); }, reduced ? 150 : 700);
    setTimeout(function(){ door.classList.add('open'); }, reduced ? 450 : 1500);
    setTimeout(enterRoom, reduced ? 800 : 3500);
  }
}
function enterRoom(){
  if(opened) return;
  opened = true;
  var entry = $('#entry'), room = $('#room');
  entry.style.transition = 'opacity .9s ease';
  entry.style.opacity = '0';
  setTimeout(function(){
    entry.style.display = 'none';
    room.classList.add('show');
    room.style.opacity = '0';
    room.style.transition = 'opacity 1.1s ease';
    requestAnimationFrame(function(){ room.style.opacity = '1'; });
    try{ sessionStorage.setItem('utatane-entered','1'); }catch(e){}
    route();
    window.scrollTo(0,0);
  }, reduced ? 200 : 900);
}
function skipEntry(){ clearDoorFx(); enterRoom(); }
function closeRoom(){
  if(closing) return;
  closing = true;
  playClip(closeAudio);
  var room = $('#room'), entry = $('#entry');
  room.style.transition = 'opacity .6s ease';
  room.style.opacity = '0';
  setTimeout(function(){
    room.classList.remove('show');
    room.style.opacity = '';
    room.style.transition = '';
    knocks = 0; busy = false; opened = false; closing = false;
    $$('#dots i').forEach(function(d){ d.classList.remove('lit'); });
    var v = $('#voice'); v.classList.remove('show'); v.innerHTML = '';
    var door = $('#doorBtn');
    door.classList.remove('open','shake');
    door.setAttribute('aria-label','扉をノックする');
    clearDoorFx();
    entry.style.display = '';
    entry.style.transition = 'opacity .6s ease';
    entry.style.opacity = '0';
    requestAnimationFrame(function(){ entry.style.opacity = '1'; });
    try{ sessionStorage.removeItem('utatane-entered'); }catch(e){}
    window.scrollTo(0,0);
    setTimeout(function(){ entry.style.transition=''; }, 700);
  }, reduced ? 200 : 600);
}

/* ---------- copy ---------- */
function copyText(text, btn){
  function done(){
    if(!btn) return;
    var old = btn.textContent;
    btn.textContent = 'コピーしました ✓';
    setTimeout(function(){ btn.textContent = old; }, 1600);
  }
  if(navigator.clipboard && navigator.clipboard.writeText){
    navigator.clipboard.writeText(text).then(done, function(){ fallbackCopy(text, done); });
  } else fallbackCopy(text, done);
}
function fallbackCopy(text, done){
  var ta = document.createElement('textarea');
  ta.value = text; ta.style.position='fixed'; ta.style.opacity='0';
  document.body.appendChild(ta); ta.select();
  try{ document.execCommand('copy'); }catch(e){}
  ta.remove(); if(done) done();
}

/* ---------- views ---------- */
var promptsState = { q:'', tags:[], openCard:null };

function tagChipsHTML(c, link){
  return (c.tags||[]).map(function(t){
    var label = esc(t)+' / '+esc(TAG_EN[t]||t);
    if(link) return '<a class="tagchip" href="#/prompts?tag='+encodeURIComponent(t)+'">'+label+'</a>';
    return '<span class="tagchip">'+label+'</span>';
  }).join('');
}
function variantLabel(v){ return v.label; }
function readingSlot(c){ return (c.reading && c.reading !== c.name) ? c.reading : ''; }

function renderWall(){
  var el = $('#view-wall');
  var html = '<h3>Character List</h3>'
    + '<p class="sub">Thirty-one portraits line the wall.<br>Tap a frame to open that character\'s profile.<br>'
    + '<span class="sub-en">31 Characters</span></p>'
    + '<div class="wall">';
  CHARACTERS.forEach(function(c){
    html += '<figure class="frame-card"><a href="#/ch/'+c.id+'">'
      + '<img src="'+(c.specimen ? 'assets/specimens/'+esc(c.specimen) : 'assets/characters/'+esc(c.image))+'" alt="'+esc(c.name)+'" loading="lazy">'
      + '<figcaption><div class="nm">'+esc(c.name)+'</div>'
      + '<div class="rd-line">'+esc(readingSlot(c))+'</div>'
      + '<div class="rd-line">'+esc(c.romaji||'')+'</div>'
      + '<div class="tg">'+tagChipsHTML(c,false)+'</div></figcaption></a></figure>';
  });
  html += '</div>'
    + '<div class="paintings">'
    + '<figure><img src="assets/paintings/rococo-dress-1.jpg" alt="" loading="lazy"></figure>'
    + '<figure><img src="assets/paintings/rococo-dress-2.jpg" alt="" loading="lazy"></figure>'
    + '</div>'
    + '<div class="wall-links">'
    + '<a class="btn" href="#/profile">Profile</a>'
    + '<a class="btn" href="#/prompts">View All Prompts</a>'
    + '<a class="btn" href="#/distributed">Distributed on X</a>'
    + '</div>';
  el.innerHTML = html;
}

function renderCharacter(id){
  var el = $('#view-ch'), c = byId(id);
  if(!c){ el.innerHTML = '<p class="empty">その標本は見つかりませんでした。</p>'; return; }
  var i = charIndex(id);
  var prev = CHARACTERS[(i-1+CHARACTERS.length)%CHARACTERS.length];
  var next = CHARACTERS[(i+1)%CHARACTERS.length];
  var html = '<div class="ch-detail"><figure class="ch-portrait">'
    + '<img src="assets/characters/'+esc(c.image)+'" alt="'+esc(c.name)+'">'
    + '<img class="corner tl" src="assets/dividers/corner-rococo.png" alt="" aria-hidden="true">'
    + '<img class="corner tr" src="assets/dividers/corner-rococo.png" alt="" aria-hidden="true">'
    + '<img class="corner bl" src="assets/dividers/corner-rococo.png" alt="" aria-hidden="true">'
    + '<img class="corner br" src="assets/dividers/corner-rococo.png" alt="" aria-hidden="true">'
    + '<figcaption>'+esc(c.name)+(c.reading && c.reading !== c.name ? ' ／ '+esc(c.reading) : '')+'</figcaption></figure>'
    + '<div class="ch-info"><h4>'+esc(c.name)+'</h4>'
    + '<div class="rd-line">'+esc(readingSlot(c))+'</div>'
    + '<div class="rd-line">'+esc(c.romaji||'')+'</div>'
    + '<div class="tg">'+tagChipsHTML(c,true)+'</div>'
    + '<dl class="spec">'
    + '<dt>種族 / SPECIES</dt><dd>'+esc(c.kind||'—')+'</dd>'
    + (c.age ? '<dt>年齢 / AGE</dt><dd>'+esc(c.age)+'</dd>' : '')
    + (c.height ? '<dt>身長 / HEIGHT</dt><dd>'+esc(c.height)+'</dd>' : '')
    + '</dl>'
    + '<p class="intro">'+esc(c.intro)+'</p>'
    + '<div class="actions" style="display:flex;gap:.5rem;flex-wrap:wrap;margin:.8rem 0">'
    + '<a class="btn gold" href="#/prompts?ch='+c.id+'">View Prompt</a>'
    + '<button class="btn" data-copy-variant="0">Copy Prompt — With Outfit</button>'
    + (c.variants.length>1 ? '<button class="btn" data-copy-variant="1">Copy Prompt — '+esc(c.variants[1].label)+'</button>' : '')
    + '</div>'
    + '<div class="prompt-tabs" role="tablist">'
    + c.variants.map(function(v,vi){
        return '<button class="ctl" role="tab" data-variant="'+vi+'" aria-pressed="'+(vi===0)+'">'+esc(v.label)+'</button>';
      }).join('')
    + '</div><div id="chPromptBox"></div>'
    + (c.negative ? '<p class="neg-note">Negative prompt あり — プロンプト一覧で確認できます。</p>' : '')
    + '</div></div>'
    + '<div class="pager"><a href="#/ch/'+prev.id+'">← '+esc(prev.name)+'</a>'
    + '<a href="#/ch/'+next.id+'">'+esc(next.name)+' →</a></div>';
  el.innerHTML = html;
  showVariant(c, 0);
  $$('#view-ch [data-variant]').forEach(function(b){
    b.addEventListener('click', function(){
      $$('#view-ch [data-variant]').forEach(function(x){ x.setAttribute('aria-pressed','false'); });
      b.setAttribute('aria-pressed','true');
      showVariant(c, parseInt(b.getAttribute('data-variant'),10));
    });
  });
  $$('#view-ch [data-copy-variant]').forEach(function(b){
    b.addEventListener('click', function(){
      var v = c.variants[parseInt(b.getAttribute('data-copy-variant'),10)];
      copyText(v.text, b);
    });
  });
}
function showVariant(c, vi){
  var v = c.variants[vi], box = $('#chPromptBox');
  if(!box || !v) return;
  var img = v.image ? '<p><img src="assets/characters/'+esc(v.image)+'" alt="'+esc(c.name)+' '+esc(v.label)+'" style="max-width:280px"></p>' : '';
  box.innerHTML = '<div class="prompt-box"><p class="prompt-label">'+esc(v.label)+' — PROMPT</p>'
    + img + '<pre>'+esc(v.text)+'</pre>'
    + '<div class="copy-row"><button class="btn gold" id="chCopyBtn">Copy Prompt</button></div></div>';
  $('#chCopyBtn').addEventListener('click', function(){ copyText(v.text, this); });
}

function matchCharacter(c, q){
  if(!q) return true;
  q = q.toLowerCase();
  var hay = [c.name, c.reading, c.romaji, c.kind, c.intro]
    .concat(c.tags, (TAG_EN ? c.tags.map(function(t){ return TAG_EN[t]||''; }) : []))
    .concat(c.variants.map(function(v){ return v.text; }))
    .concat([c.negative||'']).join('\n').toLowerCase();
  return q.split(/\s+/).every(function(w){ return w === '' || hay.indexOf(w) >= 0; });
}
function renderPrompts(){
  var el = $('#view-prompts');
  var q = promptsState.q, tags = promptsState.tags;
  var list = CHARACTERS.filter(function(c){
    return tags.every(function(t){ return c.tags.indexOf(t) >= 0; }) && matchCharacter(c, q);
  });
  var html = '<h3>Prompts</h3>'
    + '<p class="sub">Search by name or keyword. Select multiple tags to show only the characters that have all of them.<br>'
    + '<span class="sub-en">Multiple tags are combined with AND.</span></p>'
    + '<div class="search-row"><input type="search" id="promptSearch" placeholder="Search by name, reading, or keyword" value="'+esc(q)+'" aria-label="Search prompts">'
    + (q || tags.length ? '<button class="ctl" id="clearFilters">Clear filters</button>' : '')
    + '</div>'
    + '<div class="tag-row">'
    + ALL_TAGS.map(function(t){
        return '<button class="tagchip'+(tags.indexOf(t)>=0?' on':'')+'" data-tag="'+esc(t)+'" aria-pressed="'+(tags.indexOf(t)>=0)+'">'
          + esc(t)+' / '+esc(TAG_EN[t]||t)+' <small>'+tagCount(t)+'</small></button>';
      }).join('')
    + '</div>'
    + '<p class="result-line">Showing <strong>'+list.length+'</strong> / 31 characters</p>';
  if(!list.length){
    html += '<p class="empty">No characters match your filters. Try a different keyword or tag.</p>';
  }
  list.forEach(function(c){
    var open = promptsState.openCard === c.id;
    html += '<article class="prompt-card" data-ch="'+c.id+'">'
      + '<a href="#/ch/'+c.id+'"><img src="assets/characters/'+esc(c.image)+'" alt="'+esc(c.name)+'" loading="lazy"></a>'
      + '<div><h5>'+esc(c.name)+'</h5>'
      + '<div class="rd-line">'+esc(readingSlot(c))+'</div>'
    + '<div class="rd-line">'+esc(c.romaji||'')+'</div>'
      + '<div class="tg">'+tagChipsHTML(c,true)+'</div>'
      + '<div class="actions"><a class="btn" href="#/ch/'+c.id+'">Profile →</a>'
      + '<button class="btn" data-toggle="'+c.id+'">'+(open ? 'Hide Prompt' : 'Show Prompt')+'</button></div>'
      + '</div>'
      + (open ? '<div class="prompt-body">'+promptBlocksHTML(c)+'</div>' : '')
      + '</article>';
  });
  el.innerHTML = html;
  var input = $('#promptSearch');
  input.addEventListener('input', function(){ promptsState.q = input.value; renderPromptsKeepFocus(); });
  var clear = $('#clearFilters');
  if(clear) clear.addEventListener('click', function(){ promptsState.q=''; promptsState.tags=[]; promptsState.openCard=null; renderPrompts(); });
  $$('#view-prompts [data-tag]').forEach(function(b){
    b.addEventListener('click', function(){
      var t = b.getAttribute('data-tag');
      var ix = promptsState.tags.indexOf(t);
      if(ix >= 0) promptsState.tags.splice(ix,1); else promptsState.tags.push(t);
      renderPrompts();
    });
  });
  $$('#view-prompts [data-toggle]').forEach(function(b){
    b.addEventListener('click', function(){
      var id = parseInt(b.getAttribute('data-toggle'),10);
      promptsState.openCard = (promptsState.openCard === id) ? null : id;
      renderPrompts();
      var card = $('#view-prompts [data-ch="'+id+'"]');
      if(card && promptsState.openCard === id) card.scrollIntoView({block:'nearest'});
    });
  });
  bindCopyButtons(el);
}
function renderPromptsKeepFocus(){
  var pos = 0, val = '';
  var old = $('#promptSearch');
  if(old){ pos = old.selectionStart; val = old.value; }
  renderPrompts();
  var input = $('#promptSearch');
  if(input){ input.focus(); input.setSelectionRange(pos, pos); }
}
function promptBlocksHTML(c){
  var html = '';
  c.variants.forEach(function(v, vi){
    html += '<div class="prompt-box"><p class="prompt-label">'+esc(v.label)+' — PROMPT</p>'
      + '<pre>'+esc(v.text)+'</pre>'
      + '<div class="copy-row"><button class="btn" data-copy-ch="'+c.id+'" data-copy-vi="'+vi+'">Copy Prompt</button></div></div>';
  });
  if(c.negative){
    html += '<div class="prompt-box"><p class="prompt-label">NEGATIVE PROMPT</p>'
      + '<pre>'+esc(c.negative)+'</pre>'
      + '<div class="copy-row"><button class="btn" data-copy-neg="'+c.id+'">Copy Negative Prompt</button></div></div>';
  }
  return html;
}
function bindCopyButtons(root){
  $$('[data-copy-ch]', root).forEach(function(b){
    b.addEventListener('click', function(){
      var c = byId(parseInt(b.getAttribute('data-copy-ch'),10));
      var v = c.variants[parseInt(b.getAttribute('data-copy-vi'),10)];
      copyText(v.text, b);
    });
  });
  $$('[data-copy-neg]', root).forEach(function(b){
    b.addEventListener('click', function(){
      var c = byId(parseInt(b.getAttribute('data-copy-neg'),10));
      copyText(c.negative, b);
    });
  });
}

function renderProfile(){
  var el = $('#view-profile');
  var p = SITE.profile;
  var html = '<h3>Profile</h3>'
    + '<p class="sub"><span class="sub-en">The keeper of this room.</span></p>'
    + '<div class="lace-band" aria-hidden="true"></div>'
    + '<div class="profile-panels"><div class="panel"><h4>'+esc(p.heading)+'</h4>'
    + p.lines.map(function(l){ return '<p>'+esc(l)+'</p>'; }).join('')
    + '</div><div class="panel"><h4>'+esc(p.favouritesHeading)+'</h4><ul class="fav-list">'
    + p.favourites.map(function(f){
        return '<li><b>⟡ '+esc(f.name)+'</b><br><span class="note">'+esc(f.note)+'</span></li>';
      }).join('')
    + '</ul><p style="text-align:center;margin-top:.8rem">'+esc(p.favouritesTail)+'</p></div></div>'
    + '<div class="ext-links">'
    + '<a class="btn" href="'+esc(SITE.xUrl)+'" target="_blank" rel="noopener">X '+esc(SITE.xHandle)+'</a>'
    + '<a class="btn" href="'+esc(SITE.zetaUrl)+'" target="_blank" rel="noopener">zeta '+esc(SITE.zetaHandle)+'</a>'
    + '</div>'
    + '<img class="divider" src="assets/dividers/flourish-stars.png" alt="" loading="lazy">';
  el.innerHTML = html;
}

function renderDistributed(){
  var el = $('#view-distributed');
  var html = '<h3>Distributed on X</h3>'
    + '<p class="sub">Prompts I have distributed on X (Twitter). Free to use.<br>'
    + '<span class="sub-en">Full prompt + copy button on each card.</span></p><div class="dist-grid">';
  DISTRIBUTED.forEach(function(d, di){
    html += '<article class="dist-card"><h5>'+esc(d.emoji)+' '+esc(d.title)+'</h5>'
      + (d.subtitle ? '<p class="sub2">'+esc(d.subtitle)+'</p>' : '')
      + '<div>'+(d.tags||[]).map(function(t){ return '<span class="tagchip">'+esc(t)+'</span>'; }).join('')+'</div>'
      + (d.image ? '<img src="assets/distributed/'+esc(d.image)+'" alt="'+esc(d.title)+'" loading="lazy">' : '')
      + (d.prompt
          ? '<div class="actions" style="display:flex;gap:.5rem;flex-wrap:wrap;margin-top:.5rem">'
            + '<button class="btn" data-dist-toggle="'+di+'">Show full prompt</button>'
            + '<button class="btn gold" data-dist-copy="'+di+'">Copy Prompt</button></div>'
            + '<div class="prompt-body" data-dist-body="'+di+'" hidden></div>'
          : '<p class="sub2" style="margin-top:.6rem">全文は X の投稿をご覧ください — <a href="'+esc(SITE.xUrl)+'" target="_blank" rel="noopener">X '+esc(SITE.xHandle)+'</a></p>')
      + '</article>';
  });
  html += '</div>';
  el.innerHTML = html;
  $$('#view-distributed [data-dist-toggle]').forEach(function(b){
    b.addEventListener('click', function(){
      var di = parseInt(b.getAttribute('data-dist-toggle'),10);
      var body = $('#view-distributed [data-dist-body="'+di+'"]');
      var d = DISTRIBUTED[di];
      if(body.hidden){
        body.innerHTML = '<div class="prompt-box"><p class="prompt-label">FULL PROMPT</p><pre>'+esc(d.prompt)+'</pre></div>';
        body.hidden = false; b.textContent = 'Hide full prompt';
      } else { body.hidden = true; body.innerHTML=''; b.textContent = 'Show full prompt'; }
    });
  });
  $$('#view-distributed [data-dist-copy]').forEach(function(b){
    b.addEventListener('click', function(){
      var d = DISTRIBUTED[parseInt(b.getAttribute('data-dist-copy'),10)];
      copyText(d.prompt, b);
    });
  });
}

/* ---------- routing ---------- */
function setActiveNav(view){
  $$('nav.main a[data-view]').forEach(function(a){
    a.classList.toggle('active', a.getAttribute('data-view') === view);
  });
}
function showView(name){
  $$('.view').forEach(function(v){ v.classList.remove('show'); });
  var el = $('#view-'+name);
  if(el) el.classList.add('show');
  setActiveNav(name);
}
function route(){
  if(!opened) return;
  if(!CHARACTERS.length){ setTimeout(route, 200); return; }
  var h = location.hash || '#/';
  var m;
  if((m = h.match(/^#\/ch\/(\d+)/))){
    renderCharacter(parseInt(m[1],10));
    showView('ch');
  } else if(h.indexOf('#/prompts') === 0){
    var qs = new URLSearchParams(h.split('?')[1] || '');
    var tag = qs.get('tag'), ch = qs.get('ch');
    if(tag && promptsState.tags.indexOf(tag) < 0) promptsState.tags = [tag];
    if(ch) promptsState.openCard = parseInt(ch,10);
    renderPrompts();
    showView('prompts');
  } else if(h.indexOf('#/distributed') === 0){
    renderDistributed(); showView('distributed');
  } else if(h.indexOf('#/characters') === 0){
    renderWall(); showView('wall');
  } else if(h.indexOf('#/profile') === 0){
    renderProfile(); showView('profile');
  } else {
    renderWall(); showView('wall');
  }
  window.scrollTo(0,0);
}
window.addEventListener('hashchange', route);

/* ---------- boot ---------- */
function boot(){
  try{
    var s = localStorage.getItem('utatane-sound');
    if(s === 'off') setSound(false); else setSound(true);
  }catch(e){ setSound(true); }
  $('#soundToggle').addEventListener('click', function(){ setSound(!soundOn); });
  $('#doorBtn').addEventListener('pointerdown', knock);
  $('#doorBtn').addEventListener('click', function(e){ if(e.detail === 0) knock(e); });
  $('#skipEntry').addEventListener('click', skipEntry);
  $$('[data-close-room]').forEach(function(b){
    b.addEventListener('pointerdown', closeRoom);
    b.addEventListener('click', function(e){ if(e.detail === 0) closeRoom(); });
  });
  loadJSON('data/characters.json').then(function(d){ CHARACTERS = d; return loadJSON('data/site.json'); })
    .then(function(d){ SITE = d; return loadJSON('data/distributed.json'); })
    .then(function(d){ DISTRIBUTED = d; })
    .catch(function(err){
      var el = $('#view-wall');
      if(el) el.innerHTML = '<p class="empty">データを読み込めませんでした。時間をおいて再度お試しください。</p>';
    })
    .then(function(){
      if(!SITE) return;
      renderWall();
      try{
        var deepLink = /^#\/(ch\/\d+|prompts|profile|distributed|characters)/.test(location.hash || '');
        if(deepLink || sessionStorage.getItem('utatane-entered') === '1'){
          var entry = $('#entry'), room = $('#room');
          entry.style.display = 'none';
          room.classList.add('show');
          opened = true;
          try{ sessionStorage.setItem('utatane-entered','1'); }catch(e){}
          route();
        }
      }catch(e){}
    });
}
document.addEventListener('DOMContentLoaded', boot);
})();
