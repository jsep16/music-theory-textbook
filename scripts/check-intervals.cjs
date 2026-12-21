const fs=require('fs'),vm=require('vm'),assert=require('assert');
const context={};vm.createContext(context);vm.runInContext(fs.readFileSync('chapter-3/theory-data.js','utf8'),context);vm.runInContext(fs.readFileSync('chapter-3/theory.js','utf8'),context);
const T=context.IntervalTheory,D=context.INTERVAL_DATA;
const expected={"Major 2nd":[2,2],"Minor 3rd":[3,3],"Perfect 5th":[5,7],"Perfect 4th":[4,5],"Major 6th":[6,9],"Minor 2nd":[2,1],"Perfect unison":[1,0],"Minor 7th":[7,10],"Augmented 4th":[4,6],"Perfect octave":[8,12],"Major 3rd":[3,4],"Minor 6th":[6,8],"Major 7th":[7,11],"Diminished 5th":[5,6]};
const pitches=p=>{const x=T.parse(p);return [x.step,x.octave*12+{C:0,D:2,E:4,F:5,G:7,A:9,B:11}[x.letter]+({'':0,b:-1,'#':1}[x.accidental])];};
for(const mode of ['identify','build']){assert.equal(D[mode].length,20);for(const q of D[mode]){const [d1,s1]=pitches(q.lower),[d2,s2]=pitches(q.upper);assert.deepEqual([d2-d1+1,s2-s1],expected[q.interval]);assert(T.matchInterval(q.interval,q.interval));assert(T.matchInterval(T.abbreviations[q.interval],q.interval));assert(T.matchPitch(q.upper,q.upper));assert(!T.matchPitch('',q.upper));const p=T.parse(q.upper),y=130-(p.step-30)*6;assert.equal(T.positionFromY(y),p.step);assert.equal(T.pitchAt(p.step).letter,p.letter);assert.equal(T.pitchAt(p.step).octave,p.octave);assert(T.staff(q.lower,q.upper).includes('viewBox="0 0 260 180"'));}}
assert(T.matchInterval('m2','Minor 2nd'));assert(!T.matchInterval('m2','Major 2nd'));assert(!T.matchInterval('M2','Minor 2nd'));assert(!T.matchPitch('C#5','Db5'));assert(T.matchPitch('D♭5','Db5'));assert(!T.matchPitch('A5','A4'));assert(!T.matchInterval('tritone','Augmented 4th'));assert(!T.matchInterval('','Major 2nd'));assert.equal(D.intervals.length,13);
console.log('PASS: 40 worksheet intervals, qualities, spelling and octave checks; all answer aliases; staff click/coordinate round trips; 13 overview pairs; invalid/blank answer cases.');
vm.runInContext(fs.readFileSync('chapter-3/chorale-data.js','utf8'),context);
const chorale=context.CHORALE_INTERVALS;
const flute=['Eb5','D5','C5','G5','F5','Eb5','D5','Eb5','F5','B4','C5','D5','Eb5','Ab4','G4','F4','Bb4','G4','G5','Bb4','A4','Bb4','Eb5','D5','C5','D5','D5','Eb5','F5','B4','G5','Eb5','D5','C5','C5'];
const melodic=['m2','M2','P5','M2','M2','m2','m2','M2','d5','m2','M2','m2','P5','m2','M2','P4','m3','P8','M6','m2','m2','P4','m2','M2','M2','P1','m2','M2','d5','m6','M3','m2','M2','P1'];
assert.deepEqual(Array.from(chorale.notes,n=>n.pitch),flute);
assert.equal(chorale.questions.length,34);
for(let i=0;i<34;i++){
 const q=chorale.questions[i],a=pitches(flute[i]),b=pitches(flute[i+1]);
 assert.equal(q.from,flute[i]);assert.equal(q.to,flute[i+1]);assert.equal(q.abbr,melodic[i]);
 assert.deepEqual([Math.abs(a[0]-b[0])+1,Math.abs(a[1]-b[1])],expected[q.interval]);
 assert(T.matchInterval(melodic[i],q.interval));assert(T.matchInterval(q.interval,q.interval));assert(!T.matchInterval('',q.interval));
}
for(let m=1;m<=8;m++)assert.equal(chorale.notes.filter(n=>n.measure===m).reduce((sum,n)=>sum+n.duration,0),4);
assert.deepEqual(Array.from(chorale.rows.flatMap(r=>r.questions.filter(q=>q.carry).map(q=>q.number))),[10,18,26]);
assert(!T.matchInterval('M2',chorale.questions[0].interval));assert(!T.matchInterval('A4',chorale.questions[8].interval));assert(!T.matchInterval('m6',chorale.questions[18].interval));assert(!T.matchInterval('M6',chorale.questions[29].interval));
console.log('PASS: Full 35-note Bach flute line, all 34 independently specified melodic intervals, 8 complete measures, accidentals, repeated-note unisons, and staff-break questions.');
