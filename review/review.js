// Booking review page: shows one request and gives Jeanine Approve / Decline buttons.
// The request details travel in the link itself (after the #), so nothing is stored anywhere.

// Keep these in step with SETTINGS in ../main.js
const CHILDCARE_CALENDAR = '7bfb31feb30baa773ae3462340d5af5db1ece33db62abe686bbdff59d06fb6ba@group.calendar.google.com';
const JEANINE_EMAIL = 'childcarebyjeanine@gmail.com';

const card = document.getElementById('card');
const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'}[c]));

async function decode(code) {
  const b64 = code.replace(/-/g, '+').replace(/_/g, '/');
  const bytes = Uint8Array.from(atob(b64 + '='.repeat((4 - b64.length % 4) % 4)), c => c.charCodeAt(0));
  try {
    const stream = new Blob([bytes]).stream().pipeThrough(new DecompressionStream('deflate-raw'));
    return JSON.parse(await new Response(stream).text());
  } catch {
    return JSON.parse(new TextDecoder().decode(bytes));
  }
}

// "20261230T073000" -> Date
const parseStamp = s => new Date(+s.slice(0, 4), +s.slice(4, 6) - 1, +s.slice(6, 8), +s.slice(9, 11), +s.slice(11, 13));
const time = d => d.toLocaleTimeString('en-CA', {hour: 'numeric', minute: '2-digit'}).replace(/\./g, '').toUpperCase();
const dur = mins => { const h = Math.floor(mins / 60), m = mins % 60; return (h ? h + ' hr' + (h > 1 ? 's' : '') : '') + (m ? (h ? ' ' : '') + m + ' min' : ''); };

(async () => {
  try {
    const raw = location.hash.slice(1);
    if (!raw) throw new Error('empty');
    const r = await decode(raw);
    const start = parseStamp(r.s), end = parseStamp(r.e);
    const day = start.toLocaleDateString('en-CA', {weekday: 'long', month: 'long', day: 'numeric'});
    const when = start.toLocaleDateString('en-CA', {weekday: 'short', month: 'short', day: 'numeric'}) + ', ' + time(start) + ' – ' + time(end);
    const first = (r.n || '').split(' ')[0] || 'there';

    const cal = 'https://calendar.google.com/calendar/r/eventedit?src=' + encodeURIComponent(CHILDCARE_CALENDAR)
      + '&text=' + encodeURIComponent('👶 ' + (r.t || 'Babysitting') + ': ' + (r.n || '') + ' · Childcare by Jeanine')
      + (r.m ? '&add=' + encodeURIComponent(r.m) : '')
      + '&dates=' + r.s + '/' + r.e + '&ctz=America/Vancouver'
      + '&location=' + encodeURIComponent(r.l || '')
      + '&details=' + encodeURIComponent('Kids: ' + (r.k || '') + '\nEmail: ' + (r.m || '') + (r.o ? '\nNotes: ' + r.o : '') + '\n\nChildcare by Jeanine 🤍 childcarebyjeanine.ca');
    const gmail = (subj, body) => 'https://mail.google.com/mail/?view=cm&fs=1&authuser=' + encodeURIComponent(JEANINE_EMAIL)
      + '&to=' + encodeURIComponent(r.m || '') + '&su=' + encodeURIComponent(subj) + '&body=' + encodeURIComponent(body);
    const decline = gmail('About your booking request for ' + when,
      `Hi ${first},\n\nThank you so much for thinking of me! Unfortunately I'm not able to take ${when}. If another day or time works for you, I'd love to help.\n\nJeanine 🤍\nChildcare by Jeanine`);

    document.title = 'Request from ' + (r.n || 'a family') + ' | Childcare by Jeanine';
    card.innerHTML = `
      <span class="script">new request</span>
      <p class="sub">from ${esc(r.n)}</p>
      <div class="when">
        <div class="d">${esc(day)}</div>
        <div class="t">${esc(time(start))} – ${esc(time(end))}</div>
        <div class="len">${esc(dur(Math.round((end - start) / 60000)))}</div>
      </div>
      <dl>
        <dt>Care</dt><dd>${esc(r.t)}</dd>
        <dt>Kids</dt><dd>${esc(r.k)}</dd>
        <dt>Where</dt><dd>${esc(r.l)}</dd>
        <dt>Email</dt><dd><a href="mailto:${esc(r.m)}">${esc(r.m)}</a></dd>
        ${r.o ? `<dt>Notes</dt><dd>${esc(r.o)}</dd>` : ''}
      </dl>
      <a class="btn approve" href="${esc(cal)}" target="_blank" rel="noopener">✓ Approve</a>
      <p class="help">Opens Google Calendar with everything filled in. Tap <b>Save</b>, then <b>Send</b> to email ${esc(first)} a confirmation.</p>
      <a class="btn decline" href="${esc(decline)}" target="_blank" rel="noopener">Decline politely</a>
      <a class="reply" href="mailto:${esc(r.m)}">Or write your own reply →</a>`;
  } catch (e) {
    card.innerHTML = '<p class="err">This link looks incomplete. Open the booking email again and tap the link from there.</p>';
  }
})();
