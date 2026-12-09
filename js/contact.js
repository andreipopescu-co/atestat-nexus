/* =========================================================
   Pagina Contact — validare formular în timp real, FAQ
   ========================================================= */
document.addEventListener('DOMContentLoaded', () => {
  const $ = id => document.getElementById(id);
  const form = $('contact-form');

  const rules = {
    'f-name': v => v.trim().length < 3 ? 'Introdu numele complet (minim 3 caractere).' : (!/^[a-zA-ZăâîșțĂÂÎȘȚşţŞŢ\s\-]+$/.test(v.trim()) ? 'Numele poate conține doar litere.' : ''),
    'f-email': v => !/^[^\s@]+@[^\s@]+\.[a-z]{2,}$/i.test(v.trim()) ? 'Adresa de e-mail nu este validă.' : '',
    'f-phone': v => v.trim() && !/^(\+4)?0?7\d{8}$/.test(v.replace(/[\s.\-]/g, '')) ? 'Număr invalid (ex: 07xx xxx xxx).' : '',
    'f-subject': v => !v ? 'Alege un subiect.' : '',
    'f-msg': v => v.trim().length < 10 ? 'Mesajul trebuie să aibă cel puțin 10 caractere.' : ''
  };
  function check(id) {
    const el = $(id), field = el.closest('.field'), msg = rules[id](el.value);
    field.querySelector('.err').textContent = msg;
    field.classList.toggle('invalid', !!msg);
    field.classList.toggle('valid', !msg && el.value.trim() !== '');
    return !msg;
  }
  Object.keys(rules).forEach(id => {
    $(id).addEventListener('blur', () => check(id));
    $(id).addEventListener('input', () => { if ($(id).closest('.field').classList.contains('invalid')) check(id); });
    $(id).addEventListener('change', () => check(id));
  });
  $('f-msg').addEventListener('input', e => { $('f-count').textContent = e.target.value.length + '/500'; });

  form.addEventListener('submit', e => {
    e.preventDefault();
    const ok = Object.keys(rules).map(check).every(Boolean);
    if (!ok) { window.NexusSFX && NexusSFX.error(); toast('Verifică câmpurile marcate cu roșu.', 'error'); form.querySelector('.invalid input, .invalid textarea, .invalid select')?.focus(); return; }
    if (!$('f-agree').checked) { window.NexusSFX && NexusSFX.error(); toast('Bifează acordul pentru prelucrarea datelor.', 'error'); return; }
    const btn = $('f-submit'); btn.disabled = true; btn.textContent = 'Se trimite...';
    // simulăm trimiterea (site static) și salvăm mesajul local
    setTimeout(() => {
      const msgs = JSON.parse(localStorage.getItem('nexus-mesaje') || '[]');
      msgs.push({ nume: $('f-name').value.trim(), email: $('f-email').value.trim(), subiect: $('f-subject').value, mesaj: $('f-msg').value.trim(), data: new Date().toISOString() });
      localStorage.setItem('nexus-mesaje', JSON.stringify(msgs));
      $('success-text').textContent = `Mulțumim, ${$('f-name').value.trim().split(' ')[0]}! Îți vom răspunde la ${$('f-email').value.trim()}. (Mesaje salvate în acest browser: ${msgs.length})`;
      form.style.display = 'none'; $('form-success').style.display = 'block';
      window.NexusSFX && NexusSFX.success(); toast('Mesaj trimis! 🎉', 'success');
      btn.disabled = false; btn.textContent = 'Trimite mesajul ✈';
    }, 1200);
  });
  $('f-new').onclick = () => {
    form.reset(); form.querySelectorAll('.field').forEach(f => f.classList.remove('valid', 'invalid'));
    $('f-count').textContent = '0/500'; $('form-success').style.display = 'none'; form.style.display = 'block';
  };

  /* ---------- FAQ acordeon ---------- */
  document.querySelectorAll('.faq-q').forEach(q => q.addEventListener('click', () => {
    const item = q.parentElement, a = item.querySelector('.faq-a'), open = item.classList.contains('open');
    document.querySelectorAll('.faq-item').forEach(i => { i.classList.remove('open'); i.querySelector('.faq-a').style.maxHeight = null; });
    if (!open) { item.classList.add('open'); a.style.maxHeight = a.scrollHeight + 'px'; }
  }));
});
