'use strict';
/* Geneesmiddelen, bronnen en signaalregels. Dit bestand laat je door een apotheker controleren. */
/* ---------- Geneesmiddelen: [stofnaam, groepen, ACB-score]. ACB: schaal 2012, Regenstrief Institute. 'x' = anticholinerg maar niet in die schaal ---------- */
const D=[];
const add=(g,s)=>s.split(',').forEach(x=>{const[n,a]=x.trim().split(':');D.push({n,g:g?g.split(' '):[],acb:a==='x'?'x':+(a||0)})});
add('benzo','alprazolam:1,bromazepam,brotizolam,chloordiazepoxide,clobazam,clonazepam,clorazepinezuur:1,diazepam:1,flunitrazepam,flurazepam,loprazolam,lorazepam,lormetazepam,midazolam,nitrazepam,oxazepam,prazepam,temazepam,zolpidem,zopiclon');
add('nsaid','celecoxib,diclofenac,etoricoxib,ibuprofen,indometacine,ketoprofen,meloxicam,nabumeton,naproxen,piroxicam,diclofenac/misoprostol');
add('nsaid ppi','naproxen/esomeprazol');
add('ace','captopril:1,enalapril,fosinopril,lisinopril,perindopril,quinapril,ramipril,zofenopril');
add('ace thiazide','enalapril/hydrochloorthiazide,lisinopril/hydrochloorthiazide,perindopril/indapamide');
add('ace ccb','perindopril/amlodipine');
add('arb','candesartan,eprosartan,irbesartan,losartan,olmesartan,telmisartan,valsartan,sacubitril/valsartan');
add('arb thiazide','candesartan/hydrochloorthiazide,irbesartan/hydrochloorthiazide,losartan/hydrochloorthiazide,telmisartan/hydrochloorthiazide,valsartan/hydrochloorthiazide');
add('arb ccb','valsartan/amlodipine');
add('bb','acebutolol,atenolol:1,bisoprolol,carvedilol,celiprolol,labetalol,metoprolol:1,nebivolol,pindolol,propranolol,sotalol');
add('che','donepezil,galantamine,rivastigmine');
add('statine lipid','atorvastatine,fluvastatine,pravastatine,rosuvastatine,simvastatine,ezetimibe/simvastatine,atorvastatine/ezetimibe');
add('lipid','ezetimibe,bezafibraat,ciprofibraat,gemfibrozil,alirocumab,evolocumab');
add('ccb','amlodipine,barnidipine,felodipine,lercanidipine,nifedipine:1');
add('','diltiazem,verapamil,digoxine:1,amiodaron,flecainide,disopyramide:1,ivabradine,hydralazine:1,isosorbidemononitraat:1,isosorbidedinitraat:1,nitroglycerine,spironolacton,eplerenon');
add('thiazide','hydrochloorthiazide,chloortalidon:1,indapamide,triamtereen/hydrochloorthiazide:1');
add('lis','furosemide:1,bumetanide');
add('doac','apixaban,dabigatran,edoxaban,rivaroxaban');
add('vka','acenocoumarol,fenprocoumon');
add('','acetylsalicylzuur (lage dosis),carbasalaatcalcium,clopidogrel,prasugrel,ticagrelor,dipyridamol:1');
add('ppi','esomeprazol,lansoprazol,omeprazol,pantoprazol,rabeprazol');
add('','famotidine,cimetidine:1');
add('ssri','citalopram,escitalopram,fluoxetine,fluvoxamine:1,paroxetine:3,sertraline');
add('tca','amitriptyline:3,clomipramine:3,imipramine:3,nortriptyline:3');
add('','bupropion:1,duloxetine,mirtazapine,trazodon:1,venlafaxine:1,lithium');
add('','aripiprazol:1,clozapine:3,haloperidol:1,levomepromazine:2,olanzapine:3,paliperidon:1,pimozide:2,quetiapine:3,risperidon:1');
add('spasmo','darifenacine:3,fesoterodine:3,oxybutynine:3,solifenacine:3,tolterodine:3');
add('','mirabegron,tamsulosine,alfuzosine,doxazosine,finasteride,dutasteride');
add('','amantadine:2,biperideen:x,trihexyfenidyl:3,levodopa/carbidopa,levodopa/benserazide,pramipexol,ropinirol,rasagiline');
add('','carbamazepine:2,oxcarbazepine:2,gabapentine,lamotrigine,levetiracetam,pregabaline,valproinezuur,fenytoine');
add('','cetirizine:1,clemastine:3,desloratadine:1,hydroxyzine:3,levocetirizine:1,loratadine:1,promethazine:3');
add('','buprenorfine,codeine:1,fentanyl:1,morfine:1,oxycodon,tramadol,paracetamol,paracetamol/codeine:1,colchicine:1,allopurinol');
add('','metformine,empagliflozine,dapagliflozine,canagliflozine,liraglutide,dulaglutide,semaglutide,insuline glargine,insuline degludec,insuline aspart,insuline isofaan');
add('su','gliclazide,glimepiride,tolbutamide');
add('dpp','sitagliptine,linagliptine,saxagliptine,vildagliptine');
add('','levothyroxine,prednisolon,prednison:1,hydrocortison (oraal):1,dexamethason,methotrexaat,theofylline:1,loperamide:1');
add('bis','alendroninezuur,risedroninezuur,ibandroninezuur,zoledroninezuur');
add('','denosumab,calciumcarbonaat,calciumcarbonaat/colecalciferol,colecalciferol,cyanocobalamine,foliumzuur,ferrofumaraat,lactulose,macrogol');
add('laba','formoterol,salmeterol,indacaterol,beclometason/formoterol,budesonide/formoterol,fluticason/salmeterol');add('lama','tiotropium,glycopyrronium,umeclidinium');
add('','salbutamol,ipratropium,beclometason (inhalatie),budesonide (inhalatie),fluticason (inhalatie)');
D.sort((a,b)=>a.n.localeCompare(b.n,'nl'));
const fold=s=>String(s).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').trim();
const byName=new Map(D.map(d=>[fold(d.n),d]));
const G={benzo:'benzodiazepinen en verwante slaapmiddelen',nsaid:'NSAID’s',ace:'ACE-remmers',arb:'angiotensine-II-antagonisten',bb:'bètablokkers',che:'cholinesteraseremmers',statine:'statines',ccb:'calciumantagonisten (dihydropyridinen)',thiazide:'thiazidediuretica',lis:'lisdiuretica',doac:'DOAC’s',vka:'vitamine K-antagonisten',ppi:'protonpompremmers',ssri:'SSRI’s',tca:'tricyclische antidepressiva',spasmo:'urologische spasmolytica',su:'sulfonylureumderivaten',dpp:'DPP4-remmers',bis:'bisfosfonaten',laba:'langwerkende luchtwegverwijders (LABA)',lama:'langwerkende luchtwegverwijders (LAMA)'};
const C=[['hyp','Hypertensie','Cardiovasculair risicomanagement'],['hypx','Ernstige hypertensie','Cardiovasculair risicomanagement'],['hf','Hartfalen','Hartfalen'],['cor','Coronaire hartziekte','Cardiovasculair risicomanagement'],['cva','CVA of TIA','Beroerte'],['pav','Perifeer arterieel vaatlijden','Perifeer arterieel vaatlijden'],['af','Atriumfibrilleren','Atriumfibrilleren'],['av','AV-blok',''],['dm','Diabetes mellitus type 2','Diabetes mellitus type 2'],['cns','Chronische nierschade','Chronische nierschade'],['astma','Astma','Astma bij volwassenen'],['copd','COPD','COPD'],['dep','Depressie','Depressie'],['dem','Dementie','Dementie'],['ost','Osteoporose','Fractuurpreventie'],['art','Pijn of artrose','Pijn'],['slaap','Slaapproblemen','Slaapproblemen en slaapmiddelen'],['inc','Urine-incontinentie','']];
const Q=[['verw','Wat verwacht de patiënt van de medicatie?'],['erv','Hoe ervaart de patiënt de medicijnen, nu en eerder?'],['klacht','Welke klachten zijn er? Werkt de behandeling?'],['bijw','Zijn er bijwerkingen?'],['zelf','Welke zelfzorg- of kruidenmiddelen gebruikt de patiënt?'],['prak','Zijn er praktische problemen, zoals slikken of openen?'],['wens','Wat vindt de patiënt het belangrijkst?']];
const TYPES=['Onderbehandeling','Niet-effectieve behandeling','Overbehandeling','Mogelijke bijwerking','Contra-indicatie of interactie','Onjuiste dosering','Probleem bij gebruik'];
const STOP='https://richtlijnendatabase.nl/gerelateerde_documenten/file/35299/1/260018%20-%20STOP-NL%20V2%20instrumentPDF_v6.pdf';
const STRIP='https://richtlijnendatabase.nl/gerelateerde_documenten/bijlage/35298/1/7/Voorbeeld%20gestructureerde%20medicatiebeoordeling.html';
const ACB='https://www.hii.iu.edu/resources/anticholinergic-cognitive-burden-scale.pdf';
const NHG='https://richtlijnen.nhg.org/';

/* ---------- Regels ---------- */
const num=(v,lo,hi)=>{const s=String(v??'').trim().replace(',','.');if(!/^\d+(\.\d+)?$/.test(s))return null;const n=+s;return n>=lo&&n<=hi?n:null};
const R={age:[18,120],egfr:[1,200],pols:[20,250],sys:[50,300],dia:[20,200]};
const val=(p,k)=>num(p[k],...R[k]);
const info=m=>byName.get(fold(m.n));
/* Werkzame stoffen uit de naam: 'paracetamol/codeine' bevat er twee. Een toevoeging tussen haakjes telt niet mee. */
const stoffen=d=>d.n.replace(/ \(.*\)$/,'').split('/');
const list=a=>a.length<2?a.join(''):a.slice(0,-1).join(', ')+' en '+a.at(-1);
const cap=s=>s.charAt(0).toUpperCase()+s.slice(1);
function signals(p){
  const out=[],ms=p.meds.map(m=>({...m,d:info(m)})).filter(m=>m.d),inG=g=>ms.filter(m=>m.d.g.includes(g)),c=k=>p.cond.includes(k);
  const egfr=val(p,'egfr'),pols=val(p,'pols');
  const s=(code,meds,title,why,type)=>out.push({key:code+':'+meds.map(m=>m.id).sort().join('+'),code,meds,title,why,type});
  const dub=new Map();
  for(const g in G){const x=inG(g);if(x.length<2)continue;const k=x.map(m=>m.id).join('+');dub.has(k)?dub.get(k).g.push(G[g]):dub.set(k,{x,g:[G[g]]})}
  for(const{x,g}of dub.values())s('A4',x,'Mogelijke dubbelmedicatie',`${cap(list(x.map(m=>m.n)))} horen bij dezelfde ${g.length>1?'groepen':'groep'}: ${list(g)}. Ga na of de combinatie bedoeld is.`,TYPES[2]);
  /* Eigen uitbreiding van A4: dezelfde werkzame stof, ook in combinatiepreparaten. Alleen als de groepsregel deze middelen nog niet samen noemt. */
  for(const st of new Set(ms.flatMap(m=>stoffen(m.d)))){const x=ms.filter(m=>stoffen(m.d).includes(st));
    if(x.length>1&&!out.some(o=>o.code==='A4'&&x.every(m=>o.meds.includes(m))))s('A4',x,'Mogelijke dubbelmedicatie',`${new Set(x.map(m=>m.d.n)).size===1?`${cap(x[0].d.n)} staat ${x.length} keer in de lijst.`:`${cap(list(x.map(m=>m.n)))} bevatten dezelfde werkzame stof: ${st}.`} Ga na of dit bedoeld is. A4 gaat over middelen uit dezelfde groep; de app past dit ook toe op dezelfde werkzame stof.`,TYPES[2])}
  if(p.val==='ja')inG('benzo').forEach(m=>s('B1',[m],`${cap(m.n)} bij valrisico`,'Benzodiazepinen en verwante slaapmiddelen kunnen de kans op vallen vergroten.',TYPES[3]));
  if(p.cog==='ja'){const x=ms.filter(m=>m.d.acb>0),t=x.reduce((a,m)=>a+m.d.acb,0);if(t>=2)s('C5',x,`Anticholinerge belasting: ACB-score ${t}`,`Opgeteld: ${x.map(m=>m.n+' '+m.d.acb).join(', ')}. De grens is 2 bij achteruitgang van de cognitie, sufheid of een delier.`,TYPES[3])}
  const ras=[...new Set([...inG('ace'),...inG('arb')])];
  inG('nsaid').forEach(m=>{const w=[];if(egfr!==null&&egfr<60)w.push(`eGFR ${String(egfr).replace('.',',')} (grens 60 ml/min)`);if(c('hf'))w.push('hartfalen');if(c('hypx'))w.push('ernstige hypertensie');if(c('cor')||c('cva')||c('pav'))w.push('hart- of vaatziekte in de voorgeschiedenis');if(ras.length)w.push('combinatie met '+list(ras.map(r=>r.n)));
    if(w.length)s('E1',[m],`${cap(m.n)} (NSAID) met verhoogd risico`,'Reden: '+list(w)+'.',TYPES[4])});
  const br=(g,code,lim,name)=>inG(g).forEach(m=>{const w=[];if(pols!==null&&pols<lim)w.push(`pols ${String(pols).replace('.',',')}/min (grens ${lim})`);if(c('av'))w.push('AV-blok');if(w.length)s(code,[m],`${cap(m.n)} (${name}) bij ${pols!==null&&pols<lim?'trage pols':'AV-blok'}`,'Reden: '+list(w)+'.',TYPES[4])});
  br('bb','E7',50,'bètablokker');br('che','E9',60,'cholinesteraseremmer');
  if(p.lev==='ja')inG('lipid').forEach(m=>s('G1',[m],`${cap(m.n)} bij beperkte levensverwachting`,'Bij een geschatte levensverwachting korter dan een jaar weegt het voordeel van preventie mogelijk niet meer op tegen de last.',TYPES[2]));
  return out}
function gaps(p){
  const g=[],ms=p.meds.map(m=>({...m,d:info(m)})),has=x=>ms.some(m=>m.d?.g.includes(x)),a=val(p,'age');
  const un=ms.filter(m=>!m.d);if(un.length)g.push(`Niet gecontroleerd, want niet in de lijst: ${list(un.map(m=>m.n))}.`);
  if(a===null)g.push('De leeftijd ontbreekt. STOP-NL geldt voor kwetsbare ouderen vanaf 70 jaar.');else if(a<70)g.push('De patiënt is jonger dan 70 jaar. STOP-NL is voor deze leeftijd niet bedoeld.');
  if(has('nsaid')&&val(p,'egfr')===null)g.push('De eGFR ontbreekt, dus de nierfunctie bij de NSAID is niet meegewogen.');
  if((has('bb')||has('che'))&&val(p,'pols')===null)g.push('De pols ontbreekt, dus een trage pols is niet meegewogen.');
  if(has('benzo')&&!p.val)g.push('Het valrisico is onbekend, dus slaap- en kalmeringsmiddelen zijn daar niet op beoordeeld.');
  if(!p.cog&&ms.some(m=>m.d?.acb))g.push('Het is onbekend of de cognitie achteruitgaat, dus de anticholinerge belasting is niet beoordeeld.');
  if(!p.lev&&has('lipid'))g.push('De levensverwachting is onbekend, dus de lipidenverlager is daar niet op beoordeeld.');
  if(ms.some(m=>m.d?.acb==='x'))g.push('Biperideen werkt anticholinerg maar staat niet in de gebruikte ACB-schaal. De ACB-score kan te laag zijn.');
  return g}
