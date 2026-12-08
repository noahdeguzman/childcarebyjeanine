/* ============================================================
   EDIT HERE: the only settings you need to change
   ============================================================ */
const SETTINGS = {
  // Where booking & meet-and-greet requests get emailed (via FormSubmit, free).
  // First submission sends Jeanine a one-time "Activate" email. Click it once.
  email: "childcarebyjeanine@gmail.com",

  // Web3Forms access key (free). Get one at web3forms.com by entering Jeanine's email.
  // When set, forms send through Web3Forms instead of FormSubmit.
  web3formsKey: "a836e92f-ad8a-4aa0-b0e6-66a2e31c2507",

  // Her public Google Calendar ID (Settings > calendar > "Integrate calendar" > Calendar ID).
  // Leave "" to show the "coming soon" message.
  // You can list more than one: e.g. her childcare calendar AND her personal calendar.
  // Every calendar listed must be public with "See only free/busy (hide details)".
  // Free Google API key (Calendar API only, restricted to childcarebyjeanine.ca). Leave "" until set up.
  googleApiKey: "AIzaSyCcPL5W9lWBB1LzN49bTk8v_-BaHgxpLR4",

  // Her bookable hours, used to decide "partly" vs "fully" booked (24h clock; 26 = 2 AM next day).
  workdayStart: 7,
  workdayEnd: 24,

  googleCalendarIds: [
    "7bfb31feb30baa773ae3462340d5af5db1ece33db62abe686bbdff59d06fb6ba@group.calendar.google.com", // Childcare by Jeanine (childcarebyjeanine@gmail.com), approved bookings go here
    "bf46d250622f878d42e6c511be01f01820d72791efa7fe7381367463edbdd150@group.calendar.google.com", // old childcare calendar (personal account)
    "56332dbeae14f7361f87545bf68056c66261f3a5201e005c6394a30c69af852d@group.calendar.google.com", // personal
    "jeaninedeguzman1@gmail.com", // part-time job
  ],

  // Full link to her Google Form for feedback
  feedbackFormUrl: "https://docs.google.com/forms/d/e/1FAIpQLSeUGqG7ST6JD31BtvKxHqiUa1fO4LeY-PdTTr_qBMqXA1Qk3g/viewform",

  // Testimonials: paste real ones from her feedback form here.
  testimonials: [
    { text: "Selfishly, I almost don't want to leave Jeanine a review because she's so amazing that I want to keep her my little secret so she always has availability for us! That said, she truly deserves all the praise. I find it really hard to trust anyone with my son, but I completely trust Jeanine with him. She's so attentive and caring, and I never have to worry when he's with her. I know she's genuinely paying attention to him, keeping him safe, and making sure he's happy. It's also really sweet to see how much my son loves her. If he hasn't seen her in a while, he'll ask for her and wants to know when she's coming back. That alone says so much to me. He's so comfortable with her; there's nothing better than knowing your child is with someone you trust and that they genuinely love spending time with too. We feel very lucky to have found Jeanine!", name: "A.S.", detail: "Babysitting" },
    { text: "Hey Jeanine, just want to let you know you did an amazing job running around chasing Jordan, and this being the second time, not only did I notice but everyone was talking about how amazing you were and that you are the best nanny ever. Thank you for your amazing work as a nanny and we would love to have you as a nanny again in the future. You are soooo good at doing this. Unbelievably so good. We have tried with other nannies who were very unexperienced and only happy and feel safe to have Jordan with you. Thank you so much for everything. Stay blessed 😃🙏", name: "@rrandyrana", detail: "Wedding & events" },
    { text: "We had the absolute pleasure of hiring Jeanine to care for our baby girl, Aspen, and our sweet pup, Noya, in the summer! Both my husband and I were playing in a grass volleyball tournament and wanted to bring Aspen and Noya along. The only thing that we had to figure out was who would watch them while we played. That's where Jeanine came in! She is an absolute gem. We could tell immediately that she was so caring and kind. We knew that both Aspen and Noya would be in great hands while we played. Jeanine came prepared to be outdoors and brought along everything she thought Aspen and Noya would need to stay cool and covered from the sun. Both Aspen and Noya loved being with Jeanine! 10/10 would 1000% recommend her for any babysitting needs! 💗", name: "Anna NV", detail: "Mobile nanny" },
  ],
};
/* ============================================================ */

document.getElementById('yr').textContent = new Date().getFullYear();
document.getElementById('feedback-link').href = SETTINGS.feedbackFormUrl;

// Testimonials
const esc = s => String(s).replace(/[&<>"]/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
document.getElementById('quotes').innerHTML = SETTINGS.testimonials.map(t => `
  <div class="quote reveal">
    ${t.placeholder ? '<div><span class="pending">Placeholder</span></div>' : ''}
    <div class="stars">★★★★★</div>
    <p>${esc(t.text)}</p>
    <hr>
    <div class="who">${esc(t.name)}<span>${esc(t.detail || '')}</span></div>
  </div>`).join('');

// Testimonials carousel (mobile)
(() => {
  const track = document.getElementById('quotes');
  const cards = [...track.children];
  const dots = document.getElementById('q-dots');
  const prev = document.getElementById('q-prev'), next = document.getElementById('q-next');
  dots.innerHTML = cards.map(() => '<span></span>').join('');
  const current = () => {
    const step = cards.length > 1 ? cards[1].offsetLeft - cards[0].offsetLeft : 1;
    if (track.scrollLeft + track.clientWidth >= track.scrollWidth - 4) return cards.length - 1;
    return Math.round(track.scrollLeft / step);
  };
  const update = () => {
    const i = current();
    [...dots.children].forEach((s, k) => s.classList.toggle('on', k === i));
    prev.disabled = i === 0; next.disabled = i === cards.length - 1;
  };
  const go = i => cards[Math.max(0, Math.min(cards.length - 1, i))].scrollIntoView({behavior: 'smooth', block: 'nearest', inline: matchMedia('(max-width:960px)').matches ? 'start' : 'center'});
  prev.addEventListener('click', () => go(current() - 1));
  next.addEventListener('click', () => go(current() + 1));
  track.addEventListener('scroll', () => requestAnimationFrame(update), {passive: true});
  window.addEventListener('resize', update);
  update();
})();

// Time dropdowns (30-minute steps). Start: 6:00 AM - 11:30 PM. End: 6:30 AM - 2:00 AM (late nights).
document.querySelectorAll('select[data-times]').forEach(sel => {
  const isEnd = sel.dataset.times === 'end';
  const from = isEnd ? 6 * 60 + 30 : 6 * 60, to = isEnd ? 26 * 60 : 23 * 60 + 30;
  for (let m = from; m <= to; m += 30) {
    const h = Math.floor(m / 60) % 24, mm = m % 60;
    let label = ((h + 11) % 12 + 1) + ':' + String(mm).padStart(2, '0') + (h < 12 ? ' AM' : ' PM');
    if (m === 24 * 60) label += ' (midnight)';
    sel.add(new Option(label, label));
  }
});

// Custom dropdowns (replace the browser's default option list)
(() => {
  let uid = 0;
  document.querySelectorAll('.js-form select').forEach(sel => {
    const id = sel.id || 'cs' + (++uid);
    const required = sel.required;
    sel.required = false;
    if (required) sel.dataset.required = '';
    sel.classList.add('cs-native');
    sel.tabIndex = -1;
    sel.setAttribute('aria-hidden', 'true');

    const wrap = document.createElement('div');
    wrap.className = 'cs-wrap';
    sel.parentNode.insertBefore(wrap, sel);
    wrap.appendChild(sel);

    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'cs-btn';
    btn.id = id + '-btn';
    btn.setAttribute('aria-haspopup', 'listbox');
    btn.setAttribute('aria-expanded', 'false');
    const label = document.querySelector(`label[for="${sel.id}"]`);
    if (label) { label.htmlFor = btn.id; label.id = label.id || id + '-label'; btn.setAttribute('aria-labelledby', label.id + ' ' + btn.id); }

    const list = document.createElement('ul');
    list.className = 'cs-list';
    list.setAttribute('role', 'listbox');
    list.tabIndex = -1;
    if (label) list.setAttribute('aria-labelledby', label.id);
    const opts = [...sel.options].filter(o => o.value !== '');
    list.innerHTML = opts.map((o, i) => `<li class="cs-opt" role="option" id="${id}-o${i}" data-i="${i}" aria-selected="false">${o.text}</li>`).join('');
    wrap.append(btn, list);
    const items = [...list.children];
    let active = -1;

    const sync = () => {
      const o = sel.options[sel.selectedIndex];
      const empty = !o || o.value === '';
      btn.textContent = empty ? (sel.options[0]?.text || 'Select') : o.text;
      btn.classList.toggle('placeholder', empty);
      items.forEach((li, i) => li.setAttribute('aria-selected', String(!empty && opts[i] === o)));
    };
    const setActive = i => {
      active = Math.max(0, Math.min(items.length - 1, i));
      items.forEach((li, k) => li.classList.toggle('active', k === active));
      list.setAttribute('aria-activedescendant', items[active].id);
      const li = items[active];
      if (li.offsetTop < list.scrollTop) list.scrollTop = li.offsetTop - 6;
      else if (li.offsetTop + li.offsetHeight > list.scrollTop + list.clientHeight) list.scrollTop = li.offsetTop + li.offsetHeight - list.clientHeight + 6;
    };
    const open = () => {
      document.querySelectorAll('.cs-wrap.open').forEach(w => w !== wrap && w.dispatchEvent(new Event('cs-close')));
      wrap.classList.add('open');
      btn.setAttribute('aria-expanded', 'true');
      const cur = opts.indexOf(sel.options[sel.selectedIndex]);
      list.scrollTop = 0;
      setActive(cur >= 0 ? cur : 0);
      list.focus({preventScroll: true});
    };
    const close = refocus => {
      if (!wrap.classList.contains('open')) return;
      wrap.classList.remove('open');
      btn.setAttribute('aria-expanded', 'false');
      if (refocus) btn.focus({preventScroll: true});
    };
    const choose = i => {
      sel.value = opts[i].value;
      sel.dispatchEvent(new Event('change', {bubbles: true}));
      btn.classList.remove('invalid');
      sync();
      close(true);
    };

    wrap.addEventListener('cs-close', () => close(false));
    btn.addEventListener('click', () => wrap.classList.contains('open') ? close(true) : open());
    btn.addEventListener('keydown', e => { if (['ArrowDown', 'ArrowUp', 'Enter', ' '].includes(e.key)) { e.preventDefault(); open(); } });
    list.addEventListener('mousemove', e => { const li = e.target.closest('.cs-opt'); if (li && +li.dataset.i !== active) setActive(+li.dataset.i); });
    list.addEventListener('click', e => { const li = e.target.closest('.cs-opt'); if (li) choose(+li.dataset.i); });
    let typed = '', typedAt = 0;
    list.addEventListener('keydown', e => {
      if (e.key === 'ArrowDown') { e.preventDefault(); setActive(active + 1); }
      else if (e.key === 'ArrowUp') { e.preventDefault(); setActive(active - 1); }
      else if (e.key === 'Home') { e.preventDefault(); setActive(0); }
      else if (e.key === 'End') { e.preventDefault(); setActive(items.length - 1); }
      else if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); choose(active); }
      else if (e.key === 'Escape') { e.preventDefault(); close(true); }
      else if (e.key === 'Tab') close(false);
      else if (e.key.length === 1) {
        const now = Date.now(); typed = (now - typedAt > 700 ? '' : typed) + e.key.toLowerCase(); typedAt = now;
        const k = opts.findIndex(o => o.text.toLowerCase().startsWith(typed));
        if (k >= 0) setActive(k);
      }
    });
    list.addEventListener('focusout', e => { if (!wrap.contains(e.relatedTarget)) close(false); });
    sync();
  });
  document.addEventListener('click', e => {
    document.querySelectorAll('.cs-wrap.open').forEach(w => { if (!w.contains(e.target)) w.dispatchEvent(new Event('cs-close')); });
  });
})();

// Custom date picker
(() => {
  const MONTHS = ['January','February','March','April','May','June','July','August','September','October','November','December'];
  const DOW = ['Su','Mo','Tu','We','Th','Fr','Sa'];
  const fmt = d => d.toLocaleDateString('en-CA', {weekday: 'short', month: 'short', day: 'numeric', year: 'numeric'});
  const sameDay = (a, b) => a && b && a.toDateString() === b.toDateString();
  const today = new Date(); today.setHours(0, 0, 0, 0);
  const minMonth = new Date(today.getFullYear(), today.getMonth(), 1);
  const icon = d => `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="${d}"/></svg>`;
  let openPicker = null;

  document.querySelectorAll('input.dp').forEach(input => {
    input.readOnly = true;
    input.classList.add('dp-field');
    input.placeholder = 'Pick a date';
    input.setAttribute('aria-haspopup', 'dialog');
    input.autocomplete = 'off';
    const wrap = document.createElement('div');
    wrap.className = 'dp-wrap';
    input.parentNode.insertBefore(wrap, input);
    wrap.appendChild(input);
    const pop = document.createElement('div');
    pop.className = 'dp-pop';
    pop.setAttribute('role', 'dialog');
    pop.setAttribute('aria-label', 'Choose a date');
    wrap.appendChild(pop);

    let selected = null, view = new Date(minMonth), focusDay = new Date(today);

    const render = () => {
      const y = view.getFullYear(), m = view.getMonth();
      const first = new Date(y, m, 1).getDay(), days = new Date(y, m + 1, 0).getDate();
      let cells = DOW.map(d => `<div class="dp-dow">${d}</div>`).join('');
      for (let i = 0; i < first; i++) cells += '<div></div>';
      for (let d = 1; d <= days; d++) {
        const date = new Date(y, m, d);
        const cls = ['dp-day', sameDay(date, today) && 'today', sameDay(date, selected) && 'sel'].filter(Boolean).join(' ');
        cells += `<button type="button" class="${cls}" data-day="${d}" ${date < today ? 'disabled' : ''} tabindex="${sameDay(date, focusDay) ? 0 : -1}" aria-label="${fmt(date)}" ${sameDay(date, selected) ? 'aria-pressed="true"' : ''}>${d}</button>`;
      }
      pop.innerHTML = `
        <div class="dp-head">
          <div class="dp-title"><span class="dp-month">${MONTHS[m].toLowerCase()}</span><span class="dp-year">${y}</span></div>
          <div class="dp-nav">
            <button type="button" data-nav="-1" aria-label="Previous month" ${view <= minMonth ? 'disabled' : ''}>${icon('m15 18-6-6 6-6')}</button>
            <button type="button" data-nav="1" aria-label="Next month">${icon('m9 18 6-6-6-6')}</button>
          </div>
        </div>
        <div class="dp-grid" role="grid">${cells}</div>
        <div class="dp-foot"><button type="button" data-act="clear">Clear</button><button type="button" data-act="today">Today</button></div>`;
    };

    const open = () => {
      if (openPicker && openPicker !== close) openPicker();
      focusDay = selected ? new Date(selected) : new Date(today);
      view = new Date(focusDay.getFullYear(), focusDay.getMonth(), 1);
      render();
      pop.classList.toggle('right', wrap.getBoundingClientRect().left + 330 > window.innerWidth);
      pop.classList.add('open');
      input.setAttribute('aria-expanded', 'true');
      openPicker = close;
      requestAnimationFrame(() => pop.querySelector('.dp-day[tabindex="0"]')?.focus());
    };
    const close = (refocus) => {
      pop.classList.remove('open');
      input.setAttribute('aria-expanded', 'false');
      if (openPicker === close) openPicker = null;
      if (refocus === true) input.focus();
    };
    const choose = date => {
      selected = date;
      input.value = fmt(date);
      input.classList.remove('invalid');
      input.dispatchEvent(new Event('change', {bubbles: true}));
      close(true);
    };
    const moveFocus = delta => {
      const next = new Date(focusDay); next.setDate(next.getDate() + delta);
      if (next < today) return;
      focusDay = next;
      if (next.getMonth() !== view.getMonth() || next.getFullYear() !== view.getFullYear()) view = new Date(next.getFullYear(), next.getMonth(), 1);
      render();
      pop.querySelector('.dp-day[tabindex="0"]')?.focus();
    };

    input.dpSet = date => { selected = date; input.value = fmt(date); input.classList.remove('invalid'); input.dispatchEvent(new Event('change', {bubbles: true})); };
    input.addEventListener('click', () => pop.classList.contains('open') ? close() : open());
    input.addEventListener('keydown', e => { if (['Enter', ' ', 'ArrowDown'].includes(e.key)) { e.preventDefault(); open(); } });
    pop.addEventListener('click', e => {
      e.stopPropagation();
      const b = e.target.closest('button'); if (!b || b.disabled) return;
      if (b.dataset.nav) { view = new Date(view.getFullYear(), view.getMonth() + +b.dataset.nav, 1); focusDay = new Date(view.getFullYear(), view.getMonth(), Math.max(1, view <= minMonth ? today.getDate() : 1)); render(); }
      else if (b.dataset.day) choose(new Date(view.getFullYear(), view.getMonth(), +b.dataset.day));
      else if (b.dataset.act === 'today') choose(new Date(today));
      else if (b.dataset.act === 'clear') { selected = null; input.value = ''; close(true); }
    });
    pop.addEventListener('keydown', e => {
      const map = {ArrowLeft: -1, ArrowRight: 1, ArrowUp: -7, ArrowDown: 7};
      if (e.key in map && e.target.classList.contains('dp-day')) { e.preventDefault(); moveFocus(map[e.key]); }
      else if (e.key === 'Escape') { e.preventDefault(); close(true); }
    });
    wrap.addEventListener('focusout', e => { if (!wrap.contains(e.relatedTarget) && e.relatedTarget) close(); });
  });

  document.addEventListener('click', e => { if (openPicker && !e.target.closest('.dp-wrap')) openPicker(); });
})();

// Calendar
// Availability calendar: pick a day, then start & end times from what's free
(() => {
  const root = document.getElementById('av'), times = document.getElementById('times');
  if (!root) return;
  const ids = (SETTINGS.googleCalendarIds || []).filter(Boolean);
  const live = !!(SETTINGS.googleApiKey && ids.length);
  const MONTHS = ['January','February','March','April','May','June','July','August','September','October','November','December'];
  const DOW = ['Su','Mo','Tu','We','Th','Fr','Sa'];
  const FIRST_START = 7 * 60, LAST_START = 23 * 60 + 30, LAST_END = 24 * 60 + 30, STEP = 30;  // 7:00 AM first start, 12:30 AM latest end
  const today = new Date(); today.setHours(0, 0, 0, 0);
  const first = new Date(today.getFullYear(), today.getMonth(), 1);
  const maxMonth = new Date(today.getFullYear(), today.getMonth() + 6, 1);
  const cache = {};
  let view = new Date(first), selected = null, start = null, end = null, error = false;
  const $date = document.getElementById('c-date'), $start = document.getElementById('c-start'), $end = document.getElementById('c-end');
  const summary = document.getElementById('pick-summary');
  const icon = d => `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="${d}"/></svg>`;
  const key = d => d.getFullYear() + '-' + d.getMonth();
  const label = m => { const h = Math.floor(m / 60) % 24, mm = m % 60; return ((h + 11) % 12 + 1) + ':' + String(mm).padStart(2, '0') + (h < 12 ? ' AM' : ' PM'); };
  const dur = mins => { const h = Math.floor(mins / 60), m = mins % 60; return (h ? h + ' hr' + (h > 1 ? 's' : '') : '') + (m ? (h ? ' ' : '') + m + ' min' : ''); };
  const longDate = d => d.toLocaleDateString('en-CA', {weekday: 'short', month: 'short', day: 'numeric', year: 'numeric'});

  const fetchMonth = async month => {
    const k = key(month);
    if (cache[k]) return cache[k];
    const timeMin = new Date(month.getFullYear(), month.getMonth(), 1);
    const timeMax = new Date(month.getFullYear(), month.getMonth() + 1, 1, 3);
    const r = await fetch('https://www.googleapis.com/calendar/v3/freeBusy?key=' + encodeURIComponent(SETTINGS.googleApiKey), {
      method: 'POST', headers: {'Content-Type': 'application/json'},
      body: JSON.stringify({timeMin: timeMin.toISOString(), timeMax: timeMax.toISOString(), items: ids.map(id => ({id}))})
    });
    if (!r.ok) { console.warn('[availability] Google API error', r.status, await r.text()); throw new Error('freebusy ' + r.status); }
    const data = await r.json();
    const all = [];
    Object.entries(data.calendars || {}).forEach(([id, c]) => {
      if (c.errors && c.errors.length) console.warn('[availability] Calendar can\'t be read (is it public, free/busy?):', id, c.errors.map(e => e.reason).join(', '));
      else {
        const f = d => new Date(d).toLocaleString('en-CA', {month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit'});
        console.info('[availability]', id.slice(0, 8) + '…', (c.busy || []).length, 'busy blocks:\n' + (c.busy || []).map(b => '  ' + f(b.start) + ' → ' + f(b.end)).join('\n'));
      }
      (c.busy || []).forEach(b => all.push([new Date(b.start), new Date(b.end)]));
    });
    all.sort((a, b) => a[0] - b[0]);
    const merged = [];
    all.forEach(iv => { const last = merged[merged.length - 1]; if (last && iv[0] <= last[1]) last[1] = new Date(Math.max(last[1], iv[1])); else merged.push(iv); });
    return (cache[k] = merged);
  };

  // Busy ranges for a day as minutes from that day's midnight (covers into the next morning)
  const busyMins = (busy, day) => {
    const d0 = day.getTime(), out = [];
    (busy || []).forEach(([s, e]) => {
      const a = (s - d0) / 60000, b = (e - d0) / 60000;
      if (b > 0 && a < LAST_END) out.push([Math.max(0, a), Math.min(LAST_END, b)]);
    });
    return out;
  };
  const isFree = (bm, a, b) => !bm.some(([s, e]) => s < b && e > a);
  const startOptions = (bm, day) => {
    const opts = [], nowMin = day.getTime() === today.getTime() ? (Date.now() - day.getTime()) / 60000 + 60 : -1;
    for (let t = FIRST_START; t <= LAST_START; t += STEP) if (t > nowMin && isFree(bm, t, t + STEP)) opts.push(t);
    return opts;
  };
  const endOptions = (bm, s) => { const opts = []; for (let t = s + STEP; t <= LAST_END && isFree(bm, s, t); t += STEP) opts.push(t); return opts; };
  const status = (bm, day) => {
    const opts = startOptions(bm, day);
    if (!opts.length) return 'full';
    const total = (LAST_START - FIRST_START) / STEP + 1;
    return opts.length >= total && !bm.some(([s, e]) => e > FIRST_START && s < LAST_END) ? 'free' : 'some';
  };

  const busyFor = () => live && !error ? cache[key(view)] : [];

  const render = async () => {
    const y = view.getFullYear(), m = view.getMonth();
    let busy = null;
    if (live && !error) {
      root.classList.add('loading');
      try { busy = await fetchMonth(view); } catch (err) { error = true; console.warn(err); }
      root.classList.remove('loading');
    }
    const startDow = new Date(y, m, 1).getDay(), days = new Date(y, m + 1, 0).getDate();
    let cells = DOW.map(d => `<div class="av-dow">${d}</div>`).join('');
    for (let i = 0; i < startDow; i++) cells += '<div></div>';
    for (let d = 1; d <= days; d++) {
      const date = new Date(y, m, d), past = date < today;
      const st = busy && !past ? status(busyMins(busy, date), date) : '';
      const aria = date.toLocaleDateString('en-CA', {weekday: 'long', month: 'long', day: 'numeric'}) + (st ? ', ' + {free: 'free', some: 'partly booked', full: 'busy'}[st] : '');
      const cls = ['av-day', date.getTime() === today.getTime() && 'today', selected && date.getTime() === selected.getTime() && 'sel'].filter(Boolean).join(' ');
      cells += `<button type="button" class="${cls}${st === 'full' ? ' full' : ''}" data-day="${d}" ${past || st === 'full' ? 'disabled' : ''} aria-label="${aria}" aria-pressed="${!!(selected && date.getTime() === selected.getTime())}"><span class="n">${d}</span><i class="dot ${st}"></i></button>`;
    }
    root.innerHTML = `
      <div class="av-head">
        <div class="av-title"><span class="av-month">${MONTHS[m].toLowerCase()}</span><span class="av-year">${y}</span></div>
        <div class="av-nav">
          <button type="button" data-nav="-1" aria-label="Previous month" ${view <= first ? 'disabled' : ''}>${icon('m15 18-6-6 6-6')}</button>
          <button type="button" data-nav="1" aria-label="Next month" ${view >= maxMonth ? 'disabled' : ''}>${icon('m9 18 6-6-6-6')}</button>
        </div>
      </div>
      <div class="av-grid">${cells}</div>
      ${!live || error ? '<p class="av-note">Live availability is coming soon. Pick any time and I\'ll confirm.</p>' : ''}`;
  };

  // Round-trip style: tap a start time, then an end time; the range in between is highlighted
  const ALL = []; for (let t = FIRST_START; t <= LAST_END; t += STEP) ALL.push(t);
  const canStart = (bm, t, okStarts) => okStarts.has(t);
  const canEnd = (bm, t) => start !== null && end === null && t > start && isFree(bm, start, t);

  const renderTimes = () => {
    if (!selected) { times.classList.remove('show'); return; }
    const bm = busyMins(busyFor(), selected);
    const okStarts = new Set(startOptions(bm, selected));
    const nice = selected.toLocaleDateString('en-CA', {weekday: 'long', month: 'long', day: 'numeric'});
    let status;
    if (start === null) status = '<span>Tap your <b>start</b> time</span>';
    else if (end === null) status = `<span><b>${label(start)}</b> → tap your <b>end</b> time</span><button type="button" data-act="reset">Reset</button>`;
    else status = `<span><b>${label(start)} → ${label(end)}</b> · ${dur(end - start)}</span><button type="button" data-act="reset">Reset</button>`;
    let html = `<h4>${nice}</h4>`;
    if (!okStarts.size) html += `<div class="none-left">I'm busy this day. Try another day, or DM me on Instagram. Plans sometimes change!</div>`;
    html += `<div class="step-label range-status">${status}</div><div class="chips range${end !== null ? ' done' : ''}" data-kind="range">`;
    ALL.forEach(t => {
      const isStart = t === start, isEnd = t === end;
      const inRange = start !== null && end !== null && t > start && t < end;
      const enabled = canStart(bm, t, okStarts) || canEnd(bm, t) || isStart || isEnd || inRange;
      const busy = t < LAST_END ? !isFree(bm, t, t + STEP) : !isFree(bm, t - STEP, t);
      const cls = ['tchip', (isStart || isEnd) && 'edge', isStart && 'is-start', isEnd && 'is-end', inRange && 'mid', t >= 24 * 60 && 'late', !enabled && busy && 'busy'].filter(Boolean).join(' ');
      const aria = label(t) + (isStart ? ', start' : isEnd ? ', end' : '') + (!enabled ? (busy ? ', booked' : ', unavailable') : '');
      html += `<button type="button" class="${cls}" data-t="${t}" ${enabled ? '' : 'disabled'} aria-label="${aria}" aria-pressed="${isStart || isEnd}">${(isStart || isEnd) ? '<span class="pill">' : ''}${label(t).replace(/ (AM|PM)$/, '<small class="ap">$1</small>')}${(isStart || isEnd) ? '</span>' : ''}</button>`;
    });
    html += '</div>';
    times.innerHTML = html;
    times.classList.add('show');
  };

  const sync = () => {
    $date.value = selected ? longDate(selected) : '';
    $start.value = start !== null ? label(start) : '';
    $end.value = end !== null ? (end === 24 * 60 ? '12:00 AM (midnight)' : label(end)) + (end > 24 * 60 ? ' (next day)' : '') : '';
    const done = selected && start !== null && end !== null;
    const form = summary.closest('form');
    const stamp = mins => { const d = new Date(selected.getTime() + mins * 60000); const p = n => String(n).padStart(2, '0'); return d.getFullYear() + p(d.getMonth() + 1) + p(d.getDate()) + 'T' + p(d.getHours()) + p(d.getMinutes()) + '00'; };
    form.dataset.calStart = done ? stamp(start) : '';
    form.dataset.calEnd = done ? stamp(end) : '';
    form.dataset.hours = done ? dur(end - start) : '';
    form.dataset.when = done ? selected.toLocaleDateString('en-CA', {weekday: 'short', month: 'short', day: 'numeric'}) + ', ' + label(start) + ' – ' + label(end) : '';
    summary.classList.toggle('empty', !done);
    summary.innerHTML = done
      ? `<span class="ps-icon">📅</span><span class="ps-text">${selected.toLocaleDateString('en-CA', {weekday: 'short', month: 'short', day: 'numeric'})} · ${label(start)} – ${label(end)} <span style="font-weight:400;color:var(--muted)">(${dur(end - start)})</span></span><button type="button" class="ps-change">Change</button>`
      : `<span class="ps-icon">📅</span><span class="ps-text">${selected ? (start === null ? 'Now choose a start time' : 'Now choose an end time') : 'Pick a day and time in the calendar'}</span>`;
    if (done) [$date, $start, $end].forEach(i => i.dispatchEvent(new Event('change', {bubbles: true})));
  };

  root.addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b || b.disabled) return;
    if (b.dataset.nav) { view = new Date(view.getFullYear(), view.getMonth() + +b.dataset.nav, 1); render(); }
    else if (b.dataset.day) {
      selected = new Date(view.getFullYear(), view.getMonth(), +b.dataset.day); start = end = null;
      root.querySelectorAll('.av-day').forEach(x => { x.classList.toggle('sel', x === b); x.setAttribute('aria-pressed', String(x === b)); });
      renderTimes(); sync();
    }
  });
  times.addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b || b.disabled) return;
    if (b.dataset.act === 'reset') { start = end = null; renderTimes(); sync(); return; }
    if (!b.dataset.t) return;
    const t = +b.dataset.t, bm = busyMins(busyFor(), selected);
    const okStarts = new Set(startOptions(bm, selected));
    if (start !== null && end === null) {
      if (t === start) start = null;
      else if (canEnd(bm, t)) end = t;
      else if (okStarts.has(t)) start = t;
      else return;
    } else {
      if (!okStarts.has(t)) return;
      start = t; end = null;
    }
    renderTimes(); sync();
    times.querySelector(`.tchip[data-t="${t}"]`)?.focus({preventScroll: true});
    if (end !== null && window.matchMedia('(max-width:960px)').matches) setTimeout(() => summary.closest('form').scrollIntoView({behavior: 'smooth', block: 'start'}), 250);
  });
  // Hover preview of the range before picking the end time
  times.addEventListener('mouseover', e => {
    const b = e.target.closest('.tchip'); if (!b || start === null || end !== null) return;
    const t = +b.dataset.t, bm = busyMins(busyFor(), selected), ok = canEnd(bm, t);
    times.querySelectorAll('.tchip').forEach(c => { const v = +c.dataset.t; c.classList.toggle('preview', ok && v > start && v <= t); });
  });
  times.addEventListener('mouseleave', () => times.querySelectorAll('.tchip.preview').forEach(c => c.classList.remove('preview')));
  summary.addEventListener('click', e => {
    if (!e.target.closest('.ps-change') && !summary.classList.contains('empty')) return;
    root.closest('.cal-card').scrollIntoView({behavior: 'smooth', block: 'start'});
  });
  render();
})();


// Tabs
const tabs = document.querySelectorAll('.tab');
tabs.forEach(t => t.addEventListener('click', () => {
  tabs.forEach(x => x.setAttribute('aria-selected', x === t));
  document.querySelectorAll('.panel').forEach(p => p.classList.toggle('active', p.id === 'panel-' + t.dataset.panel));
}));
if (location.hash === '#book-current') document.querySelector('[data-panel="current"]').click();

// Friendly, on-brand validation
const MESSAGES = {
  'Name': 'Please add your name', 'email': 'Please add your email', 'Phone': 'Please add a phone number',
  'Kids and ages': 'Tell me your kids’ ages', 'Location': 'Where will the sit be?', 'Number of kids': 'How many kids?',
};
const showErr = (field, target, msg) => {
  target.classList.add('invalid');
  const host = field.closest('.dp-wrap, .cs-wrap') || field;
  if (!host.nextElementSibling || !host.nextElementSibling.classList.contains('err')) {
    const e = document.createElement('span'); e.className = 'err'; e.setAttribute('role', 'alert'); e.textContent = msg;
    host.after(e);
  }
};
const clearErr = field => {
  if (field.type === 'hidden') { const sm = document.getElementById('pick-summary'); if (sm && document.getElementById('c-end').value) { sm.classList.remove('invalid'); if (sm.nextElementSibling?.classList.contains('err')) sm.nextElementSibling.remove(); } return; }
  const host = field.closest('.dp-wrap, .cs-wrap') || field;
  (field.closest('.cs-wrap')?.querySelector('.cs-btn') || field).classList.remove('invalid');
  if (host.nextElementSibling?.classList.contains('err')) host.nextElementSibling.remove();
};
function validate(f) {
  const sm0 = f.querySelector('#pick-summary'); if (sm0) { sm0.classList.remove('invalid'); if (sm0.nextElementSibling?.classList.contains('err')) sm0.nextElementSibling.remove(); }
  let first = null;
  f.querySelectorAll('input[required], textarea[required], select[data-required]').forEach(el => {
    const v = (el.value || '').trim();
    let msg = '';
    if (!v) msg = el.tagName === 'SELECT' || el.classList.contains('dp') ? 'Please choose one' : (MESSAGES[el.name] || 'This one’s needed');
    else if (el.type === 'email' && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v)) msg = 'That email doesn’t look quite right';
    else if (el.type === 'tel' && v.replace(/\D/g, '').length < 7) msg = 'That number looks too short';
    else if (el.type === 'number' && (+v < +(el.min || 0) || (el.max && +v > +el.max))) msg = 'Please enter a number from ' + el.min + ' to ' + el.max;
    if (el.classList.contains('dp') && !v) msg = 'Please pick a date';
    if (!msg) return clearErr(el);
    if (el.type === 'hidden') { const sm = document.getElementById('pick-summary'); sm.classList.add('invalid'); if (!sm.nextElementSibling?.classList.contains('err')) { const er = document.createElement('span'); er.className = 'err'; er.setAttribute('role', 'alert'); er.textContent = 'Please pick a day, start and end time in the calendar'; sm.after(er); } first = first || sm; return; }
    const target = el.tagName === 'SELECT' ? el.parentNode.querySelector('.cs-btn') : el;
    showErr(el, target, msg);
    first = first || target;
  });
  if (first) { first.scrollIntoView({behavior: 'smooth', block: 'center'}); first.focus({preventScroll: true}); }
  return !first;
}
document.querySelectorAll('.js-form').forEach(f => {
  f.addEventListener('input', e => clearErr(e.target));
  f.addEventListener('change', e => clearErr(e.target));
});

// Required-field stars
document.querySelectorAll('.js-form').forEach(f => {
  f.querySelectorAll('input[required], textarea[required], select[data-required]').forEach(el => {
    const id = el.tagName === 'SELECT' ? el.id + '-btn' : el.id;
    const label = f.querySelector(`label[for="${id}"]`);
    if (label && !label.querySelector('.req')) label.insertAdjacentHTML('beforeend', '<span class="req" aria-hidden="true">*</span>');
  });
  const h = f.querySelector('h3');
  if (h) h.insertAdjacentHTML('afterend', '<p class="req-note"><span class="req" style="margin:0 3px 0 0">*</span>Required</p>');
});

// Forms (sent with FormSubmit's AJAX endpoint so parents stay on the page)
document.querySelectorAll('.js-form').forEach(f => f.addEventListener('submit', async e => {
  e.preventDefault();
  if (!validate(f)) return;
  const btn = f.querySelector('button[type=submit]');
  const label = btn.textContent;
  btn.disabled = true; btn.textContent = 'Sending...';
  const data = Object.fromEntries(new FormData(f));
  if (data._honey) return; // bot filled the hidden field
  for (const k in data) if (typeof data[k] === 'string') data[k] = data[k].slice(0, 2000);
  data._subject = f.dataset.subject;
  if (f.dataset.subject.startsWith('Current family')) {
    const when = f.dataset.when || data.Date;
    const first = (data.Name || '').split(' ')[0] || 'there';
    data._subject = 'Booking request from ' + (data.Name || 'a family') + ' for ' + when + (f.dataset.hours ? ' (' + f.dataset.hours + ')' : '');
    // Total time, shown right after the end time
    if (f.dataset.hours) {
      const after = {}; let past = false;
      Object.keys(data).forEach(k => { if (past) { after[k] = data[k]; delete data[k]; } if (k === 'End time') past = true; });
      data['Total time'] = f.dataset.hours;
      Object.assign(data, after);
    }
    // One-tap actions for Jeanine
    const cal = 'https://calendar.google.com/calendar/r/eventedit?src=' + encodeURIComponent((SETTINGS.googleCalendarIds || [])[0] || '')
      + '&text=' + encodeURIComponent('👶 ' + (data.Service || 'Sit') + ': ' + (data.Name || '') + ' · Childcare by Jeanine')
      + '&add=' + encodeURIComponent(data.email || '')
      + '&dates=' + f.dataset.calStart + '/' + f.dataset.calEnd + '&ctz=America/Vancouver'
      + '&location=' + encodeURIComponent(data.Location || '')
      + '&details=' + encodeURIComponent('Kids: ' + (data['Number of kids'] || '') + '\nEmail: ' + (data.email || '') + (data.Notes ? '\nNotes: ' + data.Notes : '') + '\n\nChildcare by Jeanine 🤍 childcarebyjeanine.ca');
    const gmail = (subj, body) => 'https://mail.google.com/mail/?view=cm&fs=1&authuser=' + encodeURIComponent(SETTINGS.email) + '&to=' + encodeURIComponent(data.email || '') + '&su=' + encodeURIComponent(subj) + '&body=' + encodeURIComponent(body);
    data['✅ Approve (add to calendar)'] = cal;
    data['❌ Decline politely'] = gmail('About your booking request for ' + when, `Hi ${first},\n\nThank you so much for thinking of me! Unfortunately I'm not able to take ${when}. If another day or time works for you, I'd love to help.\n\nJeanine 🤍\nChildcare by Jeanine`);
  }
  data._template = 'table';
  const thanks = '<div class="thanks"><div class="script">thank you!</div><p>Your request is on its way. I\'ll get back to you <span style="white-space:nowrap">within a day 🤍</span></p></div>';
  const showNote = (html, kind) => {
    let n = f.querySelector('.send-note');
    if (!n) { n = document.createElement('div'); n.className = 'send-note'; n.setAttribute('role', 'alert'); btn.after(n); }
    n.className = 'send-note ' + (kind || ''); n.innerHTML = html;
  };
  // Plan B: a regular form post (works even when background sending is blocked)
  const postNormally = () => {
    const pf = document.createElement('form');
    pf.method = 'POST'; pf.action = 'https://formsubmit.co/' + SETTINGS.email; pf.style.display = 'none';
    const next = location.origin + location.pathname + '?sent=1#book';
    Object.entries({...data, _next: next, _captcha: 'false'}).forEach(([k, v]) => {
      const i = document.createElement('input'); i.type = 'hidden'; i.name = k; i.value = v; pf.appendChild(i);
    });
    document.body.appendChild(pf); pf.submit();
  };
  if (SETTINGS.web3formsKey) {
    try {
      const payload = {access_key: SETTINGS.web3formsKey, subject: data._subject, from_name: 'Childcare by Jeanine website', replyto: data.email};
      Object.entries(data).forEach(([k, v]) => { if (!k.startsWith('_')) payload[k] = v; });
      const r = await fetch('https://api.web3forms.com/submit', {method: 'POST', headers: {'Content-Type': 'application/json', Accept: 'application/json'}, body: JSON.stringify(payload)});
      const res = await r.json().catch(() => ({}));
      if (r.ok && res.success) { f.innerHTML = thanks; return; }
      throw new Error(res.message || ('HTTP ' + r.status));
    } catch (err) {
      console.warn('Web3Forms:', err);
      btn.disabled = false; btn.textContent = label;
      showNote('Sorry, that didn\'t send. Please try again in a moment, or DM <a href="https://instagram.com/childcarebyjeanine" target="_blank" rel="noopener">@childcarebyjeanine</a> on Instagram.');
      return;
    }
  }
  try {
    const r = await fetch('https://formsubmit.co/ajax/' + SETTINGS.email, {
      method: 'POST', headers: {'Content-Type': 'application/json', Accept: 'application/json'}, body: JSON.stringify(data)
    });
    let res = {};
    try { res = await r.json(); } catch {}
    const msg = String(res.message || '');
    if (r.ok && String(res.success) !== 'false') { f.innerHTML = thanks; return; }
    if (/activat/i.test(msg)) {
      btn.disabled = false; btn.textContent = label;
      showNote('Almost there! This form is waiting to be activated. Jeanine, check your inbox (and spam) for an email from FormSubmit and click <b>Activate Form</b>, then send this again.', 'warn');
      return;
    }
    console.warn('FormSubmit:', r.status, msg);
    throw new Error(msg || ('HTTP ' + r.status));
  } catch (err) {
    console.warn('Background send failed, using regular form post instead:', err);
    btn.textContent = 'Sending...';
    postNormally();
  }
}));

// Thank-you after a regular form post comes back
if (new URLSearchParams(location.search).get('sent')) {
  const note = document.createElement('div');
  note.className = 'toast';
  note.innerHTML = '<span class="script" style="font-size:2rem;color:#fff;margin-right:6px">thank you!</span> Your request was sent. I\'ll reply within a day 🤍';
  document.body.appendChild(note);
  setTimeout(() => note.classList.add('hide'), 6000);
  history.replaceState(null, '', location.pathname + '#book');
}

// Reveal on scroll
const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), {threshold:.1});
document.querySelectorAll('.reveal').forEach(el => io.observe(el));
