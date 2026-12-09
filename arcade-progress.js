"use strict";
const ArcadeProgress = (() => {
  const KEY="ak-spanish-arcade-v2", LEGACY="ak-spanish-arcade-v1", TARGET=30, MODES=3, MAX_KEYS=800;
  let fallback=null;
  const cleanScores=s=>Array.isArray(s)?s.filter(x=>x&&/^[A-Z]{3}$/.test(x.initials)&&Number.isSafeInteger(x.score)&&x.score>0).map(x=>({initials:x.initials,score:x.score})).sort((a,b)=>b.score-a.score).slice(0,10):[];
  function read(k){try{return JSON.parse(localStorage.getItem(k)||"null")}catch(_){return null}}
  function sanitize(raw){
    const v=raw&&typeof raw==="object"?raw:{};
    const current=v.season===ArcadeSeason.id;
    return {season:ArcadeSeason.id,
      earned:current&&Array.isArray(v.earned)?[...new Set(v.earned.filter(x=>typeof x==="string"&&x.length<=180))].slice(-MAX_KEYS):[],
      scores:cleanScores(v.scores),
      seasonal:current?cleanScores(v.seasonal):[],
      history:Array.isArray(v.history)?v.history.filter(x=>typeof x==="string"&&x.length<=100).slice(-ArcadeSeason.historyLimit):[]
    };
  }
  function persist(data){fallback=sanitize(data);try{localStorage.setItem(KEY,JSON.stringify(fallback))}catch(_){}}
  function load(){
    const raw=read(KEY)||fallback;
    const state=sanitize(raw||{scores:read(LEGACY)?.scores});
    if(!raw||raw.season!==ArcadeSeason.id)persist(state);
    return state;
  }
  function save(data){persist(data);try{window.dispatchEvent(new Event("ak-arcade-progress"))}catch(_){}}
  function status(){
    const s=load(), modes=new Set(s.earned.map(x=>x.split(":")[0]));
    return {correct:s.earned.length,target:TARGET,modes:modes.size,requiredModes:MODES,unlocked:s.earned.length>=TARGET&&modes.size>=MODES,season:s.season};
  }
  function record(mode,unit,answer){
    if(!/^(memory|scramble|search|crossword|match|sentence|fill|error|verbs)$/.test(mode))return false;
    if(!Number.isInteger(Number(unit))||Number(unit)<0||Number(unit)>9)return false;
    const safe=String(answer).normalize("NFC").toLowerCase().replace(/[^a-záéíóúüñ0-9| ]/g,"").trim().slice(0,110);
    if(!safe)return false;
    const key=mode+":"+unit+":"+safe,s=load();
    if(s.earned.includes(key))return false;
    s.earned.push(key);save(s);return true;
  }
  function scores(){return load().scores}
  function seasonalScores(){return load().seasonal}
  function qualifies(points){return Number.isSafeInteger(points)&&points>0&&status().unlocked}
  function addScore(initials,points){
    const name=String(initials).toUpperCase();
    if(!/^[A-Z]{3}$/.test(name)||!qualifies(points))return false;
    const s=load();
    // Retain legacy lifetime top ten, even when a seasonal entry is lower.
    const best=s.scores.filter(x=>x.initials===name).reduce((n,x)=>Math.max(n,x.score),0);
    if(points>best)s.scores=cleanScores(s.scores.concat({initials:name,score:points}));
    const seasonBest=s.seasonal.filter(x=>x.initials===name).reduce((n,x)=>Math.max(n,x.score),0);
    if(points>seasonBest)s.seasonal=cleanScores(s.seasonal.filter(x=>x.initials!==name).concat({initials:name,score:points}));
    save(s);return true;
  }
  function history(){return load().history}
  function seen(id){const s=load();s.history.push(id);persist(s)}
  return Object.freeze({status,record,scores,seasonalScores,qualifies,addScore,history,seen});
})();
