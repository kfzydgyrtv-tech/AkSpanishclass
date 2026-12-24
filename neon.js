'use strict';
const A=AKPractice,$=id=>document.getElementById(id),{mix,norm}=A
const games=[
['Memory Match','Remember pairs of words or verb forms.','word verb pair','#63eefb','011011/111111/111111/011110/001100'],
['Word Scramble','Rebuild a word, accents included.','word','#ffcc61','01110/10001/11111/10001/10001'],
['Sopa de Letras','Trace hidden Spanish words.','word','#87ffc3','11110/10010/10110/11110/00001'],
['Crossword Quest','Use clues to connect the grid.','word','#ff76bd','00100/11111/10100/11110/00100'],
['Vocabulary Link','Connect Spanish to its meaning.','word verb pair','#bfa1ff','01110/10001/00100/10001/01110'],
['Sentence Builder','Put the message in order.','build','#85f6f1','11111/10001/11111/01000/10000'],
['Fill the Blanks','Find the missing phrase.','gap','#ffae85','00011/00110/01100/11000/11111'],
['Error Detective','Check agreement and repair a sentence.','fix','#ff82ba','01110/10001/10101/10001/01110/00001'],
['Conjugation Run','Match the verb to its subject.','verb','#ffdd79','0010/0110/1111/0110/1000'],
['Verb Invaders','Recharge your ship with Spanish.','verb gap','#81ffbd','0100010/0011100/1101011/1111111/0100010'],
['A1 Freeplay','Mix reading, dialogue and recall.','read talk translate gap verb word','#abafff','01110/11111/10101/11111/10101']]
let active,level,pool,queue,q,timer,deadline,lives,score,hits,tries,streak,locked,round,mode,kind
const view=id=>{clearInterval(timer);for(let k of ['play','hall','report'])$(k).hidden=k!==id;scrollTo(0,0);$('storage').textContent=A.temporary()?'Session only':'Local practice · no class score'}
const btn=(host,label,fn)=>{let b=document.createElement('button');b.textContent=label;b.onclick=()=>fn(b);$(host).append(b);return b}
const selected=()=>$('unit').value==='custom'?[...$('custom').querySelectorAll('input:checked')].map(e=>e.value).join(','):$('unit').value
const scope=()=>{let u=selected();return A.all.filter(x=>u==='all'||(u==='class'?x.unit<3:u.split(',').includes(String(x.unit))))}
A.units.forEach((u,i)=>$('unit').add(new Option(i+' · '+u,i)))
A.units.forEach((u,i)=>{let l=document.createElement('label');l.innerHTML='<input type="checkbox" value="'+i+'" '+(i<3?'checked':'')+'> '+i+'　';l.firstChild.onchange=focusList;$('custom').append(l)})
function focusList(){$('custom').hidden=$('unit').value!=='custom';let f=$('focus');f.innerHTML='<option value="">Mixed topics</option><option value="@">Reading & dialogue</option>';for(let t of new Set(scope().filter(x=>!['read','talk'].includes(x.type)).map(x=>x.topic)))f.add(new Option(t,t));cabinets()}
function filtered(){let t=$('focus').value;return scope().filter(x=>!t||(t==='@'?['read','talk'].includes(x.type):x.topic===t))}
function art(g,i){
 // Center the sprite itself. The stars, floor and shadow stay on separate layers.
 const rows=g[4].split('/'),width=Math.max(...rows.map(r=>r.length)),unit=60/Math.max(width,rows.length)
 let pixels=''
 rows.forEach((row,y)=>[...row].forEach((v,x)=>{
  if(v!=='1')return
  const left=96+(x-row.length/2)*unit,top=47+(y-rows.length/2)*unit
  pixels+='<rect x="'+left+'" y="'+top+'" width="'+unit+'" height="'+unit+'" fill="'+g[3]+'"/>'
  if(y===0||rows[y-1][x]!=='1')pixels+='<rect x="'+left+'" y="'+top+'" width="'+unit+'" height="2" fill="#ffffff" opacity=".66"/>'
  if(!rows[y+1]||rows[y+1][x]!=='1')pixels+='<rect x="'+left+'" y="'+(top+unit-2)+'" width="'+unit+'" height="2" fill="#150739" opacity=".28"/>'
 }))
 return '<svg aria-hidden="true" viewBox="0 0 192 100" preserveAspectRatio="xMidYMid meet"><path stroke="#544273" fill="none" d="M0 87H192M0 94H192M12 100L60 80M180 100L132 80M96 80V100"/><path fill="'+g[3]+'" opacity=".72" d="M24 32h4v-4h2v4h4v2h-4v4h-2v-4h-4zM158 54h4v-4h2v4h4v2h-4v4h-2v-4h-4zM43 64h3v3h-3zM146 26h3v3h-3z"/><g shape-rendering="crispEdges">'+pixels+'</g></svg>'
}
function candidates(i){return filtered().filter(x=>games[i][2].split(' ').includes(x.type)&&(![2,3].includes(i)||gridWord(x)))}
function cabinets(){
 $('cabs').replaceChildren()
 games.forEach((g,i)=>{
 let a=candidates(i)
 if(!a.length||i===3&&a.length<4||[0,2,4].includes(i)&&a.length<2)return
 let b=btn('cabs','',()=>start(i));b.className='cab';b.style.setProperty('--c',g[3]);b.innerHTML='<strong>'+g[0]+'</strong>'+art(g,i)+'<span>'+g[1]+'</span><small>PLAY　▶</small>'
 })
 $('scope').textContent=($('cabs').children.length?'Choose a game. ':'No game fits this focus. ')+($('mode').value==='Time Attack'?'60 seconds per round. ':$('mode').value==='Survival'?'Three lives. ':'')+'Invaders has its own flight settings.'
}
$('unit').onchange=focusList;$('focus').onchange=$('mode').onchange=cabinets
$('guest').onchange=()=>{A.setGuest($('guest').checked);view('hall')}
$('motion').checked=matchMedia('(prefers-reduced-motion:reduce)').matches
for(let k of ['motion','crt'])($(k).onchange=()=>document.body.classList.toggle(k==='motion'?'still':'crt',$(k).checked))()
$('home').onclick=()=>view('hall');$('stats').onclick=dashboard
function start(i){
 active=i;level=$('level').selectedIndex;mode=$('mode').value
 if(i===9){location.href='verb-invaders.html?'+new URLSearchParams({practice:1,units:selected(),focus:$('focus').value,weak:+(mode==='Weakness'),write:+$('typed').checked,guest:+$('guest').checked,audio:+audioOn,crt:+$('crt').checked,motion:+$('motion').checked});return}
 pool=candidates(i);queue=[];score=hits=tries=streak=round=0;lives=3
 sound('fire');view('play');$('play').style.setProperty('--c',games[i][3]);deadline=Date.now()+60000
 if(mode==='Time Attack')timer=setInterval(()=>{if(Date.now()>=deadline)finish();else hud()},200)
 next()
}
function hud(){if($('hud'))$('hud').textContent=score+' PTS　'+hits+'/'+tries+'　×'+streak+(mode==='Survival'?'　♥ '+lives:mode==='Time Attack'?'　'+Math.max(0,Math.ceil((deadline-Date.now())/1000))+'s':'　'+mode)}
function record(x,ok,k){
 if(locked||$('play').hidden)return false
 if(mode==='Time Attack'&&Date.now()>=deadline){finish();return false}
 sound(ok?"yes":"no");A.record(x,ok,k);tries++;if(ok){hits++;score+=100+10*Math.min(streak++,5)}else{streak=0;lives--}
 hud();return true
}
function done(message,ok=true){
 if($('play').hidden)return
 locked=true;$('area').querySelectorAll('button,input').forEach(b=>b.disabled=true)
 let f=$('feedback');f.className=ok?'good':'bad';f.textContent=message
 let last=mode==='Survival'&&lives<=0
 btn('feedback',last?'See results':'Continue →',last?finish:next).focus()
}
function check(ok){if(record(q,ok,kind))done((ok?'¡Bien! ':'Review · ')+q.why,ok)}
function finish(){
 if($('play').hidden)return
 let d=A.profile(),key=games[active][0]+' / '+mode+' / '+['Easy','Normal','Hard'][level];d.runs++;d.high[key]=Math.max(d.high[key]||0,score);A.save()
 view('report');$('report').innerHTML='<small>ROUND REPORT</small><h2>'+games[active][0]+'</h2><p>'+hits+' correct from '+tries+' attempts</p><h3>'+score+' points · Best '+d.high[key]+'</h3><div id="again" class="flex"></div>'
 btn('again','Play again',()=>start(active));btn('again','Review practice',dashboard)
}
function next(){
 round++;locked=false;$('play').className='game-'+active;kind='recognition'
 $('play').innerHTML='<div class="hud"><span id="hud"></span><button id="end">Finish</button></div><h2>'+games[active][0]+'</h2><div id="area"><p id="help"></p><h3 id="prompt" lang="es"></h3><div id="work" class="grid" lang="es"></div><div class="flex" id="tools"></div></div><div id="feedback" role="status"></div>'
 $('end').onclick=finish;hud()
 let pick=A.select(pool,mode==='Weakness');if(active===10&&mode!=='Weakness'&&!queue.length){let types=mix([...new Set(pick.map(x=>x.type))]);pick=[...types.map(t=>pick.find(x=>x.type===t)),...pick]}
 if([0,4].includes(active))return pairs(pick)
 if([2,3].includes(active))return puzzle(pick)
 if(!queue.length){let seen=new Set();queue=pick.filter(x=>{let k=x.family||x.id;if(seen.has(k))return false;seen.add(k);return true}).slice(0,6)}
 q=queue.shift();$('help').textContent='Unit '+q.unit+' · '+q.topic
 $('prompt').textContent=q.prompt
 if(active===1)return scramble()
 if(q.type==='build')return builder()
 if(q.type==='fix')return detective()
 let write=$('typed').checked&&['verb','gap'].includes(q.type)
 $('help').textContent+=' · '+({verb:'Present tense',gap:'Complete the sentence',read:'Read my message and choose my answer',talk:'Choose a reply',translate:'Choose the translation',word:'Choose the meaning'})[q.type]
 if(write)input(q.answer);else choices()
 if(mode==='Study')btn('tools','Hint',b=>{b.textContent='Starts with '+q.answer[0];kind='assisted';b.disabled=true})
}
function choices(){for(let a of mix(q.choices))btn('work',a,()=>check(a===q.answer))}
function input(answer){
 kind='recall';$('work').innerHTML='<input id="entry" aria-label="Spanish answer" autocomplete="off" spellcheck="false"><div class="flex" id="keys"></div>'
 let e=$('entry')
 for(let c of 'áéíóúüñ¿¡')btn('keys',c,()=>{e.setRangeText(c,e.selectionStart,e.selectionEnd,'end');e.focus()})
 let submit=btn('work','Check',()=>{if(e.value.trim())check(norm(e.value)===norm(answer))})
 e.onkeydown=ev=>{if(ev.key==='Enter')submit.click()};e.focus()
 if(q.type==='gap'){$('help').textContent+=' · Use these words';$('prompt').textContent+='\n'+mix(q.choices).join(' / ')}
}
function scramble(){
 let w=q.prompt.replace(/^el\/la /,'el ').split(' / ')[0].replace(/\/a$/,''),arr=mix(w.split(''));if(arr.join('')===w)arr.push(arr.shift())
 $('prompt').textContent=q.answer+' · '+q.topic;$('help').textContent='Rebuild the Spanish text. Include spaces and punctuation. Use the form shown in the tiles.'
 input(w);let el=document.createElement('div');el.className='tiles';arr.forEach(c=>{let b=document.createElement('button');b.textContent=c===' '?'␣':c;b.onclick=()=>{let input=$('entry');input.setRangeText(c,input.selectionStart,input.selectionEnd,'end');b.disabled=true;input.focus()};el.append(b)})
 btn('tools','Clear tiles',()=>{$('entry').value='';for(let b of el.children)b.disabled=false});$('work').prepend(el)
 btn('tools','First letters',b=>{kind='assisted';b.textContent=w.slice(0,Math.ceil(w.length/3))+'…'})
}
function builder(){
 kind='application';$('help').textContent='Start with the subject or leave it out. Tap words in order. The period is automatic.'
 $('work').innerHTML='<div id="tray" class="flex"></div><div id="bank" class="flex"></div>'
 let a=q.es.slice(0,-1).split(' ');if(level===2)a.push(q.wrong)
 for(let s of mix(a)){
 let b=btn('bank',s,b=>$(b.parentNode.id==='bank'?'tray':'bank').append(b));b.draggable=true;b.ondragstart=()=>drag=b
 if($('colour').checked)b.style.color=s===q.subject?'var(--gold)':q.form.split(' ').includes(s)?'var(--cyan)':'white'
 }
 let drag;$('tray').ondragover=e=>e.preventDefault();$('tray').ondrop=e=>{e.preventDefault();if(drag)$('tray').append(drag)}
 btn('tools','Check + .',()=>{let guess=norm([...$('tray').children].map(b=>b.textContent).join(' ')+'.');check([q.es,...q.alternatives].some(s=>norm(s)===guess))})
}
function doubleCase(){
 let second=pool.find(x=>x.id!==q.id&&x.subject!==q.subject)
 if(!second){level=1;return detective()}
 let parts=[q,second],step=0,success=true
 kind='application';$('help').textContent='Two errors. Fill each verb gap in order.'
 function draw(){
 let x=parts[step];$('work').replaceChildren()
 $('prompt').textContent=parts.map((y,i)=>i===step?y.prompt:i<step?y.es:y.prompt.replace('___',y.wrong)).join(' ')
 for(let a of mix(x.choices))btn('work',a,()=>{success=success&&a===x.answer;if(!record(x,a===x.answer,kind))return
 if(++step===2||mode==='Survival'&&lives<=0)done(parts.map(y=>y.why).join(' '),success);else draw()})
 }
 draw()
}
function detective(){
 if(level===2&&round%3===0)return doubleCase();let clean=round%4===0;kind='application';$('help').textContent='Tap the incorrect verb group or choose “All correct”.'
 $('prompt').textContent=q.en
 let parts=[q.subject,clean?q.form:q.wrong,q.es.slice(q.subject.length+q.form.length+2)]
 $('work').className='flex'
 parts.forEach((p,i)=>btn('work',p,()=>{if(clean||i!==1)return check(false);$('work').replaceChildren();$('prompt').textContent=q.subject+' ___ '+parts[2];$('help').textContent='Now correct the verb.';choices()}))
 btn('tools','All correct',()=>check(clean))
}
function pairs(pick){
 let a=[],seen=new Set()
 if(!$('focus').value&&round%2===0){let assoc=pick.filter(x=>x.type==='pair');if(assoc.length>=3)pick=assoc}
 for(let x of pick){if(seen.has(x.prompt)||seen.has(x.answer))continue;a.push(x);seen.add(x.prompt);seen.add(x.answer);if(a.length>=Math.min(6,3+level+Math.floor(round/3)))break}
 if(a.length<2){$('help').textContent='Choose a wider topic for matching.';btn('tools','Change focus',()=>view('hall'));return}
 let memory=active===0,first=null,busy=false,n=0
 $('help').textContent=memory?'Turn over two cards. Match the words or verb forms.':'Select a prompt on the left and its answer on the right.'
 $('work').className=memory?'cards':'pair'
 let cards=memory?mix(a.flatMap(x=>[[x,0],[x,1]])):mix(a).flatMap((x,i)=>[[x,0],[a[i],1]])
 cards.forEach(([x,side],i)=>{
 let label=side?x.answer:x.prompt
 btn('work',memory?'◆ '+(i+1):label,b=>{
 if(busy||first?.b===b||locked)return
 if(!memory&&!side){first?.b.classList.remove('on');first={b,x};b.classList.add('on');return}
 if(!memory&&!first)return
 b.textContent=label;b.classList.add('on')
 if(!first){first={b,x};return}
 let old=first;first=null;let ok=old.x===x
 if(memory&&!ok){streak=0;score=Math.max(0,score-15);if(mode==='Survival'&&--lives===0)return done('Out of lives.',false);hud()}else if(!record(old.x,ok,'recognition'))return
 if(ok){$('feedback').textContent=x.why;for(let el of [old.b,b]){el.className='good';el.disabled=true}if(++n===a.length)done('All pairs found.')}
 else{busy=true;b.classList.add('bad');if(!memory&&mode==='Survival'&&lives<=0)return done(old.x.why,false)
 setTimeout(()=>{for(let el of [old.b,b]){el.className='';if(memory)el.textContent='◆ '+([...el.parentNode.children].indexOf(el)+1)}busy=false},750)}
 })
 })
}
function gridWord(x){let w=x.prompt.replace(/^(el|la|los|las|el\/la) /,'').split(/\/| \/ /)[0].toUpperCase();return /^[A-ZÑÁÉÍÓÚÜ]{3,10}$/.test(w)?w:''}
function generate(list,cross,l){
 let N=[10,11,12][l],best=[],dirs=[[0,1],[1,0]];if(!cross&&l>0)dirs.push([1,1],[1,-1]);if(!cross&&l===2)dirs.push(...dirs.map(([r,c])=>[-r,-c]))
 for(let t=0;t<35;t++){
 let map={},out=[],get=(r,c)=>map[r+','+c]
 for(let x of mix(list.slice(0,45))){
 let w=gridWord(x);if(!w||out.some(o=>o.w===w))continue
 let options=[]
 for(let [dr,dc] of dirs)for(let r=0;r<N;r++)for(let c=0;c<N;c++){
 let a=r+dr*(w.length-1),b=c+dc*(w.length-1)
 if(Math.min(a,b)<0||Math.max(a,b)>=N||cross&&(get(r-dr,c-dc)||get(a+dr,b+dc)))continue
 let path=[],shared=0
 for(let j=0;j<w.length;j++){
 let y=r+dr*j,z=c+dc*j,h=get(y,z)
 if(h){if(h.char!==w[j]||cross&&h.dir.includes(dr))break;shared++}
 else if(cross&&(get(y+dc,z+dr)||get(y-dc,z-dr)))break
 path.push(y*N+z)
 }
 if(path.length===w.length&&shared<w.length&&(!cross||!out.length||shared))options.push({x,w,path,dr,dc})
 }
 if(!options.length)continue
 let o=options[Math.floor(Math.random()*options.length)];out.push(o);o.path.forEach((k,i)=>(map[Math.floor(k/N)+','+k%N]??={char:w[i],dir:[]}).dir.push(o.dr))
 if(out.length===5+l)break
 }
 if(out.length>best.length)best=out
 if(best.length>=5+l)break
 }
 return {N,words:best}
}
function puzzle(list){
 let cross=active===3,{N,words}=generate(list,cross,level)
 if(words.length<(cross?4:2)){locked=true;$('help').textContent='Too few connected words. Try Mixed topics.';btn('tools','Change focus',()=>view('hall'));return}
 $('help').textContent=cross?'Select a clue, then type. Tap a square to change direction.':'Tap both ends or drag across a word. Articles are omitted.'
 $('work').innerHTML='<div id="board"></div><div class="flex" id="clues"></div>'
 let cells=[],letters=[],num=[...new Set(words.map(o=>o.path[0]))].sort((a,b)=>a-b),current=words[0],startCell=null
 words.forEach(o=>o.path.forEach((k,j)=>letters[k]=o.w[j]))
 function choose(o,k=o.path[0]){current=o;cells.forEach((b,j)=>b.classList.toggle('on',o.path.includes(j)));cells[k].focus()}
 function solve(o){
 if(o.solved||!record(o.x,true,cross?'recall':'recognition'))return
 o.solved=true;o.clue.className='good';o.clue.disabled=true;o.path.forEach(j=>cells[j].classList.add('good'))
 if(words.every(w=>w.solved))done('Puzzle complete · '+words.length+' words')
 }
 function trace(k){
 if(locked)return
 if(startCell===null){startCell=k;cells[k].classList.add('on');return}
 let o=words.find(w=>[w.path[0],w.path.at(-1)].sort().join()===[k,startCell].sort().join())
 cells[startCell].classList.remove('on');startCell=null
 if(o){$('feedback').textContent=o.x.why;solve(o)}else{$('feedback').textContent='Try another line.';score=Math.max(0,score-10);if(mode==='Survival'&&--lives===0)return done('Out of lives.',false);hud()}
 }
 let board=$('board');board.style.gridTemplateColumns='repeat('+N+',minmax(0,1fr))';board.style.setProperty('--n',N)
 for(let k=0;k<N*N;k++){
 let b=document.createElement(cross&&!letters[k]?'div':'button');cells.push(b);board.append(b)
 if(!cross){b.textContent=letters[k]||'ABCDEFGHIJKLMNÑOPQRSTUVWXYZ'[Math.floor(Math.random()*27)];b.onclick=e=>{if(e.detail===0)trace(k)};continue}
 if(!letters[k])continue
 b.setAttribute('aria-label','Row '+(1+Math.floor(k/N))+' column '+(1+k%N))
 b.innerHTML=(num.includes(k)?'<i>'+(num.indexOf(k)+1)+'</i>':'')+'<span></span>'
 b.onclick=()=>{let match=words.filter(o=>o.path.includes(k));choose(match.find(o=>o!==current)||match[0],k)}
 b.onkeydown=e=>{if(/^[a-zñáéíóúü]$/i.test(e.key)||e.key==='Backspace'){e.preventDefault();type(e.key)}else if(e.key.startsWith('Arrow')){e.preventDefault();let idx=k+({ArrowUp:-N,ArrowDown:N,ArrowLeft:-1,ArrowRight:1})[e.key];if(letters[idx])cells[idx].click()}}
 }
 let pos=0;board.onfocusin=e=>pos=cells.indexOf(e.target)
 function type(c){if(locked)return;let path=current.path,i=path.indexOf(pos);if(i<0)return
 if(!cells[pos].classList.contains('good'))cells[pos].lastChild.textContent=c==='Backspace'?'':c.toUpperCase()
 cells[path[i+(c==='Backspace'?-1:1)]]?.focus()}
 if(cross){
 for(let c of 'ABCDEFGHIJKLMNÑOPQRSTUVWXYZÁÉÍÓÚÜ')btn('tools',c,()=>type(c))
 btn('tools','⌫',()=>type('Backspace'))
 btn('tools','Check word',()=>{if(current.solved||locked)return
 if(current.path.map(j=>cells[j].lastChild.textContent).join('')===current.w){solve(current);if(!locked)choose(words.find(o=>!o.solved))}
 else if(record(current.x,false,'recall')){if(mode==='Survival'&&lives<=0)done(current.x.why,false);else $('feedback').textContent='Check spelling and accents.'}})
 }else{
 let first;board.onpointerdown=e=>{first=cells.indexOf(e.target);if(first>=0)board.setPointerCapture(e.pointerId)}
 board.onpointerup=e=>{let j=cells.indexOf(document.elementFromPoint(e.clientX,e.clientY));if(j<0||first<0)return;if(first!==j){cells[startCell]?.classList.remove('on');startCell=first}trace(j)}
 }
 words.forEach(o=>{o.clue=btn('clues',cross?(num.indexOf(o.path[0])+1)+(o.dr?' ↓ ':' → ')+o.x.answer:o.w,()=>cross?choose(o):$('feedback').textContent=o.x.why)})
 if(cross)choose(current)
}
function safe(v){return String(v).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;')}
function dashboard(){
 view('report');let d=A.profile(),xs=Object.values(d.items),pct=(a,b)=>b?Math.round(a*100/b)+'%':'—',total=a=>a.reduce((x,y)=>x+y,0)
 function table(pairs){let groups=new Map;for(let [t,c,n] of pairs){let a=groups.get(t)||[0,0];groups.set(t,[a[0]+c,a[1]+n])}return '<table><tr><th>Practice</th><th>Right</th><th>Accuracy</th></tr>'+[...groups].sort((a,b)=>a[1][0]/a[1][1]-b[1][0]/b[1][1]).map(([t,[c,n]])=>'<tr><td>'+safe(t)+'</td><td>'+c+' / '+n+'</td><td>'+pct(c,n)+'</td></tr>').join('')+'</table>'}
 let weak=A.all.filter(x=>d.items[x.id]?.due).sort((a,b)=>d.items[b.id].miss-d.items[a.id].miss),w=weak[0]
 $('report').innerHTML='<small>ON THIS DEVICE · PRACTICE ONLY</small><h2>My practice</h2><p>'+d.n+' answers · '+pct(total(xs.map(x=>x.c)),d.n)+' correct · Best streak '+d.best+'</p><p>'+(d.recent.length>=20?'Last ten '+pct(total(d.recent.slice(-10)),10)+' · Previous ten '+pct(total(d.recent.slice(-20,-10)),10):'Trend appears after 20 answers.')+'</p><div id="recommend"></div>'+table(xs.map(x=>['Unit '+x.u,x.c,x.n]))+table(xs.flatMap(x=>Object.entries(x.by).map(([t,a])=>[t,...a])))+table(xs.map(x=>[x.t,x.c,x.n]))+'<h3>Arcade records</h3><p>'+d.runs+' finished rounds · '+(d.best>=5?'★ Five in a row':'Reach five correct answers in a row for a star.')+'</p>'+Object.entries(d.high).map(([k,v])=>'<p>'+safe(k)+' · '+v+'</p>').join('')
 if(w){
 let i={word:1,read:10,talk:10,verb:8,gap:6,translate:10,build:5,fix:7}[w.type]
 $('recommend').innerHTML='<h3>Try '+games[i][0]+'</h3><p>'+weak.slice(0,4).map(x=>x.why+' ('+d.items[x.id].miss+' missed)').join('<br>')+'</p><a href="'+w.source+'">Review Unit '+w.unit+'</a>'
 btn('recommend','Practise '+w.topic,()=>{$('unit').value=w.unit;focusList();$('focus').value=['read','talk'].includes(w.type)?'@':w.topic;$('mode').value='Weakness';cabinets();start(i)})
 }else $('recommend').textContent='No outstanding mistakes here. Try a new topic.'
}
focusList();view('hall')

// Existing Invaders effects shared with practice.
let audioOn=false,ac=null;
function tone(freq=440,duration=.08,type='square',volume=.035,end=freq){if(!audioOn)return;try{ac ||=new (window.AudioContext||window.webkitAudioContext)();if(ac.state!=='running')return;let osc=ac.createOscillator(),gain=ac.createGain(),t=ac.currentTime;osc.type=type;osc.frequency.setValueAtTime(freq,t);osc.frequency.exponentialRampToValueAtTime(Math.max(30,end),t+duration);gain.gain.setValueAtTime(volume,t);gain.gain.exponentialRampToValueAtTime(.001,t+duration);osc.connect(gain).connect(ac.destination);osc.start(t);osc.stop(t+duration)}catch{}}
function sound(name){switch(name){case'fire':tone(760,.075,'square',.027,240);break;case'hit':tone(160,.12,'sawtooth',.038,55);break;case'die':tone(200,.38,'sawtooth',.055,32);break;case'yes':tone(523,.13,'triangle',.05,880);break;case'no':tone(130,.17,'triangle',.045,80);break;case'wave':tone(330,.35,'triangle',.05,880);break;case'carrier':tone(440,.2,'square',.04,1000);break;case'special':tone(180,.23,'sawtooth',.045,1200);break;}}
$('audio').onclick=()=>{audioOn=!audioOn;$('audio').textContent=audioOn?'Sound on':'Sound off';$('audio').setAttribute('aria-pressed',String(audioOn));sound('yes')}
