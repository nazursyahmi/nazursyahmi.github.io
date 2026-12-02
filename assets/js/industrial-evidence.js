/* Evidence presentation only: publication flags are not file access controls. */
(() => {
  'use strict';
  const classes = ['product-reference', 'general-technical-reference', 'project-document', 'software-reference', 'project-evidence'];
  const formats = ['png', 'jpg', 'jpeg', 'webp', 'pdf', 'json'];
  function safeAsset(asset, format) {
    if (typeof asset !== 'string' || !formats.includes(format)) return false;
    try {
      const decoded = decodeURIComponent(asset);
      return /^\/(?:assets\/evidence|doc|fixtures)\//.test(decoded) && !/[\\?#\s]/.test(decoded)
        && !decoded.split('/').some(part => part === '..' || part === '.')
        && decoded.toLowerCase().endsWith('.' + format);
    } catch (_) { return false; }
  }
  function canPublish(record) {
    return /^E(?:0[1-9]|1[0-8])$/.test(record.id) && classes.includes(record.classification)
      && record.collection === 'collected' && record.publication === 'cleared' && safeAsset(record.asset, record.format);
  }
  const canReference = record => canPublish(record) && record.referencePublication === 'cleared' && record.classification === 'project-document';
  function validate(records) {
    const errors = [], ids = new Set();
    if (!Array.isArray(records)) return ['Invalid evidence inventory'];
    for (const record of records) {
      if (!record || typeof record !== 'object') { errors.push('Invalid evidence record'); continue; }
      if (ids.has(record.id) || !/^E(?:0[1-9]|1[0-8])$/.test(record.id)) errors.push('Invalid or duplicate evidence ID');
      ids.add(record.id);
      if (!classes.includes(record.classification) || !['collected', 'missing'].includes(record.collection)
        || !['pending', 'cleared', 'excluded'].includes(record.publication) || !['pending', 'cleared'].includes(record.referencePublication)) errors.push('Invalid evidence state');
      if (record.publication === 'excluded' && record.collection !== 'collected') errors.push('Only collected evidence can be excluded');
      if (record.publication === 'cleared' && !canPublish(record)) errors.push('Incomplete publication clearance');
      if (record.publication !== 'cleared' && (record.asset || record.format)) errors.push('Uncleared evidence must not contain asset configuration');
      if (record.referencePublication === 'cleared' && !canReference(record)) errors.push('Invalid register reference clearance');
    }
    if (Array.from({ length: 18 }, (_, index) => 'E' + String(index + 1).padStart(2, '0')).some(id => !ids.has(id))) errors.push('Incomplete evidence inventory');
    return errors;
  }
  function summarize(records) {
    const rows = [...new Map(records.map(record => [record.id, record])).values()];
    const collected = rows.filter(record => record.collection === 'collected').length;
    return { total: rows.length, collected, missing: rows.length - collected, cleared: rows.filter(canPublish).length, excluded: rows.filter(record => record.publication === 'excluded').length, progress: rows.length ? (100 * collected / rows.length).toFixed(1) : '0.0' };
  }
  const parseJSON = text => JSON.parse(text);
  function readRecords(root) {
    return Array.from(root.querySelectorAll('[data-evidence-record]')).map(element => ({ element, id: element.dataset.evidenceId,
      classification: element.dataset.classification, collection: element.dataset.collection, publication: element.dataset.publication,
      referencePublication: element.dataset.referencePublication || 'pending', asset: element.dataset.asset || '', format: element.dataset.format || '' }));
  }
  function initialize(doc) {
    const root = doc.querySelector('[data-industrial-case]');
    if (!root || !root.querySelector('[data-evidence-record]')) return null;
    const dialog = root.querySelector('[data-evidence-dialog]');
    if (!dialog) return null;
    // Native fallback links/images are source-only; runtime media always passes validation.
    root.querySelectorAll('[data-evidence-fallback]').forEach(element => element.remove());
    const body = dialog.querySelector('[data-dialog-body]');
    const title = dialog.querySelector('[data-dialog-title]');
    const status = dialog.querySelector('[data-viewer-status]');
    const toolbar = dialog.querySelector('[data-image-controls]');
    const copy = dialog.querySelector('[data-copy-json]');
    let records = [], active = null, trigger = null, zoom = 1, jsonText = '', request = 0, copyOperation = 0, inventoryValid = false;
    const text = key => root.querySelector('[data-evidence-text="' + key + '"]').textContent.trim();
    const name = record => record.element.querySelector('[data-evidence-title]').textContent.trim();
    const announce = key => { status.dataset.message = key; status.textContent = text(key); };
    const button = (key, action) => { const e = doc.createElement('button'); e.type = 'button'; e.dataset.viewerLabel = key; e.textContent = text(key); e.addEventListener('click', action); return e; };
    function links(record, container) {
      for (const key of ['open', 'download']) {
        const a = doc.createElement('a'); a.href = record.asset; a.dataset.viewerLabel = key; a.textContent = text(key);
        if (key === 'download') a.download = ''; else { a.target = '_blank'; a.rel = 'noopener'; }
        container.append(a);
      }
    }
    function mediaActions(record) {
      const actions = doc.createElement('div'); actions.dataset.evidenceGenerated = ''; actions.className = 'evidence-actions';
      if (record.id === 'E11' && record.format === 'json') actions.append(inlineJSON(record));
      else actions.append(button('preview', event => open(record, event.currentTarget)));
      links(record, actions);
      if (['png', 'jpg', 'jpeg', 'webp'].includes(record.format)) { const image = doc.createElement('img'); image.src = record.asset; image.alt = name(record); image.loading = 'lazy'; image.className = 'evidence-thumbnail'; image.dataset.evidenceThumbnail = record.id; if (record.id === 'E12') { const select = button('preview', event => open(record, event.currentTarget)); select.dataset.dashboardImage = ''; select.replaceChildren(image); delete select.dataset.viewerLabel; select.setAttribute('aria-label', name(record)); actions.prepend(select); } else actions.prepend(image); }
      return actions;
    }
    function cleanup() { request++; copyOperation++; body.replaceChildren(); active = null; jsonText = ''; if (trigger?.isConnected) trigger.focus({ preventScroll: true }); }
    function close() { if (dialog.open) dialog.close(); cleanup(); }
    // A queued close event must not erase a newly opened preview.
    dialog.addEventListener('close', () => { if (!dialog.open) cleanup(); });
    dialog.querySelector('[data-viewer-close]').addEventListener('click', close);
    dialog.addEventListener('keydown', event => {
      if (event.key !== 'Tab') return;
      const items = Array.from(dialog.querySelectorAll('button:not([disabled]),a[href],iframe,[tabindex="0"]')).filter(e => e.getClientRects().length && !e.closest('[hidden]'));
      const first = items[0], last = items[items.length - 1];
      if (event.shiftKey && doc.activeElement === first) { event.preventDefault(); last.focus(); }
      else if (!event.shiftKey && doc.activeElement === last) { event.preventDefault(); first.focus(); }
    });
    function setZoom(value) { zoom = Math.max(1, Math.min(4, value)); const image = body.querySelector('img'); if (image) image.style.width = (zoom * 100) + '%'; delete status.dataset.message; status.textContent = Math.round(zoom * 100) + '%'; }
    dialog.querySelector('[data-zoom-in]').addEventListener('click', () => setZoom(zoom + .5));
    dialog.querySelector('[data-zoom-out]').addEventListener('click', () => setZoom(zoom - .5));
    dialog.querySelector('[data-zoom-reset]').addEventListener('click', () => setZoom(1));
    copy.addEventListener('click', async () => {
      if (!dialog.open || !active || active.format !== 'json' || copy.hidden) return;
      const preview = request, operation = ++copyOperation, record = active, value = jsonText;
      const current = () => dialog.open && preview === request && operation === copyOperation && active === record;
      try {
        await doc.defaultView.navigator.clipboard.writeText(value);
        if (current()) announce('copied');
      } catch (_) {
        if (!current()) return;
        announce('copy-failed');
        const pre = body.querySelector('pre');
        if (pre) { const range = doc.createRange(); range.selectNodeContents(pre); const selection = doc.defaultView.getSelection(); selection.removeAllRanges(); selection.addRange(range); pre.focus(); }
      }
    });
    function highlight(value, pre) {
      const tokens = value.split(/("(?:\\.|[^"\\])*"\s*:|"(?:\\.|[^"\\])*"|\b(?:true|false|null)\b|-?\d+(?:\.\d+)?(?:[eE][+-]?\d+)?)/g);
      for (const token of tokens) { const span = doc.createElement('span'); span.textContent = token; span.className = /^".*:\s*$/.test(token) ? 'json-key' : /^"/.test(token) ? 'json-string' : /^(?:true|false|null|-?\d)/.test(token) ? 'json-value' : ''; pre.append(span); }
    }
    async function open(record, opener) {
      if (!canPublish(record) || validate(readRecords(root)).length) return;
      active = record; trigger = opener; zoom = 1; jsonText = ''; const token = ++request;
      body.replaceChildren(); title.textContent = name(record); status.textContent = ''; delete status.dataset.message; toolbar.hidden = true; copy.hidden = true;
      if (!dialog.open) dialog.showModal();
      if (record.format === 'json') {
        const pre = doc.createElement('pre'); pre.tabIndex = 0; pre.dataset.viewerLabel = 'loading'; pre.textContent = text('loading'); body.append(pre);
        try { const response = await doc.defaultView.fetch(record.asset); if (!response.ok) throw Error('Unavailable'); const data = parseJSON(await response.text()); if (token !== request) return; jsonText = JSON.stringify(data, null, 2); delete pre.dataset.viewerLabel; pre.replaceChildren(); highlight(jsonText, pre); copy.hidden = false; }
        catch (_) { if (token === request) { pre.dataset.viewerLabel = 'unavailable'; pre.textContent = text('unavailable'); } }
      } else if (record.format === 'pdf') {
        const frame = doc.createElement('iframe'); frame.title = name(record); frame.src = record.asset; body.append(frame);
      } else {
        const image = doc.createElement('img'); image.alt = name(record); image.addEventListener('error', () => { if (active === record) announce('unavailable'); }); image.src = record.asset; body.append(image); toolbar.hidden = false;
      }
      if (token !== request) return;
      const caption = doc.createElement('p'); caption.dataset.dialogCaption = ''; caption.className = 'case-hint'; caption.textContent = record.element.querySelector('[data-evidence-caption]')?.textContent || ''; body.append(caption);
      const actions = doc.createElement('p'); actions.className = 'evidence-actions'; links(record, actions); body.append(actions);
    }
    let inlineEpoch = 0;
    const jsonLoads = new Map();
    function inlineJSON(record) {
      const view = doc.createElement('div'); view.className = 'inline-project-json'; view.dataset.inlineJson = '';
      const pre = doc.createElement('pre'); pre.tabIndex = 0; pre.dataset.localScroll = ''; pre.setAttribute('aria-label', name(record));
      const code = doc.createElement('code'); code.dataset.inlineJsonCode = ''; code.textContent = text('loading'); pre.append(code);
      const control = button('copy', async () => {
        if (!current() || !value) return;
        const operation = ++copyId;
        try { await doc.defaultView.navigator.clipboard.writeText(value); if (current() && operation === copyId) announceInline('copied'); }
        catch (_) { if (!current() || operation !== copyId) return; announceInline('copy-failed'); const range = doc.createRange(); range.selectNodeContents(pre); const selection = doc.defaultView.getSelection(); selection.removeAllRanges(); selection.addRange(range); pre.focus(); }
      });
      control.dataset.inlineCopy = ''; control.hidden = true;
      const feedback = doc.createElement('p'); feedback.dataset.inlineCopyStatus = ''; feedback.setAttribute('role', 'status'); feedback.setAttribute('aria-live', 'polite');
      view.append(pre, control, feedback);
      const epoch = inlineEpoch; let value = '', copyId = 0;
      const current = () => {
        const latest = readRecords(root), source = latest.find(r => r.id === record.id);
        return view.isConnected && epoch === inlineEpoch && inventoryValid && !validate(latest).length && source && canPublish(source) && source.asset === record.asset;
      };
      const announceInline = key => { feedback.dataset.message = key; feedback.textContent = text(key); };
      if (!jsonLoads.has(record.asset)) jsonLoads.set(record.asset, (async () => {
        const response = await doc.defaultView.fetch(record.asset);
        if (!response.ok) throw Error('Unavailable');
        return JSON.stringify(parseJSON(await response.text()), null, 2);
      })());
      jsonLoads.get(record.asset).then(result => { if (!current()) return; value = result; code.replaceChildren(); highlight(value, code); control.hidden = false; })
        .catch(() => { if (current()) code.textContent = text('unavailable'); });
      return view;
    }
    function refresh() {
      ++inlineEpoch; jsonLoads.clear();
      records = readRecords(root);
      root.querySelectorAll('[data-evidence-generated]').forEach(element => element.remove());
      const errors = validate(records);
      if (records.some(r => r.collection === 'collected' && (!r.element.querySelector('[data-evidence-classification]') || !r.element.querySelector('[data-evidence-publication]')))) errors.push('Incomplete collected metadata');
      const error = root.querySelector('[data-evidence-error]'); error.hidden = !errors.length;
      root.classList.toggle('evidence-enhanced', !errors.length);
      inventoryValid = !errors.length;
      if (!inventoryValid) {
        root.querySelectorAll('[data-evidence-count]').forEach(element => { element.textContent = '—'; });
        close(); return false;
      }
      if (active && !canPublish(records.find(r => r.id === active.id) || {})) close();
      const summary = summarize(records);
      records.forEach(record => { record.element.hidden = record.publication === 'excluded'; const label = record.element.querySelector('[data-evidence-publication]'); if (label) label.textContent = text(record.publication === 'excluded' ? 'excluded' : record.publication === 'cleared' ? 'cleared' : 'pending'); });
      for (const [key, value] of Object.entries(summary)) root.querySelectorAll('[data-evidence-count="' + key + '"]').forEach(element => { element.textContent = key === 'progress' ? value + '%' : value; });
      for (const record of records) {
        if (!canPublish(record)) continue;
        record.element.append(mediaActions(record));
      }
      root.querySelectorAll('[data-evidence-context]').forEach(slot => {
        const group = doc.createElement('div'); group.dataset.evidenceGenerated = ''; group.className = 'evidence-context-cards';
        for (const record of records.filter(r => canPublish(r) && r.element.dataset.context === slot.dataset.evidenceContext)) {
          const card = doc.createElement('div'); card.className = 'evidence-context-card'; card.dataset.evidenceView = record.id;
          const a = doc.createElement('a'); a.href = '#evidence-' + record.id.toLowerCase(); a.textContent = name(record); card.append(a);
          const classification = record.element.querySelector('[data-evidence-classification]').cloneNode(true); classification.removeAttribute('data-i18n-text'); card.append(classification);
          const publication = record.element.querySelector('[data-evidence-publication]').cloneNode(true); publication.removeAttribute('data-i18n-text'); card.append(publication);
          const caption = record.element.querySelector('[data-evidence-caption]')?.cloneNode(true);
          if (caption) caption.removeAttribute('data-i18n-text');
          if (slot.dataset.evidenceContext === 'dashboard') { a.hidden = true; classification.hidden = true; card.append(mediaActions(record)); if (caption) card.append(caption); }
          else { if (caption) card.append(caption); card.append(mediaActions(record)); }
          group.append(card);
        }
        slot.append(group);
      });
      return true;
    }
    // Delegate once per family: refreshed or replaced controls need no new handlers.
    root.querySelectorAll('[data-reference-family]').forEach(family => {
      family.addEventListener('click', event => {
        const choice = event.target.closest('[data-register-choice]');
        const record = readRecords(root).find(r => r.id === family.dataset.referenceFamily);
        if (!choice || !family.contains(choice) || !inventoryValid || validate(readRecords(root)).length || !record || !canReference(record)) return;
        family.querySelectorAll('[data-register-choice]').forEach(element => element.setAttribute('aria-pressed', String(element === choice)));
        family.querySelectorAll('[data-register-detail]').forEach(element => { element.hidden = element.dataset.registerDetail !== choice.dataset.registerChoice; });
      });
    });
    function renderReferences() {
      root.querySelectorAll('[data-reference-family]').forEach(family => {
        const record = records.find(r => r.id === family.dataset.referenceFamily);
        family.hidden = !inventoryValid || !record || !canReference(record);
        // Invalid inventory and uncleared sources must not retain source-derived markup.
        if (!inventoryValid || !record || !canReference(record)) family.querySelector('[data-reference-content]').replaceChildren();
      });
    }
    doc.addEventListener('portfolio:languagechange', () => {
      // Update derived text without replacing the active viewer or moving focus.
      records.forEach(record => { record.element.hidden = record.publication === 'excluded'; const label = record.element.querySelector('[data-evidence-publication]'); if (label) label.textContent = text(record.publication === 'excluded' ? 'excluded' : record.publication === 'cleared' ? 'cleared' : 'pending'); });
      root.querySelectorAll('[data-evidence-view]').forEach(card => {
        const record = records.find(r => r.id === card.dataset.evidenceView);
        card.querySelector('a').textContent = name(record);
        card.querySelector('[data-evidence-classification]').textContent = record.element.querySelector('[data-evidence-classification]').textContent;
        card.querySelector('[data-evidence-publication]').textContent = record.element.querySelector('[data-evidence-publication]').textContent;
        const caption = card.querySelector('[data-evidence-caption]');
        if (caption) caption.textContent = record.element.querySelector('[data-evidence-caption]').textContent;
      });
      root.querySelectorAll('[data-evidence-thumbnail]').forEach(image => {
        const record = records.find(r => r.id === image.dataset.evidenceThumbnail);
        if (record) image.alt = name(record);
      });
      root.querySelectorAll('[data-viewer-label]').forEach(e => { e.textContent = text(e.dataset.viewerLabel); });
      root.querySelectorAll('[data-inline-copy-status]').forEach(feedback => { if (feedback.dataset.message) feedback.textContent = text(feedback.dataset.message); });
      root.querySelectorAll('[data-inline-json] pre').forEach(pre => pre.setAttribute('aria-label', name(records.find(r => r.id === 'E11'))));
      root.querySelectorAll('[data-dashboard-image]').forEach(button => button.setAttribute('aria-label', name(records.find(r => r.id === 'E12'))));
      if (active) {
        title.textContent = name(active);
        const image = body.querySelector('img'), frame = body.querySelector('iframe');
        if (image) image.alt = name(active);
        if (frame) frame.title = name(active);
        const caption = body.querySelector('[data-dialog-caption]');
        if (caption) caption.textContent = active.element.querySelector('[data-evidence-caption]')?.textContent || '';
        if (status.dataset.message) status.textContent = text(status.dataset.message);
      }
    });
    refresh(); renderReferences();
    return { refresh: () => { const valid = refresh(); renderReferences(); return valid; }, open: (id, opener) => { const record = readRecords(root).find(r => r.id === id); if (record) return open(record, opener); }, close };
  }
  const api = { safeAsset, canPublish, canReference, validate, summarize, parseJSON, initialize };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else { window.PortfolioEvidence = api; window.portfolioEvidence = initialize(document); }
})();
