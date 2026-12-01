// Progressive enhancement: source diagrams and all explanations work without JS.
(() => {
  'use strict';
  const COMPONENTS = ['sensors', 'plc', 'broker', 'dashboard', 'subscriber', 'database', 'analytics'];
  const FRAME_FIELDS = {
    ascii: ['start', 'address', 'function', 'data', 'lrc', 'end'],
    rtu: ['address', 'function', 'data', 'crc'],
    tcp: ['transaction', 'protocol', 'length', 'unit', 'function', 'data']
  };
  const createState = () => ({ component: 'sensors', variant: 'ascii', fields: { ascii: 'start', rtu: 'address', tcp: 'transaction' } });
  function select(state, kind, value) {
    if (kind === 'component' && COMPONENTS.includes(value)) return { ...state, component: value };
    if (kind === 'variant' && Object.hasOwn(FRAME_FIELDS, value)) return { ...state, variant: value };
    if (kind === 'field' && FRAME_FIELDS[state.variant].includes(value)) return { ...state, fields: { ...state.fields, [state.variant]: value } };
    return state;
  }
  function initialize(doc) {
    const root = doc.querySelector('[data-industrial-case]');
    if (!root) return null;
    const nodes = Array.from(root.querySelectorAll('[data-case-node]'));
    const nodePanels = Array.from(root.querySelectorAll('[data-node-panel]'));
    const variants = Array.from(root.querySelectorAll('[data-frame]'));
    const fields = Array.from(root.querySelectorAll('[data-case-field]'));
    const fieldPanels = Array.from(root.querySelectorAll('[data-field-panel]'));
    const controls = root.querySelector('[data-protocol-controls]');
    const radios = controls ? Array.from(controls.querySelectorAll('input[type="radio"]')) : [];
    const status = root.querySelector('[data-case-status]');
    // Refuse a partial enhancement: leave complete source content readable.
    const equal = (values, expected) => values.length === expected.length && expected.every(value => values.filter(v => v === value).length === 1);
    const valid = controls && status && equal(nodes.map(n => n.dataset.caseNode), COMPONENTS)
      && equal(nodePanels.map(n => n.dataset.nodePanel), COMPONENTS)
      && equal(variants.map(v => v.dataset.frame), Object.keys(FRAME_FIELDS))
      && equal(radios.map(r => r.value), Object.keys(FRAME_FIELDS))
      && Object.entries(FRAME_FIELDS).every(([variant, expected]) =>
        equal(fields.filter(f => f.dataset.variant === variant).map(f => f.dataset.caseField), expected)
        && equal(fieldPanels.filter(f => f.dataset.variant === variant).map(f => f.dataset.fieldPanel), expected));
    if (!valid) return null;
    let state = createState();
    let lastKind = null;
    function render() {
      nodes.forEach(node => {
        const selected = node.dataset.caseNode === state.component;
        node.hidden = false;
        node.setAttribute('aria-pressed', String(selected));
        node.closest('.plc-node').classList.toggle('is-selected', selected);
      });
      nodePanels.forEach(panel => { panel.hidden = panel.dataset.nodePanel !== state.component; });
      variants.forEach(variant => { variant.hidden = variant.dataset.frame !== state.variant; });
      radios.forEach(radio => { radio.checked = radio.value === state.variant; });
      fields.forEach(field => {
        field.hidden = false;
        field.setAttribute('aria-pressed', String(field.dataset.caseField === state.fields[field.dataset.variant]));
      });
      fieldPanels.forEach(panel => { panel.hidden = panel.dataset.fieldPanel !== state.fields[panel.dataset.variant]; });
      if (lastKind) {
        const prefix = root.querySelector(`[data-selection-prefix="${lastKind}"]`).textContent.trim();
        const label = lastKind === 'component'
          ? nodes.find(n => n.dataset.caseNode === state.component).textContent.trim()
          : fields.find(f => f.dataset.variant === state.variant && f.dataset.caseField === state.fields[state.variant]).querySelector('span').textContent.trim();
        status.textContent = `${prefix} ${label}`;
      }
    }
    nodes.forEach(node => node.addEventListener('click', () => {
      state = select(state, 'component', node.dataset.caseNode); lastKind = 'component'; render();
    }));
    nodes.forEach(node => node.closest('.plc-node').addEventListener('click', event => {
      if (!event.target.closest('button')) node.click();
    }));
    radios.forEach(radio => radio.addEventListener('change', () => {
      if (!radio.checked) return;
      state = select(state, 'variant', radio.value); lastKind = 'field'; render();
    }));
    fields.forEach(field => field.addEventListener('click', () => {
      if (field.dataset.variant !== state.variant) return;
      state = select(state, 'field', field.dataset.caseField); lastKind = 'field'; render();
    }));
    doc.addEventListener('portfolio:languagechange', render);
    root.classList.add('case-enhanced');
    controls.hidden = false;
    root.querySelectorAll('[data-enhancement-only]').forEach(element => { element.hidden = false; });
    render();
    return { getState: () => ({ ...state, fields: { ...state.fields } }) };
  }
  const api = { COMPONENTS, FRAME_FIELDS, createState, select, initialize };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else { window.PortfolioIndustrialCase = api; initialize(document); }
})();
