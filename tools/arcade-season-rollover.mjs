import {readFileSync,writeFileSync,mkdirSync,realpathSync} from "node:fs";
import {resolve,relative,isAbsolute} from "node:path";
const [id,label,folder]=process.argv.slice(2);
if(!/^\d{4}-\d{2}-\d{2}$/.test(id||"")||!label||!folder||!isAbsolute(folder))throw Error("Usage: node tools/arcade-season-rollover.mjs YYYY-MM-DD LABEL /absolute/private/archive/folder");
const root=realpathSync("."), boardPath="arcade-class-highscores.json",configPath="arcade-season.js";
const raw=readFileSync(boardPath,"utf8"),board=JSON.parse(raw);
if(!/^\d{4}-\d{2}-\d{2}$/.test(board.season)||id<=board.season)throw Error("Use a later season ID");
if(new Date(id+"T00:00:00Z").toISOString().slice(0,10)!==id)throw Error("Invalid date");
const config=readFileSync(configPath,"utf8");
const match=config.match(/id:"([^"]+)", label:"[^"]*"/);
if(!match||match[1]!==board.season)throw Error("Current config/board mismatch");
const target=resolve(folder);
function outside(p){const rel=relative(root,p);return rel===".."||rel.startsWith("../")||rel.startsWith("..\\")||isAbsolute(rel)}
if(!outside(target))throw Error("Archive folder must be outside repository");
mkdirSync(target,{recursive:true});
const dir=realpathSync(target);
if(!outside(dir))throw Error("Archive resolves inside repository");
const updates=new Map();
updates.set(configPath,config.replace(match[0],"id:"+JSON.stringify(id)+", label:"+JSON.stringify(label)));
updates.set(boardPath,JSON.stringify({...board,schema:2,season:id,scores:[]},null,2)+"\n");
for(const path of ["arcade.html","games.html","freeplay.html"]){
 const html=readFileSync(path,"utf8");
 updates.set(path,html.replace(/(arcade-season|arcade-progress|arcade-leaderboard|freeplay)\.js\?v=[^"]+/g,(_m,name)=>name+".js?v="+id.replaceAll("-","")));
}
const archive=resolve(dir,"arcade-class-highscores-"+board.season+".json");
writeFileSync(archive,raw,{flag:"wx",mode:0o600});
for(const [path,data] of updates)writeFileSync(path,data);
console.log("Archived previous board to "+archive+"; review git diff before publishing. No commit or upload performed.");
