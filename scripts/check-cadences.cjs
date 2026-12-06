'use strict';
const fs=require('fs'),vm=require('vm'),assert=require('assert'),crypto=require('crypto'),T=require('../chapter-10/theory.js'),ctx={};vm.runInNewContext(fs.readFileSync('chapter-10/practice-data.js','utf8'),ctx);const D=ctx.CADENCE_DATA;
const chords={'C major':{I:['C','E','G'],IV:['F','A','C'],V:['G','B','D'],vi:['A','C','E'],ii:['D','F','A'],V7:['G','B','D','F']},'G major':{I:['G','B','D'],IV:['C','E','G'],V:['D','F#','A'],vi:['E','G','B'],ii:['A','C','E'],V7:['D','F#','A','C']},'F major':{I:['F','A','C'],IV:['Bb','D','F'],V:['C','E','G'],vi:['D','F','A'],ii:['G','Bb','D'],V7:['C','E','G','Bb']}};
assert.equal(D.progressions.length,12);assert.equal(D.progressions.filter(q=>q.mode==='notate').length,6);
for(const q of D.progressions){
 q.chords.forEach((c,i)=>assert.deepStrictEqual([...new Set(c.map(n=>T.parse(n).name))].sort(),[...chords[q.key][q.romans[i]]].sort()));
 const answers=q.mode==='notate'?q.chords.map(c=>c.map(n=>T.parse(n).name).join(' ')):Array.from(q.romans);
 assert(T.check(q,{notes:answers},'progressions').ok);assert(!T.check(q,{notes:answers.map(()=> '')},'progressions').ok);
 const wrong=[...answers];wrong[0]=q.mode==='notate'?'C# E# G#':'i';assert(!T.check(q,{notes:wrong},'progressions').ok);
 if(q.mode==='notate')assert(T.check(q,{notes:q.romans.map(r=>chords[q.key][r].join(' ')+' '+chords[q.key][r][0])},'progressions').ok);
}
assert(!T.chord('B# E G',['C3','E3','G3']),'Enharmonic respelling rejected');assert(!T.chord('C E',['C3','E3','G3']),'Missing chord tone rejected');assert(!T.chord('C E G A',['C3','E3','G3']),'Extra non-chord tone rejected');assert(T.chord('F# A D',['D3','F#4','A4']));assert.equal(T.roman('V⁷'),'V7');assert.notEqual(T.roman('V'),T.roman('v'));
const expected=['PAC','IAC','HC','PC','DC','PHC','PAC'];assert.deepStrictEqual(Array.from(D.cadences,q=>q.answer),expected);
for(const kind of ['cadences','ear'])for(const q of D[kind]){assert(T.check(q,{type:q.answer},kind).ok);assert(!T.check(q,{type:''},kind).ok);assert(!T.check(q,{type:q.answer==='PAC'?'HC':'PAC'},kind).ok);}
assert.deepStrictEqual(Array.from(D.ear,q=>[q.media,q.answer]),[[9,'HC'],[13,'PC'],[4,'PAC'],[16,'DC'],[7,'IAC'],[11,'PHC']]);
const svg=T.svg('C E G',D.glyph);assert(svg.includes('fill="none"'));assert(!svg.includes('fill="white"'));assert(!T.svg('<script>',D.glyph).includes('<script>'));
const s=fs.readFileSync('chapter-10/index.html','utf8'),audit=JSON.parse(fs.readFileSync('chapter-10/content-audit.json'));
assert.equal((s.match(/<audio\b/g)||[]).length,23);assert.equal((s.match(/<video\b/g)||[]).length,2);assert.equal((s.match(/<table\b/g)||[]).length,4);assert.equal((s.match(/class="cadence-question/g)||[]).length,25);
assert(!/AUDIO TO COME|Recording pending|Scan the QR|still in preparation/.test(s));assert(s.includes('How does music tell us it has arrived home?'));assert(s.includes('National Chorus of Korea'));assert(s.includes('creativecommons.org/licenses/by/3.0'));assert(s.includes('Download printable chapter'));
const order=['id="perfect-authentic-vs-half-cadence"','Authentic and half cadences in Bach','id="the-phrygian-half-cadence"','id="plagal-cadences"','A plagal cadence in Handel','id="deceptive-cadences"'].map(t=>s.indexOf(t));assert(order.every(i=>i>=0));assert.deepStrictEqual(order,[...order].sort((a,b)=>a-b));
assert.equal(crypto.createHash('sha256').update(fs.readFileSync('chapter-10/assets/chapter-10-print.pdf')).digest('hex'),audit.student_pdf_sha256);
for(let n=2;n<=18;n++)assert(fs.statSync('chapter-10/assets/rn-'+n+'.mp3').size>20000);
assert(fs.readFileSync('chapter-10/assets/rn-4.mp3').equals(fs.readFileSync('chapter-10/assets/rn-5.mp3')));
console.log('PASS: Chapter 10 independently checked chord spellings, voicing flexibility, Roman capitalization and sevenths, 7 cadence descriptions, 6 aural answers, 17 audio placements, videos, transparent heads, and final student PDF.');
