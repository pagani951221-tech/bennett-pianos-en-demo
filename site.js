// The page without the 3D: form, phone bar, header, and the four things a piano can be doing.
(()=>{const $=s=>document.querySelector(s),root=document.documentElement;
const WHY={'Out of tune':'The strings have slipped a little. Tuning brings each one back, and regular visits keep it there.','A key sticks':'A key that stays down is often a tight fit in its cloth or wood. It usually needs easing, not replacing.','A note keeps sounding':'The damper should drop back on the string when you let go. This one stays up.','It feels heavy':'Too much friction makes every key slower to go down and slower to come back. Regulation sets the touch again.'};
let pick='';const what=$('#what');
$('#sym').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;for(const x of $('#sym').children)x.setAttribute('aria-pressed',x==b);const t=b.textContent;$('#why').textContent=WHY[t];
  // only replace our own words, never what somebody typed
  if(!what.value.trim()||what.value.trim()==pick)what.value=t;pick=t;dispatchEvent(new CustomEvent('symptom',{detail:t}))});
$('#form').addEventListener('submit',e=>{e.preventDefault();const kind=$('[name=kind]:checked').value,v=s=>$(s).value.trim();
  const body=`Hello,\n\nPiano: ${kind}\nWhere: ${v('#town')||'(please add)'}\nLast tuned: ${v('#last')}\n\n${v('#what')||'(what is the piano doing?)'}\n\nThanks`;
  location.href='mailto:enquiries@bennettpianos.co.nz?subject='+encodeURIComponent('Piano enquiry')+'&body='+encodeURIComponent(body);$('#note').textContent='Check the message in your email app, then send it.'});
// somebody who scrolls at once: until the live piano is ready, words and stills walk through the story together
const early=()=>{if(root.classList.contains('live')||root.classList.contains('no3d'))return;const r=$('.show').getBoundingClientRect(),f=Math.min(1,Math.max(0,-r.top/(r.height-innerHeight)))*5.55,i=Math.min(5,Math.floor(f+.38));
  for(const n of['still','caps>li'])document.querySelectorAll('.'+n).forEach((e,k)=>e.classList.toggle('on',k==i));root.classList.toggle('busy',i==1||i>3)};addEventListener('scroll',early,{passive:true});early();
const show=$('.show'),head=()=>root.classList.toggle('done',root.classList.contains('no3d')?scrollY>40:show.getBoundingClientRect().bottom<90)&root.classList.toggle('below',show.getBoundingClientRect().bottom<innerHeight+8);addEventListener('scroll',head,{passive:true});head();
// phone: one button with the three numbers behind it; out of the way when the numbers are on screen, over a control, or while typing
const bar=$('#bar'),b=$('#barb'),l=$('#barl'),open=v=>{l.hidden=!v;b.setAttribute('aria-expanded',v)};b.addEventListener('click',()=>open(l.hidden));
addEventListener('keydown',e=>{if(e.key=='Escape'&&!l.hidden){open(false);b.focus()}});document.addEventListener('click',e=>{if(!bar.contains(e.target))open(false)});
const seen=new Set,vis=()=>{const off=[...seen].some(e=>e.id!='sym'||root.classList.contains('no3d'));bar.classList.toggle('off',off);if(off)open(false)};
const io=new IntersectionObserver(a=>{for(const e of a)seen[e.isIntersecting?'add':'delete'](e.target);vis()});[$('#ring'),$('#form'),$('#sym')].forEach(e=>io.observe(e)); // #sym only counts on the page without 3D, where it scrolls past the button
addEventListener('stop',e=>{seen[e.detail?'add':'delete']('story');vis()})})();
