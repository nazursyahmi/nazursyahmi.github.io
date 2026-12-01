// The categorized HTML is the only credential inventory. Run before i18n.js.
(() => {
  'use strict';
  const supportedFormats = ['pdf', 'jpg', 'jpeg', 'png'];
  const localFile = value => typeof value === 'string' && /^doc\/certifications\//.test(value) && !value.includes('..');

  function validateInventory(records) {
    const errors = [];
    const ids = new Set();
    const positions = new Set();
    for (const record of records) {
      if (!/^C\d{2,}$/.test(record.id) || ids.has(record.id)) errors.push(`Invalid or duplicate certificate ID: ${record.id}`);
      ids.add(record.id);
      if (!record.category) errors.push(`Missing category: ${record.id}`);
      if (!/^\d+$/.test(record.displayOrder)) errors.push(`Invalid display order: ${record.id}`);
      const format = String(record.format).toLowerCase();
      const extension = String(record.href).split('.').pop().toLowerCase();
      if (!supportedFormats.includes(format) || extension !== format) errors.push(`Unsupported or mismatched format: ${record.id}`);
      if (!localFile(record.href) || record.href !== record.downloadHref) errors.push(`Invalid view/download paths: ${record.id}`);
      if (record.featuredOrder !== '') {
        if (!/^[123]$/.test(record.featuredOrder) || positions.has(record.featuredOrder)) errors.push(`Invalid or duplicate featured position: ${record.id}`);
        positions.add(record.featuredOrder);
        if (record.hidden) errors.push(`Hidden featured certificate: ${record.id}`);
        if (!record.preview) errors.push(`Missing featured preview: ${record.id}`);
      }
    }
    for (const position of ['1', '2', '3']) if (!positions.has(position)) errors.push(`Missing featured position: ${position}`);
    return errors;
  }

  function summarizeInventory(records) {
    const visible = records.filter(record => !record.hidden);
    const categories = Object.create(null);
    visible.forEach(record => { categories[record.category] = (categories[record.category] || 0) + 1; });
    return {
      total: new Set(visible.map(record => record.id)).size,
      categories,
      featured: visible.filter(record => record.featuredOrder !== '').sort((a, b) => Number(a.featuredOrder) - Number(b.featuredOrder))
    };
  }

  function initialize(doc) {
    const inventory = doc.querySelector('#certificate-inventory');
    if (!inventory) return;
    const featured = doc.querySelector('[data-certificate-featured]');
    const region = doc.querySelector('[data-featured-region]');
    const failure = doc.querySelector('[data-certificate-error]');
    const total = doc.querySelector('[data-cert-total]');
    const groups = Array.from(inventory.querySelectorAll('[data-cert-category]'));
    const records = Array.from(inventory.querySelectorAll('[data-certificate-id]')).map(element => {
      const view = element.querySelector('[data-cert-view]');
      return {
        element,
        id: element.dataset.certificateId,
        category: element.closest('[data-cert-category]')?.dataset.certCategory,
        hidden: element.hidden,
        featuredOrder: element.dataset.featuredOrder ?? '',
        displayOrder: element.dataset.displayOrder ?? '',
        href: view?.getAttribute('href') ?? '',
        downloadHref: element.querySelector('[data-cert-download]')?.getAttribute('href') ?? '',
        format: view?.dataset.format ?? '',
        preview: view?.dataset.preview ?? ''
      };
    });
    const errors = validateInventory(records);
    const summary = summarizeInventory(records);
    if (!total || Number(total.textContent) !== summary.total) errors.push('Incorrect fallback total');
    groups.forEach(group => {
      const count = group.querySelector('[data-category-count]');
      if (!count || Number(count.textContent) !== (summary.categories[group.dataset.certCategory] || 0)) errors.push(`Incorrect fallback category count: ${group.dataset.certCategory}`);
    });
    records.forEach(record => {
      for (const field of ['[data-cert-title]', '[data-cert-issuer]', '[data-cert-type]', '[data-cert-capability]', '[data-cert-actions]']) {
        if (!record.element.querySelector(field)) errors.push(`Missing ${field}: ${record.id}`);
      }
    });
    if (errors.length) {
      console.error('Certificate inventory configuration:', errors);
      featured.replaceChildren();
      region.hidden = true;
      inventory.querySelectorAll('[data-cert-featured-label]').forEach(label => { label.hidden = true; });
      if (failure) failure.hidden = false;
      return { errors };
    }
    total.textContent = String(summary.total);
    groups.forEach(group => {
      group.querySelector('[data-category-count]').textContent = String(summary.categories[group.dataset.certCategory] || 0);
      const list = group.querySelector('ul');
      records.filter(record => record.category === group.dataset.certCategory)
        .sort((a, b) => Number(a.displayOrder) - Number(b.displayOrder))
        .forEach(record => list.append(record.element));
    });
    const fragment = doc.createDocumentFragment();
    summary.featured.forEach(record => {
      const card = doc.createElement('article');
      card.className = 'credential-card';
      card.dataset.featuredSource = record.id;
      const view = record.element.querySelector('[data-cert-view]');
      const previewLink = view.cloneNode(false);
      previewLink.className = 'credential-preview';
      // Keep the same accessible certificate/format label as the source view link.
      const img = doc.createElement('img');
      img.src = record.preview;
      img.alt = record.element.querySelector('[data-cert-title]').textContent;
      img.width = Number(view.dataset.previewWidth);
      img.height = Number(view.dataset.previewHeight);
      img.loading = 'lazy';
      previewLink.append(img);
      const body = doc.createElement('div');
      body.className = 'credential-body';
      const type = record.element.querySelector('[data-cert-type]').cloneNode(true);
      type.classList.add('credential-type');
      const title = doc.createElement('h3');
      title.textContent = img.alt;
      body.append(type, title);
      for (const selector of ['[data-cert-issuer]', '[data-cert-capability]', '[data-cert-date]']) {
        const field = record.element.querySelector(selector);
        if (field) body.append(field.cloneNode(true));
      }
      body.append(record.element.querySelector('[data-cert-actions]').cloneNode(true));
      card.append(previewLink, body);
      // Generated presentation never becomes another inventory record or duplicate DOM ID.
      card.querySelectorAll('[id]').forEach(element => element.removeAttribute('id'));
      fragment.append(card);
      record.element.querySelector('[data-cert-featured-label]').hidden = false;
    });
    featured.replaceChildren(fragment);
    region.hidden = false;
    return { errors: [], summary };
  }

  const api = { supportedFormats, validateInventory, summarizeInventory, initialize };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else {
    window.PortfolioCertificates = api;
    initialize(document);
  }
})();
