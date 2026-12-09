'use strict';
const fs=require('fs'),assert=require('assert'),path=require('path'),crypto=require('crypto');
const root=path.resolve(__dirname,'..');
const sets={15:['1','2','3','4a','4b','5a','5b','6a','6b','17a','17b','17c','17d','17e'],16:['7','8','9','10a','10b','11'],17:['12','13a','13b','14a','14b','15a','15b','16']};
for(const [n,ids] of Object.entries(sets)){
 const dir=path.join(root,'chapter-'+n),html=fs.readFileSync(path.join(dir,'index.html'),'utf8'),audit=JSON.parse(fs.readFileSync(path.join(dir,'content-audit.json'),'utf8'));
 assert.equal((html.match(/<audio\b/g)||[]).length,ids.length);assert.deepEqual([...audit.audio].sort(),ids.map(i=>'vl-'+i).sort());assert.deepEqual(audit.missing_media,[]);
 for(const id of ids){const name='vl-'+id;assert(html.includes('id="listen-'+name+'"'));assert(html.includes('aria-label='));const audio=fs.readFileSync(path.join(dir,'assets',name+'.mp3'));assert(audio.length>1000);assert(!audio.subarray(0,100).toString().includes('<html'));}
 assert(!/<textarea\b/.test(html),'No unchecked essay boxes');assert(html.includes('Download printable chapter'));assert(html.includes('How '));assert(html.includes('image-dialog'));
 const pdf=fs.readFileSync(path.join(dir,'assets','chapter-'+n+'-print.pdf'));assert.equal(pdf.subarray(0,5).toString(),'%PDF-');assert.equal(crypto.createHash('sha256').update(pdf).digest('hex'),audit.pdf_sha256);
}
const html=fs.readFileSync(path.join(root,'chapter-15/index.html'),'utf8');
for(const s of ['Contrary Motion','Similar Motion','Oblique Motion','Static Motion','Parallel Motion','parallel perfect fifths and parallel octaves','Parallel thirds and sixths','F3, A4','F4, A4','D4, A4','C4, G4','C4, A4'])assert(html.includes(s),'Missing motion explanation or notation: '+s);
const ch17=fs.readFileSync(path.join(root,'chapter-17/index.html'),'utf8');assert(ch17.includes('B4 rises to C5'));assert(ch17.includes('intentionally stops on V'));assert(ch17.includes('omits its fifth'));assert(ch17.includes('first-inversion chord contains all three'));
require('./check-voice-leading-practice.cjs');
console.log('PASS: Three voice-leading chapters, 28 hosted recordings, five correctly spelled motion studies, complete A/B comparisons, tendency-tone and inversion clarifications, student PDF hashes, and checked practice inputs.');
