/* "Which office do I need?" (Apostille Atlas). Plain JS, no backend. Data comes from the JSON block on the page (our state guides and the HCCH lists). */
(function (root) {
  'use strict';
  var HCCH_US = 'https://www.hcch.net/en/states/authorities/details3/?aid=353';
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function src(u, label) { return ' <a class="src" href="' + esc(u) + '" target="_blank" rel="noopener">[' + esc(label || 'source') + ']</a>'; }
  function link(u, t, ext) { return '<a href="' + esc(u) + '"' + (ext ? ' target="_blank" rel="noopener"' : '') + '>' + esc(t) + '</a>'; }
  function slug(s) { return s.toLowerCase().replace(/ /g, '-'); }

  // q = { doc: 'vital'|'notarized'|'court'|'federal', court: 'state'|'federal', state, dest: 'hague'|'non'|'unsure', country: slug|'' }
  function answer(q, D) {
    var S = []; // sections: {h, p}
    var doc = q.doc, isFed = doc === 'federal', isFedCourt = doc === 'court' && q.court === 'federal', st = q.state, g = D.STATES[st], auth = D.AUTH[st];
    if (!doc) return { needs: 'Choose the kind of document.', sections: [] };
    if (!isFed && !isFedCourt && !st) return { needs: 'Choose the state that issued the document (or where it was notarized).', sections: [] };

    // ----- where to go
    var go;
    if (isFed) {
      go = '<strong>' + esc(D.DOS.name) + '.</strong> The Hague Conference lists it as the U.S. competent authority for documents issued by federal agencies' + src(HCCH_US, 'HCCH') + ', which covers FBI background checks. New York says federal and FBI background checks have to be authenticated by the U.S. Department of State' + src('https://dos.ny.gov/apostille-certificate-authentication', 'NY') + '. State offices won\'t take them: Florida, Massachusetts and Virginia say so too. ' + link(D.DOS.url, 'Office of Authentications', true) + ' · ' + link(D.DOS.how, 'Authenticate Your Document', true);
      go += '<br><span class="meta">Consular Reports of Birth, Death and Marriage abroad are different: the HCCH says the Department of State\'s Passport Services Vital Records Section issues those apostilles' + src(HCCH_US, 'HCCH') + '.</span>';
    } else if (isFedCourt) {
      go = '<strong>The clerk of the federal court that issued the document.</strong> The HCCH lists the clerks and deputy clerks of the U.S. Supreme Court and the federal courts of appeals and district courts as competent to apostille documents issued by those courts' + src(HCCH_US, 'HCCH') + '. Ask that court\'s clerk\'s office how to request it.';
    } else if (g) {
      go = '<strong>' + esc(g.office) + '</strong>' + src(g.src) + '<br>' + link(g.page, 'Our full ' + st + ' guide: fee, address, mail or in person →');
    } else if (auth) {
      go = '<strong>' + esc(st) + ': ' + esc(auth.competent_authority) + '.</strong> That is the office the Hague Conference lists for ' + esc(st) + src(HCCH_US, 'HCCH') + '. We haven\'t written a guide for ' + esc(st) + ' yet, so check the office\'s own website for how to file and what it charges. ' + link('/apostille-offices-by-state/', 'All state offices →');
    } else { go = esc(st) + ': no office on our list. See ' + link('/apostille-offices-by-state/', 'apostille offices by state') + '.'; }
    S.push({ h: 'Where to go', p: go });

    // ----- why / what to prepare
    var prep = '';
    if (doc === 'vital') {
      prep = 'A birth, marriage or death certificate is a public document issued by a state or county. The apostille comes from the state that issued it, not the state where you live' + src(HCCH_US, 'HCCH') + '.';
      if (g && g.docs && g.docs.vital) prep += ' ' + esc(g.docs.vital) + src(g.src);
      else if (g) prep += ' Our ' + esc(st) + ' guide has no extra step for this document type beyond the general rule.';
      else prep += ' Use the kind of copy the state office says it accepts; the office\'s own page says which.';
    } else if (doc === 'notarized') {
      prep = 'A private document (power of attorney, affidavit, consent letter) is notarized first. The apostille comes from the state where the notary is commissioned, so use a notary from ' + (st ? esc(st) : 'that state') + '.';
      if (g && g.docs && g.docs.notarized) prep += ' ' + esc(g.docs.notarized) + src(g.src);
      else if (g) prep += ' ' + esc(g.general) + src(g.src);
      if (st === 'Wisconsin' || st === 'Virginia') prep += ' ' + link('/online-notarization-for-apostille/', 'Why online notarization is a problem here');
      else prep += ' Rules on online notarization differ by state: ' + link('/online-notarization-for-apostille/', 'online notarization and apostilles') + '.';
    } else if (doc === 'court' && !isFedCourt) {
      prep = 'State and county court records are issued at the state level, so the state office is the competent authority. Some states want a county-clerk certification first.';
      if (g && g.docs && g.docs.court) prep += ' ' + esc(g.docs.court) + src(g.src);
      else if (g) prep += ' Our ' + esc(st) + ' guide has no separate court-record step beyond the general rule.';
      else prep += ' Ask the court clerk for a certified copy and the state office what else it needs.';
    } else if (isFed) {
      prep = 'Get the original or the form the agency issues. The State Department\'s pages have the current request form, fee and processing time; we don\'t quote them because we couldn\'t load those pages when we checked.';
    } else if (isFedCourt) {
      prep = 'Ask the clerk for a certified copy and what the clerk\'s office needs to issue the apostille.';
    }
    if (prep) S.push({ h: 'Before you go', p: prep });

    // ----- certificate by destination
    var C = null, hague = null, ctext = '';
    if (q.country) { for (var i = 0; i < D.COUNTRIES.length; i++) if (D.COUNTRIES[i].slug === q.country) C = D.COUNTRIES[i]; }
    var dest = q.dest;
    if (C && dest !== 'non') { dest = C.ok ? 'hague' : 'non'; ctext = '<br><span class="meta">' + esc(C.name) + ': ' + esc(C.text) + src('https://www.hcch.net/en/instruments/conventions/status-table/?cid=41', 'HCCH') + ' ' + link('/apostille-countries/' + C.slug + '/', C.name + ' page') + '</span>'; }
    var nh = g && g.nonHague ? esc(g.nonHague) + src(g.src) : '';
    var cert;
    if (dest === 'hague') {
      cert = '<strong>An apostille.</strong> For a country in the Hague Apostille Convention, one apostille replaces the longer legalization chain' + src('https://www.hcch.net/en/instruments/conventions/specialised-sections/apostille', 'HCCH') + '. So you don\'t go on to the embassy for a legalization.' + ctext;
    } else if (dest === 'non') {
      cert = '<strong>Usually an authentication instead of an apostille, and possibly embassy legalization.</strong> A country outside the Convention doesn\'t take an apostille, and some states issue one certificate that serves both purposes. ';
      if (isFed) cert += 'For a federal document, start with the State Department\'s ' + link(D.DOS.how, 'Authenticate Your Document', true) + ' page, then ask the destination\'s embassy or consulate whether it also needs to legalize it.';
      else if (isFedCourt) cert += 'Ask the clerk what certificate it issues for a non-Hague country, and the destination\'s embassy or consulate whether it also needs to legalize it.';
      else if (nh) cert += 'What ' + esc(st) + ' says: ' + nh + ' Then ask the destination\'s embassy or consulate whether it also needs to legalize the document.';
      else cert += 'States usually issue a certificate of authentication or certification instead, which may need a further U.S. Department of State step before the embassy or consulate legalizes it. ' + (st ? 'Check what ' + esc(st) + '\'s office issues.' : '') + ' ' + link('/apostille-vs-authentication/', 'Apostille vs authentication') + '.';
      cert += ctext;
    } else {
      cert = '<strong>It depends on the country.</strong> Check it on the ' + link('https://www.hcch.net/en/instruments/conventions/status-table/?cid=41', 'HCCH status table', true) + ' or pick the country above. <em>If it is a member:</em> you need an apostille from the office above. <em>If it is not:</em> you need an authentication instead' + (nh ? ' (' + nh + ')' : ' and probably the embassy or consulate\'s legalization afterward') + '. ' + link('/apostille-vs-authentication/', 'Apostille vs authentication') + '.';
    }
    S.push({ h: 'What you will get', p: cert });

    // ----- next
    var nx = [];
    if (g) nx.push(link('/apostille-finder/#' + slug(st), 'Apostille finder: fee for your number of documents, mail or in person'));
    else nx.push(link('/apostille-finder/', 'Apostille finder'));
    nx.push(link('/apostille-offices-by-state/', 'All state apostille offices'));
    nx.push(link('/get-it-done/' + (st && !isFed && !isFedCourt ? '?state=' + encodeURIComponent(st) : ''), 'Get it done for me') + ' <span class="meta">(free quote from an independent apostille service)</span>');
    S.push({ h: 'Next', p: '<ul><li>' + nx.join('</li><li>') + '</li></ul>' });
    S.push({ h: '', p: '<span class="meta"><strong>Not legal advice.</strong> A general guide from official pages. Offices change their rules, so confirm on the office\'s own page before you send anything.</span>' });
    return { sections: S, office: isFed ? 'dos' : (isFedCourt ? 'fedcourt' : 'state'), cert: dest };
  }

  function build(el, D) {
    var states = Object.keys(D.AUTH).sort(), covered = states.filter(function (s) { return D.STATES[s]; }), others = states.filter(function (s) { return !D.STATES[s]; });
    var h = '<form class="aop" onsubmit="return false">' +
      '<label>What kind of document is it?<select id="aop-doc"><option value="">Choose one</option>' +
      '<option value="vital">State-issued record (birth, marriage or death certificate)</option>' +
      '<option value="notarized">Notarized private document (power of attorney, affidavit, consent letter)</option>' +
      '<option value="federal">Federal document (FBI background check, federal agency record)</option>' +
      '<option value="court">Court record (divorce decree, judgment)</option></select></label>' +
      '<fieldset id="aop-court" hidden><legend>Which court?</legend><label class="aop-chk"><input type="radio" name="aop-ct" value="state" checked> State or county court</label><label class="aop-chk"><input type="radio" name="aop-ct" value="federal"> Federal court</label></fieldset>' +
      '<label id="aop-st-wrap">State that issued it (or where the notary is commissioned)<select id="aop-st"><option value="">Choose a state</option><optgroup label="Full guides">' + covered.map(function (s) { return '<option>' + esc(s) + '</option>'; }).join('') + '</optgroup><optgroup label="Other states and territories">' + others.map(function (s) { return '<option>' + esc(s) + '</option>'; }).join('') + '</optgroup></select></label>' +
      '<label>Is the destination country in the Hague Apostille Convention?<select id="aop-dest"><option value="hague">Yes, it is a member</option><option value="non">No, it is not a member</option><option value="unsure">I am not sure</option></select></label>' +
      '<label id="aop-c-wrap">Destination country (optional)<select id="aop-c"><option value="">Pick it to check</option>' + D.COUNTRIES.map(function (c) { return '<option value="' + esc(c.slug) + '">' + esc(c.name) + '</option>'; }).join('') + '</select><span class="aop-hint">Lists the Convention\'s Contracting Parties. If yours isn\'t here, choose "No" above.</span></label>' +
      '</form><div id="aop-out" class="aop-out" aria-live="polite"></div>';
    el.innerHTML = h;
    var $ = function (i) { return el.querySelector('#' + i); };
    function read() { var ct = el.querySelector('input[name=aop-ct]:checked'); return { doc: $('aop-doc').value, court: ct ? ct.value : 'state', state: $('aop-st').value, dest: $('aop-dest').value, country: $('aop-c').value }; }
    function render() {
      var q = read(), fed = q.doc === 'federal' || (q.doc === 'court' && q.court === 'federal');
      $('aop-court').hidden = q.doc !== 'court'; $('aop-st-wrap').hidden = fed; $('aop-c-wrap').hidden = q.dest === 'non';
      var r = answer(q, D), o = $('aop-out');
      if (r.needs) { o.innerHTML = '<div class="aop-needs">' + esc(r.needs) + '</div>'; return; }
      o.innerHTML = r.sections.map(function (s) { return '<div class="aop-sec">' + (s.h ? '<h3>' + esc(s.h) + '</h3>' : '') + '<div>' + s.p + '</div></div>'; }).join('');
    }
    el.addEventListener('input', render); el.addEventListener('change', render);
    var hs = decodeURIComponent((location.hash || '').slice(1)); if (hs) { Array.prototype.forEach.call($('aop-st').options, function (o) { if (o.value && slug(o.value) === hs) $('aop-st').value = o.value; }); }
    render();
  }

  var api = { answer: answer, build: build };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.AOP = api;
  if (typeof document !== 'undefined') { var go = function () { var el = document.getElementById('aop-root'), d = document.getElementById('aop-data'); if (el && d) build(el, JSON.parse(d.textContent)); }; if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', go); else go(); }
})(typeof window !== 'undefined' ? window : this);
