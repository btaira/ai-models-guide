// Writes boards.json and guide.json. Run from src: node extract.mjs PATH_TO_ai-leaderboard-roundup/index.html
import fs from 'fs';
const s=fs.readFileSync(process.argv[2],'utf8');
const k=s.indexOf('const S=['),e=s.indexOf('\n];',k);
const S=(0,eval)('('+s.slice(k+8,e+2)+')');
const g=await import('../app.mjs');
fs.writeFileSync('boards.json',JSON.stringify(S));
fs.writeFileSync('guide.json',JSON.stringify({models:g.models,found:g.foundationalModels}));
const base=n=>n.replace(/\s*\(.*?\)/g,'').trim();
const t={};let nb=0,tot=0;
S.forEach(x=>x.cards.forEach(b=>{tot++;if(b.tally===false)return;nb++;b.rows.forEach((r,i)=>{const n=base(r[0]);t[n]??={first:0,top:0};t[n].top++;if(!i)t[n].first++})}));
console.log('cards',tot,'skill boards',nb,S.map(x=>x.name+':'+x.cards.length).join(', '));
console.log(Object.entries(t).sort((a,b)=>b[1].first-a[1].first||b[1].top-a[1].top).slice(0,8));
const names=new Set(S.flatMap(x=>x.cards.flatMap(b=>b.rows.map(r=>base(r[0])))));
console.log([...names].sort().join(' | '));
