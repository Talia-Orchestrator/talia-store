'use strict';
/**
 * Wrapper host per il campo «Resources» dei connettori Bitbucket.
 *
 * Monta chip-editor.js come replacement del campo di testo riga-per-riga del
 * modulo Connectors (scope === 'repository'). Mantiene la stessa serializzazione
 * delle configurazioni salvate: una risorsa per riga.
 *
 * Contratto di serializzazione (compatibile con le configurazioni esistenti):
 * - valore salvato = stringa, UNA risorsa per riga (esattamente il formato text
 *   attuale dell'host). Le configurazioni salvate restano valide senza migrazione.
 * - parseSaved(text) ricostruisce i tag preservando le voci non valide (niente
 *   scarti in silenzio) e restituisce anche quali sono invalide.
 * - getValue() ritorna la lista tag; getText() la stringa riga-per-riga da salvare.
 *
 * Boundary di sicurezza (obbligatorio, NON modificabile dall'integratore):
 * - Credenziali e allowlist restano dell'host: questo wrapper non legge né
 *   modifica token e non allarga permessi.
 * - L'appartenenza a una risorsa «consentita» resta dell'host
 *   (connector_resource_outside_scope → «risorsa non valida o non tra quelle
 *   consentite»): qui si verifica SOLO la sintassi locale, mai la allowlist.
 * - Il wrapper non invia né salva nulla: espone getValue()/getText()/setValue()/
 *   validate() per l'integrazione host.
 *
 * Pure functions (parseSaved, serialize, isSyntaxValid) sono testabili in Node
 * senza DOM (module.exports). mount() richiede DOM (chip-editor.js + del browser).
 */

(function (root, factory) {
  const api = factory(root);
  if (typeof module === 'object' && module.exports) module.exports = api;
  else if (root) root.TaliaChipFieldHost = api;
})(typeof self !== 'undefined' ? self : this, function (root) {
  const core = (root && root.TaliaChipEditorCore)
    || (typeof require === 'function' ? require('../chip-editor-core.js') : null);
  const editorFactory = (root && root.TaliaChipEditorRoot)
    || (typeof require === 'function' ? require('../chip-editor.js') : null);
  if (!core) throw new Error('TaliaChipEditorCore non trovato: carica chip-editor-core.js prima.');
  if (!editorFactory) throw new Error('TaliaChipEditorRoot non trovato: carica chip-editor.js prima.');

  /** Serializza la lista di tag nella stringa riga-per-riga che l'host salva. */
  function serialize(tags) {
    return (Array.isArray(tags) ? tags : []).filter((t) => typeof t === 'string' && t.trim()).join('\n');
  }

  /**
   * Ricostruisce i tag da una configurazione salvata (stringa riga-per-riga).
   * Preserva TUTTE le voci presenti (anche quelle non valide) e segnala quali
   * sono invalide, così l'utente vede cosa correggere senza perdita silenziosa.
   */
  function parseSaved(text, modeId) {
    const mode = modeId === 'datacenter' ? 'datacenter' : 'cloud';
    const lines = String(text == null ? '' : text)
      .split(/\r?\n/)
      .map((l) => l.trim())
      .filter(Boolean);
    const invalid = [];
    const tags = [];
    for (const line of lines) {
      tags.push(line);
      const result = core.validateResource(mode, line);
      if (!result.ok) invalid.push({ value: line, code: result.code, message: result.message });
    }
    return { tags, invalid, validCount: tags.length - invalid.length, invalidCount: invalid.length };
  }

  /** Solo la sintassi locale del tag per la modalità data. Mai la allowlist. */
  function isSyntaxValid(modeId, raw) {
    return core.validateResource(modeId === 'datacenter' ? 'datacenter' : 'cloud', raw).ok;
  }

  /**
   * Monta l'editor a tag sul nodo target del modulo host.
   * options: { id, mode, value, onChange }
   *   value    = stringa riga-per-riga già salvata (o array di tag);
   *   onChange = ({ text, tags, valid }) con 'text' nella serializzazione host.
   * Ritorna l'API di chip-editor ({ getValue [] (tag), setValue, validate,
   * setMode, getMode, root }) più getText() (stringa riga-per-riga da salvare)
   * e setFromText().
   */
  function mount(target, options) {
    if (!target || !target.appendChild) throw new Error('target deve essere un elemento DOM');
    const opts = options || {};
    const initial = Array.isArray(opts.value)
      ? opts.value.map(String)
      : parseSaved(opts.value || '', opts.mode).tags;
    const onHostChange = typeof opts.onChange === 'function' ? opts.onChange : null;

    const editor = editorFactory.createChipEditor(target, {
      id: opts.id || 'bb-resources',
      mode: opts.mode === 'datacenter' ? 'datacenter' : 'cloud',
      value: initial,
      onChange: (state) => {
        if (!onHostChange) return;
        onHostChange({ text: serialize(state.value), tags: state.value.slice(), valid: state.summary.valid });
      },
    });

    return Object.assign(editor, {
      // stringa riga-per-riga che l'host deve persistere (stessa serializzazione
      // del campo text attuale: niente migrazione delle configurazioni salvate).
      getText: () => serialize(editor.getValue()),
      setFromText: (text) => editor.setValue(parseSaved(text || '', editor.getMode()).tags),
    });
  }

  return { serialize, parseSaved, isSyntaxValid, mount };
});