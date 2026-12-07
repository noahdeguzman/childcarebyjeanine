/* ============================================================
   EDIT HERE: the only settings you need to change
   ============================================================ */
const SETTINGS = {
  // Where booking & meet-and-greet requests get emailed (via FormSubmit, free).
  // First submission sends Jeanine a one-time "Activate" email. Click it once.
  email: "childcarebyjeanine@gmail.com",

  // Her public Google Calendar ID (Settings > calendar > "Integrate calendar" > Calendar ID).
  // Leave "" to show the "coming soon" message.
  googleCalendarId: "",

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

// Calendar
if (SETTINGS.googleCalendarId) {
  const src = 'https://calendar.google.com/calendar/embed?src=' + encodeURIComponent(SETTINGS.googleCalendarId) +
    '&ctz=America%2FVancouver&mode=MONTH&showTitle=0&showPrint=0&showTabs=1&showCalendars=0&showTz=0&bgcolor=%23FFF8F6&color=%236F8466';
  document.getElementById('cal-frame').innerHTML = `<iframe src="${src}" title="Jeanine's availability" loading="lazy"></iframe>`;
}

// Tabs
const tabs = document.querySelectorAll('.tab');
tabs.forEach(t => t.addEventListener('click', () => {
  tabs.forEach(x => x.setAttribute('aria-selected', x === t));
  document.querySelectorAll('.panel').forEach(p => p.classList.toggle('active', p.id === 'panel-' + t.dataset.panel));
}));
if (location.hash === '#book-current') document.querySelector('[data-panel="current"]').click();

// Forms (sent with FormSubmit's AJAX endpoint so parents stay on the page)
document.querySelectorAll('.js-form').forEach(f => f.addEventListener('submit', async e => {
  e.preventDefault();
  const btn = f.querySelector('button[type=submit]');
  const label = btn.textContent;
  btn.disabled = true; btn.textContent = 'Sending...';
  const data = Object.fromEntries(new FormData(f));
  if (data._honey) return; // bot filled the hidden field
  for (const k in data) if (typeof data[k] === 'string') data[k] = data[k].slice(0, 2000);
  data._subject = f.dataset.subject;
  data._template = 'table';
  try {
    const r = await fetch('https://formsubmit.co/ajax/' + SETTINGS.email, {
      method: 'POST', headers: {'Content-Type':'application/json', Accept:'application/json'}, body: JSON.stringify(data)
    });
    if (!r.ok) throw 0;
    f.innerHTML = '<div class="thanks"><div class="script">thank you!</div><p>Your request is on its way. I\'ll get back to you within a day. 🤍</p></div>';
  } catch {
    btn.disabled = false; btn.textContent = label;
    alert('Sorry, that didn\'t send. Please DM @childcarebyjeanine on Instagram.');
  }
}));

// Reveal on scroll
const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), {threshold:.1});
document.querySelectorAll('.reveal').forEach(el => io.observe(el));
