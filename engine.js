'use strict';
const AKPractice=(()=>{
const {words,frames,scenes,units}=Course, all=[],mix=a=>{a=[...a];for(let i=a.length-1;i>0;i--){let j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a},
norm=s=>s.normalize('NFC').trim().replace(/\s+/g,' ').toLowerCase(),cap=s=>s[0].toUpperCase()+s.slice(1);
function add(id,unit,type,topic,prompt,answer,options,why,other={}){
 const choices=[...new Set([answer,...options])].slice(0,3)
 all.push({id,unit,type,topic,subtopic:topic,cefr:'A1',difficulty:['word','verb','read'].includes(type)?1:['build','fix','gap'].includes(type)?2:3,prompt,answer,choices,why,alternatives:[],mistake:options[0],requires:units[unit],source:'study.html?unit='+unit,games:({word:'memory link scramble search crossword',verb:'verbs memory link invaders',read:'free',talk:'free',translate:'free sentence',build:'sentence',fix:'error',gap:'fill invaders'})[type]+' free',status:'review',...other})
}
for(let [id,u,es,en,c] of words){
 let pool=words.filter(x=>x[1]===u&&x[2]!==es&&x[3]!==en).sort((a,b)=>Number(b[4]===c)-Number(a[4]===c))
 add(id,u,'word',c,es,en,pool.map(x=>x[3]),es+' → '+en,{source:id.startsWith('extra-')?'study.html?unit='+u:'vocabulary.html#vocab-unit-'+u})
}
const subjects=['Yo','Tú','Ella','Nosotros','Vosotros','Ellos'],pron=['I','You','She','We','You all','They']
for(let line of frames){
 let [unit,v,en,examples,forms]=line.split('|'),u=+unit,root=v.replace(/se$/,''),end=root.slice(-2),stem=root.slice(0,-2),f=forms?forms.split(' '):({ar:'o as a amos áis an',er:'o es e emos éis en',ir:'o es e imos ís en'})[end].split(' ').map((e,i)=>(v.endsWith('se')?['me ','te ','se ','nos ','os ','se '][i]:'')+stem+e)
 let parts=examples.split(';').map(x=>x.split('='))
 parts.forEach(([es,eng],i)=>{
 let sub=subjects[i],a=f[i],id='context-'+v+'-'+i,s=sub+' '+a+' '+es+'.',wrong=f[(i+1)%6],ex=sub+' + '+v+' → '+a+'. '+s
 let ev=en==='be'?['am','are','is','are','are','are'][i]:i!==2||en==='can'?en:({'have':'has','have breakfast':'has breakfast','go':'goes','go out':'goes out','do':'does','study':'studies','teach':'teaches','pass':'passes','cross':'crosses','know how to':'knows how to','look for':'looks for','listen to':'listens to','get up':'gets up','buy':'buys'})[en]||en+'s'
 let gloss=i===0&&v==='tener'?'I am fifteen years old.':pron[i]+' '+ev+' '+eng+'.'
 let meta={family:id,es:s,en:gloss,verb:v,form:a,subject:sub,wrong}
 add(id,u,'verb',v,sub+' ___ '+es+'. ('+v+')',a,[wrong,f[(i+3)%6]],ex,meta)
 add(id+'-g',u,'gap',v,sub+' '+a+' ___.  ·  '+eng,es,parts.filter(x=>x[0]!==es).map(x=>x[0]),s+'  ·  '+es+' = '+eng,meta)
 add(id+'-b',u,'build',v,gloss,s,[],ex,{...meta,alternatives:[cap(a)+' '+es+'.']})
 add(id+'-e',u,'fix',v,sub+' '+wrong+' '+es+'.',a,[wrong,f[(i+2)%6]],ex,meta)
 add(id+'-t',u,'translate',v,gloss+' ('+v+', '+sub+')',s,[sub+' '+wrong+' '+es+'.',sub+' '+a+' '+parts[(i+1)%6][0]+'.'],ex,meta)
 })
}
scenes.forEach((line,u)=>{
 let [frame,...fields]=line.split('|'),cols=[1,3,5].map(i=>fields[i].split(';'))
 for(let i=0;i<5;i++){
 let k=0,passage=frame.replace(/@/g,()=>cols[k++][i])
 cols.forEach((list,j)=>{
 let id='story-'+u+'-'+i+'-'+j,q=fields[j*2],a=list[i],others=list.filter(x=>x!==a),evidence=passage.split('. ').slice(u===0?1:0)[j]||passage
 add(id,u,'read',units[u],passage+'\n'+q,a,others,'Find “'+a+'” in the text. '+q+' → '+a,{family:'story-'+u+'-'+i})
 let patterns=[
 ['Tengo @','Necesito el color @','Está @'],['Me llamo @','Soy de @','Trabajo en @'],
 ['Quiero aprender @','Estudio para @','Estudio @'],['Estoy en @','Hoy @','Hay @'],
 ['Busco una @','La quiero de color @','Puedo gastar hasta @ euros'],['Salgo con mi @','Se llama @','Le gusta @'],
 ['Me levanto a las @','Voy @','Por la noche @'],['De primero quiero @','De segundo quiero @','Para beber quiero @'],
 ['Tengo cerca @','Mi calle es @','Mi barrio necesita @'],['He trabajado en @','Sé @','Puedo empezar @']
 ][u],reply=patterns[j].replace('@',a)+'.'
 let alternatives=others.map(x=>patterns[j].replace('@',x)+'.')
 let context=cols.map((x,k)=>x[i]).join(' · ')
 add(id+'-d',u,'talk',units[u],'Your role card · '+context+'\n—'+q,reply,alternatives,q+' → '+reply,{family:'story-'+u+'-'+i})
 })
 }
})
const links=[
[0,'Lugar para escribir con tiza','la pizarra'],[0,'Objeto para borrar','la goma'],[0,'Objeto para medir','la regla'],[0,'Lugar para guardar lápices','el estuche'],
[1,'Persona que cocina en un restaurante','cocinero'],[1,'Persona que traduce textos','traductora'],[1,'Persona que enseña en clase','profesor'],[1,'Persona que escribe noticias','periodista'],
[2,'Yo → querer','quiero'],[2,'Tú → hablar','hablas'],[2,'Nosotros → vivir','vivimos'],[2,'Ellos → leer','leen'],
[3,'Norte ↔','sur'],[3,'Este ↔','oeste'],[3,'Seco ↔','húmedo'],[3,'Calor ↔','frío'],
[4,'Caro ↔','barato'],[4,'Grande ↔','pequeño'],[4,'Largo ↔','corto'],[4,'Cómodo ↔','incómodo'],
[5,'La madre de mi madre','mi abuela'],[5,'El hijo de mi tía','mi primo'],[5,'La hermana de mi padre','mi tía'],[5,'El padre de mi padre','mi abuelo'],
[6,'Yo → levantarse','me levanto'],[6,'Tú → ducharse','te duchas'],[6,'Ella → vestirse','se viste'],[6,'Ellos → acostarse','se acuestan'],
[7,'Fruta amarilla y alargada','plátano'],[7,'Bebida blanca de la vaca','leche'],[7,'Utensilio para comer sopa','cuchara'],[7,'Bebida de fruta exprimida','zumo'],
[8,'Cerca ↔','lejos'],[8,'Delante ↔','detrás'],[8,'Derecha ↔','izquierda'],[8,'Ruidoso ↔','tranquilo'],
[9,'hacer → participio','hecho'],[9,'ver → participio','visto'],[9,'escribir → participio','escrito'],[9,'volver → participio','vuelto']]
links.forEach(([u,p,a],i)=>add('link-'+i,u,'pair',['Definitions','Definitions','Agreement','Opposites','Opposites','Family','Reflexives','Definitions','Opposites','Participles'][u],p,a,links.filter(x=>x[0]===u&&x[2]!==a).map(x=>x[2]),p+' → '+a,{games:'memory link'}))
const cases=[
[0,'¿Cómo ___ dice «book» en español?','se','me','te','Use ¿Cómo se dice…? to ask for a word.'],
[0,'¿___ significa «mesa»?','Qué','Quién','Dónde','Ask about meaning with qué.'],
[1,'Me ___ Ana.','llamo','llamas','llama','Me llamo introduces your own name.'],
[1,'¿De ___ eres?','dónde','qué','quién','De dónde asks about origin.'],
[1,'Mis amigas son ___. (China)','chinas','chinos','china','Amigas needs feminine plural agreement.'],
[2,'No ___ gusta bailar. (a mí)','me','te','le','Place no before me gusta.'],
[2,'¿Te ___ las películas?','gustan','gusta','gustas','Películas is plural, so use gustan.'],
[2,'Quiero ___ español. (aprender)','aprender','aprendo','aprendes','Quiero takes an infinitive.'],
[3,'En mi país ___ dos volcanes.','hay','está','son','Introduce something with hay. It stays the same in the plural.'],
[3,'La capital ___ en el norte.','está','hay','están','Use está to locate one specific place.'],
[4,'¿Cuánto ___ estos zapatos?','cuestan','cuesta','costar','Zapatos is plural.'],
[4,'Prefiero ___ camisa blanca. (this)','esta','este','estas','Camisa is feminine singular.'],
[5,'A mi hermana ___ gusta leer.','le','les','te','One other person takes le.'],
[5,'Mis primos son muy ___. (simpático)','simpáticos','simpática','simpático','Primos needs masculine plural agreement.'],
[6,'Yo ___ acuesto a las diez.','me','se','te','Yo takes me with acostarse.'],
[6,'¿A ___ hora desayunas?','qué','cuál','quién','A qué hora asks for the time of an action.'],
[7,'Para mí, ___ agua mineral, por favor. (the)','el','la','los','Use el before the stressed initial a in singular agua.'],
[7,'¿Me ___ la cuenta, por favor? (traer, usted)','trae','traes','traen','Usted uses a third-person singular form.'],
[8,'La farmacia está al lado ___ banco.','del','de el','al','De and el contract to del.'],
[8,'Las tiendas ___ cerca de aquí.','están','está','hay','The specific subject las tiendas takes están.'],
[9,'Nunca ___ trabajado en un hotel. (yo)','he','ha','has','Use he with yo in the present perfect.'],
[9,'¿Has ___ esta película? (ver)','visto','vido','ves','Ver has the irregular participle visto.']]
cases.forEach(([u,p,a,b,c,w],i)=>add('focus-'+i,u,'gap','Grammar clinic',p,a,[b,c],p.replace('___',a)+' '+w))
const key='ak-practice-3.0',blank=()=>({items:{},n:0,streak:0,best:0,recent:[],runs:0,high:{}});let data=blank(),guest=blank(),privateMode=false,offline=false
try{let old=JSON.parse(localStorage.getItem(key)||'null')
 if(old){
 let count=x=>Number.isSafeInteger(x)&&x>=0
 if([old.n,old.streak,old.best,old.runs].every(count)&&old.items&&old.high&&Array.isArray(old.recent)&&old.recent.every(count)&&Object.values(old.high).every(count)&&Object.values(old.items).every(x=>x.by&&[x.u,x.n,x.c,x.miss,x.last,x.due].every(count)&&Object.values(x.by).every(y=>Array.isArray(y)&&y.length===2&&y.every(count))))data=old
 else offline=true
 }}catch{offline=true}
const profile=()=>privateMode?guest:data
function save(){if(!privateMode&&!offline)try{localStorage.setItem(key,JSON.stringify(data))}catch{offline=true}}
function record(q,ok,kind){
 let d=profile(),x=d.items[q.id]??={u:q.unit,t:q.topic,n:0,c:0,miss:0,by:{}}
 x.n++;x.c+=+ok;x.miss+=+!ok;x.last=++d.n;x.due=ok?0:d.n+4
 let p=x.by[kind]??=[0,0];p[0]+=+ok;p[1]++
 d.streak=ok?d.streak+1:0;d.best=Math.max(d.best,d.streak);d.recent.push(+ok);d.recent=d.recent.slice(-40);save()
}
function select(pool,weak=false){
 let d=profile(),rank=q=>{let x=d.items[q.id];if(x&&d.n-x.last<3)return 1000000+x.last/1e6
 return (x?.due&&x.due<=d.n?-10:0)+(weak&&x?-8*x.miss/x.n:0)+(x?.n||0)+Math.max(0,q.difficulty-1-Math.floor(d.streak/3))}
 return mix(pool).sort((a,b)=>rank(a)-rank(b))
}
return {all,mix,units,norm,record,profile,save,select,setGuest:b=>privateMode=b,temporary:()=>privateMode||offline}
})()
