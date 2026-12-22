/* Akito V5 — independent, cache-versioned student loader. No backend. */
(function(){
  'use strict';
  var script=document.currentScript || document.querySelector('script[data-akito-loader]');
  if(!script || window.__akitoV41) return;
  var root=new URL('.',script.src), relative=location.pathname.indexOf(root.pathname)===0?location.pathname.slice(root.pathname.length):null;
  var pages={'':'home','index.html':'home','study.html':'vocabulary','aula-1.html':'book','class-slides.html':'slides','vocabulary.html':'vocabulary','review.html':'resources','practice.html':'practicepage','language-lab.html':'lab','dictionary/':'dictionary','dictionary/index.html':'dictionary','dictionary/phonetics.html':'dictionary','arcade.html':'arcade','contact.html':'contact'};
  var own=function(o,k){return Object.prototype.hasOwnProperty.call(o,k)};
  if(relative===null||!own(pages,relative))return;
  window.__akitoV41=true;
  var current=pages[relative];
  var destinations={home:['index.html','Home'],bulletin:['index.html#weekly-board','Weekly Bulletin'],vocabulary:['vocabulary.html','Vocabulary Sheets'],lab:['language-lab.html','Language Lab'],audio:['aula-1.html','Aula 1 audio and unit index'],book:['aula-1.html','Aula 1'],slides:['class-slides.html','Class Slides'],resources:['review.html','Review Materials'],practicepage:['practice.html','Extra Practice'],dictionary:['dictionary/index.html','Dictionary'],arcade:['arcade.html','Arcade'],contact:['contact.html','Contact Me']};
  var allowed=function(k){return typeof k==='string'&&own(destinations,k)};
  var assistantURL=new URL('akito/assistant.html?v=5.9.1#page='+encodeURIComponent(current),root).href;
  function init(){
    if(document.getElementById('akito-frame'))return;
    var fallback=document.getElementById('akito-fallback');
    if(!fallback){
      fallback=document.createElement('a');fallback.id='akito-fallback';fallback.textContent='Akito · Help';fallback.className='notranslate';fallback.setAttribute('translate','no');fallback.setAttribute('aria-label','Open Akito class help');fallback.style.cssText='position:fixed;right:10px;bottom:64px;z-index:1202;padding:10px 13px;border:2px solid #77669a;border-radius:8px;background:#fff6e8;color:#302840;font:bold 14px Arial,sans-serif;text-decoration:none;box-shadow:3px 3px #302840;';document.body.appendChild(fallback);
    }
    fallback.href=assistantURL;
    var frame=document.createElement('iframe');
    frame.id='akito-frame';frame.title='Akito — Spanish class assistant';frame.setAttribute('translate','no');frame.className='notranslate';frame.setAttribute('referrerpolicy','no-referrer');
    frame.src=assistantURL;frame.style.cssText='position:fixed;right:0;bottom:52px;border:0;background:transparent;z-index:1200;display:block;visibility:hidden;max-width:100vw;max-height:100vh;max-height:100dvh;overflow:hidden;color-scheme:normal;';
    var launcher=document.querySelector('[data-ask-akito]');
    if(launcher){
      launcher.href=assistantURL;
      launcher.addEventListener('click',function(event){
        if(!ready||event.ctrlKey||event.metaKey||event.shiftKey||event.altKey)return;
        // Same-origin embed. A normal link still works if the assistant cannot load.
        var handle=frame.contentDocument&&frame.contentDocument.getElementById('peek');
        if(handle){event.preventDefault();handle.click();}
      });
    }
    var expanded=false,ready=false,guide=null,highlight=null,oldOutline='',oldOffset='',guideTimer=0,highlightTimer=0;
    var motion=window.matchMedia?matchMedia('(prefers-reduced-motion: reduce)'):{matches:false};
    function appearance(){if(ready&&frame.contentWindow)frame.contentWindow.postMessage({channel:'akito-host',type:'appearance',dark:document.documentElement.getAttribute('data-theme')==='dark',mobile:innerWidth<=650},location.origin)}
    function resize(){
      frame.dataset.collapsed=String(!expanded);
      if(launcher)launcher.setAttribute('aria-expanded',String(expanded));
      var mobile=innerWidth<=650,viewH=window.visualViewport&&window.visualViewport.height||innerHeight;frame.style.width=(expanded?Math.min(460,innerWidth):Math.min(118,innerWidth))+'px';frame.style.height=(expanded?Math.min(680,Math.max(180,viewH-12)):134)+'px';frame.style.bottom=(expanded?0:mobile?64:52)+'px';appearance()}
    function clearHighlight(){clearTimeout(highlightTimer);if(highlight){highlight.style.outline=oldOutline;highlight.style.outlineOffset=oldOffset;highlight=null}}
    function clearGuide(){clearTimeout(guideTimer);clearHighlight();if(guide&&guide.parentNode)guide.parentNode.removeChild(guide);guide=null}
    function urlFor(k){return new URL(destinations[k][0],root)}
    function norm(p){return p.charAt(p.length-1)==='/'?p+'index.html':p}
    function samePage(u){return norm(u.pathname)===norm(location.pathname)}
    function scrollToElement(el,block){try{el.scrollIntoView({behavior:motion.matches?'auto':'smooth',block:block,inline:'nearest'})}catch(e){el.scrollIntoView(true)}}
    function navigate(k){if(!allowed(k))return;var u=urlFor(k);clearGuide();if(samePage(u)&&u.hash){var node=document.getElementById(u.hash.slice(1));if(node){scrollToElement(node,'start');try{history.replaceState(null,'',u.hash)}catch(e){}return}}location.assign(u.href)}
    function guideTo(k){
      if(!allowed(k))return;
      clearGuide();var u=urlFor(k),el=samePage(u)&&u.hash?document.getElementById(u.hash.slice(1)):null;
      if(!el){var links=document.querySelectorAll('main a[href],nav a[href]');for(var i=0;i<links.length;i++){try{if(new URL(links[i].href).pathname===u.pathname){el=links[i];break}}catch(e){}}}
      if(el){highlight=el;oldOutline=el.style.outline;oldOffset=el.style.outlineOffset;el.style.outline='3px solid #e8ad38';el.style.outlineOffset='4px';scrollToElement(el,'center');highlightTimer=setTimeout(clearHighlight,12000)}
      guide=document.createElement('aside');guide.setAttribute('role','region');guide.setAttribute('aria-label','Akito guided navigation');guide.setAttribute('translate','no');
      guide.style.cssText='position:fixed;left:12px;bottom:calc(78px + env(safe-area-inset-bottom));max-width:calc(100vw - 28px);width:310px;box-sizing:border-box;padding:14px;z-index:1201;background:#fff5de;color:#282137;border:2px solid #77669a;border-radius:8px;box-shadow:4px 4px #302840;font:14px/1.45 Arial,sans-serif;';
      var title=document.createElement('strong'),msg=document.createElement('p'),go=document.createElement('button'),dismiss=document.createElement('button');title.textContent='Akito · '+destinations[k][1];msg.style.margin='8px 0';msg.textContent=el?'¡Aquí está! I highlighted the relevant link or section.':'Open the class section using the button below.';
      go.type=dismiss.type='button';go.textContent='Open section';dismiss.textContent='Dismiss';[go,dismiss].forEach(function(b){b.style.cssText='font:inherit;cursor:pointer;padding:7px 10px;border:1px solid #77669a;border-radius:4px;background:white;color:#302840;margin-right:5px;'});go.onclick=function(){navigate(k)};dismiss.onclick=clearGuide;[title,msg,go,dismiss].forEach(function(n){guide.appendChild(n)});document.body.appendChild(guide);go.focus();guideTimer=setTimeout(clearGuide,30000);
    }
    window.addEventListener('message',function(event){
      if(event.origin!==location.origin||event.source!==frame.contentWindow||!event.data||event.data.channel!=='akito-v4')return;
      var d=event.data;
      if(d.type==='ready'){ready=true;expanded=false;resize();frame.style.visibility='visible';fallback.style.display='none';frame.setAttribute('data-akito-ready','true')}
      else if(d.type==='resize'&&ready&&typeof d.expanded==='boolean'){expanded=d.expanded;resize();if(!expanded&&launcher&&innerWidth<1400)launcher.focus({preventScroll:true})}
      else if(d.type==='navigate'&&ready&&allowed(d.destination))navigate(d.destination);
      else if(d.type==='guide'&&ready&&allowed(d.destination))guideTo(d.destination);
      else if(d.type==='dictionary'&&ready&&current!=='arcade'&&typeof d.term==='string'&&d.term.trim()&&d.term.length<=100){var u=urlFor('dictionary');u.searchParams.set('q',d.term.trim());location.assign(u.href)}
      else if(d.type==='contact-draft'&&ready&&current!=='arcade'&&typeof d.inquiry==='string'&&d.inquiry.length<=500){
        try{sessionStorage.setItem('akito-contact-draft',JSON.stringify({inquiry:d.inquiry,created:Date.now()}))}catch(e){}
        var contact=urlFor('contact');contact.hash='student-message';if(current==='contact'){location.replace(contact.href);location.reload()}else location.assign(contact.href);
      }
      else if(d.type==='dismiss-guide'&&ready)clearGuide();
    });
    frame.addEventListener('load',function(){appearance()});
    window.addEventListener('resize',resize);
    if(window.visualViewport)window.visualViewport.addEventListener('resize',resize);
    if(window.MutationObserver)new MutationObserver(appearance).observe(document.documentElement,{attributes:true,attributeFilter:['data-theme']});
    document.addEventListener('keydown',function(e){if(e.key==='Escape'&&guide)clearGuide()});
    resize();document.body.appendChild(frame);
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init);else init();
})();
