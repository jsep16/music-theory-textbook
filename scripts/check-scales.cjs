'use strict';
const fs=require('fs'),vm=require('vm'),assert=require('assert'),crypto=require('crypto');
const T=require('../chapter-4/theory.js'),ctx={};vm.runInNewContext(fs.readFileSync('chapter-4/practice-data.js','utf8'),ctx);const D=ctx.SCALE_DATA;
const patterns={Major:[2,2,1,2,2,2,1],'Natural minor':[2,1,2,2,1,2,2],'Harmonic minor':[2,1,2,2,1,3,1],'Melodic minor':[2,1,2,2,2,2,1],Dorian:[2,1,2,2,2,1,2],Phrygian:[1,2,2,2,1,2,2],Lydian:[2,2,2,1,2,2,1],Mixolydian:[2,2,1,2,2,1,2],Locrian:[1,2,2,1,2,2,2],'Major pentatonic':[2,2,3,2,3]};
function midi(s){const n=T.parse(s);return n.octave*12+{C:0,D:2,E:4,F:5,G:7,A:9,B:11}[n.letter]+[...n.acc].reduce((a,c)=>a+(c==='#'?1:-1),0);}
for(const kind of ['identify','write','inline'])for(const q of D[kind]){
 for(const direction of ['ascending','descending']){
  const ns=Array.from(q[direction]),ascending=direction==='ascending'?ns:[...ns].reverse();
  const intervals=ascending.slice(1).map((n,i)=>midi(n)-midi(ascending[i]));assert.deepStrictEqual(intervals,patterns[direction==='descending'&&q.type==='Melodic minor'?'Natural minor':q.type]);
  assert.equal(midi(ascending.at(-1))-midi(ascending[0]),12);assert.equal(T.parse(ascending[0]).name,T.parse(q.root).name);
 }
 if(kind==='identify'){for(const type of q.accepted_types)assert(T.check(q,{type},kind).ok);assert(!T.check(q,{type:''},kind).ok);assert(!T.check(q,{type:q.type==='Major'?'Natural minor':'Major'},kind).ok);}
 else{
  const a={ascending:q.ascending.join(' '),descending:q.descending.join(' ')};assert(T.check(q,a,kind).ok);assert(!T.check(q,{},kind).ok);
  assert(T.check(q,Object.fromEntries(Object.entries(a).map(([k,v])=>[k,v.replace(/[0-8]/g,'').toLowerCase().replace(/#/g,'♯').replace(/b/g,'♭')])),kind).ok);
  assert(!T.check(q,{...a,ascending:a.ascending.replace(/^[^ ]+/,'C#6')},kind).ok);
 }
}
assert(!T.sequence('D# F Gb Ab Bb B Db Eb',Array.from(D.write[1].ascending)).ok,'Enharmonic respelling must not pass');
assert(!T.sequence('F G A Bb C D E',Array.from(D.write[0].ascending)).ok,'Closing tonic required');
assert.equal(T.parse('E♭4').name,'Eb');assert.equal(T.parse('H4'),null);assert.equal(T.parse('C#b4'),null);
assert.deepStrictEqual(T.pitches('C B A G F E D C','C4',true).map(p=>p.octave),[5,4,4,4,4,4,4,4]);
const svg=T.svg('C4 E4 G4','C4',false,D.treble);assert(svg.includes('fill="none"'));assert(!svg.includes('fill="white"'));assert(!T.svg('<script>','C4',false,D.treble).includes('<script>'));
const s=fs.readFileSync('chapter-4/index.html','utf8'),audit=JSON.parse(fs.readFileSync('chapter-4/content-audit.json'));
assert.equal((s.match(/<audio\b/g)||[]).length,8);assert.equal((s.match(/class="scale-question/g)||[]).length,23);assert.equal((s.match(/class="video-placeholder/g)||[]).length,2);assert.equal((s.match(/<table\b/g)||[]).length,4);
for(const u of ['exercises/scale','exercises/ear-scale','Download printable chapter','How do composers decide which notes belong in a piece?','Open Music Academy','United States Army Chorus'])assert(s.includes(u));
assert(!s.includes('Scan the QR'));assert(!/answers\.pdf/i.test(s));
assert.equal(crypto.createHash('sha256').update(fs.readFileSync('chapter-4/assets/chapter-4-print.pdf')).digest('hex'),audit.student_pdf_sha256);
for(const n of [39,48,49,50,51,52,53])assert(fs.statSync('chapter-4/assets/media-'+n+(n===39?'.ogg':'.mp3')).size>10000);
assert(fs.statSync('chapter-4/assets/media-39.mp3').size>10000);assert(s.includes('assets/media-39.mp3?'));
console.log('PASS: Chapter 4 scale patterns, spellings, classical melodic minor, typed-answer checks, transparent noteheads, 20 practice and 3 inline questions, 7 recordings, and approved student PDF.');
