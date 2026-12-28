/* Rabbitastro Gaming — River of Mind interpretation layer
 * Reframes existing choices and self-reflection; does not alter gameplay formulas,
 * progression, unlock conditions, inventory, endings, or save keys.
 */
(() => {
  'use strict';

  const hasThai = (text, patterns) => patterns.some(pattern => pattern.test(text));
  const RIVER_PATTERNS = {
    freedom: [/อิสระ|เสรี|เปลี่ยนเส้นทาง|ทางเลือก|ข้อจำกัด|ผูกมัด|กรอบ/],
    attachment: [/ผูกพัน|คนรัก|ครอบครัว|เพื่อน|อยู่ข้าง|จากลา|สูญเสีย|ความสัมพันธ์/],
    responsibility: [/รับผิดชอบ|หน้าที่|สัญญา|ภาระ|ดูแล|ช่วยเหลือ|แบก/],
    certainty: [/แน่นอน|มั่นใจ|คำตอบ|ความชัดเจน|ไม่รู้|ลังเล|เสี่ยง|คาดเดา/],
    judgment: [/ตัดสิน|สายตาคนอื่น|ยอมรับ|คาดหวัง|ผิดหวัง|ถูกมอง/],
    vulnerability: [/เปิดใจ|ความจริง|ความลับ|อ่อนแอ|กลัว|เจ็บปวด|ปกป้อง/],
    change: [/เปลี่ยน|เริ่มใหม่|เติบโต|ก้าวต่อ|หยุด|รอ|ทบทวน/],
    control: [/ควบคุม|วางแผน|เหตุผล|ข้อมูล|ตรวจสอบ|ระวัง|เตรียมพร้อม/]
  };

  function classify(text) {
    const found = Object.entries(RIVER_PATTERNS)
      .filter(([, patterns]) => hasThai(text, patterns[0]))
      .map(([key]) => key);
    return found;
  }

  function inferRiver(scene, choice, st) {
    const source = [scene?.title, scene?.location, scene?.mood,
      ...(Array.isArray(scene?.paragraphs) ? scene.paragraphs : []),
      choice?.label, choice?.log, choice?.playerInsight?.text].filter(Boolean).join(' ');
    const signals = classify(source);
    const effects = choice?.effects || {};
    const strongest = Math.max(Number(effects.wisdom)||0, Number(effects.empathy)||0, Number(effects.courage)||0);
    let drive = 'ความต้องการเข้าใจสิ่งที่เกิดขึ้น ก่อนจะเลือกก้าวต่อไป';
    let resistance = 'ความไม่แน่ใจว่าการเลือกครั้งนี้จะพาสิ่งสำคัญบางอย่างเปลี่ยนไปหรือไม่';
    let value = 'ความซื่อตรงต่อตัวเองและการมองเห็นผลกระทบต่อคนรอบข้าง';

    if (signals.includes('freedom')) {
      drive = 'ความต้องการมีพื้นที่กำหนดทิศทางชีวิตด้วยตัวเอง';
      resistance = 'ความกลัวว่าอิสรภาพอาจมีราคาคือการสูญเสียความมั่นคงหรือความผูกพัน';
      value = 'การได้เลือกด้วยตัวเอง โดยไม่ละเลยสิ่งที่ยังมีความหมาย';
    } else if (signals.includes('attachment')) {
      drive = 'ความต้องการรักษาความสัมพันธ์และสิ่งที่มีความหมาย';
      resistance = 'ความกลัวว่าการเปลี่ยนแปลงหรือการพูดความจริงจะทำให้บางอย่างแตกสลาย';
      value = 'ความผูกพันที่ยังเหลือพื้นที่ให้แต่ละคนเติบโต';
    } else if (signals.includes('responsibility')) {
      drive = 'ความต้องการรับผิดชอบต่อสิ่งที่ตัวเองให้ความสำคัญ';
      resistance = 'ความกลัวว่าหากวางภาระลง จะกลายเป็นคนที่ทอดทิ้งหรือทำให้ใครผิดหวัง';
      value = 'ความรับผิดชอบที่ไม่จำเป็นต้องแลกด้วยการละทิ้งตัวเอง';
    } else if (signals.includes('judgment')) {
      drive = 'ความต้องการได้รับการยอมรับโดยไม่ต้องซ่อนตัวตนทั้งหมด';
      resistance = 'ความกลัวว่าจะถูกตัดสิน หากคนอื่นเห็นความต้องการที่แท้จริง';
      value = 'การเป็นตัวเองโดยไม่ต้องใช้สายตาคนอื่นเป็นเครื่องตัดสินคุณค่า';
    } else if (signals.includes('certainty')) {
      drive = 'ความต้องการเห็นทิศทางที่พอไว้วางใจได้';
      resistance = 'ความกลัวการเลือกผิด และการต้องรับมือกับผลลัพธ์ที่ยังคาดเดาไม่ได้';
      value = 'ความชัดเจนที่เกิดจากการสำรวจ ไม่ใช่การรอให้ทุกอย่างรับประกัน';
    } else if (signals.includes('vulnerability')) {
      drive = 'ความต้องการได้รับความเข้าใจโดยไม่ต้องสวมเกราะตลอดเวลา';
      resistance = 'ความกลัวว่าจะเจ็บซ้ำ หากเปิดเผยส่วนที่เปราะบาง';
      value = 'ความปลอดภัยที่เกิดจากการเลือกเปิดใจอย่างมีขอบเขต';
    } else if (signals.includes('change')) {
      drive = 'ความต้องการเติบโตและไม่หยุดอยู่กับสิ่งที่ไม่ตอบโจทย์แล้ว';
      resistance = 'ความกลัวว่าการเปลี่ยนทางจะทำให้สิ่งที่สร้างมาสูญเปล่า';
      value = 'การรักษาสิ่งสำคัญไว้ พร้อมอนุญาตให้วิธีเดินทางเปลี่ยนได้';
    } else if (signals.includes('control')) {
      drive = 'ความต้องการสร้างความเข้าใจและเตรียมตัวให้พร้อม';
      resistance = 'ความกลัวความไม่แน่นอนที่อยู่นอกเหนือการควบคุม';
      value = 'การแยกให้ออกว่าอะไรควบคุมได้ อะไรควรรับรู้แล้วปล่อยให้เป็นไป';
    }

    if (strongest > 0) {
      if ((effects.empathy||0) > 0) value = 'การดูแลความรู้สึก โดยไม่จำเป็นต้องรับผิดชอบแทนทุกคน';
      else if ((effects.wisdom||0) > 0) value = 'การเข้าใจเหตุและผล โดยไม่ใช้เหตุผลกลบความรู้สึก';
      else if ((effects.courage||0) > 0) value = 'ความกล้าที่เลือกเผชิญสิ่งที่สำคัญ แม้ยังไม่รู้ผลลัพธ์';
    }
    return { drive, resistance, value, signals };
  }

  function buildEpisodeAnalysisRiver(scene, choice, isRandomEnc, isWorldEvent, stepNum) {
    const river = inferRiver(scene, choice, window.state || {});
    const label = choice?.label || 'การตัดสินใจครั้งนี้';
    const title = river.signals.includes('freedom') ? 'กระแสแห่งอิสรภาพ'
      : river.signals.includes('attachment') ? 'สายใยใต้ผิวน้ำ'
      : river.signals.includes('responsibility') ? 'ภาระที่มีความหมาย'
      : river.signals.includes('judgment') ? 'สายตาที่อยู่ในใจ'
      : river.signals.includes('certainty') ? 'ความกลัวในหมอก'
      : river.signals.includes('vulnerability') ? 'เกราะที่เคยปกป้อง'
      : river.signals.includes('change') ? 'ทางน้ำที่กำลังเปลี่ยน'
      : river.signals.includes('control') ? 'ความพยายามควบคุมกระแส'
      : 'กระแสที่พาให้รู้จักตัวเอง';

    return {
      step: stepNum,
      sceneTitle: scene?.title || 'เหตุการณ์ระหว่างทาง',
      choiceLabel: label,
      styleTag: 'The River of Mind',
      title,
      text: 'สิ่งที่เห็นบนผิวน้ำ: คุณเลือก' + label + ' ในสถานการณ์นี้ '
        + 'แรงขับที่อาจอยู่ข้างใต้คือ ' + river.drive + ' '
        + 'ขณะเดียวกันอาจมีแรงต้านจาก ' + river.resistance + ' '
        + 'สิ่งที่การเลือกนี้พยายามรักษาไว้คือ ' + river.value
        + ' นี่เป็นสมมติฐานให้ลองตรวจสอบกับประสบการณ์ของตัวเอง ไม่ใช่ข้อสรุปว่าคุณเป็นคนแบบใด'
    };
  }

  function buildSelfDiscoveryProfileRiver(st) {
    const rows = Array.isArray(st.episodeAnalyses) ? st.episodeAnalyses : [];
    const combined = rows.map(row => [row.sceneTitle, row.choiceLabel, row.text].join(' ')).join(' ');
    const signals = classify(combined);
    const counts = signals.length;
    const dominant = signals[0];
    const river = inferRiver({ title: combined }, { label: rows.at(-1)?.choiceLabel || '' }, st);
    const archetypeTitle = counts >= 3 ? 'ผู้กำลังเรียนรู้จังหวะของสายน้ำตัวเอง' : 'ผู้เริ่มฟังกระแสใต้ผิวน้ำ';
    const archetypeDesc = rows.length
      ? 'การเดินทางครั้งนี้ไม่ได้บอกว่าคุณเป็นคนแบบไหนตายตัว แต่มันเผยให้เห็นรูปแบบการตอบสนองบางอย่าง เมื่อสิ่งสำคัญ ความกลัว และความต้องการมาพบกัน'
      : 'ยังไม่มีคำตอบมากพอให้เห็นรูปแบบของสายน้ำ ลองเดินทางและเลือกตามสิ่งที่คุณรู้สึกจริง โดยไม่ต้องเลือกให้ดูดี';
    const shiningStar = 'สิ่งที่คุณพยายามรักษาไว้: ' + river.value;
    const blindSpot = 'แรงต้านที่อาจทำงานอยู่: ' + river.resistance + ' ลองสังเกตว่ามันกำลังปกป้องอะไร และมีค่าใช้จ่ายอะไรบ้าง';
    const decisionStyle = 'รูปแบบที่เริ่มปรากฏ: ' + (dominant ? ({
      freedom: 'อิสรภาพและพื้นที่ในการเลือก', attachment: 'ความผูกพันและความสัมพันธ์',
      responsibility: 'ความรับผิดชอบและหน้าที่', certainty: 'ความแน่นอนและความกลัวการเลือกผิด',
      judgment: 'การยอมรับและสายตาของผู้อื่น', vulnerability: 'ความเปราะบางและการปกป้องตัวเอง',
      change: 'การเปลี่ยนผ่าน', control: 'การควบคุมและการเตรียมพร้อม'
    })[dominant] : 'ยังไม่พบรูปแบบเด่นชัด');
    const reflectionQuestion = 'ถ้าไม่ต้องพิสูจน์ตัวเองให้ใครเห็น คุณยังอยากเลือกแบบเดิมไหม? และถ้าคำตอบคือใช่ คุณกำลังเลือกเพราะรักสิ่งนั้น หรือเพราะกลัวเสียมันไป?';
    return { archetypeTitle, archetypeDesc, shiningStar, blindSpot, decisionStyle, reflectionQuestion };
  }

  // Replace only interpretation functions. All original game mechanics remain intact.
  if (typeof window.buildEpisodeAnalysis === 'function') window.buildEpisodeAnalysis = buildEpisodeAnalysisRiver;
  if (typeof window.buildSelfDiscoveryProfile === 'function') window.buildSelfDiscoveryProfile = buildSelfDiscoveryProfileRiver;

  // Add a concise subconscious-current reading to every rendered story scene.
  function renderRiverSceneReflection() {
    try {
      const scene = (typeof SCENES !== 'undefined' && SCENES[state.sceneId])
        || (typeof RANDOM_ENCOUNTERS !== 'undefined' && RANDOM_ENCOUNTERS[state.sceneId])
        || (typeof RANDOM_WORLD_EVENTS !== 'undefined' && RANDOM_WORLD_EVENTS[state.sceneId]);
      const log = document.getElementById('story-log');
      if (!scene || !log) return;
      const source = [scene.title, scene.location, scene.mood,
        ...(Array.isArray(scene.paragraphs) ? scene.paragraphs : [])].filter(Boolean).join(' ');
      const river = inferRiver({ title: source }, { label: '' }, state);
      let panel = document.getElementById('river-current-reflection');
      if (!panel) {
        panel = document.createElement('section');
        panel.id = 'river-current-reflection';
        panel.className = 'mt-3 rounded-xl border border-violet-300/25 bg-violet-950/35 p-3';
        log.appendChild(panel);
      }
      panel.innerHTML = '<div class="flex items-center gap-2 text-[11px] font-bold text-violet-200"><span>≈</span> ใต้ผิวน้ำ • The River of Mind</div>'
        + '<p class="mt-1 text-xs leading-relaxed text-indigo-100/90">แรงขับที่อาจซ่อนอยู่: ' + river.drive + '</p>'
        + '<p class="mt-1 text-xs leading-relaxed text-indigo-100/80">แรงต้านที่อาจกำลังทำงาน: ' + river.resistance + '</p>'
        + '<p class="mt-1 text-xs leading-relaxed text-indigo-100/80">สิ่งสำคัญที่อาจกำลังพยายามรักษา: ' + river.value + '</p>'
        + '<p class="mt-2 text-[10px] italic text-violet-200/65">อ่านเป็นความเป็นไปได้ ไม่ใช่คำตัดสินตัวตน</p>';
    } catch (error) {
      console.warn('River reflection skipped:', error);
    }
  }

  if (typeof window.renderAll === 'function') {
    const originalRenderAll = window.renderAll;
    window.renderAll = function riverAwareRenderAll(...args) {
      const result = originalRenderAll.apply(this, args);
      renderRiverSceneReflection();
      return result;
    };
  }

  // Reframe the player's reflection prompt without changing the choice set or outcomes.
  function installRiverCopy() {
    const header = document.getElementById('choices-header');
    if (header) {
      const label = header.querySelector('span');
      if (label) label.innerHTML = '<i data-lucide="waves" class="w-3.5 h-3.5"></i> มูน่าจะตอบสนองต่อกระแสนี้อย่างไร?';
    }
    const hint = document.querySelector('#choices-header span:last-child');
    if (hint) hint.textContent = 'ไม่มีคำตอบที่ถูกหรือผิด มีเพียงสิ่งที่การเลือกกำลังสะท้อน';
    if (window.lucide) window.lucide.createIcons();
  }

  window.addEventListener('load', () => {
    installRiverCopy();
    const root = document.getElementById('choices-container');
    if (root && window.MutationObserver) {
      new MutationObserver(installRiverCopy).observe(root, { childList: true, subtree: true });
    }
  });
})();
