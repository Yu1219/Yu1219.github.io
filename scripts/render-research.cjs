// Render the complete public site from its data. Run with node scripts/render-research.cjs.
const fs = require('node:fs');
const path = require('node:path');
const publications = require('./publications.cjs');
const root = path.resolve(__dirname, '..');
const data = Object.fromEntries(['profile','career','projects','themes','skills','patents','publications']
  .map(name => [name, JSON.parse(fs.readFileSync(path.join(root, 'content', name + '.json'), 'utf8'))]));
const {profile, career, projects} = data;
const escape = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const person = s => escape(s).replace(/Sakurai Y|Yu SAKURAI|Yu Sakurai|遊 櫻井/g, '<strong>$&</strong>');
const paths = {
  out: 'M6 18 18 6M6 6h12v12',
  up: 'M12 20V4m-7 7 7-7 7 7',
  down: 'M12 4v16m-7-7 7 7 7-7',
  right: 'M4 12h16m-7-7 7 7-7 7',
  plus: 'M4 12h16M12 4v16',
  menu: 'M2 7h20M2 17h20',
  close: 'M5 5l14 14m0-14L5 19',
  download: 'M12 2.5V15m-5-5 5 5 5-5M4 15v5.5h16V15',
  mail:'M3 5.5h18v13H3z M3 6l9 7 9-7',
  pin:'M19 10c0 5-7 12-7 12S5 15 5 10a7 7 0 1 1 14 0ZM15 10a3 3 0 1 1-6 0 3 3 0 1 1 6 0',
  book:'M2 5q5-2 10 1 5-3 10-1v15q-5-2-10 1-5-3-10-1ZM12 6v15M5 9q2-.7 4 .3M5 13q2-.7 4 .3',
  document:'M5 2h10l4 4v6M15 2v5h4M5 2v19h6m-3-10h5m-5-4h3m-3 8h2M20.5 16a3.5 3.5 0 1 1-7 0 3.5 3.5 0 1 1 7 0m-6 2.5-1 4 3.5-1.6 3.5 1.6-1-4',
  award:'M18 8.5a6.5 6.5 0 1 1-13 0 6.5 6.5 0 1 1 13 0M15 8.5a3.5 3.5 0 1 1-7 0 3.5 3.5 0 1 1 7 0M7 13l-2 9 6.5-3 6.5 3-2-9',
  eye:'M1.5 12q10.5-16 21 0-10.5 16-21 0ZM16 12a4 4 0 1 1-8 0 4 4 0 1 1 8 0',
  manufacturing:'M3 21V10l6 3V9l6 4V3h5l1 18ZM7 17h1m3 0h1m3 0h1',
  review:'M15 15l6 6M17 10a7 7 0 1 1-14 0 7 7 0 1 1 14 0M7 10l2 2 4-4'
};
const icon = (id) => `<svg class="icon i-${id}" aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="${paths[id]}"/></svg>`;
const link=(url,label,cls='') => /^https:\/\//.test(url)?`<a class="${cls}" href="${escape(url)}" target="_blank" rel="noopener noreferrer">${label} ${icon('out')}</a>`:'';
const cv=`<a class="action" href="${escape(profile.cv)}" download="Yu_Sakurai_CV.pdf">${icon('download')}Download CV <span>PDF</span></a>`;
const linkedin=link(profile.links.find(l=>l.label==='LinkedIn').url,'LinkedIn','external');
const logo=`<svg class="symbol" viewBox="0 0 40 40" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8"><circle cx="20" cy="20" r="17" stroke-dasharray=".1 4.35" stroke-width="3.1" stroke-linecap="round"/><circle cx="20" cy="20" r="11.5"/><path d="M12.5 21c7-13 8 11 15-2" stroke-linecap="round"/></svg>`;
const home = 'https://yu1219.github.io/';
const schema = {
  '@context':'https://schema.org','@type':'ProfilePage','@id':home+'#profile',url:home,
  name:profile.seo.title,description:profile.seo.description,inLanguage:'en',
  mainEntity:{'@type':'Person','@id':home+'#person',name:profile.name,url:home,jobTitle:profile.position,
    description:profile.overview,worksFor:{'@type':'Organization',name:profile.organization},
    sameAs:profile.links.map(l=>l.url),knowsAbout:profile.searchTopics,
    award:'2022 Pharmaceutical Society of Japan Award for Young Scientists'}
};
function header() {
 const nav = [['industry','Industry'],['projects','Research'],['career','Experience'],['publications','Publications'],['patents','Patents']];
 return `<a class="skip" href="#overview">Skip to profile</a>
 <header class="header dark"><div class="wrap bar">
 <a class="brand" href="#top" aria-label="Yu Sakurai home">${logo}Yu Sakurai</a>
 <nav id="navigation" aria-label="Main">${nav.map(([id,text])=>`<a href="#${id}">${text}</a>`).join('')}</nav>
 <div class="right"><a href="#contact" class="contact-link">Contact ${icon('out')}</a>
 <button id="menu" aria-label="Menu" aria-expanded="false" aria-controls="navigation" hidden>${icon('menu')}${icon('close')}</button></div>
 </div></header>`;
}
function intro(){
 const originals=data.publications.filter(p=>p.type==='Original paper').length;
 const reviews=data.publications.filter(p=>p.type==='Review').length;
 const facts=[
   ['book','publications',data.publications.length+' publications',originals+' original papers · '+reviews+' reviews'],
   ['document','patents','Patent co-inventor','Cell targeting and formulation'],
   ['award','research-leadership','Principal investigator','JSPS KAKENHI · 2020–2022']
 ];
 return `<div class="dark opening" id="overview">
 <div class="wrap hero">
 <div class="art"><img src="assets/hero.webp" height="941" width="1672" fetchpriority="high" alt="Conceptual illustration of a lipid carrier in cross section"></div>
 <div class="intro">
 <h1>${escape(profile.name)}<span>, PhD</span></h1>
 <p class="specialty">${escape(profile.hero.specialty)}</p>
 <p class="role">${escape(profile.position)} at ${escape(profile.organization)} <span>${icon('pin')}${escape(profile.location)}</span></p>
 <p class="pitch">${escape(profile.hero.description)}</p>
 <div class="actions">${cv}${linkedin}</div>
 </div>
 </div>
 <div class="wrap facts" aria-label="Credentials">${facts.map(([sym,id,title,label])=>`<a href="#${id}">${icon(sym)}<span><strong>${title}</strong>${label}</span>${icon('down')}</a>`).join('')}</div>
 </div>`;
}
function industry(){
 return `<section id="industry" class="wrap section split">
 <div><h2>Industry impact</h2><p class="lede">My work at Boehringer Ingelheim spans ophthalmic drug development, manufacturing and technical due diligence in Japan and Germany.</p>
 <a href="#career" class="jump">View career history ${icon('down')}</a></div>
 <div class="outcomes">${profile.industryContributions.map((c,i)=>`<article id="industry-${escape(c.id)}">
 ${icon(['eye','manufacturing','review'][i])}<div><h3>${escape(c.title)}</h3><p>${escape(c.contribution)}</p></div></article>`).join('')}</div></section>`;
}
function illustration(type){
 const label=(x,y,first,second)=>`<text x="${x}" y="${y}" text-anchor="middle"><tspan x="${x}">${escape(first)}</tspan><tspan x="${x}" dy="24">${escape(second)}</tspan></text>`;
 const start=`<svg class="schematic" viewBox="0 0 360 190" role="img" aria-label="${escape({design:'Conceptual sequence from RNA cargo to encapsulation and delivery.',target:'A lipid carrier connects to lymphatic, brain capillary and tumor endothelial targets studied in separate projects.',modulate:'Conceptual sequence from RNA delivery to gene expression and altered cell function.'}[type])}" xmlns="http://www.w3.org/2000/svg"><defs><marker id="arrow-${type}" markerWidth="6" markerHeight="6" refX="5" refY="3" orient="auto"><path d="M0 0L6 3L0 6" fill="none" stroke="currentColor"/></marker></defs><g transform="translate(0,${type==='target'?0:-6})" fill="none" stroke="currentColor" stroke-width="1.4">`;
 let body='';
 if(type==='design')body=`<path d="M14 90q10-35 20 0t20 0t20 0"/><path d="M88 88h35" marker-end="url(#arrow-design)"/><path d="M237 88h34" marker-end="url(#arrow-design)"/><circle cx="180" cy="88" r="40"/><circle cx="180" cy="88" r="32" stroke-dasharray="3 5"/><path d="M160 88q10-28 20 0t20 0"/><rect x="287" y="48" width="57" height="79" rx="23"/><path d="M299 91q8-22 16 0t16 0"/></g><g class="svg-label">${label(44,160,'RNA','cargo')}${label(180,160,'Lipid','carrier')}${label(316,160,'Cell','delivery')}</g>`;
 if(type==='target')body=`<circle cx="53" cy="93" r="28"/><circle cx="53" cy="93" r="20" stroke-dasharray="2 5"/><path d="M81 93h32M113 33v120"/><path d="M113 33h40" marker-end="url(#arrow-target)"/><path d="M113 93h40" marker-end="url(#arrow-target)"/><path d="M113 153h40" marker-end="url(#arrow-target)"/><rect x="161" y="7" width="184" height="52" rx="6"/><rect x="161" y="67" width="184" height="52" rx="6"/><rect x="161" y="127" width="184" height="52" rx="6"/></g><g class="svg-label"><text x="53" y="149" text-anchor="middle">Carrier</text>${label(253,26,'Lymphatic','endothelium')}${label(253,86,'Brain capillary','endothelium')}${label(253,146,'Tumor','endothelium')}</g>`;
 if(type==='modulate')body=`<circle cx="39" cy="88" r="23"/><path d="M26 89q7-20 14 0t14 0"/><path d="M73 88h36" marker-end="url(#arrow-modulate)"/><path d="M241 88h29" marker-end="url(#arrow-modulate)"/><rect x="125" y="37" width="103" height="98" rx="44"/><path d="M145 78q8-23 16 0t16 0"/><path d="M177 88v16h23" marker-end="url(#arrow-modulate)"/><circle cx="200" cy="109" r="7"/><circle cx="315" cy="88" r="32"/><path d="M304 78v20m-10-10h20M338 76l8-7m-5 19h10m-13 12 8 7"/></g><g class="svg-label">${label(44,160,'RNA','delivery')}${label(177,160,'Gene','expression')}${label(315,160,'Cell','function')}</g>`;
 return start+body+'</svg>';
}
function researchFigure(p){
 const f=p.researchFigure;
 if(!f)return '';
 const paper=data.publications.find(record=>record.id===f.publication);
 if(!paper)return '';
 return `<figure class="research-figure" aria-labelledby="figure-caption-${escape(p.id)}">
 <div class="figure-heading"><span class="figure-label">PUBLISHED GRAPHICAL ABSTRACT · ${escape(paper.year)}</span><a href="${escape(f.src)}" target="_blank" rel="noopener" aria-label="Enlarge figure for ${escape(p.title)}">Enlarge figure ${icon('out')}</a></div>
 <a class="figure-image" href="${escape(f.src)}" target="_blank" rel="noopener" aria-label="Open original graphical abstract: ${escape(p.title)}"><img src="${escape(f.src)}" width="${f.width}" height="${f.height}" alt="${escape(f.alt)}" loading="lazy" decoding="async"></a>
 <figcaption id="figure-caption-${escape(p.id)}"><p class="figure-takeaway">${escape(f.takeaway)}</p><p class="figure-context">${escape(f.context)}</p>
 <p class="figure-credit">${link('https://doi.org/'+paper.doi,escape(f.credit),'figure-source-link')}</p>
 <details class="figure-citation"><summary>Full citation & figure reuse</summary><p>${person(paper.authors)}. <cite>${escape(paper.title)}</cite>. ${escape(paper.journal.replace(/\.$/,''))}. ${link('https://doi.org/'+paper.doi,'DOI '+escape(paper.doi))}</p><p>${escape(f.copyright)} Original graphical abstract, reproduced unchanged. ${link(f.rightsUrl,escape(f.rightsLabel))}</p>${link(f.sourceUrl,'Publisher’s original image')}</details></figcaption></figure>`;
}


function papers(ids){
 return `<ul class="references">${ids.map(id=>{
   const pub=data.publications.find(p=>p.id===id);
   return `<li><a href="#pub-${pub.id}"><span>${pub.year}</span><span>${escape(pub.title)}</span>${icon('down')}</a></li>`;
 }).join('')}</ul>`;
}
function study(project){
 const p=project;
 const pub=data.publications.find(paper=>paper.id===p.publications[0]);
 return `<div class="study-body">
 <div class="argument"><div><h4>Hypothesis</h4><p>${escape(p.idea)}</p></div><div><h4>What we found</h4><p>${escape(p.outcome)}</p></div></div>
 <p class="role-note"><strong>My contribution</strong> ${escape(p.contribution)}</p>
 <div class="study-links">${link(pub.pubmedUrl||pub.publisherUrl,escape(pub.journal.split('.')[0])+' · '+pub.year+(pub.pubmedUrl?' · PubMed':''))}
 ${p.relatedPatent?`<a href="#patent-${p.relatedPatent}">${p.relatedPatent} ${icon('down')}</a>`:''}</div>
 ${researchFigure(p)}
 <details class="context"><summary>Methods and supporting papers</summary>
 <p>${escape(p.challenge)} ${escape(p.approach)}</p>
 ${p.quantitativeEvidence?`<p>${escape(p.quantitativeEvidence)} ${link(p.sources.at(-1),'Full study')}</p>`:''}
 ${p.relatedInsight?`<p>${escape(p.relatedInsight)}</p>`:''}
 <p>${escape(p.teamValue)}</p>
 ${papers(p.publications)}
 ${p.contributionSource?link(p.contributionSource,'My account of this research in the 2022 award review'):''}</details>
 </div>`;
}
function research(){
 return `<section class="research-band" id="projects"><div class="wrap section">
 <div class="section-top"><h2>Rethinking RNA delivery</h2><p>${escape(profile.workingApproach)}</p></div>
 <div class="studies">${projects.filter(p=>p.hook).map(p=>`<details class="study" id="case-${p.id}">
 <summary><span class="field">${escape(p.hook.label.toLowerCase().replace(/^./, c=>c.toUpperCase()).replace('epr','EPR'))}</span>
 <span class="question">${escape(p.hook.question)}</span><span class="short-result">${escape(p.hook.evidence)}</span>${icon('plus')}</summary>
 ${study(p)}</details>`).join('')}</div>
 <div id="research">
 <h3>Research areas</h3>
 <div class="areas">${data.themes.map(t=>`<details class="area" id="research-${t.id}">
 <summary>${illustration(t.diagram)}<span>${escape(t.title)} ${icon('plus')}</span></summary>
 <p>${escape(t.summary)}</p>${t.note?`<p class="note">${escape(t.note)}</p>`:''}
 <p class="techniques">${t.techniques.map(escape).join(' · ')}</p>
 <h4>Related papers</h4>${papers(t.publications)}
 <h4>Patent publications</h4>
 ${t.patents.map(id=>`<a class="patent-jump" href="#patent-${id}">${id} ${icon('down')}</a>`).join('')}
 </details>`).join('')}</div>
 </div>
 </div></section>`;
}
function experience(){
 return `<section id="career" class="wrap section split">
 <div><h2>Experience</h2>
 <p class="lede">I moved into pharmaceutical R&amp;D after a decade of academic research in Japan. I now work in Global Development CMC in Germany.</p>
 <p class="degree">PhD in Pharmaceutical Sciences<br>Hokkaido University<br>Pharmacist license · March 2008</p>
 ${cv}</div>
 <div class="timeline">${career.map(s=>`<details><summary>
 <span class="appointment"><span class="period">${escape(s.date)} · ${escape(s.location)}</span>
 <strong>${escape(s.role)}</strong>${escape(s.organization)}</span>${icon('plus')}</summary>
 <div class="history-detail"><p>${escape(s.summary)}</p>${s.responsibilities?`<ul>${s.responsibilities.map(r=>`<li>${escape(r)}</li>`).join('')}</ul>`:''}</div></details>`).join('')}</div>
 </section>
 <section class="wrap section split leadership" id="research-leadership"><div><h2>Scientific leadership</h2>
 <p class="lede">I established methods for making and evaluating LNPs, supervised graduate and international students and led a funded research project.</p></div>
 <div class="recognition">${profile.researchRecord.map((r,i)=>`<article>
 <h3>${i?'2022 PSJ Award for Young Scientists':'Principal investigator, 2020–2022'}</h3>
 <p>${i?'The Pharmaceutical Society of Japan recognized my work on functionalized siRNA-loaded lipid nanoparticles for cancer treatment.':'I led a JSPS KAKENHI project on antibody targeting. We used click chemistry to attach ligands to LNPs and evaluated how the particles delivered siRNA to specific cells.'}</p>
 ${link(r.url,escape(r.linkLabel))}</article>`).join('')}</div></section>`;
}
function methods(){
 const imaging=projects.find(p=>p.id==='imaging');
 return `<section class="methods" id="expertise"><div class="section wrap">
 <div class="section-top"><h2>Formulation and data analysis</h2><p>I use design of experiments (DoE) and machine learning to optimize formulations. I also write code to analyze proteomics and RNA-seq data.</p></div>
 <div class="examples">${profile.methodExamples.map((m,i)=>`<article><h3>${i?'1,899 proteins quantified':'Five factors in 16 experimental conditions'}</h3><p>${escape(m.text)}</p>
 <p class="note">${escape(m.contribution)}</p><a href="#pub-${m.publication}">${i?'Proteomics paper':'Formulation paper'} ${icon('down')}</a></article>`).join('')}</div>
 <details id="case-imaging" class="extra"><summary>${escape(imaging.title)} ${icon('plus')}</summary>${study(imaging)}</details>
 <details class="extra" id="technical-skills"><summary>Technical skills and collaboration ${icon('plus')}</summary>
 <div class="skills">${data.skills.map(s=>`<div><h3>${escape(s.category)}</h3><ul>${s.items.map(item=>`<li>${typeof item==='string'?escape(item):`<a href="#pub-${item.publication}">${escape(item.label)} ${icon('down')}</a>`}</li>`).join('')}</ul></div>`).join('')}</div>
 </details></div></section>`;
}
function patents(){
 return `<section id="patents" class="wrap section split"><div><h2>Selected patents</h2></div>
 <div class="patent-rows">${data.patents.map(p=>`<article class="patent" id="patent-${escape(p.id)}">
 ${link(p.url,`<span>${escape(p.id)}</span><h3>${escape(p.title)}</h3>`)}
 </article>`).join('')}</div></section>`;
}
function contact(){
 return `<section id="contact" class="dark"><div class="wrap section split">
 <div><h2>Contact Yu</h2><p class="lede">${escape(profile.contactScope)}</p></div>
 <div><a class="email" href="mailto:${escape(profile.email)}">${escape(profile.email)} ${icon('out')}</a>
 <div class="actions">${cv}${linkedin}</div></div></div></section>`;
}
function footer(){
 return `<footer class="dark"><div class="wrap"><span>Yu Sakurai, PhD</span>${profile.links.filter(l=>l.label!=='LinkedIn').map(l=>link(l.url,escape(l.label))).join('')}<a href="#top">Back to top ${icon('up')}</a></div></footer>`;
}

const title=escape(profile.seo.title), description=escape(profile.seo.description);
const version='profile-v4';
const html=`<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${title}</title>
<meta name="description" content="${description}">
<meta name="theme-color" content="#090e12">
<meta name="author" content="Yu Sakurai">
<link rel="icon" href="data:image/svg+xml,${encodeURIComponent(logo.replace('<svg ','<svg xmlns="http://www.w3.org/2000/svg" ').replace('currentColor','#269888'))}">
<link rel="canonical" href="${home}">
<link rel="preload" as="font" type="font/woff2" href="assets/fonts/newsreader.woff2" crossorigin>
<link rel="preload" as="font" type="font/woff2" href="assets/fonts/dm-sans.woff2" crossorigin>
<link rel="stylesheet" href="styles.css?v=${version}">
<meta property="og:type" content="website">
<meta property="og:title" content="${title}">
<meta property="og:description" content="${description}">
<meta property="og:url" content="${home}">
<meta property="og:image" content="${home}og-targeted-lnp.png">
<meta property="og:image:alt" content="Yu Sakurai — Targeted LNPs. Unexpected routes into cells.">
<meta property="og:image:width" content="1732">
<meta property="og:image:height" content="908">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="${title}">
<meta name="twitter:description" content="${description}">
<meta name="twitter:image" content="${home}og-targeted-lnp.png">
<meta name="twitter:image:alt" content="Yu Sakurai — Targeted LNPs. Unexpected routes into cells.">
<meta name="robots" content="index,follow,max-image-preview:large">
<script type="application/ld+json">${JSON.stringify(schema).replace(/</g,'\\u003c')}</script>
<script defer src="app.js?v=${version}"></script>
<script defer src="library.js?v=${version}"></script>
</head>
<body id="top">
${header()}
<main>
${intro()}
${industry()}
${research()}
${experience()}
${methods()}
<section id="publications" class="section wrap">
${publications(data)}
</section>
${patents()}
${contact()}
</main>
${footer()}
</body>
</html>`;
const ids=Array.from(html.matchAll(/\sid="([^"]+)"/g),m=>m[1]);
if(new Set(ids).size!==ids.length)throw Error('Duplicate document ID');
for(const [,target] of html.matchAll(/href="#([^"]+)"/g)){
  if(!ids.includes(target))throw Error('Missing fragment '+target);
}
fs.writeFileSync(path.join(root, 'index.html'), html.replace(/[ \t]+$/gm,'')+'\n');
console.log(`Rendered ${projects.length} studies, ${data.publications.length} publications and ${data.patents.length} patent records.`);
