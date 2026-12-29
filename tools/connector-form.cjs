'use strict';
// Contratto portabile condiviso con il packer pubblico. Nessun callback, HTML o regex del pacchetto.
const ENV = 'TALIA_MCP_FORM_V1';
const invalid = () => {
  throw Object.assign(new Error('catalog_invalid_connector'), { code: 'catalog_invalid_connector' });
};
function reject(field = '', reason = 'invalid') {
  throw Object.assign(new Error('store_form_invalid'), { code: 'store_form_invalid', field, reason });
}
const record = (obj) =>
  !!obj &&
  typeof obj === 'object' &&
  !Array.isArray(obj) &&
  [Object.prototype, null].includes(Object.getPrototypeOf(obj));
const keys = (value, allowed) => record(value) && Object.keys(value).every((key) => allowed.includes(key));
const clean = (s, max = 160) =>
  typeof s === 'string' && !!s.trim() && s.length <= max && !/[\x00-\x1f\x7f]/.test(s);
const keyName = (key) =>
  typeof key === 'string' && /^[a-z][a-z0-9_]{0,39}$/.test(key) && !(key in Object.prototype);
const labels = ['label_en', 'label_it', 'help_en', 'help_it'];
function checkLabels(obj) {
  if (
    !clean(obj.label_en) ||
    labels.some((k) => Object.hasOwn(obj, k) && !clean(obj[k], k.startsWith('help') ? 500 : 160))
  )
    invalid();
}
function validateFields(fields, rows, seen) {
  if (!Array.isArray(fields) || !fields.length || fields.length > (rows ? 8 : 24)) invalid();
  for (const field of fields) {
    if (!record(field) || !keyName(field.key) || seen.has(field.key)) invalid();
    seen.add(field.key);
    checkLabels(field);
    if (field.type === 'rows') {
      if (
        rows ||
        !keys(field, [
          ...labels,
          'type',
          'key',
          'columns',
          'min',
          'max',
          'primary',
          'unique',
          'initial',
          'add_en',
          'add_it',
        ])
      )
        invalid();
      if (
        !Number.isInteger(field.min) ||
        !Number.isInteger(field.max) ||
        field.min < 0 ||
        field.max < 1 ||
        field.min > field.max ||
        field.max > 64
      )
        invalid();
      const names = new Set();
      validateFields(field.columns, true, names);
      for (const column of field.columns) {
        if (column.type !== 'secret') continue;
        names.delete(column.key);
        if (!column.bindTo.every(key => field.columns.some(c =>
          c.key === key && c.required && ['text', 'slug', 'url', 'path', 'number', 'select'].includes(c.type)
        ))) invalid();
      }
      if (field.primary !== undefined && !names.has(field.primary)) invalid();
      if (
        field.primary &&
        !field.columns.some((c) => c.key === field.primary && c.required && ['text', 'slug'].includes(c.type))
      )
        invalid();
      if (
        field.unique !== undefined &&
        (!Array.isArray(field.unique) || !field.unique.length || !field.unique.every((k) => names.has(k)))
      )
        invalid();
      for (const k of ['add_en', 'add_it']) if (field[k] !== undefined && !clean(field[k], 80)) invalid();
      if (field.initial !== undefined)
        try {
          checkRows(field, field.initial);
        } catch {
          invalid();
        }
      continue;
    }
    if (field.type === 'secret') {
      if (!rows || !keys(field, [...labels, 'type', 'key', 'bindTo', 'required', 'maxLength']) ||
          !Array.isArray(field.bindTo) || !field.bindTo.length ||
          new Set(field.bindTo).size !== field.bindTo.length ||
          (field.required !== undefined && typeof field.required !== 'boolean') ||
          (field.maxLength !== undefined && (!Number.isInteger(field.maxLength) ||
            field.maxLength < 1 || field.maxLength > 4096))) invalid();
      continue;
    }
    if (!keys(field, [...labels, 'type', 'key', 'required', 'options', 'initial', 'min', 'max', 'maxLength', 'choices']))
      invalid();
    if (Object.hasOwn(field, 'choices')) {
      const rule = field.choices;
      if (!rows || field.type !== 'text' || !keys(rule, ['provider', 'key', 'value', 'secret']) ||
          rule.provider !== 'chromeProfiles' || !keyName(rule.key) || !clean(rule.value, 80)) invalid();
      if (Object.hasOwn(rule, 'secret')) {
        if (!keys(rule.secret, labels)) invalid();
        checkLabels(rule.secret);
      }
      const parent = fields.find(f => f?.key === rule.key && f.type === 'select');
      if (!Array.isArray(parent?.options) || !parent.options.some(o => o?.value === rule.value)) invalid();
    }
    if (!['text', 'slug', 'number', 'select', 'boolean', 'url', 'path', 'multiselect'].includes(field.type))
      invalid();
    if (field.required !== undefined && typeof field.required !== 'boolean') invalid();
    if (field.type === 'boolean' && field.required) invalid();
    if (['select', 'multiselect'].includes(field.type)) {
      if (!Array.isArray(field.options) || !field.options.length || field.options.length > 64) invalid();
      const values = new Set();
      for (const opt of field.options) {
        if (!keys(opt, ['value', 'label_en', 'label_it']) || !clean(opt.value, 80) || values.has(opt.value))
          invalid();
        checkLabels(opt);
        values.add(opt.value);
      }
    } else if (field.options !== undefined) invalid();
    for (const limit of ['min', 'max'])
      if (field[limit] !== undefined && (field.type !== 'number' || !Number.isFinite(field[limit])))
        invalid();
    if (field.min > field.max) invalid();
    if (
      field.maxLength !== undefined &&
      (!Number.isInteger(field.maxLength) || field.maxLength < 1 || field.maxLength > 4096)
    )
      invalid();
    if (Object.hasOwn(field, 'initial'))
      try {
        checkValue(field, field.initial);
      } catch {
        invalid();
      }
  }
}
function validateForm(form) {
  if (
    !keys(form, ['version', 'groups']) ||
    form.version !== 1 ||
    !Array.isArray(form.groups) ||
    !form.groups.length ||
    form.groups.length > 8 ||
    JSON.stringify(form).length > 65536
  )
    invalid();
  const seen = new Set();
  for (const group of form.groups) {
    if (!keys(group, [...labels, 'fields'])) invalid();
    checkLabels(group);
    validateFields(group.fields, false, seen);
  }
  if (
    form.groups
      .flatMap((g) => g.fields)
      .reduce((n, f) => n + (f.type === 'rows' ? f.columns.length * f.max : 1), 0) > 512
  )
    invalid();
  return form;
}
function checkValue(f, v) {
  if (f.type === 'boolean') {
    if (typeof v !== 'boolean') reject(f.key);
    return v;
  }
  if (f.type === 'multiselect') {
    if (
      !Array.isArray(v) ||
      v.length > f.options.length ||
      new Set(v).size !== v.length ||
      v.some((x) => !f.options.some((o) => o.value === x))
    )
      reject(f.key);
    if (f.required && !v.length) reject(f.key, 'required');
    return v;
  }
  if (v === '' || v === undefined) {
    if (f.required) reject(f.key, 'required');
    return '';
  }
  if (f.type === 'number') {
    if (!Number.isFinite(v) || v < f.min || v > f.max) reject(f.key);
    return v;
  }
  if (!clean(v, f.maxLength ?? 4096) || v !== v.trim()) reject(f.key);
  if (f.type === 'select' && !f.options.some((o) => o.value === v)) reject(f.key);
  if (f.type === 'slug' && !/^[a-z][a-z0-9_-]{0,39}$/.test(v)) reject(f.key);
  if (f.type === 'url') {
    let url;
    try {
      url = new URL(v);
    } catch {
      reject(f.key);
    }
    if (!['https:', 'http:'].includes(url.protocol) || url.username || url.password) reject(f.key);
  }
  return v;
}
function checkRows(f, v) {
  if (
    !keys(v, f.primary ? ['items', 'default'] : ['items']) ||
    !Array.isArray(v.items) ||
    v.items.length < f.min ||
    v.items.length > f.max
  )
    reject(f.key, 'count');
  const ids = new Set(),
    tuples = new Set();
  // Le colonne segrete non fanno mai parte dei dati pubblici, nemmeno negli initial.
  const columns = f.columns.filter(c => c.type !== 'secret');
  const items = v.items.map((item) => {
    if (
      !keys(
        item,
        columns.map((c) => c.key),
      )
    )
      reject(f.key);
    const row = Object.fromEntries(
      columns.map((c) => [c.key, checkValue(c, Object.hasOwn(item, c.key) ? item[c.key] : c.initial)]),
    );
    if (f.primary) {
      if (ids.has(row[f.primary])) reject(f.key, 'duplicate');
      ids.add(row[f.primary]);
    }
    if (f.unique) {
      const tuple = JSON.stringify(f.unique.map((k) => row[k]))
        .normalize()
        .toLowerCase();
      if (tuples.has(tuple)) reject(f.key, 'duplicate');
      tuples.add(tuple);
    }
    return row;
  });
  if (f.primary && !items.length && v.default !== undefined) reject(f.key, 'default');
  if (f.primary && items.length && !ids.has(v.default)) reject(f.key, 'default');
  return f.primary && items.length ? { items, default: v.default } : { items };
}
function normalize(form, values) {
  const fields = form.groups.flatMap((g) => g.fields);
  if (
    !keys(
      values,
      fields.map((f) => f.key),
    )
  )
    reject();
  const result = Object.fromEntries(
    fields.map((f) => [
      f.key,
      f.type === 'rows' ? checkRows(f, values[f.key]) : checkValue(f, values[f.key]),
    ]),
  );
  if (JSON.stringify(result).length > 4096) reject('', 'size');
  return result;
}
// I valori restano separati dal form pubblico e sono legati alla scelta, non all’alias.
const ROW_ENV = 'TALIA_MCP_ROW_SECRETS_V1';
function rowSecretIds(form, data) {
  const ids = new Map();
  for (const field of form.groups.flatMap(g => g.fields)) {
    for (const col of field.columns || []) {
      if (col.type === 'secret') {
        for (const item of data[field.key].items) {
          const identity = col.bindTo.map(key => [key, item[key]]);
          const id = field.key + '.' + col.key + ':' + JSON.stringify(identity);
          if (ids.has(id)) reject(field.key, 'duplicate');
          ids.set(id, col);
        }
        continue;
      }
      const rule = col.choices;
      if (!rule?.secret) continue;
      for (const item of data[field.key].items) {
        const value = item[col.key];
        if (item[rule.key] !== rule.value || !/^(Default|Profile [0-9]+)$/.test(value)) continue;
        const id = field.key + '.' + col.key + ':' + value;
        if (ids.has(id)) reject(field.key, 'duplicate');
        ids.set(id, rule.secret);
      }
    }
  }
  return ids;
}
function rowSecrets(form, data, changes, previous = {}, reading = false) {
  const ids = rowSecretIds(form, data);
  if (!keys(changes, [...ids.keys()])) reject();
  const result = {};
  for (const [id, col] of ids) {
    const change = changes[id];
    if (change === undefined) {
      if (!reading && col.required) reject(col.key, 'required');
      continue;
    }
    const value = change === true ? previous[id] : change;
    if (!clean(value, col.maxLength ?? 4096)) reject(col.key);
    result[id] = value;
  }
  const json = JSON.stringify(result);
  if (json.length > 4096) reject('', 'size');
  return json;
}
module.exports = { ROW_ENV, rowSecrets, ENV, validateForm, normalize };
