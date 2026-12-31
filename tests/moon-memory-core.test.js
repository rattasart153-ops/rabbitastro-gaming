const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const source = fs.readFileSync(require('node:path').join(__dirname, '..', 'js', 'moon-memory-core.js'), 'utf8');

function createHarness(seed) {
  const data = new Map(Object.entries(seed || {}));
  const localStorage = {
    getItem: key => data.has(key) ? data.get(key) : null,
    setItem: (key, value) => data.set(key, String(value)),
    removeItem: key => data.delete(key)
  };
  const window = { localStorage };
  vm.runInNewContext(source, { window, Date, JSON, Math, Set, Array, Object, String, Number });
  return { api: window.MoonMemoryCore, data };
}

test('creates categorized memories and persists them across reload', () => {
  const h = createHarness();
  const result = h.api.record({ eventKey: 'run:1:scene:a', type: 'significant', runId: 1, sceneId: 'scene-a', eventTitle: 'A', currentInterpretation: 'มูน่าเริ่มเห็นอีกมุม', emotionalSignificance: 4 });
  assert.equal(result.created, true);
  const reloaded = createHarness(Object.fromEntries(h.data));
  assert.equal(reloaded.api.getSnapshot().records[0].type, 'significant');
  assert.equal(reloaded.api.validate().valid, true);
});

test('deduplicates the same event key', () => {
  const h = createHarness();
  h.api.record({ eventKey: 'same-event', type: 'ambient', sceneId: 'a' });
  const second = h.api.record({ eventKey: 'same-event', type: 'ambient', sceneId: 'a' });
  assert.equal(second.duplicate, true);
  assert.equal(h.api.getSnapshot().records.length, 1);
});

test('links related memories and retains previous interpretation', () => {
  const h = createHarness();
  h.api.record({ eventKey: 'one', type: 'relationship', sceneId: 'enc-1', relatedCharacters: [{ id: 'enc-1', name: 'A' }], currentInterpretation: 'ความหมายเดิม' });
  h.api.record({ eventKey: 'two', type: 'relationship', sceneId: 'enc-1', relatedCharacters: [{ id: 'enc-1', name: 'A' }], currentInterpretation: 'ความหมายใหม่' });
  const last = h.api.getSnapshot().records[1];
  assert.equal(last.previousInterpretation, 'ความหมายเดิม');
  assert.deepEqual(Array.from(last.relatedMemoryIds), [h.api.getSnapshot().records[0].id]);
  assert.equal(last.status, 'reinterpreted');
});

test('creates a pattern memory only after repeated evidence', () => {
  const h = createHarness();
  for (let i = 1; i <= 3; i++) h.api.record({ eventKey: 'e' + i, type: 'ambient', runId: 1, sceneId: 's' + i, behaviorPattern: 'การรับฟัง', currentInterpretation: 'ประสบการณ์ ' + i });
  const patterns = h.api.getSnapshot().records.filter(item => item.type === 'pattern');
  assert.equal(patterns.length, 1);
  assert.match(patterns[0].currentInterpretation, /ยังไม่ใช่ข้อสรุป/);
});

test('migrates legacy direct and witness memories once', () => {
  const h = createHarness();
  const legacy = { characters: { enc_generated_01: { directMemories: [{ key: 'd1', text: 'direct', runId: 1 }], witnessMemories: [{ key: 'w1', interpretation: 'witness', runId: 1 }] } } };
  assert.equal(h.api.migrateLegacy(legacy).migrated, 2);
  assert.equal(h.api.migrateLegacy(legacy).skipped, true);
  assert.equal(h.api.getSnapshot().records.length, 2);
});

test('backs up corrupted stored data before the next successful write', () => {
  const h = createHarness({ 'moona_astrologer_rpg_moon_memory_core_v1': '{broken' });
  h.api.record({ eventKey: 'recovery', type: 'ambient', sceneId: 'a' });
  assert.equal(h.data.get('moona_astrologer_rpg_moon_memory_core_v1_corrupt_backup'), '{broken');
  assert.equal(JSON.parse(h.data.get('moona_astrologer_rpg_moon_memory_core_v1')).records.length, 1);
});

test('keeps Moona and player perspectives separate without forcing identity change', () => {
  const h = createHarness();
  h.api.record({
    eventKey: 'reciprocal',
    type: 'significant',
    perspectives: {
      moona: { perception: 'มูน่าสังเกตเห็นความลังเล', interpretation: 'เธอยังไม่รีบตัดสิน' },
      player: { choice: 'หยุดฟัง', reflection: 'ผู้เล่นเลือกเว้นจังหวะ' }
    },
    identityImpact: {
      moona: { potentialThemes: ['การรับฟัง'], note: 'เป็นเพียงประเด็นที่อาจเติบโต' },
      player: { potentialThemes: [], note: 'ยังไม่มีข้อสรุปเกี่ยวกับผู้เล่น' }
    }
  });
  const item = h.api.getSnapshot().records[0];
  assert.equal(item.perspectives.moona.interpretation, 'เธอยังไม่รีบตัดสิน');
  assert.equal(item.perspectives.player.choice, 'หยุดฟัง');
  assert.equal(item.identityImpact.player.note, 'ยังไม่มีข้อสรุปเกี่ยวกับผู้เล่น');
});
