'use strict';

const topics = {
  design: 'RNA & LNP',
  target: 'Targeted delivery',
  modulate: 'Immune & cell engineering'
};
const entities = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
const escape = text => String(text ?? '').replace(/[&<>"']/g, c => entities[c]);
const displayDate = iso => new Date(iso + 'T00:00:00Z').toLocaleDateString('en-GB', {
  day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC'
});
const time = date => date.iso
  ? `<time datetime="${escape(date.iso)}">${escape(date.display)}</time>`
  : escape(date.display);

function dateKey(p) {
  const date = p.publicationDate;
  if (date?.iso) return date.iso;
  // PubMed also supplies ranges such as Jul-Aug 2017. Sort by start month, show the range.
  const month = 'Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec'.split(' ').indexOf(date?.display.slice(0, 3));
  return month < 0 ? String(p.year ?? '') : `${p.year}-${String(month + 1).padStart(2, '0')}`;
}

function paper(p) {
  const id = escape(p.id);
  const authors = escape(p.authors).replace(/\bSakurai Y\b|\bYu Sakurai\b|遊 櫻井/gi, '<strong>$&</strong>');
  const external = (url, label, name) => {
    if (!/^https?:\/\//i.test(url)) return '';
    return `<a class="paper-out" id="${name}-${id}" aria-labelledby="${name}-${id} title-${id}" href="${escape(url)}" target="_blank" rel="noopener noreferrer">${label}<svg width="14" height="14" viewBox="0 0 16 16" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M3 13 13 3M4 3h9v9"/></svg></a>`;
  };
  const searchable = [p.pubmed?.journalTitle, p.pmid, p.doi].filter(Boolean).join(' ');
  const dates = [
    p.onlineDate && 'Published online ' + time(p.onlineDate),
    p.publicationDate && 'Journal date ' + time(p.publicationDate)
  ].filter(Boolean).join(' · ');
  return `<article class="publication" id="pub-${id}" aria-labelledby="title-${id}" tabindex="-1"
  data-topics="${escape(p.topics.join(' '))}" data-index="${escape(searchable)}"${p.type === 'Review' ? ' data-review' : ''}${p.featured ? ` data-featured="${p.featuredOrder}"` : ''}>
  <div class="pub-year">${escape(p.year ?? 'In press')} <span>${escape(p.type)}</span></div>
  <div class="pub-content">
    <h3 id="title-${id}">${escape(p.title)}</h3>
    <p class="pub-journal">${escape(p.journal)}</p>
    <details class="authors">
      <summary id="authors-${id}" aria-labelledby="authors-${id} title-${id}">Authors &amp; publication details</summary>
      <p class="pub-byline">${authors}</p>
      ${p.authorshipNote ? `<p>${escape(p.authorshipNote)} ${external(p.authorshipSource, 'Authorship source', 'credit')}</p>` : ''}
      <p class="pub-date">${dates}</p>
      <p class="pub-topics">${p.topics.map(t => escape(topics[t])).join(' · ')}</p>
      ${p.verification ? `<p class="verification-note">${escape(p.verification.source)} record checked on ${displayDate(p.verification.checkedOn)}.</p>` : ''}
      ${p.id === 'p040' ? '<p>The title and citation above follow the indexed publication record.</p>' : ''}
      <details class="original-citation"><summary>Original bibliography entry</summary><p>${escape(p.sourceCitation)}</p></details>
    </details>
  </div>
  <div class="paper-links">
    ${p.pubmedUrl ? external(p.pubmedUrl, 'PubMed', 'pubmed') : external(p.publisherUrl, 'Publisher', 'publisher')}
    ${p.doi ? external('https://doi.org/' + p.doi, 'DOI', 'doi') : ''}
  </div>
</article>`.replace(/^[ \t]+$/gm, '');
}

module.exports = function publications({ publications, profile }) {
  // The unenhanced page contains one complete, chronological list with stable anchor targets.
  const ordered = [...publications].sort((a, b) => dateKey(b).localeCompare(dateKey(a)));
  const count = type => ordered.filter(p => p.type === type).length;
  const sources = name => ordered.filter(p => p.verification?.source === name).length;
  return `<h2>Publications</h2>
<p class="pub-intro">${count('Original paper')} original papers · ${count('Review')} reviews</p>
<div class="pub-tools" hidden>
  <div class="view-switch" role="group" aria-label="Publication selection">
    <button type="button" data-mode="featured" aria-pressed="true">Featured</button>
    <button type="button" data-mode="all" aria-pressed="false">All (${ordered.length})</button>
  </div>
  <input type="search" class="pub-search" aria-label="Search all publications by title, author, journal, year or DOI" placeholder="Search all ${ordered.length} publications" autocomplete="off">
  <select class="pub-filter" aria-label="Filter all publications by topic or review">
    <option value="all">All topics</option>
    ${Object.entries(topics).map(([id, label]) => `<option value="${id}">${escape(label)}</option>`).join('\n    ')}
    <option value="reviews">Reviews</option>
  </select>
</div>
<p class="results-count" role="status" hidden></p>
<div class="publication-list">
${ordered.map(paper).join('\n')}
</div>
<details class="bib-note"><summary>Sources and dates</summary>
  <p>The bibliography is dated ${displayDate(profile.publicationSourceDate)}. Verification on ${displayDate(profile.publicationsVerifiedOn)} covered ${sources('PubMed')} PubMed records and ${sources('Publisher')} publisher record. Year labels follow the journal citation. Expand each entry for online publication dates where available and the original citation. Topic groupings are editorial.</p>
</details>`;
};
