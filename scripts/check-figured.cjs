'use strict';
const fs=require('fs'),vm=require('vm'),assert=require('assert'),path=require('path');
const root=path.resolve(__dirname,'..'),context={};vm.createContext(context);
for(const file of ['practice-data.js','theory.js'])vm.runInContext(fs.readFileSync(path.join(root,'chapter-12',file),'utf8'),context);
const D=context.FIGURED_DATA,T=context.FiguredTheory;
// Independent expected chord identities, inversions, notes, and Roman numerals.
const expected={
 triads:[['C','CEG',0,'I'],['C','CEG',1,'I6'],['C','CEG',2,'I64'],['F','FAC',0,'IV'],['F','FAC',1,'IV6'],['G','GBD',2,'V64']],
 sevenths:[['G7','GBDF',0,'V7'],['G7','GBDF',1,'V65'],['G7','GBDF',2,'V43'],['G7','GBDF',3,'V42']],
 c_major:[['C','CEG',0,'I'],['Dm','DFA',0,'ii'],['C','CEG',1,'I6'],['F','FAC',0,'IV'],['C','CEG',2,'I64'],['G7','GBDF',0,'V7'],['C','CEG',0,'I']],
 g_major:[['G','GBD',0,'I'],['G','GBD',1,'I6'],['G','GBD',2,'I64'],['C','CEG',0,'IV'],['G','GBD',2,'I64'],['D7','DF#AC',0,'V7'],['G','GBD',0,'I']]
};
const names=s=>s.match(/[A-G][#b]?/g).sort().join(','),plain=x=>JSON.parse(JSON.stringify(x));
let count=0;
for(const [kind,rows] of Object.entries(expected))D.sets[kind].forEach((q,i)=>{
 const [chord,spelling,inv,rn]=rows[i];assert.equal(q.chord,chord);assert.equal(q.inversion,inv);assert.equal(q.roman,rn);assert.equal(q.notes.map(n=>T.parse(n).name).sort().join(','),names(spelling));
 const construction=['c_major','g_major'].includes(kind),a=construction?{upper:q.upper,chord,roman:rn}:{notes:spelling.match(/[A-G][#b]?/g).join(' '),chord,inversion:String(inv)};
 assert(T.check(kind,q,a).ok,kind+i);assert(!T.check(kind,q,{}).ok);assert(!T.check(kind,q,{...a,chord:'nonsense'}).ok);
 if(construction){
  assert(T.check(kind,q,{...a,upper:[...q.upper].reverse().map(n=>n.slice(0,-1)+'5')}).ok);
  assert(!T.check(kind,q,{...a,upper:Array(q.upper.length).fill(q.upper[0])}).ok);
  assert(!T.check(kind,q,{...a,upper:q.upper.map(n=>n.slice(0,-1)+'1')}).ok);
  assert(!T.check(kind,q,{...a,roman:rn.toLowerCase()===rn?rn.toUpperCase():rn.toLowerCase()}).ok);
  assert(T.check(kind,q,{...a,chord:chord+'/'+T.parse(q.bass).name}).ok);
  assert(!T.check(kind,q,{...a,chord:chord+'/F#'}).ok);
  const svg=T.svg(q,q.upper,0,true);assert(svg.includes('fill="none"'));assert(svg.includes('tabindex="0"'));assert(!svg.includes('NaN'));assert(!T.svg(q,Array(q.upper.length).fill(''),0,true).includes('NaN'));
 }else{assert(!T.check(kind,q,{...a,notes:'C C C'}).ok);assert(!T.check(kind,q,{...a,inversion:''}).ok);}
 for(const alias of T.romanAliases(q))assert(T.checkRoman(alias,q));count++;
});
const bassRoot=[['E','C','I6'],['D','G','V64'],['B','G','V65'],['F','G','V42'],['A','F','IV6'],['F','D','ii6']];
D.sets.bass_root.forEach((q,i)=>{const [bass,root,roman]=bassRoot[i];assert.equal(q.bass,bass);assert.equal(q.root,root);assert.equal(q.roman,roman);assert(T.check('bass_root',q,{bass,root,roman}).ok);assert(!T.check('bass_root',q,{bass:'',root,roman}).ok);assert(!T.check('bass_root',q,{bass:root,root:bass,roman}).ok);count++;});
const intervals=[[3,5],[3,6],[4,6],[3,5,7],[3,5,6],[3,4,6],[2,4,6]];
D.sets.symbols.forEach((q,i)=>{assert.deepEqual(plain(q.intervals),intervals[i]);const a={kind:i<3?'triad':'seventh',inversion:String(i<3?i:i-3),intervals:intervals[i].join(', ')};assert(T.check('symbols',q,a).ok);assert(!T.check('symbols',q,{...a,intervals:'6,6,3'}).ok);assert(!T.check('symbols',q,{...a,intervals:'text'}).ok);assert(!T.check('symbols',q,{...a,kind:''}).ok);count++;});
assert.equal(count,37);assert(T.checkRoman('V2',D.sets.sevenths[3]));assert(T.checkRoman('I⁶₄',D.sets.triads[2]));assert(T.checkRoman('I6/3',D.sets.triads[1]));assert(!T.checkRoman('I6/4',D.sets.triads[1]));
const d7=D.sets.g_major[5];assert.equal(T.resolve('F','key',4,'G major'),'F#4');assert.equal(T.resolve('F','',4,'G major'),'F4');assert(!T.check('g_major',d7,{upper:['F4','A4','C4'],chord:'D7',roman:'V7'}).ok);
for(let step=21;step<=48;step++)assert.equal(T.parse(T.fromStep(step,'key','G major')).step,step);
const html=fs.readFileSync(path.join(root,'chapter-12/index.html'),'utf8');assert(html.includes('Download printable chapter'));assert(!html.includes('<textarea'));assert(!html.includes('Answers.pdf'));assert.equal((html.match(/class="table-scroll"/g)||[]).length,7);assert(fs.readFileSync(path.join(root,'chapter-12/assets/chapter-12-print.pdf')).subarray(0,5).toString()==='%PDF-');
console.log('PASS: 37 independently checked figured-bass answers; complete/blank/invalid cases, spelling, inversion and Roman aliases, octave variants, fixed-bass constraints, key signatures, staff coordinates, transparent noteheads, lesson tables, and student PDF.');
