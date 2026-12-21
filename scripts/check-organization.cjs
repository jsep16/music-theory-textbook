'use strict';
const fs=require('fs'),path=require('path'),assert=require('assert'),crypto=require('crypto');
const root=path.resolve(__dirname,'..'),chapters=JSON.parse(fs.readFileSync(path.join(root,'chapters.json'))),edition=JSON.parse(fs.readFileSync(path.join(root,'edition.json')));
assert.equal(chapters.length,17);
assert.deepEqual(chapters.slice(0,2).map(c=>[c.number,c.label]),[[null,'Preface'],[null,'Introduction']]);
assert.deepEqual(chapters.slice(2).map(c=>c.number),Array.from({length:15},(_,i)=>i+1));
const expected={0:null,1:1,2:2,3:3,4:4,5:5,6:6,7:7,9:8,10:9,11:10,12:11,13:12,15:13,16:14,17:15};
assert.deepEqual(Object.fromEntries(edition.chapters.map(c=>[c.old,c.number])),expected);
const hash=f=>crypto.createHash('sha256').update(fs.readFileSync(path.join(root,f))).digest('hex');
assert.equal(hash(edition.complete_pdf),edition.complete_sha256);
assert(fs.readFileSync(path.join(root,edition.complete_pdf)).subarray(0,5).toString()==='%PDF-');
let cursor=edition.preface_end+1;
for(const c of edition.chapters){
 assert.equal(c.book_start,cursor);assert.equal(c.book_end,c.book_start+c.pages-1);cursor=c.book_end+1;
 const html=fs.readFileSync(path.join(root,c.page),'utf8'),main=html.split('<main')[1];
 assert(main.includes(c.label==='Introduction'?'Introduction':`CHAPTER ${c.number}`)||main.includes(`Chapter ${c.number}`));
 assert(html.includes('#page='+c.answers_start),'Missing answer-page link: '+c.label);
 assert(html.includes(hash(c.site_pdf).slice(0,12)),'Stale chapter PDF download: '+c.label);
 assert(html.includes('Download the complete print book'));assert(html.includes('Complete print book'));
 assert(!/href="[^"]*answers\.pdf/i.test(html),'Standalone instructor PDF must not be published.');
}
assert.equal(edition.answer_index,cursor);cursor++;
for(const c of edition.chapters){assert.equal(c.answers_start,cursor);assert.equal(c.answers_end,c.answers_start+c.answer_pages-1);cursor=c.answers_end+1;}
assert.equal(cursor-1,edition.total_pages);
for(const c of chapters){const html=fs.readFileSync(path.join(root,c.page),'utf8');assert(html.includes('href="'+(c.page==='index.html'?'preface/':'../preface/')+'"'),'Book title must lead to the Preface.');}
const preface=fs.readFileSync(path.join(root,'preface/index.html'),'utf8');assert(preface.includes('In May of 2013'));assert(preface.includes('Why Music Theory?'));assert(preface.includes('A couple notes'));
const print=fs.readFileSync(path.join(root,'print/index.html'),'utf8');assert(print.includes('all 15 chapters')||print.includes('Chapters 1-15'));assert(print.includes(edition.total_pages+'-page'));
console.log('PASS: Unnumbered Preface and Introduction; consecutive Chapters 1-15; stable URLs; complete-book hash; chapter, answer, and contents page ranges; current PDF downloads and public student answer appendix.');
