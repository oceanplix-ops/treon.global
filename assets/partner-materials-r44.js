(() => {
  'use strict';
  const form = document.getElementById('partner-form');
  const guide = document.getElementById('guided-enquiry');
  if (!form || !guide) return;

  const query = new URLSearchParams(location.search);
  const hash = location.hash;
  const material = query.get('package');
  if (['technical', 'commercial'].includes(material)) {
    form.elements.namedItem('requested-material').value = material;
  }
  if (material || hash === '#partner-form') guide.open = true;

  document.querySelectorAll('a[href="#partner-form"]').forEach(link => {
    link.addEventListener('click', () => {
      guide.open = true;
      requestAnimationFrame(() => form.scrollIntoView({ block: 'start' }));
    });
  });

  const button = document.getElementById('prepare-email');
  const panel = document.getElementById('prepared-email');
  const preview = document.getElementById('email-preview');
  const openEmail = document.getElementById('open-prepared-email');
  const status = document.getElementById('form-status');

  function prepareEmail() {
    if (!form.reportValidity()) return;
    const data = new FormData(form);
    if (String(data.get('website') || '').trim()) return;

    const title = form.querySelector('legend').textContent.trim();
    const lines = [title, ''];
    for (const name of ['name', 'company', 'email', 'country', 'requested-material', 'project']) {
      const field = form.elements.namedItem(name);
      const label = field.closest('label')?.firstChild?.textContent.trim()
        || document.querySelector('label[for="' + name + '"]').textContent.trim();
      const value = field.tagName === 'SELECT' ? field.selectedOptions[0].textContent : data.get(name);
      lines.push(label + ': ' + String(value).trim(), '');
    }

    preview.value = lines.join('\n');
    openEmail.href = 'mailto:info@treon.global?subject='
      + encodeURIComponent('TREON – ' + title) + '&body=' + encodeURIComponent(preview.value);
    panel.hidden = false;
    preview.focus();
    panel.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
  }

  button.addEventListener('click', prepareEmail);
  form.addEventListener('submit', event => {
    event.preventDefault();
    prepareEmail();
  });
  function resetDraft() {
    panel.hidden = true;
    openEmail.removeAttribute('href');
    if (status) status.textContent = '';
  }
  form.addEventListener('input', resetDraft);
  form.addEventListener('change', resetDraft);
  document.getElementById('copy-prepared-email').addEventListener('click', async event => {
    const copy = event.currentTarget;
    try {
      await navigator.clipboard.writeText(preview.value);
      if (status) status.textContent = copy.dataset.labelSuccess;
    } catch {
      preview.focus();
      preview.select();
      if (status) status.textContent = copy.dataset.labelFailure;
    }
  });
})();
