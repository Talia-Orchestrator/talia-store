'use strict';
/**
 * Editor a tag (chip) per il campo Risorse dei connettori Bitbucket.
 * Integra chip-editor-core.js (obbligatorio nel browser: caricare prima).
 * CommonJS: `require('./chip-editor.js')` ritorna createChipEditor.
 *
 * Comportamento (allineato alle regole UX del progetto):
 * - aggiunta/rimozione immediate, senza Conferma/Scarta per singolo tag;
 * - invio immediato con Invio, virgola, punto-e-virgola o incolla multiplo;
 * - Backspace su campo vuoto rimuove l'ultimo tag;
 * - cambio Cloud <-> Data Center ri-verifica i tag e blocca elencando i problemi;
 * - nessun valore viene inviato o modificato dal componente: l'host decide.
 */

(function (root, factory) {
  const api = factory(root);
  if (typeof module === 'object' && module.exports) module.exports = api;
  else if (root) root.TaliaChipEditorRoot = api;
})(typeof self !== 'undefined' ? self : this, function (root) {
  const core = (root && root.TaliaChipEditorCore)
    || (typeof require === 'function' ? require('./chip-editor-core.js') : null);
  if (!core) throw new Error('TaliaChipEditorCore non trovato: carica chip-editor-core.js prima di chip-editor.js');

  const DEFAULT_STRINGS = {
    label: 'Risorse consentite (tag)',
    modeLabel: 'Tipo di Bitbucket',
    cloudLabel: 'Cloud',
    datacenterLabel: 'Data Center / Server',
    placeholder: 'es. acme-mobile/app',
    add: 'Aggiungi',
    addAria: 'Aggiungi il tag scritto qui',
    removeAria: 'Rimuovi {value}',
    hintMode: 'Formato',
    hintTrailing: 'premi Invio per aggiungere; ogni tag è una riga del campo Risorse.',
    summaryAria: 'Sommario risorse',
    copy: 'Copia elenco',
    copied: 'Elenco copiato (una risorsa per riga).',
    invalid: 'non valido per {mode}',
  };

  function el(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text != null) node.textContent = text;
    return node;
  }

  function createChipEditor(rootNode, options) {
    if (!rootNode || !rootNode.appendChild) throw new Error('rootNode deve essere un elemento DOM');
    const opts = options || {};
    const strings = Object.assign({}, DEFAULT_STRINGS, opts.strings || {});
    let mode = opts.mode === 'datacenter' ? 'datacenter' : 'cloud';
    let value = Array.isArray(opts.value) ? opts.value.map(String) : [];
    const onChange = typeof opts.onChange === 'function' ? opts.onChange : null;

    const wrap = el('div', 'chip-editor');
    wrap.dataset.mode = mode;

    const head = el('div', 'chip-editor__head');
    const label = el('span', 'chip-editor__label', strings.label);
    label.id = `${opts.id || 'ce'}-label`;
    head.appendChild(label);

    const modeGroup = el('div', 'chip-editor__mode');
    modeGroup.setAttribute('role', 'radiogroup');
    modeGroup.setAttribute('aria-label', strings.modeLabel);
    const modeOptions = [
      { id: 'cloud', label: strings.cloudLabel },
      { id: 'datacenter', label: strings.datacenterLabel },
    ];
    for (const option of modeOptions) {
      const wrapped = el('label', 'chip-editor__mode-option');
      const radio = el('input');
      radio.type = 'radio';
      radio.name = `${opts.id || 'ce'}-mode`;
      radio.value = option.id;
      radio.checked = mode === option.id;
      const span = el('span', null, option.label);
      wrapped.appendChild(radio);
      wrapped.appendChild(span);
      radio.addEventListener('change', () => {
        if (!radio.checked) return;
        setMode(option.id);
        input.focus();
      });
      modeGroup.appendChild(wrapped);
    }
    head.appendChild(modeGroup);
    wrap.appendChild(head);

    const list = el('ul', 'chip-editor__list');
    list.setAttribute('role', 'list');
    list.setAttribute('aria-labelledby', label.id);
    wrap.appendChild(list);

    const row = el('div', 'chip-editor__row');
    const input = el('input', 'chip-editor__input');
    input.id = `${opts.id || 'ce'}-input`;
    input.type = 'text';
    input.autocomplete = 'off';
    input.spellcheck = false;
    input.setAttribute('aria-describedby', `${input.id}-hint ${input.id}-error`);
    const addButton = el('button', 'chip-editor__add', strings.add);
    addButton.type = 'button';
    addButton.setAttribute('aria-label', strings.addAria);
    row.appendChild(input);
    row.appendChild(addButton);
    wrap.appendChild(row);

    const hint = el('p', 'chip-editor__hint');
    hint.id = `${input.id}-hint`;
    const error = el('p', 'chip-editor__error');
    error.id = `${input.id}-error`;
    error.setAttribute('role', 'alert');
    const summary = el('p', 'chip-editor__summary');
    summary.setAttribute('role', 'status');
    summary.setAttribute('aria-label', strings.summaryAria);
    wrap.appendChild(hint);
    wrap.appendChild(error);
    wrap.appendChild(summary);

    const copyButton = el('button', 'chip-editor__copy', strings.copy);
    copyButton.type = 'button';
    wrap.appendChild(copyButton);

    function exampleFor(m) {
      return (core.MODES[m] || core.MODES.cloud).exampleIt;
    }

    function renderHint() {
      const current = core.MODES[mode];
      hint.textContent = `${strings.hintMode}: ${current.formatIt} (es. ${current.exampleIt}). ${strings.hintTrailing}`;
      input.placeholder = strings.placeholder.replace('acme-mobile/app', exampleFor(mode));
    }

    function render() {
      list.textContent = '';
      const errorsByValue = new Map(core.collectErrors(mode, value).map((e) => [e.value, e]));
      for (const entry of value) {
        const item = el('li', 'chip-editor__chip');
        item.setAttribute('role', 'listitem');
        const text = el('span', 'chip-editor__chip-text', entry);
        item.appendChild(text);
        const remove = el('button', 'chip-editor__chip-remove', '×');
        remove.type = 'button';
        remove.setAttribute('aria-label', strings.removeAria.replace('{value}', entry));
        const invalid = errorsByValue.get(entry);
        if (invalid) {
          item.classList.add('is-invalid');
          item.title = invalid.message;
          remove.setAttribute('aria-label', `${remove.getAttribute('aria-label')} (${strings.invalid.replace('{mode}', core.MODES[mode].labelIt)})`);
        }
        remove.addEventListener('click', () => {
          value = value.filter((item) => item !== entry);
          render();
          input.focus();
          emit();
        });
        item.appendChild(remove);
        list.appendChild(item);
      }
      updateStatus();
    }

    function updateStatus() {
      const state = core.buildSummary(mode, value);
      summary.textContent = opts.summaryPrefix ? `${opts.summaryPrefix} ${state.text}` : state.text;
      wrap.dataset.valid = String(state.valid);
      wrap.dataset.count = String(state.count);
      return state;
    }

    function emit() {
      updateStatus();
      if (onChange) onChange({ mode, value: value.slice(), summary: core.buildSummary(mode, value) });
    }

    function showError(text) {
      error.textContent = text;
      error.classList.add('is-visible');
    }

    function clearError() {
      error.textContent = '';
      error.classList.remove('is-visible');
    }

    function addFromInput() {
      const raw = input.value;
      if (!raw.trim()) {
        showError(core.MODES[mode].messages.empty);
        input.focus();
        return;
      }
      const result = core.validateResource(mode, raw);
      if (!result.ok) {
        showError(result.message);
        input.focus();
        input.select();
        return;
      }
      if (value.includes(result.value)) {
        showError(core.MODES[mode].messages.duplicate.replace('{value}', result.value));
        input.focus();
        input.select();
        return;
      }
      value.push(result.value);
      input.value = '';
      clearError();
      render();
      emit();
      input.focus();
    }

    function setMode(next) {
      if (next === mode) return;
      mode = next;
      wrap.dataset.mode = mode;
      for (const radio of modeGroup.querySelectorAll('input[type="radio"]')) radio.checked = radio.value === mode;
      // ri-verifica: i tag nati per l'altro formato vengono segnalati, non scartati.
      const problems = core.collectErrors(mode, value);
      renderHint();
      render();
      emit();
      if (problems.length) {
        showError(`${problems.length} ${problems.length === 1 ? 'tag non valido' : 'tag non validi'} per ${core.MODES[mode].labelIt}: ${problems.map((p) => p.value).join(', ')}.`);
      } else {
        clearError();
      }
    }

    function handleKeydown(event) {
      if (event.key === 'Enter') {
        event.preventDefault();
        addFromInput();
        return;
      }
      if (event.key === ',' || event.key === ';') {
        event.preventDefault();
        addFromInput();
        return;
      }
      if (event.key === 'Backspace' && !input.value && value.length) {
        event.preventDefault();
        value = value.slice(0, -1);
        render();
        emit();
      }
    }

    input.addEventListener('keydown', handleKeydown);
    input.addEventListener('paste', (event) => {
      const text = event.clipboardData ? event.clipboardData.getData('text') : '';
      if (!text) return;
      event.preventDefault();
      const tokens = core.splitPastedText(text);
      let added = 0;
      for (const token of tokens) {
        const result = core.validateResource(mode, token);
        if (result.ok && !value.includes(result.value)) {
          value.push(result.value);
          added += 1;
        }
      }
      input.value = '';
      if (added) {
        clearError();
        render();
        emit();
      } else {
        showError('Nessun tag valido nel testo incollato: usa una risorsa per riga o separata da virgola.');
      }
    });
    addButton.addEventListener('click', addFromInput);
    copyButton.addEventListener('click', () => {
      const text = value.join('\n');
      const done = () => {
        const previous = copyButton.textContent;
        copyButton.textContent = strings.copied;
        setTimeout(() => { copyButton.textContent = previous; }, 1500);
      };
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).then(done).catch(() => fallbackCopy(text, done));
      } else {
        fallbackCopy(text, done);
      }
    });

    function fallbackCopy(text, done) {
      try {
        const area = document.createElement('textarea');
        area.value = text;
        area.setAttribute('readonly', '');
        area.style.position = 'fixed';
        area.style.opacity = '0';
        document.body.appendChild(area);
        area.select();
        const ok = document.execCommand('copy');
        document.body.removeChild(area);
        if (ok) { done(); return; }
      } catch (_) { /* fall through */ }
      showError('Copia non disponibile in questa anteprima: seleziona e copia il sommario.');
    }

    renderHint();
    render();
    if (rootNode) rootNode.appendChild(wrap);

    return {
      getValue: () => value.slice(),
      setValue(next) {
        value = Array.isArray(next) ? next.map(String) : [];
        render();
        emit();
      },
      validate: () => core.buildSummary(mode, value),
      setMode,
      getMode: () => mode,
      root: wrap,
    };
  }

  return { createChipEditor };
});
