(() => {
  const storageKey = 'ak-spanish-class-theme';
  const systemTheme = window.matchMedia('(prefers-color-scheme: dark)');
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const root = document.documentElement;
  const icons = {
    light: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M4.93 4.93l1.42 1.42m11.3 11.3 1.42 1.42m0-14.14-1.42 1.42M6.35 17.65l-1.42 1.42"/>',
    dark: '<path d="M20.9 13.35A9 9 0 0 1 10.65 3.1 9 9 0 1 0 20.9 13.35Z"/>',
  };
  let preference;

  function readPreference() {
    try {
      const saved = localStorage.getItem(storageKey);
      return saved === 'dark' || saved === 'light' ? saved : undefined;
    } catch {
      return undefined;
    }
  }

  function applyTheme() {
    const theme = preference ?? (systemTheme.matches ? 'dark' : 'light');
    root.dataset.theme = theme;
    const button = document.querySelector('[data-theme-toggle]');
    if (button) updateToggle(button, theme);
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.content = theme === 'dark' ? '#171a17' : '#f8f3e9';
  }

  function updateToggle(button, theme) {
    const previous = button.dataset.mode;
    if (previous === theme) return;
    const spanish = root.lang.toLowerCase().startsWith('es');
    const action = theme === 'dark' ? (spanish ? 'Cambiar a modo claro' : 'Switch to light mode') : (spanish ? 'Cambiar a modo oscuro' : 'Switch to dark mode');
    button.setAttribute('aria-label', action);
    button.title = action;
    button.dataset.mode = theme;
    button.setAttribute('aria-pressed', String(theme === 'dark'));
    button.innerHTML = `<svg data-theme-icon="${theme === 'dark' ? 'moon' : 'sun'}" aria-hidden="true" focusable="false"
      width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor"
      stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${icons[theme]}</svg>`;

    if (previous && !reducedMotion.matches) {
      button.firstElementChild.animate?.([
        { opacity: 0, transform: 'rotate(-22deg) scale(.72)' },
        { opacity: 1, transform: 'rotate(0deg) scale(1)' },
      ], { duration: 220, easing: 'ease-out' });
    }
  }

  preference = readPreference();
  applyTheme();

  document.addEventListener('DOMContentLoaded', () => {
    const button = document.querySelector('[data-theme-toggle]');
    if (!button) return;
    applyTheme();
    button.hidden = false;
    button.addEventListener('click', () => {
      preference = root.dataset.theme === 'dark' ? 'light' : 'dark';
      try {
        localStorage.setItem(storageKey, preference);
      } catch {
        // The current page can still change theme when storage is unavailable.
      }
      applyTheme();
    });
  });
  systemTheme.addEventListener('change', applyTheme);
  window.addEventListener('storage', (event) => {
    if (event.key === storageKey || event.key === null) {
      preference = readPreference();
      applyTheme();
    }
  });
})();

/* Decorative enhancements: no external requests, no changes to student data. */
document.addEventListener('DOMContentLoaded', () => {
  const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const flips = new WeakMap();
  document.addEventListener('click', event => {
    const card = event.target.closest?.('.flash-stage, #fc-flip');
    if (!card || motion.matches || !card.animate || card.disabled) return;
    flips.get(card)?.cancel();
    flips.set(card, card.animate([
      {transform:'perspective(800px) rotateY(-16deg)',opacity:.72},
      {transform:'perspective(800px) rotateY(0deg)',opacity:1}
    ],{duration:220,easing:'ease-out'}));
  });
  motion.addEventListener?.('change', () => {
    if(motion.matches) document.querySelectorAll('.flash-stage,#fc-flip').forEach(card=>flips.get(card)?.cancel());
  });
  const note = document.getElementById('culture-note');
  if (!note) return;
  const date = new Date(), month = date.getMonth()+1, day = date.getDate();
  const events = [
    [1,5,6,'Día de Reyes','In Spain and many Latin American communities, January 6 is associated with the Three Kings. Traditions vary by region.'],
    [4,23,23,'Día del Libro','April 23 celebrates books and reading. Try reading a short Spanish story today.'],
    [9,15,16,'Independence in Central America and Mexico','Several Central American countries celebrate independence on September 15; Mexico celebrates on September 16.'],
    [11,1,2,'Día de Muertos','In Mexico, many families remember loved ones through ofrendas, flowers and other local traditions.'],
    [12,16,24,'Las Posadas','In Mexico and some other communities, Las Posadas are celebrated in the days leading up to Christmas.']
  ];
  const item=events.find(([m,a,b])=>m===month && day>=a && day<=b);
  if(item){
    document.getElementById('culture-title').textContent=item[3];
    document.getElementById('culture-copy').textContent=item[4];
    note.hidden=false;
  }
});

/* Akito V4: isolated local assistant; enabled only on verified student pages. */
(() => {
  'use strict';
  if (window.top !== window || !document.currentScript) return;
  const root = new URL('.',document.currentScript.src);
  const relative = location.pathname.startsWith(root.pathname) ? location.pathname.slice(root.pathname.length) : null;
  const pages = {'':'home','index.html':'home','aula-1.html':'book','class-slides.html':'slides','vocabulary.html':'vocabulary','review.html':'resources','practice.html':'practicepage','language-lab.html':'lab','dictionary/':'dictionary','dictionary/index.html':'dictionary','dictionary/phonetics.html':'dictionary','arcade.html':'arcade','contact.html':'contact'};
  if(relative===null || !Object.prototype.hasOwnProperty.call(pages,relative))return;
  const destinations={home:['index.html','Home'],bulletin:['index.html#weekly-board','Weekly Bulletin'],vocabulary:['vocabulary.html','Vocabulary Sheets'],lab:['language-lab.html','Language Lab'],audio:['aula-1.html','Aula 1 audio and unit index'],book:['aula-1.html','Aula 1'],slides:['class-slides.html','Class Slides'],resources:['review.html','Review Materials'],practicepage:['practice.html','Extra Practice'],dictionary:['dictionary/index.html','Dictionary'],arcade:['arcade.html','Arcade'],contact:['contact.html','Contact Me']};
  const allowed=k=>typeof k==='string'&&Object.prototype.hasOwnProperty.call(destinations,k);
  function init(){
    if(document.getElementById('akito-frame'))return;
    const frame=document.createElement('iframe');
    frame.id='akito-frame';frame.title='Akito — Spanish class assistant';frame.setAttribute('translate','no');frame.className='notranslate';frame.referrerPolicy='no-referrer';
    frame.src=new URL('akito/assistant.html#page='+encodeURIComponent(pages[relative]),root).href;
    frame.style.cssText='position:fixed;right:0;bottom:52px;border:0;background:transparent;z-index:1200;display:block;max-width:100vw;max-height:100dvh;overflow:hidden;color-scheme:normal;';
    let expanded=false,ready=false,guide=null,highlight=null,oldOutline='',oldOffset='',guideTimer=0,highlightTimer=0;
    const motion=matchMedia('(prefers-reduced-motion: reduce)');
    function appearance(){if(ready)frame.contentWindow?.postMessage({channel:'akito-host',type:'appearance',dark:document.documentElement.dataset.theme==='dark',mobile:innerWidth<=650},location.origin)}
    function resize(){const mobile=innerWidth<=650,viewH=window.visualViewport?.height||innerHeight;frame.style.width=(expanded?Math.min(460,innerWidth):mobile?90:118)+'px';frame.style.height=(expanded?Math.min(680,Math.max(180,viewH-12)):mobile?102:134)+'px';frame.style.bottom=(expanded?0:mobile?64:52)+'px';appearance()}
    function clearHighlight(){clearTimeout(highlightTimer);if(highlight){highlight.style.outline=oldOutline;highlight.style.outlineOffset=oldOffset;highlight=null}}
    function clearGuide(){clearTimeout(guideTimer);clearHighlight();guide?.remove();guide=null}
    function urlFor(k){return new URL(destinations[k][0],root)}
    function samePage(u){const norm=p=>p.endsWith('/')?p+'index.html':p;return norm(u.pathname)===norm(location.pathname)}
    function navigate(k){if(!allowed(k))return;const u=urlFor(k);clearGuide();if(samePage(u)&&u.hash){const node=document.getElementById(u.hash.slice(1));if(node){node.scrollIntoView({behavior:motion.matches?'auto':'smooth',block:'start'});history.replaceState(null,'',u.hash);return}}location.assign(u.href)}
    function guideTo(k){
      if(!allowed(k))return;
      clearGuide();const u=urlFor(k);
      let el=samePage(u)&&u.hash?document.getElementById(u.hash.slice(1)):null;
      if(!el)el=[...document.querySelectorAll('main a[href],nav a[href]')].find(a=>{try{return new URL(a.href).pathname===u.pathname}catch{return false}});
      if(el){highlight=el;oldOutline=el.style.outline;oldOffset=el.style.outlineOffset;el.style.outline='3px solid #e8ad38';el.style.outlineOffset='4px';el.scrollIntoView({behavior:motion.matches?'auto':'smooth',block:'center',inline:'nearest'});highlightTimer=setTimeout(clearHighlight,12000)}
      guide=document.createElement('aside');guide.setAttribute('role','region');guide.setAttribute('aria-label','Akito guided navigation');guide.setAttribute('translate','no');
      guide.style.cssText='position:fixed;left:12px;bottom:14px;max-width:calc(100vw - 28px);width:310px;box-sizing:border-box;padding:14px;z-index:1201;background:#fff5de;color:#282137;border:2px solid #77669a;border-radius:8px;box-shadow:4px 4px #302840;font:14px/1.45 Arial,sans-serif;';
      const title=document.createElement('strong');title.textContent='Akito · '+destinations[k][1];const msg=document.createElement('p');msg.style.margin='8px 0';msg.textContent=el?'¡Aquí está! I highlighted the relevant link or section.':'Open the class section using the button below.';
      const go=document.createElement('button'),dismiss=document.createElement('button');go.type=dismiss.type='button';go.textContent='Open section';dismiss.textContent='Dismiss';for(const b of [go,dismiss])b.style.cssText='font:inherit;cursor:pointer;padding:7px 10px;border:1px solid #77669a;border-radius:4px;background:white;color:#302840;margin-right:5px;';go.onclick=()=>navigate(k);dismiss.onclick=clearGuide;guide.append(title,msg,go,dismiss);document.body.append(guide);go.focus({preventScroll:true});guideTimer=setTimeout(clearGuide,30000)
    }
    window.addEventListener('message',event=>{
      if(event.origin!==location.origin||event.source!==frame.contentWindow||event.data?.channel!=='akito-v4')return;
      const d=event.data;
      if(d.type==='ready'){ready=true;expanded=false;resize()}
      else if(d.type==='resize'&&typeof d.expanded==='boolean'){expanded=d.expanded;resize()}
      else if(d.type==='navigate'&&allowed(d.destination))navigate(d.destination);
      else if(d.type==='guide'&&allowed(d.destination))guideTo(d.destination);
      else if(d.type==='dismiss-guide')clearGuide()
    });
    frame.addEventListener('load',()=>{ready=true;appearance()});
    window.addEventListener('resize',resize,{passive:true});window.visualViewport?.addEventListener('resize',resize,{passive:true});
    new MutationObserver(appearance).observe(document.documentElement,{attributes:true,attributeFilter:['data-theme']});
    document.addEventListener('keydown',e=>{if(e.key==='Escape'&&guide)clearGuide()});
    resize();document.body.append(frame)
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init,{once:true});else init();
})();
