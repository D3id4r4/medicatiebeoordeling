'use strict';
/* Bestanden inlezen: tekst halen uit Word, tekst en afbeeldingen, en daar met vaste regels gegevens uit zoeken.
   Alles gebeurt in de browser. Er wordt niets verstuurd. Gebruikt regels.js; de schermen staan in app.js. */

/* ---------- Tekst uit een Word-bestand (.docx is een zip met XML) ---------- */
async function unzip(buf){
  const v=new DataView(buf),u=new Uint8Array(buf),out={};let i=buf.byteLength-22;
  while(i>=0&&v.getUint32(i,true)!==0x06054b50)i--;
  if(i<0)throw Error('geen zip');
  let n=v.getUint16(i+10,true),o=v.getUint32(i+16,true);
  while(n--){
    const how=v.getUint16(o+10,true),size=v.getUint32(o+20,true),nl=v.getUint16(o+28,true),at=v.getUint32(o+42,true);
    const name=new TextDecoder().decode(u.subarray(o+46,o+46+nl)),from=at+30+v.getUint16(at+26,true)+v.getUint16(at+28,true),raw=u.slice(from,from+size);
    out[name]=async()=>how===0?raw:new Uint8Array(await new Response(new Blob([raw]).stream().pipeThrough(new DecompressionStream('deflate-raw'))).arrayBuffer());
    o+=46+nl+v.getUint16(o+30,true)+v.getUint16(o+32,true)}
  return out}
const MEET=/e-?gfr|\bpols\b|leeftijd|bloeddruk|tensie|\brr\b|hba1c|kalium/i;
function docxText(xml){
  const doc=new DOMParser().parseFromString(xml,'application/xml'),L=[];
  if(doc.querySelector('parsererror'))throw Error('geen xml');
  const kids=(n,name)=>[...n.children].filter(c=>c.localName===name);
  const text=n=>{let s='';for(const c of n.children){const k=c.localName;if(k==='t')s+=c.textContent;else if(k==='tab')s+=' ';else if(k==='br'||k==='cr')s+='\n';else if(k==='AlternateContent'){if(c.firstElementChild)s+=text(c.firstElementChild)}else if(k==='p')s+=text(c)+'\n';else if(k!=='del'&&k!=='pPr'&&k!=='rPr')s+=text(c)}return s};
  const table=t=>{const rows=kids(t,'tr').map(r=>kids(r,'tc').map(c=>text(c).replace(/\s+/g,' ').trim()));
    /* Eén rij koppen met daaronder één rij waarden: zet kop en waarde bij elkaar. */
    if(rows.length===2&&rows[0].length===rows[1].length&&!/\d{2}/.test(rows[0].join(' ').replace(/1c/gi,''))&&MEET.test(rows[0].join(' ')))rows[0].forEach((h,i)=>L.push(h+': '+rows[1][i]));
    else rows.forEach(r=>L.push(r.filter(Boolean).join(' | ')))};
  const walk=n=>{for(const c of n.children){if(c.localName==='tbl')table(c);else if(c.localName==='p')L.push(...text(c).split('\n'));else walk(c)}};
  walk(doc.documentElement);return L.join('\n')}

/* ---------- Tekst uit een afbeelding, met Tesseract uit de map vendor ---------- */
let ocr=null,ocrStep=()=>{};
function ocrStart(){
  return ocr??=(async()=>{
    if(!self.Tesseract)await new Promise((ok,no)=>{const s=document.createElement('script');s.src='vendor/tesseract/tesseract.min.js';s.onload=ok;s.onerror=()=>no(Error('ocr'));document.head.append(s)});
    const b=new URL('vendor/tesseract/',document.baseURI).href;
    return Tesseract.createWorker('nld',1,{workerPath:b+'worker.min.js',corePath:b+'tesseract-core-simd-lstm.wasm.js',langPath:b.replace(/\/$/,''),workerBlobURL:false,logger:m=>m.status==='recognizing text'&&ocrStep(m.progress)})
  })().catch(x=>{ocr=null;throw x})}
/* Kleine schermletters worden beter gelezen na vergroten. Een donkere schermafbeelding wordt omgekeerd. */
async function prepare(blob){
  const b=await createImageBitmap(blob),k=Math.min(b.width<2200?2:1,4000/b.width,4000/b.height),c=document.createElement('canvas');
  c.width=Math.max(1,Math.round(b.width*k));c.height=Math.max(1,Math.round(b.height*k));
  const x=c.getContext('2d',{willReadFrequently:true});x.fillStyle='#fff';x.fillRect(0,0,c.width,c.height);x.imageSmoothingQuality='high';x.drawImage(b,0,0,c.width,c.height);
  const d=x.getImageData(0,0,c.width,c.height),a=d.data;let sum=0;
  for(let i=0;i<a.length;i+=4){const g=a[i]*.3+a[i+1]*.59+a[i+2]*.11;a[i]=a[i+1]=a[i+2]=g;sum+=g}
  if(sum/(a.length/4)<110)for(let i=0;i<a.length;i+=4)a[i]=a[i+1]=a[i+2]=255-a[i];
  x.putImageData(d,0,0);return c}
async function imageText(blob){
  if(location.protocol==='file:')throw Error('file');
  const c=await prepare(blob),w=await ocrStart();return(await w.recognize(c)).data.text}

const MAXMB=20;
/* Geeft {text, note}. Gooit een Error met een tekst die de gebruiker mag zien. */
async function readFile(f,say=()=>{}){
  const n=f.name.toLowerCase(),img=/^image\/(png|jpe?g|webp|bmp|gif)$/.test(f.type)||/\.(png|jpe?g|webp|bmp|gif)$/.test(n);
  if(f.size>MAXMB*1048576)throw Error(`Dit bestand is groter dan ${MAXMB} MB.`);
  const pic=async b=>{ocrStep=p=>say(`tekst herkennen, ${Math.round(p*100)}%`);say('tekstherkenning laden');
    try{return await imageText(b)}catch(x){throw Error(x.message==='file'?'Afbeeldingen lezen werkt alleen in de online versie, niet als je index.html met dubbelklikken opent.':'De tekst in deze afbeelding kon niet worden gelezen.')}};
  if(img)return{text:await pic(f),ocr:true};
  if(/\.txt$/.test(n))return{text:await f.text()};
  if(!/\.docx$/.test(n))throw Error(/\.doc$/.test(n)?'Dit is een oud Word-bestand. Sla het in Word op als .docx.':/\.pdf$/.test(n)?'PDF kan nog niet. Maak een schermafbeelding of kopieer de tekst.':'Dit type bestand kan niet worden gelezen. Kies .docx, .txt, .png of .jpg.');
  say('Word-bestand lezen');let z,text;
  try{z=await unzip(await f.arrayBuffer());text=docxText(new TextDecoder().decode(await z['word/document.xml']()))}catch{throw Error('Dit Word-bestand kon niet worden geopend. Is het beveiligd of beschadigd?')}
  let note='',seen=false;
  for(const k of Object.keys(z).filter(k=>/^word\/media\/.+\.(png|jpe?g)$/i.test(k))){const b=await z[k]();if(b.length<15000)continue;
    try{text+='\n'+await pic(new Blob([b]));seen=true}catch(x){note='Een afbeelding in dit document is niet gelezen. '+x.message}}
  return{text,note,ocr:seen}}

/* ---------- Gegevens zoeken in tekst ---------- */
const low=s=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
const esc=s=>s.replace(/[.*+?^${}()|[\]\\]/g,'\\$&');
const ZOUT='(?:natrium|kalium|succinaat|tartraat|fumaraat|besilaat|maleaat|mesilaat|sulfaat|hydrochloride|hydrobromide|calcium|magnesium|bisulfaat|trihydraat)?';
/* Per middel een zoekpatroon. Combinaties mogen in beide volgordes. Langste naam eerst. */
const ZOEK=D.flatMap(d=>{const kaal=low(d.n).replace(/ \(.*\)$/,''),s=kaal.split('/'),v=s.length>1?[s,[...s].reverse()]:[s];
  return v.map(x=>({d,len:kaal.length,re:new RegExp('(?<![a-z])'+x.map(y=>esc(y)+ZOUT).join('\\s*[/+]\\s*')+'(?![a-z])')}))}).sort((a,b)=>b.len-a.len);
const EENH='(?:mg|mcg|µg|μg|ug|gram|g|ie|e|ml|%)';
const DOSIS=new RegExp('\\d+(?:[.,]\\d+)?\\s*'+EENH+'(?![a-z])','i');
const GEBRUIK=/\d\s*(?:x|maal|keer|dd|d\d)|\bdd\b|per dag|daags|tablet|capsule|\bcaps\b|\btabl?\b|inhal|zalf|cr[eè]me|druppel|pleister|zo nodig|voor de nacht/i;
const LAB=/mmol|µmol|umol|μmol|\/\s?l\b|ml\/min/i;
const VLAG=[[/allerg|overgevoelig|intoleran/i,'allergie of overgevoeligheid'],[/gestopt|gestaakt|\bstop(?:pen|datum)?\b|niet meer|verleden|voorheen|eerder gebruikt/i,'gestopt of vroeger gebruikt'],[/\bgeen\b|contra-?indicatie/i,'geen of een contra-indicatie']];
/* Woorden die een tikfout of leesfout van één letter schelen met een bekend middel. */
function near(a,b){if(Math.abs(a.length-b.length)>1||a===b)return false;let i=0;while(a[i]===b[i])i++;let x=a.length,y=b.length;while(x>i&&y>i&&a[x-1]===b[y-1]){x--;y--}return Math.max(x-i,y-i)<=1}
const KOP=[['plan',/^(behandelplan|beleid|plan|advies|signalen( n.*)?|beperkingen|conclusie|interventies?)$/],['ana',/^((farmacotherapeutische |medicatie|sociale )?anamnese|gesprek( met (de )?patient(e)?)?|interview|subjectief|verhaal( van)?( de)? patient(e)?|klachten|(ervaren )?bijwerkingen|zelfzorg(middelen)?|ervaring(en)?|verwachting(en)?|wens(en)?( van de patient(e)?)?|praktische problemen|gebruik(sproblemen)?)$/],['med',/^((actuele?|huidige?|thuis)?\s*-?(medicatie|medicijnen|geneesmiddelen)(overzicht|lijst|gebruik)?)( (volgens|op|per|d\.?d|\().*)?$/],['cond',/^((relevante )?(medische )?(voorgeschiedenis|aandoeningen|diagnoses?|episodes?|episodelijst|probleemlijst|problemen|comorbiditeit|contra-?indicaties))$/],['',/^(metingen( en situatie)?|lab(oratorium)?(waarden|uitslagen|gegevens)?|bepalingen|sociaal|lichamelijk onderzoek|situatie|allergie(en|s)?|intoleranties?|gegevens( van de patient)?|patient(gegevens)?|follow-?up)$/]];
const AAND=[['hypx',/ernstige hypertensie/],['hyp',/hypertensie|hoge bloeddruk/],['hf',/hartfalen|decompensatio cordis/],['cor',/coronair|coronaire hartziekte|angina pectoris|myocardinfarct|hartinfarct|\b(?:n?stemi|cabg|pci)\b/],['cva',/\b(?:cva|tia)\b|beroerte|herseninfarct/],['pav',/perifeer (?:arterieel )?vaatlijden|\bpav\b|claudicatio|etalagebenen/],['af',/(?:atrium|boezem)fibrilleren|\bvkf\b/],['av',/\bav[- ]?blok/],['dm',/diabetes(?: mellitus)?(?: type)? ?(?:2|ii)\b|\bdm ?(?:type )?(?:2|ii)\b|\bdm2\b/],['cns',/chronische nier(?:schade|insufficientie)|nierinsufficientie|\bcns\b/],['astma',/\bastma\b/],['copd',/\bcopd\b/],['dep',/\bdepressie(?:f|ve)?\b/],['dem',/dementie|alzheimer/],['ost',/osteoporose/],['art',/artrose|chronische pijn/],['slaap',/slaapproble|slapeloosheid|insomnie|slaapstoornis/],['inc',/incontinentie/]];
const SITW=/geheugen|gevallen|valrisico|\bsuf|verward|delier|cogniti|levensverwachting/;
const NEE=/\b(?:geen|niet|zonder|uitgesloten|ontkent|vader|moeder|broer|zus|familie|fam)\b/;
const LABW=/\b(kalium|natrium|hba1c|kreatinine|creatinine|hb|hemoglobine|ldl(?:-cholesterol)?|inr|tsh|ferritine|albumine|(?:vitamine|vit\.?) ?(?:b12|d))\b[^0-9\n]{0,15}?\d+(?:[.,]\d+)?(?:\s*(?:mmol\/mol|mmol\/l|[µμu]mol\/l|nmol\/l|pmol\/l|g\/l|[µμu]g\/l|mu\/l|e\/l|%))?/gi;

const kaalNaam=n=>n.replace(/ \([^)]*\)$/,'');
/* Woorden die horen bij een zin, niet bij een regel in een medicatielijst. */
const PROZA=/\b(?:neemt|neem|nam|gebruikt|gebruik|slikt|slik|kreeg|krijgt|heeft|had|is|was|wil|vindt|sinds|omdat|klaagt|vergeet|helpt|werkt|zij|ze|hij|ik|mevrouw|meneer|patiente?|elke|iedere)\b/;
/* Welke zin hoort bij welke vraag van stap 1. De eerste die past, telt. */
const VRAAG=[['bijw',/bijwerking|droge mond|duizelig|misselijk|obstipatie|verstopping|jeuk|huiduitslag|hoest|spierpijn/],['zelf',/zelfzorg|kruiden|sint[- ]?jans|drogist|vrij verkrijgbaar|zonder recept|supplement/],['prak',/slikken|doorslik|openen|openkrijg|blister|verpakking|baxter|weekdoos|medicijnrol|pillendoos|inhalatietechniek|vergeet|praktisch/],['wens',/belangrijk|wil graag|zou graag|\bwens|\bhoopt|\bwil (?:niet|geen|minder|weer)\b/],['verw',/verwacht/],['erv',/ervar|ervaar|tevreden|\bbang\b|te veel (?:medic|pillen|tabletten)|liever (?:geen|minder)/],['klacht',/klacht|klaagt|\bpijn|\bmoe\b|vermoeid|slaapt|\bsuf|benauwd|\blast van|\bhelpt|\bwerkt/]];
const gebruik=s=>/niet gestopt/.test(s)?'':/gestopt|gestaakt|(?:gebruikt|neemt|slikt)\b.*\bniet(?! altijd| elke| iedere| vaak)\b/.test(s)?'Gebruikt het niet (meer)':/vaker|minder vaak|\bextra\b|vergeet|slaat .*over|overgeslagen|anders dan|\bhalve|dubbele|af en toe|\bsoms\b|bijna elke dag|niet (?:altijd|elke|iedere)|alleen (?:als|bij)|op eigen initiatief|\bzelf (?:verhoogd|verlaagd)/.test(s)?'Anders dan voorgeschreven':/(?:zoals|als|volgens) voorgeschreven|volgens voorschrift|trouw/.test(s)?'Zoals voorgeschreven':'';

/* Geeft voorstellen met de regel waar ze vandaan komen. Neemt zelf niets over. */
function lees(txt,today=new Date()){
  const r={f:{},meds:[],cond:[],other:[],sit:{},rest:[]};
  const rows=[];let sec='',hint='';
  for(const l of txt.replace(/\r/g,'').split('\n')){let t=l.replace(/\s+/g,' ').replace(/^[\s\-•*·–|]+/,'').trim();if(!t)continue;
    /* Een vraag met het antwoord erachter, of op de volgende regels. */
    const vq=Q.find(x=>low(t).startsWith(low(x[1]))),vr=vq?[t,vq[1],t.slice(vq[1].length).replace(/^[\s|:]+/,'')]:/^([^?|]{8,140}\?)[\s|:]*(.*)$/.exec(t),vk=vr&&sec!=='plan'&&(Q.find(x=>low(x[1])===low(vr[1]))?.[0]||VRAAG.find(x=>x[1].test(low(vr[1])))?.[0]);
    if(vk){sec='ana';hint=vk;if(vr[2])rows.push({t:/^(?:ja|nee|soms|geen)\b.{0,3}$/i.test(vr[2])&&!Q.some(x=>low(x[1])===low(vr[1]))?vr[1]+' '+vr[2]:vr[2],sec,hint,nr:rows.length,used:false});continue}
    const tr=/^([^|]{3,45}?) \| (.+)$/.exec(t);if(tr&&KOP.find(x=>x[0]==='ana'&&x[1].test(low(tr[1]))))t=tr[1]+': '+tr[2];
    const m=/^([^:|]{3,45}?)\s*(?::\s*(.*)|)$/.exec(t),k=m&&KOP.find(x=>x[1].test(low(m[1])));
    if(k){const s=/^(allergie|intoleran)/.test(low(m[1]))?'all':k[0];if(m[2]&&(s===''||s==='all')){rows.push({t:s?m[2]:t,sec:s,nr:rows.length,used:false});continue}sec=s;hint=s==='ana'?VRAAG.find(x=>x[1].test(low(m[1])))?.[0]||'':'';if(!m[2])continue;t=m[2]}
    rows.push({t,sec,hint,nr:rows.length,used:false})}
  const zonderDatum=s=>s.replace(/\b\d{1,2}[-/. ]\d{1,2}[-/. ](?:19|20)?\d{2}\b(?!\s*mm)/g,' ').replace(/\b(?:19|20)\d{2}-\d{2}-\d{2}\b/g,' ');
  const zet=(k,v,o,why='')=>{v=String(v).replace('.',',');const c=r.f[k];o.used=o.meet=true;if(!c)r.f[k]={v,src:o.t,why};else if(c.v!==v&&!c.why.includes('Ook gevonden'))c.why=(c.why?c.why+' ':'')+`Ook gevonden: ${v}. Kies de juiste waarde.`};

  /* Metingen */
  for(const o of rows){if(o.sec==='plan')continue;const l=low(o.t);let m;
    if(m=/\b(?:geb(?:oortedatum|oren|\.? ?dat(?:um)?)?)\b[^0-9]{0,12}(\d{1,2})[-/. ](\d{1,2})[-/. ](\d{4})/.exec(l)){const[,d,mo,y]=m.map(Number),a=today.getFullYear()-y-((today.getMonth()+1)*100+today.getDate()<mo*100+d?1:0);if(a>=18&&a<=120)zet('age',a,{...o,t:'Berekend uit de geboortedatum. De datum zelf wordt niet bewaard.'});o.used=o.meet=true}
    const s=zonderDatum(o.t).replace(/1[.,]73 ?m?[²2]?/g,' ').replace(/ckd-?epi[ (]*\d{4}\)?/gi,'CKD-EPI'),q=low(s);
    if(m=/leeftijd[^0-9]{0,8}(\d{2,3})\b/.exec(q)||/\b(\d{2,3})[- ]?jarige/.exec(q)||/\b(?:vrouw|man|mevrouw|mevr|mw|meneer|dhr|heer|patiente?)\b[^0-9]{0,15}\b(\d{2,3}) ?(?:jaar|jr|j)\b/.exec(q)||/\b(\d{2,3}) ?(?:jaar|jr) oud\b/.exec(q)||/\b(\d{2,3}) ?(?:jaar|jr)\b\W{0,4}(?:vrouw|man)\b/.exec(q))if(+m[1]>=18&&+m[1]<=120)zet('age',m[1],o);
    if(m=/geslacht\W{0,4}(vrouw|v\b|man|m\b)/.exec(q)||/jarige (vrouw|man)\b/.exec(q)||/^(?:patient\W+)?(vrouw|man)\b,? ?(?:\(?\d|$)/.exec(q)||/\d ?(?:jaar|jr)\W{0,4}(vrouw|man)\b/.exec(q)||/\b(mevrouw|mevr|mw|meneer|dhr|de heer)\b/.exec(q))zet('sex',/^(v|mevr|mw)/.test(m[1])?'Vrouw':'Man',o);
    if(m=/\b(?:e-?gfr|gfr|ckd-epi|mdrd)\b[^0-9<>]{0,30}([<>])?\s*(\d{1,3}(?:[.,]\d+)?)/.exec(q))zet('egfr',m[2],o,m[1]?`In de tekst staat ${m[1]} ${m[2]}.`:'');
    if(m=/\b(?:pols|polsfrequentie|hartfrequentie|hartslag|hf(?=\W{0,3}\d))\b[^0-9]{0,25}(\d{2,3})\b/.exec(q))zet('pols',m[1],o);
    if(m=/(?:bloeddruk|tensie|\brr\b|\bbd\b)[^0-9]{0,25}(\d{2,3}) ?\/ ?(\d{2,3})\b/.exec(q)||/\b(\d{2,3}) ?\/ ?(\d{2,3}) ?mm ?hg/.exec(q)){zet('sys',m[1],o);zet('dia',m[2],o)}
    const lb=s.match(LABW);if(lb&&!DOSIS.test(s.replace(LABW,' '))){o.used=o.meet=true;const c=r.f.lab;if(!c)r.f.lab={v:lb.join('; '),src:o.t,why:''};else{const nw=lb.filter(x=>!c.v.includes(x));if(nw.length){c.v+='; '+nw.join('; ');c.src+=' / '+o.t}}}
  }

  /* Medicatie. Eerst alle vermeldingen verzamelen, daarna samenvoegen: de medicatielijst gaat voor, een vermelding in lopende tekst maakt nooit een tweede regel. */
  const NIEUW=new RegExp('^[a-z][a-z0-9/+\\- ]{3,40}? \\d+(?:[.,]\\d+)?\\s*'+EENH+'(?![a-z])','i'),alle=[];
  const vind=s=>{let q=low(s);const h=[];for(const z of ZOEK){let m;while(m=z.re.exec(q)){h.push({d:z.d,i:m.index,n:m[0].length});q=q.slice(0,m.index)+'#'.repeat(m[0].length)+q.slice(m.index+m[0].length)}}return h.sort((a,b)=>a.i-b.i)};
  const met=(n,dose,o,why,on,lijst)=>{const eigen=/\.?\s*(Anders dan voorgeschreven|Gebruikt het niet \(meer\))\s*(?:\((.*)\))?/.exec(dose);if(eigen)dose=dose.slice(0,eigen.index);dose=dose.split(/\.\s+(?=[A-Z])/)[0];
    dose=dose.replace(/\[niet gecontroleerd[^\]]*\]/i,'').replace(/^[\s,;:.|)\-]+|[\s,;:|(\-]+$/g,'').replace(/\s*\|\s*/g,', ').replace(/\s+/g,' ').slice(0,120);
    if(lijst||o.sec!=='ana')o.used=true;alle.push({n,dose,src:o.t,why,on,lijst,use:eigen?.[1]||'',note:eigen?.[2]||''})};
  for(const o of rows){
    const lab=LAB.test(o.t),delen=[];
    for(const p of o.t.split(/;\s*|,\s+/)){if(delen.length&&!vind(p).length&&!NIEUW.test(p))delen[delen.length-1]+=', '+p;else delen.push(p)}
    const vl=VLAG.find(x=>x[0].test(o.t));
    const oordeel=heeft=>o.sec==='plan'?'Staat onder een plan of advies, niet in de medicatielijst.':o.sec==='all'?'Staat onder allergie of overgevoeligheid.':vl?`Op deze regel staat iets over ${vl[1]}.`:!heeft&&o.sec!=='med'?'Alleen genoemd in de tekst, zonder sterkte of gebruik.':'';
    /* Een lijstregel begint met het middel (of een nummer of sterkte), of is een tabelrij. */
    const inLijst=(voor,na,dose)=>!['plan','all','ana','cond'].includes(o.sec)&&(o.sec==='med'||DOSIS.test(dose))&&(/\|/.test(o.t)||(/^[\s\d.,)]*$/.test(voor.replace(DOSIS,''))&&!PROZA.test(low(na.split(/\d/)[0]))));
    for(const p of delen){const h=vind(p);
      h.forEach((x,i)=>{const voor=p.slice(i?h[i-1].i+h[i-1].n:0,x.i),na=p.slice(x.i+x.n,h[i+1]?.i),dose=(!i&&(DOSIS.test(voor)&&!DOSIS.test(na)||GEBRUIK.test(voor)&&!GEBRUIK.test(na))?voor+' ':'')+na,heeft=DOSIS.test(dose)||GEBRUIK.test(dose);
        /* De toedieningsweg bepaalt bij enkele middelen of het om het middel uit de lijst gaat. */
        const weg=/ \((.*)\)$/.exec(x.d.n)?.[1],mg=/(\d+(?:[.,]\d+)?)\s*mg/i.exec(dose),ok=!weg||(weg==='inhalatie'?/inhal|aerosol|poeder|puf|diskus|turbuhaler/i:weg==='oraal'?/tablet|\btabl?\b|caps|oraal/i:null)?.test(p)||(weg==='lage dosis'&&mg&&+mg[1].replace(',','.')<=100);
        const w=oordeel(heeft);met(ok?x.d.n:kaalNaam(x.d.n),dose,o,w||(ok?'':`Toedieningsweg of sterkte is niet duidelijk. Kies zo nodig “${x.d.n}”.`),!w,inLijst(voor,na,dose))});
      if(h.length||lab||o.sec==='ana')continue;
      const woord=(low(p).match(/[a-z0-9|]{7,}/g)||[]).map(w=>[w,ZOEK.find(z=>!z.d.n.includes('/')&&!z.d.n.includes(' ')&&near(w,low(z.d.n)))]).find(x=>x[1]);
      const heeft=DOSIS.test(p);
      if(woord&&(heeft||o.sec==='med')){const i=low(p).indexOf(woord[0]),na=p.slice(i+woord[0].length),w=oordeel(true);met(woord[1].d.n,na,o,`In de tekst staat “${woord[0]}”. Klopt deze naam? ${w}`.trim(),!w,inLijst(p.slice(0,i),na,na));continue}
      const m=/^(?:\d+[.)]\s*)?([a-z][a-z0-9/+\-]*(?: [a-z0-9/+\-]+){0,3}?)[\s|,:]+(?=\d)/i.exec(p.replace(/\s*\|\s*/g,' '));
      if(m&&m[1].length>3&&!PROZA.test(low(m[1]))&&heeft&&(GEBRUIK.test(p)||o.sec==='med')){const w=oordeel(true);met(m[1].toLowerCase(),p.replace(/\s*\|\s*/g,' ').replace(/^\d+[.)]\s*/,'').slice(m[1].length),o,('Staat niet in de lijst van de app. '+w).trim(),!w,true)}
    }}
  const naam=n=>fold(kaalNaam(n)),delenVan=n=>naam(n).split('/'),sterkte=s=>(DOSIS.exec(s)?.[0]||'').replace(/\s/g,'').replace(',','.').toLowerCase();
  const DUB='Staat twee keer in de medicatielijst met een andere sterkte. Haal een vinkje weg als dat niet klopt.';
  for(const c of alle.filter(c=>c.lijst)){const z=r.meds.filter(x=>naam(x.n)===naam(c.n)),a=z.find(x=>!sterkte(x.dose)||!sterkte(c.dose)||sterkte(x.dose)===sterkte(c.dose));
    if(a){if(c.on&&!a.on||c.on===a.on&&!sterkte(a.dose)&&c.dose)Object.assign(a,c);continue}
    if(z.length&&c.on&&z.some(x=>x.on)){z.forEach(x=>{if(x.on&&!x.why.includes(DUB))x.why=(x.why+' '+DUB).trim()});c.why=(c.why+' '+DUB).trim()}
    r.meds.push(c)}
  const lijst=r.meds.some(m=>m.on);
  for(const c of alle.filter(c=>!c.lijst)){
    if(r.meds.some(x=>x.lijst&&delenVan(c.n).every(s=>delenVan(x.n).includes(s))))continue;
    if(lijst&&c.on)c.why=('Staat niet in de medicatielijst, wel in de tekst. Gebruikt de patiënt dit? '+c.why).trim();
    const a=r.meds.find(x=>naam(x.n)===naam(c.n));if(!a)r.meds.push(c);else if(c.on&&!a.on||c.on===a.on&&!sterkte(a.dose)&&sterkte(c.dose))Object.assign(a,c)}

  /* Anamnese: zinnen verdelen over de vragen van stap 1 en over de middelen. Wat nergens past, blijft als losse zin staan. */
  const stuk=[],past=s=>VRAAG.find(x=>x[1].test(low(s)))?.[0];
  for(const o of rows){const ana=o.sec==='ana';if(!ana&&(o.sec||o.meet&&o.t.split(' ').length<7||!PROZA.test(low(o.t))||alle.some(c=>c.lijst&&c.src===o.t)||o.t.split(' ').length<4||!(past(o.t)||vind(o.t).length)))continue;
    const v=stuk.at(-1);if(v&&ana&&v.o.sec==='ana'&&v.na===o.nr&&v.hint===o.hint&&!/[.!?:]$/.test(v.t)&&/^[a-z(]/.test(o.t)){v.t+=' '+o.t;v.na=o.nr+1}else stuk.push({t:o.t,o,hint:o.hint,na:o.nr+1});o.used=true}
  r.ana={text:stuk.map(x=>x.t).join('\n'),q:{},rest:[]};
  for(const b of stuk)for(const z of b.t.split(/(?<=[.!?])\s+(?=\S)/)){if(!z.trim())continue;let k=b.hint||past(z),raak=false;
    for(const d of z.split(/[,;]\s+|\s+maar\s+/)){const h=[...new Set(vind(d).map(x=>naam(x.d.n)))],g=r.meds.filter(m=>h.some(n=>n.split('/').every(s=>delenVan(m.n).includes(s))));
      for(const m of g){raak=true;if(!m.note.includes(z))m.note=(m.note+' '+z).trim();if(h.length===1&&!m.use)m.use=gebruik(low(d))}}
    if(k){const q=r.ana.q[k]||'';if(!q.includes(z))r.ana.q[k]=(q+' '+z).trim()}else if(!raak)r.ana.rest.push(z)}

  /* Aandoeningen en situatie */
  const heb=new Map();
  for(const o of rows){if(o.sec==='plan'||o.sec==='all')continue;
    for(const zin of o.t.split(/[.;|]\s+|,\s+|\|/)){let q=low(zin),raak=false;
      for(const[k,re]of AAND){const m=re.exec(q);if(!m)continue;raak=true;const neg=NEE.test(q.slice(0,m.index))||/^\W{0,3}(?:nee|uitgesloten|niet)\b/.test(q.slice(m.index+m[0].length));q=q.replace(m[0],'#');const c=heb.get(k);
        if(!c){const n={k,src:o.t,on:!neg,why:neg?'De tekst lijkt dit te ontkennen of gaat over familie.':''};heb.set(k,n);r.cond.push(n)}else if(!c.on&&!neg)Object.assign(c,{on:true,src:o.t,why:''});o.used=true}
      if(!raak&&/diabetes|suikerziekte/.test(q)&&!NEE.test(q)&&!/insipidus/.test(q)&&!r.other.some(x=>/^Diabetes/.test(x.v))){raak=true;o.used=true;const t1=/type ?(?:1|i)\b/.test(q);r.other.push({v:t1?'Diabetes mellitus type 1':'Diabetes (type niet vermeld)',src:o.t,on:true})}
      const kaal=zonderDatum(zin).replace(/\b(?:19|20)\d{2}\b/g,' ').replace(/[,;\n]/g,' ').replace(/[()]/g,' ').replace(/\s+/g,' ').replace(/^[\s:\-]+|[\s:.\-]+$/g,'');
      if(!raak&&o.sec==='cond'&&!vind(zin).length&&/[a-z]{3}/i.test(kaal)&&kaal.length<=60&&!NEE.test(q)&&!SITW.test(q)&&!r.other.some(x=>low(x.v)===low(kaal))){const lang=kaal.split(' ').length>3;r.other.push({v:kaal,src:o.t,on:!lang,why:lang?'Is dit een aandoening? Zet dan een vinkje.':''});o.used=true}
    }
    const q=low(o.t),sit=(k,re,ja=x=>true)=>{const m=re.exec(q);if(!m||!ja(q))return;const na=q.slice(m.index+m[0].length),voor=q.slice(0,m.index).split(/[.;,|]/).pop(),v=/^[^.;,|a-z]{0,4}(?:nee|geen|niet|laag)\b/.test(na)||/\b(?:geen|niet|zonder|ontkent)\b/.test(voor)?'nee':'ja',c=r.sit[k];o.used=true;
      if(!c)r.sit[k]={v,src:o.t,why:''};else if(c.v!==v)Object.assign(c,{v:'',why:'De tekst spreekt zichzelf tegen. Kies zelf.'})};
    sit('val',/valrisico|valpartij|valincident|valgevaar|\bgevallen\b/,x=>!/(?:sommige|alle|veel|enkele|andere|deze) gevallen/.test(x));
    sit('cog',/cognitieve (?:achteruitgang|stoornis|klachten|problemen)|geheugen(?:klachten|problemen|verlies|stoornis)|dementie|alzheimer|\bdelier\b|\bsuf(?:heid)?\b|\bverward(?:heid)?\b/,x=>!/\b(?:vader|moeder|broer|zus|familie)\b/.test(x));
    sit('lev',/levensverwachting[^0-9.;]{0,25}(?:korter|minder|<|kleiner)[^0-9a-z]*(?:dan )?(?:een|1) jaar/);
  }
  r.rest=rows.filter(o=>!o.used).map(o=>o.t);
  return r}
