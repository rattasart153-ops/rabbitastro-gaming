(function (root) {
  'use strict';

  const STORAGE_KEY = 'moona_astrologer_rpg_moon_memory_core_v1';
  const BACKUP_KEY = STORAGE_KEY + '_corrupt_backup';
  const MAX_RECORDS = 1000;
  const MAX_KEYS = 1500;
  let corruptRaw = null;

  function nowIso() { return new Date().toISOString(); }
  function cleanText(value, max) { return String(value == null ? '' : value).slice(0, max || 1800); }
  function uniqueStrings(values, max) {
    return Array.from(new Set((Array.isArray(values) ? values : []).map(v => cleanText(v, 180)).filter(Boolean))).slice(-(max || 30));
  }
  function hash(value) {
    let h = 2166136261;
    const s = String(value || '');
    for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); }
    return (h >>> 0).toString(36);
  }
  function emptyStore() {
    return { schemaVersion: 1, records: [], recordKeys: [], migrations: {}, createdAt: nowIso(), updatedAt: nowIso() };
  }
  function normalizeRecord(record) {
    if (!record || typeof record !== 'object' || !record.id || !record.eventKey) return null;
    const allowed = ['significant', 'relationship', 'pattern', 'ambient'];
    const type = allowed.includes(record.type) ? record.type : 'ambient';
    const context = record.context && typeof record.context === 'object' ? record.context : {};
    const identity = record.identityImpact && typeof record.identityImpact === 'object' ? record.identityImpact : {};
    const relationship = record.relationshipImpact && typeof record.relationshipImpact === 'object' ? record.relationshipImpact : null;
    return {
      id: cleanText(record.id, 120),
      eventKey: cleanText(record.eventKey, 220),
      type: type,
      relatedCharacters: Array.isArray(record.relatedCharacters) ? record.relatedCharacters.slice(0, 12).map(c => ({
        id: cleanText(c && c.id, 120), name: cleanText(c && c.name, 120)
      })).filter(c => c.id || c.name) : [],
      relatedEvents: uniqueStrings(record.relatedEvents, 20),
      context: {
        runId: Math.max(1, Number(context.runId || record.runId) || 1),
        sceneId: cleanText(context.sceneId || record.sceneId, 120),
        chapter: cleanText(context.chapter, 180),
        location: cleanText(context.location, 180),
        mood: cleanText(context.mood, 500),
        perception: cleanText(context.perception, 900),
        eventTitle: cleanText(context.eventTitle || record.eventTitle, 220),
        eventKind: cleanText(context.eventKind || record.eventKind, 80),
        choice: cleanText(context.choice || record.choice, 300),
        action: cleanText(context.action || record.action, 400)
      },
      emotionalSignificance: Math.max(0, Math.min(5, Number(record.emotionalSignificance) || 0)),
      previousInterpretation: cleanText(record.previousInterpretation, 1800),
      currentInterpretation: cleanText(record.currentInterpretation, 1800),
      relatedMemoryIds: uniqueStrings(record.relatedMemoryIds, 12),
      identityImpact: {
        potentialThemes: uniqueStrings(identity.potentialThemes, 12),
        note: cleanText(identity.note, 500),
        moona: {
          potentialThemes: uniqueStrings(identity.moona && identity.moona.potentialThemes, 12),
          note: cleanText(identity.moona && identity.moona.note, 500)
        },
        player: {
          potentialThemes: uniqueStrings(identity.player && identity.player.potentialThemes, 12),
          note: cleanText(identity.player && identity.player.note, 500)
        }
      },
      perspectives: {
        moona: {
          perception: cleanText(record.perspectives && record.perspectives.moona && record.perspectives.moona.perception, 900),
          interpretation: cleanText(record.perspectives && record.perspectives.moona && record.perspectives.moona.interpretation, 1800)
        },
        player: {
          choice: cleanText(record.perspectives && record.perspectives.player && record.perspectives.player.choice, 300),
          reflection: cleanText(record.perspectives && record.perspectives.player && record.perspectives.player.reflection, 1800)
        }
      },
      relationshipImpact: relationship ? {
        kind: cleanText(relationship.kind, 80),
        note: cleanText(relationship.note, 500)
      } : null,
      behaviorPattern: cleanText(record.behaviorPattern, 100),
      status: ['active', 'reinterpreted', 'archived'].includes(record.status) ? record.status : 'active',
      createdAt: cleanText(record.createdAt, 40) || nowIso(),
      lastUpdated: cleanText(record.lastUpdated, 40) || nowIso()
    };
  }
  function normalizeStore(value) {
    const source = value && typeof value === 'object' ? value : {};
    const seen = new Set();
    const records = [];
    (Array.isArray(source.records) ? source.records : []).forEach(item => {
      const record = normalizeRecord(item);
      if (record && !seen.has(record.id) && !seen.has('event:' + record.eventKey)) {
        seen.add(record.id); seen.add('event:' + record.eventKey); records.push(record);
      }
    });
    return {
      schemaVersion: 1,
      records: records.slice(-MAX_RECORDS),
      recordKeys: uniqueStrings(source.recordKeys, MAX_KEYS),
      migrations: source.migrations && typeof source.migrations === 'object' ? source.migrations : {},
      createdAt: cleanText(source.createdAt, 40) || nowIso(),
      updatedAt: cleanText(source.updatedAt, 40) || nowIso()
    };
  }
  function readStore() {
    try {
      const raw = root.localStorage.getItem(STORAGE_KEY);
      if (!raw) return emptyStore();
      const parsed = JSON.parse(raw);
      if (!parsed || typeof parsed !== 'object' || !Array.isArray(parsed.records)) throw new Error('Invalid Moon Memory Core shape');
      return normalizeStore(parsed);
    } catch (error) {
      try { corruptRaw = root.localStorage.getItem(STORAGE_KEY); } catch (_) { corruptRaw = null; }
      return emptyStore();
    }
  }
  let store = readStore();
  function persist() {
    try {
      if (corruptRaw) {
        if (!root.localStorage.getItem(BACKUP_KEY)) root.localStorage.setItem(BACKUP_KEY, corruptRaw);
        corruptRaw = null;
      }
      store.updatedAt = nowIso();
      root.localStorage.setItem(STORAGE_KEY, JSON.stringify(store));
      return true;
    } catch (_) { return false; }
  }
  function relatedRecords(input) {
    const ids = new Set((input.relatedCharacters || []).map(c => String(c.id || '')).filter(Boolean));
    return store.records.filter(record => {
      const sameCharacter = ids.size && record.relatedCharacters.some(c => ids.has(c.id));
      const sameScene = input.sceneId && record.context.sceneId === input.sceneId;
      return sameCharacter || sameScene;
    }).slice(-5);
  }
  function appendRecord(input, forcedType, forcedKey, related) {
    const eventKey = cleanText(forcedKey || input.eventKey, 220);
    if (!eventKey) return null;
    const duplicate = store.records.find(record => record.eventKey === eventKey);
    if (duplicate) return duplicate;
    const links = related || relatedRecords(input);
    const previous = links.length ? links[links.length - 1] : null;
    const currentInterpretation = cleanText(input.currentInterpretation, 1800);
    const record = normalizeRecord({
      id: 'memory-' + hash(eventKey),
      eventKey: eventKey,
      type: forcedType || input.type,
      relatedCharacters: input.relatedCharacters,
      relatedEvents: input.relatedEvents,
      context: Object.assign({}, input.context || {}, {
        runId: input.runId, sceneId: input.sceneId, eventTitle: input.eventTitle,
        eventKind: input.eventKind, choice: input.choice, action: input.action
      }),
      emotionalSignificance: input.emotionalSignificance,
      previousInterpretation: previous ? previous.currentInterpretation : input.previousInterpretation,
      currentInterpretation: currentInterpretation,
      relatedMemoryIds: links.map(item => item.id),
      identityImpact: input.identityImpact,
      perspectives: input.perspectives,
      relationshipImpact: input.relationshipImpact,
      behaviorPattern: input.behaviorPattern,
      status: previous && previous.currentInterpretation !== currentInterpretation ? 'reinterpreted' : input.status,
      createdAt: nowIso(),
      lastUpdated: nowIso()
    });
    store.records.push(record);
    store.recordKeys.push(eventKey);
    store.recordKeys = uniqueStrings(store.recordKeys, MAX_KEYS);
    if (store.records.length > MAX_RECORDS) {
      const removable = store.records.findIndex(item => item.type === 'ambient');
      const removed = store.records.splice(removable >= 0 ? removable : 0, 1)[0];
      if (removed) store.records.forEach(item => {
        item.relatedMemoryIds = item.relatedMemoryIds.filter(id => id !== removed.id);
      });
    }
    return record;
  }
  function record(input) {
    if (!input || typeof input !== 'object' || !input.eventKey) return { created: false, reason: 'invalid' };
    const existing = store.records.find(item => item.eventKey === input.eventKey);
    if (existing) return { created: false, duplicate: true, record: existing, saved: true };
    const record = appendRecord(input);
    if (!record) return { created: false, reason: 'invalid' };
    const pattern = cleanText(input.behaviorPattern, 100);
    if (pattern) {
      const matches = store.records.filter(item => item.behaviorPattern === pattern && item.type !== 'pattern');
      const distinctScenes = new Set(matches.map(item => item.context.sceneId).filter(Boolean));
      if (matches.length >= 3 && distinctScenes.size >= 2) {
        const runId = Math.max(1, Number(input.runId) || 1);
        const patternKey = 'pattern:' + hash(pattern) + ':run:' + runId;
        if (!store.records.some(item => item.eventKey === patternKey)) {
          const linked = matches.slice(-3);
          appendRecord({
            ...input,
            eventKey: patternKey,
            type: 'pattern',
            eventTitle: 'รูปแบบประสบการณ์ที่เริ่มปรากฏ',
            currentInterpretation: 'มีประสบการณ์หลายครั้งที่สะท้อนแนวโน้มเรื่อง ' + pattern + ' แต่ยังไม่ใช่ข้อสรุปเกี่ยวกับบุคลิกหรือแรงจูงใจของผู้เล่นหรือมูน่า',
            previousInterpretation: linked[linked.length - 1].currentInterpretation,
            identityImpact: { potentialThemes: [pattern], note: 'รูปแบบนี้เป็นข้อสังเกตชั่วคราว เปิดให้ประสบการณ์ใหม่เปลี่ยนความหมายได้' },
            relationshipImpact: null
          }, 'pattern', patternKey, linked);
        }
      }
    }
    const saved = persist();
    return { created: true, record: record, saved: saved };
  }
  function migrateLegacy(legacy) {
    if (store.migrations.legacyMoonMemoryV1) return { migrated: 0, skipped: true };
    let migrated = 0;
    const characters = legacy && legacy.characters && typeof legacy.characters === 'object' ? legacy.characters : {};
    Object.keys(characters).forEach(characterId => {
      const profile = characters[characterId] || {};
      ['directMemories', 'witnessMemories'].forEach(field => {
        (Array.isArray(profile[field]) ? profile[field] : []).forEach((item, index) => {
          const legacyKey = cleanText(item && item.key, 180) || [characterId, field, index, item && item.at].join(':');
          const eventKey = 'legacy:' + hash(legacyKey);
          if (store.records.some(record => record.eventKey === eventKey)) return;
          const evidence = item && item.evidence || {};
          appendRecord({
            eventKey: eventKey,
            type: 'relationship',
            runId: item && item.runId,
            sceneId: item && item.sceneId || characterId,
            eventTitle: 'ความทรงจำเดิมกับตัวละคร',
            eventKind: field === 'directMemories' ? 'legacy_direct' : 'legacy_witness',
            relatedCharacters: [{ id: characterId, name: characterId }],
            relatedEvents: [item && item.sceneId || characterId],
            context: { perception: cleanText(item && item.text || item && item.action, 500) },
            emotionalSignificance: 2,
            currentInterpretation: cleanText(item && item.interpretation || evidence.perspective || evidence.tone || item && item.text, 900),
            identityImpact: { potentialThemes: [], note: 'นำเข้าจากระบบความทรงจำเดิมโดยไม่เปลี่ยนความหมายเดิม' },
            relationshipImpact: { kind: field === 'directMemories' ? 'direct_experience' : 'witnessed_experience', note: 'ข้อมูลเดิมถูกเก็บรักษาไว้' },
            behaviorPattern: cleanText(evidence.tone, 100),
            status: 'active'
          });
          migrated++;
        });
      });
    });
    store.migrations.legacyMoonMemoryV1 = true;
    persist();
    return { migrated: migrated, skipped: false };
  }
  function getSnapshot() {
    return JSON.parse(JSON.stringify(store));
  }
  function validate() {
    const ids = new Set(), keys = new Set();
    const errors = [];
    store.records.forEach(record => {
      if (!record.id || ids.has(record.id)) errors.push('duplicate_or_missing_id');
      if (!record.eventKey || keys.has(record.eventKey)) errors.push('duplicate_or_missing_event_key');
      if (!['significant','relationship','pattern','ambient'].includes(record.type)) errors.push('invalid_type');
      ids.add(record.id); keys.add(record.eventKey);
      record.relatedMemoryIds.forEach(id => { if (!store.records.some(item => item.id === id)) errors.push('dangling_related_memory'); });
    });
    return { valid: errors.length === 0, errors: Array.from(new Set(errors)), count: store.records.length };
  }
  function reload() { store = readStore(); return getSnapshot(); }

  root.MoonMemoryCore = {
    key: STORAGE_KEY,
    record: record,
    migrateLegacy: migrateLegacy,
    getSnapshot: getSnapshot,
    validate: validate,
    reload: reload
  };
})(typeof window !== 'undefined' ? window : globalThis);
