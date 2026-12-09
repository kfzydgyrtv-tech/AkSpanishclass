"use strict";
/* Original variants based on classroom modules U00, U01 and U02; not copied quiz items. */
const ArcadeCurriculumBank=(()=>{
 const all=[];
 function add(unit,topic,level,key,prompt,answer,options=null,explanation="Check the form and meaning in context."){
   if(options && (new Set(options).size!==options.length || !options.includes(answer)))throw Error("Invalid choices "+key);
   all.push(Object.freeze({id:"curr-"+unit+"-"+topic+"-"+key,unit,topic,sourceUnit:topic==="gustar-review"?5:(topic==="estar"||topic==="ser-estar")?3:unit,review:topic==="gustar-review"||topic==="estar"||topic==="ser-estar",level,type:options?"choice":"type",prompt,answer,options,explanation}));
 }
 function choice(u,t,l,k,p,a,wrong,e){add(u,t,l,k,p,a,[a,...wrong],e)}
 const greetings=[["good morning","Buenos días","Buenas tardes","Buenas noches","Hasta luego"],["good afternoon","Buenas tardes","Buenos días","Buenas noches","Hasta mañana"],["good evening / good night","Buenas noches","Buenos días","Buenas tardes","Mucho gusto"],["see you tomorrow","Hasta mañana","Buenos días","Buenas tardes","Mucho gusto"],["nice to meet you","Mucho gusto","Hasta mañana","Buenas noches","Adiós"]];
 greetings.forEach(([en,a,...d],i)=>choice(0,"greetings",1,i,"Choose the Spanish expression: "+en,a,d,"Match the expression to the situation."));
 const numbers=["cero","uno","dos","tres","cuatro","cinco","seis","siete","ocho","nueve","diez","once","doce","trece","catorce","quince","dieciséis","diecisiete","dieciocho","diecinueve","veinte","veintiuno","veintidós","veintitrés","veinticuatro","veinticinco","veintiséis","veintisiete","veintiocho","veintinueve","treinta"];
 numbers.forEach((a,i)=>add(0,"numbers",1,i,"Write this number in Spanish: "+i,a,null,"Use the Spanish cardinal number, including any accent."));
 const persons=["yo","tú","él","nosotros","vosotros","ellas"];
 const verbs={ser:["soy","eres","es","somos","sois","son"],tener:["tengo","tienes","tiene","tenemos","tenéis","tienen"],llamarse:["me llamo","te llamas","se llama","nos llamamos","os llamáis","se llaman"],estar:["estoy","estás","está","estamos","estáis","están"]};
 Object.entries(verbs).forEach(([v,forms])=>persons.forEach((p,i)=>add(1,v,1,i,"Complete in the present tense: "+p+" ___ ("+v+").",forms[i],null,"Match "+v+" to the subject; include the reflexive pronoun for llamarse.")));
 const countries=[["China","chino","china"],["España","español","española"],["Panamá","panameño","panameña"],["México","mexicano","mexicana"],["Argentina","argentino","argentina"],["Brasil","brasileño","brasileña"],["Francia","francés","francesa"],["Alemania","alemán","alemana"],["Italia","italiano","italiana"],["Japón","japonés","japonesa"],["India","indio","india"],["Perú","peruano","peruana"],["Colombia","colombiano","colombiana"],["Estados Unidos","estadounidense","estadounidense"],["Chile","chileno","chilena"],["Canadá","canadiense","canadiense"]];
 countries.forEach(([c,m,f],i)=>{
   choice(1,"nationalities",1,i+"m","Diego es de "+c+". Diego es ___ (masculine).",m,countries.filter(x=>x[1]!==m).slice(0,3).map(x=>x[1]),"Nationalities agree with the person.");
   choice(1,"nationalities",1,i+"f","Ana es de "+c+". Ana es ___ (feminine).",f,countries.filter(x=>x[2]!==f).slice(0,3).map(x=>x[2]),"Nationalities agree with the person.");
 });
 const prof=[["médico","médica"],["profesor","profesora"],["ingeniero","ingeniera"],["actor","actriz"],["estudiante","estudiante"],["camarero","camarera"],["enfermero","enfermera"],["cocinero","cocinera"],["periodista","periodista"],["cantante","cantante"]];
 prof.forEach(([m,f],i)=>{
  add(1,"professions",1,i+"f","Write the feminine form of the profession: "+m,f,null,"Some professions have the same form for both genders.");
  add(1,"professions",1,i+"m","Write the masculine form of the profession: "+f,m,null,"Some professions have the same form for both genders.");
 });
 const prompts=[["¿Cómo te llamas?","Me llamo Sara.","Tengo quince años.","Soy de Chile.","Hablo inglés."],["¿De dónde eres?","Soy de Perú.","Me llamo Leo.","Tengo dieciséis años.","Estoy bien."],["¿Cuántos años tienes?","Tengo quince años.","Soy de España.","Me llamo Ana.","Hablo chino."],["¿Qué idiomas hablas?","Hablo español y chino.","Soy profesora.","Tengo quince años.","Me llamo Ana."],["¿A qué te dedicas?","Soy estudiante.","Soy de Panamá.","Tengo catorce años.","Me llamo Eva."],["¿Cómo estás?","Estoy bien.","Soy mexicana.","Tengo quince años.","Me llamo Rosa."]];
 prompts.forEach(([p,a,...d],i)=>choice(1,"personal-info",1,i,p,a,d,"Select an answer that responds directly to the question."));
 const languages=[["Spanish","español"],["English","inglés"],["Chinese","chino"],["French","francés"],["German","alemán"],["Italian","italiano"],["Portuguese","portugués"],["Japanese","japonés"],["Arabic","árabe"],["Russian","ruso"],["Korean","coreano"]];
 languages.forEach(([en,es],i)=>{
  choice(2,"languages",1,i+"a","Hablo ___ ("+en+").",es,languages.filter(x=>x[1]!==es).slice(0,3).map(x=>x[1]),"Language names are normally lowercase.");
  add(2,"languages",1,i+"b","Estudio ___ ("+en+"). Write the language.",es,null,"Use the Spanish language name and required accent.");
 });
 const activity=[["leer un libro","read a book"],["escribir frases","write sentences"],["hablar español","speak Spanish"],["practicar la pronunciación","practise pronunciation"],["estudiar vocabulario","study vocabulary"],["buscar información","look for information"],["escuchar música","listen to music"],["ver películas","watch films"],["bailar","dance"],["viajar","travel"],["cocinar","cook"],["cantar","sing"]];
 activity.forEach(([es,en],i)=>choice(2,"activities",1,i,"Choose the expression for: "+en,es,activity.filter(x=>x[0]!==es).slice(0,3).map(x=>x[0]),"Use the infinitive for the activity."));
 const regs={hablar:["o","as","a","amos","áis","an"],estudiar:["o","as","a","amos","áis","an"],trabajar:["o","as","a","amos","áis","an"],escuchar:["o","as","a","amos","áis","an"],comer:["o","es","e","emos","éis","en"],beber:["o","es","e","emos","éis","en"],aprender:["o","es","e","emos","éis","en"],leer:["o","es","e","emos","éis","en"],vivir:["o","es","e","imos","ís","en"],escribir:["o","es","e","imos","ís","en"],abrir:["o","es","e","imos","ís","en"]};
 Object.entries(regs).forEach(([v,forms])=>persons.forEach((p,i)=>add(2,"regular-"+v.slice(-2),1,v+"-"+i,"Present: "+p+" ___ ("+v+"). Write the verb only.",v.slice(0,-2)+forms[i],null,"Use the regular present-tense ending.")));
 const nouns=[["libro","libros",0],["mesa","mesas",1],["profesor","profesores",0],["profesora","profesoras",1],["idioma","idiomas",0],["clase","clases",1],["país","países",0],["ciudad","ciudades",1],["canción","canciones",1],["estudiante","estudiantes",0],["cuaderno","cuadernos",0],["palabra","palabras",1]];
 nouns.forEach(([s,p,g],i)=>{
  if(s!=="estudiante"){
   choice(2,"articles",1,i+"s","Choose the definite article: ___ "+s,g?"la":"el",g?["el","los","las"]:["la","los","las"],"Match gender and number.");
   choice(2,"articles",1,i+"p","Choose the indefinite article: ___ "+p,g?"unas":"unos",g?["unos","un","una"]:["unas","un","una"],"Match gender and plural number.");
  }
  add(2,"number-agreement",1,i,"Write the plural of: "+s,p,null,"Use the correct plural and adjust accents if necessary.");
 });
 const contrasts=[["Yo ___ de China.","soy",["estoy","eres","tengo"]],["Mis amigas ___ en casa.","están",["son","está","somos"]],["Tú ___ cansado hoy.","estás",["eres","está","tienes"]],["Nosotros ___ estudiantes.","somos",["estamos","son","tenemos"]],["Ella ___ profesora.","es",["está","soy","tiene"]],["¿Dónde ___ los libros?","están",["son","es","está"]]];
 contrasts.forEach(([p,a,d],i)=>choice(1,"ser-estar",1,i,p,a,d,"Use ser for identity and estar for location or state."));
 const likes=[["Me ___ leer.","gusta"],["Te ___ las películas.","gustan"],["Me ___ los idiomas.","gustan"],["Te ___ bailar.","gusta"],["Me ___ la música.","gusta"],["Te ___ los libros.","gustan"]];
 likes.forEach(([p,a],i)=>choice(2,"gustar-review",1,i,p,a,[a==="gusta"?"gustan":"gusta","gusto","gustas"],"Gustar agrees with the thing or activity liked."));
 const intentions=[["Yo ___ aprender español.","quiero"],["Tú ___ viajar a México.","quieres"],["Ella ___ leer en francés.","quiere"],["Nosotros ___ estudiar juntos.","queremos"],["Vosotros ___ hablar español.","queréis"],["Ellas ___ practicar.","quieren"]];
 intentions.forEach(([p,a],i)=>add(2,"intentions",2,i,p+" (querer)",a,null,"Querer + infinitive expresses an intention."));
 const reasons=[["Estudio español ___ quiero viajar.","porque","para"],["Estudio español ___ hablar con mis amigos.","para","porque"],["¿___ estudias español? — Porque me gusta.","Por qué","Porque"],["¿___ estudias español? — Para trabajar en Chile.","Para qué","Para"]];
 reasons.forEach(([p,a,d],i)=>choice(2,"reasons",2,i,p,a,[d,"de","con"],"Porque gives a reason; para + infinitive expresses purpose."));
 const corrections=[["Yo es estudiante.","Yo soy estudiante.",["Yo eres estudiante.","Yo son estudiante.","Yo está estudiante."]],["Ella se llamo Ana.","Ella se llama Ana.",["Ella me llama Ana.","Ella te llamas Ana.","Ella se llamas Ana."]],["Nosotros estudia español.","Nosotros estudiamos español.",["Nosotros estudian español.","Nosotros estudias español.","Nosotros estudio español."]],["Las libro son nuevos.","Los libros son nuevos.",["Las libros son nuevos.","Los libro son nuevos.","La libros son nuevas."]],["Me gustan leer.","Me gusta leer.",["Me gusto leer.","Me gustas leer.","Me gustan leo."]],["Yo no habla chino.","Yo no hablo chino.",["Yo no hablas chino.","Yo no hablan chino.","Yo no hablar chino."]]];
 corrections.forEach(([p,a,d],i)=>choice(2,"error-correction",2,i,"Correct the error: "+p,a,d,"Check subject–verb or noun agreement."));
 const translations=[["I am a student.","Soy estudiante.",["Estoy estudiante.","Tengo estudiante.","Eres estudiante."]],["My name is Eva.","Me llamo Eva.",["Te llamas Eva.","Se llama Eva.","Soy de Eva."]],["We study Spanish.","Estudiamos español.",["Estudian español.","Estudio español.","Estudiáis español."]],["I don't speak French.","No hablo francés.",["No habla francés.","Hablo no francés.","No hablan francés."]],["You like reading (tú).","Te gusta leer.",["Me gusta leer.","Te gustan leer.","Te gustas leer."]],["I want to travel.","Quiero viajar.",["Quieres viajar.","Quiero viajo.","Quiere viajar."]]];
 translations.forEach(([p,a,d],i)=>choice(2,"translation",2,i,"Translate: "+p,a,d,"Match the subject, meaning and verb form."));
 const read=[["Soy Marta. Soy de Chile y hablo español e inglés.","¿De dónde es Marta?","De Chile",["De China","De España","De Perú"]],["Me llamo Luis. Tengo dieciséis años y estudio chino.","¿Qué idioma estudia Luis?","Chino",["Español","Francés","Alemán"]],["Sara es profesora. Vive en Madrid y le gusta leer.","¿Cuál es la profesión de Sara?","Profesora",["Médica","Estudiante","Cantante"]],["Pablo estudia español porque quiere viajar a México.","¿Por qué estudia español?","Porque quiere viajar",["Porque vive en México","Porque es profesor","Porque habla francés"]],["Ana habla alemán y español. No habla italiano.","¿Qué idioma no habla Ana?","Italiano",["Alemán","Español","Alemán y español"]]];
 read.forEach(([p,q,a,d],i)=>choice(2,"reading",2,i,"Lee: "+p+" "+q,a,d,"Find the information in the text."));
 const ordering=[["Order these words: español / estudio / yo","Yo estudio español.",["Yo español estudio.","Estudio yo español.","Español yo estudio."]],["Choose the usual neutral word order: llama / se / ella / Ana","Ella se llama Ana.",["Ella llama se Ana.","Se ella llama Ana.","Ella se Ana llama."]],["Choose standard neutral word order: no / francés / hablo / yo","Yo no hablo francés.",["Yo hablo no francés.","No yo francés hablo.","Yo francés no hablo."]]];
 // First item has other marked but grammatical orders; specify neutral subject-verb-object.
 ordering[0][0]="Choose the standard neutral subject–verb–object order: español / estudio / yo";
 ordering.forEach(([p,a,d],i)=>choice(2,"sentence-order",2,i,p,a,d,"Use the requested neutral order."));
 if(new Set(all.map(q=>q.id)).size!==all.length)throw Error("Duplicate curriculum IDs");
 return Object.freeze({version:"2.0.0",all:Object.freeze(all)});
})();
