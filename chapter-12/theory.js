'use strict';
(() => {
  const D=globalThis.FIGURED_DATA,L='CDEFGAB',SEMI=[0,2,4,5,7,9,11];
  const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const display=s=>String(s).replace(/b/g,'♭').replace(/#/g,'♯');
  const ascii=s=>String(s??'').normalize('NFKC').replace(/♯/g,'#').replace(/♭/g,'b').replace(/♮/g,'');
  function parse(s){const m=/^([A-Ga-g])([#b]?)([1-6])?$/.exec(ascii(s).trim());if(!m)return null;const letter=m[1].toUpperCase(),acc=m[2],octave=m[3]?+m[3]:null,i=L.indexOf(letter);return {letter,acc,name:letter+acc,octave,step:octave===null?null:octave*7+i,midi:octave===null?null:(octave+1)*12+SEMI[i]+(acc==='#'?1:acc==='b'?-1:0)};}
  const keyAcc=(l,key)=>key==='G major'&&l==='F'?'#':'';
  const resolve=(l,a,o,key)=>l+(a==='key'?keyAcc(l,key):a)+o;
  function fromStep(step,acc,key){step=Math.max(21,Math.min(48,step));const octave=Math.floor(step/7),letter=L[step%7];return resolve(letter,acc,octave,key);}
  function noteNames(s){const input=ascii(s).trim();if(!input)return null;const tokens=input.split(/[\s,;\-–]+/).filter(Boolean),notes=tokens.map(parse);return notes.every(Boolean)?notes.map(n=>n.name):null;}
  function sameNotes(given,expected){return Array.isArray(given)&&given.length===expected.length&&new Set(given).size===given.length&&expected.every(n=>given.includes(n));}
  function chordName(s){const m=/^([A-Ga-g])([#b]?)(.*)$/.exec(ascii(s).trim().replace(/\s/g,''));if(!m)return '';let suffix=m[3];if(['','major','maj','M'].includes(suffix))suffix='';else if(['m','minor','min'].includes(suffix))suffix='m';else if(['7','dom7','dominant7','dominantseventh'].includes(suffix))suffix='7';else return '';return m[1].toUpperCase()+m[2]+suffix;}
  function checkChord(s,q){const parts=String(s??'').trim().split('/');return parts.length<=2&&chordName(parts[0])===q.chord&&(parts.length===1||parse(parts[1])?.name===parse(q.bass).name);}
  const roman=s=>ascii(s).trim().replace(/[\s^_/{}]/g,'');
  function romanAliases(q){const f=q.fig.join(''),full={'':'53','6':'63','64':'64','7':'753','65':'653','43':'643','42':'642'}[f];return [q.rn+f,q.rn+full,...(f==='42'?[q.rn+'2']:[])];}
  const checkRoman=(s,q)=>romanAliases(q).includes(roman(s));
  function intervalList(s){s=String(s??'').trim();if(!/^\d+(?:[\s,\/;]+\d+)*$/.test(s))return null;const ns=s.split(/[\s,\/;]+/).map(Number);return new Set(ns).size===ns.length?ns.sort((a,b)=>a-b):null;}
  const checkIntervals=(s,q)=>JSON.stringify(intervalList(s))===JSON.stringify([...q.intervals].sort((a,b)=>a-b));
  const invText=i=>D.inversions[i].toLowerCase();
  function explanation(q,kind){if(kind==='symbols')return `${q.kind==='triad'?'Triad':'Seventh chord'}, ${invText(q.inversion)}. Full intervals: ${q.intervals.join(', ')}. The bass is the ${q.bass_member}.`;if(kind==='bass_root')return `${q.chord}: bass ${q.bass}, root ${q.root}; Roman numeral ${q.rn}${q.fig.length?' '+q.fig.join('/') :''}.`;return `${q.chord} (${invText(q.inversion)}): ${q.notes.map(n=>parse(n).name).map(display).join('–')}. Root ${display(q.root)}; bass ${display(parse(q.bass).name)} is the ${q.bass_member}. Full intervals above the bass: ${q.intervals.join(', ')}.`;}
  function check(kind,q,a){let fields={};
    if(kind==='symbols')fields={kind:a.kind===q.kind,inversion:String(a.inversion)===String(q.inversion),intervals:checkIntervals(a.intervals,q)};
    else if(kind==='bass_root')fields={bass:parse(a.bass)?.name===q.bass,root:parse(a.root)?.name===q.root,roman:checkRoman(a.roman,q)};
    else if(kind==='c_major'||kind==='g_major'){
      const notes=(a.upper||[]).map(parse),bass=parse(q.bass),expected=q.notes.slice(1).map(n=>parse(n).name);
      fields={upper:notes.length===expected.length&&notes.every(n=>n&&n.midi!==null&&n.midi>bass.midi)&&sameNotes(notes.map(n=>n?.name),expected),chord:checkChord(a.chord,q),roman:checkRoman(a.roman,q)};
    }else fields={notes:sameNotes(noteNames(a.notes),q.notes.map(n=>parse(n).name)),chord:checkChord(a.chord,q),inversion:String(a.inversion)===String(q.inversion)};
    return {ok:Object.values(fields).every(Boolean),fields,explanation:explanation(q,kind)};
  }
  function figureHTML(fs,rn=''){return `<span class="fig-symbol" aria-label="${esc((rn+' '+(fs.join(', ')||'no figure')).trim())}">${rn?`<i>${esc(rn)}</i>`:''}${fs.length?`<span class="fig-stack" aria-hidden="true">${fs.map(n=>`<span>${esc(n)}</span>`).join('')}</span>`:rn?'':'<span class="no-figure">no figure</span>'}</span>`;}
  function svg(q,upper=[],selected=-1,editable=false){
    const width=360,base=editable?244:100,treble=126,notes=upper.map(parse),ys=notes.filter(n=>n&&n.step!==null).map(n=>treble-(n.step-30)*6),top=editable?Math.min(25,...ys.map(y=>y-28)):25,bottom=editable?321:190;
    let out='';
    function staff(y,clef){for(let j=0;j<5;j++)out+=`<path d="M12 ${y-j*12}H348" stroke="#65766c" stroke-width=".8"/>`;out+=`<path d="${D.glyphs[clef]}" transform="translate(24 ${y-(clef==='bass'?36:12)}) scale(.048 -.048)" fill="#143d3a"/>`;if(q.key==='G major')out+=`<text x="65" y="${y-(clef==='bass'?36:48)+7}" font-family="DejaVu Sans,Arial,sans-serif" font-size="24">♯</text>`;}
    if(editable)staff(treble,'treble');staff(base,'bass');
    function draw(ns,y,clef,fixed){let prev=null,shifted=false;ns.forEach((p,i)=>{const n=typeof p==='string'?parse(p):p;if(!n||n.step===null)return;const step=n.step-(clef==='bass'?18:30),ny=y-step*6;shifted=prev!==null&&Math.abs(n.step-prev)===1&&!shifted;const x=236+(shifted?14:0);prev=n.step;
      if(step<0)for(let v=-2;v>=step;v-=2)out+=`<path d="M${x-13} ${y-v*6}h26" stroke="#143d3a"/>`;
      if(step>8)for(let v=10;v<=step;v+=2)out+=`<path d="M${x-13} ${y-v*6}h26" stroke="#143d3a"/>`;
      out+=`<ellipse cx="${x}" cy="${ny}" rx="8" ry="5" transform="rotate(-12 ${x} ${ny})" fill="none" stroke="${!fixed&&i===selected?'#ad6a1c':'#143d3a'}" stroke-width="2.2"/>`;
      if(n.acc!==keyAcc(n.letter,q.key))out+=`<text x="${216-(i%2)*15}" y="${ny+7}" text-anchor="end" font-family="DejaVu Sans,Arial,sans-serif" font-size="23">${display(n.acc)||'♮'}</text>`;
    });}
    draw([q.bass],base,'bass',true);if(editable)draw(notes,treble,'treble',false);
    q.fig.forEach((n,i)=>out+=`<text x="236" y="${base+38+i*19}" text-anchor="middle" font-family="Georgia,serif" font-size="20">${esc(n)}</text>`);
    if(!q.fig.length)out+=`<text x="236" y="${base+40}" text-anchor="middle" font-family="Arial,sans-serif" font-size="11">no figure</text>`;
    const label=`${editable?'Editable upper notes; fixed bass':'Given bass'} ${display(q.bass)}, ${q.key}; ${q.fig.length?'figure '+q.fig.join(' '):'no figure'}`;
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 ${top} ${width} ${bottom-top}" role="${editable?'application':'img'}"${editable?' tabindex="0"':''} aria-label="${esc(label)}">${out}</svg>`;
  }
  globalThis.FiguredTheory={esc,display,parse,keyAcc,resolve,fromStep,noteNames,sameNotes,chordName,checkChord,roman,romanAliases,checkRoman,intervalList,checkIntervals,check,explanation,figureHTML,svg};
})();
