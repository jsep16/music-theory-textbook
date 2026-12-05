'use strict';
const fs=require('fs'),path=require('path'),assert=require('assert'),vm=require('vm'),crypto=require('crypto');
const root=path.resolve(__dirname,'..'),page=path.join(root,'chapter-13'),scope={};
vm.runInNewContext(fs.readFileSync(path.join(page,'practice-data.js'),'utf8'),scope);
const D=scope.NCT_DATA,T=require('../chapter-13/theory.js'),expected=[['D','PT'],['D','NT'],['D','ET'],['F','APP'],['F','SUS'],['C','ANT'],['C','PD']];
assert.equal(D.questions.length,7);assert.equal(D.types.length,8);
D.questions.forEach((q,i)=>{
  assert.equal(q.note,expected[i][0]);assert.equal(q.type,expected[i][1]);
  const correct={note:expected[i][0],type:expected[i][1],...(i===6?{harmony:'G'}:{})};
  assert(T.check(q,correct).ok);assert(!T.check(q,{note:'',type:'',harmony:''}).ok);
  assert(!T.check(q,{...correct,note:correct.note==='C'?'D':'C'}).ok);assert(!T.check(q,{...correct,type:q.type==='PT'?'NT':'PT'}).ok);
  if(i===6){assert(!T.check(q,{...correct,harmony:'C'}).ok);assert(!T.check(q,{...correct,harmony:'F'}).ok);}
});
const step=n=>Number(n.slice(-1))*7+'CDEFGAB'.indexOf(n[0]);
function melody(q){return q.bars[0].rh.map(e=>e.notes[0]);}
const passing=melody(D.questions[0]).map(step),neighbor=melody(D.questions[1]).map(step),escapeTone=melody(D.questions[2]).map(step),app=melody(D.questions[3]).map(step);
assert(passing[1]-passing[0]===1&&passing[2]-passing[1]===1);assert(neighbor[0]===neighbor[2]&&neighbor[1]-neighbor[0]===1);
assert(escapeTone[1]-escapeTone[0]===1&&escapeTone[2]-escapeTone[1]<-1);assert(app[1]-app[0]>1&&app[2]-app[1]===-1);assert.equal(D.questions[3].bars[0].rh[1].start,2);
assert(D.questions[4].bars[1].rh.some(e=>e.notes.includes('F4')&&e.tie&&e.marked));assert.equal(D.questions[5].bars[0].rh[1].start,3);
assert(D.questions[6].bars.every(b=>b.lh[0].notes[0]==='C3'));assert.equal(D.questions[6].bars[2].harmony,'G');
const html=fs.readFileSync(path.join(page,'index.html'),'utf8'),audit=JSON.parse(fs.readFileSync(path.join(page,'content-audit.json'),'utf8'));
assert.equal((html.match(/<audio\b/g)||[]).length,12);assert.equal((html.match(/class="nct-question"/g)||[]).length,7);assert.equal((html.match(/<table\b/g)||[]).length,9);
assert(html.includes('Why do composers use notes that do not belong to the chord?'));assert(html.includes('Download printable chapter'));assert(html.includes('Comparison without the suspension'));assert(html.includes('Comparison with the suspension'));
assert(!html.includes('<textarea'));assert(!html.includes('AUDIO TO RECORD'));assert(!html.includes('Scan a listening code'));assert(!html.includes('Chapter_13_Answers'));
for(let i=1;i<=12;i++)assert(fs.statSync(path.join(page,`assets/nct-${i}.mp3`)).size>50000);
assert.equal(crypto.createHash('sha256').update(fs.readFileSync(path.join(page,'assets/chapter-13-print.pdf'))).digest('hex'),audit.student_pdf_sha256);
console.log('PASS: Seven independently specified non-chord-tone answers, melodic directions, rhythmic placement, suspension tie, anticipation timing, pedal harmony, correct/blank/wrong cases, 12 hosted recordings, nine tables, and approved student PDF.');
