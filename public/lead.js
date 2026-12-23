(function () {
  var C = window.CLARIVO_CONFIG || {};
  // ---- analytics (only if IDs are set) ----
  if (C.GA4) {
    var s = document.createElement('script'); s.async = true;
    s.src = 'https://www.googletagmanager.com/gtag/js?id=' + C.GA4;
    document.head.appendChild(s);
    window.dataLayer = window.dataLayer || [];
    window.gtag = function () { dataLayer.push(arguments); };
    gtag('js', new Date()); gtag('config', C.GA4);
  }
  if (C.META_PIXEL) {
    !function(f,b,e,v,n,t,s){if(f.fbq)return;n=f.fbq=function(){n.callMethod?n.callMethod.apply(n,arguments):n.queue.push(arguments)};if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';n.queue=[];t=b.createElement(e);t.async=!0;t.src=v;s=b.getElementsByTagName(e)[0];s.parentNode.insertBefore(t,s)}(window,document,'script','https://connect.facebook.net/en_US/fbevents.js');
    fbq('init', C.META_PIXEL); fbq('track', 'PageView');
  }
  // ---- UTM / source capture ----
  var keys = ['utm_source','utm_medium','utm_campaign','utm_term','utm_content','gclid','fbclid'];
  try {
    var q = new URLSearchParams(location.search), saved = JSON.parse(sessionStorage.getItem('clarivo_src') || '{}');
    keys.forEach(function (k) { if (q.get(k)) saved[k] = q.get(k); });
    if (!saved.landing) { saved.landing = location.pathname; saved.referrer = document.referrer || 'direct'; }
    sessionStorage.setItem('clarivo_src', JSON.stringify(saved));
  } catch (e) {}
  // ---- mobile menu ----
  var btn = document.getElementById('nav-hamburger'), links = document.getElementById('nav-links');
  if (btn && links && !btn.dataset.bound) {
    btn.dataset.bound = 1;
    btn.addEventListener('click', function () {
      var o = links.classList.toggle('open'); btn.classList.toggle('open', o); btn.setAttribute('aria-expanded', String(o));
    });
  }
  // ---- WhatsApp float ----
  if (!document.querySelector('a[aria-label="Chat on WhatsApp"]')) {
    var a = document.createElement('a');
    a.href = 'https://wa.me/' + (C.WHATSAPP || '917600048237') + '?text=' + encodeURIComponent('Hello Clarivo, I need a medical treatment estimate (from ' + location.pathname + ')');
    a.target = '_blank'; a.rel = 'noopener'; a.setAttribute('aria-label', 'Chat on WhatsApp');
    a.style.cssText = 'position:fixed;right:18px;bottom:18px;z-index:999;background:#25d366;color:#fff;padding:13px 18px;border-radius:50px;font-weight:700;font-size:.9rem;text-decoration:none;box-shadow:0 8px 24px rgba(0,0,0,.25)';
    a.textContent = '\uD83D\uDCAC WhatsApp Us';
    a.addEventListener('click', function () { if (window.gtag) gtag('event', 'whatsapp_click'); if (window.fbq) fbq('track', 'Contact'); });
    document.body.appendChild(a);
  }
  // ---- lead form ----
  var form = document.getElementById('mtEnquiryForm');
  if (!form) return;
  var box = document.getElementById('mtFormStatus'), sb = document.getElementById('mtSubmitBtn');
  form.addEventListener('submit', async function (e) {
    e.preventDefault();
    var f = form.elements, src = {};
    try { src = JSON.parse(sessionStorage.getItem('clarivo_src') || '{}'); } catch (x) {}
    var data = {
      _subject: 'New Medical Lead: ' + f.name.value.trim() + ' (' + f.country.value + ') - ' + f.speciality.value,
      _template: 'table', _captcha: 'false',
      Name: f.name.value.trim(), Country: f.country.value, Speciality: f.speciality.value,
      Contact: f.contact.value.trim(), Notes: (f.notes.value || '').trim() || 'N/A',
      Consent: 'Yes - agreed to Privacy Policy',
      Page: location.href, Landing: src.landing || '', Referrer: src.referrer || '',
      UTM_Source: src.utm_source || '', UTM_Medium: src.utm_medium || '', UTM_Campaign: src.utm_campaign || '',
      Click_ID: src.gclid || src.fbclid || ''
    };
    var wa = 'https://wa.me/' + (C.WHATSAPP || '917600048237') + '?text=' + encodeURIComponent(
      'Hello Clarivo, my name is ' + data.Name + '. Country: ' + data.Country + '. Speciality: ' + data.Speciality + '. I will share my medical reports here.');
    sb.disabled = true; var old = sb.textContent; sb.textContent = 'Sending...';
    try {
      var r = await fetch('https://formsubmit.co/ajax/' + (C.FORM_EMAIL || 'shiv@clarivoadvisory.com'), {
        method: 'POST', headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' }, body: JSON.stringify(data) });
      if (!r.ok) throw new Error('send failed');
      if (window.gtag) gtag('event', 'generate_lead', { page: location.pathname, country: data.Country, speciality: data.Speciality });
      if (window.fbq) fbq('track', 'Lead');
      try { sessionStorage.setItem('clarivo_wa', wa); } catch (x) {}
      location.href = '/thank-you/';
    } catch (err) {
      box.style.display = 'block'; box.style.background = '#fffbeb'; box.style.border = '1px solid #fde68a'; box.style.color = '#92400e';
      box.innerHTML = 'Could not send right now. <a href="' + wa + '" target="_blank" rel="noopener" style="font-weight:700;text-decoration:underline">Send on WhatsApp instead &rarr;</a>';
      sb.disabled = false; sb.textContent = old;
    }
  });
})();
