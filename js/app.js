// 1. Starfield Canvas Animation
    (function initStarfield() {
      const canvas = document.getElementById('starfield');
      const ctx = canvas.getContext('2d');
      let stars = [];
      let w = 0, h = 0;

      function resize() {
        w = canvas.width = window.innerWidth;
        h = canvas.height = window.innerHeight;
        const count = Math.min(130, Math.floor((w * h) / 11000));
        stars = Array.from({ length: count }, () => ({
          x: Math.random() * w,
          y: Math.random() * h,
          r: Math.random() * 1.5 + 0.4,
          alpha: Math.random() * 0.7 + 0.2,
          speed: (Math.random() * 0.015 + 0.005) * (Math.random() < 0.5 ? 1 : -1)
        }));
      }

      function draw() {
        ctx.clearRect(0, 0, w, h);
        for (const s of stars) {
          s.alpha += s.speed;
          if (s.alpha > 0.95 || s.alpha < 0.15) s.speed *= -1;
          ctx.beginPath();
          ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
          ctx.fillStyle = `rgba(255, 243, 200, ${s.alpha.toFixed(2)})`;
          ctx.fill();
        }
        requestAnimationFrame(draw);
      }

      window.addEventListener('resize', resize);
      resize();
      draw();
    })();

    // 2. Synthesized Web Audio SFX
    const AudioEngine = (() => {
      let ctx = null;
      let muted = false;

      function ensureCtx() {
        if (!ctx) {
          const AudioCtx = window.AudioContext || window.webkitAudioContext;
          if (AudioCtx) ctx = new AudioCtx();
        }
        if (ctx && ctx.state === 'suspended') {
          ctx.resume().catch(() => {});
        }
      }

      function playTone(freq, duration = 0.18, type = 'sine', gainVal = 0.08, delay = 0) {
        if (muted) return;
        try {
          ensureCtx();
          if (!ctx) return;
          const now = ctx.currentTime + delay;
          const osc = ctx.createOscillator();
          const gain = ctx.createGain();
          osc.type = type;
          osc.frequency.setValueAtTime(freq, now);
          gain.gain.setValueAtTime(0.001, now);
          gain.gain.exponentialRampToValueAtTime(gainVal, now + 0.02);
          gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
          osc.connect(gain);
          gain.connect(ctx.destination);
          osc.start(now);
          osc.stop(now + duration + 0.02);
        } catch (_) {}
      }

      return {
        isMuted: () => muted,
        toggleMute: () => {
          muted = !muted;
          return muted;
        },
        click: () => playTone(523.25, 0.12, 'triangle', 0.06),
        chime: () => {
          playTone(587.33, 0.25, 'sine', 0.07, 0);
          playTone(783.99, 0.28, 'sine', 0.07, 0.08);
          playTone(1046.5, 0.4, 'sine', 0.08, 0.16);
        },
        success: () => {
          playTone(523.25, 0.2, 'triangle', 0.07, 0);
          playTone(659.25, 0.22, 'triangle', 0.07, 0.09);
          playTone(783.99, 0.35, 'triangle', 0.08, 0.18);
        },
        warn: () => {
          playTone(311.13, 0.2, 'sawtooth', 0.04, 0);
          playTone(261.63, 0.28, 'sawtooth', 0.04, 0.12);
        }
      };
    })();

    // 3. Game Data
    const ITEMS_DB = {
      astrolabe: {
        id: 'astrolabe',
        name: 'เข็มทิศดาราทองเหลือง',
        type: 'relic',
        icon: 'compass',
        desc: 'ไอเทมแรร์จากปู่โหรา หมุนตามแสงจันทร์และสแกนหาคนที่กำลังมูฟออนไม่ได้หรือหลงทาง'
      },
      tea: {
        id: 'tea',
        name: 'ชาดอกจันทร์อุ่นๆ',
        type: 'consumable',
        icon: 'cup-soda',
        desc: 'ชาสมุนไพรฟีลคาเฟ่ฮีลใจ กดดื่มปุ๊บเติมแบตใจ +25 และพลังดาว +2 ระดับทันที',
        stackable: true,
        effect: { spirit: 25, starlight: 2 }
      },
      stardust: {
        id: 'stardust',
        name: 'ขวดผงละอองดาว',
        type: 'consumable',
        icon: 'sparkles',
        desc: 'กากเพชรจากทางช้างเผือก สายมูต้องพกติดตัว กดใช้เติมพลังดาว +4 ระดับแบบด่วนๆ',
        stackable: true,
        effect: { starlight: 4 }
      },
      lantern_charm: {
        id: 'lantern_charm',
        name: 'ตะเกียงหิ่งห้อยจิ๋ว',
        type: 'relic',
        icon: 'lamp',
        desc: 'ของขวัญจากแก๊งหิ่งห้อยในป่าสน แสงนวลๆ ช่วยให้ใจนิ่งไม่แพนิกแม้ในคืนมืดสนิท'
      },
      honey_bun: {
        id: 'honey_bun',
        name: 'ขนมปังน้ำผึ้งรูปพระจันทร์',
        type: 'consumable',
        icon: 'cookie',
        desc: 'ขนมอบร้อนๆ จากคุณหมีเจ้าของร้านดังตลาดแสงดาว กินแล้วแบตใจเด้ง +30',
        stackable: true,
        effect: { spirit: 30 }
      },
      mirror_shard: {
        id: 'mirror_shard',
        name: 'เศษกระจกแห่งความจริงใจ',
        type: 'relic',
        icon: 'gem',
        desc: 'กระจก No Filter ที่สะท้อนทั้งสกิลตัวตึงและความกลัวของมูน่าแบบเรียลๆ'
      },
      oracle_text_fragment: {
        id: 'oracle_text_fragment',
        name: 'เศษชิ้นส่วนตำราโหร',
        type: 'material',
        icon: 'book-open',
        stackable: true,
        desc: 'ชิ้นส่วนจากตำราโหรโบราณ จะได้รับเมื่อมูน่าผ่านการเดินทางครบทุก 6 บท'
      }
    };

    function addInventoryItem(itemId) {
      const item = ITEMS_DB[itemId];
      if (!item || !Array.isArray(state.inventory)) return false;
      if (!item.stackable && state.inventory.includes(itemId)) return false;
      state.inventory.push(itemId);
      return true;
    }

    function normalizeInventory(items) {
      const seenUnique = new Set();
      return (Array.isArray(items) ? items : []).filter(itemId => {
        const item = ITEMS_DB[itemId];
        if (!item) return false;
        if (item.stackable) return true;
        if (seenUnique.has(itemId)) return false;
        seenUnique.add(itemId);
        return true;
      });
    }

    const STORY_ITEM_DROP_RULES = [
      { keywords: ['ป่า', 'สน', 'หิ่งห้อย', 'ต้นไม้', 'กระรอก', 'นก', 'รัง'], items: ['lantern_charm', 'tea', 'stardust'] },
      { keywords: ['ตลาด', 'ขนม', 'หมี', 'ร้าน', 'อาหาร', 'น้ำผึ้ง'], items: ['honey_bun', 'tea', 'stardust'] },
      { keywords: ['ทะเลสาบ', 'กระจก', 'เงา', 'ความจริง', 'ความทรงจำ', 'reflection'], items: ['mirror_shard', 'stardust', 'tea'] },
      { keywords: ['ดาว', 'ดารา', 'โหร', 'วิหาร', 'หอดูดาว', 'ตำรา', 'แสง'], items: ['stardust', 'tea', 'lantern_charm'] },
      { keywords: ['เดินทาง', 'ถ้ำ', 'ภูเขา', 'ลม', 'ฝน', 'พายุ'], items: ['tea', 'stardust', 'lantern_charm'] }
    ];

    function grantStoryItemDrop(scene, sceneId) {
      const paragraphs = Array.isArray(scene?.paragraphs) ? scene.paragraphs.join(' ') : '';
      const context = [sceneId, scene?.title, scene?.location, scene?.chapter, scene?.mood, scene?.hint, paragraphs].filter(Boolean).join(' ').toLowerCase();
      const ranked = STORY_ITEM_DROP_RULES.map(rule => ({
        rule,
        score: rule.keywords.reduce((score, keyword) => score + (context.includes(keyword.toLowerCase()) ? 1 : 0), 0)
      })).sort((a, b) => b.score - a.score);
      const matched = ranked[0] && ranked[0].score > 0 ? ranked[0].rule.items : ['tea', 'stardust', 'honey_bun'];
      const eligible = matched.filter(itemId => ITEMS_DB[itemId] && (ITEMS_DB[itemId].stackable || !state.inventory.includes(itemId)));
      const fallback = ['tea', 'stardust', 'honey_bun'].filter(itemId => ITEMS_DB[itemId]);
      const pool = eligible.length ? eligible : fallback;
      if (!pool.length) return null;
      const itemId = pool[Math.floor(Math.random() * pool.length)];
      if (!addInventoryItem(itemId)) return null;
      const item = ITEMS_DB[itemId];
      progressSideQuests('item');
      state.logs.push({ type: 'system', text: '🎁 จากเหตุการณ์' + (scene?.title ? ' «' + scene.title + '»' : '') + ' มูน่าได้รับ ' + item.name + ' แบบสุ่มตามเรื่องราว' });
      showToast('มูน่าได้รับ ' + item.name + ' แล้ว');
      return itemId;
    }

    const TRUTHS_DB = [
      {
        id: 'truth_forest',
        title: 'เศษเสี้ยวที่ 1: แสงข้างกาย',
        text: 'คำทำนายที่แม่นแค่ไหนก็แค่บอกได้ว่าพายุจะมา แต่คนที่อยู่ข้างๆ ต่างหากที่ทำให้เรากล้าเดินฝ่าพายุไปได้'
      },
      {
        id: 'truth_bazaar',
        title: 'เศษเสี้ยวที่ 2: ดาวไม่ได้สั่ง',
        text: 'ดวงดาวบนฟ้าไม่เคยบูลลี่ให้ใครยอมแพ้ หน้าที่ของโหรคือการเปิดช้อยส์ให้เห็นทางเลือก ไม่ใช่ขีดเส้นตายให้ชีวิต'
      },
      {
        id: 'truth_lake',
        title: 'เศษเสี้ยวที่ 3: กล้าที่จะไม่รู้',
        text: 'โหรกระต่ายที่เก่งจริงกล้ายอมรับว่าตัวเองไม่ได้รู้ทุกอย่าง เพราะพอเราไม่อีโก้ เราก็จะได้ยินเสียงของโลกมากขึ้น'
      },
      {
        id: 'truth_temple',
        title: 'เศษเสี้ยวที่ 4: คำตอบอยู่ที่ใจ',
        text: 'เข็มทิศดาราไม่ได้ชี้ไปที่จุดหมายปลายทาง แต่มันชี้กลับมาที่หัวใจของคนที่กล้าก้าวเดินต่อด้วยความหวัง'
      },
      {
        id: 'truth_inner_sky',
        title: 'เศษเสี้ยวที่ 5: จักรวาลในตัวเรา',
        text: 'ทุกการตัดสินใจระหว่างทางคือการวาดแผนที่ดาวของตัวเอง ไม่มีใครกำหนดชะตาเราได้นอกจากตัวเราเอง'
      }
    ];

    const HEALING_KEYWORDS_DB = [
      { id: 'kw_1', title: 'คีย์เวิร์ดที่ 1: แสงข้างกาย', text: 'คนที่อยู่ข้างๆ ในวันที่มืดมน มีค่ามากกว่าคำทำนายที่สมบูรณ์แบบ' },
      { id: 'kw_2', title: 'คีย์เวิร์ดที่ 2: ดาวไม่ได้สั่ง', text: 'ดวงดาวแค่ชี้ความเป็นไปได้ แต่คนเลือกทางเดินคือตัวเธอเอง' },
      { id: 'kw_3', title: 'คีย์เวิร์ดที่ 3: กล้าที่จะไม่รู้', text: 'การยอมรับว่าไม่รู้คือจุดเริ่มต้นของการเปิดใจรับฟังสิ่งใหม่ๆ' },
      { id: 'kw_4', title: 'คีย์เวิร์ดที่ 4: คำตอบอยู่ที่ใจ', text: 'คำตอบที่ตามหาอาจไม่ได้อยู่ไกล แต่อยู่ในความหวังเล็กๆ ในใจเรานี่เอง' },
      { id: 'kw_5', title: 'คีย์เวิร์ดที่ 5: ชาร์จแบตบ้างก็ได้', text: 'การกดหยุดพักไม่ได้แปลว่าแพ้ แม้แต่พระจันทร์ยังมีข้างแรมเพื่อรอวันกลับมาสว่างเต็มดวง' },
      { id: 'kw_6', title: 'คีย์เวิร์ดที่ 6: เลิกเทียบไทม์ไลน์', text: 'ดอกไม้คนละสายพันธุ์ไม่ได้บานพร้อมกัน แค่โตในจังหวะของตัวเองก็พอ' },
      { id: 'kw_7', title: 'คีย์เวิร์ดที่ 7: เซย์โนเป็นเรื่องปกติ', text: 'การปฏิเสธสิ่งที่ไม่โอเคคือการเคารพขอบเขตและรักษาแบตใจของตัวเอง' },
      { id: 'kw_8', title: 'คีย์เวิร์ดที่ 8: เรียลดีกว่าเพอร์เฟกต์', text: 'ลงมือทำแบบไม่สมบูรณ์แบบ ยังดีกว่าติดลูปคิดจนไม่ได้ก้าวสักที' },
      { id: 'kw_9', title: 'คีย์เวิร์ดที่ 9: ความเศร้ามีวันหมดอายุ', text: 'วันที่มู้ดดิ่งสุดๆ ไม่ได้อยู่ตลอดไป แค่อนุญาตให้ตัวเองรู้สึกแล้วปล่อยมันผ่านไปก็เก่งมากแล้ว' },
      { id: 'kw_10', title: 'คีย์เวิร์ดที่ 10: แสงเล็กๆ ก็สว่างได้', text: 'ไม่จำเป็นต้องสว่างจ้าเท่าดวงอาทิตย์ แค่แสงหิ่งห้อยในใจก็พอจะส่องทางได้แล้ว' },
      { id: 'kw_11', title: 'คีย์เวิร์ดที่ 11: พลาดได้ก็แก้เกมได้', text: 'ความผิดพลาดไม่ใช่จุดจบ แต่เป็นข้อมูลอัปเดตให้เวอร์ชันถัดไปเก่งขึ้นกว่าเดิม' },
      { id: 'kw_12', title: 'คีย์เวิร์ดที่ 12: ใจดีกับตัวเองหน่อย', text: 'เวลาเพื่อนเฟลเรายังปลอบเพื่อนได้ แล้วทำไมเวลาตัวเองพลาดถึงใจร้ายกับตัวเองนักล่ะ' },
      { id: 'kw_13', title: 'คีย์เวิร์ดที่ 13: โฟกัสสิ่งที่คุมได้', text: 'เราเปลี่ยนทิศทางลมไม่ได้ แต่เราเลือกกางร่มและดูแลความรู้สึกตัวเองได้เสมอ' },
      { id: 'kw_14', title: 'คีย์เวิร์ดที่ 14: ฟังเสียงอินเนอร์ตัวเอง', text: 'ลองปิดโหมดรับฟีดแบ็กจากคนอื่น แล้วฟังว่าหัวใจตัวเองต้องการอะไรจริงๆ' },
      { id: 'kw_15', title: 'คีย์เวิร์ดที่ 15: ขอกำลังเสริมไม่แปลก', text: 'คนเก่งจริงคือคนที่รู้ว่าเมื่อไหร่ควรลุยเดี่ยว และเมื่อไหร่ควรแท็กทีมขอความช่วยเหลือ' },
      { id: 'kw_16', title: 'คีย์เวิร์ดที่ 16: อยู่กับปัจจุบัน', text: 'สิ่งเดียวที่สัมผัสได้จริงๆ คือลมหายใจและก้าวเล็กๆ ตรงหน้าในวินาทีนี้' },
      { id: 'kw_17', title: 'คีย์เวิร์ดที่ 17: เปลี่ยนแผนได้เสมอ', text: 'ถ้าเดินไปแล้วไม่ใช่ทาง การเลี้ยวกลับหรือเปลี่ยนเส้นทางคือความฉลาด ไม่ใช่การยอมแพ้' },
      { id: 'kw_18', title: 'คีย์เวิร์ดที่ 18: คุณค่าไม่ได้อยู่ที่งาน', text: 'ต่อให้วันนี้ไม่ได้ทำอะไรเป็นชิ้นเป็นอัน ตัวตนของเธอก็ยังมีคุณค่าเสมอ' },
      { id: 'kw_19', title: 'คีย์เวิร์ดที่ 19: กล้าเปิดใจทีละนิด', text: 'กำแพงที่สร้างไว้เซฟตัวเองอาจกันความอบอุ่นดีๆ เข้ามาด้วย ลองแง้มประตูใจดูทีละนิดนะ' },
      { id: 'kw_20', title: 'คีย์เวิร์ดที่ 20: เธอคือตัวเอกของเรื่องนี้', text: 'หยุดเป็นตัวประกอบในสายตาคนอื่น แล้วกลับมาเป็น Main Character ในโลกของตัวเองเถอะ' }
    ];

    const ENDINGS_DB = {
      true_moona: { id:'true_moona', title:'แผนที่ที่มีหลายเส้นทาง', badge:'หลายด้านเดินทางไปด้วยกัน', summary:'มูน่าพบว่าความเข้าใจไม่ได้เกิดจากการทำให้ทุกด้านสมบูรณ์แบบ แต่เกิดจากการมองเห็นทั้งปัญญา ความเมตตา ความกล้า และข้อจำกัดของตัวเอง โดยไม่จำเป็นต้องเลือกให้เหลือเพียงด้านเดียว' },
      starlight_master: { id:'starlight_master', title:'แสงที่เปิดทางเลือก', badge:'มองเห็นความเป็นไปได้', summary:'แสงดาวไม่ได้บอกอนาคตเพียงเส้นเดียว แต่มันช่วยให้มูน่าเห็นเส้นทางที่อาจเกิดขึ้นหลายแบบ และเข้าใจว่าผู้เดินทางยังเป็นคนเลือกว่าจะก้าวไปทางไหน' },
      self_awakened: { id:'self_awakened', title:'กระจกที่สะท้อนกว้างขึ้น', badge:'เห็นตัวเองหลายมุม', summary:'ระหว่างทาง มูน่าได้เห็นว่าตัวเองเปลี่ยนแปลงได้ ความทรงจำอธิบายสิ่งที่ผ่านมา แต่ไม่ได้กำหนดว่าเธอจะต้องเป็นใครต่อจากนี้' },
      healer_sanctuary: { id:'healer_sanctuary', title:'พื้นที่ที่รับฟังกันได้', badge:'ความเข้าใจที่แบ่งปันได้', summary:'มูน่าเรียนรู้ว่าการอยู่ข้างใครสักคนไม่จำเป็นต้องมีคำตอบให้ทุกเรื่อง บางครั้งการรับฟังและเคารพการตัดสินใจของกันและกันก็มีความหมายมากพอ' },
      cosmic_strategist: { id:'cosmic_strategist', title:'แผนที่ที่ยังแก้ไขได้', badge:'ความเข้าใจที่ไม่หยุดนิ่ง', summary:'มูน่าใช้ความรู้เพื่อมองเห็นรูปแบบและความเป็นไปได้ แต่ก็ยอมรับว่าแผนที่ทุกฉบับมีขอบเขต และประสบการณ์ใหม่อาจทำให้ต้องวาดมันขึ้นมาอีกครั้ง' },
      fearless_trailblazer: { id:'fearless_trailblazer', title:'ก้าวแรกในคืนที่มองไม่เห็นดาว', badge:'เลือกก้าวต่อในแบบของตัวเอง', summary:'มูน่าพบว่าความกล้าไม่จำเป็นต้องหมายถึงการไม่กลัว บางครั้งมันคือการเลือกก้าวต่อทั้งที่ยังไม่รู้คำตอบ และยอมให้ตัวเองเปลี่ยนใจได้เมื่อพบข้อมูลใหม่' },
      empathy_ending: { id:'empathy_ending', title:'ตะเกียงที่แบ่งปันแสง', badge:'ความผูกพันและพื้นที่ของกันและกัน', summary:'มูน่าเห็นว่าความอ่อนโยนไม่ใช่การตัดสินใจแทนผู้อื่น แต่คือการอยู่ใกล้พอที่จะรับฟัง พร้อมเคารพว่าทุกคนมีสิทธิ์เลือกเส้นทางของตัวเอง' },
      wisdom_ending: { id:'wisdom_ending', title:'แผนที่แห่งความเป็นไปได้', badge:'ความรู้ที่เปิดมุมมอง', summary:'มูน่าเข้าใจว่าความรู้ไม่ได้มีไว้ปิดคำถามทั้งหมด แต่ช่วยให้เห็นบริบท ข้อจำกัด และทางเลือกที่อาจมองข้ามไป โดยไม่แย่งสิทธิ์ตัดสินใจจากใคร' },
      courage_ending: { id:'courage_ending', title:'ทางที่เลือกด้วยตัวเอง', badge:'อิสระในการกำหนดทิศทาง', summary:'มูน่าเรียนรู้ว่าการเลือกเส้นทางของตัวเองไม่ได้แปลว่าต้องปฏิเสธทุกสิ่งที่เคยสำคัญ เธอสามารถรักษาบางอย่าง เปลี่ยนบางอย่าง และสร้างความหมายใหม่ระหว่างทางได้' },
      rest_ending: { id:'rest_ending', title:'คืนพักใต้ต้นสน', badge:'การพักเป็นส่วนหนึ่งของการเดินทาง', summary:'มูน่าหยุดพักเมื่อพลังที่มีไม่พอสำหรับก้าวต่อไป การหยุดครั้งนี้ไม่ได้ตัดสินว่าเธอล้มเหลวหรืออ่อนแอ เพียงบอกว่าการเดินทางมีจังหวะของมัน และเธอเลือกเริ่มใหม่ได้เมื่อพร้อม' }
    };

    const SCENES = {
      prologue_1: {
        chapter: 'บทนำ • หอดูดาวเนินจันทร์เสี้ยว',
        badge: 'บทนำ',
        title: 'เช้าวันใหม่ที่ปู่โหราหายตัวไปแบบงงๆ',
        location: 'หอดูดาวเนินจันทร์เสี้ยว',
        mood: '"ปู่โหราแอบหนีเที่ยวไหนเนี่ย ทิ้งไว้แค่โน้ตแผ่นเดียวเอง"',
        hint: 'เข็มทิศดาราชี้ไปทางป่าสนฝั่งตะวันออก ลองสังเกตคำที่หายไปในโน้ตดูสิ',
        paragraphs: [
          'ปู่โหราหายตัวไปตั้งแต่เมื่อคืน เหลือทิ้งไว้แค่ **เข็มทิศดาราทองเหลือง** กับกระดาษโน้ตที่โดนฉีกไปครึ่งนึง:',
          '> *"โหรกระต่ายตัวจริง ไม่ใช่คนที่ทายดวงแม่นที่สุด แต่คือคนที่........ ออกไปหาคำตอบด้วยตัวเองเอานะหลาน"*'
        ],
        choices: [
          {
            label: 'เปิดเข็มทิศดาราสแกนหาโลเคชันพลังเวทของปู่โหรา',
            costStar: 1,
            effects: { wisdom: 2, courage: -1, spirit: -4, starlight: 2, awareness: 1 },
            log: 'แสงสีทองจากเข็มทิศปักหมุดเส้นทางลงเขา ตรงเข้าสู่ป่าสนกระซิบ!',
            next: 'ch1_forest_entry'
          },
          {
            label: 'ชงชาดอกจันทร์ใส่แก้วเก็บความเย็น เตรียมของติดกระเป๋าให้พร้อม',
            effects: { empathy: 2, wisdom: -1, spirit: 6, starlight: -1, awareness: 1, addItem: 'tea' },
            log: 'มูน่าจัดกระเป๋าครบเซต เผื่อเจอใครระหว่างทางจะได้ช่วยฮีลใจได้ทัน',
            next: 'ch1_forest_entry'
          },
          {
            label: 'ใส่หมวกโหรให้เป๊ะ แล้วกระโดดลงเขาไปลุยเลย',
            effects: { courage: 2, empathy: -1, spirit: 5, starlight: 1, awareness: -1 },
            log: 'ลมเช้าพัดผ้าคลุมปลิวสุดเท่ มูน่าพร้อมเปิดโหมด Main Character แล้ว!',
            next: 'ch1_forest_entry'
          },
          {
            label: 'นั่งทบทวนโน้ตของปู่โหราซ้ำอีกครั้งเพื่อจับเบาะแสที่ซ่อนอยู่',
            effects: { wisdom: 1, empathy: 1, courage: -1, spirit: -2, starlight: 1, awareness: 1 },
            log: 'มูน่าสังเกตเห็นลายมือเล็กๆ ของปู่ที่ขอบกระดาษ จึงมั่นใจทิศทางมากขึ้น',
            next: 'ch1_forest_entry'
          },
          {
            label: 'สูดลมหายใจลึกๆ เช็กความพร้อมของใจตัวเองก่อนก้าวออกจากหอดูดาว',
            effects: { empathy: 1, courage: 1, wisdom: -1, spirit: 10, starlight: -1, awareness: 1 },
            log: 'มูน่าจัดระเบียบความรู้สึกให้สงบนิ่ง แล้วเดินลงเนินเขาอย่างมั่นคง',
            next: 'ch1_forest_entry'
          }
        ]
      },

      ch1_forest_entry: {
        chapter: 'บทที่ 1 • ป่าสนกระซิบ',
        badge: 'บทที่ 1',
        title: 'เสียงร้องไห้ใต้ต้นสนใหญ่',
        location: 'ป่าสนกระซิบ',
        mood: '"เอ๊ะ... ใครมานั่งเศร้าอยู่ตรงพุ่มไม้นั้นนะ?"',
        hint: 'กระรอกน้อยกำลังแพนิกเรื่องคำทำนายพายุ ลองฟังให้ลึกกว่าแค่ตัวเลขบนฟ้า',
        paragraphs: [
          'ใน **ป่าสนกระซิบ** มูน่าเจอ **เอเรน วูดวิสป์** กระรอกผู้เฝ้าเมล็ดดาว นั่งกอดลูกโอ๊กตัวสั่นอยู่ใต้ต้นสนใหญ่',
          '"ฮึก... เมื่อคืนมีคนทักว่าดาวหางสีแดงขึ้นเหนือป่า พายุใหญ่จะพัดบ้านฉันพังแน่เลย ทำไงดี!"'
        ],
        choices: [
          {
            label: 'เปิดแผนที่ดาวอธิบายแบบมีหลักการว่านั่นแค่ดาวเคราะห์ใกล้ขอบฟ้า',
            check: { stat: 'wisdom', target: 7, successMsg: 'กระรอกน้อยเก็ตเลยว่าแสงสีแดงคือดาวอังคาร ไม่ใช่ลางร้ายพายุ', failMsg: 'มูน่าใช้ศัพท์เทคนิคเยอะไปหน่อย กระรอกน้อยยังแอบงงอยู่บ้าง' },
            effects: { wisdom: 2, empathy: -1, spirit: -4, starlight: 2, awareness: 1 },
            next: 'ch1_moonlit_stream'
          },
          {
            label: 'นั่งลงข้างๆ รับฟังความกลัวแล้วปลอบให้กระรอกน้อยหายแพนิก',
            effects: { empathy: 2, courage: -1, spirit: 8, starlight: -1, awareness: 1 },
            log: 'มูน่าจับมือกระรอกน้อยไว้ "ไม่ว่าฟ้าจะเป็นยังไง เราจะช่วยกันนะ" กระรอกน้อยยิ้มออกทันที',
            next: 'ch1_moonlit_stream'
          },
          {
            label: 'อาสาเดินนำหน้าไปส่งกระรอกน้อยถึงรังบนยอดไม้ให้เห็นกับตา',
            effects: { courage: 2, wisdom: -1, spirit: -8, starlight: 1, awareness: 1 },
            log: 'มูน่าลุยพุ่มหนามไปส่งถึงรัง แม้จะเหนื่อยหน่อยแต่ก็สบายใจสุดๆ',
            next: 'ch1_moonlit_stream'
          },
          {
            label: 'ชวนกระรอกน้อยหลับตาฟังเสียงลม เพื่อแยกให้ออกว่าพายุมาจริงไหม',
            effects: { empathy: 1, wisdom: 1, courage: -1, spirit: 6, starlight: 1, awareness: 1 },
            log: 'เสียงลมนิ่งสงบ กระรอกน้อยเริ่มรู้ตัวว่าตัวเองแพนิกไปก่อนเหตุการณ์จริง',
            next: 'ch1_moonlit_stream'
          },
          {
            label: 'สอนกระรอกน้อยวิธีเช็กสภาพอากาศเอง จะได้ไม่ต้องกลัวข่าวลืออีก',
            effects: { wisdom: 1, courage: 1, empathy: -1, spirit: -3, starlight: 2, awareness: 1 },
            log: 'กระรอกน้อยจดวิธีสังเกตก้อนเมฆไว้เป็นความรู้ติดตัวด้วยความดีใจ',
            next: 'ch1_moonlit_stream'
          }
        ]
      },

      ch1_firefly_shrine: {
        chapter: 'บทที่ 1 • ศาลเจ้าหิ่งห้อย',
        badge: 'บทที่ 1',
        title: 'คีย์เวิร์ดแรกกลางแสงหิ่งห้อย',
        location: 'ศาลเจ้าหิ่งห้อยกลางป่า',
        mood: '"แสงเล็กๆ ในความมืด... มู้ดดีมากเลย"',
        hint: 'ที่นี่มีคีย์เวิร์ดฮีลใจชิ้นแรกซ่อนอยู่',
        paragraphs: [
          'เดินลึกเข้ามาในป่า เจอศาลเจ้าหินสุดคลาสสิกที่มีฝูงหิ่งห้อยสีทองบินวนรอบแท่นหิน',
          '**ลูเมีย โกลว์เวล** วิญญาณหิ่งห้อยผู้พิทักษ์ศาลเจ้า ลอยมาหยุดตรงหน้ามูน่า: *"เจ้ากระต่ายน้อย... ทำไมถึงอยากรู้ความหมายของโหรล่ะ?"*'
        ],
        choices: [
          {
            label: 'ใช้พลังดาวเชื่อมกับแสงหิ่งห้อยเพื่อส่องดูความทรงจำของปู่โหรา',
            costStar: 2,
            effects: { addTruth: 'truth_forest', addItem: 'lantern_charm', wisdom: 2, courage: -1, spirit: -5, starlight: 2, awareness: 1 },
            log: 'ภาพปู่โหราที่เคยนั่งปลอบใจสัตว์ป่าเด้งขึ้นมา มูน่าปลดล็อกคีย์เวิร์ดแรก!',
            next: 'ch1_old_watchtower'
          },
          {
            label: 'ตอบตรงๆ แบบจริงใจว่า "หนูอยากรู้วิธีช่วยให้คนอื่นไม่กลัวอนาคตค่ะ"',
            effects: { addTruth: 'truth_forest', addItem: 'lantern_charm', empathy: 2, wisdom: -1, spirit: 10, starlight: 1, awareness: 1 },
            log: 'วิญญาณหิ่งห้อยส่องแสงอบอุ่นตอบรับ พร้อมดรอปตะเกียงหิ่งห้อยจิ๋วให้มูน่า',
            next: 'ch1_old_watchtower'
          },
          {
            label: 'ยกมือไหว้ขอพรให้เดินทางปลอดภัยแล้วมุ่งหน้าเข้าเมืองต่อ',
            effects: { courage: 2, empathy: -1, spirit: -4, starlight: 3, awareness: 1 },
            log: 'ฝูงหิ่งห้อยเปิดทางให้มูน่า พร้อมเติมพลังดาวให้เต็มหลอด',
            next: 'ch1_old_watchtower'
          },
          {
            label: 'นั่งเงียบๆ ดูแสงหิ่งห้อยสะท้อนผิวน้ำเพื่อทบทวนความตั้งใจของตัวเอง',
            effects: { wisdom: 1, empathy: 1, courage: -1, spirit: 8, starlight: 1, awareness: 2 },
            log: 'แสงหิ่งห้อยทำให้มูน่าได้ยินเสียงความตั้งใจจริงของตัวเองชัดขึ้น',
            next: 'ch1_old_watchtower'
          },
          {
            label: 'ถามหิ่งห้อยกลับอย่างอยากรู้ว่า "แล้วโหรที่ปู่โหราเป็น เคยกลัวบ้างไหมคะ?"',
            effects: { courage: 1, wisdom: 1, empathy: -1, spirit: -3, starlight: 2, awareness: 1 },
            log: 'หิ่งห้อยหัวเราะเบาๆ "ทุกคนก็เคยกลัวทั้งนั้นแหละ แต่ความกลัวไม่ได้ห้ามไม่ให้เดินต่อ"',
            next: 'ch1_old_watchtower'
          }
        ]
      },

      ch2_bazaar_entry: {
        chapter: 'บทที่ 2 • ตลาดนัดแสงดาว',
        badge: 'บทที่ 2',
        title: 'บูธขายดวงสำเร็จรูปสุดปั่น',
        location: 'ตลาดนัดแสงดาว',
        mood: '"ทำไมทุกคนดูนอยด์กับคำทำนายขนาดนี้เนี่ย?"',
        hint: 'ชาวเมืองกำลังโดนปั่นหัวเรื่องดวง ลองช่วยคุณหมีหรือเปิดโปงร้านนี้ดูสิ',
        paragraphs: [
          'ที่ **ตลาดนัดแสงดาว** **วาเรน ฟ็อกซ์กลิม** พ่อค้าจิ้งจอกเจ้าเล่ห์กำลังตั้งบูธขาย *"ขวดดวงดีสำเร็จรูป"* แถมขู่ว่าใครไม่ซื้อจะซวยทั้งวัน',
          'ใกล้ๆ กัน **บรุนน์ ฮันนี่แบร์** เจ้าของร้านขนมปังร่างหมีนั่งซึมหน้าร้านเพราะโดนทักว่า "วันนี้ดวงตก ห้ามเปิดเตาอบเด็ดขาด"'
        ],
        choices: [
          {
            label: 'งัดความรู้โหรมาดีเบตกับพ่อค้าจิ้งจอก ชี้ตำแหน่งดาวจริงให้ทุกคนดู',
            check: { stat: 'wisdom', target: 8, successMsg: 'ชาวบ้านตาสว่างรู้ทันคอนเทนต์ปั่น พ่อค้าจิ้งจอกรีบเก็บของหนี!', failMsg: 'พ่อค้าจิ้งจอกสกิลแถขั้นเทพ พูดเบี่ยงประเด็นจนชาวบ้านยังลังเล' },
            effects: { wisdom: 2, empathy: -1, spirit: -5, starlight: 2, awareness: 1 },
            next: 'ch2_clockwork_lane'
          },
          {
            label: 'เดินไปช่วยคุณหมีอบขนมปังและแจกชิม เรียกเอเนอร์จี้บวกกลับมา',
            effects: { empathy: 2, courage: -1, spirit: 10, starlight: -1, awareness: 1, addItem: 'honey_bun' },
            log: 'กลิ่นขนมปังน้ำผึ้งหอมฟุ้งไปทั่วตลาด ลูกค้าแห่มาต่อคิวจนคุณหมียิ้มแก้มปริ',
            next: 'ch2_clockwork_lane'
          },
          {
            label: 'เดินไปพูดเสียงดังฟังชัดว่า "ดวงดาวไม่ใช่ของไว้หลอกขายใคร!"',
            effects: { courage: 2, wisdom: -1, spirit: -8, starlight: 2, awareness: 1 },
            log: 'ความตรงไปตรงมาของมูน่าทำให้ชาวบ้านเริ่มฉุกคิดและทยอยเดินออกจากบูธนั้น',
            next: 'ch2_clockwork_lane'
          },
          {
            label: 'ชวนชาวบ้านตั้งวงเช็กข้อเท็จจริงทีละข้อ แบบไม่ต้องทะเลาะกับใคร',
            effects: { wisdom: 1, empathy: 1, courage: -1, spirit: 4, starlight: 1, awareness: 1 },
            log: 'ชาวบ้านค่อยๆ ใจเย็นลงและเริ่มแยกแยะระหว่างความเชื่อกับความจริงได้',
            next: 'ch2_clockwork_lane'
          },
          {
            label: 'แอบสังเกตพฤติกรรมพ่อค้าจิ้งจอกเพื่อเข้าใจว่าทำไมคนถึงยอมจ่ายเงินให้คำทำนาย',
            effects: { wisdom: 1, courage: 1, empathy: -1, spirit: -4, starlight: 2, awareness: 1 },
            log: 'มูน่าเข้าใจเลยว่าความกลัวอนาคตคือสิ่งที่ทำให้คนยอมเชื่ออะไรง่ายๆ',
            next: 'ch2_clockwork_lane'
          }
        ]
      },

      ch2_bazaar_truth: {
        chapter: 'บทที่ 2 • หอนาฬิกาตลาดแสงดาว',
        badge: 'บทที่ 2',
        title: 'เบื้องหลังของคำว่าดวง',
        location: 'หอนาฬิกาตลาดแสงดาว',
        mood: '"จริงๆ แล้วทุกคนแค่อยากได้ความสบายใจมากกว่าคำตัดสินสินะ..."',
        hint: 'การคุยกับคุณหมีจะพาไปปลดล็อกคีย์เวิร์ดฮีลใจที่ 2',
        paragraphs: [
          'พอเรื่องวุ่นวายซาลง คุณหมีและชาวบ้านมานั่งจับเข่าคุยกันใต้หอนาฬิกา',
          '"มูน่า... แล้วถ้าวันนึงดวงดาวบอกว่าฝนจะตกจริงๆ พวกเราควรรับมือยังไงดีล่ะ?"'
        ],
        choices: [
          {
            label: 'ตอบว่า "ดาวแค่บอกพยากรณ์อากาศ แต่เราเลือกเองได้ว่าจะพกร่มหรือซ่อมหลังคาค่ะ"',
            effects: { addTruth: 'truth_bazaar', wisdom: 2, empathy: -1, spirit: -4, starlight: 2, awareness: 1 },
            log: 'ชาวบ้านพยักหน้าโล่งอก มูน่าจดคีย์เวิร์ดที่สองเก็บไว้ในใจ',
            next: 'ch2_rooftop_market'
          },
          {
            label: 'เสกแผนภาพกลุ่มดาวกลางอากาศให้ทุกคนดูเพลินๆ ฮีลใจทั้งตลาด',
            costStar: 15,
            effects: { addTruth: 'truth_bazaar', spirit: 15, empathy: 2, wisdom: -1, starlight: 2, awareness: 1 },
            log: 'แสงดาวระยิบระยับเต้นเหนือลานตลาด ทุกคนยิ้มรับมู้ดดีๆ บนท้องฟ้า',
            next: 'ch2_rooftop_market'
          },
          {
            label: 'ถามชาวบ้านกลับว่า "ถ้าไม่ต้องพึ่งดวงเลย วันนี้ทุกคนอยากลงมือทำอะไรที่สุด?"',
            effects: { courage: 2, wisdom: -1, spirit: -4, starlight: 2, awareness: 1, addTruth: 'truth_bazaar' },
            log: 'คำถามของมูน่าทำให้หลายคนนึกถึงสิ่งที่อยากทำแต่ผลัดวันมานาน',
            next: 'ch2_rooftop_market'
          },
          {
            label: 'ชวนทุกคนเขียนความกังวลลงกระดาษแล้วพับเป็นจรวดร่อนขึ้นฟ้า',
            effects: { empathy: 1, courage: 1, wisdom: -1, spirit: 12, starlight: -1, awareness: 1, addTruth: 'truth_bazaar' },
            log: 'เสียงหัวเราะดังขึ้นทั่วลานตลาด ความตึงเครียดจางหายไปพร้อมจรวดกระดาษ',
            next: 'ch2_rooftop_market'
          },
          {
            label: 'แบ่งปันเรื่องที่ตัวเองเคยทายพลาดให้ทุกคนฟัง เพื่อให้รู้ว่าไม่มีใครเป๊ะ 100%',
            effects: { wisdom: 1, empathy: 1, courage: -1, spirit: 6, starlight: 1, awareness: 2, addTruth: 'truth_bazaar' },
            log: 'ความจริงใจของมูน่าทำให้ชาวบ้านรู้สึกผ่อนคลายและเป็นกันเองมากขึ้น',
            next: 'ch2_rooftop_market'
          }
        ]
      },

      ch3_mirror_lake: {
        chapter: 'บทที่ 3 • ทะเลสาบกระจกเงา',
        badge: 'บทที่ 3',
        title: 'เงาในน้ำที่ถามแทงใจดำ',
        location: 'ทะเลสาบกระจกเงา',
        mood: '"เฮ้ย... ทำไมเงาตัวเองในน้ำถึงพูดได้ล่ะเนี่ย?"',
        hint: 'ด่านนี้วัดความเรียลและความซื่อสัตย์ต่อใจตัวเอง',
        paragraphs: [
          'ที่ **ทะเลสาบกระจกเงา** น้ำนิ่งเหมือนกระจกสะท้อนดาวเต็มฟ้า แต่เงาของมูน่ากลับจ้องมองขึ้นมาด้วยสายตาจริงจัง:',
          '> *"ถ้าวันนึงเธออ่านดาวพลาด แล้วทำให้คนที่ไว้ใจผิดหวัง เธอจะยังกล้าเรียกตัวเองว่าโหรกระต่ายอยู่อีกไหม?"*'
        ],
        choices: [
          {
            label: 'ตอบว่า "ใช่ หนูอาจพลาดได้ แต่หนูจะเรียนรู้แล้วแก้เกมให้ดีที่สุด"',
            effects: { addTruth: 'truth_lake', addItem: 'mirror_shard', wisdom: 2, courage: -1, spirit: -5, starlight: 2, awareness: 2 },
            log: 'ผิวน้ำส่องแสงสีเงินแล้วดรอปเศษกระจกแห่งความจริงใจให้มูน่า',
            next: 'ch3_lotus_bank'
          },
          {
            label: 'กอดตัวเองเบาๆ "ถึงหนูจะไม่เพอร์เฟกต์ แต่หนูจะอยู่ซัพพอร์ตทุกคนเสมอ"',
            effects: { addTruth: 'truth_lake', addItem: 'mirror_shard', empathy: 2, wisdom: -1, spirit: 10, starlight: -1, awareness: 2 },
            log: 'ความอบอุ่นเติมเต็มในใจ ความกลัวค่อยๆ จางหายไป',
            next: 'ch3_lotus_bank'
          },
          {
            label: 'จ้องกลับแบบไม่หลบตา "ความกลัวหยุดกระต่ายที่อยากเห็นโลกกว้างไม่ได้หรอก!"',
            check: { stat: 'courage', target: 8, successMsg: 'เงาสะท้อนพยักหน้ารับและส่งเศษกระจกแห่งความจริงใจให้มูน่า', failMsg: 'มูน่าฮึบสู้ก้าวข้ามความลังเลมาได้แบบเฉียดฉิว' },
            effects: { courage: 2, empathy: -1, spirit: -6, starlight: 2, awareness: 1, addTruth: 'truth_lake', addItem: 'mirror_shard' },
            next: 'ch3_lotus_bank'
          },
          {
            label: 'ยิ้มให้เงาในน้ำ: "ผิดพลาดก็เป็นส่วนหนึ่งของการเติบโต ไม่มีใครเกิดมาเก่งเลย"',
            effects: { empathy: 1, wisdom: 1, courage: -1, spirit: 10, starlight: 1, awareness: 2, addTruth: 'truth_lake', addItem: 'mirror_shard' },
            log: 'ผิวน้ำกระเพื่อมเบาๆ ก่อนมอบเศษกระจกแห่งความจริงใจให้มูน่า',
            next: 'ch3_lotus_bank'
          },
          {
            label: 'แตะผิวน้ำเบาๆ: "ต่อให้พลาด หนูก็จะไม่หนีความจริงและจะอยู่ข้างคนที่เชื่อใจ"',
            effects: { courage: 1, empathy: 1, wisdom: -1, spirit: -4, starlight: 2, awareness: 2, addTruth: 'truth_lake', addItem: 'mirror_shard' },
            log: 'เงาสะท้อนยิ้มรับอย่างอบอุ่นและส่งเศษกระจกแห่งความจริงใจขึ้นมาบนฝั่ง',
            next: 'ch3_lotus_bank'
          }
        ]
      },

      ch4_star_temple: {
        chapter: 'บทที่ 4 • วิหารดาราจักรที่ถูกลืม',
        badge: 'บทที่ 4',
        title: 'บอสไฟนอลและการเจอกับปู่โหรา',
        location: 'วิหารดาราจักรที่ถูกลืม',
        mood: '"ในที่สุดก็ถึงสักที... ปู่โหรารออยู่ตรงนั้นจริงๆ ด้วย!"',
        hint: 'ถึงเวลาสรุปทุกอย่างที่มูน่าเก็บเกี่ยวมาตลอดการเดินทาง',
        paragraphs: [
          'บนยอดเขาเหนือทะเลหมอก **ปู่โหรา** เดินออกมาจากเสาหินของวิหารดาราจักรพร้อมรอยยิ้มใจดี',
          '"ยินดีต้อนรับนะมูน่า กระดาษโน้ตที่ขาดไป... ถึงเวลาแล้วที่หลานจะเติมคำตอบในเวอร์ชันของตัวเอง"'
        ],
        choices: [
          {
            label: 'รวมคีย์เวิร์ดฮีลใจทั้งหมดเพื่อปลดล็อกจารึกโบราณ',
            requireTruths: 3,
            effects: { addTruth: 'truth_temple', addTruth2: 'truth_inner_sky', spirit: 20, starlight: 3, awareness: 2 },
            log: 'ไอเทมทั้งหมดส่องแสงประสานกัน จารึกโบราณสว่างวาบเป็นคำตอบสุดสมบูรณ์!',
            next: 'ch4_ancient_library'
          },
          {
            label: 'ตอบด้วยสาย "เมตตา" : โหรกระต่ายคือคนที่จุดไฟความหวังในใจผู้คน',
            effects: { empathy: 2, courage: -1, spirit: 10, starlight: -1, awareness: 1, addTruth: 'truth_inner_sky' },
            log: 'แสงสีเขียวมรกตสุดละมุนแผ่กระจายไปทั่วทั้งวิหาร',
            next: 'ch4_ancient_library'
          },
          {
            label: 'ตอบด้วยสาย "ปัญญาโหร" : โหรกระต่ายคือคนที่อ่านจังหวะจักรวาลเพื่อเปิดทางเลือก',
            effects: { wisdom: 2, empathy: -1, spirit: -4, starlight: 2, awareness: 1, addTruth: 'truth_inner_sky' },
            log: 'แผนภาพกลุ่มดาวสุดอลังการลอยขึ้นมากลางวิหาร',
            next: 'ch4_ancient_library'
          },
          {
            label: 'ตอบด้วยสาย "ความกล้า" : โหรกระต่ายคือคนที่กล้ากระโดดนำทางแม้ในคืนมืดสนิท',
            effects: { courage: 2, wisdom: -1, spirit: -6, starlight: 2, awareness: 1, addTruth: 'truth_inner_sky' },
            log: 'แสงสีทองอร่ามสว่างวาบเหมือนเช้าวันใหม่',
            next: 'ch4_ancient_library'
          },
          {
            label: 'ตอบด้วยสาย "สมดุล" : โหรกระต่ายคือคนที่รับฟังใจตัวเองและโลกไปพร้อมกัน',
            effects: { wisdom: 1, empathy: 1, courage: 1, spirit: 8, starlight: 2, awareness: 2, addTruth: 'truth_inner_sky' },
            log: 'แสงสีเงินและสีทองผสานกันอย่างลงตัวกลางวิหารดาราจักร',
            next: 'ch4_ancient_library'
          }
        ]
      }
,
      ch5_echo_entry:{chapter:'บทที่ 5 • หุบเขาเสียงสะท้อน',badge:'บทที่ 5',title:'เสียงที่ซ่อนอยู่ใต้หุบเขา',location:'หุบเขาเสียงสะท้อน',mood:'"บางครั้งเสียงที่ดังที่สุด อาจเป็นเสียงที่เราไม่เคยยอมฟัง..."',hint:'ทางเลือกบางทางต้องอาศัยทั้งทักษะโหรและคุณสมบัติภายในที่สั่งสมมา',paragraphs:['หลังจากพบปู่โหรา มูน่าได้รับแผนที่อีกฉบับหนึ่ง แผนที่นั้นไม่ได้ชี้ไปยังสถานที่ แต่ชี้กลับเข้าไปในหุบเขาที่สะท้อนเสียงจากความทรงจำของผู้เดินทาง','กลางหุบเขามีประตูหินสามบาน บานหนึ่งส่องแสงจากดวงดาว บานหนึ่งอบอุ่นเหมือนแสงตะเกียง และอีกบานมีเงาของมูน่ายืนรออยู่','เสียงปู่โหราดังขึ้นเบาๆ: "คราวนี้หลานไม่ได้เลือกแค่เส้นทาง แต่กำลังเลือกว่าจะใช้ความรู้ที่มีเพื่อรับผิดชอบต่อสิ่งที่พบอย่างไร"'],choices:[
{label:'ใช้ Seer อ่านรูปแบบของเสียงสะท้อน แล้วแยกความจริงออกจากความทรงจำ',requires:{skills:['seer'],stats:{wisdom:8}},exp:30,check:{stat:'wisdom',target:9,successMsg:'มูน่าแยกเสียงจริงออกจากเสียงที่เกิดจากความกลัวได้',failMsg:'เสียงหลายชั้นยังปะปนกัน มูน่าต้องใช้เวลาทบทวนอีกนิด'},effects:{wisdom:2,starlight:2,awareness:1,spirit:-3},log:'แผนที่ดาวปรากฏเป็นเส้นทางชัดเจนบนผนังหุบเขา',next:'ch5_memory_gate'},
{label:'ใช้เมตตาอยู่ข้างผู้พิทักษ์ที่กำลังหวาดกลัว โดยไม่รีบตัดสินเขา',requires:{stats:{empathy:8}},exp:25,effects:{empathy:2,spirit:12,courage:-1,awareness:2},log:'ผู้พิทักษ์ค่อยๆ วางอาวุธลง เพราะมีใครสักคนยอมฟังเขาจริงๆ',next:'ch5_memory_gate'},
{label:'ใช้ Elementalist ควบคุมพลังธาตุเพื่อเปิดประตูที่ถูกผนึก',requires:{skills:['elementalist'],stats:{courage:8}},exp:35,check:{stat:'courage',target:9,successMsg:'พลังธาตุประสานกันจนประตูเปิดออก',failMsg:'พลังธาตุยังไม่นิ่ง แต่รอยผนึกเริ่มแตกร้าว'},effects:{courage:2,starlight:2,spirit:-5,awareness:1},next:'ch5_memory_gate'},
{label:'ใช้ Stargazer อ่านจังหวะของแสงดาวก่อนก้าวผ่านประตู',requires:{skills:['stargazer'],stats:{wisdom:9}},exp:40,effects:{wisdom:2,starlight:3,awareness:2,spirit:-2},log:'มูน่ารอจนแสงดาวเรียงตัวพอดี ก่อนก้าวผ่านประตูโดยไม่ทำลายสมดุล',next:'ch5_memory_gate'},
{label:'เผชิญเงาของตัวเองโดยไม่หลบสายตา',requires:{skills:['shadowWalker'],stats:{courage:9,empathy:7}},exp:50,effects:{courage:2,empathy:1,wisdom:1,awareness:2,spirit:5},log:'เงาของมูน่าค่อยๆ กลายเป็นแสง ไม่ใช่ศัตรู แต่เป็นส่วนหนึ่งที่รอการยอมรับ',next:'ch5_memory_gate'},
          {label:'หยุดฟังเสียงรอบตัวอย่างสงบ แล้วค่อยเลือกก้าวต่อไป',requires:{stats:{wisdom:3}},exp:15,effects:{wisdom:1,spirit:5,awareness:1},log:'มูน่าไม่ฝืนใช้พลังเกินกว่าที่มี แต่เลือกตั้งหลักและมองสถานการณ์ให้ชัดก่อน',next:'ch5_memory_gate'}]},
ch5_echo_choice:{chapter:'บทที่ 5 • หุบเขาเสียงสะท้อน',badge:'บทที่ 5',title:'คำตอบที่ต้องรับผิดชอบ',location:'แท่นศิลากลางหุบเขา',mood:'"การเข้าใจตัวเองไม่ใช่จุดจบ แต่มันคือจุดเริ่มต้นของความรับผิดชอบ"',hint:'เลือกวิธีส่งต่อสิ่งที่เรียนรู้ โดยใช้คุณสมบัติและทักษะที่พัฒนามา',paragraphs:['เมื่อประตูเปิดออก มูน่าพบผลึกดาราที่เก็บเสียงของผู้คนเอาไว้ ทุกเสียงมีทั้งความหวัง ความกลัว และความจริงที่ไม่สมบูรณ์','ผู้พิทักษ์ถามว่า "ถ้าเจ้ามีพลังมากพอจะเปลี่ยนเสียงเหล่านี้ได้ เจ้าจะทำอย่างไร?"','มูน่ารู้ว่าการเป็นโหรกระต่ายไม่ใช่การเลือกแทนทุกคน แต่คือการช่วยให้แต่ละคนมองเห็นผลของทางเลือกตัวเอง'],choices:[
{label:'ใช้ปัญญาโหรจัดระเบียบข้อมูล แล้วคืนความจริงให้เจ้าของเสียง',requires:{stats:{wisdom:10},skills:['seer']},exp:35,effects:{wisdom:2,awareness:2,starlight:2},log:'เสียงแต่ละเสียงกลับไปหาผู้เป็นเจ้าของ โดยไม่ถูกบิดเบือน',next:'finale_resolve'},
{label:'ใช้เมตตาประคองทุกเสียง โดยไม่ลบความเจ็บปวดของใครทิ้ง',requires:{stats:{empathy:10}},exp:30,effects:{empathy:2,spirit:15,awareness:2},log:'ผลึกดาราเปล่งแสงอ่อนโยน ทุกคนได้รับพื้นที่ให้รู้สึกในแบบของตัวเอง',next:'finale_resolve'},
{label:'ใช้ความกล้าประกาศความจริง แม้รู้ว่าจะมีคนไม่พอใจ',requires:{stats:{courage:10},skills:['elementalist']},exp:40,effects:{courage:2,wisdom:1,spirit:-3,awareness:1},log:'มูน่าพูดความจริงอย่างตรงไปตรงมา พร้อมรับผิดชอบต่อผลที่ตามมา',next:'finale_resolve'},
{label:'ผสานการอ่านจังหวะดาวกับการยอมรับเงาของตัวเอง',requires:{skills:['stargazer','shadowWalker'],stats:{wisdom:9,courage:9}},exp:50,effects:{wisdom:1,courage:1,empathy:1,awareness:3,spirit:8,starlight:2},log:'มูน่ามองเห็นทั้งแสงและเงาเป็นส่วนหนึ่งของชีวิต และเลือกใช้พลังอย่างสมดุล',next:'finale_resolve'},
{label:'ยอมรับว่าตนยังไม่รู้ทุกอย่าง แล้วชวนทุกคนหาคำตอบร่วมกัน',requires:{stats:{wisdom:7,empathy:7,courage:7}},exp:25,effects:{wisdom:1,empathy:1,courage:1,spirit:10,awareness:2},log:'ผู้คนเริ่มร่วมกันหาคำตอบ แทนการรอให้ใครคนหนึ่งตัดสินชะตา',next:'finale_resolve'},
          {label:'บอกความจริงว่าตนยังไม่มีคำตอบ และขอเริ่มจากการรับฟัง',exp:15,effects:{empathy:1,wisdom:1,spirit:8,awareness:1},log:'มูน่าไม่แสร้งรู้ทุกอย่าง แต่เริ่มต้นจากการรับฟังอย่างซื่อตรง',next:'finale_resolve'}]},

      ch1_moonlit_stream: {
        chapter: 'บทที่ 1 • ลำธารแสงจันทร์', badge: 'บทที่ 1', title: 'รอยเท้าที่หายไปริมลำธาร',
        location: 'ลำธารแสงจันทร์', mood: '"บางครั้งการตามหาใครสักคน ต้องเริ่มจากการสังเกตสิ่งเล็กๆ"',
        hint: 'รอยเท้าของปู่ไม่ได้หายไป แต่มีใครบางคนพยายามกลบมันไว้',
        paragraphs: ['มูน่าเดินตามแสงจากเข็มทิศมาถึงลำธารที่สะท้อนแสงจันทร์ แม้จะเป็นเวลากลางวัน ผิวน้ำกลับมีประกายสีเงิน','บนโคลนริมตลิ่งมีรอยเท้ากระต่ายจางๆ สลับกับรอยลากของกล่องไม้ และมีขนนกสีเทาติดอยู่กับกิ่งไม้','เสียงเล็กๆ ดังมาจากใต้สะพานไม้: "ถ้าอยากรู้ว่าใครผ่านไป อย่าดูแค่รอยเท้า ลองดูสิ่งที่เขาทิ้งไว้ด้วย"'],
        choices: [
          { label: 'ตรวจรอยเท้าและทิศทางอย่างเป็นระบบก่อนข้ามลำธาร', exp: 20, effects: { wisdom: 2, starlight: 1, awareness: 1, spirit: -2 }, log: 'มูน่าพบรอยเท้าที่มุ่งไปทางศาลเจ้าหิ่งห้อย', next: 'ch1_firefly_shrine' },
          { label: 'ช่วยลูกนกที่ติดอยู่ใต้สะพานก่อน แม้เบาะแสจะต้องรอ', exp: 20, effects: { empathy: 2, spirit: 8, awareness: 1, courage: -1 }, log: 'ลูกนกปลอดภัยและมอบขนนกสีเงินให้เป็นสัญลักษณ์แห่งความไว้ใจ', next: 'ch1_firefly_shrine' },
          { label: 'ข้ามลำธารไปสำรวจอีกฝั่งด้วยตัวเอง', exp: 20, effects: { courage: 2, starlight: 1, spirit: -4, awareness: 1 }, log: 'มูน่าพบรอยล้อกล่องไม้ที่ถูกซ่อนไว้ในพุ่มเฟิร์น', next: 'ch1_firefly_shrine' },
          { label: 'ถามเสียงใต้สะพานอย่างตรงไปตรงมาว่าต้องการอะไร', exp: 20, effects: { wisdom: 1, empathy: 1, spirit: 5, awareness: 2 }, log: 'เจ้าของเสียงยอมบอกว่ามีคนฝากกล่องไม้ไว้ให้ปู่โหรา', next: 'ch1_firefly_shrine' }
        ]
      },
      ch1_old_watchtower: {
        chapter: 'บทที่ 1 • หอเฝ้าดาวเก่า', badge: 'บทที่ 1', title: 'ข้อความที่ไม่ได้เขียนถึงเรา',
        location: 'หอเฝ้าดาวเก่า', mood: '"เบาะแสไม่ได้มีไว้ให้เชื่อทันที แต่มันมีไว้ให้เราตั้งคำถาม"',
        hint: 'กล่องไม้มีข้อความของปู่โหรา แต่บางส่วนถูกเขียนทับ',
        paragraphs: ['หลังออกจากศาลเจ้าหิ่งห้อย มูน่าพบหอเฝ้าดาวเก่าที่ถูกเถาวัลย์ปกคลุม กล่องไม้จากริมลำธารวางอยู่บนโต๊ะหิน','ภายในมีแผ่นกระดาษเขียนว่า "อย่าใช้แผนที่แทนการมองเห็นผู้คน" แต่มีข้อความอีกชั้นถูกขูดทับจนอ่านไม่ออก','มูน่าเริ่มเข้าใจว่าปู่ไม่ได้ทิ้งปริศนาไว้เพื่อให้หลานแข่งกันหาคำตอบ แต่อาจกำลังทดสอบวิธีที่หลานใช้มองโลก'],
        choices: [
          { label: 'ใช้แสงดาวส่องรอยหมึกที่ถูกขูดทับ', exp: 25, effects: { wisdom: 2, starlight: 2, spirit: -3, awareness: 1 }, log: 'ข้อความที่ซ่อนอยู่ปรากฏขึ้นว่า "จงถามก่อนตัดสิน"', next: 'ch2_bazaar_entry' },
          { label: 'เก็บข้อความเดิมไว้โดยไม่พยายามเติมส่วนที่หายไป', exp: 20, effects: { empathy: 2, wisdom: 1, spirit: 6, awareness: 2 }, log: 'มูน่าเลือกเคารพสิ่งที่ยังไม่รู้ แทนการแต่งคำตอบขึ้นเอง', next: 'ch2_bazaar_entry' },
          { label: 'ออกตามหาคนที่นำกล่องมาวางไว้', exp: 25, effects: { courage: 2, empathy: 1, spirit: -3, awareness: 1 }, log: 'ผู้ดูแลหอเฝ้าดาวเล่าว่าปู่โหราเดินทางไปตลาดแสงดาว', next: 'ch2_bazaar_entry' },
          { label: 'บันทึกทั้งสิ่งที่รู้และสิ่งที่ยังไม่แน่ใจลงในสมุด', exp: 20, effects: { wisdom: 1, empathy: 1, courage: 1, awareness: 2 }, log: 'มูน่าแยกข้อเท็จจริงออกจากข้อสันนิษฐาน ก่อนมุ่งหน้าเข้าเมือง', next: 'ch2_bazaar_entry' }
        ]
      },
      ch2_clockwork_lane: {
        chapter: 'บทที่ 2 • ตรอกกลไกแห่งตลาดแสงดาว', badge: 'บทที่ 2', title: 'เสียงนาฬิกาที่เดินไม่พร้อมกัน',
        location: 'ตรอกกลไกแห่งตลาดแสงดาว', mood: '"ทุกคนกำลังรีบไปให้ทันอนาคต จนลืมดูว่าตอนนี้เกิดอะไรขึ้น"',
        hint: 'ช่างซ่อมนาฬิกากำลังถูกกล่าวหาว่าทำให้เวลาของตลาดผิดเพี้ยน',
        paragraphs: ['มูน่าเดินเข้าตรอกกลไกและพบว่านาฬิกาทุกเรือนชี้เวลาไม่ตรงกัน ชาวเมืองเริ่มโทษช่างซ่อมนาฬิกาว่าเป็นต้นเหตุ','ช่างชราบอกว่าเขาปรับนาฬิกาตามจังหวะของแต่ละคน เพราะบางคนต้องการเวลาเพิ่มเพื่อดูแลครอบครัว ขณะที่บางคนอยากเร่งทุกอย่างให้ทันใจ','มูน่าต้องตัดสินใจว่าจะช่วยหาความจริง หรือรีบเลือกคนผิดเพื่อให้ตลาดกลับมาเงียบ'],
        choices: [
          { label: 'ตรวจกลไกทุกเรือนและหาความคลาดเคลื่อนที่พิสูจน์ได้', exp: 25, check: { stat: 'wisdom', target: 8, successMsg: 'มูน่าพบว่าเฟืองกลางสึกหรอ', failMsg: 'ข้อมูลยังไม่ครบ แต่เริ่มเห็นจุดที่ควรตรวจต่อ' }, effects: { wisdom: 2, spirit: -3, awareness: 1 }, next: 'ch2_bazaar_truth' },
          { label: 'ฟังช่างซ่อมนาฬิกาให้จบก่อนถามหาคนรับผิด', exp: 25, effects: { empathy: 2, spirit: 8, awareness: 1 }, log: 'ช่างเล่าถึงแรงกดดันที่ทำให้เขาต้องปรับเวลาให้คนอื่นมาตลอด', next: 'ch2_bazaar_truth' },
          { label: 'อาสาช่วยรื้อเฟืองที่ติดขัดโดยไม่รอให้ใครสั่ง', exp: 25, effects: { courage: 2, wisdom: 1, spirit: -4, awareness: 1 }, log: 'มูน่าช่วยช่างถอดเฟืองที่เสียออกมาได้สำเร็จ', next: 'ch2_bazaar_truth' },
          { label: 'ชวนชาวเมืองทดลองใช้เวลาตามจังหวะของตัวเองหนึ่งรอบ', exp: 20, effects: { empathy: 1, wisdom: 1, courage: 1, spirit: 5, awareness: 2 }, log: 'ทุกคนเริ่มเห็นว่าความแตกต่างไม่จำเป็นต้องเป็นความผิดของใคร', next: 'ch2_bazaar_truth' }
        ]
      },
      ch2_rooftop_market: {
        chapter: 'บทที่ 2 • ดาดฟ้าตลาดแสงดาว', badge: 'บทที่ 2', title: 'คำสัญญาที่ไม่มีใครควรขาย',
        location: 'ดาดฟ้าตลาดแสงดาว', mood: '"ความหวังมีค่า แต่ไม่ควรถูกใช้เป็นเครื่องมือผูกมัดใคร"',
        hint: 'พ่อค้าจิ้งจอกเสนอคำทำนายที่รับประกันผลลัพธ์ แลกกับการตัดสินใจแทนลูกค้า',
        paragraphs: ['ก่อนออกจากตลาด มูน่าพบพ่อค้าจิ้งจอกบนดาดฟ้า เขาเสนอคำทำนายแบบรับประกันว่าทุกอย่างจะเป็นไปตามที่ลูกค้าต้องการ','เงื่อนไขคือผู้ซื้อจะต้องทำตามคำสั่งทุกข้อและห้ามเปลี่ยนใจ พ่อค้าบอกว่านี่คือราคาของความแน่นอน','มูน่าเห็นว่าผู้คนไม่ได้ต้องการให้ใครควบคุมชีวิต แต่กำลังเหนื่อยกับการต้องรับผิดชอบต่อความไม่แน่นอน'],
        choices: [
          { label: 'เปิดเผยเงื่อนไขทั้งหมดให้ลูกค้าเห็นก่อนตัดสินใจ', exp: 25, effects: { wisdom: 2, courage: 1, spirit: -2, awareness: 1 }, log: 'ลูกค้าได้เห็นราคาที่แท้จริงของคำรับประกันและเลือกด้วยตัวเอง', next: 'ch3_mirror_lake' },
          { label: 'ถามลูกค้าว่าความแน่นอนกำลังช่วยหรือกำลังจำกัดชีวิตพวกเขา', exp: 25, effects: { empathy: 2, wisdom: 1, awareness: 2, spirit: 5 }, log: 'หลายคนยอมรับว่าอยากได้พื้นที่ให้เปลี่ยนใจมากกว่าคำสัญญา', next: 'ch3_mirror_lake' },
          { label: 'ท้าพ่อค้าพิสูจน์คำรับประกันต่อหน้าทุกคน', exp: 25, effects: { courage: 2, wisdom: 1, spirit: -4, awareness: 1 }, log: 'พ่อค้าไม่สามารถพิสูจน์ผลลัพธ์ที่อ้างได้ จึงยอมยุติข้อเสนอ', next: 'ch3_mirror_lake' },
          { label: 'เสนอให้เปลี่ยนจากคำรับประกันเป็นแผนรับมือหลายทาง', exp: 25, effects: { wisdom: 1, empathy: 1, courage: 1, spirit: 6, awareness: 2 }, log: 'ตลาดเริ่มมีพื้นที่ให้ความหวังโดยไม่ต้องแลกกับอิสระในการเลือก', next: 'ch3_mirror_lake' }
        ]
      },
      ch3_lotus_bank: {
        chapter: 'บทที่ 3 • ริมบัวแห่งทะเลสาบ', badge: 'บทที่ 3', title: 'สิ่งที่เงาสะท้อนไม่ได้พูด',
        location: 'ริมบัวแห่งทะเลสาบ', mood: '"เราอาจจำความผิดพลาดได้ชัดกว่าความพยายามของตัวเอง"',
        hint: 'ดอกบัวแต่ละดอกสะท้อนความทรงจำที่มูน่าเลือกเก็บไว้',
        paragraphs: ['มูน่าพบดอกบัวสีเงินสามดอก แต่ละดอกสะท้อนภาพเหตุการณ์ที่ต่างกัน','ดอกแรกแสดงวันที่มูน่ากลัวจนไม่กล้าก้าว ดอกที่สองแสดงวันที่เธอช่วยใครบางคน และดอกสุดท้ายแสดงวันที่เธอทำผิดพลาดแล้วเลือกกลับไปแก้ไข','เสียงจากผิวน้ำถามว่า "ถ้าเธอเลือกจำได้เพียงเรื่องเดียว เธอจะเลือกจำอะไร และเพราะอะไร?"'],
        choices: [
          { label: 'เลือกจำวันที่กล้าก้าว แม้ยังกลัวอยู่', exp: 25, effects: { courage: 2, awareness: 2, spirit: 3 }, log: 'มูน่าเห็นว่าความกล้าไม่ใช่การไร้ความกลัว', next: 'ch3_echo_cave' },
          { label: 'เลือกจำวันที่มีใครสักคนได้รับการรับฟัง', exp: 25, effects: { empathy: 2, awareness: 2, spirit: 8 }, log: 'มูน่าจำได้ว่าการอยู่ข้างใครสักคนมีความหมาย', next: 'ch3_echo_cave' },
          { label: 'เลือกจำวันที่ยอมรับความผิดพลาดและแก้ไข', exp: 25, effects: { wisdom: 2, courage: 1, awareness: 2, spirit: -1 }, log: 'ความผิดพลาดกลายเป็นข้อมูลสำหรับการเติบโต', next: 'ch3_echo_cave' },
          { label: 'ไม่เลือกเพียงเรื่องเดียว แต่เก็บทุกความทรงจำไว้ตามจริง', exp: 25, effects: { wisdom: 1, empathy: 1, courage: 1, awareness: 2, spirit: 5 }, log: 'มูน่ายอมรับว่าตัวเองประกอบขึ้นจากทั้งวันที่สว่างและวันที่ยาก', next: 'ch3_echo_cave' }
        ]
      },
      ch3_echo_cave: {
        chapter: 'บทที่ 3 • ถ้ำเสียงสะท้อน', badge: 'บทที่ 3', title: 'เสียงของความคาดหวัง',
        location: 'ถ้ำเสียงสะท้อน', mood: '"เสียงที่เราคิดว่าเป็นของตัวเอง อาจเป็นเสียงที่รับมาจากคนอื่น"',
        hint: 'ถ้ำจะสะท้อนประโยคที่มูน่าเคยได้ยินและยังแบกไว้',
        paragraphs: ['ภายในถ้ำมีเสียงซ้อนกันหลายชั้น ทั้งคำชม คำตำหนิ และคำสั่งให้มูน่าต้องเป็นกระต่ายที่เก่งที่สุด','เสียงหนึ่งพูดว่า "ถ้าเธอไม่รู้คำตอบ ก็ไม่มีใครต้องการเธอ" อีกเสียงถามกลับว่า "ใครเป็นคนกำหนดกติกานี้?"','มูน่าตระหนักว่าความคาดหวังบางอย่างอาจกลายเป็นเสียงภายใน ทั้งที่ไม่เคยเป็นความต้องการของเธอเอง'],
        choices: [
          { label: 'แยกเสียงของข้อเท็จจริงออกจากเสียงตัดสินคุณค่าตัวเอง', exp: 30, check: { stat: 'wisdom', target: 9, successMsg: 'มูน่ามองเห็นว่าความสามารถไม่ใช่เงื่อนไขของการมีคุณค่า', failMsg: 'บางเสียงยังติดอยู่ แต่ตอนนี้มูน่ารู้ว่าควรตั้งคำถามกับมัน' }, effects: { wisdom: 2, awareness: 2, spirit: -2 }, next: 'ch3_mirror_bridge' },
          { label: 'ยอมรับว่าความคาดหวังเหล่านี้ทำให้เหนื่อย และพักฟังตัวเอง', exp: 25, effects: { empathy: 2, spirit: 10, awareness: 2 }, log: 'เสียงในถ้ำค่อยๆ เบาลงเมื่อมูน่าไม่พยายามเอาชนะทุกเสียง', next: 'ch3_mirror_bridge' },
          { label: 'ประกาศขอบเขตกับเสียงที่พยายามกำหนดชีวิต', exp: 25, effects: { courage: 2, empathy: 1, spirit: -3, awareness: 1 }, log: 'มูน่าเลือกฟังคำแนะนำได้โดยไม่ให้ใครตัดสินแทน', next: 'ch3_mirror_bridge' },
          { label: 'ถามว่าเสียงเหล่านี้กำลังพยายามปกป้องอะไรอยู่', exp: 30, effects: { wisdom: 1, empathy: 2, awareness: 2, spirit: 5 }, log: 'มูน่าพบว่าความกลัวบางส่วนเกิดจากความต้องการปลอดภัย', next: 'ch3_mirror_bridge' }
        ]
      },
      ch3_mirror_bridge: {
        chapter: 'บทที่ 3 • สะพานกระจก', badge: 'บทที่ 3', title: 'ก้าวข้ามภาพที่สมบูรณ์แบบ',
        location: 'สะพานกระจก', mood: '"การเติบโตไม่จำเป็นต้องทำให้เราเป็นคนละคน"',
        hint: 'สะพานจะมั่นคงเมื่อมูน่ายอมรับทั้งจุดแข็งและข้อจำกัด',
        paragraphs: ['สะพานกระจกทอดข้ามทะเลสาบไปยังภูเขาที่ตั้งของวิหารดาราจักร ทุกแผ่นกระจกสะท้อนภาพมูน่าในเวอร์ชันที่สมบูรณ์แบบเกินจริง','ภาพเหล่านั้นไม่มีวันลังเล ไม่เคยพลาด และตอบทุกคำถามได้ทันที แต่มูน่ารู้ว่าการเป็นแบบนั้นอาจทำให้เธอไม่ได้ยินเสียงของคนตรงหน้า','ก่อนก้าวข้ามสะพาน เธอต้องเลือกว่าจะเดินต่อด้วยภาพลวงตาหรือด้วยตัวตนที่ยังเรียนรู้ได้'],
        choices: [
          { label: 'เดินต่อโดยยอมรับว่าตัวเองยังมีสิ่งต้องเรียนรู้', exp: 30, effects: { wisdom: 1, empathy: 1, courage: 1, awareness: 2, spirit: 6 }, log: 'กระจกสะท้อนมูน่าในแบบที่เป็นจริง และสะพานเปิดทาง', next: 'ch4_star_temple' },
          { label: 'ทุบภาพสมบูรณ์แบบที่กดดันตัวเองให้แตกออก', exp: 25, effects: { courage: 2, spirit: -4, awareness: 2 }, log: 'เศษกระจกกลายเป็นแสงเล็กๆ ที่ช่วยส่องทางข้างหน้า', next: 'ch4_star_temple' },
          { label: 'เก็บภาพที่เป็นแรงบันดาลใจไว้ แต่ไม่ใช้มันตัดสินตัวเอง', exp: 30, effects: { wisdom: 2, empathy: 1, awareness: 2, spirit: 3 }, log: 'มูน่าแยกแรงบันดาลใจออกจากมาตรฐานที่บังคับให้ต้องสมบูรณ์แบบ', next: 'ch4_star_temple' },
          { label: 'ชวนเงาสะท้อนเดินไปด้วยกันแทนการต่อสู้กับมัน', exp: 30, effects: { empathy: 2, courage: 1, awareness: 2, spirit: 8 }, log: 'เงาและตัวจริงเดินไปพร้อมกันโดยไม่มีฝ่ายใดต้องหายไป', next: 'ch4_star_temple' }
        ]
      },
      ch4_ancient_library: {
        chapter: 'บทที่ 4 • หอจารึกดารา', badge: 'บทที่ 4', title: 'ความรู้ที่ต้องมีเจ้าของ',
        location: 'หอจารึกดารา', mood: '"การรู้มากขึ้น ไม่ได้แปลว่าเรามีสิทธิ์เลือกแทนคนอื่น"',
        hint: 'บันทึกของปู่โหรามีทั้งคำอธิบายและคำเตือน',
        paragraphs: ['ภายในวิหาร มูน่าพบหอจารึกที่เก็บบันทึกการทำนายของโหรรุ่นก่อน บางบันทึกช่วยผู้คน แต่บางบันทึกกลับถูกใช้เป็นคำสั่งให้คนยอมจำนน','ผู้พิทักษ์ถามว่า "ถ้าเจ้ารู้ว่าทางหนึ่งมีโอกาสสำเร็จสูงกว่า เจ้าควรบอกให้ทุกคนเลือกทางนั้นหรือไม่?"','มูน่าเริ่มเห็นว่าความรู้มีอำนาจ และอำนาจนั้นต้องมาพร้อมความรับผิดชอบต่อเสรีภาพของผู้รับฟัง'],
        choices: [
          { label: 'อธิบายความเป็นไปได้พร้อมข้อจำกัดและความไม่แน่นอน', exp: 30, effects: { wisdom: 2, empathy: 1, awareness: 2 }, log: 'ผู้พิทักษ์ยอมรับว่าความซื่อตรงสำคัญกว่าการแสดงว่ารู้ทุกอย่าง', next: 'ch4_constellation_hall' },
          { label: 'ถามเจ้าของปัญหาว่าอะไรสำคัญกับเขาก่อนเสนอทางเลือก', exp: 30, effects: { empathy: 2, wisdom: 1, spirit: 8, awareness: 2 }, log: 'คำตอบของผู้รับฟังกลายเป็นส่วนหนึ่งของการอ่านสถานการณ์', next: 'ch4_constellation_hall' },
          { label: 'เปิดเผยบันทึกที่เคยถูกใช้ควบคุมผู้คน', exp: 30, effects: { courage: 2, wisdom: 1, spirit: -4, awareness: 1 }, log: 'ความผิดพลาดในอดีตถูกเปิดเผยเพื่อไม่ให้เกิดซ้ำ', next: 'ch4_constellation_hall' },
          { label: 'เสนอให้ผู้รับฟังเป็นผู้ตัดสินใจ โดยโหราทำหน้าที่ให้ข้อมูล', exp: 30, effects: { wisdom: 1, empathy: 1, courage: 1, awareness: 2, spirit: 5 }, log: 'ผู้พิทักษ์มอบกุญแจหอจารึกให้มูน่า', next: 'ch4_constellation_hall' }
        ]
      },
      ch4_constellation_hall: {
        chapter: 'บทที่ 4 • โถงกลุ่มดาว', badge: 'บทที่ 4', title: 'แผนที่ที่เปลี่ยนตามผู้เดินทาง',
        location: 'โถงกลุ่มดาว', mood: '"แผนที่เดียวกันอาจไม่ได้พาทุกคนไปยังจุดหมายเดียวกัน"',
        hint: 'กลุ่มดาวแสดงเส้นทางหลายแบบ แต่ไม่มีเส้นทางใดไร้ต้นทุน',
        paragraphs: ['โถงกลุ่มดาวเปิดภาพเส้นทางนับร้อย แต่ละเส้นแสดงโอกาสและผลกระทบที่ต่างกัน','มูน่าพบว่าคนที่มาขอคำทำนายมักถามว่า "ทางไหนดีที่สุด" ทั้งที่คำถามที่แท้จริงอาจเป็น "ฉันยอมรับผลของทางไหนได้"','เธอจึงต้องอ่านแผนที่โดยไม่ลืมถามว่าผู้เดินทางให้คุณค่ากับอะไร'],
        choices: [
          { label: 'เปรียบเทียบผลดี ผลเสีย และต้นทุนของแต่ละเส้นทาง', exp: 30, effects: { wisdom: 2, courage: 1, starlight: 2, awareness: 1 }, log: 'เส้นทางที่เหมาะสมเริ่มชัดขึ้นเมื่อมองเห็นทั้งโอกาสและต้นทุน', next: 'ch4_guardian_gate' },
          { label: 'เริ่มจากคุณค่าที่ผู้เดินทางไม่ต้องการสูญเสีย', exp: 30, effects: { empathy: 2, wisdom: 1, awareness: 2, spirit: 6 }, log: 'มูน่าพบว่าเป้าหมายที่แท้จริงไม่ได้เหมือนกันสำหรับทุกคน', next: 'ch4_guardian_gate' },
          { label: 'เลือกเส้นทางที่ยากกว่าเพื่อพิสูจน์ความกล้า', exp: 25, effects: { courage: 2, wisdom: -1, spirit: -3, awareness: 1 }, log: 'มูน่าเรียนรู้ว่าความยากไม่ได้แปลว่าคุ้มค่าเสมอไป', next: 'ch4_guardian_gate' },
          { label: 'ยอมรับว่ายังไม่มีข้อมูลพอ แล้วขอเวลาตรวจสอบเพิ่ม', exp: 30, effects: { wisdom: 2, empathy: 1, awareness: 2, spirit: 5 }, log: 'การไม่รีบตอบช่วยป้องกันการชี้นำผิดทาง', next: 'ch4_guardian_gate' }
        ]
      },
      ch4_guardian_gate: {
        chapter: 'บทที่ 4 • ประตูผู้พิทักษ์', badge: 'บทที่ 4', title: 'คำถามก่อนพบปู่โหรา',
        location: 'ประตูผู้พิทักษ์', mood: '"ก่อนจะใช้พลัง จงตอบให้ได้ว่าเจ้าจะรับผิดชอบต่อมันอย่างไร"',
        hint: 'ผู้พิทักษ์ต้องการรู้ว่ามูน่าจะใช้ความรู้โดยไม่ครอบงำผู้อื่นได้หรือไม่',
        paragraphs: ['ผู้พิทักษ์ยืนขวางประตูและถามว่า "หากคำพูดของเจ้ามีน้ำหนักมากพอจะเปลี่ยนการตัดสินใจของใครสักคน เจ้าจะใช้มันอย่างไร?"','มูน่านึกถึงตลาดแสงดาว เสียงในถ้ำ และบันทึกของโหรรุ่นก่อน ทุกเหตุการณ์เตือนว่าคำพูดของผู้รู้สามารถช่วยหรือทำร้ายได้','ประตูจะเปิดเมื่อมูน่าเลือกวิธีรับผิดชอบต่ออิทธิพลที่ตัวเองมี'],
        choices: [
          { label: 'พูดความจริง แม้ต้องยอมรับว่าตัวเองอาจคาดการณ์ผิด', exp: 35, effects: { wisdom: 1, courage: 2, awareness: 2, spirit: -2 }, log: 'ผู้พิทักษ์เปิดประตูให้ผู้ที่กล้ารับผิดชอบต่อคำพูดของตน', next: 'ch5_echo_entry' },
          { label: 'รับฟังความต้องการของผู้คนก่อนใช้ความรู้ชี้ทาง', exp: 35, effects: { empathy: 2, wisdom: 1, awareness: 2, spirit: 8 }, log: 'ผู้พิทักษ์เห็นว่ามูน่าไม่ลืมมนุษย์ที่อยู่หลังคำถาม', next: 'ch5_echo_entry' },
          { label: 'กำหนดขอบเขตว่าอะไรควรบอกและอะไรไม่ควรตัดสินแทน', exp: 35, effects: { courage: 2, wisdom: 1, awareness: 2 }, log: 'ประตูเปิดเมื่อมูน่าแสดงให้เห็นว่าอำนาจต้องมีขอบเขต', next: 'ch5_echo_entry' },
          { label: 'ผสานปัญญา เมตตา และความกล้าโดยไม่ยกด้านใดเหนือกว่า', exp: 35, effects: { wisdom: 1, empathy: 1, courage: 1, awareness: 3, spirit: 8 }, log: 'ผู้พิทักษ์ยอมรับความสมดุลและนำมูน่าเข้าสู่ห้องชั้นใน', next: 'ch5_echo_entry' }
        ]
      },
      ch5_memory_gate: {
        chapter: 'บทที่ 5 • ประตูความทรงจำ', badge: 'บทที่ 5', title: 'ความทรงจำที่ไม่ใช่คำพิพากษา',
        location: 'ประตูความทรงจำ', mood: '"สิ่งที่เคยเกิดขึ้นอธิบายเราได้ แต่ไม่จำเป็นต้องกำหนดว่าเราจะเป็นใคร"',
        hint: 'ประตูจะเปิดเมื่อมูน่าเผชิญความทรงจำโดยไม่ปล่อยให้มันตัดสินอนาคต',
        paragraphs: ['มูน่าพบห้องที่ฉายภาพการตัดสินใจทั้งหมดของเธอ ทั้งวันที่ช่วยคนได้และวันที่ทำได้ไม่ดีพอ','เสียงในห้องถามว่า "เจ้าจะใช้ความทรงจำเหล่านี้เป็นหลักฐานว่าตัวเองเก่งหรือไม่เก่ง หรือจะใช้มันเป็นข้อมูลเพื่อเลือกครั้งต่อไป?"','มูน่ารู้ว่าการยอมรับอดีตไม่ได้แปลว่าต้องเห็นด้วยกับทุกสิ่งที่เคยทำ'],
        choices: [
          { label: 'ทบทวนสิ่งที่เกิดขึ้นโดยแยกการกระทำออกจากคุณค่าของตัวเอง', exp: 30, effects: { wisdom: 2, awareness: 2, spirit: 4 }, log: 'ภาพความทรงจำหยุดตัดสินมูน่าและกลายเป็นบทเรียน', next: 'ch5_hidden_chamber' },
          { label: 'ยอมรับความรู้สึกที่ยังค้างอยู่โดยไม่เร่งให้หายไป', exp: 30, effects: { empathy: 2, spirit: 10, awareness: 2 }, log: 'มูน่าให้พื้นที่กับความรู้สึกโดยไม่ปล่อยให้มันควบคุมทุกการเลือก', next: 'ch5_truth_archive' },
          { label: 'รับผิดชอบต่อสิ่งที่แก้ไขได้และหยุดลงโทษตัวเองกับสิ่งที่ย้อนกลับไม่ได้', exp: 30, effects: { courage: 2, wisdom: 1, awareness: 2 }, log: 'ความรับผิดชอบเข้ามาแทนที่การกล่าวโทษตัวเอง', next: 'ch5_truth_archive' },
          { label: 'ขอให้ผู้พิทักษ์ช่วยสะท้อนมุมที่ตัวเองมองไม่เห็น', exp: 30, effects: { empathy: 1, wisdom: 1, courage: 1, awareness: 2, spirit: 6 }, log: 'มูน่าเรียนรู้ว่าการขอความช่วยเหลือเป็นส่วนหนึ่งของการเติบโต', next: 'ch5_truth_archive' }
        ]
      },
      ch5_hidden_chamber: {
        chapter: 'บทที่ 5 • ห้องลับใต้หอเก็บความจริง', badge: 'บทที่ 5', title: 'ห้องที่ไม่มีอยู่ในแผนที่',
        location: 'ห้องลับใต้หอเก็บความจริง', mood: '"ถ้าความจริงถูกซ่อนไว้ ใครกันที่มีสิทธิ์ตัดสินว่าเราควรรู้หรือไม่?"',
        hint: 'สังเกตสัญลักษณ์ที่ปรากฏเฉพาะเมื่อมูน่ายอมรับว่าตนเองอาจเข้าใจผิด',
        paragraphs: ['หลังผลึกดาราสงบลง ผนังด้านหลังชั้นหนังสือกลับแยกออก เผยห้องที่ไม่มีอยู่ในแผนที่ของหอจารึก','กลางห้องมีบันทึกที่เขียนด้วยลายมือของปู่โหรา แต่ทุกหน้าถูกลงวันที่ในอนาคต','เสียงหนึ่งถามมูน่าว่า หากความจริงอาจทำให้คนที่รักเจ็บปวด การปิดบังยังถือเป็นความเมตตาหรือไม่'],
        choices: [
          {label:'เปิดบันทึกทั้งหมดและยอมรับผลที่จะตามมา',exp:35,effects:{courage:2,wisdom:1,awareness:2},log:'มูน่าเลือกเผชิญความจริงโดยไม่แต่งเติม',next:'ch5_truth_archive'},
          {label:'ตรวจสอบที่มาและความน่าเชื่อถือก่อนเชื่อ',exp:35,effects:{wisdom:2,awareness:2},log:'มูน่าไม่ยอมให้ความลึกลับแทนที่การตรวจสอบ',next:'ch5_truth_archive'},
          {label:'ถามผู้เกี่ยวข้องว่าพร้อมรับรู้ความจริงแค่ไหน',exp:35,effects:{empathy:2,wisdom:1,awareness:2},log:'มูน่าให้ความสำคัญกับสิทธิในการรับรู้',next:'ch5_truth_archive'}
        ]
      },
      ch5_truth_archive: {
        chapter: 'บทที่ 5 • หอเก็บความจริง', badge: 'บทที่ 5', title: 'พลังที่ต้องไม่กลายเป็นคำสั่ง',
        location: 'หอเก็บความจริง', mood: '"ความรู้ที่ดีควรทำให้คนมองเห็นทางเลือก ไม่ใช่ทำให้เหลือทางเดียว"',
        hint: 'ผลึกดารากำลังทดสอบว่ามูน่าจะแบ่งปันความรู้โดยไม่ครอบงำใครได้หรือไม่',
        paragraphs: ['ผลึกดาราแสดงภาพอนาคตหลายแบบพร้อมกัน บางภาพสวยงาม บางภาพยากลำบาก และไม่มีภาพใดรับประกันว่าจะเกิดขึ้นแน่นอน','ผู้พิทักษ์ถามว่า "หากเจ้าสามารถทำให้ทุกคนเชื่อคำทำนายของเจ้าได้ เจ้าจะทำหรือไม่?"','มูน่ารู้ว่าหน้าที่ของโหรไม่ใช่ทำให้คนเชื่อ แต่คือช่วยให้คนตัดสินใจอย่างมีข้อมูลและเป็นอิสระ'],
        choices: [
          { label: 'เปิดเผยทุกความเป็นไปได้พร้อมบอกระดับความไม่แน่นอน', exp: 35, effects: { wisdom: 2, courage: 1, awareness: 2 }, log: 'ผลึกดาราส่องแสงเมื่อมูน่าเลือกความซื่อตรงเหนือความน่าเชื่อถือปลอมๆ', next: 'ch5_echo_choice' },
          { label: 'ให้ผู้คนเลือกเองว่าจะรับฟังคำทำนายในระดับใด', exp: 35, effects: { empathy: 2, courage: 1, awareness: 2, spirit: 8 }, log: 'ผู้พิทักษ์เห็นว่ามูน่าเคารพเสรีภาพของผู้รับฟัง', next: 'ch5_echo_choice' },
          { label: 'ปฏิเสธการใช้คำทำนายเพื่อบังคับหรือข่มขู่', exp: 35, effects: { courage: 2, wisdom: 1, awareness: 2, spirit: -2 }, log: 'มูน่าประกาศขอบเขตของพลังโหรอย่างชัดเจน', next: 'ch5_echo_choice' },
          { label: 'ยอมรับข้อจำกัดและชวนทุกคนร่วมตรวจสอบความจริง', exp: 35, effects: { wisdom: 1, empathy: 1, courage: 1, awareness: 3, spirit: 8 }, log: 'ผลึกดาราเปิดเผยแก่นแท้ของบททดสอบและส่องทางสู่คำตอบสุดท้าย', next: 'ch5_echo_choice' }
        ]
      },

      elder_truth_finale: {
        chapter:'บทสรุปรอบการเดินทาง • หอดูดาวใต้แสงดาว',badge:'บทสรุปรอบการสุ่ม',
        title:'แผนที่ของเรา: สิ่งที่เลือกจะพาไป',location:'หอดูดาวใต้แสงดาว',
        mood:'"ปู่ไม่ได้อยากรู้ว่าหลานตอบเหมือนปู่ไหม แค่อยากเห็นว่าอะไรมีความหมายกับหลานในวันนี้"',
        hint:'เลือกความหมายที่มูน่าอยากพกติดตัวต่อไป หรือประกอบคำตอบในแบบของตัวเอง',
        paragraphs:[
          'เมื่อการเดินทางพามูน่ากลับมายังหอดูดาว ปู่โหรวางแผนที่เก่าลงข้างแผนที่ที่มูน่าวาดขึ้นระหว่างทาง เส้นทางทั้งสองไม่เหมือนกันทั้งหมด และนั่นก็ไม่ใช่ปัญหา',
          'ปู่โหราพูดว่า: **"หลานไม่จำเป็นต้องเข้าใจทุกอย่างในวันนี้ และไม่จำเป็นต้องเลือกเหมือนใครด้วย ความหมายของโหรกระต่ายอาจเปลี่ยนไปตามคนที่เดินทางกับมัน"**',
          'มูน่ามองเส้นทางที่ผ่านมาพร้อมความทรงจำของผู้คน เธอไม่ได้มีคำตอบสุดท้ายให้ทุกเรื่อง แต่มีสิทธิ์เลือกว่าจะพกอะไรไปต่อ และจะวาดแผนที่ของตัวเองอย่างไร'
        ],
        choices:[
          {label:'โหรกระต่ายคือผู้ใช้ความรู้เพื่อเปิดทางเลือก ไม่ใช่กำหนดชะตาแทนใคร',effects:{wisdom:2,starlight:2,awareness:2},log:'ปู่โหราพยักหน้า "ความรู้ที่ดีควรทำให้คนมองเห็นทางของตัวเอง"',next:'finale_resolve'},
          {label:'โหรกระต่ายคือผู้รับฟังความกลัวและอยู่เคียงข้างโดยไม่ตัดสิน',effects:{empathy:2,spirit:12,awareness:2},log:'ปู่โหรายิ้ม "บางครั้งการรับฟังอย่างจริงใจก็เป็นแสงนำทางแล้ว"',next:'finale_resolve'},
          {label:'โหรกระต่ายคือผู้กล้าพูดความจริงและรับผิดชอบต่อผลของคำพูด',effects:{courage:2,wisdom:1,awareness:2},log:'ปู่โหรากล่าว "ความกล้าที่แท้จริงต้องไม่หนีจากความรับผิดชอบ"',next:'finale_resolve'},
          {label:'โหรกระต่ายคือผู้ยอมรับว่าตนไม่รู้ทุกอย่าง และพร้อมเรียนรู้ไปกับผู้คน',effects:{wisdom:1,empathy:1,courage:1,spirit:8,awareness:3},log:'ปู่โหราหัวเราะเบาๆ "คนที่กล้ายอมรับว่าไม่รู้ ยังมีพื้นที่ให้เติบโตเสมอ"',next:'finale_resolve'},
          {label:'โหรกระต่ายคือผู้รักษาสมดุลระหว่างปัญญา เมตตา ความกล้า และการเคารพเสรีภาพ',effects:{wisdom:1,empathy:1,courage:1,spirit:10,starlight:2,awareness:3},log:'ปู่โหรวางมือลงบนไหล่มูน่า "นั่นแหละ คำตอบที่หลานสร้างขึ้นจากการเดินทางของตัวเอง"',next:'finale_resolve'}
        ]
      },
daily_rest:{chapter:'พักระหว่างวัน • เส้นทางยังดำเนินต่อ',badge:'พักประจำวัน',title:'คืนนี้พักก่อน แล้วพรุ่งนี้ค่อยเดินทางต่อ',location:'ค่ายพักใต้แสงดาว',mood:'"การพักไม่ใช่การถอยหลัง แต่เป็นส่วนหนึ่งของการเดินทาง"',hint:'บทถัดไปจะเปิดอีกครั้งเมื่อถึงวันใหม่',paragraphs:['มูน่ากางเต็นท์เล็กๆ ใต้ท้องฟ้าและทบทวนสิ่งที่ได้เรียนรู้ วันนี้เดินทางผ่านเนื้อเรื่องหลักครบ 2 บทแล้ว','กลับมาในวันถัดไปเพื่อเดินทางต่อ ความคืบหน้า EXP และ Skill Tree จะยังคงอยู่ในเซฟเกม'],choices:[]}
    };


    Object.assign(SCENES, {
      ch6_threshold: {
        chapter: 'บทที่ 6 • ประตูแห่งการเติบโต',
        badge: 'บทที่ 6',
        title: 'สิ่งที่รู้ยังไม่เท่ากับสิ่งที่เลือก',
        location: 'ลานประตูดารา',
        mood: '"หลานเดินทางมาถึงจุดที่ความเข้าใจต้องกลายเป็นการกระทำแล้วนะ"',
        hint: 'บทนี้เป็นจุดเปลี่ยนก่อนออกเดินทางค้นพบผู้คนและเหตุการณ์ทั้งหมด',
        paragraphs: [
          'หลังผ่านหุบเขาเสียงสะท้อน มูน่าพบประตูดาราที่ไม่ยอมเปิดด้วยพลังหรือคำทำนายใดๆ',
          'บนประตูมีข้อความของปู่โหรา: "ความรู้จะมีความหมายก็ต่อเมื่อหลานเลือกใช้มันอย่างรับผิดชอบ"',
          'ก่อนก้าวต่อไป มูน่าต้องเลือกว่าจะยึดถือบทเรียนใดเป็นเข็มทิศในการเดินทางครั้งถัดไป'
        ],
        choices: [
          { label: 'ใช้ปัญญาเพื่อแยกข้อเท็จจริงออกจากความกลัว', effects: { wisdom: 2, starlight: 2, awareness: 2 }, log: 'มูน่าเลือกให้ความจริงนำทาง โดยไม่ปล่อยให้ความกลัวตัดสินแทน', next: 'journey_loop_start' },
          { label: 'ใช้เมตตารับฟังโดยไม่รับภาระชีวิตของทุกคนมาเป็นของตน', effects: { empathy: 2, spirit: 12, awareness: 2 }, log: 'มูน่าเข้าใจว่าการอยู่ข้างใครสักคนไม่จำเป็นต้องแบกทุกอย่างแทนเขา', next: 'journey_loop_start' },
          { label: 'ใช้ความกล้าลงมือ แม้ยังไม่เห็นคำตอบทั้งหมด', effects: { courage: 2, starlight: 1, awareness: 1 }, log: 'มูน่าก้าวต่อไปโดยยอมรับว่าความไม่แน่นอนเป็นส่วนหนึ่งของการเติบโต', next: 'journey_loop_start' },
          { label: 'ใช้ทักษะทั้งสี่สายอย่างสมดุล', effects: { wisdom: 1, empathy: 1, courage: 1, spirit: 6, awareness: 2 }, log: 'มูน่าไม่เลือกให้แสงด้านใดด้านหนึ่งกลบอีกด้าน', next: 'journey_loop_start' },
          { label: 'ยอมรับว่าตนยังเรียนรู้ได้อีก และเปิดใจต่อสิ่งที่กำลังจะพบ', effects: { wisdom: 1, empathy: 1, courage: 1, spirit: 10, awareness: 3 }, log: 'ประตูดาราเปิดออกเมื่อมูน่ายอมรับว่าการเรียนรู้ไม่มีวันสิ้นสุด', next: 'journey_loop_start' }
        ]
      }
    });

    const RANDOM_ENCOUNTERS = {
      enc_fox_artist: {
        chapter: 'เหตุการณ์สุ่มระหว่างทาง • โหรกระต่ายส่องใจ',
        badge: '✨ อีเวนต์สุ่มเจอเพื่อน',
        title: 'จิ้งจอกสายอาร์ตที่ลืมสีโปรดของตัวเอง',
        location: 'ศาลาพักริมทาง',
        mood: '"ทำตามเทรนด์มากไป จนลืมไปแล้วว่าจริงๆ เราชอบอะไร..."',
        hint: 'ใช้ศาสตร์โหรกระต่ายถามถึงสิ่งที่ทำให้เขาแฮปปี้ตอนไม่มีใครมอง',
        paragraphs: [
          'จิ้งจอกหนุ่มนั่งเหม่อมองเฟรมผ้าใบ "ใครๆ ก็ชมงานที่ฉันวาดตามกระแส แต่ทำไมยิ่งวาด... ฉันยิ่งไม่รู้ว่าตัวเองเป็นใคร"',
          'มูน่าเปิด **เข็มทิศดารา** ส่องแสงจันทร์ประจำตัวเขา แล้วชวนทั้งเขาและ **ตัวคุณ** ลองเช็กใจ:'
        ],
        choices: [
          {
            label: 'ถามด้วยศาสตร์ข้างขึ้นข้างแรม: "ลองวาดรูปที่ไม่ต้องลงโซเชียลดูสิ เวลาอยากเรียลกับตัวเอง คุณทำอะไร?"',
            effects: { wisdom: 2, courage: -1 , spirit: -4, starlight: 2, awareness: 1},
            playerInsight: {
              title: 'สายเรียลที่ให้ค่าความจริงใจ',
              text: 'คุณแคร์ความซื่อสัตย์ต่อความรู้สึกตัวเอง มากกว่ายอดไลก์หรือเสียงปรบมือจากภายนอก'
            },
            log: 'จิ้งจอกหนุ่มหยิบสีฟ้าครามที่แอบซ่อนไว้ขึ้นมาแต้มลงผ้าใบอย่างสบายใจ'
          },
          {
            label: 'ปลอบด้วยศาสตร์ดาวศุกร์: "ฟีลตันตอนนี้แค่รอให้คุณพัก เวลาเหนื่อย คุณใจดีกับตัวเองแค่ไหน?"',
            effects: { empathy: 2, wisdom: -1 , spirit: 8, starlight: -1, awareness: 1},
            playerInsight: {
              title: 'สายฮีลที่เข้าใจจังหวะพัก',
              text: 'คุณรู้ว่าช่วงเวลาที่หยุดนิ่งไม่ใช่ความล้มเหลว แต่เป็นเวลาชาร์จแบตให้หัวใจ'
            },
            log: 'จิ้งจอกหนุ่มถอนหายใจโล่งอก วางพู่กันลงแล้วนั่งดูท้องฟ้าข้างมูน่า'
          },
          {
            label: 'บิลด์ด้วยศาสตร์ดาวอังคาร: "ลองป้ายสีที่กลัวที่สุดลงไปเลย! มีอะไรที่อยากลองทำแต่ยังดองไว้อยู่ไหม?"',
            effects: { courage: 2, empathy: -1 , spirit: -5, starlight: 1, awareness: 1},
            playerInsight: {
              title: 'สายลุยกล้าลองของใหม่',
              text: 'คุณเชื่อว่าการลงมือทำทั้งที่ยังไม่เป๊ะ คือวิธีรู้จักตัวเองได้ดีที่สุด'
            },
            log: 'จิ้งจอกหนุ่มหัวเราะเบาๆ แล้วตวัดพู่กันอย่างอิสระเป็นครั้งแรกในรอบหลายปี'
          },
          {
            label: 'ชวนสังเกตจังหวะใจตัวเอง: "ตอนนี้ในหัวคุณมีเสียงกดดันจากข้างนอกดังกว่าเสียงตัวเองไหม?"',
            effects: { wisdom: 1, empathy: 1, courage: -1, spirit: 4, starlight: 1, awareness: 1 },
            playerInsight: {
              title: 'ผู้ฟังเสียงอินเนอร์ท่ามกลางเสียงรบกวน',
              text: 'คุณเริ่มจับสัญญาณได้ไวขึ้นว่าเวลาไหนกำลังคิดเพื่อตัวเอง และเวลาไหนกำลังคิดตามแรงกดดัน'
            },
            log: 'เพื่อนร่วมทางนิ่งคิดสักพัก ก่อนพยักหน้าช้าๆ เหมือนเพิ่งปลดล็อกความเข้าใจใหม่'
          },
          {
            label: 'ชวนเปลี่ยนมุมมองแบบชิลๆ: "ลองให้คะแนนความใจดีกับตัวเองวันนี้สักหน่อยไหม?"',
            effects: { empathy: 1, courage: 1, wisdom: -1, spirit: 9, starlight: -1, awareness: 1 },
            playerInsight: {
              title: 'ผู้ไม่ลืมให้กำลังใจตัวเอง',
              text: 'คุณเชื่อว่าความก้าวหน้าไม่ได้เกิดจากการกดดันตัวเองเสมอไป แต่เกิดจากการซัพพอร์ตใจตัวเองด้วย'
            },
            log: 'บรรยากาศตึงเครียดคลายลงทันที รอยยิ้มเล็กๆ กลับมาปรากฏบนใบหน้าของเขาอีกครั้ง'
          }
        ]
      },

      enc_owl_perfectionist: {
        chapter: 'เหตุการณ์สุ่มระหว่างทาง • โหรกระต่ายส่องใจ',
        badge: '✨ อีเวนต์สุ่มเจอเพื่อน',
        title: 'นกฮูกน้อยที่ติดลูปกลัวเลือกผิด',
        location: 'ทางแยกใต้ต้นโอ๊ก',
        mood: '"ความลังเลบางทีก็แปลว่าเราแคร์มากเกินไป..."',
        hint: 'ชี้ให้เห็นว่าแม้แต่ดวงดาวยังโคจรเป็นวงกลม ไม่ใช่เส้นตรง',
        paragraphs: [
          'นกฮูกสาวยืนถือแผนที่หลายใบตรงทางแยก "ฉันไม่กล้าเลือกทางไหนเลย กลัวเลือกผิดแล้วจะมานั่งเสียดายทีหลัง"',
          'มูน่ากาง **แผนที่ดาราจักร** ส่องลงบนทางแยก พร้อมชวนส่องลึกเข้าไปในใจ:'
        ],
        choices: [
          {
            label: 'อ่านวงโคจรดาว: "เธอไม่ได้ป๊อด แค่แคร์ผลลัพธ์มาก เวลาตัดสินใจเรื่องยาก คุณกลัวอะไรที่สุด?"',
            effects: { wisdom: 2, courage: -1 , spirit: -4, starlight: 2, awareness: 1},
            playerInsight: {
              title: 'นักอ่านใจที่เห็นเจตนาลึกซึ้ง',
              text: 'คุณมองเห็นว่าความลังเลจริงๆ แล้วเกิดจากความรับผิดชอบและความใส่ใจ'
            },
            log: 'นกฮูกสาวยิ้มบางๆ "จริงด้วย... ฉันแค่ไม่อยากทำให้ใครผิดหวัง"'
          },
          {
            label: 'จับมือปลอบ: "ไม่มีทางไหนที่เสียเปล่า ประสบการณ์จากทางที่เคยพลาดสอนอะไรคุณบ้าง?"',
            effects: { empathy: 2, wisdom: -1 , spirit: 8, starlight: -1, awareness: 1},
            playerInsight: {
              title: 'สายเปลี่ยนบทเรียนเป็นพลังบวก',
              text: 'คุณเห็นคุณค่าของทุกเส้นทางที่เคยเดิน แม้แต่ทางอ้อมก็ทำให้คุณอัปเลเวลขึ้น'
            },
            log: 'นกฮูกสาวกอดแผนที่ไว้แน่นขึ้นแล้วออกเดินไปทางทิศตะวันออกอย่างมั่นใจ'
          },
          {
            label: 'ชี้ดาวเหนือ: "ลองเดินไปก่อนสักสิบก้าว ถ้าไม่ใช่ค่อยเลี้ยวกลับ ตอนนี้พร้อมลองเสี่ยงเรื่องไหนไหม?"',
            effects: { courage: 2, empathy: -1 , spirit: -5, starlight: 1, awareness: 1},
            playerInsight: {
              title: 'นักเดินทางสายยืดหยุ่น',
              text: 'คุณไม่ยึดติดกับความเป๊ะ แต่กล้าลองผิดลองถูกและปรับแผนระหว่างทาง'
            },
            log: 'นกฮูกสาวกางปีกกระโดดขึ้นกิ่งไม้ด้วยแววตาสดใส'
          },
          {
            label: 'ชวนสังเกตจังหวะใจตัวเอง: "ตอนนี้ในหัวคุณมีเสียงกดดันจากข้างนอกดังกว่าเสียงตัวเองไหม?"',
            effects: { wisdom: 1, empathy: 1, courage: -1, spirit: 4, starlight: 1, awareness: 1 },
            playerInsight: {
              title: 'ผู้ฟังเสียงอินเนอร์ท่ามกลางเสียงรบกวน',
              text: 'คุณเริ่มจับสัญญาณได้ไวขึ้นว่าเวลาไหนกำลังคิดเพื่อตัวเอง และเวลาไหนกำลังคิดตามแรงกดดัน'
            },
            log: 'เพื่อนร่วมทางนิ่งคิดสักพัก ก่อนพยักหน้าช้าๆ เหมือนเพิ่งปลดล็อกความเข้าใจใหม่'
          },
          {
            label: 'ชวนเปลี่ยนมุมมองแบบชิลๆ: "ลองให้คะแนนความใจดีกับตัวเองวันนี้สักหน่อยไหม?"',
            effects: { empathy: 1, courage: 1, wisdom: -1, spirit: 9, starlight: -1, awareness: 1 },
            playerInsight: {
              title: 'ผู้ไม่ลืมให้กำลังใจตัวเอง',
              text: 'คุณเชื่อว่าความก้าวหน้าไม่ได้เกิดจากการกดดันตัวเองเสมอไป แต่เกิดจากการซัพพอร์ตใจตัวเองด้วย'
            },
            log: 'บรรยากาศตึงเครียดคลายลงทันที รอยยิ้มเล็กๆ กลับมาปรากฏบนใบหน้าของเขาอีกครั้ง'
          }
        ]
      },

      enc_deer_pleaser: {
        chapter: 'เหตุการณ์สุ่มระหว่างทาง • โหรกระต่ายส่องใจ',
        badge: '✨ อีเวนต์สุ่มเจอเพื่อน',
        title: 'กวางหนุ่มสาย People Pleaser ที่แบกทุกคนไว้',
        location: 'สะพานไม้ลำธารเงิน',
        mood: '"เทกแคร์คนอื่นเก่งมาก แต่ลืมเทกแคร์ใจตัวเองไปหรือเปล่า"',
        hint: 'ช่วยกวางหนุ่มแยกให้ออกระหว่างความใจดีกับการฝืนใจตัวเอง',
        paragraphs: [
          'กวางหนุ่มหอบของพะรุงพะรังเต็มตัว "ใครขออะไรฉันก็เซย์เยสหมด จนตอนนี้จำไม่ได้แล้วว่าตัวเองอยากทำอะไร"',
          'มูน่าใช้ **ตะเกียงแสงดาว** ส่องดูเงาของเขาในลำธารแล้วลองถาม:'
        ],
        choices: [
          {
            label: 'ชี้ดวงจันทร์: "ขนาดพระจันทร์ยังมีข้างแรมไว้พัก วันนี้คุณเผลอเซย์เยสเรื่องที่ไม่อยากทำไปกี่เรื่องแล้ว?"',
            effects: { empathy: 2, courage: -1 , spirit: 8, starlight: -1, awareness: 1},
            playerInsight: {
              title: 'สายตั้ง Boundary ให้หัวใจ',
              text: 'คุณรู้ว่าการรักษาแบตใจตัวเอง คือกุญแจที่จะช่วยคนอื่นต่อได้แบบไม่เบิร์นเอาต์'
            },
            log: 'กวางหนุ่มวางของหนักลงครึ่งนึง "ฉันคงต้องหัดพูดว่า ขอดูเวลาก่อน บ้างแล้วล่ะ"'
          },
          {
            label: 'ถามหาความต้องการลึกๆ: "ถ้าวันนี้ไม่มีใครทักมาขอให้ช่วยเลย คุณอยากใช้เวลา 1 ชั่วโมงนี้ทำอะไร?"',
            effects: { wisdom: 2, empathy: -1 , spirit: -4, starlight: 2, awareness: 1},
            playerInsight: {
              title: 'สายฟังเสียงอินเนอร์ตัวเอง',
              text: 'คุณแยกแยะความต้องการแท้จริงของตัวเอง ออกจากความคาดหวังของคนรอบข้างได้ชัด'
            },
            log: 'กวางหนุ่มหลับตาคิดสักพัก "ฉันอยากนั่งฟังเสียงน้ำไหลเงียบๆ แบบไม่ต้องรีบไปไหน..."'
          },
          {
            label: 'ชวนวางภาระที่เกินตัว: "ความรักไม่ได้วัดจากจำนวนงานที่แบก กล้าพอจะขอให้คนอื่นช่วยบ้างไหม?"',
            effects: { courage: 2, wisdom: -1 , spirit: -5, starlight: 1, awareness: 1},
            playerInsight: {
              title: 'สายกล้าขอความช่วยเหลือ',
              text: 'คุณรู้ว่าการยอมรับขีดจำกัดไม่ใช่ความอ่อนแอ แต่คือความไว้ใจในเพื่อนรอบข้าง'
            },
            log: 'กวางหนุ่มพยักหน้าอย่างเด็ดเดี่ยวแล้วแวะฝากของบางส่วนไว้ที่ศาลาชุมชน'
          },
          {
            label: 'ชวนสังเกตจังหวะใจตัวเอง: "ตอนนี้ในหัวคุณมีเสียงกดดันจากข้างนอกดังกว่าเสียงตัวเองไหม?"',
            effects: { wisdom: 1, empathy: 1, courage: -1, spirit: 4, starlight: 1, awareness: 1 },
            playerInsight: {
              title: 'ผู้ฟังเสียงอินเนอร์ท่ามกลางเสียงรบกวน',
              text: 'คุณเริ่มจับสัญญาณได้ไวขึ้นว่าเวลาไหนกำลังคิดเพื่อตัวเอง และเวลาไหนกำลังคิดตามแรงกดดัน'
            },
            log: 'เพื่อนร่วมทางนิ่งคิดสักพัก ก่อนพยักหน้าช้าๆ เหมือนเพิ่งปลดล็อกความเข้าใจใหม่'
          },
          {
            label: 'ชวนเปลี่ยนมุมมองแบบชิลๆ: "ลองให้คะแนนความใจดีกับตัวเองวันนี้สักหน่อยไหม?"',
            effects: { empathy: 1, courage: 1, wisdom: -1, spirit: 9, starlight: -1, awareness: 1 },
            playerInsight: {
              title: 'ผู้ไม่ลืมให้กำลังใจตัวเอง',
              text: 'คุณเชื่อว่าความก้าวหน้าไม่ได้เกิดจากการกดดันตัวเองเสมอไป แต่เกิดจากการซัพพอร์ตใจตัวเองด้วย'
            },
            log: 'บรรยากาศตึงเครียดคลายลงทันที รอยยิ้มเล็กๆ กลับมาปรากฏบนใบหน้าของเขาอีกครั้ง'
          }
        ]
      },

      enc_hedgehog_mask: {
        chapter: 'เหตุการณ์สุ่มระหว่างทาง • โหรกระต่ายส่องใจ',
        badge: '✨ อีเวนต์สุ่มเจอเพื่อน',
        title: 'เม่นน้อยกับเกราะหนามสายปิดกั้น',
        location: 'ลานหินชมดาว',
        mood: '"บางทีหนามแหลมก็ไม่ได้มีไว้ทำร้ายใคร แค่เอาไว้เซฟไม่ให้ตัวเองเจ็บ..."',
        hint: 'มองให้เห็นความอ่อนโยนที่ซ่อนอยู่ใต้ท่าทีตึงๆ',
        paragraphs: [
          'เม่นน้อยรีบพองขนหนามทันทีที่มูน่าเดินเข้ามา "ไม่ต้องเข้ามาใกล้! ฉันอยู่คนเดียวได้ ไม่เห็นต้องมีเพื่อนเลย"',
          'มูน่าเห็นแววตาเหงาๆ ของเขา เลยเปิด **โหราศาสตร์กลุ่มดาว** สะท้อนความจริงในใจ:'
        ],
        choices: [
          {
            label: 'พูดอย่างนุ่มนวล: "เกราะของคุณเซฟคุณได้ดีมาก... แต่ตอนนี้มันกำลังขวางความอบอุ่นอยู่หรือเปล่า?"',
            effects: { empathy: 2, courage: -1 , spirit: 8, starlight: -1, awareness: 1},
            playerInsight: {
              title: 'สายเข้าใจกำแพงในใจคน',
              text: 'คุณมองเห็นความกลัวเบื้องหลังความแข็งกร้าว และเลือกใช้ความอ่อนโยนเปิดใจ'
            },
            log: 'ขนหนามของเม่นน้อยค่อยๆ ลู่ลง เขายอมขยับมานั่งข้างกองไฟกับมูน่าเงียบๆ'
          },
          {
            label: 'อ่านดาวคู่แฝด: "อยู่คนเดียวแบบชิลๆ กับเหงาไม่เหมือนกันนะ ตอนอยู่คนเดียว คุณสงบหรือกำลังหลบใครอยู่?"',
            effects: { wisdom: 2, empathy: -1 , spirit: -4, starlight: 2, awareness: 1},
            playerInsight: {
              title: 'สายสังเกตอารมณ์ละเอียด',
              text: 'คุณแยกออกระหว่างการอยู่คนเดียวเพื่อชาร์จพลัง กับการถอยห่างเพราะกลัวผิดหวัง'
            },
            log: 'เม่นน้อยพึมพำเบาๆ "...ฉันแค่กลัวว่าถ้าสนิทกับใคร วันนึงเขาจะหายไป"'
          },
          {
            label: 'ยื่นขนมให้จากระยะเซฟโซน: "ลองก้าวออกมาแค่ครึ่งก้าว วันนี้คุณอยากลองเปิดใจให้ใครสักคนไหม?"',
            effects: { courage: 2, wisdom: -1 , spirit: -5, starlight: 1, awareness: 1},
            playerInsight: {
              title: 'สายเชื่อมใจทีละสเต็ป',
              text: 'คุณเข้าใจว่าความไว้ใจสร้างได้จากก้าวเล็กๆ ที่สม่ำเสมอ โดยไม่ต้องฝืน'
            },
            log: 'เม่นน้อยรับขนมไปพลางยิ้มนิดๆ "ขอบคุณนะ... โหรกระต่าย"'
          },
          {
            label: 'ชวนสังเกตจังหวะใจตัวเอง: "ตอนนี้ในหัวคุณมีเสียงกดดันจากข้างนอกดังกว่าเสียงตัวเองไหม?"',
            effects: { wisdom: 1, empathy: 1, courage: -1, spirit: 4, starlight: 1, awareness: 1 },
            playerInsight: {
              title: 'ผู้ฟังเสียงอินเนอร์ท่ามกลางเสียงรบกวน',
              text: 'คุณเริ่มจับสัญญาณได้ไวขึ้นว่าเวลาไหนกำลังคิดเพื่อตัวเอง และเวลาไหนกำลังคิดตามแรงกดดัน'
            },
            log: 'เพื่อนร่วมทางนิ่งคิดสักพัก ก่อนพยักหน้าช้าๆ เหมือนเพิ่งปลดล็อกความเข้าใจใหม่'
          },
          {
            label: 'ชวนเปลี่ยนมุมมองแบบชิลๆ: "ลองให้คะแนนความใจดีกับตัวเองวันนี้สักหน่อยไหม?"',
            effects: { empathy: 1, courage: 1, wisdom: -1, spirit: 9, starlight: -1, awareness: 1 },
            playerInsight: {
              title: 'ผู้ไม่ลืมให้กำลังใจตัวเอง',
              text: 'คุณเชื่อว่าความก้าวหน้าไม่ได้เกิดจากการกดดันตัวเองเสมอไป แต่เกิดจากการซัพพอร์ตใจตัวเองด้วย'
            },
            log: 'บรรยากาศตึงเครียดคลายลงทันที รอยยิ้มเล็กๆ กลับมาปรากฏบนใบหน้าของเขาอีกครั้ง'
          }
        ]
      },
      "enc_c1": {
            "chapter": "อีเวนต์สุ่มระหว่างทาง • โหรกระต่ายส่องใจ",
            "badge": "✨ อีเวนต์สุ่มเจอเพื่อน",
            "title": "กระรอกสายตุนของที่กลัวไม่เหลือ",
            "location": "ลานสนใต้แสงจันทร์",
            "mood": "\"กอดลูกโอ๊กไว้แน่นจนไม่กล้าแบ่งให้ใคร ทั้งที่ในใจอยากมีเพื่อน\"",
            "hint": "การยึดติดอาจมาจากความกลัวการสูญเสีย",
            "paragraphs": [
                  "ระหว่างทาง มูน่าพบกับ **กระรอกสายตุนของที่กลัวไม่เหลือ** ที่กำลังสับสนในตัวเอง (กอดลูกโอ๊กไว้แน่นจนไม่กล้าแบ่งให้ใคร ทั้งที่ในใจอยากมีเพื่อน)",
                  "มูน่าเปิดโหมดโหรกระต่าย ชวนทั้งเขาและ **ตัวคุณ** มาลองเช็กอินความรู้สึกข้างใน:"
            ],
            "choices": [
                  {
                        "label": "ถามด้วยศาสตร์ดาวเสาร์: \"คุณเก็บไว้เพราะอยากใช้ หรือกลัวว่าวันหนึ่งจะไม่มี?\"",
                        "effects": {
                              "wisdom": 2,
                              "empathy": -1
                        , "spirit": -4, "starlight": 2, "awareness": 1},
                        "playerInsight": {
                              "title": "ผู้รู้เท่าทันความกลัวการขาดแคลน",
                              "text": "คุณเริ่มแยกออกระหว่างความจำเป็นจริงกับความกังวลเกินเหตุ"
                        },
                        "log": "กระรอกสายตุนของที่กลัวไม่เหลือพยักหน้ารับฟังด้วยแววตาที่ดูโล่งและเข้าใจตัวเองมากขึ้น"
                  },
                  {
                        "label": "ปลอบด้วยศาสตร์ดาวศุกร์: \"ลองแบ่งสิ่งเล็กๆ ให้คนอื่นดูสิ คุณจะเห็นว่าตัวเองยังมีเหลือเฟือ\"",
                        "effects": {
                              "empathy": 2,
                              "courage": -1
                        , "spirit": 8, "starlight": -1, "awareness": 1},
                        "playerInsight": {
                              "title": "ผู้กล้าแบ่งปันจากความอุ่นใจ",
                              "text": "คุณพบว่าความมั่งคั่งทางใจเกิดจากการให้มากกว่าการกอดเก็บ"
                        },
                        "log": "กระรอกสายตุนของที่กลัวไม่เหลือพยักหน้ารับฟังด้วยแววตาที่ดูโล่งและเข้าใจตัวเองมากขึ้น"
                  },
                  {
                        "label": "ชวนลองวางของลงสักชิ้น: \"ลองเดินตัวเบาๆ สักสิบก้าวดูไหม?\"",
                        "effects": {
                              "courage": 2,
                              "wisdom": -1
                        , "spirit": -5, "starlight": 1, "awareness": 1},
                        "playerInsight": {
                              "title": "ผู้กล้าปล่อยวางภาระที่ไม่จำเป็น",
                              "text": "คุณกล้าที่จะลดสิ่งที่ถ่วงใจเพื่อให้ก้าวเดินได้คล่องตัวขึ้น"
                        },
                        "log": "กระรอกสายตุนของที่กลัวไม่เหลือพยักหน้ารับฟังด้วยแววตาที่ดูโล่งและเข้าใจตัวเองมากขึ้น"
                  },
          {
            label: 'ชวนสังเกตจังหวะใจตัวเอง: "ตอนนี้ในหัวคุณมีเสียงกดดันจากข้างนอกดังกว่าเสียงตัวเองไหม?"',
            effects: { wisdom: 1, empathy: 1, courage: -1, spirit: 4, starlight: 1, awareness: 1 },
            playerInsight: {
              title: 'ผู้ฟังเสียงอินเนอร์ท่ามกลางเสียงรบกวน',
              text: 'คุณเริ่มจับสัญญาณได้ไวขึ้นว่าเวลาไหนกำลังคิดเพื่อตัวเอง และเวลาไหนกำลังคิดตามแรงกดดัน'
            },
            log: 'เพื่อนร่วมทางนิ่งคิดสักพัก ก่อนพยักหน้าช้าๆ เหมือนเพิ่งปลดล็อกความเข้าใจใหม่'
          },
          {
            label: 'ชวนเปลี่ยนมุมมองแบบชิลๆ: "ลองให้คะแนนความใจดีกับตัวเองวันนี้สักหน่อยไหม?"',
            effects: { empathy: 1, courage: 1, wisdom: -1, spirit: 9, starlight: -1, awareness: 1 },
            playerInsight: {
              title: 'ผู้ไม่ลืมให้กำลังใจตัวเอง',
              text: 'คุณเชื่อว่าความก้าวหน้าไม่ได้เกิดจากการกดดันตัวเองเสมอไป แต่เกิดจากการซัพพอร์ตใจตัวเองด้วย'
            },
            log: 'บรรยากาศตึงเครียดคลายลงทันที รอยยิ้มเล็กๆ กลับมาปรากฏบนใบหน้าของเขาอีกครั้ง'
          }
            ]
      },
      "enc_c2": {
            "chapter": "อีเวนต์สุ่มระหว่างทาง • โหรกระต่ายส่องใจ",
            "badge": "✨ อีเวนต์สุ่มเจอเพื่อน",
            "title": "เต่าน้อยที่ชอบเอาตัวเองไปเทียบกับคนอื่น",
            "location": "ริมทางเดินกรวดขาว",
            "mood": "\"เดินช้าแต่มั่นคง กลับคิดว่าตัวเองไร้ค่าเพราะไม่เร็วเหมือนคนอื่น\"",
            "hint": "จังหวะชีวิตของแต่ละดวงดาวไม่เท่ากัน",
            "paragraphs": [
                  "ระหว่างทาง มูน่าพบกับ **เต่าน้อยที่ชอบเอาตัวเองไปเทียบกับคนอื่น** ที่กำลังสับสนในตัวเอง (เดินช้าแต่มั่นคง กลับคิดว่าตัวเองไร้ค่าเพราะไม่เร็วเหมือนคนอื่น)",
                  "มูน่าเปิดโหมดโหรกระต่าย ชวนทั้งเขาและ **ตัวคุณ** มาลองเช็กอินความรู้สึกข้างใน:"
            ],
            "choices": [
                  {
                        "label": "ชี้วงโคจรดาวพฤหัส: \"ดาวแต่ละดวงหมุนด้วยความเร็วต่างกัน คุณรีบไปเพื่อใครอยู่หรือเปล่า?\"",
                        "effects": {
                              "wisdom": 2,
                              "courage": -1
                        , "spirit": -4, "starlight": 2, "awareness": 1},
                        "playerInsight": {
                              "title": "ผู้เคารพจังหวะชีวิตของตัวเอง",
                              "text": "คุณเลิกเปรียบเทียบความเร็วกับผู้อื่นและหันมาดูเส้นทางของตน"
                        },
                        "log": "เต่าน้อยที่ชอบเอาตัวเองไปเทียบกับคนอื่นพยักหน้ารับฟังด้วยแววตาที่ดูโล่งและเข้าใจตัวเองมากขึ้น"
                  },
                  {
                        "label": "เดินเคียงข้างช้าๆ: \"ความละเอียดอ่อนของคนที่เดินช้ามักเห็นดอกไม้ที่คนวิ่งมองข้ามนะ\"",
                        "effects": {
                              "empathy": 2,
                              "wisdom": -1
                        , "spirit": 8, "starlight": -1, "awareness": 1},
                        "playerInsight": {
                              "title": "ผู้เห็นคุณค่าในความละเมียดละไม",
                              "text": "คุณชื่นชมข้อดีในความใจเย็นของตัวเองมากขึ้น"
                        },
                        "log": "เต่าน้อยที่ชอบเอาตัวเองไปเทียบกับคนอื่นพยักหน้ารับฟังด้วยแววตาที่ดูโล่งและเข้าใจตัวเองมากขึ้น"
                  },
                  {
                        "label": "ท้าทายเบาๆ: \"ลองกำหนดเส้นชัยของตัวเองโดยไม่มองนาฬิกาคนอื่นดูสิ\"",
                        "effects": {
                              "courage": 2,
                              "empathy": -1
                        , "spirit": -5, "starlight": 1, "awareness": 1},
                        "playerInsight": {
                              "title": "ผู้กำหนดมาตรฐานของตนเอง",
                              "text": "คุณกล้าที่จะตั้งเป้าหมายที่เหมาะกับจังหวะหัวใจตัวเอง"
                        },
                        "log": "เต่าน้อยที่ชอบเอาตัวเองไปเทียบกับคนอื่นพยักหน้ารับฟังด้วยแววตาที่ดูโล่งและเข้าใจตัวเองมากขึ้น"
                  },
          {
            label: 'ชวนสังเกตจังหวะใจตัวเอง: "ตอนนี้ในหัวคุณมีเสียงกดดันจากข้างนอกดังกว่าเสียงตัวเองไหม?"',
            effects: { wisdom: 1, empathy: 1, courage: -1, spirit: 4, starlight: 1, awareness: 1 },
            playerInsight: {
              title: 'ผู้ฟังเสียงอินเนอร์ท่ามกลางเสียงรบกวน',
              text: 'คุณเริ่มจับสัญญาณได้ไวขึ้นว่าเวลาไหนกำลังคิดเพื่อตัวเอง และเวลาไหนกำลังคิดตามแรงกดดัน'
            },
            log: 'เพื่อนร่วมทางนิ่งคิดสักพัก ก่อนพยักหน้าช้าๆ เหมือนเพิ่งปลดล็อกความเข้าใจใหม่'
          },
          {
            label: 'ชวนเปลี่ยนมุมมองแบบชิลๆ: "ลองให้คะแนนความใจดีกับตัวเองวันนี้สักหน่อยไหม?"',
            effects: { empathy: 1, courage: 1, wisdom: -1, spirit: 9, starlight: -1, awareness: 1 },
            playerInsight: {
              title: 'ผู้ไม่ลืมให้กำลังใจตัวเอง',
              text: 'คุณเชื่อว่าความก้าวหน้าไม่ได้เกิดจากการกดดันตัวเองเสมอไป แต่เกิดจากการซัพพอร์ตใจตัวเองด้วย'
            },
            log: 'บรรยากาศตึงเครียดคลายลงทันที รอยยิ้มเล็กๆ กลับมาปรากฏบนใบหน้าของเขาอีกครั้ง'
          }
            ]
      },
      "enc_c3": {
            "chapter": "อีเวนต์สุ่มระหว่างทาง • โหรกระต่ายส่องใจ",
            "badge": "✨ อีเวนต์สุ่มเจอเพื่อน",
            "title": "นกขมิ้นที่ก๊อปสไตล์คนอื่นจนลืมเสียงตัวเอง",
            "location": "กิ่งไม้ริมหุบเขา",
            "mood": "\"เลียนเสียงนกตัวอื่นจนไพเราะ แต่ไม่รู้ว่าเสียงจริงของตัวเองเป็นแบบไหน\"",
            "hint": "เสียงที่แท้จริงไม่ต้องสมบูรณ์แบบ",
            "paragraphs": [
                  "ระหว่างทาง มูน่าพบกับ **นกขมิ้นที่ก๊อปสไตล์คนอื่นจนลืมเสียงตัวเอง** ที่กำลังสับสนในตัวเอง (เลียนเสียงนกตัวอื่นจนไพเราะ แต่ไม่รู้ว่าเสียงจริงของตัวเองเป็นแบบไหน)",
                  "มูน่าเปิดโหมดโหรกระต่าย ชวนทั้งเขาและ **ตัวคุณ** มาลองเช็กอินความรู้สึกข้างใน:"
            ],
            "choices": [
                  {
                        "label": "ให้ฟังเสียงสะท้อนในหุบเขา: \"ลองฮัมเพลงตอนไม่มีใครฟังดูสิ เสียงนั้นแหละคือคุณ\"",
                        "effects": {
                              "wisdom": 2,
                              "empathy": -1
                        , "spirit": -4, "starlight": 2, "awareness": 1},
                        "playerInsight": {
                              "title": "ผู้ค้นพบเอกลักษณ์เฉพาะตัว",
                              "text": "คุณกล้าที่จะปล่อยวางการเลียนแบบและฟังเสียงแท้จริงในใจ"
                        },
                        "log": "นกขมิ้นที่ก๊อปสไตล์คนอื่นจนลืมเสียงตัวเองพยักหน้ารับฟังด้วยแววตาที่ดูโล่งและเข้าใจตัวเองมากขึ้น"
                  },
                  {
                        "label": "ยิ้มรับฟังอย่างตั้งใจ: \"เสียงเพี้ยนๆ ที่จริงใจ ฟังแล้วอบอุ่นกว่าเสียงที่ปรุงแต่งอีกนะ\"",
                        "effects": {
                              "empathy": 2,
                              "wisdom": -1
                        , "spirit": 8, "starlight": -1, "awareness": 1},
                        "playerInsight": {
                              "title": "ผู้ยอมรับความไม่สมบูรณ์แบบ",
                              "text": "คุณเปิดใจรับตัวตนดิบๆ ของตัวเองโดยไม่ตัดสิน"
                        },
                        "log": "นกขมิ้นที่ก๊อปสไตล์คนอื่นจนลืมเสียงตัวเองพยักหน้ารับฟังด้วยแววตาที่ดูโล่งและเข้าใจตัวเองมากขึ้น"
                  },
                  {
                        "label": "ชวนร้องออกมาดังๆ: \"ลองเปล่งเสียงแรกที่นึกออกตอนนี้เลย!\"",
                        "effects": {
                              "courage": 2,
                              "empathy": -1
                        , "spirit": -5, "starlight": 1, "awareness": 1},
                        "playerInsight": {
                              "title": "ผู้กล้าแสดงตัวตนอย่างเปิดเผย",
                              "text": "คุณกล้าที่จะแสดงความคิดเห็นของตัวเองแม้จะไม่เหมือนใคร"
                        },
                        "log": "นกขมิ้นที่ก๊อปสไตล์คนอื่นจนลืมเสียงตัวเองพยักหน้ารับฟังด้วยแววตาที่ดูโล่งและเข้าใจตัวเองมากขึ้น"
                  },
          {
            label: 'ชวนสังเกตจังหวะใจตัวเอง: "ตอนนี้ในหัวคุณมีเสียงกดดันจากข้างนอกดังกว่าเสียงตัวเองไหม?"',
            effects: { wisdom: 1, empathy: 1, courage: -1, spirit: 4, starlight: 1, awareness: 1 },
            playerInsight: {
              title: 'ผู้ฟังเสียงอินเนอร์ท่ามกลางเสียงรบกวน',
              text: 'คุณเริ่มจับสัญญาณได้ไวขึ้นว่าเวลาไหนกำลังคิดเพื่อตัวเอง และเวลาไหนกำลังคิดตามแรงกดดัน'
            },
            log: 'เพื่อนร่วมทางนิ่งคิดสักพัก ก่อนพยักหน้าช้าๆ เหมือนเพิ่งปลดล็อกความเข้าใจใหม่'
          },
          {
            label: 'ชวนเปลี่ยนมุมมองแบบชิลๆ: "ลองให้คะแนนความใจดีกับตัวเองวันนี้สักหน่อยไหม?"',
            effects: { empathy: 1, courage: 1, wisdom: -1, spirit: 9, starlight: -1, awareness: 1 },
            playerInsight: {
              title: 'ผู้ไม่ลืมให้กำลังใจตัวเอง',
              text: 'คุณเชื่อว่าความก้าวหน้าไม่ได้เกิดจากการกดดันตัวเองเสมอไป แต่เกิดจากการซัพพอร์ตใจตัวเองด้วย'
            },
            log: 'บรรยากาศตึงเครียดคลายลงทันที รอยยิ้มเล็กๆ กลับมาปรากฏบนใบหน้าของเขาอีกครั้ง'
          }
            ]
      },
      "enc_c4": {
            "chapter": "อีเวนต์สุ่มระหว่างทาง • โหรกระต่ายส่องใจ",
            "badge": "✨ อีเวนต์สุ่มเจอเพื่อน",
            "title": "หมาป่าสายอินดี้ที่กลัวการผูกพัน",
            "location": "แคมป์ไฟร้าง",
            "mood": "\"ย้ายที่อยู่ตลอดเวลาเพราะเชื่อว่าความผูกพันจะทำให้เจ็บปวด\"",
            "hint": "ความอิสระกับความโดดเดี่ยวมีเส้นบางๆ กั้นอยู่",
            "paragraphs": [
                  "ระหว่างทาง มูน่าพบกับ **หมาป่าสายอินดี้ที่กลัวการผูกพัน** ที่กำลังสับสนในตัวเอง (ย้ายที่อยู่ตลอดเวลาเพราะเชื่อว่าความผูกพันจะทำให้เจ็บปวด)",
                  "มูน่าเปิดโหมดโหรกระต่าย ชวนทั้งเขาและ **ตัวคุณ** มาลองเช็กอินความรู้สึกข้างใน:"
            ],
            "choices": [
                  {
                        "label": "อ่านแผนที่ดาวคู่: \"คุณหนีจากความเจ็บปวด หรือกำลังหนีจากความอบอุ่นกันแน่?\"",
                        "effects": {
                              "wisdom": 2,
                              "courage": -1
                        , "spirit": -4, "starlight": 2, "awareness": 1},
                        "playerInsight": {
                              "title": "ผู้มองทะลุเหตุผลของการหลีกหนี",
                              "text": "คุณแยกแยะได้ระหว่างรักอิสระกับความกลัวการสูญเสีย"
                        },
                        "log": "หมาป่าสายอินดี้ที่กลัวการผูกพันพยักหน้ารับฟังด้วยแววตาที่ดูโล่งและเข้าใจตัวเองมากขึ้น"
                  },
                  {
                        "label": "นั่งผิงไฟเป็นเพื่อน: \"การแวะพักใจกับใครสักคน ไม่ได้แปลว่าคุณจะเสียอิสรภาพนะ\"",
                        "effects": {
                              "empathy": 2,
                              "wisdom": -1
                        , "spirit": 8, "starlight": -1, "awareness": 1},
                        "playerInsight": {
                              "title": "ผู้เปิดพื้นที่ให้ความไว้ใจ",
                              "text": "คุณเก็ตว่าความสัมพันธ์ที่ดีช่วยเสริมพลังให้อิสรภาพ"
                        },
                        "log": "หมาป่าสายอินดี้ที่กลัวการผูกพันพยักหน้ารับฟังด้วยแววตาที่ดูโล่งและเข้าใจตัวเองมากขึ้น"
                  },
                  {
                        "label": "ชวนปักหลักสักคืน: \"ลองอยู่ที่เดิมนานกว่าที่เคยสักวันดูไหม?\"",
                        "effects": {
                              "courage": 2,
                              "empathy": -1
                        , "spirit": -5, "starlight": 1, "awareness": 1},
                        "playerInsight": {
                              "title": "ผู้กล้าลองสร้างรากฐาน",
                              "text": "คุณกล้าที่จะทดลองเปิดใจให้ความคุ้นเคยใหม่ๆ"
                        },
                        "log": "หมาป่าสายอินดี้ที่กลัวการผูกพันพยักหน้ารับฟังด้วยแววตาที่ดูโล่งและเข้าใจตัวเองมากขึ้น"
                  },
          {
            label: 'ชวนสังเกตจังหวะใจตัวเอง: "ตอนนี้ในหัวคุณมีเสียงกดดันจากข้างนอกดังกว่าเสียงตัวเองไหม?"',
            effects: { wisdom: 1, empathy: 1, courage: -1, spirit: 4, starlight: 1, awareness: 1 },
            playerInsight: {
              title: 'ผู้ฟังเสียงอินเนอร์ท่ามกลางเสียงรบกวน',
              text: 'คุณเริ่มจับสัญญาณได้ไวขึ้นว่าเวลาไหนกำลังคิดเพื่อตัวเอง และเวลาไหนกำลังคิดตามแรงกดดัน'
            },
            log: 'เพื่อนร่วมทางนิ่งคิดสักพัก ก่อนพยักหน้าช้าๆ เหมือนเพิ่งปลดล็อกความเข้าใจใหม่'
          },
          {
            label: 'ชวนเปลี่ยนมุมมองแบบชิลๆ: "ลองให้คะแนนความใจดีกับตัวเองวันนี้สักหน่อยไหม?"',
            effects: { empathy: 1, courage: 1, wisdom: -1, spirit: 9, starlight: -1, awareness: 1 },
            playerInsight: {
              title: 'ผู้ไม่ลืมให้กำลังใจตัวเอง',
              text: 'คุณเชื่อว่าความก้าวหน้าไม่ได้เกิดจากการกดดันตัวเองเสมอไป แต่เกิดจากการซัพพอร์ตใจตัวเองด้วย'
            },
            log: 'บรรยากาศตึงเครียดคลายลงทันที รอยยิ้มเล็กๆ กลับมาปรากฏบนใบหน้าของเขาอีกครั้ง'
          }
            ]
      },
      "enc_c5": {
            "chapter": "อีเวนต์สุ่มระหว่างทาง • โหรกระต่ายส่องใจ",
            "badge": "✨ อีเวนต์สุ่มเจอเพื่อน",
            "title": "ผึ้งสายบ้างานที่ติดลูปเบิร์นเอาต์",
            "location": "ทุ่งดอกไม้ป่า",
            "mood": "\"ทำงานหนักไม่หยุดเพราะคิดว่าคุณค่าของตัวเองอยู่ที่ผลผลิตเท่านั้น\"",
            "hint": "คุณค่าของชีวิตไม่ได้วัดจากงานที่ทำ",
            "paragraphs": [
                  "ระหว่างทาง มูน่าพบกับ **ผึ้งสายบ้างานที่ติดลูปเบิร์นเอาต์** ที่กำลังสับสนในตัวเอง (ทำงานหนักไม่หยุดเพราะคิดว่าคุณค่าของตัวเองอยู่ที่ผลผลิตเท่านั้น)",
                  "มูน่าเปิดโหมดโหรกระต่าย ชวนทั้งเขาและ **ตัวคุณ** มาลองเช็กอินความรู้สึกข้างใน:"
            ],
            "choices": [
                  {
                        "label": "ชี้ฤดูกาลของดอกไม้: \"แม้แต่ทุ่งดอกไม้ยังมีฤดูผลัดใบ คุณให้เวลาตัวเองเบ่งบานบ้างไหม?\"",
                        "effects": {
                              "wisdom": 2,
                              "empathy": -1
                        , "spirit": -4, "starlight": 2, "awareness": 1},
                        "playerInsight": {
                              "title": "ผู้เข้าใจสมดุลของการสร้างสรรค์",
                              "text": "คุณรู้ว่าเวลาพักคือส่วนหนึ่งของความสำเร็จ"
                        },
                        "log": "ผึ้งสายบ้างานที่ติดลูปเบิร์นเอาต์พยักหน้ารับฟังด้วยแววตาที่ดูโล่งและเข้าใจตัวเองมากขึ้น"
                  },
                  {
                        "label": "ชงน้ำหวานอุ่นๆ ให้: \"ต่อให้วันนี้คุณไม่ได้ทำอะไรเลย คุณก็ยังสมควรได้รับความรักนะ\"",
                        "effects": {
                              "empathy": 2,
                              "courage": -1
                        , "spirit": 8, "starlight": -1, "awareness": 1},
                        "playerInsight": {
                              "title": "ผู้แยกคุณค่าตัวตนออกจากผลงาน",
                              "text": "คุณใจดีกับตัวเองได้แม้ในวันที่ไม่ได้ทำอะไรเป็นชิ้นเป็นอัน"
                        },
                        "log": "ผึ้งสายบ้างานที่ติดลูปเบิร์นเอาต์พยักหน้ารับฟังด้วยแววตาที่ดูโล่งและเข้าใจตัวเองมากขึ้น"
                  },
                  {
                        "label": "ชวนวางตะกร้าลง: \"ลองปล่อยงานค้างไว้สักชั่วโมงแล้วดูว่าจะเกิดอะไรขึ้น\"",
                        "effects": {
                              "courage": 2,
                              "wisdom": -1
                        , "spirit": -5, "starlight": 1, "awareness": 1},
                        "playerInsight": {
                              "title": "ผู้กล้าท้าทายความเร่งรีบ",
                              "text": "คุณกล้าที่จะหยุดพักเพื่อพิสูจน์ว่าโลกไม่ได้พังทลายลง"
                        },
                        "log": "ผึ้งสายบ้างานที่ติดลูปเบิร์นเอาต์พยักหน้ารับฟังด้วยแววตาที่ดูโล่งและเข้าใจตัวเองมากขึ้น"
                  },
          {
            label: 'ชวนสังเกตจังหวะใจตัวเอง: "ตอนนี้ในหัวคุณมีเสียงกดดันจากข้างนอกดังกว่าเสียงตัวเองไหม?"',
            effects: { wisdom: 1, empathy: 1, courage: -1, spirit: 4, starlight: 1, awareness: 1 },
            playerInsight: {
              title: 'ผู้ฟังเสียงอินเนอร์ท่ามกลางเสียงรบกวน',
              text: 'คุณเริ่มจับสัญญาณได้ไวขึ้นว่าเวลาไหนกำลังคิดเพื่อตัวเอง และเวลาไหนกำลังคิดตามแรงกดดัน'
            },
            log: 'เพื่อนร่วมทางนิ่งคิดสักพัก ก่อนพยักหน้าช้าๆ เหมือนเพิ่งปลดล็อกความเข้าใจใหม่'
          },
          {
            label: 'ชวนเปลี่ยนมุมมองแบบชิลๆ: "ลองให้คะแนนความใจดีกับตัวเองวันนี้สักหน่อยไหม?"',
            effects: { empathy: 1, courage: 1, wisdom: -1, spirit: 9, starlight: -1, awareness: 1 },
            playerInsight: {
              title: 'ผู้ไม่ลืมให้กำลังใจตัวเอง',
              text: 'คุณเชื่อว่าความก้าวหน้าไม่ได้เกิดจากการกดดันตัวเองเสมอไป แต่เกิดจากการซัพพอร์ตใจตัวเองด้วย'
            },
            log: 'บรรยากาศตึงเครียดคลายลงทันที รอยยิ้มเล็กๆ กลับมาปรากฏบนใบหน้าของเขาอีกครั้ง'
          }
            ]
      },
      "enc_c6": {
            "chapter": "อีเวนต์สุ่มระหว่างทาง • โหรกระต่ายส่องใจ",
            "badge": "✨ อีเวนต์สุ่มเจอเพื่อน",
            "title": "กวางมูสที่มูฟออนจากอดีตไม่ได้",
            "location": "หน้าผาหินเทา",
            "mood": "\"ไม่ยอมลืมความผิดพลาดเมื่อหลายปีก่อน จนไม่กล้าเริ่มสิ่งใหม่\"",
            "hint": "อดีตเป็นบทเรียน ไม่ใช่โซ่ตรวน",
            "paragraphs": [
                  "ระหว่างทาง มูน่าพบกับ **กวางมูสที่มูฟออนจากอดีตไม่ได้** ที่กำลังสับสนในตัวเอง (ไม่ยอมลืมความผิดพลาดเมื่อหลายปีก่อน จนไม่กล้าเริ่มสิ่งใหม่)",
                  "มูน่าเปิดโหมดโหรกระต่าย ชวนทั้งเขาและ **ตัวคุณ** มาลองเช็กอินความรู้สึกข้างใน:"
            ],
            "choices": [
                  {
                        "label": "ชี้ดาวตกที่ดับไปแล้ว: \"แสงดาวที่ดับไปแล้วไม่ควรบดบังดาวดวงใหม่คืนนี้นะ\"",
                        "effects": {
                              "wisdom": 2,
                              "courage": -1
                        , "spirit": -4, "starlight": 2, "awareness": 1},
                        "playerInsight": {
                              "title": "ผู้เรียนรู้จากอดีตโดยไม่ติดกับดัก",
                              "text": "คุณนำบทเรียนเก่ามาใช้โดยไม่ลงโทษตัวเองซ้ำๆ"
                        },
                        "log": "กวางมูสที่มูฟออนจากอดีตไม่ได้พยักหน้ารับฟังด้วยแววตาที่ดูโล่งและเข้าใจตัวเองมากขึ้น"
                  },
                  {
                        "label": "รับฟังเรื่องราวในอดีต: \"คุณในวันนั้นทำดีที่สุดเท่าที่รู้ในตอนนั้นแล้วล่ะ\"",
                        "effects": {
                              "empathy": 2,
                              "wisdom": -1
                        , "spirit": 8, "starlight": -1, "awareness": 1},
                        "playerInsight": {
                              "title": "ผู้ให้อภัยตัวเองในอดีต",
                              "text": "คุณโอบกอดตัวตนในอดีตด้วยความเข้าใจแทนการตำหนิ"
                        },
                        "log": "กวางมูสที่มูฟออนจากอดีตไม่ได้พยักหน้ารับฟังด้วยแววตาที่ดูโล่งและเข้าใจตัวเองมากขึ้น"
                  },
                  {
                        "label": "ชวนวางก้อนหินลงที่หน้าผา: \"กล้าทิ้งความรู้สึกผิดไว้ตรงนี้แล้วเดินต่อไหม?\"",
                        "effects": {
                              "courage": 2,
                              "empathy": -1
                        , "spirit": -5, "starlight": 1, "awareness": 1},
                        "playerInsight": {
                              "title": "ผู้กล้าเริ่มต้นบทใหม่",
                              "text": "คุณตัดสินใจก้าวออกจากเงาของความผิดพลาดเดิม"
                        },
                        "log": "กวางมูสที่มูฟออนจากอดีตไม่ได้พยักหน้ารับฟังด้วยแววตาที่ดูโล่งและเข้าใจตัวเองมากขึ้น"
                  },
          {
            label: 'ชวนสังเกตจังหวะใจตัวเอง: "ตอนนี้ในหัวคุณมีเสียงกดดันจากข้างนอกดังกว่าเสียงตัวเองไหม?"',
            effects: { wisdom: 1, empathy: 1, courage: -1, spirit: 4, starlight: 1, awareness: 1 },
            playerInsight: {
              title: 'ผู้ฟังเสียงอินเนอร์ท่ามกลางเสียงรบกวน',
              text: 'คุณเริ่มจับสัญญาณได้ไวขึ้นว่าเวลาไหนกำลังคิดเพื่อตัวเอง และเวลาไหนกำลังคิดตามแรงกดดัน'
            },
            log: 'เพื่อนร่วมทางนิ่งคิดสักพัก ก่อนพยักหน้าช้าๆ เหมือนเพิ่งปลดล็อกความเข้าใจใหม่'
          },
          {
            label: 'ชวนเปลี่ยนมุมมองแบบชิลๆ: "ลองให้คะแนนความใจดีกับตัวเองวันนี้สักหน่อยไหม?"',
            effects: { empathy: 1, courage: 1, wisdom: -1, spirit: 9, starlight: -1, awareness: 1 },
            playerInsight: {
              title: 'ผู้ไม่ลืมให้กำลังใจตัวเอง',
              text: 'คุณเชื่อว่าความก้าวหน้าไม่ได้เกิดจากการกดดันตัวเองเสมอไป แต่เกิดจากการซัพพอร์ตใจตัวเองด้วย'
            },
            log: 'บรรยากาศตึงเครียดคลายลงทันที รอยยิ้มเล็กๆ กลับมาปรากฏบนใบหน้าของเขาอีกครั้ง'
          }
            ]
      },
      "enc_c7": {
            "chapter": "อีเวนต์สุ่มระหว่างทาง • โหรกระต่ายส่องใจ",
            "badge": "✨ อีเวนต์สุ่มเจอเพื่อน",
            "title": "แมวป่าสายเหวี่ยงที่ซ่อนความเศร้าไว้",
            "location": "ตรอกหินในหมู่บ้าน",
            "mood": "\"แสดงความโกรธออกมาตลอดเวลา เพราะไม่รู้วิธีบอกความเสียใจ\"",
            "hint": "ความโกรธมักเป็นเกราะของความน้อยใจ",
            "paragraphs": [
                  "ระหว่างทาง มูน่าพบกับ **แมวป่าสายเหวี่ยงที่ซ่อนความเศร้าไว้** ที่กำลังสับสนในตัวเอง (แสดงความโกรธออกมาตลอดเวลา เพราะไม่รู้วิธีบอกความเสียใจ)",
                  "มูน่าเปิดโหมดโหรกระต่าย ชวนทั้งเขาและ **ตัวคุณ** มาลองเช็กอินความรู้สึกข้างใน:"
            ],
            "choices": [
                  {
                        "label": "อ่านดาวอังคารในมุมสงบ: \"ใต้ความหงุดหงิดนั้น คุณกำลังเสียใจเรื่องอะไรอยู่หรือเปล่า?\"",
                        "effects": {
                              "wisdom": 2,
                              "empathy": -1
                        , "spirit": -4, "starlight": 2, "awareness": 1},
                        "playerInsight": {
                              "title": "ผู้ถอดรหัสอารมณ์ที่ซ้อนอยู่",
                              "text": "คุณสังเกตเห็นความรู้สึกที่แท้จริงใต้ความโมโหของตัวเอง"
                        },
                        "log": "แมวป่าสายเหวี่ยงที่ซ่อนความเศร้าไว้พยักหน้ารับฟังด้วยแววตาที่ดูโล่งและเข้าใจตัวเองมากขึ้น"
                  },
                  {
                        "label": "ไม่ถือสาคำพูดร้ายๆ: \"ไม่ต้องเกร็งก็ได้นะ ตรงนี้ไม่มีใครตัดสินคุณ\"",
                        "effects": {
                              "empathy": 2,
                              "courage": -1
                        , "spirit": 8, "starlight": -1, "awareness": 1},
                        "playerInsight": {
                              "title": "ผู้รับมือความตึงเครียดด้วยความเมตตา",
                              "text": "คุณเลือกใช้ความสงบสยบความวุ่นวายทั้งภายนอกและภายใน"
                        },
                        "log": "แมวป่าสายเหวี่ยงที่ซ่อนความเศร้าไว้พยักหน้ารับฟังด้วยแววตาที่ดูโล่งและเข้าใจตัวเองมากขึ้น"
                  },
                  {
                        "label": "บอกตรงๆ อย่างสุภาพ: \"ลองพูดความรู้สึกจริงๆ ออกมาสักประโยคโดยไม่ใช้คำประชดดูไหม?\"",
                        "effects": {
                              "courage": 2,
                              "wisdom": -1
                        , "spirit": -5, "starlight": 1, "awareness": 1},
                        "playerInsight": {
                              "title": "ผู้สื่อสารความรู้สึกอย่างตรงไปตรงมา",
                              "text": "คุณกล้าที่จะพูดความต้องการของตัวเองอย่างซื่อตรง"
                        },
                        "log": "แมวป่าสายเหวี่ยงที่ซ่อนความเศร้าไว้พยักหน้ารับฟังด้วยแววตาที่ดูโล่งและเข้าใจตัวเองมากขึ้น"
                  },
          {
            label: 'ชวนสังเกตจังหวะใจตัวเอง: "ตอนนี้ในหัวคุณมีเสียงกดดันจากข้างนอกดังกว่าเสียงตัวเองไหม?"',
            effects: { wisdom: 1, empathy: 1, courage: -1, spirit: 4, starlight: 1, awareness: 1 },
            playerInsight: {
              title: 'ผู้ฟังเสียงอินเนอร์ท่ามกลางเสียงรบกวน',
              text: 'คุณเริ่มจับสัญญาณได้ไวขึ้นว่าเวลาไหนกำลังคิดเพื่อตัวเอง และเวลาไหนกำลังคิดตามแรงกดดัน'
            },
            log: 'เพื่อนร่วมทางนิ่งคิดสักพัก ก่อนพยักหน้าช้าๆ เหมือนเพิ่งปลดล็อกความเข้าใจใหม่'
          },
          {
            label: 'ชวนเปลี่ยนมุมมองแบบชิลๆ: "ลองให้คะแนนความใจดีกับตัวเองวันนี้สักหน่อยไหม?"',
            effects: { empathy: 1, courage: 1, wisdom: -1, spirit: 9, starlight: -1, awareness: 1 },
            playerInsight: {
              title: 'ผู้ไม่ลืมให้กำลังใจตัวเอง',
              text: 'คุณเชื่อว่าความก้าวหน้าไม่ได้เกิดจากการกดดันตัวเองเสมอไป แต่เกิดจากการซัพพอร์ตใจตัวเองด้วย'
            },
            log: 'บรรยากาศตึงเครียดคลายลงทันที รอยยิ้มเล็กๆ กลับมาปรากฏบนใบหน้าของเขาอีกครั้ง'
          }
            ]
      },
      "enc_c8": {
            "chapter": "อีเวนต์สุ่มระหว่างทาง • โหรกระต่ายส่องใจ",
            "badge": "✨ อีเวนต์สุ่มเจอเพื่อน",
            "title": "เป็ดน้อยที่ฝืนตัวเองให้เหมือนอินทรี",
            "location": "ริมบึงบัว",
            "mood": "\"พยายามทำสิ่งที่ฝืนธรรมชาติตัวเองจนบาดเจ็บ\"",
            "hint": "จุดแข็งที่แท้จริงอยู่ใกล้ตัวกว่าที่คิด",
            "paragraphs": [
                  "ระหว่างทาง มูน่าพบกับ **เป็ดน้อยที่ฝืนตัวเองให้เหมือนอินทรี** ที่กำลังสับสนในตัวเอง (พยายามทำสิ่งที่ฝืนธรรมชาติตัวเองจนบาดเจ็บ)",
                  "มูน่าเปิดโหมดโหรกระต่าย ชวนทั้งเขาและ **ตัวคุณ** มาลองเช็กอินความรู้สึกข้างใน:"
            ],
            "choices": [
                  {
                        "label": "เปรียบเทียบปีกและเท้า: \"คุณเก่งเรื่องว่ายน้ำและดำน้ำไม่ใช่หรือ ทำไมถึงอยากวัดค่าตัวเองบนฟ้าอย่างเดียว?\"",
                        "effects": {
                              "wisdom": 2,
                              "empathy": -1
                        , "spirit": -4, "starlight": 2, "awareness": 1},
                        "playerInsight": {
                              "title": "ผู้รู้จักจุดแข็งตามธรรมชาติ",
                              "text": "คุณเลิกฝืนเป็นคนอื่นและหันมาพัฒนาศักยภาพแท้จริง"
                        },
                        "log": "เป็ดน้อยที่ฝืนตัวเองให้เหมือนอินทรีพยักหน้ารับฟังด้วยแววตาที่ดูโล่งและเข้าใจตัวเองมากขึ้น"
                  },
                  {
                        "label": "ปลอบโยนข้างริมบึง: \"ความฝันเป็นสิ่งดี แต่รักร่างกายและหัวใจตัวเองด้วยนะ\"",
                        "effects": {
                              "empathy": 2,
                              "courage": -1
                        , "spirit": 8, "starlight": -1, "awareness": 1},
                        "playerInsight": {
                              "title": "ผู้ดูแลตัวเองอย่างอ่อนโยน",
                              "text": "คุณให้ความสำคัญกับความสุขระหว่างทางมากกว่าการฝืนทน"
                        },
                        "log": "เป็ดน้อยที่ฝืนตัวเองให้เหมือนอินทรีพยักหน้ารับฟังด้วยแววตาที่ดูโล่งและเข้าใจตัวเองมากขึ้น"
                  },
                  {
                        "label": "ชวนลองดำน้ำหาไข่มุก: \"ลองสำรวจโลกใต้น้ำในแบบของคุณดูไหม?\"",
                        "effects": {
                              "courage": 2,
                              "wisdom": -1
                        , "spirit": -5, "starlight": 1, "awareness": 1},
                        "playerInsight": {
                              "title": "ผู้กล้าภูมิใจในเส้นทางเฉพาะตัว",
                              "text": "คุณกล้าที่จะเลือกทางที่แตกต่างจากกระแสนิยม"
                        },
                        "log": "เป็ดน้อยที่ฝืนตัวเองให้เหมือนอินทรีพยักหน้ารับฟังด้วยแววตาที่ดูโล่งและเข้าใจตัวเองมากขึ้น"
                  },
          {
            label: 'ชวนสังเกตจังหวะใจตัวเอง: "ตอนนี้ในหัวคุณมีเสียงกดดันจากข้างนอกดังกว่าเสียงตัวเองไหม?"',
            effects: { wisdom: 1, empathy: 1, courage: -1, spirit: 4, starlight: 1, awareness: 1 },
            playerInsight: {
              title: 'ผู้ฟังเสียงอินเนอร์ท่ามกลางเสียงรบกวน',
              text: 'คุณเริ่มจับสัญญาณได้ไวขึ้นว่าเวลาไหนกำลังคิดเพื่อตัวเอง และเวลาไหนกำลังคิดตามแรงกดดัน'
            },
            log: 'เพื่อนร่วมทางนิ่งคิดสักพัก ก่อนพยักหน้าช้าๆ เหมือนเพิ่งปลดล็อกความเข้าใจใหม่'
          },
          {
            label: 'ชวนเปลี่ยนมุมมองแบบชิลๆ: "ลองให้คะแนนความใจดีกับตัวเองวันนี้สักหน่อยไหม?"',
            effects: { empathy: 1, courage: 1, wisdom: -1, spirit: 9, starlight: -1, awareness: 1 },
            playerInsight: {
              title: 'ผู้ไม่ลืมให้กำลังใจตัวเอง',
              text: 'คุณเชื่อว่าความก้าวหน้าไม่ได้เกิดจากการกดดันตัวเองเสมอไป แต่เกิดจากการซัพพอร์ตใจตัวเองด้วย'
            },
            log: 'บรรยากาศตึงเครียดคลายลงทันที รอยยิ้มเล็กๆ กลับมาปรากฏบนใบหน้าของเขาอีกครั้ง'
          }
            ]
      },
      "enc_c9": {
            "chapter": "อีเวนต์สุ่มระหว่างทาง • โหรกระต่ายส่องใจ",
            "badge": "✨ อีเวนต์สุ่มเจอเพื่อน",
            "title": "แรคคูนสายเป๊ะที่แพนิกเวลาแผนพัง",
            "location": "ป้ายบอกทางเก่า",
            "mood": "\"โกรธและตื่นตระหนกทุกครั้งที่แผนไม่เป็นไปตามที่คิด\"",
            "hint": "แผนการที่ดีต้องมีพื้นที่ให้ความยืดหยุ่น",
            "paragraphs": [
                  "ระหว่างทาง มูน่าพบกับ **แรคคูนสายเป๊ะที่แพนิกเวลาแผนพัง** ที่กำลังสับสนในตัวเอง (โกรธและตื่นตระหนกทุกครั้งที่แผนไม่เป็นไปตามที่คิด)",
                  "มูน่าเปิดโหมดโหรกระต่าย ชวนทั้งเขาและ **ตัวคุณ** มาลองเช็กอินความรู้สึกข้างใน:"
            ],
            "choices": [
                  {
                        "label": "ชี้กลุ่มดาวที่เคลื่อนตามฤดู: \"สิ่งที่แน่นอนที่สุดบนท้องฟ้าคือความเปลี่ยนแปลง\"",
                        "effects": {
                              "wisdom": 2,
                              "courage": -1
                        , "spirit": -4, "starlight": 2, "awareness": 1},
                        "playerInsight": {
                              "title": "ผู้เข้าใจธรรมชาติของความไม่แน่นอน",
                              "text": "คุณรับมือกับเหตุการณ์ไม่คาดฝันได้อย่างมีสติ"
                        },
                        "log": "แรคคูนสายเป๊ะที่แพนิกเวลาแผนพังพยักหน้ารับฟังด้วยแววตาที่ดูโล่งและเข้าใจตัวเองมากขึ้น"
                  },
                  {
                        "label": "ช่วยจัดของที่กระจัดกระจาย: \"แผนล่มไม่ได้แปลว่าเราล้มเหลวนะ ค่อยๆ ปรับกันใหม่ได้\"",
                        "effects": {
                              "empathy": 2,
                              "wisdom": -1
                        , "spirit": 8, "starlight": -1, "awareness": 1},
                        "playerInsight": {
                              "title": "ผู้ประคับประคองใจในยามแผนเปลี่ยน",
                              "text": "คุณไม่โทษตัวเองเมื่อสถานการณ์อยู่นอกเหนือการควบคุม"
                        },
                        "log": "แรคคูนสายเป๊ะที่แพนิกเวลาแผนพังพยักหน้ารับฟังด้วยแววตาที่ดูโล่งและเข้าใจตัวเองมากขึ้น"
                  },
                  {
                        "label": "ชวนเดินเข้าทางลัดใหม่: \"ลองทิ้งแผนเดิมหนึ่งวันแล้วตามลมไปดูไหม?\"",
                        "effects": {
                              "courage": 2,
                              "empathy": -1
                        , "spirit": -5, "starlight": 1, "awareness": 1},
                        "playerInsight": {
                              "title": "ผู้กล้าเปิดรับความบังเอิญ",
                              "text": "คุณสนุกกับการค้นพบสิ่งใหม่นอกตารางเวลา"
                        },
                        "log": "แรคคูนสายเป๊ะที่แพนิกเวลาแผนพังพยักหน้ารับฟังด้วยแววตาที่ดูโล่งและเข้าใจตัวเองมากขึ้น"
                  },
          {
            label: 'ชวนสังเกตจังหวะใจตัวเอง: "ตอนนี้ในหัวคุณมีเสียงกดดันจากข้างนอกดังกว่าเสียงตัวเองไหม?"',
            effects: { wisdom: 1, empathy: 1, courage: -1, spirit: 4, starlight: 1, awareness: 1 },
            playerInsight: {
              title: 'ผู้ฟังเสียงอินเนอร์ท่ามกลางเสียงรบกวน',
              text: 'คุณเริ่มจับสัญญาณได้ไวขึ้นว่าเวลาไหนกำลังคิดเพื่อตัวเอง และเวลาไหนกำลังคิดตามแรงกดดัน'
            },
            log: 'เพื่อนร่วมทางนิ่งคิดสักพัก ก่อนพยักหน้าช้าๆ เหมือนเพิ่งปลดล็อกความเข้าใจใหม่'
          },
          {
            label: 'ชวนเปลี่ยนมุมมองแบบชิลๆ: "ลองให้คะแนนความใจดีกับตัวเองวันนี้สักหน่อยไหม?"',
            effects: { empathy: 1, courage: 1, wisdom: -1, spirit: 9, starlight: -1, awareness: 1 },
            playerInsight: {
              title: 'ผู้ไม่ลืมให้กำลังใจตัวเอง',
              text: 'คุณเชื่อว่าความก้าวหน้าไม่ได้เกิดจากการกดดันตัวเองเสมอไป แต่เกิดจากการซัพพอร์ตใจตัวเองด้วย'
            },
            log: 'บรรยากาศตึงเครียดคลายลงทันที รอยยิ้มเล็กๆ กลับมาปรากฏบนใบหน้าของเขาอีกครั้ง'
          }
            ]
      },
      "enc_c10": {
            "chapter": "อีเวนต์สุ่มระหว่างทาง • โหรกระต่ายส่องใจ",
            "badge": "✨ อีเวนต์สุ่มเจอเพื่อน",
            "title": "หิ่งห้อยที่นอยด์ว่าแสงตัวเองไม่ปังเท่าคนอื่น",
            "location": "พุ่มไม้ริมลำธาร",
            "mood": "\"อิจฉาแสงพระจันทร์จนไม่เห็นคุณค่าแสงเล็กๆ ของตัวเอง\"",
            "hint": "แสงเล็กๆ ก็ส่องทางได้ในระยะใกล้",
            "paragraphs": [
                  "ระหว่างทาง มูน่าพบกับ **หิ่งห้อยที่นอยด์ว่าแสงตัวเองไม่ปังเท่าคนอื่น** ที่กำลังสับสนในตัวเอง (อิจฉาแสงพระจันทร์จนไม่เห็นคุณค่าแสงเล็กๆ ของตัวเอง)",
                  "มูน่าเปิดโหมดโหรกระต่าย ชวนทั้งเขาและ **ตัวคุณ** มาลองเช็กอินความรู้สึกข้างใน:"
            ],
            "choices": [
                  {
                        "label": "ชี้ระยะใกล้ไกลของแสง: \"พระจันทร์อยู่ไกลเกินกว่าจะส่องใต้ใบไม้ แต่แสงของคุณทำได้\"",
                        "effects": {
                              "wisdom": 2,
                              "empathy": -1
                        , "spirit": -4, "starlight": 2, "awareness": 1},
                        "playerInsight": {
                              "title": "ผู้เห็นคุณค่าของบทบาทเฉพาะจุด",
                              "text": "คุณรู้ตัวว่าตัวเองมีความสำคัญในพื้นที่ของตน"
                        },
                        "log": "หิ่งห้อยที่นอยด์ว่าแสงตัวเองไม่ปังเท่าคนอื่นพยักหน้ารับฟังด้วยแววตาที่ดูโล่งและเข้าใจตัวเองมากขึ้น"
                  },
                  {
                        "label": "ชื่นชมแสงสีทองนวล: \"แสงของคุณทำให้คนหลงทางในป่าอุ่นใจมากเลยนะ\"",
                        "effects": {
                              "empathy": 2,
                              "courage": -1
                        , "spirit": 8, "starlight": -1, "awareness": 1},
                        "playerInsight": {
                              "title": "ผู้ส่งต่อกำลังใจที่จับต้องได้",
                              "text": "คุณเห็นพลังของความใส่ใจเล็กๆ น้อยๆ"
                        },
                        "log": "หิ่งห้อยที่นอยด์ว่าแสงตัวเองไม่ปังเท่าคนอื่นพยักหน้ารับฟังด้วยแววตาที่ดูโล่งและเข้าใจตัวเองมากขึ้น"
                  },
                  {
                        "label": "ชวนบินนำทางข้ามลำธาร: \"ลองส่องนำทางให้มูน่าสักช่วงดูไหม?\"",
                        "effects": {
                              "courage": 2,
                              "wisdom": -1
                        , "spirit": -5, "starlight": 1, "awareness": 1},
                        "playerInsight": {
                              "title": "ผู้กล้าใช้ความสามารถที่มีอยู่จริง",
                              "text": "คุณลงมือช่วยผู้อื่นทันทีโดยไม่รอให้ตัวเองสมบูรณ์แบบ"
                        },
                        "log": "หิ่งห้อยที่นอยด์ว่าแสงตัวเองไม่ปังเท่าคนอื่นพยักหน้ารับฟังด้วยแววตาที่ดูโล่งและเข้าใจตัวเองมากขึ้น"
                  },
          {
            label: 'ชวนสังเกตจังหวะใจตัวเอง: "ตอนนี้ในหัวคุณมีเสียงกดดันจากข้างนอกดังกว่าเสียงตัวเองไหม?"',
            effects: { wisdom: 1, empathy: 1, courage: -1, spirit: 4, starlight: 1, awareness: 1 },
            playerInsight: {
              title: 'ผู้ฟังเสียงอินเนอร์ท่ามกลางเสียงรบกวน',
              text: 'คุณเริ่มจับสัญญาณได้ไวขึ้นว่าเวลาไหนกำลังคิดเพื่อตัวเอง และเวลาไหนกำลังคิดตามแรงกดดัน'
            },
            log: 'เพื่อนร่วมทางนิ่งคิดสักพัก ก่อนพยักหน้าช้าๆ เหมือนเพิ่งปลดล็อกความเข้าใจใหม่'
          },
          {
            label: 'ชวนเปลี่ยนมุมมองแบบชิลๆ: "ลองให้คะแนนความใจดีกับตัวเองวันนี้สักหน่อยไหม?"',
            effects: { empathy: 1, courage: 1, wisdom: -1, spirit: 9, starlight: -1, awareness: 1 },
            playerInsight: {
              title: 'ผู้ไม่ลืมให้กำลังใจตัวเอง',
              text: 'คุณเชื่อว่าความก้าวหน้าไม่ได้เกิดจากการกดดันตัวเองเสมอไป แต่เกิดจากการซัพพอร์ตใจตัวเองด้วย'
            },
            log: 'บรรยากาศตึงเครียดคลายลงทันที รอยยิ้มเล็กๆ กลับมาปรากฏบนใบหน้าของเขาอีกครั้ง'
          }
            ]
      },
      "enc_c11": {
            "chapter": "อีเวนต์สุ่มระหว่างทาง • โหรกระต่ายส่องใจ",
            "badge": "✨ อีเวนต์สุ่มเจอเพื่อน",
            "title": "ตุ่นสายเซฟโซนที่กลัวโลกสว่าง",
            "location": "ปากโพรงดิน",
            "mood": "\"คุ้นชินกับความมืดจนคิดว่าตัวเองไม่คู่ควรกับโลกสว่าง\"",
            "hint": "ความเคยชินไม่ใช่ข้อจำกัดตลอดไป",
            "paragraphs": [
                  "ระหว่างทาง มูน่าพบกับ **ตุ่นสายเซฟโซนที่กลัวโลกสว่าง** ที่กำลังสับสนในตัวเอง (คุ้นชินกับความมืดจนคิดว่าตัวเองไม่คู่ควรกับโลกสว่าง)",
                  "มูน่าเปิดโหมดโหรกระต่าย ชวนทั้งเขาและ **ตัวคุณ** มาลองเช็กอินความรู้สึกข้างใน:"
            ],
            "choices": [
                  {
                        "label": "อธิบายจังหวะกลางวันกลางคืน: \"ดวงตาปรับตัวได้เสมอ แค่ต้องให้เวลากับมัน\"",
                        "effects": {
                              "wisdom": 2,
                              "courage": -1
                        , "spirit": -4, "starlight": 2, "awareness": 1},
                        "playerInsight": {
                              "title": "ผู้เข้าใจกระบวนการปรับตัว",
                              "text": "คุณให้เวลาตัวเองในการเรียนรู้สิ่งแวดล้อมใหม่"
                        },
                        "log": "ตุ่นสายเซฟโซนที่กลัวโลกสว่างพยักหน้ารับฟังด้วยแววตาที่ดูโล่งและเข้าใจตัวเองมากขึ้น"
                  },
                  {
                        "label": "กางร่มบังแดดให้: \"ไม่ต้องรีบออกมาทั้งหมด แค่นั่งตรงปากโพรงรับลมอุ่นก่อนก็ได้\"",
                        "effects": {
                              "empathy": 2,
                              "wisdom": -1
                        , "spirit": 8, "starlight": -1, "awareness": 1},
                        "playerInsight": {
                              "title": "ผู้เคารพจังหวะการเปิดใจ",
                              "text": "คุณค่อยๆ ขยายพื้นที่ปลอดภัยของตัวเองอย่างนุ่มนวล"
                        },
                        "log": "ตุ่นสายเซฟโซนที่กลัวโลกสว่างพยักหน้ารับฟังด้วยแววตาที่ดูโล่งและเข้าใจตัวเองมากขึ้น"
                  },
                  {
                        "label": "ชวนสวมแว่นตากรองแสง: \"ลองก้าวออกมาสัมผัสหญ้าเขียวสักสองก้าวไหม?\"",
                        "effects": {
                              "courage": 2,
                              "empathy": -1
                        , "spirit": -5, "starlight": 1, "awareness": 1},
                        "playerInsight": {
                              "title": "ผู้กล้าทดลองออกจากความเคยชิน",
                              "text": "คุณกล้าที่จะลองประสบการณ์ใหม่แม้จะยังประหม่า"
                        },
                        "log": "ตุ่นสายเซฟโซนที่กลัวโลกสว่างพยักหน้ารับฟังด้วยแววตาที่ดูโล่งและเข้าใจตัวเองมากขึ้น"
                  },
          {
            label: 'ชวนสังเกตจังหวะใจตัวเอง: "ตอนนี้ในหัวคุณมีเสียงกดดันจากข้างนอกดังกว่าเสียงตัวเองไหม?"',
            effects: { wisdom: 1, empathy: 1, courage: -1, spirit: 4, starlight: 1, awareness: 1 },
            playerInsight: {
              title: 'ผู้ฟังเสียงอินเนอร์ท่ามกลางเสียงรบกวน',
              text: 'คุณเริ่มจับสัญญาณได้ไวขึ้นว่าเวลาไหนกำลังคิดเพื่อตัวเอง และเวลาไหนกำลังคิดตามแรงกดดัน'
            },
            log: 'เพื่อนร่วมทางนิ่งคิดสักพัก ก่อนพยักหน้าช้าๆ เหมือนเพิ่งปลดล็อกความเข้าใจใหม่'
          },
          {
            label: 'ชวนเปลี่ยนมุมมองแบบชิลๆ: "ลองให้คะแนนความใจดีกับตัวเองวันนี้สักหน่อยไหม?"',
            effects: { empathy: 1, courage: 1, wisdom: -1, spirit: 9, starlight: -1, awareness: 1 },
            playerInsight: {
              title: 'ผู้ไม่ลืมให้กำลังใจตัวเอง',
              text: 'คุณเชื่อว่าความก้าวหน้าไม่ได้เกิดจากการกดดันตัวเองเสมอไป แต่เกิดจากการซัพพอร์ตใจตัวเองด้วย'
            },
            log: 'บรรยากาศตึงเครียดคลายลงทันที รอยยิ้มเล็กๆ กลับมาปรากฏบนใบหน้าของเขาอีกครั้ง'
          }
            ]
      },
      "enc_c12": {
            "chapter": "อีเวนต์สุ่มระหว่างทาง • โหรกระต่ายส่องใจ",
            "badge": "✨ อีเวนต์สุ่มเจอเพื่อน",
            "title": "กบนักร้องที่นอยด์คอมเมนต์ลบ",
            "location": "ใบบัวกลางสระ",
            "mood": "\"หยุดร้องเพลงเพราะเคยได้ยินคนติเพียงครั้งเดียว\"",
            "hint": "เสียงวิจารณ์หนึ่งเสียงไม่ใช่ความจริงทั้งหมด",
            "paragraphs": [
                  "ระหว่างทาง มูน่าพบกับ **กบนักร้องที่นอยด์คอมเมนต์ลบ** ที่กำลังสับสนในตัวเอง (หยุดร้องเพลงเพราะเคยได้ยินคนติเพียงครั้งเดียว)",
                  "มูน่าเปิดโหมดโหรกระต่าย ชวนทั้งเขาและ **ตัวคุณ** มาลองเช็กอินความรู้สึกข้างใน:"
            ],
            "choices": [
                  {
                        "label": "แยกแยะคำติชม: \"คำวิจารณ์นั้นช่วยให้คุณเก่งขึ้น หรือแค่ทำให้คุณสงสัยตัวเอง?\"",
                        "effects": {
                              "wisdom": 2,
                              "empathy": -1
                        , "spirit": -4, "starlight": 2, "awareness": 1},
                        "playerInsight": {
                              "title": "ผู้คัดกรองความคิดเห็นอย่างมีสติ",
                              "text": "คุณแยกแยะระหว่างคำแนะนำที่เป็นประโยชน์กับอคติ"
                        },
                        "log": "กบนักร้องที่นอยด์คอมเมนต์ลบพยักหน้ารับฟังด้วยแววตาที่ดูโล่งและเข้าใจตัวเองมากขึ้น"
                  },
                  {
                        "label": "ปรบมือให้กำลังใจ: \"เสียงเพลงของคุณช่วยให้บึงนี้มีชีวิตชีวาขึ้นมากเลย\"",
                        "effects": {
                              "empathy": 2,
                              "courage": -1
                        , "spirit": 8, "starlight": -1, "awareness": 1},
                        "playerInsight": {
                              "title": "ผู้มองเห็นคนที่ชื่นชมอย่างจริงใจ",
                              "text": "คุณไม่ปล่อยให้คำติหนึ่งคำกลบเสียงชื่นชมนับสิบ"
                        },
                        "log": "กบนักร้องที่นอยด์คอมเมนต์ลบพยักหน้ารับฟังด้วยแววตาที่ดูโล่งและเข้าใจตัวเองมากขึ้น"
                  },
                  {
                        "label": "ชวนร้องเพลงใหม่ทันที: \"ร้องอีกสักท่อนให้มูน่าฟังหน่อยสิ!\"",
                        "effects": {
                              "courage": 2,
                              "wisdom": -1
                        , "spirit": -5, "starlight": 1, "awareness": 1},
                        "playerInsight": {
                              "title": "ผู้กล้ากลับมาลงมือทำหลังถูกวิจารณ์",
                              "text": "คุณไม่ยอมให้ความกลัวคำตัดสินมาหยุดสิ่งที่รัก"
                        },
                        "log": "กบนักร้องที่นอยด์คอมเมนต์ลบพยักหน้ารับฟังด้วยแววตาที่ดูโล่งและเข้าใจตัวเองมากขึ้น"
                  },
          {
            label: 'ชวนสังเกตจังหวะใจตัวเอง: "ตอนนี้ในหัวคุณมีเสียงกดดันจากข้างนอกดังกว่าเสียงตัวเองไหม?"',
            effects: { wisdom: 1, empathy: 1, courage: -1, spirit: 4, starlight: 1, awareness: 1 },
            playerInsight: {
              title: 'ผู้ฟังเสียงอินเนอร์ท่ามกลางเสียงรบกวน',
              text: 'คุณเริ่มจับสัญญาณได้ไวขึ้นว่าเวลาไหนกำลังคิดเพื่อตัวเอง และเวลาไหนกำลังคิดตามแรงกดดัน'
            },
            log: 'เพื่อนร่วมทางนิ่งคิดสักพัก ก่อนพยักหน้าช้าๆ เหมือนเพิ่งปลดล็อกความเข้าใจใหม่'
          },
          {
            label: 'ชวนเปลี่ยนมุมมองแบบชิลๆ: "ลองให้คะแนนความใจดีกับตัวเองวันนี้สักหน่อยไหม?"',
            effects: { empathy: 1, courage: 1, wisdom: -1, spirit: 9, starlight: -1, awareness: 1 },
            playerInsight: {
              title: 'ผู้ไม่ลืมให้กำลังใจตัวเอง',
              text: 'คุณเชื่อว่าความก้าวหน้าไม่ได้เกิดจากการกดดันตัวเองเสมอไป แต่เกิดจากการซัพพอร์ตใจตัวเองด้วย'
            },
            log: 'บรรยากาศตึงเครียดคลายลงทันที รอยยิ้มเล็กๆ กลับมาปรากฏบนใบหน้าของเขาอีกครั้ง'
          }
            ]
      },
      "enc_c13": {
            "chapter": "อีเวนต์สุ่มระหว่างทาง • โหรกระต่ายส่องใจ",
            "badge": "✨ อีเวนต์สุ่มเจอเพื่อน",
            "title": "ม้าลายที่สับสนตัวตนของตัวเอง",
            "location": "ทุ่งหญ้าสะวันนาจำลอง",
            "mood": "\"สงสัยว่าตัวเองเป็นม้าขาวลายดำหรือม้าดำลายขาว จนลืมวิ่งเล่น\"",
            "hint": "บางคำถามมีไว้ให้ใช้ชีวิต ไม่ใช่ให้คิดจนหยุดนิ่ง",
            "paragraphs": [
                  "ระหว่างทาง มูน่าพบกับ **ม้าลายที่สับสนตัวตนของตัวเอง** ที่กำลังสับสนในตัวเอง (สงสัยว่าตัวเองเป็นม้าขาวลายดำหรือม้าดำลายขาว จนลืมวิ่งเล่น)",
                  "มูน่าเปิดโหมดโหรกระต่าย ชวนทั้งเขาและ **ตัวคุณ** มาลองเช็กอินความรู้สึกข้างใน:"
            ],
            "choices": [
                  {
                        "label": "ชี้ความกลมกลืนของสองสี: \"ทั้งขาวและดำอยู่ด้วยกันจึงเป็นคุณ ไม่จำเป็นต้องเลือกแค่อย่างเดียว\"",
                        "effects": {
                              "wisdom": 2,
                              "courage": -1
                        , "spirit": -4, "starlight": 2, "awareness": 1},
                        "playerInsight": {
                              "title": "ผู้ยอมรับความซับซ้อนในตัวตน",
                              "text": "คุณเก็ตว่าคนเรามีหลายด้านที่อยู่ร่วมกันได้"
                        },
                        "log": "ม้าลายที่สับสนตัวตนของตัวเองพยักหน้ารับฟังด้วยแววตาที่ดูโล่งและเข้าใจตัวเองมากขึ้น"
                  },
                  {
                        "label": "ยิ้มให้ในความน่ารัก: \"ลายที่ไม่เหมือนใครนี่แหละที่ทำให้คุณโดดเด่นที่สุด\"",
                        "effects": {
                              "empathy": 2,
                              "wisdom": -1
                        , "spirit": 8, "starlight": -1, "awareness": 1},
                        "playerInsight": {
                              "title": "ผู้รักในความแตกต่างของตนเอง",
                              "text": "คุณภูมิใจในความไม่ซ้ำใครของตัวเอง"
                        },
                        "log": "ม้าลายที่สับสนตัวตนของตัวเองพยักหน้ารับฟังด้วยแววตาที่ดูโล่งและเข้าใจตัวเองมากขึ้น"
                  },
                  {
                        "label": "ชวนวิ่งแข่งไปที่เนินเขา: \"ลองออกวิ่งดู แล้วคุณจะรู้ว่าขาของคุณแข็งแรงแค่ไหน!\"",
                        "effects": {
                              "courage": 2,
                              "empathy": -1
                        , "spirit": -5, "starlight": 1, "awareness": 1},
                        "playerInsight": {
                              "title": "ผู้ค้นพบตัวเองผ่านการลงมือทำ",
                              "text": "คุณเรียนรู้ตัวตนผ่านการเคลื่อนไหวมากกว่าการนั่งสงสัย"
                        },
                        "log": "ม้าลายที่สับสนตัวตนของตัวเองพยักหน้ารับฟังด้วยแววตาที่ดูโล่งและเข้าใจตัวเองมากขึ้น"
                  },
          {
            label: 'ชวนสังเกตจังหวะใจตัวเอง: "ตอนนี้ในหัวคุณมีเสียงกดดันจากข้างนอกดังกว่าเสียงตัวเองไหม?"',
            effects: { wisdom: 1, empathy: 1, courage: -1, spirit: 4, starlight: 1, awareness: 1 },
            playerInsight: {
              title: 'ผู้ฟังเสียงอินเนอร์ท่ามกลางเสียงรบกวน',
              text: 'คุณเริ่มจับสัญญาณได้ไวขึ้นว่าเวลาไหนกำลังคิดเพื่อตัวเอง และเวลาไหนกำลังคิดตามแรงกดดัน'
            },
            log: 'เพื่อนร่วมทางนิ่งคิดสักพัก ก่อนพยักหน้าช้าๆ เหมือนเพิ่งปลดล็อกความเข้าใจใหม่'
          },
          {
            label: 'ชวนเปลี่ยนมุมมองแบบชิลๆ: "ลองให้คะแนนความใจดีกับตัวเองวันนี้สักหน่อยไหม?"',
            effects: { empathy: 1, courage: 1, wisdom: -1, spirit: 9, starlight: -1, awareness: 1 },
            playerInsight: {
              title: 'ผู้ไม่ลืมให้กำลังใจตัวเอง',
              text: 'คุณเชื่อว่าความก้าวหน้าไม่ได้เกิดจากการกดดันตัวเองเสมอไป แต่เกิดจากการซัพพอร์ตใจตัวเองด้วย'
            },
            log: 'บรรยากาศตึงเครียดคลายลงทันที รอยยิ้มเล็กๆ กลับมาปรากฏบนใบหน้าของเขาอีกครั้ง'
          }
            ]
      },
      "enc_c14": {
            "chapter": "อีเวนต์สุ่มระหว่างทาง • โหรกระต่ายส่องใจ",
            "badge": "✨ อีเวนต์สุ่มเจอเพื่อน",
            "title": "ลิงน้อยสมาธิสั้นที่เบื่อไวทุกเรื่อง",
            "location": "ยอดไม้ชายป่า",
            "mood": "\"เริ่มทำอะไรได้ไม่นานก็ทิ้งกลางคัน แล้วคิดว่าตัวเองไม่เอาไหน\"",
            "hint": "ความอยากรู้อยากเห็นต้องการจุดยึด",
            "paragraphs": [
                  "ระหว่างทาง มูน่าพบกับ **ลิงน้อยสมาธิสั้นที่เบื่อไวทุกเรื่อง** ที่กำลังสับสนในตัวเอง (เริ่มทำอะไรได้ไม่นานก็ทิ้งกลางคัน แล้วคิดว่าตัวเองไม่เอาไหน)",
                  "มูน่าเปิดโหมดโหรกระต่าย ชวนทั้งเขาและ **ตัวคุณ** มาลองเช็กอินความรู้สึกข้างใน:"
            ],
            "choices": [
                  {
                        "label": "ชี้ความเชื่อมโยงของทักษะ: \"สิ่งที่คุณลองทำมาทั้งหมด อาจกำลังต่อเป็นภาพใหญ่โดยที่คุณยังไม่รู้\"",
                        "effects": {
                              "wisdom": 2,
                              "empathy": -1
                        , "spirit": -4, "starlight": 2, "awareness": 1},
                        "playerInsight": {
                              "title": "ผู้เชื่อมโยงประสบการณ์หลากหลาย",
                              "text": "คุณเห็นคุณค่าของความรู้รอบด้านในตัวคุณ"
                        },
                        "log": "ลิงน้อยสมาธิสั้นที่เบื่อไวทุกเรื่องพยักหน้ารับฟังด้วยแววตาที่ดูโล่งและเข้าใจตัวเองมากขึ้น"
                  },
                  {
                        "label": "ชวนคุยอย่างไม่ตำหนิ: \"การรู้ว่าอะไรไม่เหมาะกับเรา ก็เป็นความสำเร็จอย่างหนึ่งนะ\"",
                        "effects": {
                              "empathy": 2,
                              "courage": -1
                        , "spirit": 8, "starlight": -1, "awareness": 1},
                        "playerInsight": {
                              "title": "ผู้ไม่ตัดสินตัวเองจากความเปลี่ยนใจ",
                              "text": "คุณยอมรับการลองผิดลองถูกเป็นธรรมชาติของการค้นหา"
                        },
                        "log": "ลิงน้อยสมาธิสั้นที่เบื่อไวทุกเรื่องพยักหน้ารับฟังด้วยแววตาที่ดูโล่งและเข้าใจตัวเองมากขึ้น"
                  },
                  {
                        "label": "ชวนเลือกหนึ่งอย่างทำให้จบ: \"ลองทำสิ่งเล็กๆ ตรงหน้าให้เสร็จในห้านาทีดูไหม?\"",
                        "effects": {
                              "courage": 2,
                              "wisdom": -1
                        , "spirit": -5, "starlight": 1, "awareness": 1},
                        "playerInsight": {
                              "title": "ผู้ฝึกความมุ่งมั่นทีละก้าวเล็ก",
                              "text": "คุณกล้าที่จะฝึกวินัยจากเป้าหมายระยะสั้นที่ทำได้จริง"
                        },
                        "log": "ลิงน้อยสมาธิสั้นที่เบื่อไวทุกเรื่องพยักหน้ารับฟังด้วยแววตาที่ดูโล่งและเข้าใจตัวเองมากขึ้น"
                  },
          {
            label: 'ชวนสังเกตจังหวะใจตัวเอง: "ตอนนี้ในหัวคุณมีเสียงกดดันจากข้างนอกดังกว่าเสียงตัวเองไหม?"',
            effects: { wisdom: 1, empathy: 1, courage: -1, spirit: 4, starlight: 1, awareness: 1 },
            playerInsight: {
              title: 'ผู้ฟังเสียงอินเนอร์ท่ามกลางเสียงรบกวน',
              text: 'คุณเริ่มจับสัญญาณได้ไวขึ้นว่าเวลาไหนกำลังคิดเพื่อตัวเอง และเวลาไหนกำลังคิดตามแรงกดดัน'
            },
            log: 'เพื่อนร่วมทางนิ่งคิดสักพัก ก่อนพยักหน้าช้าๆ เหมือนเพิ่งปลดล็อกความเข้าใจใหม่'
          },
          {
            label: 'ชวนเปลี่ยนมุมมองแบบชิลๆ: "ลองให้คะแนนความใจดีกับตัวเองวันนี้สักหน่อยไหม?"',
            effects: { empathy: 1, courage: 1, wisdom: -1, spirit: 9, starlight: -1, awareness: 1 },
            playerInsight: {
              title: 'ผู้ไม่ลืมให้กำลังใจตัวเอง',
              text: 'คุณเชื่อว่าความก้าวหน้าไม่ได้เกิดจากการกดดันตัวเองเสมอไป แต่เกิดจากการซัพพอร์ตใจตัวเองด้วย'
            },
            log: 'บรรยากาศตึงเครียดคลายลงทันที รอยยิ้มเล็กๆ กลับมาปรากฏบนใบหน้าของเขาอีกครั้ง'
          }
            ]
      },
      "enc_c15": {
            "chapter": "อีเวนต์สุ่มระหว่างทาง • โหรกระต่ายส่องใจ",
            "badge": "✨ อีเวนต์สุ่มเจอเพื่อน",
            "title": "แพะภูเขาที่ฝืนแบกคนเดียวไม่กล้าขอให้ใครช่วย",
            "location": "ทางลาดชัน",
            "mood": "\"ปีนเขาพลาดจนเจ็บขา แต่ฝืนเดินต่อเพราะไม่อยากเป็นภาระใคร\"",
            "hint": "การพึ่งพาอาศัยกันทำให้ทุกคนแข็งแรงขึ้น",
            "paragraphs": [
                  "ระหว่างทาง มูน่าพบกับ **แพะภูเขาที่ฝืนแบกคนเดียวไม่กล้าขอให้ใครช่วย** ที่กำลังสับสนในตัวเอง (ปีนเขาพลาดจนเจ็บขา แต่ฝืนเดินต่อเพราะไม่อยากเป็นภาระใคร)",
                  "มูน่าเปิดโหมดโหรกระต่าย ชวนทั้งเขาและ **ตัวคุณ** มาลองเช็กอินความรู้สึกข้างใน:"
            ],
            "choices": [
                  {
                        "label": "ชี้ระบบนิเวศบนภูเขา: \"แม้แต่ต้นไม้ใหญ่ยังต้องพึ่งรากของต้นอื่นในการยึดดิน\"",
                        "effects": {
                              "wisdom": 2,
                              "courage": -1
                        , "spirit": -4, "starlight": 2, "awareness": 1},
                        "playerInsight": {
                              "title": "ผู้เข้าใจพลังของการพึ่งพากัน",
                              "text": "คุณเห็นว่าการขอความช่วยเหลือเป็นเรื่องปกติของสังคม"
                        },
                        "log": "แพะภูเขาที่ฝืนแบกคนเดียวไม่กล้าขอให้ใครช่วยพยักหน้ารับฟังด้วยแววตาที่ดูโล่งและเข้าใจตัวเองมากขึ้น"
                  },
                  {
                        "label": "ช่วยพันแผลให้เบาๆ: \"การให้คนอื่นช่วยบ้าง ก็เป็นการเปิดโอกาสให้เขาได้แสดงน้ำใจนะ\"",
                        "effects": {
                              "empathy": 2,
                              "wisdom": -1
                        , "spirit": 8, "starlight": -1, "awareness": 1},
                        "playerInsight": {
                              "title": "ผู้เปิดรับความหวังดีจากผู้อื่น",
                              "text": "คุณยอมรับความช่วยเหลือด้วยความขอบคุณแทนความเกรงใจเกินไป"
                        },
                        "log": "แพะภูเขาที่ฝืนแบกคนเดียวไม่กล้าขอให้ใครช่วยพยักหน้ารับฟังด้วยแววตาที่ดูโล่งและเข้าใจตัวเองมากขึ้น"
                  },
                  {
                        "label": "ยื่นไม้เท้าให้: \"กล้าพอที่จะพิงไหล่มูน่าเดินลงเขาไหม?\"",
                        "effects": {
                              "courage": 2,
                              "empathy": -1
                        , "spirit": -5, "starlight": 1, "awareness": 1},
                        "playerInsight": {
                              "title": "ผู้กล้าแสดงความต้องการความช่วยเหลือ",
                              "text": "คุณก้าวข้ามทิฐิเพื่อดูแลความปลอดภัยของตัวเอง"
                        },
                        "log": "แพะภูเขาที่ฝืนแบกคนเดียวไม่กล้าขอให้ใครช่วยพยักหน้ารับฟังด้วยแววตาที่ดูโล่งและเข้าใจตัวเองมากขึ้น"
                  },
          {
            label: 'ชวนสังเกตจังหวะใจตัวเอง: "ตอนนี้ในหัวคุณมีเสียงกดดันจากข้างนอกดังกว่าเสียงตัวเองไหม?"',
            effects: { wisdom: 1, empathy: 1, courage: -1, spirit: 4, starlight: 1, awareness: 1 },
            playerInsight: {
              title: 'ผู้ฟังเสียงอินเนอร์ท่ามกลางเสียงรบกวน',
              text: 'คุณเริ่มจับสัญญาณได้ไวขึ้นว่าเวลาไหนกำลังคิดเพื่อตัวเอง และเวลาไหนกำลังคิดตามแรงกดดัน'
            },
            log: 'เพื่อนร่วมทางนิ่งคิดสักพัก ก่อนพยักหน้าช้าๆ เหมือนเพิ่งปลดล็อกความเข้าใจใหม่'
          },
          {
            label: 'ชวนเปลี่ยนมุมมองแบบชิลๆ: "ลองให้คะแนนความใจดีกับตัวเองวันนี้สักหน่อยไหม?"',
            effects: { empathy: 1, courage: 1, wisdom: -1, spirit: 9, starlight: -1, awareness: 1 },
            playerInsight: {
              title: 'ผู้ไม่ลืมให้กำลังใจตัวเอง',
              text: 'คุณเชื่อว่าความก้าวหน้าไม่ได้เกิดจากการกดดันตัวเองเสมอไป แต่เกิดจากการซัพพอร์ตใจตัวเองด้วย'
            },
            log: 'บรรยากาศตึงเครียดคลายลงทันที รอยยิ้มเล็กๆ กลับมาปรากฏบนใบหน้าของเขาอีกครั้ง'
          }
            ]
      },
      "enc_c16": {
            "chapter": "อีเวนต์สุ่มระหว่างทาง • โหรกระต่ายส่องใจ",
            "badge": "✨ อีเวนต์สุ่มเจอเพื่อน",
            "title": "หอยทากที่อยากทิ้งเซฟโซนเพราะกลัวช้า",
            "location": "ใต้ใบไม้ใหญ่",
            "mood": "\"อยากทิ้งเปลือกหอยเพื่อจะได้เดินเร็วเหมือนตัวอื่น\"",
            "hint": "สิ่งที่หนักอาจเป็นสิ่งที่ปกป้องเราอยู่",
            "paragraphs": [
                  "ระหว่างทาง มูน่าพบกับ **หอยทากที่อยากทิ้งเซฟโซนเพราะกลัวช้า** ที่กำลังสับสนในตัวเอง (อยากทิ้งเปลือกหอยเพื่อจะได้เดินเร็วเหมือนตัวอื่น)",
                  "มูน่าเปิดโหมดโหรกระต่าย ชวนทั้งเขาและ **ตัวคุณ** มาลองเช็กอินความรู้สึกข้างใน:"
            ],
            "choices": [
                  {
                        "label": "ชี้ประโยชน์ของเปลือก: \"เวลาฝนตกหนัก บ้านบนหลังนี่แหละที่ทำให้คุณปลอดภัยที่สุด\"",
                        "effects": {
                              "wisdom": 2,
                              "empathy": -1
                        , "spirit": -4, "starlight": 2, "awareness": 1},
                        "playerInsight": {
                              "title": "ผู้มองเห็นข้อดีในภาระหน้าที่",
                              "text": "คุณเก็ตว่าความรับผิดชอบบางอย่างช่วยคุ้มครองชีวิตคุณ"
                        },
                        "log": "หอยทากที่อยากทิ้งเซฟโซนเพราะกลัวช้าพยักหน้ารับฟังด้วยแววตาที่ดูโล่งและเข้าใจตัวเองมากขึ้น"
                  },
                  {
                        "label": "ช่วยเช็ดเปลือกให้เงางาม: \"ดูแลสิ่งที่ติดตัวมาให้ดี มันคือส่วนหนึ่งของความภูมิใจนะ\"",
                        "effects": {
                              "empathy": 2,
                              "courage": -1
                        , "spirit": 8, "starlight": -1, "awareness": 1},
                        "playerInsight": {
                              "title": "ผู้ดูแลรากเหง้าของตนเอง",
                              "text": "คุณให้ความรักกับพื้นฐานและตัวตนดั้งเดิมของตัวเอง"
                        },
                        "log": "หอยทากที่อยากทิ้งเซฟโซนเพราะกลัวช้าพยักหน้ารับฟังด้วยแววตาที่ดูโล่งและเข้าใจตัวเองมากขึ้น"
                  },
                  {
                        "label": "ชวนลองปรับท่าเดิน: \"ลองจัดสมดุลใหม่แล้วก้าวไปข้างหน้าดูสิ\"",
                        "effects": {
                              "courage": 2,
                              "wisdom": -1
                        , "spirit": -5, "starlight": 1, "awareness": 1},
                        "playerInsight": {
                              "title": "ผู้ปรับตัวรับมือกับความรับผิดชอบ",
                              "text": "คุณเรียนรู้วิธีอยู่ร่วมกับภาระได้อย่างคล่องตัว"
                        },
                        "log": "หอยทากที่อยากทิ้งเซฟโซนเพราะกลัวช้าพยักหน้ารับฟังด้วยแววตาที่ดูโล่งและเข้าใจตัวเองมากขึ้น"
                  },
          {
            label: 'ชวนสังเกตจังหวะใจตัวเอง: "ตอนนี้ในหัวคุณมีเสียงกดดันจากข้างนอกดังกว่าเสียงตัวเองไหม?"',
            effects: { wisdom: 1, empathy: 1, courage: -1, spirit: 4, starlight: 1, awareness: 1 },
            playerInsight: {
              title: 'ผู้ฟังเสียงอินเนอร์ท่ามกลางเสียงรบกวน',
              text: 'คุณเริ่มจับสัญญาณได้ไวขึ้นว่าเวลาไหนกำลังคิดเพื่อตัวเอง และเวลาไหนกำลังคิดตามแรงกดดัน'
            },
            log: 'เพื่อนร่วมทางนิ่งคิดสักพัก ก่อนพยักหน้าช้าๆ เหมือนเพิ่งปลดล็อกความเข้าใจใหม่'
          },
          {
            label: 'ชวนเปลี่ยนมุมมองแบบชิลๆ: "ลองให้คะแนนความใจดีกับตัวเองวันนี้สักหน่อยไหม?"',
            effects: { empathy: 1, courage: 1, wisdom: -1, spirit: 9, starlight: -1, awareness: 1 },
            playerInsight: {
              title: 'ผู้ไม่ลืมให้กำลังใจตัวเอง',
              text: 'คุณเชื่อว่าความก้าวหน้าไม่ได้เกิดจากการกดดันตัวเองเสมอไป แต่เกิดจากการซัพพอร์ตใจตัวเองด้วย'
            },
            log: 'บรรยากาศตึงเครียดคลายลงทันที รอยยิ้มเล็กๆ กลับมาปรากฏบนใบหน้าของเขาอีกครั้ง'
          }
            ]
      },
      "enc_c17": {
            "chapter": "อีเวนต์สุ่มระหว่างทาง • โหรกระต่ายส่องใจ",
            "badge": "✨ อีเวนต์สุ่มเจอเพื่อน",
            "title": "นกนางแอ่นสายโอเวอร์ธิงก์อนาคต",
            "location": "ชายคาบ้านร้าง",
            "mood": "\"กังวลเรื่องอนาคตที่ยังมาไม่ถึงจนไม่เป็นอันกินอันนอน\"",
            "hint": "ความกังวลล่วงหน้าขโมยความสุขของปัจจุบัน",
            "paragraphs": [
                  "ระหว่างทาง มูน่าพบกับ **นกนางแอ่นสายโอเวอร์ธิงก์อนาคต** ที่กำลังสับสนในตัวเอง (กังวลเรื่องอนาคตที่ยังมาไม่ถึงจนไม่เป็นอันกินอันนอน)",
                  "มูน่าเปิดโหมดโหรกระต่าย ชวนทั้งเขาและ **ตัวคุณ** มาลองเช็กอินความรู้สึกข้างใน:"
            ],
            "choices": [
                  {
                        "label": "ชี้การเตรียมตัวตามจริง: \"กังวลได้ แต่อย่าลืมแยกสิ่งที่เตรียมได้ตอนนี้ออกจากสิ่งที่ยังไม่เกิด\"",
                        "effects": {
                              "wisdom": 2,
                              "courage": -1
                        , "spirit": -4, "starlight": 2, "awareness": 1},
                        "playerInsight": {
                              "title": "ผู้จัดการความกังวลอย่างมีเหตุผล",
                              "text": "คุณเปลี่ยนความกลัวอนาคตเป็นการเตรียมพร้อมที่เป็นรูปธรรม"
                        },
                        "log": "นกนางแอ่นสายโอเวอร์ธิงก์อนาคตพยักหน้ารับฟังด้วยแววตาที่ดูโล่งและเข้าใจตัวเองมากขึ้น"
                  },
                  {
                        "label": "แบ่งผ้าห่มผืนเล็กให้: \"คืนนี้ยังอุ่นอยู่ พักสายตาในตอนนี้ก่อนนะ\"",
                        "effects": {
                              "empathy": 2,
                              "wisdom": -1
                        , "spirit": 8, "starlight": -1, "awareness": 1},
                        "playerInsight": {
                              "title": "ผู้อยู่กับความสงบในปัจจุบัน",
                              "text": "คุณดึงใจกลับมาพักผ่อนในวินาทีตรงหน้า"
                        },
                        "log": "นกนางแอ่นสายโอเวอร์ธิงก์อนาคตพยักหน้ารับฟังด้วยแววตาที่ดูโล่งและเข้าใจตัวเองมากขึ้น"
                  },
                  {
                        "label": "ชวนฝึกบินรับลมหนาว: \"ลองกางปีกรับลมเย็นดูสักครั้ง จะได้รู้ว่าตัวเองทนไหวแค่ไหน\"",
                        "effects": {
                              "courage": 2,
                              "empathy": -1
                        , "spirit": -5, "starlight": 1, "awareness": 1},
                        "playerInsight": {
                              "title": "ผู้กล้าซ้อมรับมือกับความท้าทาย",
                              "text": "คุณลดความกลัวด้วยการทดลองเผชิญหน้า"
                        },
                        "log": "นกนางแอ่นสายโอเวอร์ธิงก์อนาคตพยักหน้ารับฟังด้วยแววตาที่ดูโล่งและเข้าใจตัวเองมากขึ้น"
                  },
          {
            label: 'ชวนสังเกตจังหวะใจตัวเอง: "ตอนนี้ในหัวคุณมีเสียงกดดันจากข้างนอกดังกว่าเสียงตัวเองไหม?"',
            effects: { wisdom: 1, empathy: 1, courage: -1, spirit: 4, starlight: 1, awareness: 1 },
            playerInsight: {
              title: 'ผู้ฟังเสียงอินเนอร์ท่ามกลางเสียงรบกวน',
              text: 'คุณเริ่มจับสัญญาณได้ไวขึ้นว่าเวลาไหนกำลังคิดเพื่อตัวเอง และเวลาไหนกำลังคิดตามแรงกดดัน'
            },
            log: 'เพื่อนร่วมทางนิ่งคิดสักพัก ก่อนพยักหน้าช้าๆ เหมือนเพิ่งปลดล็อกความเข้าใจใหม่'
          },
          {
            label: 'ชวนเปลี่ยนมุมมองแบบชิลๆ: "ลองให้คะแนนความใจดีกับตัวเองวันนี้สักหน่อยไหม?"',
            effects: { empathy: 1, courage: 1, wisdom: -1, spirit: 9, starlight: -1, awareness: 1 },
            playerInsight: {
              title: 'ผู้ไม่ลืมให้กำลังใจตัวเอง',
              text: 'คุณเชื่อว่าความก้าวหน้าไม่ได้เกิดจากการกดดันตัวเองเสมอไป แต่เกิดจากการซัพพอร์ตใจตัวเองด้วย'
            },
            log: 'บรรยากาศตึงเครียดคลายลงทันที รอยยิ้มเล็กๆ กลับมาปรากฏบนใบหน้าของเขาอีกครั้ง'
          }
            ]
      },
      "enc_c18": {
            "chapter": "อีเวนต์สุ่มระหว่างทาง • โหรกระต่ายส่องใจ",
            "badge": "✨ อีเวนต์สุ่มเจอเพื่อน",
            "title": "กิ้งก่าที่ปรับตัวเข้ากับทุกแก๊งจนลืมสีตัวเอง",
            "location": "พุ่มไม้หลากสี",
            "mood": "\"ปรับตัวเข้ากับทุกกลุ่มจนสูญเสียตัวตนและจุดยืน\"",
            "hint": "การเข้ากับคนอื่นได้ไม่ควรแลกกับการหายไปของตัวเอง",
            "paragraphs": [
                  "ระหว่างทาง มูน่าพบกับ **กิ้งก่าที่ปรับตัวเข้ากับทุกแก๊งจนลืมสีตัวเอง** ที่กำลังสับสนในตัวเอง (ปรับตัวเข้ากับทุกกลุ่มจนสูญเสียตัวตนและจุดยืน)",
                  "มูน่าเปิดโหมดโหรกระต่าย ชวนทั้งเขาและ **ตัวคุณ** มาลองเช็กอินความรู้สึกข้างใน:"
            ],
            "choices": [
                  {
                        "label": "ส่องกระจกให้ดู: \"ตอนคุณอยู่คนเดียว สีไหนที่ทำให้คุณหายใจได้คล่องที่สุด?\"",
                        "effects": {
                              "wisdom": 2,
                              "empathy": -1
                        , "spirit": -4, "starlight": 2, "awareness": 1},
                        "playerInsight": {
                              "title": "ผู้ทวงคืนพื้นที่ปลอดภัยในใจ",
                              "text": "คุณสังเกตได้ว่าสภาพแวดล้อมแบบไหนที่เหมาะกับตัวเองที่สุด"
                        },
                        "log": "กิ้งก่าที่ปรับตัวเข้ากับทุกแก๊งจนลืมสีตัวเองพยักหน้ารับฟังด้วยแววตาที่ดูโล่งและเข้าใจตัวเองมากขึ้น"
                  },
                  {
                        "label": "กอดให้กำลังใจ: \"ต่อให้คุณไม่เปลี่ยนสีตามใคร มูน่าก็ยังคุยกับคุณเสมอนะ\"",
                        "effects": {
                              "empathy": 2,
                              "courage": -1
                        , "spirit": 8, "starlight": -1, "awareness": 1},
                        "playerInsight": {
                              "title": "ผู้เชื่อมั่นในคุณค่าของความเป็นตัวเอง",
                              "text": "คุณกล้าที่จะเป็นตัวของตัวเองเมื่อรู้ว่ามีคนยอมรับ"
                        },
                        "log": "กิ้งก่าที่ปรับตัวเข้ากับทุกแก๊งจนลืมสีตัวเองพยักหน้ารับฟังด้วยแววตาที่ดูโล่งและเข้าใจตัวเองมากขึ้น"
                  },
                  {
                        "label": "ชวนเลือกสีที่ชอบหนึ่งวัน: \"วันนี้ลองเป็นสีที่คุณชอบที่สุดดูสักวันไหม?\"",
                        "effects": {
                              "courage": 2,
                              "wisdom": -1
                        , "spirit": -5, "starlight": 1, "awareness": 1},
                        "playerInsight": {
                              "title": "ผู้กล้าแสดงจุดยืนของตนเอง",
                              "text": "คุณกล้าที่จะยืนยันตัวตนท่ามกลางผู้คนที่แตกต่าง"
                        },
                        "log": "กิ้งก่าที่ปรับตัวเข้ากับทุกแก๊งจนลืมสีตัวเองพยักหน้ารับฟังด้วยแววตาที่ดูโล่งและเข้าใจตัวเองมากขึ้น"
                  },
          {
            label: 'ชวนสังเกตจังหวะใจตัวเอง: "ตอนนี้ในหัวคุณมีเสียงกดดันจากข้างนอกดังกว่าเสียงตัวเองไหม?"',
            effects: { wisdom: 1, empathy: 1, courage: -1, spirit: 4, starlight: 1, awareness: 1 },
            playerInsight: {
              title: 'ผู้ฟังเสียงอินเนอร์ท่ามกลางเสียงรบกวน',
              text: 'คุณเริ่มจับสัญญาณได้ไวขึ้นว่าเวลาไหนกำลังคิดเพื่อตัวเอง และเวลาไหนกำลังคิดตามแรงกดดัน'
            },
            log: 'เพื่อนร่วมทางนิ่งคิดสักพัก ก่อนพยักหน้าช้าๆ เหมือนเพิ่งปลดล็อกความเข้าใจใหม่'
          },
          {
            label: 'ชวนเปลี่ยนมุมมองแบบชิลๆ: "ลองให้คะแนนความใจดีกับตัวเองวันนี้สักหน่อยไหม?"',
            effects: { empathy: 1, courage: 1, wisdom: -1, spirit: 9, starlight: -1, awareness: 1 },
            playerInsight: {
              title: 'ผู้ไม่ลืมให้กำลังใจตัวเอง',
              text: 'คุณเชื่อว่าความก้าวหน้าไม่ได้เกิดจากการกดดันตัวเองเสมอไป แต่เกิดจากการซัพพอร์ตใจตัวเองด้วย'
            },
            log: 'บรรยากาศตึงเครียดคลายลงทันที รอยยิ้มเล็กๆ กลับมาปรากฏบนใบหน้าของเขาอีกครั้ง'
          }
            ]
      },
      "enc_c19": {
            "chapter": "อีเวนต์สุ่มระหว่างทาง • โหรกระต่ายส่องใจ",
            "badge": "✨ อีเวนต์สุ่มเจอเพื่อน",
            "title": "ผีเสื้อกลางคืนที่หลงแสงไฟปลอมๆ",
            "location": "เสาโคมไฟข้างทาง",
            "mood": "\"บินชนโคมไฟแก้วซ้ำๆ เพราะคิดว่าเป็นดวงจันทร์\"",
            "hint": "แสงที่ดึงดูดใจอาจไม่ใช่แสงที่นำทาง",
            "paragraphs": [
                  "ระหว่างทาง มูน่าพบกับ **ผีเสื้อกลางคืนที่หลงแสงไฟปลอมๆ** ที่กำลังสับสนในตัวเอง (บินชนโคมไฟแก้วซ้ำๆ เพราะคิดว่าเป็นดวงจันทร์)",
                  "มูน่าเปิดโหมดโหรกระต่าย ชวนทั้งเขาและ **ตัวคุณ** มาลองเช็กอินความรู้สึกข้างใน:"
            ],
            "choices": [
                  {
                        "label": "ชี้ขึ้นไปบนฟ้า: \"แสงนั้นอุ่นแต่ขังคุณไว้ ลองเงยหน้ามองดวงจันทร์จริงข้างบนสิ\"",
                        "effects": {
                              "wisdom": 2,
                              "courage": -1
                        , "spirit": -4, "starlight": 2, "awareness": 1},
                        "playerInsight": {
                              "title": "ผู้แยกแยะสิ่งลวงตาออกจากเป้าหมายแท้จริง",
                              "text": "คุณตั้งคำถามกับสิ่งที่ไล่ตามอยู่ว่าใช่ความสุขจริงหรือไม่"
                        },
                        "log": "ผีเสื้อกลางคืนที่หลงแสงไฟปลอมๆพยักหน้ารับฟังด้วยแววตาที่ดูโล่งและเข้าใจตัวเองมากขึ้น"
                  },
                  {
                        "label": "ประคองปีกที่บอบช้ำ: \"เจ็บมากไหม? พักตรงนี้ก่อน แล้วค่อยบินออกไปใหม่\"",
                        "effects": {
                              "empathy": 2,
                              "wisdom": -1
                        , "spirit": 8, "starlight": -1, "awareness": 1},
                        "playerInsight": {
                              "title": "ผู้เยียวยาใจหลังผิดหวัง",
                              "text": "คุณปลอบโยนตัวเองเมื่อพบว่าสิ่งที่ทุ่มเทไปไม่ใช่คำตอบ"
                        },
                        "log": "ผีเสื้อกลางคืนที่หลงแสงไฟปลอมๆพยักหน้ารับฟังด้วยแววตาที่ดูโล่งและเข้าใจตัวเองมากขึ้น"
                  },
                  {
                        "label": "ชวนบินหนีจากเสาไฟ: \"กล้าหันหลังให้แสงที่คุ้นเคยเพื่อไปหาท้องฟ้ากว้างไหม?\"",
                        "effects": {
                              "courage": 2,
                              "empathy": -1
                        , "spirit": -5, "starlight": 1, "awareness": 1},
                        "playerInsight": {
                              "title": "ผู้กล้าละทิ้งความหลงใหลที่ไม่ตอบโจทย์",
                              "text": "คุณกล้าที่จะเดินออกมาจากสิ่งที่ทำร้ายตัวเองซ้ำๆ"
                        },
                        "log": "ผีเสื้อกลางคืนที่หลงแสงไฟปลอมๆพยักหน้ารับฟังด้วยแววตาที่ดูโล่งและเข้าใจตัวเองมากขึ้น"
                  },
          {
            label: 'ชวนสังเกตจังหวะใจตัวเอง: "ตอนนี้ในหัวคุณมีเสียงกดดันจากข้างนอกดังกว่าเสียงตัวเองไหม?"',
            effects: { wisdom: 1, empathy: 1, courage: -1, spirit: 4, starlight: 1, awareness: 1 },
            playerInsight: {
              title: 'ผู้ฟังเสียงอินเนอร์ท่ามกลางเสียงรบกวน',
              text: 'คุณเริ่มจับสัญญาณได้ไวขึ้นว่าเวลาไหนกำลังคิดเพื่อตัวเอง และเวลาไหนกำลังคิดตามแรงกดดัน'
            },
            log: 'เพื่อนร่วมทางนิ่งคิดสักพัก ก่อนพยักหน้าช้าๆ เหมือนเพิ่งปลดล็อกความเข้าใจใหม่'
          },
          {
            label: 'ชวนเปลี่ยนมุมมองแบบชิลๆ: "ลองให้คะแนนความใจดีกับตัวเองวันนี้สักหน่อยไหม?"',
            effects: { empathy: 1, courage: 1, wisdom: -1, spirit: 9, starlight: -1, awareness: 1 },
            playerInsight: {
              title: 'ผู้ไม่ลืมให้กำลังใจตัวเอง',
              text: 'คุณเชื่อว่าความก้าวหน้าไม่ได้เกิดจากการกดดันตัวเองเสมอไป แต่เกิดจากการซัพพอร์ตใจตัวเองด้วย'
            },
            log: 'บรรยากาศตึงเครียดคลายลงทันที รอยยิ้มเล็กๆ กลับมาปรากฏบนใบหน้าของเขาอีกครั้ง'
          }
            ]
      },
      "enc_c20": {
            "chapter": "อีเวนต์สุ่มระหว่างทาง • โหรกระต่ายส่องใจ",
            "badge": "✨ อีเวนต์สุ่มเจอเพื่อน",
            "title": "จิ้งจอกรุ่นใหญ่ที่กลัวตัวเองตกเทรนด์",
            "location": "หน้าห้องสมุดร้าง",
            "mood": "\"คิดว่าความรู้เก่าของตัวเองไม่มีประโยชน์ในยุคใหม่\"",
            "hint": "ประสบการณ์เก่าคือรากฐานของปัญญาใหม่",
            "paragraphs": [
                  "ระหว่างทาง มูน่าพบกับ **จิ้งจอกรุ่นใหญ่ที่กลัวตัวเองตกเทรนด์** ที่กำลังสับสนในตัวเอง (คิดว่าความรู้เก่าของตัวเองไม่มีประโยชน์ในยุคใหม่)",
                  "มูน่าเปิดโหมดโหรกระต่าย ชวนทั้งเขาและ **ตัวคุณ** มาลองเช็กอินความรู้สึกข้างใน:"
            ],
            "choices": [
                  {
                        "label": "ชี้คุณค่าของบันทึกเก่า: \"โลกหมุนเร็ว แต่หลักการของหัวใจยังคงเดิมเสมอ\"",
                        "effects": {
                              "wisdom": 2,
                              "empathy": -1
                        , "spirit": -4, "starlight": 2, "awareness": 1},
                        "playerInsight": {
                              "title": "ผู้เชื่อมโยงอดีตกับปัจจุบัน",
                              "text": "คุณเห็นคุณค่าของประสบการณ์ที่ผ่านมาในการแก้ปัญหาใหม่"
                        },
                        "log": "จิ้งจอกรุ่นใหญ่ที่กลัวตัวเองตกเทรนด์พยักหน้ารับฟังด้วยแววตาที่ดูโล่งและเข้าใจตัวเองมากขึ้น"
                  },
                  {
                        "label": "นั่งฟังเรื่องเล่าอย่างตั้งใจ: \"เรื่องราวของคุณมีค่ากับคนรุ่นใหม่มากเลยนะคะ\"",
                        "effects": {
                              "empathy": 2,
                              "courage": -1
                        , "spirit": 8, "starlight": -1, "awareness": 1},
                        "playerInsight": {
                              "title": "ผู้เห็นคุณค่าในเรื่องเล่าของชีวิต",
                              "text": "คุณเคารพประวัติศาสตร์ชีวิตของตนเองและผู้อื่น"
                        },
                        "log": "จิ้งจอกรุ่นใหญ่ที่กลัวตัวเองตกเทรนด์พยักหน้ารับฟังด้วยแววตาที่ดูโล่งและเข้าใจตัวเองมากขึ้น"
                  },
                  {
                        "label": "ชวนเรียนรู้คำศัพท์ใหม่หนึ่งคำ: \"อายุไม่ใช่อุปสรรค ลองแลกเปลี่ยนมุมมองใหม่กับมูน่าไหม?\"",
                        "effects": {
                              "courage": 2,
                              "wisdom": -1
                        , "spirit": -5, "starlight": 1, "awareness": 1},
                        "playerInsight": {
                              "title": "ผู้เปิดใจเรียนรู้ตลอดชีวิต",
                              "text": "คุณกล้าที่จะเรียนรู้สิ่งใหม่โดยไม่กลัวว่าจะดูไม่รู้"
                        },
                        "log": "จิ้งจอกรุ่นใหญ่ที่กลัวตัวเองตกเทรนด์พยักหน้ารับฟังด้วยแววตาที่ดูโล่งและเข้าใจตัวเองมากขึ้น"
                  },
          {
            label: 'ชวนสังเกตจังหวะใจตัวเอง: "ตอนนี้ในหัวคุณมีเสียงกดดันจากข้างนอกดังกว่าเสียงตัวเองไหม?"',
            effects: { wisdom: 1, empathy: 1, courage: -1, spirit: 4, starlight: 1, awareness: 1 },
            playerInsight: {
              title: 'ผู้ฟังเสียงอินเนอร์ท่ามกลางเสียงรบกวน',
              text: 'คุณเริ่มจับสัญญาณได้ไวขึ้นว่าเวลาไหนกำลังคิดเพื่อตัวเอง และเวลาไหนกำลังคิดตามแรงกดดัน'
            },
            log: 'เพื่อนร่วมทางนิ่งคิดสักพัก ก่อนพยักหน้าช้าๆ เหมือนเพิ่งปลดล็อกความเข้าใจใหม่'
          },
          {
            label: 'ชวนเปลี่ยนมุมมองแบบชิลๆ: "ลองให้คะแนนความใจดีกับตัวเองวันนี้สักหน่อยไหม?"',
            effects: { empathy: 1, courage: 1, wisdom: -1, spirit: 9, starlight: -1, awareness: 1 },
            playerInsight: {
              title: 'ผู้ไม่ลืมให้กำลังใจตัวเอง',
              text: 'คุณเชื่อว่าความก้าวหน้าไม่ได้เกิดจากการกดดันตัวเองเสมอไป แต่เกิดจากการซัพพอร์ตใจตัวเองด้วย'
            },
            log: 'บรรยากาศตึงเครียดคลายลงทันที รอยยิ้มเล็กๆ กลับมาปรากฏบนใบหน้าของเขาอีกครั้ง'
          }
            ]
      }
,
      "enc_c21": {
      "chapter": "อีเวนต์สุ่มระหว่างทาง • โหรกระต่ายส่องใจ",
      "badge": "✨ อีเวนต์สุ่มเจอเพื่อน",
      "title": "กระรอกน้อยที่ติดจอทั้งคืน",
      "location": "ใต้ต้นโอ๊กสายไฟเบอร์",
      "mood": "\"กลัวพลาดอัปเดตเทรนด์จนนอนไม่หลับ\"",
      "hint": "ฟังเสียงข้างในอย่างซื่อสัตย์ แล้วเลือกทางที่ใจสบายที่สุดในจังหวะนี้",
      "paragraphs": [
            "ระหว่างทาง มูน่าพบกับ **กระรอกน้อยที่ติดจอทั้งคืน** ที่กำลังว้าวุ่นใจอยู่ (กลัวพลาดอัปเดตเทรนด์จนนอนไม่หลับ)",
            "มูน่าเปิดโหมดโหรกระต่าย ชวนทั้งเขาและ **ตัวคุณ** มาลองเช็กอินความรู้สึกข้างใน:"
      ],
      "choices": [
            {
                  "label": "ชวนถอดบทเรียนอย่างใจเย็น: \"ลองแยกเรื่องจริงออกจากความกลัวในหัวดูก่อนไหม?\"",
                  "effects": {
                        "wisdom": 2,
                        "empathy": -1,
                        "spirit": -3,
                        "starlight": 2,
                        "awareness": 1
                  },
                  "playerInsight": {
                        "title": "ผู้แยกข้อเท็จจริงออกจากความกังวล",
                        "text": "คุณเก่งในการใช้สติดึงตัวเองกลับมาอยู่กับความจริง แทนที่จะไหลไปตามความกลัว"
                  },
                  "log": "กระรอกน้อยที่ติดจอทั้งคืนพยักหน้าช้าๆ เหมือนเพิ่งเห็นทางออกจากความกังวลในหัวตัวเอง"
            },
            {
                  "label": "นั่งอยู่เป็นเพื่อนเงียบๆ: \"ไม่ต้องรีบเก่งก็ได้ แค่รู้สึกยังไงก็เล่าให้ฟังได้เลย\"",
                  "effects": {
                        "empathy": 2,
                        "courage": -1,
                        "spirit": 8,
                        "starlight": -1,
                        "awareness": 1
                  },
                  "playerInsight": {
                        "title": "ผู้สร้างพื้นที่ปลอดภัยทางใจ",
                        "text": "คุณรู้ว่าบางครั้งการรับฟังอย่างไม่ตัดสินมีพลังฮีลใจมากกว่าคำแนะนำยาวๆ"
                  },
                  "log": "กระรอกน้อยที่ติดจอทั้งคืนถอนหายใจยาวอย่างโล่งอก แววตาดูอ่อนโยนและผ่อนคลายลงมาก"
            },
            {
                  "label": "ชวนลงมือก้าวเล็กๆ ทันที: \"ลองทำก้าวที่เล็กที่สุดที่ไม่กดดันตัวเองสักหนึ่งอย่างไหม?\"",
                  "effects": {
                        "courage": 2,
                        "wisdom": -1,
                        "spirit": -4,
                        "starlight": 1,
                        "awareness": 1
                  },
                  "playerInsight": {
                        "title": "ผู้ปลดล็อกด้วยก้าวเล็กๆ",
                        "text": "คุณกล้าขยับออกจากจุดเดิมด้วยสเต็ปที่พอดีตัว ไม่รอให้พร้อมร้อยเปอร์เซ็นต์"
                  },
                  "log": "กระรอกน้อยที่ติดจอทั้งคืนเริ่มมีประกายไฟในตาอีกครั้ง พร้อมลองขยับก้าวแรกแบบไม่กดดัน"
            },
            {
                  "label": "ชวนเช็กขอบเขตใจ: \"ตอนนี้เรากำลังแบกความคาดหวังของคนอื่นไว้มากเกินไปหรือเปล่า?\"",
                  "effects": {
                        "wisdom": 1,
                        "empathy": 1,
                        "courage": -1,
                        "spirit": 5,
                        "starlight": 1,
                        "awareness": 1
                  },
                  "playerInsight": {
                        "title": "ผู้รู้จักวางขอบเขตให้ใจ",
                        "text": "คุณเริ่มมองเห็นชัดว่าเรื่องไหนเป็นหน้าที่ของใจเรา และเรื่องไหนควรวางลง"
                  },
                  "log": "กระรอกน้อยที่ติดจอทั้งคืนนิ่งคิดสักพัก ก่อนยิ้มรับเหมือนเพิ่งอนุญาตให้ตัวเองได้พักจากแรงกดดัน"
            },
            {
                  "label": "ชวนส่งต่อพลังบวกแบบจริงใจ: \"วันนี้แค่ผ่านเรื่องหนักๆ มาได้ก็ถือว่าเก่งมากแล้วนะ\"",
                  "effects": {
                        "empathy": 1,
                        "courage": 1,
                        "wisdom": -1,
                        "spirit": 9,
                        "starlight": -1,
                        "awareness": 1
                  },
                  "playerInsight": {
                        "title": "ผู้เห็นคุณค่าในความพยายามเล็กๆ",
                        "text": "คุณไม่ลืมชื่นชมตัวเองและคนรอบข้างแม้ในวันที่ผลลัพธ์ยังไม่สมบูรณ์แบบ"
                  },
                  "log": "บรรยากาศรอบตัวอุ่นขึ้นทันตา กระรอกน้อยที่ติดจอทั้งคืนยิ้มกว้างขึ้นอย่างเห็นได้ชัด"
            }
      ]
},
      "enc_c22": {
      "chapter": "อีเวนต์สุ่มระหว่างทาง • โหรกระต่ายส่องใจ",
      "badge": "✨ อีเวนต์สุ่มเจอเพื่อน",
      "title": "นกฮูกนักศึกษาที่ไฟมอด",
      "location": "มุมคาเฟ่เงียบในป่า",
      "mood": "\"เรียนและทำงานจนเบิร์นเอาต์แต่ไม่กล้าพัก\"",
      "hint": "ฟังเสียงข้างในอย่างซื่อสัตย์ แล้วเลือกทางที่ใจสบายที่สุดในจังหวะนี้",
      "paragraphs": [
            "ระหว่างทาง มูน่าพบกับ **นกฮูกนักศึกษาที่ไฟมอด** ที่กำลังว้าวุ่นใจอยู่ (เรียนและทำงานจนเบิร์นเอาต์แต่ไม่กล้าพัก)",
            "มูน่าเปิดโหมดโหรกระต่าย ชวนทั้งเขาและ **ตัวคุณ** มาลองเช็กอินความรู้สึกข้างใน:"
      ],
      "choices": [
            {
                  "label": "ชวนถอดบทเรียนอย่างใจเย็น: \"ลองแยกเรื่องจริงออกจากความกลัวในหัวดูก่อนไหม?\"",
                  "effects": {
                        "wisdom": 2,
                        "empathy": -1,
                        "spirit": -3,
                        "starlight": 2,
                        "awareness": 1
                  },
                  "playerInsight": {
                        "title": "ผู้แยกข้อเท็จจริงออกจากความกังวล",
                        "text": "คุณเก่งในการใช้สติดึงตัวเองกลับมาอยู่กับความจริง แทนที่จะไหลไปตามความกลัว"
                  },
                  "log": "นกฮูกนักศึกษาที่ไฟมอดพยักหน้าช้าๆ เหมือนเพิ่งเห็นทางออกจากความกังวลในหัวตัวเอง"
            },
            {
                  "label": "นั่งอยู่เป็นเพื่อนเงียบๆ: \"ไม่ต้องรีบเก่งก็ได้ แค่รู้สึกยังไงก็เล่าให้ฟังได้เลย\"",
                  "effects": {
                        "empathy": 2,
                        "courage": -1,
                        "spirit": 8,
                        "starlight": -1,
                        "awareness": 1
                  },
                  "playerInsight": {
                        "title": "ผู้สร้างพื้นที่ปลอดภัยทางใจ",
                        "text": "คุณรู้ว่าบางครั้งการรับฟังอย่างไม่ตัดสินมีพลังฮีลใจมากกว่าคำแนะนำยาวๆ"
                  },
                  "log": "นกฮูกนักศึกษาที่ไฟมอดถอนหายใจยาวอย่างโล่งอก แววตาดูอ่อนโยนและผ่อนคลายลงมาก"
            },
            {
                  "label": "ชวนลงมือก้าวเล็กๆ ทันที: \"ลองทำก้าวที่เล็กที่สุดที่ไม่กดดันตัวเองสักหนึ่งอย่างไหม?\"",
                  "effects": {
                        "courage": 2,
                        "wisdom": -1,
                        "spirit": -4,
                        "starlight": 1,
                        "awareness": 1
                  },
                  "playerInsight": {
                        "title": "ผู้ปลดล็อกด้วยก้าวเล็กๆ",
                        "text": "คุณกล้าขยับออกจากจุดเดิมด้วยสเต็ปที่พอดีตัว ไม่รอให้พร้อมร้อยเปอร์เซ็นต์"
                  },
                  "log": "นกฮูกนักศึกษาที่ไฟมอดเริ่มมีประกายไฟในตาอีกครั้ง พร้อมลองขยับก้าวแรกแบบไม่กดดัน"
            },
            {
                  "label": "ชวนเช็กขอบเขตใจ: \"ตอนนี้เรากำลังแบกความคาดหวังของคนอื่นไว้มากเกินไปหรือเปล่า?\"",
                  "effects": {
                        "wisdom": 1,
                        "empathy": 1,
                        "courage": -1,
                        "spirit": 5,
                        "starlight": 1,
                        "awareness": 1
                  },
                  "playerInsight": {
                        "title": "ผู้รู้จักวางขอบเขตให้ใจ",
                        "text": "คุณเริ่มมองเห็นชัดว่าเรื่องไหนเป็นหน้าที่ของใจเรา และเรื่องไหนควรวางลง"
                  },
                  "log": "นกฮูกนักศึกษาที่ไฟมอดนิ่งคิดสักพัก ก่อนยิ้มรับเหมือนเพิ่งอนุญาตให้ตัวเองได้พักจากแรงกดดัน"
            },
            {
                  "label": "ชวนส่งต่อพลังบวกแบบจริงใจ: \"วันนี้แค่ผ่านเรื่องหนักๆ มาได้ก็ถือว่าเก่งมากแล้วนะ\"",
                  "effects": {
                        "empathy": 1,
                        "courage": 1,
                        "wisdom": -1,
                        "spirit": 9,
                        "starlight": -1,
                        "awareness": 1
                  },
                  "playerInsight": {
                        "title": "ผู้เห็นคุณค่าในความพยายามเล็กๆ",
                        "text": "คุณไม่ลืมชื่นชมตัวเองและคนรอบข้างแม้ในวันที่ผลลัพธ์ยังไม่สมบูรณ์แบบ"
                  },
                  "log": "บรรยากาศรอบตัวอุ่นขึ้นทันตา นกฮูกนักศึกษาที่ไฟมอดยิ้มกว้างขึ้นอย่างเห็นได้ชัด"
            }
      ]
},
      "enc_c23": {
      "chapter": "อีเวนต์สุ่มระหว่างทาง • โหรกระต่ายส่องใจ",
      "badge": "✨ อีเวนต์สุ่มเจอเพื่อน",
      "title": "แมวส้มสายคอนเทนต์ที่ยอดตก",
      "location": "สะพานไม้ริมคลอง",
      "mood": "\"เอาคุณค่าตัวเองไปผูกกับยอดไลก์และคอมเมนต์\"",
      "hint": "ฟังเสียงข้างในอย่างซื่อสัตย์ แล้วเลือกทางที่ใจสบายที่สุดในจังหวะนี้",
      "paragraphs": [
            "ระหว่างทาง มูน่าพบกับ **แมวส้มสายคอนเทนต์ที่ยอดตก** ที่กำลังว้าวุ่นใจอยู่ (เอาคุณค่าตัวเองไปผูกกับยอดไลก์และคอมเมนต์)",
            "มูน่าเปิดโหมดโหรกระต่าย ชวนทั้งเขาและ **ตัวคุณ** มาลองเช็กอินความรู้สึกข้างใน:"
      ],
      "choices": [
            {
                  "label": "ชวนถอดบทเรียนอย่างใจเย็น: \"ลองแยกเรื่องจริงออกจากความกลัวในหัวดูก่อนไหม?\"",
                  "effects": {
                        "wisdom": 2,
                        "empathy": -1,
                        "spirit": -3,
                        "starlight": 2,
                        "awareness": 1
                  },
                  "playerInsight": {
                        "title": "ผู้แยกข้อเท็จจริงออกจากความกังวล",
                        "text": "คุณเก่งในการใช้สติดึงตัวเองกลับมาอยู่กับความจริง แทนที่จะไหลไปตามความกลัว"
                  },
                  "log": "แมวส้มสายคอนเทนต์ที่ยอดตกพยักหน้าช้าๆ เหมือนเพิ่งเห็นทางออกจากความกังวลในหัวตัวเอง"
            },
            {
                  "label": "นั่งอยู่เป็นเพื่อนเงียบๆ: \"ไม่ต้องรีบเก่งก็ได้ แค่รู้สึกยังไงก็เล่าให้ฟังได้เลย\"",
                  "effects": {
                        "empathy": 2,
                        "courage": -1,
                        "spirit": 8,
                        "starlight": -1,
                        "awareness": 1
                  },
                  "playerInsight": {
                        "title": "ผู้สร้างพื้นที่ปลอดภัยทางใจ",
                        "text": "คุณรู้ว่าบางครั้งการรับฟังอย่างไม่ตัดสินมีพลังฮีลใจมากกว่าคำแนะนำยาวๆ"
                  },
                  "log": "แมวส้มสายคอนเทนต์ที่ยอดตกถอนหายใจยาวอย่างโล่งอก แววตาดูอ่อนโยนและผ่อนคลายลงมาก"
            },
            {
                  "label": "ชวนลงมือก้าวเล็กๆ ทันที: \"ลองทำก้าวที่เล็กที่สุดที่ไม่กดดันตัวเองสักหนึ่งอย่างไหม?\"",
                  "effects": {
                        "courage": 2,
                        "wisdom": -1,
                        "spirit": -4,
                        "starlight": 1,
                        "awareness": 1
                  },
                  "playerInsight": {
                        "title": "ผู้ปลดล็อกด้วยก้าวเล็กๆ",
                        "text": "คุณกล้าขยับออกจากจุดเดิมด้วยสเต็ปที่พอดีตัว ไม่รอให้พร้อมร้อยเปอร์เซ็นต์"
                  },
                  "log": "แมวส้มสายคอนเทนต์ที่ยอดตกเริ่มมีประกายไฟในตาอีกครั้ง พร้อมลองขยับก้าวแรกแบบไม่กดดัน"
            },
            {
                  "label": "ชวนเช็กขอบเขตใจ: \"ตอนนี้เรากำลังแบกความคาดหวังของคนอื่นไว้มากเกินไปหรือเปล่า?\"",
                  "effects": {
                        "wisdom": 1,
                        "empathy": 1,
                        "courage": -1,
                        "spirit": 5,
                        "starlight": 1,
                        "awareness": 1
                  },
                  "playerInsight": {
                        "title": "ผู้รู้จักวางขอบเขตให้ใจ",
                        "text": "คุณเริ่มมองเห็นชัดว่าเรื่องไหนเป็นหน้าที่ของใจเรา และเรื่องไหนควรวางลง"
                  },
                  "log": "แมวส้มสายคอนเทนต์ที่ยอดตกนิ่งคิดสักพัก ก่อนยิ้มรับเหมือนเพิ่งอนุญาตให้ตัวเองได้พักจากแรงกดดัน"
            },
            {
                  "label": "ชวนส่งต่อพลังบวกแบบจริงใจ: \"วันนี้แค่ผ่านเรื่องหนักๆ มาได้ก็ถือว่าเก่งมากแล้วนะ\"",
                  "effects": {
                        "empathy": 1,
                        "courage": 1,
                        "wisdom": -1,
                        "spirit": 9,
                        "starlight": -1,
                        "awareness": 1
                  },
                  "playerInsight": {
                        "title": "ผู้เห็นคุณค่าในความพยายามเล็กๆ",
                        "text": "คุณไม่ลืมชื่นชมตัวเองและคนรอบข้างแม้ในวันที่ผลลัพธ์ยังไม่สมบูรณ์แบบ"
                  },
                  "log": "บรรยากาศรอบตัวอุ่นขึ้นทันตา แมวส้มสายคอนเทนต์ที่ยอดตกยิ้มกว้างขึ้นอย่างเห็นได้ชัด"
            }
      ]
},
      "enc_c24": {
      "chapter": "อีเวนต์สุ่มระหว่างทาง • โหรกระต่ายส่องใจ",
      "badge": "✨ อีเวนต์สุ่มเจอเพื่อน",
      "title": "เต่าน้อยที่เปรียบเทียบจังหวะชีวิต",
      "location": "ทางเดินหินมอสส์",
      "mood": "\"เห็นเพื่อนวิ่งนำไปไกลแล้วรู้สึกว่าตัวเองช้าเกินไป\"",
      "hint": "ฟังเสียงข้างในอย่างซื่อสัตย์ แล้วเลือกทางที่ใจสบายที่สุดในจังหวะนี้",
      "paragraphs": [
            "ระหว่างทาง มูน่าพบกับ **เต่าน้อยที่เปรียบเทียบจังหวะชีวิต** ที่กำลังว้าวุ่นใจอยู่ (เห็นเพื่อนวิ่งนำไปไกลแล้วรู้สึกว่าตัวเองช้าเกินไป)",
            "มูน่าเปิดโหมดโหรกระต่าย ชวนทั้งเขาและ **ตัวคุณ** มาลองเช็กอินความรู้สึกข้างใน:"
      ],
      "choices": [
            {
                  "label": "ชวนถอดบทเรียนอย่างใจเย็น: \"ลองแยกเรื่องจริงออกจากความกลัวในหัวดูก่อนไหม?\"",
                  "effects": {
                        "wisdom": 2,
                        "empathy": -1,
                        "spirit": -3,
                        "starlight": 2,
                        "awareness": 1
                  },
                  "playerInsight": {
                        "title": "ผู้แยกข้อเท็จจริงออกจากความกังวล",
                        "text": "คุณเก่งในการใช้สติดึงตัวเองกลับมาอยู่กับความจริง แทนที่จะไหลไปตามความกลัว"
                  },
                  "log": "เต่าน้อยที่เปรียบเทียบจังหวะชีวิตพยักหน้าช้าๆ เหมือนเพิ่งเห็นทางออกจากความกังวลในหัวตัวเอง"
            },
            {
                  "label": "นั่งอยู่เป็นเพื่อนเงียบๆ: \"ไม่ต้องรีบเก่งก็ได้ แค่รู้สึกยังไงก็เล่าให้ฟังได้เลย\"",
                  "effects": {
                        "empathy": 2,
                        "courage": -1,
                        "spirit": 8,
                        "starlight": -1,
                        "awareness": 1
                  },
                  "playerInsight": {
                        "title": "ผู้สร้างพื้นที่ปลอดภัยทางใจ",
                        "text": "คุณรู้ว่าบางครั้งการรับฟังอย่างไม่ตัดสินมีพลังฮีลใจมากกว่าคำแนะนำยาวๆ"
                  },
                  "log": "เต่าน้อยที่เปรียบเทียบจังหวะชีวิตถอนหายใจยาวอย่างโล่งอก แววตาดูอ่อนโยนและผ่อนคลายลงมาก"
            },
            {
                  "label": "ชวนลงมือก้าวเล็กๆ ทันที: \"ลองทำก้าวที่เล็กที่สุดที่ไม่กดดันตัวเองสักหนึ่งอย่างไหม?\"",
                  "effects": {
                        "courage": 2,
                        "wisdom": -1,
                        "spirit": -4,
                        "starlight": 1,
                        "awareness": 1
                  },
                  "playerInsight": {
                        "title": "ผู้ปลดล็อกด้วยก้าวเล็กๆ",
                        "text": "คุณกล้าขยับออกจากจุดเดิมด้วยสเต็ปที่พอดีตัว ไม่รอให้พร้อมร้อยเปอร์เซ็นต์"
                  },
                  "log": "เต่าน้อยที่เปรียบเทียบจังหวะชีวิตเริ่มมีประกายไฟในตาอีกครั้ง พร้อมลองขยับก้าวแรกแบบไม่กดดัน"
            },
            {
                  "label": "ชวนเช็กขอบเขตใจ: \"ตอนนี้เรากำลังแบกความคาดหวังของคนอื่นไว้มากเกินไปหรือเปล่า?\"",
                  "effects": {
                        "wisdom": 1,
                        "empathy": 1,
                        "courage": -1,
                        "spirit": 5,
                        "starlight": 1,
                        "awareness": 1
                  },
                  "playerInsight": {
                        "title": "ผู้รู้จักวางขอบเขตให้ใจ",
                        "text": "คุณเริ่มมองเห็นชัดว่าเรื่องไหนเป็นหน้าที่ของใจเรา และเรื่องไหนควรวางลง"
                  },
                  "log": "เต่าน้อยที่เปรียบเทียบจังหวะชีวิตนิ่งคิดสักพัก ก่อนยิ้มรับเหมือนเพิ่งอนุญาตให้ตัวเองได้พักจากแรงกดดัน"
            },
            {
                  "label": "ชวนส่งต่อพลังบวกแบบจริงใจ: \"วันนี้แค่ผ่านเรื่องหนักๆ มาได้ก็ถือว่าเก่งมากแล้วนะ\"",
                  "effects": {
                        "empathy": 1,
                        "courage": 1,
                        "wisdom": -1,
                        "spirit": 9,
                        "starlight": -1,
                        "awareness": 1
                  },
                  "playerInsight": {
                        "title": "ผู้เห็นคุณค่าในความพยายามเล็กๆ",
                        "text": "คุณไม่ลืมชื่นชมตัวเองและคนรอบข้างแม้ในวันที่ผลลัพธ์ยังไม่สมบูรณ์แบบ"
                  },
                  "log": "บรรยากาศรอบตัวอุ่นขึ้นทันตา เต่าน้อยที่เปรียบเทียบจังหวะชีวิตยิ้มกว้างขึ้นอย่างเห็นได้ชัด"
            }
      ]
},
      "enc_c25": {
      "chapter": "อีเวนต์สุ่มระหว่างทาง • โหรกระต่ายส่องใจ",
      "badge": "✨ อีเวนต์สุ่มเจอเพื่อน",
      "title": "หมาป่าอินโทรเวิร์ตที่ฝืนเข้าสังคม",
      "location": "ลานแคมป์ไฟริมป่า",
      "mood": "\"กลัวโดนหาว่าหยิ่งเลยฝืนยิ้มทั้งที่แบตสังคมหมด\"",
      "hint": "ฟังเสียงข้างในอย่างซื่อสัตย์ แล้วเลือกทางที่ใจสบายที่สุดในจังหวะนี้",
      "paragraphs": [
            "ระหว่างทาง มูน่าพบกับ **หมาป่าอินโทรเวิร์ตที่ฝืนเข้าสังคม** ที่กำลังว้าวุ่นใจอยู่ (กลัวโดนหาว่าหยิ่งเลยฝืนยิ้มทั้งที่แบตสังคมหมด)",
            "มูน่าเปิดโหมดโหรกระต่าย ชวนทั้งเขาและ **ตัวคุณ** มาลองเช็กอินความรู้สึกข้างใน:"
      ],
      "choices": [
            {
                  "label": "ชวนถอดบทเรียนอย่างใจเย็น: \"ลองแยกเรื่องจริงออกจากความกลัวในหัวดูก่อนไหม?\"",
                  "effects": {
                        "wisdom": 2,
                        "empathy": -1,
                        "spirit": -3,
                        "starlight": 2,
                        "awareness": 1
                  },
                  "playerInsight": {
                        "title": "ผู้แยกข้อเท็จจริงออกจากความกังวล",
                        "text": "คุณเก่งในการใช้สติดึงตัวเองกลับมาอยู่กับความจริง แทนที่จะไหลไปตามความกลัว"
                  },
                  "log": "หมาป่าอินโทรเวิร์ตที่ฝืนเข้าสังคมพยักหน้าช้าๆ เหมือนเพิ่งเห็นทางออกจากความกังวลในหัวตัวเอง"
            },
            {
                  "label": "นั่งอยู่เป็นเพื่อนเงียบๆ: \"ไม่ต้องรีบเก่งก็ได้ แค่รู้สึกยังไงก็เล่าให้ฟังได้เลย\"",
                  "effects": {
                        "empathy": 2,
                        "courage": -1,
                        "spirit": 8,
                        "starlight": -1,
                        "awareness": 1
                  },
                  "playerInsight": {
                        "title": "ผู้สร้างพื้นที่ปลอดภัยทางใจ",
                        "text": "คุณรู้ว่าบางครั้งการรับฟังอย่างไม่ตัดสินมีพลังฮีลใจมากกว่าคำแนะนำยาวๆ"
                  },
                  "log": "หมาป่าอินโทรเวิร์ตที่ฝืนเข้าสังคมถอนหายใจยาวอย่างโล่งอก แววตาดูอ่อนโยนและผ่อนคลายลงมาก"
            },
            {
                  "label": "ชวนลงมือก้าวเล็กๆ ทันที: \"ลองทำก้าวที่เล็กที่สุดที่ไม่กดดันตัวเองสักหนึ่งอย่างไหม?\"",
                  "effects": {
                        "courage": 2,
                        "wisdom": -1,
                        "spirit": -4,
                        "starlight": 1,
                        "awareness": 1
                  },
                  "playerInsight": {
                        "title": "ผู้ปลดล็อกด้วยก้าวเล็กๆ",
                        "text": "คุณกล้าขยับออกจากจุดเดิมด้วยสเต็ปที่พอดีตัว ไม่รอให้พร้อมร้อยเปอร์เซ็นต์"
                  },
                  "log": "หมาป่าอินโทรเวิร์ตที่ฝืนเข้าสังคมเริ่มมีประกายไฟในตาอีกครั้ง พร้อมลองขยับก้าวแรกแบบไม่กดดัน"
            },
            {
                  "label": "ชวนเช็กขอบเขตใจ: \"ตอนนี้เรากำลังแบกความคาดหวังของคนอื่นไว้มากเกินไปหรือเปล่า?\"",
                  "effects": {
                        "wisdom": 1,
                        "empathy": 1,
                        "courage": -1,
                        "spirit": 5,
                        "starlight": 1,
                        "awareness": 1
                  },
                  "playerInsight": {
                        "title": "ผู้รู้จักวางขอบเขตให้ใจ",
                        "text": "คุณเริ่มมองเห็นชัดว่าเรื่องไหนเป็นหน้าที่ของใจเรา และเรื่องไหนควรวางลง"
                  },
                  "log": "หมาป่าอินโทรเวิร์ตที่ฝืนเข้าสังคมนิ่งคิดสักพัก ก่อนยิ้มรับเหมือนเพิ่งอนุญาตให้ตัวเองได้พักจากแรงกดดัน"
            },
            {
                  "label": "ชวนส่งต่อพลังบวกแบบจริงใจ: \"วันนี้แค่ผ่านเรื่องหนักๆ มาได้ก็ถือว่าเก่งมากแล้วนะ\"",
                  "effects": {
                        "empathy": 1,
                        "courage": 1,
                        "wisdom": -1,
                        "spirit": 9,
                        "starlight": -1,
                        "awareness": 1
                  },
                  "playerInsight": {
                        "title": "ผู้เห็นคุณค่าในความพยายามเล็กๆ",
                        "text": "คุณไม่ลืมชื่นชมตัวเองและคนรอบข้างแม้ในวันที่ผลลัพธ์ยังไม่สมบูรณ์แบบ"
                  },
                  "log": "บรรยากาศรอบตัวอุ่นขึ้นทันตา หมาป่าอินโทรเวิร์ตที่ฝืนเข้าสังคมยิ้มกว้างขึ้นอย่างเห็นได้ชัด"
            }
      ]
},
      "enc_c26": {
      "chapter": "อีเวนต์สุ่มระหว่างทาง • โหรกระต่ายส่องใจ",
      "badge": "✨ อีเวนต์สุ่มเจอเพื่อน",
      "title": "กวางนักออกแบบที่โดนคอมเมนต์แรง",
      "location": "สตูดิโอกลางแจ้ง",
      "mood": "\"คำวิจารณ์เดียวทำให้ลืมผลงานดีๆ ที่ทำมาทั้งหมด\"",
      "hint": "ฟังเสียงข้างในอย่างซื่อสัตย์ แล้วเลือกทางที่ใจสบายที่สุดในจังหวะนี้",
      "paragraphs": [
            "ระหว่างทาง มูน่าพบกับ **กวางนักออกแบบที่โดนคอมเมนต์แรง** ที่กำลังว้าวุ่นใจอยู่ (คำวิจารณ์เดียวทำให้ลืมผลงานดีๆ ที่ทำมาทั้งหมด)",
            "มูน่าเปิดโหมดโหรกระต่าย ชวนทั้งเขาและ **ตัวคุณ** มาลองเช็กอินความรู้สึกข้างใน:"
      ],
      "choices": [
            {
                  "label": "ชวนถอดบทเรียนอย่างใจเย็น: \"ลองแยกเรื่องจริงออกจากความกลัวในหัวดูก่อนไหม?\"",
                  "effects": {
                        "wisdom": 2,
                        "empathy": -1,
                        "spirit": -3,
                        "starlight": 2,
                        "awareness": 1
                  },
                  "playerInsight": {
                        "title": "ผู้แยกข้อเท็จจริงออกจากความกังวล",
                        "text": "คุณเก่งในการใช้สติดึงตัวเองกลับมาอยู่กับความจริง แทนที่จะไหลไปตามความกลัว"
                  },
                  "log": "กวางนักออกแบบที่โดนคอมเมนต์แรงพยักหน้าช้าๆ เหมือนเพิ่งเห็นทางออกจากความกังวลในหัวตัวเอง"
            },
            {
                  "label": "นั่งอยู่เป็นเพื่อนเงียบๆ: \"ไม่ต้องรีบเก่งก็ได้ แค่รู้สึกยังไงก็เล่าให้ฟังได้เลย\"",
                  "effects": {
                        "empathy": 2,
                        "courage": -1,
                        "spirit": 8,
                        "starlight": -1,
                        "awareness": 1
                  },
                  "playerInsight": {
                        "title": "ผู้สร้างพื้นที่ปลอดภัยทางใจ",
                        "text": "คุณรู้ว่าบางครั้งการรับฟังอย่างไม่ตัดสินมีพลังฮีลใจมากกว่าคำแนะนำยาวๆ"
                  },
                  "log": "กวางนักออกแบบที่โดนคอมเมนต์แรงถอนหายใจยาวอย่างโล่งอก แววตาดูอ่อนโยนและผ่อนคลายลงมาก"
            },
            {
                  "label": "ชวนลงมือก้าวเล็กๆ ทันที: \"ลองทำก้าวที่เล็กที่สุดที่ไม่กดดันตัวเองสักหนึ่งอย่างไหม?\"",
                  "effects": {
                        "courage": 2,
                        "wisdom": -1,
                        "spirit": -4,
                        "starlight": 1,
                        "awareness": 1
                  },
                  "playerInsight": {
                        "title": "ผู้ปลดล็อกด้วยก้าวเล็กๆ",
                        "text": "คุณกล้าขยับออกจากจุดเดิมด้วยสเต็ปที่พอดีตัว ไม่รอให้พร้อมร้อยเปอร์เซ็นต์"
                  },
                  "log": "กวางนักออกแบบที่โดนคอมเมนต์แรงเริ่มมีประกายไฟในตาอีกครั้ง พร้อมลองขยับก้าวแรกแบบไม่กดดัน"
            },
            {
                  "label": "ชวนเช็กขอบเขตใจ: \"ตอนนี้เรากำลังแบกความคาดหวังของคนอื่นไว้มากเกินไปหรือเปล่า?\"",
                  "effects": {
                        "wisdom": 1,
                        "empathy": 1,
                        "courage": -1,
                        "spirit": 5,
                        "starlight": 1,
                        "awareness": 1
                  },
                  "playerInsight": {
                        "title": "ผู้รู้จักวางขอบเขตให้ใจ",
                        "text": "คุณเริ่มมองเห็นชัดว่าเรื่องไหนเป็นหน้าที่ของใจเรา และเรื่องไหนควรวางลง"
                  },
                  "log": "กวางนักออกแบบที่โดนคอมเมนต์แรงนิ่งคิดสักพัก ก่อนยิ้มรับเหมือนเพิ่งอนุญาตให้ตัวเองได้พักจากแรงกดดัน"
            },
            {
                  "label": "ชวนส่งต่อพลังบวกแบบจริงใจ: \"วันนี้แค่ผ่านเรื่องหนักๆ มาได้ก็ถือว่าเก่งมากแล้วนะ\"",
                  "effects": {
                        "empathy": 1,
                        "courage": 1,
                        "wisdom": -1,
                        "spirit": 9,
                        "starlight": -1,
                        "awareness": 1
                  },
                  "playerInsight": {
                        "title": "ผู้เห็นคุณค่าในความพยายามเล็กๆ",
                        "text": "คุณไม่ลืมชื่นชมตัวเองและคนรอบข้างแม้ในวันที่ผลลัพธ์ยังไม่สมบูรณ์แบบ"
                  },
                  "log": "บรรยากาศรอบตัวอุ่นขึ้นทันตา กวางนักออกแบบที่โดนคอมเมนต์แรงยิ้มกว้างขึ้นอย่างเห็นได้ชัด"
            }
      ]
},
      "enc_c27": {
      "chapter": "อีเวนต์สุ่มระหว่างทาง • โหรกระต่ายส่องใจ",
      "badge": "✨ อีเวนต์สุ่มเจอเพื่อน",
      "title": "แร็กคูนสายมัลติทาสก์",
      "location": "โต๊ะทำงานใต้แสงตะเกียง",
      "mood": "\"เปิดสิบแท็บพร้อมกันแต่ทำไม่เสร็จสักอย่าง\"",
      "hint": "ฟังเสียงข้างในอย่างซื่อสัตย์ แล้วเลือกทางที่ใจสบายที่สุดในจังหวะนี้",
      "paragraphs": [
            "ระหว่างทาง มูน่าพบกับ **แร็กคูนสายมัลติทาสก์** ที่กำลังว้าวุ่นใจอยู่ (เปิดสิบแท็บพร้อมกันแต่ทำไม่เสร็จสักอย่าง)",
            "มูน่าเปิดโหมดโหรกระต่าย ชวนทั้งเขาและ **ตัวคุณ** มาลองเช็กอินความรู้สึกข้างใน:"
      ],
      "choices": [
            {
                  "label": "ชวนถอดบทเรียนอย่างใจเย็น: \"ลองแยกเรื่องจริงออกจากความกลัวในหัวดูก่อนไหม?\"",
                  "effects": {
                        "wisdom": 2,
                        "empathy": -1,
                        "spirit": -3,
                        "starlight": 2,
                        "awareness": 1
                  },
                  "playerInsight": {
                        "title": "ผู้แยกข้อเท็จจริงออกจากความกังวล",
                        "text": "คุณเก่งในการใช้สติดึงตัวเองกลับมาอยู่กับความจริง แทนที่จะไหลไปตามความกลัว"
                  },
                  "log": "แร็กคูนสายมัลติทาสก์พยักหน้าช้าๆ เหมือนเพิ่งเห็นทางออกจากความกังวลในหัวตัวเอง"
            },
            {
                  "label": "นั่งอยู่เป็นเพื่อนเงียบๆ: \"ไม่ต้องรีบเก่งก็ได้ แค่รู้สึกยังไงก็เล่าให้ฟังได้เลย\"",
                  "effects": {
                        "empathy": 2,
                        "courage": -1,
                        "spirit": 8,
                        "starlight": -1,
                        "awareness": 1
                  },
                  "playerInsight": {
                        "title": "ผู้สร้างพื้นที่ปลอดภัยทางใจ",
                        "text": "คุณรู้ว่าบางครั้งการรับฟังอย่างไม่ตัดสินมีพลังฮีลใจมากกว่าคำแนะนำยาวๆ"
                  },
                  "log": "แร็กคูนสายมัลติทาสก์ถอนหายใจยาวอย่างโล่งอก แววตาดูอ่อนโยนและผ่อนคลายลงมาก"
            },
            {
                  "label": "ชวนลงมือก้าวเล็กๆ ทันที: \"ลองทำก้าวที่เล็กที่สุดที่ไม่กดดันตัวเองสักหนึ่งอย่างไหม?\"",
                  "effects": {
                        "courage": 2,
                        "wisdom": -1,
                        "spirit": -4,
                        "starlight": 1,
                        "awareness": 1
                  },
                  "playerInsight": {
                        "title": "ผู้ปลดล็อกด้วยก้าวเล็กๆ",
                        "text": "คุณกล้าขยับออกจากจุดเดิมด้วยสเต็ปที่พอดีตัว ไม่รอให้พร้อมร้อยเปอร์เซ็นต์"
                  },
                  "log": "แร็กคูนสายมัลติทาสก์เริ่มมีประกายไฟในตาอีกครั้ง พร้อมลองขยับก้าวแรกแบบไม่กดดัน"
            },
            {
                  "label": "ชวนเช็กขอบเขตใจ: \"ตอนนี้เรากำลังแบกความคาดหวังของคนอื่นไว้มากเกินไปหรือเปล่า?\"",
                  "effects": {
                        "wisdom": 1,
                        "empathy": 1,
                        "courage": -1,
                        "spirit": 5,
                        "starlight": 1,
                        "awareness": 1
                  },
                  "playerInsight": {
                        "title": "ผู้รู้จักวางขอบเขตให้ใจ",
                        "text": "คุณเริ่มมองเห็นชัดว่าเรื่องไหนเป็นหน้าที่ของใจเรา และเรื่องไหนควรวางลง"
                  },
                  "log": "แร็กคูนสายมัลติทาสก์นิ่งคิดสักพัก ก่อนยิ้มรับเหมือนเพิ่งอนุญาตให้ตัวเองได้พักจากแรงกดดัน"
            },
            {
                  "label": "ชวนส่งต่อพลังบวกแบบจริงใจ: \"วันนี้แค่ผ่านเรื่องหนักๆ มาได้ก็ถือว่าเก่งมากแล้วนะ\"",
                  "effects": {
                        "empathy": 1,
                        "courage": 1,
                        "wisdom": -1,
                        "spirit": 9,
                        "starlight": -1,
                        "awareness": 1
                  },
                  "playerInsight": {
                        "title": "ผู้เห็นคุณค่าในความพยายามเล็กๆ",
                        "text": "คุณไม่ลืมชื่นชมตัวเองและคนรอบข้างแม้ในวันที่ผลลัพธ์ยังไม่สมบูรณ์แบบ"
                  },
                  "log": "บรรยากาศรอบตัวอุ่นขึ้นทันตา แร็กคูนสายมัลติทาสก์ยิ้มกว้างขึ้นอย่างเห็นได้ชัด"
            }
      ]
},
      "enc_c28": {
      "chapter": "อีเวนต์สุ่มระหว่างทาง • โหรกระต่ายส่องใจ",
      "badge": "✨ อีเวนต์สุ่มเจอเพื่อน",
      "title": "นกกระจอกที่กลัวการปฏิเสธ",
      "location": "ซุ้มประตูตลาดกลางคืน",
      "mood": "\"ตอบตกลงทุกคำขอเพราะกลัวคนอื่นไม่ชอบ\"",
      "hint": "ฟังเสียงข้างในอย่างซื่อสัตย์ แล้วเลือกทางที่ใจสบายที่สุดในจังหวะนี้",
      "paragraphs": [
            "ระหว่างทาง มูน่าพบกับ **นกกระจอกที่กลัวการปฏิเสธ** ที่กำลังว้าวุ่นใจอยู่ (ตอบตกลงทุกคำขอเพราะกลัวคนอื่นไม่ชอบ)",
            "มูน่าเปิดโหมดโหรกระต่าย ชวนทั้งเขาและ **ตัวคุณ** มาลองเช็กอินความรู้สึกข้างใน:"
      ],
      "choices": [
            {
                  "label": "ชวนถอดบทเรียนอย่างใจเย็น: \"ลองแยกเรื่องจริงออกจากความกลัวในหัวดูก่อนไหม?\"",
                  "effects": {
                        "wisdom": 2,
                        "empathy": -1,
                        "spirit": -3,
                        "starlight": 2,
                        "awareness": 1
                  },
                  "playerInsight": {
                        "title": "ผู้แยกข้อเท็จจริงออกจากความกังวล",
                        "text": "คุณเก่งในการใช้สติดึงตัวเองกลับมาอยู่กับความจริง แทนที่จะไหลไปตามความกลัว"
                  },
                  "log": "นกกระจอกที่กลัวการปฏิเสธพยักหน้าช้าๆ เหมือนเพิ่งเห็นทางออกจากความกังวลในหัวตัวเอง"
            },
            {
                  "label": "นั่งอยู่เป็นเพื่อนเงียบๆ: \"ไม่ต้องรีบเก่งก็ได้ แค่รู้สึกยังไงก็เล่าให้ฟังได้เลย\"",
                  "effects": {
                        "empathy": 2,
                        "courage": -1,
                        "spirit": 8,
                        "starlight": -1,
                        "awareness": 1
                  },
                  "playerInsight": {
                        "title": "ผู้สร้างพื้นที่ปลอดภัยทางใจ",
                        "text": "คุณรู้ว่าบางครั้งการรับฟังอย่างไม่ตัดสินมีพลังฮีลใจมากกว่าคำแนะนำยาวๆ"
                  },
                  "log": "นกกระจอกที่กลัวการปฏิเสธถอนหายใจยาวอย่างโล่งอก แววตาดูอ่อนโยนและผ่อนคลายลงมาก"
            },
            {
                  "label": "ชวนลงมือก้าวเล็กๆ ทันที: \"ลองทำก้าวที่เล็กที่สุดที่ไม่กดดันตัวเองสักหนึ่งอย่างไหม?\"",
                  "effects": {
                        "courage": 2,
                        "wisdom": -1,
                        "spirit": -4,
                        "starlight": 1,
                        "awareness": 1
                  },
                  "playerInsight": {
                        "title": "ผู้ปลดล็อกด้วยก้าวเล็กๆ",
                        "text": "คุณกล้าขยับออกจากจุดเดิมด้วยสเต็ปที่พอดีตัว ไม่รอให้พร้อมร้อยเปอร์เซ็นต์"
                  },
                  "log": "นกกระจอกที่กลัวการปฏิเสธเริ่มมีประกายไฟในตาอีกครั้ง พร้อมลองขยับก้าวแรกแบบไม่กดดัน"
            },
            {
                  "label": "ชวนเช็กขอบเขตใจ: \"ตอนนี้เรากำลังแบกความคาดหวังของคนอื่นไว้มากเกินไปหรือเปล่า?\"",
                  "effects": {
                        "wisdom": 1,
                        "empathy": 1,
                        "courage": -1,
                        "spirit": 5,
                        "starlight": 1,
                        "awareness": 1
                  },
                  "playerInsight": {
                        "title": "ผู้รู้จักวางขอบเขตให้ใจ",
                        "text": "คุณเริ่มมองเห็นชัดว่าเรื่องไหนเป็นหน้าที่ของใจเรา และเรื่องไหนควรวางลง"
                  },
                  "log": "นกกระจอกที่กลัวการปฏิเสธนิ่งคิดสักพัก ก่อนยิ้มรับเหมือนเพิ่งอนุญาตให้ตัวเองได้พักจากแรงกดดัน"
            },
            {
                  "label": "ชวนส่งต่อพลังบวกแบบจริงใจ: \"วันนี้แค่ผ่านเรื่องหนักๆ มาได้ก็ถือว่าเก่งมากแล้วนะ\"",
                  "effects": {
                        "empathy": 1,
                        "courage": 1,
                        "wisdom": -1,
                        "spirit": 9,
                        "starlight": -1,
                        "awareness": 1
                  },
                  "playerInsight": {
                        "title": "ผู้เห็นคุณค่าในความพยายามเล็กๆ",
                        "text": "คุณไม่ลืมชื่นชมตัวเองและคนรอบข้างแม้ในวันที่ผลลัพธ์ยังไม่สมบูรณ์แบบ"
                  },
                  "log": "บรรยากาศรอบตัวอุ่นขึ้นทันตา นกกระจอกที่กลัวการปฏิเสธยิ้มกว้างขึ้นอย่างเห็นได้ชัด"
            }
      ]
},
      "enc_c29": {
      "chapter": "อีเวนต์สุ่มระหว่างทาง • โหรกระต่ายส่องใจ",
      "badge": "✨ อีเวนต์สุ่มเจอเพื่อน",
      "title": "หมีแพนด้าสายผัดวันประกันพรุ่ง",
      "location": "เปลญวนใต้ต้นไผ่",
      "mood": "\"รู้ว่าต้องเริ่มแต่ใจกลัวทำออกมาไม่ดีพอเลยไม่เริ่มสักที\"",
      "hint": "ฟังเสียงข้างในอย่างซื่อสัตย์ แล้วเลือกทางที่ใจสบายที่สุดในจังหวะนี้",
      "paragraphs": [
            "ระหว่างทาง มูน่าพบกับ **หมีแพนด้าสายผัดวันประกันพรุ่ง** ที่กำลังว้าวุ่นใจอยู่ (รู้ว่าต้องเริ่มแต่ใจกลัวทำออกมาไม่ดีพอเลยไม่เริ่มสักที)",
            "มูน่าเปิดโหมดโหรกระต่าย ชวนทั้งเขาและ **ตัวคุณ** มาลองเช็กอินความรู้สึกข้างใน:"
      ],
      "choices": [
            {
                  "label": "ชวนถอดบทเรียนอย่างใจเย็น: \"ลองแยกเรื่องจริงออกจากความกลัวในหัวดูก่อนไหม?\"",
                  "effects": {
                        "wisdom": 2,
                        "empathy": -1,
                        "spirit": -3,
                        "starlight": 2,
                        "awareness": 1
                  },
                  "playerInsight": {
                        "title": "ผู้แยกข้อเท็จจริงออกจากความกังวล",
                        "text": "คุณเก่งในการใช้สติดึงตัวเองกลับมาอยู่กับความจริง แทนที่จะไหลไปตามความกลัว"
                  },
                  "log": "หมีแพนด้าสายผัดวันประกันพรุ่งพยักหน้าช้าๆ เหมือนเพิ่งเห็นทางออกจากความกังวลในหัวตัวเอง"
            },
            {
                  "label": "นั่งอยู่เป็นเพื่อนเงียบๆ: \"ไม่ต้องรีบเก่งก็ได้ แค่รู้สึกยังไงก็เล่าให้ฟังได้เลย\"",
                  "effects": {
                        "empathy": 2,
                        "courage": -1,
                        "spirit": 8,
                        "starlight": -1,
                        "awareness": 1
                  },
                  "playerInsight": {
                        "title": "ผู้สร้างพื้นที่ปลอดภัยทางใจ",
                        "text": "คุณรู้ว่าบางครั้งการรับฟังอย่างไม่ตัดสินมีพลังฮีลใจมากกว่าคำแนะนำยาวๆ"
                  },
                  "log": "หมีแพนด้าสายผัดวันประกันพรุ่งถอนหายใจยาวอย่างโล่งอก แววตาดูอ่อนโยนและผ่อนคลายลงมาก"
            },
            {
                  "label": "ชวนลงมือก้าวเล็กๆ ทันที: \"ลองทำก้าวที่เล็กที่สุดที่ไม่กดดันตัวเองสักหนึ่งอย่างไหม?\"",
                  "effects": {
                        "courage": 2,
                        "wisdom": -1,
                        "spirit": -4,
                        "starlight": 1,
                        "awareness": 1
                  },
                  "playerInsight": {
                        "title": "ผู้ปลดล็อกด้วยก้าวเล็กๆ",
                        "text": "คุณกล้าขยับออกจากจุดเดิมด้วยสเต็ปที่พอดีตัว ไม่รอให้พร้อมร้อยเปอร์เซ็นต์"
                  },
                  "log": "หมีแพนด้าสายผัดวันประกันพรุ่งเริ่มมีประกายไฟในตาอีกครั้ง พร้อมลองขยับก้าวแรกแบบไม่กดดัน"
            },
            {
                  "label": "ชวนเช็กขอบเขตใจ: \"ตอนนี้เรากำลังแบกความคาดหวังของคนอื่นไว้มากเกินไปหรือเปล่า?\"",
                  "effects": {
                        "wisdom": 1,
                        "empathy": 1,
                        "courage": -1,
                        "spirit": 5,
                        "starlight": 1,
                        "awareness": 1
                  },
                  "playerInsight": {
                        "title": "ผู้รู้จักวางขอบเขตให้ใจ",
                        "text": "คุณเริ่มมองเห็นชัดว่าเรื่องไหนเป็นหน้าที่ของใจเรา และเรื่องไหนควรวางลง"
                  },
                  "log": "หมีแพนด้าสายผัดวันประกันพรุ่งนิ่งคิดสักพัก ก่อนยิ้มรับเหมือนเพิ่งอนุญาตให้ตัวเองได้พักจากแรงกดดัน"
            },
            {
                  "label": "ชวนส่งต่อพลังบวกแบบจริงใจ: \"วันนี้แค่ผ่านเรื่องหนักๆ มาได้ก็ถือว่าเก่งมากแล้วนะ\"",
                  "effects": {
                        "empathy": 1,
                        "courage": 1,
                        "wisdom": -1,
                        "spirit": 9,
                        "starlight": -1,
                        "awareness": 1
                  },
                  "playerInsight": {
                        "title": "ผู้เห็นคุณค่าในความพยายามเล็กๆ",
                        "text": "คุณไม่ลืมชื่นชมตัวเองและคนรอบข้างแม้ในวันที่ผลลัพธ์ยังไม่สมบูรณ์แบบ"
                  },
                  "log": "บรรยากาศรอบตัวอุ่นขึ้นทันตา หมีแพนด้าสายผัดวันประกันพรุ่งยิ้มกว้างขึ้นอย่างเห็นได้ชัด"
            }
      ]
},
      "enc_c30": {
      "chapter": "อีเวนต์สุ่มระหว่างทาง • โหรกระต่ายส่องใจ",
      "badge": "✨ อีเวนต์สุ่มเจอเพื่อน",
      "title": "สุนัขจิ้งจอกที่แอบเป็นอิมพอสเตอร์",
      "location": "เวทีประกาศรางวัลเล็กๆ",
      "mood": "\"ได้โอกาสดีแต่แอบคิดว่าตัวเองฟลุกและไม่คู่ควร\"",
      "hint": "ฟังเสียงข้างในอย่างซื่อสัตย์ แล้วเลือกทางที่ใจสบายที่สุดในจังหวะนี้",
      "paragraphs": [
            "ระหว่างทาง มูน่าพบกับ **สุนัขจิ้งจอกที่แอบเป็นอิมพอสเตอร์** ที่กำลังว้าวุ่นใจอยู่ (ได้โอกาสดีแต่แอบคิดว่าตัวเองฟลุกและไม่คู่ควร)",
            "มูน่าเปิดโหมดโหรกระต่าย ชวนทั้งเขาและ **ตัวคุณ** มาลองเช็กอินความรู้สึกข้างใน:"
      ],
      "choices": [
            {
                  "label": "ชวนถอดบทเรียนอย่างใจเย็น: \"ลองแยกเรื่องจริงออกจากความกลัวในหัวดูก่อนไหม?\"",
                  "effects": {
                        "wisdom": 2,
                        "empathy": -1,
                        "spirit": -3,
                        "starlight": 2,
                        "awareness": 1
                  },
                  "playerInsight": {
                        "title": "ผู้แยกข้อเท็จจริงออกจากความกังวล",
                        "text": "คุณเก่งในการใช้สติดึงตัวเองกลับมาอยู่กับความจริง แทนที่จะไหลไปตามความกลัว"
                  },
                  "log": "สุนัขจิ้งจอกที่แอบเป็นอิมพอสเตอร์พยักหน้าช้าๆ เหมือนเพิ่งเห็นทางออกจากความกังวลในหัวตัวเอง"
            },
            {
                  "label": "นั่งอยู่เป็นเพื่อนเงียบๆ: \"ไม่ต้องรีบเก่งก็ได้ แค่รู้สึกยังไงก็เล่าให้ฟังได้เลย\"",
                  "effects": {
                        "empathy": 2,
                        "courage": -1,
                        "spirit": 8,
                        "starlight": -1,
                        "awareness": 1
                  },
                  "playerInsight": {
                        "title": "ผู้สร้างพื้นที่ปลอดภัยทางใจ",
                        "text": "คุณรู้ว่าบางครั้งการรับฟังอย่างไม่ตัดสินมีพลังฮีลใจมากกว่าคำแนะนำยาวๆ"
                  },
                  "log": "สุนัขจิ้งจอกที่แอบเป็นอิมพอสเตอร์ถอนหายใจยาวอย่างโล่งอก แววตาดูอ่อนโยนและผ่อนคลายลงมาก"
            },
            {
                  "label": "ชวนลงมือก้าวเล็กๆ ทันที: \"ลองทำก้าวที่เล็กที่สุดที่ไม่กดดันตัวเองสักหนึ่งอย่างไหม?\"",
                  "effects": {
                        "courage": 2,
                        "wisdom": -1,
                        "spirit": -4,
                        "starlight": 1,
                        "awareness": 1
                  },
                  "playerInsight": {
                        "title": "ผู้ปลดล็อกด้วยก้าวเล็กๆ",
                        "text": "คุณกล้าขยับออกจากจุดเดิมด้วยสเต็ปที่พอดีตัว ไม่รอให้พร้อมร้อยเปอร์เซ็นต์"
                  },
                  "log": "สุนัขจิ้งจอกที่แอบเป็นอิมพอสเตอร์เริ่มมีประกายไฟในตาอีกครั้ง พร้อมลองขยับก้าวแรกแบบไม่กดดัน"
            },
            {
                  "label": "ชวนเช็กขอบเขตใจ: \"ตอนนี้เรากำลังแบกความคาดหวังของคนอื่นไว้มากเกินไปหรือเปล่า?\"",
                  "effects": {
                        "wisdom": 1,
                        "empathy": 1,
                        "courage": -1,
                        "spirit": 5,
                        "starlight": 1,
                        "awareness": 1
                  },
                  "playerInsight": {
                        "title": "ผู้รู้จักวางขอบเขตให้ใจ",
                        "text": "คุณเริ่มมองเห็นชัดว่าเรื่องไหนเป็นหน้าที่ของใจเรา และเรื่องไหนควรวางลง"
                  },
                  "log": "สุนัขจิ้งจอกที่แอบเป็นอิมพอสเตอร์นิ่งคิดสักพัก ก่อนยิ้มรับเหมือนเพิ่งอนุญาตให้ตัวเองได้พักจากแรงกดดัน"
            },
            {
                  "label": "ชวนส่งต่อพลังบวกแบบจริงใจ: \"วันนี้แค่ผ่านเรื่องหนักๆ มาได้ก็ถือว่าเก่งมากแล้วนะ\"",
                  "effects": {
                        "empathy": 1,
                        "courage": 1,
                        "wisdom": -1,
                        "spirit": 9,
                        "starlight": -1,
                        "awareness": 1
                  },
                  "playerInsight": {
                        "title": "ผู้เห็นคุณค่าในความพยายามเล็กๆ",
                        "text": "คุณไม่ลืมชื่นชมตัวเองและคนรอบข้างแม้ในวันที่ผลลัพธ์ยังไม่สมบูรณ์แบบ"
                  },
                  "log": "บรรยากาศรอบตัวอุ่นขึ้นทันตา สุนัขจิ้งจอกที่แอบเป็นอิมพอสเตอร์ยิ้มกว้างขึ้นอย่างเห็นได้ชัด"
            }
      ]
},
      "enc_c31": {
      "chapter": "อีเวนต์สุ่มระหว่างทาง • โหรกระต่ายส่องใจ",
      "badge": "✨ อีเวนต์สุ่มเจอเพื่อน",
      "title": "เพนกวินที่หลงทางจากกลุ่มเพื่อน",
      "location": "ท่าเรือหมอกจาง",
      "mood": "\"เพื่อนๆ แยกย้ายไปคนละเส้นทางจนรู้สึกเคว้ง\"",
      "hint": "ฟังเสียงข้างในอย่างซื่อสัตย์ แล้วเลือกทางที่ใจสบายที่สุดในจังหวะนี้",
      "paragraphs": [
            "ระหว่างทาง มูน่าพบกับ **เพนกวินที่หลงทางจากกลุ่มเพื่อน** ที่กำลังว้าวุ่นใจอยู่ (เพื่อนๆ แยกย้ายไปคนละเส้นทางจนรู้สึกเคว้ง)",
            "มูน่าเปิดโหมดโหรกระต่าย ชวนทั้งเขาและ **ตัวคุณ** มาลองเช็กอินความรู้สึกข้างใน:"
      ],
      "choices": [
            {
                  "label": "ชวนถอดบทเรียนอย่างใจเย็น: \"ลองแยกเรื่องจริงออกจากความกลัวในหัวดูก่อนไหม?\"",
                  "effects": {
                        "wisdom": 2,
                        "empathy": -1,
                        "spirit": -3,
                        "starlight": 2,
                        "awareness": 1
                  },
                  "playerInsight": {
                        "title": "ผู้แยกข้อเท็จจริงออกจากความกังวล",
                        "text": "คุณเก่งในการใช้สติดึงตัวเองกลับมาอยู่กับความจริง แทนที่จะไหลไปตามความกลัว"
                  },
                  "log": "เพนกวินที่หลงทางจากกลุ่มเพื่อนพยักหน้าช้าๆ เหมือนเพิ่งเห็นทางออกจากความกังวลในหัวตัวเอง"
            },
            {
                  "label": "นั่งอยู่เป็นเพื่อนเงียบๆ: \"ไม่ต้องรีบเก่งก็ได้ แค่รู้สึกยังไงก็เล่าให้ฟังได้เลย\"",
                  "effects": {
                        "empathy": 2,
                        "courage": -1,
                        "spirit": 8,
                        "starlight": -1,
                        "awareness": 1
                  },
                  "playerInsight": {
                        "title": "ผู้สร้างพื้นที่ปลอดภัยทางใจ",
                        "text": "คุณรู้ว่าบางครั้งการรับฟังอย่างไม่ตัดสินมีพลังฮีลใจมากกว่าคำแนะนำยาวๆ"
                  },
                  "log": "เพนกวินที่หลงทางจากกลุ่มเพื่อนถอนหายใจยาวอย่างโล่งอก แววตาดูอ่อนโยนและผ่อนคลายลงมาก"
            },
            {
                  "label": "ชวนลงมือก้าวเล็กๆ ทันที: \"ลองทำก้าวที่เล็กที่สุดที่ไม่กดดันตัวเองสักหนึ่งอย่างไหม?\"",
                  "effects": {
                        "courage": 2,
                        "wisdom": -1,
                        "spirit": -4,
                        "starlight": 1,
                        "awareness": 1
                  },
                  "playerInsight": {
                        "title": "ผู้ปลดล็อกด้วยก้าวเล็กๆ",
                        "text": "คุณกล้าขยับออกจากจุดเดิมด้วยสเต็ปที่พอดีตัว ไม่รอให้พร้อมร้อยเปอร์เซ็นต์"
                  },
                  "log": "เพนกวินที่หลงทางจากกลุ่มเพื่อนเริ่มมีประกายไฟในตาอีกครั้ง พร้อมลองขยับก้าวแรกแบบไม่กดดัน"
            },
            {
                  "label": "ชวนเช็กขอบเขตใจ: \"ตอนนี้เรากำลังแบกความคาดหวังของคนอื่นไว้มากเกินไปหรือเปล่า?\"",
                  "effects": {
                        "wisdom": 1,
                        "empathy": 1,
                        "courage": -1,
                        "spirit": 5,
                        "starlight": 1,
                        "awareness": 1
                  },
                  "playerInsight": {
                        "title": "ผู้รู้จักวางขอบเขตให้ใจ",
                        "text": "คุณเริ่มมองเห็นชัดว่าเรื่องไหนเป็นหน้าที่ของใจเรา และเรื่องไหนควรวางลง"
                  },
                  "log": "เพนกวินที่หลงทางจากกลุ่มเพื่อนนิ่งคิดสักพัก ก่อนยิ้มรับเหมือนเพิ่งอนุญาตให้ตัวเองได้พักจากแรงกดดัน"
            },
            {
                  "label": "ชวนส่งต่อพลังบวกแบบจริงใจ: \"วันนี้แค่ผ่านเรื่องหนักๆ มาได้ก็ถือว่าเก่งมากแล้วนะ\"",
                  "effects": {
                        "empathy": 1,
                        "courage": 1,
                        "wisdom": -1,
                        "spirit": 9,
                        "starlight": -1,
                        "awareness": 1
                  },
                  "playerInsight": {
                        "title": "ผู้เห็นคุณค่าในความพยายามเล็กๆ",
                        "text": "คุณไม่ลืมชื่นชมตัวเองและคนรอบข้างแม้ในวันที่ผลลัพธ์ยังไม่สมบูรณ์แบบ"
                  },
                  "log": "บรรยากาศรอบตัวอุ่นขึ้นทันตา เพนกวินที่หลงทางจากกลุ่มเพื่อนยิ้มกว้างขึ้นอย่างเห็นได้ชัด"
            }
      ]
},
      "enc_c32": {
      "chapter": "อีเวนต์สุ่มระหว่างทาง • โหรกระต่ายส่องใจ",
      "badge": "✨ อีเวนต์สุ่มเจอเพื่อน",
      "title": "เม่นที่ตั้งการ์ดสูงเพราะเคยเจ็บ",
      "location": "มุมกำแพงหินเก่า",
      "mood": "\"ไม่กล้าเปิดใจให้ใครใหม่เพราะกลัวซ้ำรอยอดีต\"",
      "hint": "ฟังเสียงข้างในอย่างซื่อสัตย์ แล้วเลือกทางที่ใจสบายที่สุดในจังหวะนี้",
      "paragraphs": [
            "ระหว่างทาง มูน่าพบกับ **เม่นที่ตั้งการ์ดสูงเพราะเคยเจ็บ** ที่กำลังว้าวุ่นใจอยู่ (ไม่กล้าเปิดใจให้ใครใหม่เพราะกลัวซ้ำรอยอดีต)",
            "มูน่าเปิดโหมดโหรกระต่าย ชวนทั้งเขาและ **ตัวคุณ** มาลองเช็กอินความรู้สึกข้างใน:"
      ],
      "choices": [
            {
                  "label": "ชวนถอดบทเรียนอย่างใจเย็น: \"ลองแยกเรื่องจริงออกจากความกลัวในหัวดูก่อนไหม?\"",
                  "effects": {
                        "wisdom": 2,
                        "empathy": -1,
                        "spirit": -3,
                        "starlight": 2,
                        "awareness": 1
                  },
                  "playerInsight": {
                        "title": "ผู้แยกข้อเท็จจริงออกจากความกังวล",
                        "text": "คุณเก่งในการใช้สติดึงตัวเองกลับมาอยู่กับความจริง แทนที่จะไหลไปตามความกลัว"
                  },
                  "log": "เม่นที่ตั้งการ์ดสูงเพราะเคยเจ็บพยักหน้าช้าๆ เหมือนเพิ่งเห็นทางออกจากความกังวลในหัวตัวเอง"
            },
            {
                  "label": "นั่งอยู่เป็นเพื่อนเงียบๆ: \"ไม่ต้องรีบเก่งก็ได้ แค่รู้สึกยังไงก็เล่าให้ฟังได้เลย\"",
                  "effects": {
                        "empathy": 2,
                        "courage": -1,
                        "spirit": 8,
                        "starlight": -1,
                        "awareness": 1
                  },
                  "playerInsight": {
                        "title": "ผู้สร้างพื้นที่ปลอดภัยทางใจ",
                        "text": "คุณรู้ว่าบางครั้งการรับฟังอย่างไม่ตัดสินมีพลังฮีลใจมากกว่าคำแนะนำยาวๆ"
                  },
                  "log": "เม่นที่ตั้งการ์ดสูงเพราะเคยเจ็บถอนหายใจยาวอย่างโล่งอก แววตาดูอ่อนโยนและผ่อนคลายลงมาก"
            },
            {
                  "label": "ชวนลงมือก้าวเล็กๆ ทันที: \"ลองทำก้าวที่เล็กที่สุดที่ไม่กดดันตัวเองสักหนึ่งอย่างไหม?\"",
                  "effects": {
                        "courage": 2,
                        "wisdom": -1,
                        "spirit": -4,
                        "starlight": 1,
                        "awareness": 1
                  },
                  "playerInsight": {
                        "title": "ผู้ปลดล็อกด้วยก้าวเล็กๆ",
                        "text": "คุณกล้าขยับออกจากจุดเดิมด้วยสเต็ปที่พอดีตัว ไม่รอให้พร้อมร้อยเปอร์เซ็นต์"
                  },
                  "log": "เม่นที่ตั้งการ์ดสูงเพราะเคยเจ็บเริ่มมีประกายไฟในตาอีกครั้ง พร้อมลองขยับก้าวแรกแบบไม่กดดัน"
            },
            {
                  "label": "ชวนเช็กขอบเขตใจ: \"ตอนนี้เรากำลังแบกความคาดหวังของคนอื่นไว้มากเกินไปหรือเปล่า?\"",
                  "effects": {
                        "wisdom": 1,
                        "empathy": 1,
                        "courage": -1,
                        "spirit": 5,
                        "starlight": 1,
                        "awareness": 1
                  },
                  "playerInsight": {
                        "title": "ผู้รู้จักวางขอบเขตให้ใจ",
                        "text": "คุณเริ่มมองเห็นชัดว่าเรื่องไหนเป็นหน้าที่ของใจเรา และเรื่องไหนควรวางลง"
                  },
                  "log": "เม่นที่ตั้งการ์ดสูงเพราะเคยเจ็บนิ่งคิดสักพัก ก่อนยิ้มรับเหมือนเพิ่งอนุญาตให้ตัวเองได้พักจากแรงกดดัน"
            },
            {
                  "label": "ชวนส่งต่อพลังบวกแบบจริงใจ: \"วันนี้แค่ผ่านเรื่องหนักๆ มาได้ก็ถือว่าเก่งมากแล้วนะ\"",
                  "effects": {
                        "empathy": 1,
                        "courage": 1,
                        "wisdom": -1,
                        "spirit": 9,
                        "starlight": -1,
                        "awareness": 1
                  },
                  "playerInsight": {
                        "title": "ผู้เห็นคุณค่าในความพยายามเล็กๆ",
                        "text": "คุณไม่ลืมชื่นชมตัวเองและคนรอบข้างแม้ในวันที่ผลลัพธ์ยังไม่สมบูรณ์แบบ"
                  },
                  "log": "บรรยากาศรอบตัวอุ่นขึ้นทันตา เม่นที่ตั้งการ์ดสูงเพราะเคยเจ็บยิ้มกว้างขึ้นอย่างเห็นได้ชัด"
            }
      ]
},
      "enc_c33": {
      "chapter": "อีเวนต์สุ่มระหว่างทาง • โหรกระต่ายส่องใจ",
      "badge": "✨ อีเวนต์สุ่มเจอเพื่อน",
      "title": "นกฟลามิงโกที่ติดกับดักความสมบูรณ์แบบ",
      "location": "ริมบึงกระจกเงา",
      "mood": "\"แก้สไลด์วนสิบรอบจนลืมเวลาพักผ่อน\"",
      "hint": "ฟังเสียงข้างในอย่างซื่อสัตย์ แล้วเลือกทางที่ใจสบายที่สุดในจังหวะนี้",
      "paragraphs": [
            "ระหว่างทาง มูน่าพบกับ **นกฟลามิงโกที่ติดกับดักความสมบูรณ์แบบ** ที่กำลังว้าวุ่นใจอยู่ (แก้สไลด์วนสิบรอบจนลืมเวลาพักผ่อน)",
            "มูน่าเปิดโหมดโหรกระต่าย ชวนทั้งเขาและ **ตัวคุณ** มาลองเช็กอินความรู้สึกข้างใน:"
      ],
      "choices": [
            {
                  "label": "ชวนถอดบทเรียนอย่างใจเย็น: \"ลองแยกเรื่องจริงออกจากความกลัวในหัวดูก่อนไหม?\"",
                  "effects": {
                        "wisdom": 2,
                        "empathy": -1,
                        "spirit": -3,
                        "starlight": 2,
                        "awareness": 1
                  },
                  "playerInsight": {
                        "title": "ผู้แยกข้อเท็จจริงออกจากความกังวล",
                        "text": "คุณเก่งในการใช้สติดึงตัวเองกลับมาอยู่กับความจริง แทนที่จะไหลไปตามความกลัว"
                  },
                  "log": "นกฟลามิงโกที่ติดกับดักความสมบูรณ์แบบพยักหน้าช้าๆ เหมือนเพิ่งเห็นทางออกจากความกังวลในหัวตัวเอง"
            },
            {
                  "label": "นั่งอยู่เป็นเพื่อนเงียบๆ: \"ไม่ต้องรีบเก่งก็ได้ แค่รู้สึกยังไงก็เล่าให้ฟังได้เลย\"",
                  "effects": {
                        "empathy": 2,
                        "courage": -1,
                        "spirit": 8,
                        "starlight": -1,
                        "awareness": 1
                  },
                  "playerInsight": {
                        "title": "ผู้สร้างพื้นที่ปลอดภัยทางใจ",
                        "text": "คุณรู้ว่าบางครั้งการรับฟังอย่างไม่ตัดสินมีพลังฮีลใจมากกว่าคำแนะนำยาวๆ"
                  },
                  "log": "นกฟลามิงโกที่ติดกับดักความสมบูรณ์แบบถอนหายใจยาวอย่างโล่งอก แววตาดูอ่อนโยนและผ่อนคลายลงมาก"
            },
            {
                  "label": "ชวนลงมือก้าวเล็กๆ ทันที: \"ลองทำก้าวที่เล็กที่สุดที่ไม่กดดันตัวเองสักหนึ่งอย่างไหม?\"",
                  "effects": {
                        "courage": 2,
                        "wisdom": -1,
                        "spirit": -4,
                        "starlight": 1,
                        "awareness": 1
                  },
                  "playerInsight": {
                        "title": "ผู้ปลดล็อกด้วยก้าวเล็กๆ",
                        "text": "คุณกล้าขยับออกจากจุดเดิมด้วยสเต็ปที่พอดีตัว ไม่รอให้พร้อมร้อยเปอร์เซ็นต์"
                  },
                  "log": "นกฟลามิงโกที่ติดกับดักความสมบูรณ์แบบเริ่มมีประกายไฟในตาอีกครั้ง พร้อมลองขยับก้าวแรกแบบไม่กดดัน"
            },
            {
                  "label": "ชวนเช็กขอบเขตใจ: \"ตอนนี้เรากำลังแบกความคาดหวังของคนอื่นไว้มากเกินไปหรือเปล่า?\"",
                  "effects": {
                        "wisdom": 1,
                        "empathy": 1,
                        "courage": -1,
                        "spirit": 5,
                        "starlight": 1,
                        "awareness": 1
                  },
                  "playerInsight": {
                        "title": "ผู้รู้จักวางขอบเขตให้ใจ",
                        "text": "คุณเริ่มมองเห็นชัดว่าเรื่องไหนเป็นหน้าที่ของใจเรา และเรื่องไหนควรวางลง"
                  },
                  "log": "นกฟลามิงโกที่ติดกับดักความสมบูรณ์แบบนิ่งคิดสักพัก ก่อนยิ้มรับเหมือนเพิ่งอนุญาตให้ตัวเองได้พักจากแรงกดดัน"
            },
            {
                  "label": "ชวนส่งต่อพลังบวกแบบจริงใจ: \"วันนี้แค่ผ่านเรื่องหนักๆ มาได้ก็ถือว่าเก่งมากแล้วนะ\"",
                  "effects": {
                        "empathy": 1,
                        "courage": 1,
                        "wisdom": -1,
                        "spirit": 9,
                        "starlight": -1,
                        "awareness": 1
                  },
                  "playerInsight": {
                        "title": "ผู้เห็นคุณค่าในความพยายามเล็กๆ",
                        "text": "คุณไม่ลืมชื่นชมตัวเองและคนรอบข้างแม้ในวันที่ผลลัพธ์ยังไม่สมบูรณ์แบบ"
                  },
                  "log": "บรรยากาศรอบตัวอุ่นขึ้นทันตา นกฟลามิงโกที่ติดกับดักความสมบูรณ์แบบยิ้มกว้างขึ้นอย่างเห็นได้ชัด"
            }
      ]
},
      "enc_c34": {
      "chapter": "อีเวนต์สุ่มระหว่างทาง • โหรกระต่ายส่องใจ",
      "badge": "✨ อีเวนต์สุ่มเจอเพื่อน",
      "title": "กระต่ายเทรดเดอร์ที่ใจแกว่งตามกราฟ",
      "location": "จุดชมวิวยอดเนิน",
      "mood": "\"อารมณ์ขึ้นลงตามตัวเลขจนลืมดูแลชีวิตจริง\"",
      "hint": "ฟังเสียงข้างในอย่างซื่อสัตย์ แล้วเลือกทางที่ใจสบายที่สุดในจังหวะนี้",
      "paragraphs": [
            "ระหว่างทาง มูน่าพบกับ **กระต่ายเทรดเดอร์ที่ใจแกว่งตามกราฟ** ที่กำลังว้าวุ่นใจอยู่ (อารมณ์ขึ้นลงตามตัวเลขจนลืมดูแลชีวิตจริง)",
            "มูน่าเปิดโหมดโหรกระต่าย ชวนทั้งเขาและ **ตัวคุณ** มาลองเช็กอินความรู้สึกข้างใน:"
      ],
      "choices": [
            {
                  "label": "ชวนถอดบทเรียนอย่างใจเย็น: \"ลองแยกเรื่องจริงออกจากความกลัวในหัวดูก่อนไหม?\"",
                  "effects": {
                        "wisdom": 2,
                        "empathy": -1,
                        "spirit": -3,
                        "starlight": 2,
                        "awareness": 1
                  },
                  "playerInsight": {
                        "title": "ผู้แยกข้อเท็จจริงออกจากความกังวล",
                        "text": "คุณเก่งในการใช้สติดึงตัวเองกลับมาอยู่กับความจริง แทนที่จะไหลไปตามความกลัว"
                  },
                  "log": "กระต่ายเทรดเดอร์ที่ใจแกว่งตามกราฟพยักหน้าช้าๆ เหมือนเพิ่งเห็นทางออกจากความกังวลในหัวตัวเอง"
            },
            {
                  "label": "นั่งอยู่เป็นเพื่อนเงียบๆ: \"ไม่ต้องรีบเก่งก็ได้ แค่รู้สึกยังไงก็เล่าให้ฟังได้เลย\"",
                  "effects": {
                        "empathy": 2,
                        "courage": -1,
                        "spirit": 8,
                        "starlight": -1,
                        "awareness": 1
                  },
                  "playerInsight": {
                        "title": "ผู้สร้างพื้นที่ปลอดภัยทางใจ",
                        "text": "คุณรู้ว่าบางครั้งการรับฟังอย่างไม่ตัดสินมีพลังฮีลใจมากกว่าคำแนะนำยาวๆ"
                  },
                  "log": "กระต่ายเทรดเดอร์ที่ใจแกว่งตามกราฟถอนหายใจยาวอย่างโล่งอก แววตาดูอ่อนโยนและผ่อนคลายลงมาก"
            },
            {
                  "label": "ชวนลงมือก้าวเล็กๆ ทันที: \"ลองทำก้าวที่เล็กที่สุดที่ไม่กดดันตัวเองสักหนึ่งอย่างไหม?\"",
                  "effects": {
                        "courage": 2,
                        "wisdom": -1,
                        "spirit": -4,
                        "starlight": 1,
                        "awareness": 1
                  },
                  "playerInsight": {
                        "title": "ผู้ปลดล็อกด้วยก้าวเล็กๆ",
                        "text": "คุณกล้าขยับออกจากจุดเดิมด้วยสเต็ปที่พอดีตัว ไม่รอให้พร้อมร้อยเปอร์เซ็นต์"
                  },
                  "log": "กระต่ายเทรดเดอร์ที่ใจแกว่งตามกราฟเริ่มมีประกายไฟในตาอีกครั้ง พร้อมลองขยับก้าวแรกแบบไม่กดดัน"
            },
            {
                  "label": "ชวนเช็กขอบเขตใจ: \"ตอนนี้เรากำลังแบกความคาดหวังของคนอื่นไว้มากเกินไปหรือเปล่า?\"",
                  "effects": {
                        "wisdom": 1,
                        "empathy": 1,
                        "courage": -1,
                        "spirit": 5,
                        "starlight": 1,
                        "awareness": 1
                  },
                  "playerInsight": {
                        "title": "ผู้รู้จักวางขอบเขตให้ใจ",
                        "text": "คุณเริ่มมองเห็นชัดว่าเรื่องไหนเป็นหน้าที่ของใจเรา และเรื่องไหนควรวางลง"
                  },
                  "log": "กระต่ายเทรดเดอร์ที่ใจแกว่งตามกราฟนิ่งคิดสักพัก ก่อนยิ้มรับเหมือนเพิ่งอนุญาตให้ตัวเองได้พักจากแรงกดดัน"
            },
            {
                  "label": "ชวนส่งต่อพลังบวกแบบจริงใจ: \"วันนี้แค่ผ่านเรื่องหนักๆ มาได้ก็ถือว่าเก่งมากแล้วนะ\"",
                  "effects": {
                        "empathy": 1,
                        "courage": 1,
                        "wisdom": -1,
                        "spirit": 9,
                        "starlight": -1,
                        "awareness": 1
                  },
                  "playerInsight": {
                        "title": "ผู้เห็นคุณค่าในความพยายามเล็กๆ",
                        "text": "คุณไม่ลืมชื่นชมตัวเองและคนรอบข้างแม้ในวันที่ผลลัพธ์ยังไม่สมบูรณ์แบบ"
                  },
                  "log": "บรรยากาศรอบตัวอุ่นขึ้นทันตา กระต่ายเทรดเดอร์ที่ใจแกว่งตามกราฟยิ้มกว้างขึ้นอย่างเห็นได้ชัด"
            }
      ]
},
      "enc_c35": {
      "chapter": "อีเวนต์สุ่มระหว่างทาง • โหรกระต่ายส่องใจ",
      "badge": "✨ อีเวนต์สุ่มเจอเพื่อน",
      "title": "แมวน้ำนักดนตรีที่หมดไอเดีย",
      "location": "โขดหินริมทะเลสาบ",
      "mood": "\"กดดันตัวเองให้ต้องครีเอทีฟตลอดเวลา\"",
      "hint": "ฟังเสียงข้างในอย่างซื่อสัตย์ แล้วเลือกทางที่ใจสบายที่สุดในจังหวะนี้",
      "paragraphs": [
            "ระหว่างทาง มูน่าพบกับ **แมวน้ำนักดนตรีที่หมดไอเดีย** ที่กำลังว้าวุ่นใจอยู่ (กดดันตัวเองให้ต้องครีเอทีฟตลอดเวลา)",
            "มูน่าเปิดโหมดโหรกระต่าย ชวนทั้งเขาและ **ตัวคุณ** มาลองเช็กอินความรู้สึกข้างใน:"
      ],
      "choices": [
            {
                  "label": "ชวนถอดบทเรียนอย่างใจเย็น: \"ลองแยกเรื่องจริงออกจากความกลัวในหัวดูก่อนไหม?\"",
                  "effects": {
                        "wisdom": 2,
                        "empathy": -1,
                        "spirit": -3,
                        "starlight": 2,
                        "awareness": 1
                  },
                  "playerInsight": {
                        "title": "ผู้แยกข้อเท็จจริงออกจากความกังวล",
                        "text": "คุณเก่งในการใช้สติดึงตัวเองกลับมาอยู่กับความจริง แทนที่จะไหลไปตามความกลัว"
                  },
                  "log": "แมวน้ำนักดนตรีที่หมดไอเดียพยักหน้าช้าๆ เหมือนเพิ่งเห็นทางออกจากความกังวลในหัวตัวเอง"
            },
            {
                  "label": "นั่งอยู่เป็นเพื่อนเงียบๆ: \"ไม่ต้องรีบเก่งก็ได้ แค่รู้สึกยังไงก็เล่าให้ฟังได้เลย\"",
                  "effects": {
                        "empathy": 2,
                        "courage": -1,
                        "spirit": 8,
                        "starlight": -1,
                        "awareness": 1
                  },
                  "playerInsight": {
                        "title": "ผู้สร้างพื้นที่ปลอดภัยทางใจ",
                        "text": "คุณรู้ว่าบางครั้งการรับฟังอย่างไม่ตัดสินมีพลังฮีลใจมากกว่าคำแนะนำยาวๆ"
                  },
                  "log": "แมวน้ำนักดนตรีที่หมดไอเดียถอนหายใจยาวอย่างโล่งอก แววตาดูอ่อนโยนและผ่อนคลายลงมาก"
            },
            {
                  "label": "ชวนลงมือก้าวเล็กๆ ทันที: \"ลองทำก้าวที่เล็กที่สุดที่ไม่กดดันตัวเองสักหนึ่งอย่างไหม?\"",
                  "effects": {
                        "courage": 2,
                        "wisdom": -1,
                        "spirit": -4,
                        "starlight": 1,
                        "awareness": 1
                  },
                  "playerInsight": {
                        "title": "ผู้ปลดล็อกด้วยก้าวเล็กๆ",
                        "text": "คุณกล้าขยับออกจากจุดเดิมด้วยสเต็ปที่พอดีตัว ไม่รอให้พร้อมร้อยเปอร์เซ็นต์"
                  },
                  "log": "แมวน้ำนักดนตรีที่หมดไอเดียเริ่มมีประกายไฟในตาอีกครั้ง พร้อมลองขยับก้าวแรกแบบไม่กดดัน"
            },
            {
                  "label": "ชวนเช็กขอบเขตใจ: \"ตอนนี้เรากำลังแบกความคาดหวังของคนอื่นไว้มากเกินไปหรือเปล่า?\"",
                  "effects": {
                        "wisdom": 1,
                        "empathy": 1,
                        "courage": -1,
                        "spirit": 5,
                        "starlight": 1,
                        "awareness": 1
                  },
                  "playerInsight": {
                        "title": "ผู้รู้จักวางขอบเขตให้ใจ",
                        "text": "คุณเริ่มมองเห็นชัดว่าเรื่องไหนเป็นหน้าที่ของใจเรา และเรื่องไหนควรวางลง"
                  },
                  "log": "แมวน้ำนักดนตรีที่หมดไอเดียนิ่งคิดสักพัก ก่อนยิ้มรับเหมือนเพิ่งอนุญาตให้ตัวเองได้พักจากแรงกดดัน"
            },
            {
                  "label": "ชวนส่งต่อพลังบวกแบบจริงใจ: \"วันนี้แค่ผ่านเรื่องหนักๆ มาได้ก็ถือว่าเก่งมากแล้วนะ\"",
                  "effects": {
                        "empathy": 1,
                        "courage": 1,
                        "wisdom": -1,
                        "spirit": 9,
                        "starlight": -1,
                        "awareness": 1
                  },
                  "playerInsight": {
                        "title": "ผู้เห็นคุณค่าในความพยายามเล็กๆ",
                        "text": "คุณไม่ลืมชื่นชมตัวเองและคนรอบข้างแม้ในวันที่ผลลัพธ์ยังไม่สมบูรณ์แบบ"
                  },
                  "log": "บรรยากาศรอบตัวอุ่นขึ้นทันตา แมวน้ำนักดนตรีที่หมดไอเดียยิ้มกว้างขึ้นอย่างเห็นได้ชัด"
            }
      ]
},
      "enc_c36": {
      "chapter": "อีเวนต์สุ่มระหว่างทาง • โหรกระต่ายส่องใจ",
      "badge": "✨ อีเวนต์สุ่มเจอเพื่อน",
      "title": "ลิงน้อยสายรีบที่ลืมหายใจ",
      "location": "ทางลาดชันสู่หอดูดาว",
      "mood": "\"วิ่งไล่เช็กลิสต์ทั้งวันแต่ไม่รู้ว่าตัวเองต้องการอะไร\"",
      "hint": "ฟังเสียงข้างในอย่างซื่อสัตย์ แล้วเลือกทางที่ใจสบายที่สุดในจังหวะนี้",
      "paragraphs": [
            "ระหว่างทาง มูน่าพบกับ **ลิงน้อยสายรีบที่ลืมหายใจ** ที่กำลังว้าวุ่นใจอยู่ (วิ่งไล่เช็กลิสต์ทั้งวันแต่ไม่รู้ว่าตัวเองต้องการอะไร)",
            "มูน่าเปิดโหมดโหรกระต่าย ชวนทั้งเขาและ **ตัวคุณ** มาลองเช็กอินความรู้สึกข้างใน:"
      ],
      "choices": [
            {
                  "label": "ชวนถอดบทเรียนอย่างใจเย็น: \"ลองแยกเรื่องจริงออกจากความกลัวในหัวดูก่อนไหม?\"",
                  "effects": {
                        "wisdom": 2,
                        "empathy": -1,
                        "spirit": -3,
                        "starlight": 2,
                        "awareness": 1
                  },
                  "playerInsight": {
                        "title": "ผู้แยกข้อเท็จจริงออกจากความกังวล",
                        "text": "คุณเก่งในการใช้สติดึงตัวเองกลับมาอยู่กับความจริง แทนที่จะไหลไปตามความกลัว"
                  },
                  "log": "ลิงน้อยสายรีบที่ลืมหายใจพยักหน้าช้าๆ เหมือนเพิ่งเห็นทางออกจากความกังวลในหัวตัวเอง"
            },
            {
                  "label": "นั่งอยู่เป็นเพื่อนเงียบๆ: \"ไม่ต้องรีบเก่งก็ได้ แค่รู้สึกยังไงก็เล่าให้ฟังได้เลย\"",
                  "effects": {
                        "empathy": 2,
                        "courage": -1,
                        "spirit": 8,
                        "starlight": -1,
                        "awareness": 1
                  },
                  "playerInsight": {
                        "title": "ผู้สร้างพื้นที่ปลอดภัยทางใจ",
                        "text": "คุณรู้ว่าบางครั้งการรับฟังอย่างไม่ตัดสินมีพลังฮีลใจมากกว่าคำแนะนำยาวๆ"
                  },
                  "log": "ลิงน้อยสายรีบที่ลืมหายใจถอนหายใจยาวอย่างโล่งอก แววตาดูอ่อนโยนและผ่อนคลายลงมาก"
            },
            {
                  "label": "ชวนลงมือก้าวเล็กๆ ทันที: \"ลองทำก้าวที่เล็กที่สุดที่ไม่กดดันตัวเองสักหนึ่งอย่างไหม?\"",
                  "effects": {
                        "courage": 2,
                        "wisdom": -1,
                        "spirit": -4,
                        "starlight": 1,
                        "awareness": 1
                  },
                  "playerInsight": {
                        "title": "ผู้ปลดล็อกด้วยก้าวเล็กๆ",
                        "text": "คุณกล้าขยับออกจากจุดเดิมด้วยสเต็ปที่พอดีตัว ไม่รอให้พร้อมร้อยเปอร์เซ็นต์"
                  },
                  "log": "ลิงน้อยสายรีบที่ลืมหายใจเริ่มมีประกายไฟในตาอีกครั้ง พร้อมลองขยับก้าวแรกแบบไม่กดดัน"
            },
            {
                  "label": "ชวนเช็กขอบเขตใจ: \"ตอนนี้เรากำลังแบกความคาดหวังของคนอื่นไว้มากเกินไปหรือเปล่า?\"",
                  "effects": {
                        "wisdom": 1,
                        "empathy": 1,
                        "courage": -1,
                        "spirit": 5,
                        "starlight": 1,
                        "awareness": 1
                  },
                  "playerInsight": {
                        "title": "ผู้รู้จักวางขอบเขตให้ใจ",
                        "text": "คุณเริ่มมองเห็นชัดว่าเรื่องไหนเป็นหน้าที่ของใจเรา และเรื่องไหนควรวางลง"
                  },
                  "log": "ลิงน้อยสายรีบที่ลืมหายใจนิ่งคิดสักพัก ก่อนยิ้มรับเหมือนเพิ่งอนุญาตให้ตัวเองได้พักจากแรงกดดัน"
            },
            {
                  "label": "ชวนส่งต่อพลังบวกแบบจริงใจ: \"วันนี้แค่ผ่านเรื่องหนักๆ มาได้ก็ถือว่าเก่งมากแล้วนะ\"",
                  "effects": {
                        "empathy": 1,
                        "courage": 1,
                        "wisdom": -1,
                        "spirit": 9,
                        "starlight": -1,
                        "awareness": 1
                  },
                  "playerInsight": {
                        "title": "ผู้เห็นคุณค่าในความพยายามเล็กๆ",
                        "text": "คุณไม่ลืมชื่นชมตัวเองและคนรอบข้างแม้ในวันที่ผลลัพธ์ยังไม่สมบูรณ์แบบ"
                  },
                  "log": "บรรยากาศรอบตัวอุ่นขึ้นทันตา ลิงน้อยสายรีบที่ลืมหายใจยิ้มกว้างขึ้นอย่างเห็นได้ชัด"
            }
      ]
},
      "enc_c37": {
      "chapter": "อีเวนต์สุ่มระหว่างทาง • โหรกระต่ายส่องใจ",
      "badge": "✨ อีเวนต์สุ่มเจอเพื่อน",
      "title": "หงส์ที่แบกความคาดหวังของครอบครัว",
      "location": "ศาลาหินอ่อนริมน้ำ",
      "mood": "\"เลือกเส้นทางเพื่อเอาใจทุกคนยกเว้นตัวเอง\"",
      "hint": "ฟังเสียงข้างในอย่างซื่อสัตย์ แล้วเลือกทางที่ใจสบายที่สุดในจังหวะนี้",
      "paragraphs": [
            "ระหว่างทาง มูน่าพบกับ **หงส์ที่แบกความคาดหวังของครอบครัว** ที่กำลังว้าวุ่นใจอยู่ (เลือกเส้นทางเพื่อเอาใจทุกคนยกเว้นตัวเอง)",
            "มูน่าเปิดโหมดโหรกระต่าย ชวนทั้งเขาและ **ตัวคุณ** มาลองเช็กอินความรู้สึกข้างใน:"
      ],
      "choices": [
            {
                  "label": "ชวนถอดบทเรียนอย่างใจเย็น: \"ลองแยกเรื่องจริงออกจากความกลัวในหัวดูก่อนไหม?\"",
                  "effects": {
                        "wisdom": 2,
                        "empathy": -1,
                        "spirit": -3,
                        "starlight": 2,
                        "awareness": 1
                  },
                  "playerInsight": {
                        "title": "ผู้แยกข้อเท็จจริงออกจากความกังวล",
                        "text": "คุณเก่งในการใช้สติดึงตัวเองกลับมาอยู่กับความจริง แทนที่จะไหลไปตามความกลัว"
                  },
                  "log": "หงส์ที่แบกความคาดหวังของครอบครัวพยักหน้าช้าๆ เหมือนเพิ่งเห็นทางออกจากความกังวลในหัวตัวเอง"
            },
            {
                  "label": "นั่งอยู่เป็นเพื่อนเงียบๆ: \"ไม่ต้องรีบเก่งก็ได้ แค่รู้สึกยังไงก็เล่าให้ฟังได้เลย\"",
                  "effects": {
                        "empathy": 2,
                        "courage": -1,
                        "spirit": 8,
                        "starlight": -1,
                        "awareness": 1
                  },
                  "playerInsight": {
                        "title": "ผู้สร้างพื้นที่ปลอดภัยทางใจ",
                        "text": "คุณรู้ว่าบางครั้งการรับฟังอย่างไม่ตัดสินมีพลังฮีลใจมากกว่าคำแนะนำยาวๆ"
                  },
                  "log": "หงส์ที่แบกความคาดหวังของครอบครัวถอนหายใจยาวอย่างโล่งอก แววตาดูอ่อนโยนและผ่อนคลายลงมาก"
            },
            {
                  "label": "ชวนลงมือก้าวเล็กๆ ทันที: \"ลองทำก้าวที่เล็กที่สุดที่ไม่กดดันตัวเองสักหนึ่งอย่างไหม?\"",
                  "effects": {
                        "courage": 2,
                        "wisdom": -1,
                        "spirit": -4,
                        "starlight": 1,
                        "awareness": 1
                  },
                  "playerInsight": {
                        "title": "ผู้ปลดล็อกด้วยก้าวเล็กๆ",
                        "text": "คุณกล้าขยับออกจากจุดเดิมด้วยสเต็ปที่พอดีตัว ไม่รอให้พร้อมร้อยเปอร์เซ็นต์"
                  },
                  "log": "หงส์ที่แบกความคาดหวังของครอบครัวเริ่มมีประกายไฟในตาอีกครั้ง พร้อมลองขยับก้าวแรกแบบไม่กดดัน"
            },
            {
                  "label": "ชวนเช็กขอบเขตใจ: \"ตอนนี้เรากำลังแบกความคาดหวังของคนอื่นไว้มากเกินไปหรือเปล่า?\"",
                  "effects": {
                        "wisdom": 1,
                        "empathy": 1,
                        "courage": -1,
                        "spirit": 5,
                        "starlight": 1,
                        "awareness": 1
                  },
                  "playerInsight": {
                        "title": "ผู้รู้จักวางขอบเขตให้ใจ",
                        "text": "คุณเริ่มมองเห็นชัดว่าเรื่องไหนเป็นหน้าที่ของใจเรา และเรื่องไหนควรวางลง"
                  },
                  "log": "หงส์ที่แบกความคาดหวังของครอบครัวนิ่งคิดสักพัก ก่อนยิ้มรับเหมือนเพิ่งอนุญาตให้ตัวเองได้พักจากแรงกดดัน"
            },
            {
                  "label": "ชวนส่งต่อพลังบวกแบบจริงใจ: \"วันนี้แค่ผ่านเรื่องหนักๆ มาได้ก็ถือว่าเก่งมากแล้วนะ\"",
                  "effects": {
                        "empathy": 1,
                        "courage": 1,
                        "wisdom": -1,
                        "spirit": 9,
                        "starlight": -1,
                        "awareness": 1
                  },
                  "playerInsight": {
                        "title": "ผู้เห็นคุณค่าในความพยายามเล็กๆ",
                        "text": "คุณไม่ลืมชื่นชมตัวเองและคนรอบข้างแม้ในวันที่ผลลัพธ์ยังไม่สมบูรณ์แบบ"
                  },
                  "log": "บรรยากาศรอบตัวอุ่นขึ้นทันตา หงส์ที่แบกความคาดหวังของครอบครัวยิ้มกว้างขึ้นอย่างเห็นได้ชัด"
            }
      ]
},
      "enc_c38": {
      "chapter": "อีเวนต์สุ่มระหว่างทาง • โหรกระต่ายส่องใจ",
      "badge": "✨ อีเวนต์สุ่มเจอเพื่อน",
      "title": "กบน้อยที่คิดมากตอนตีสอง",
      "location": "ใบบัวใต้แสงจันทร์",
      "mood": "\"เอาคำพูดสั้นๆ ของคนอื่นมาคิดวนซ้ำไม่จบ\"",
      "hint": "ฟังเสียงข้างในอย่างซื่อสัตย์ แล้วเลือกทางที่ใจสบายที่สุดในจังหวะนี้",
      "paragraphs": [
            "ระหว่างทาง มูน่าพบกับ **กบน้อยที่คิดมากตอนตีสอง** ที่กำลังว้าวุ่นใจอยู่ (เอาคำพูดสั้นๆ ของคนอื่นมาคิดวนซ้ำไม่จบ)",
            "มูน่าเปิดโหมดโหรกระต่าย ชวนทั้งเขาและ **ตัวคุณ** มาลองเช็กอินความรู้สึกข้างใน:"
      ],
      "choices": [
            {
                  "label": "ชวนถอดบทเรียนอย่างใจเย็น: \"ลองแยกเรื่องจริงออกจากความกลัวในหัวดูก่อนไหม?\"",
                  "effects": {
                        "wisdom": 2,
                        "empathy": -1,
                        "spirit": -3,
                        "starlight": 2,
                        "awareness": 1
                  },
                  "playerInsight": {
                        "title": "ผู้แยกข้อเท็จจริงออกจากความกังวล",
                        "text": "คุณเก่งในการใช้สติดึงตัวเองกลับมาอยู่กับความจริง แทนที่จะไหลไปตามความกลัว"
                  },
                  "log": "กบน้อยที่คิดมากตอนตีสองพยักหน้าช้าๆ เหมือนเพิ่งเห็นทางออกจากความกังวลในหัวตัวเอง"
            },
            {
                  "label": "นั่งอยู่เป็นเพื่อนเงียบๆ: \"ไม่ต้องรีบเก่งก็ได้ แค่รู้สึกยังไงก็เล่าให้ฟังได้เลย\"",
                  "effects": {
                        "empathy": 2,
                        "courage": -1,
                        "spirit": 8,
                        "starlight": -1,
                        "awareness": 1
                  },
                  "playerInsight": {
                        "title": "ผู้สร้างพื้นที่ปลอดภัยทางใจ",
                        "text": "คุณรู้ว่าบางครั้งการรับฟังอย่างไม่ตัดสินมีพลังฮีลใจมากกว่าคำแนะนำยาวๆ"
                  },
                  "log": "กบน้อยที่คิดมากตอนตีสองถอนหายใจยาวอย่างโล่งอก แววตาดูอ่อนโยนและผ่อนคลายลงมาก"
            },
            {
                  "label": "ชวนลงมือก้าวเล็กๆ ทันที: \"ลองทำก้าวที่เล็กที่สุดที่ไม่กดดันตัวเองสักหนึ่งอย่างไหม?\"",
                  "effects": {
                        "courage": 2,
                        "wisdom": -1,
                        "spirit": -4,
                        "starlight": 1,
                        "awareness": 1
                  },
                  "playerInsight": {
                        "title": "ผู้ปลดล็อกด้วยก้าวเล็กๆ",
                        "text": "คุณกล้าขยับออกจากจุดเดิมด้วยสเต็ปที่พอดีตัว ไม่รอให้พร้อมร้อยเปอร์เซ็นต์"
                  },
                  "log": "กบน้อยที่คิดมากตอนตีสองเริ่มมีประกายไฟในตาอีกครั้ง พร้อมลองขยับก้าวแรกแบบไม่กดดัน"
            },
            {
                  "label": "ชวนเช็กขอบเขตใจ: \"ตอนนี้เรากำลังแบกความคาดหวังของคนอื่นไว้มากเกินไปหรือเปล่า?\"",
                  "effects": {
                        "wisdom": 1,
                        "empathy": 1,
                        "courage": -1,
                        "spirit": 5,
                        "starlight": 1,
                        "awareness": 1
                  },
                  "playerInsight": {
                        "title": "ผู้รู้จักวางขอบเขตให้ใจ",
                        "text": "คุณเริ่มมองเห็นชัดว่าเรื่องไหนเป็นหน้าที่ของใจเรา และเรื่องไหนควรวางลง"
                  },
                  "log": "กบน้อยที่คิดมากตอนตีสองนิ่งคิดสักพัก ก่อนยิ้มรับเหมือนเพิ่งอนุญาตให้ตัวเองได้พักจากแรงกดดัน"
            },
            {
                  "label": "ชวนส่งต่อพลังบวกแบบจริงใจ: \"วันนี้แค่ผ่านเรื่องหนักๆ มาได้ก็ถือว่าเก่งมากแล้วนะ\"",
                  "effects": {
                        "empathy": 1,
                        "courage": 1,
                        "wisdom": -1,
                        "spirit": 9,
                        "starlight": -1,
                        "awareness": 1
                  },
                  "playerInsight": {
                        "title": "ผู้เห็นคุณค่าในความพยายามเล็กๆ",
                        "text": "คุณไม่ลืมชื่นชมตัวเองและคนรอบข้างแม้ในวันที่ผลลัพธ์ยังไม่สมบูรณ์แบบ"
                  },
                  "log": "บรรยากาศรอบตัวอุ่นขึ้นทันตา กบน้อยที่คิดมากตอนตีสองยิ้มกว้างขึ้นอย่างเห็นได้ชัด"
            }
      ]
},
      "enc_c39": {
      "chapter": "อีเวนต์สุ่มระหว่างทาง • โหรกระต่ายส่องใจ",
      "badge": "✨ อีเวนต์สุ่มเจอเพื่อน",
      "title": "แพะภูเขาที่กลัวการเริ่มต้นใหม่",
      "location": "ทางแยกบนสันเขา",
      "mood": "\"อยากย้ายสายงานแต่กลัวเสียดายเวลาที่ผ่านมา\"",
      "hint": "ฟังเสียงข้างในอย่างซื่อสัตย์ แล้วเลือกทางที่ใจสบายที่สุดในจังหวะนี้",
      "paragraphs": [
            "ระหว่างทาง มูน่าพบกับ **แพะภูเขาที่กลัวการเริ่มต้นใหม่** ที่กำลังว้าวุ่นใจอยู่ (อยากย้ายสายงานแต่กลัวเสียดายเวลาที่ผ่านมา)",
            "มูน่าเปิดโหมดโหรกระต่าย ชวนทั้งเขาและ **ตัวคุณ** มาลองเช็กอินความรู้สึกข้างใน:"
      ],
      "choices": [
            {
                  "label": "ชวนถอดบทเรียนอย่างใจเย็น: \"ลองแยกเรื่องจริงออกจากความกลัวในหัวดูก่อนไหม?\"",
                  "effects": {
                        "wisdom": 2,
                        "empathy": -1,
                        "spirit": -3,
                        "starlight": 2,
                        "awareness": 1
                  },
                  "playerInsight": {
                        "title": "ผู้แยกข้อเท็จจริงออกจากความกังวล",
                        "text": "คุณเก่งในการใช้สติดึงตัวเองกลับมาอยู่กับความจริง แทนที่จะไหลไปตามความกลัว"
                  },
                  "log": "แพะภูเขาที่กลัวการเริ่มต้นใหม่พยักหน้าช้าๆ เหมือนเพิ่งเห็นทางออกจากความกังวลในหัวตัวเอง"
            },
            {
                  "label": "นั่งอยู่เป็นเพื่อนเงียบๆ: \"ไม่ต้องรีบเก่งก็ได้ แค่รู้สึกยังไงก็เล่าให้ฟังได้เลย\"",
                  "effects": {
                        "empathy": 2,
                        "courage": -1,
                        "spirit": 8,
                        "starlight": -1,
                        "awareness": 1
                  },
                  "playerInsight": {
                        "title": "ผู้สร้างพื้นที่ปลอดภัยทางใจ",
                        "text": "คุณรู้ว่าบางครั้งการรับฟังอย่างไม่ตัดสินมีพลังฮีลใจมากกว่าคำแนะนำยาวๆ"
                  },
                  "log": "แพะภูเขาที่กลัวการเริ่มต้นใหม่ถอนหายใจยาวอย่างโล่งอก แววตาดูอ่อนโยนและผ่อนคลายลงมาก"
            },
            {
                  "label": "ชวนลงมือก้าวเล็กๆ ทันที: \"ลองทำก้าวที่เล็กที่สุดที่ไม่กดดันตัวเองสักหนึ่งอย่างไหม?\"",
                  "effects": {
                        "courage": 2,
                        "wisdom": -1,
                        "spirit": -4,
                        "starlight": 1,
                        "awareness": 1
                  },
                  "playerInsight": {
                        "title": "ผู้ปลดล็อกด้วยก้าวเล็กๆ",
                        "text": "คุณกล้าขยับออกจากจุดเดิมด้วยสเต็ปที่พอดีตัว ไม่รอให้พร้อมร้อยเปอร์เซ็นต์"
                  },
                  "log": "แพะภูเขาที่กลัวการเริ่มต้นใหม่เริ่มมีประกายไฟในตาอีกครั้ง พร้อมลองขยับก้าวแรกแบบไม่กดดัน"
            },
            {
                  "label": "ชวนเช็กขอบเขตใจ: \"ตอนนี้เรากำลังแบกความคาดหวังของคนอื่นไว้มากเกินไปหรือเปล่า?\"",
                  "effects": {
                        "wisdom": 1,
                        "empathy": 1,
                        "courage": -1,
                        "spirit": 5,
                        "starlight": 1,
                        "awareness": 1
                  },
                  "playerInsight": {
                        "title": "ผู้รู้จักวางขอบเขตให้ใจ",
                        "text": "คุณเริ่มมองเห็นชัดว่าเรื่องไหนเป็นหน้าที่ของใจเรา และเรื่องไหนควรวางลง"
                  },
                  "log": "แพะภูเขาที่กลัวการเริ่มต้นใหม่นิ่งคิดสักพัก ก่อนยิ้มรับเหมือนเพิ่งอนุญาตให้ตัวเองได้พักจากแรงกดดัน"
            },
            {
                  "label": "ชวนส่งต่อพลังบวกแบบจริงใจ: \"วันนี้แค่ผ่านเรื่องหนักๆ มาได้ก็ถือว่าเก่งมากแล้วนะ\"",
                  "effects": {
                        "empathy": 1,
                        "courage": 1,
                        "wisdom": -1,
                        "spirit": 9,
                        "starlight": -1,
                        "awareness": 1
                  },
                  "playerInsight": {
                        "title": "ผู้เห็นคุณค่าในความพยายามเล็กๆ",
                        "text": "คุณไม่ลืมชื่นชมตัวเองและคนรอบข้างแม้ในวันที่ผลลัพธ์ยังไม่สมบูรณ์แบบ"
                  },
                  "log": "บรรยากาศรอบตัวอุ่นขึ้นทันตา แพะภูเขาที่กลัวการเริ่มต้นใหม่ยิ้มกว้างขึ้นอย่างเห็นได้ชัด"
            }
      ]
},
      "enc_c40": {
      "chapter": "อีเวนต์สุ่มระหว่างทาง • โหรกระต่ายส่องใจ",
      "badge": "✨ อีเวนต์สุ่มเจอเพื่อน",
      "title": "ผีเสื้อกลางคืนที่หลงแสงลวง",
      "location": "ซอยโคมไฟนีออน",
      "mood": "\"วิ่งตามเป้าหมายของคนอื่นจนลืมความฝันตัวเอง\"",
      "hint": "ฟังเสียงข้างในอย่างซื่อสัตย์ แล้วเลือกทางที่ใจสบายที่สุดในจังหวะนี้",
      "paragraphs": [
            "ระหว่างทาง มูน่าพบกับ **ผีเสื้อกลางคืนที่หลงแสงลวง** ที่กำลังว้าวุ่นใจอยู่ (วิ่งตามเป้าหมายของคนอื่นจนลืมความฝันตัวเอง)",
            "มูน่าเปิดโหมดโหรกระต่าย ชวนทั้งเขาและ **ตัวคุณ** มาลองเช็กอินความรู้สึกข้างใน:"
      ],
      "choices": [
            {
                  "label": "ชวนถอดบทเรียนอย่างใจเย็น: \"ลองแยกเรื่องจริงออกจากความกลัวในหัวดูก่อนไหม?\"",
                  "effects": {
                        "wisdom": 2,
                        "empathy": -1,
                        "spirit": -3,
                        "starlight": 2,
                        "awareness": 1
                  },
                  "playerInsight": {
                        "title": "ผู้แยกข้อเท็จจริงออกจากความกังวล",
                        "text": "คุณเก่งในการใช้สติดึงตัวเองกลับมาอยู่กับความจริง แทนที่จะไหลไปตามความกลัว"
                  },
                  "log": "ผีเสื้อกลางคืนที่หลงแสงลวงพยักหน้าช้าๆ เหมือนเพิ่งเห็นทางออกจากความกังวลในหัวตัวเอง"
            },
            {
                  "label": "นั่งอยู่เป็นเพื่อนเงียบๆ: \"ไม่ต้องรีบเก่งก็ได้ แค่รู้สึกยังไงก็เล่าให้ฟังได้เลย\"",
                  "effects": {
                        "empathy": 2,
                        "courage": -1,
                        "spirit": 8,
                        "starlight": -1,
                        "awareness": 1
                  },
                  "playerInsight": {
                        "title": "ผู้สร้างพื้นที่ปลอดภัยทางใจ",
                        "text": "คุณรู้ว่าบางครั้งการรับฟังอย่างไม่ตัดสินมีพลังฮีลใจมากกว่าคำแนะนำยาวๆ"
                  },
                  "log": "ผีเสื้อกลางคืนที่หลงแสงลวงถอนหายใจยาวอย่างโล่งอก แววตาดูอ่อนโยนและผ่อนคลายลงมาก"
            },
            {
                  "label": "ชวนลงมือก้าวเล็กๆ ทันที: \"ลองทำก้าวที่เล็กที่สุดที่ไม่กดดันตัวเองสักหนึ่งอย่างไหม?\"",
                  "effects": {
                        "courage": 2,
                        "wisdom": -1,
                        "spirit": -4,
                        "starlight": 1,
                        "awareness": 1
                  },
                  "playerInsight": {
                        "title": "ผู้ปลดล็อกด้วยก้าวเล็กๆ",
                        "text": "คุณกล้าขยับออกจากจุดเดิมด้วยสเต็ปที่พอดีตัว ไม่รอให้พร้อมร้อยเปอร์เซ็นต์"
                  },
                  "log": "ผีเสื้อกลางคืนที่หลงแสงลวงเริ่มมีประกายไฟในตาอีกครั้ง พร้อมลองขยับก้าวแรกแบบไม่กดดัน"
            },
            {
                  "label": "ชวนเช็กขอบเขตใจ: \"ตอนนี้เรากำลังแบกความคาดหวังของคนอื่นไว้มากเกินไปหรือเปล่า?\"",
                  "effects": {
                        "wisdom": 1,
                        "empathy": 1,
                        "courage": -1,
                        "spirit": 5,
                        "starlight": 1,
                        "awareness": 1
                  },
                  "playerInsight": {
                        "title": "ผู้รู้จักวางขอบเขตให้ใจ",
                        "text": "คุณเริ่มมองเห็นชัดว่าเรื่องไหนเป็นหน้าที่ของใจเรา และเรื่องไหนควรวางลง"
                  },
                  "log": "ผีเสื้อกลางคืนที่หลงแสงลวงนิ่งคิดสักพัก ก่อนยิ้มรับเหมือนเพิ่งอนุญาตให้ตัวเองได้พักจากแรงกดดัน"
            },
            {
                  "label": "ชวนส่งต่อพลังบวกแบบจริงใจ: \"วันนี้แค่ผ่านเรื่องหนักๆ มาได้ก็ถือว่าเก่งมากแล้วนะ\"",
                  "effects": {
                        "empathy": 1,
                        "courage": 1,
                        "wisdom": -1,
                        "spirit": 9,
                        "starlight": -1,
                        "awareness": 1
                  },
                  "playerInsight": {
                        "title": "ผู้เห็นคุณค่าในความพยายามเล็กๆ",
                        "text": "คุณไม่ลืมชื่นชมตัวเองและคนรอบข้างแม้ในวันที่ผลลัพธ์ยังไม่สมบูรณ์แบบ"
                  },
                  "log": "บรรยากาศรอบตัวอุ่นขึ้นทันตา ผีเสื้อกลางคืนที่หลงแสงลวงยิ้มกว้างขึ้นอย่างเห็นได้ชัด"
            }
      ]
},
      "enc_c41": {
      "chapter": "อีเวนต์สุ่มระหว่างทาง • โหรกระต่ายส่องใจ",
      "badge": "✨ อีเวนต์สุ่มเจอเพื่อน",
      "title": "สุนัขคอร์กี้ที่อยากเป็นคนเก่งในสายตาทุกคน",
      "location": "สนามหญ้าหน้าโรงเรียนเวท",
      "mood": "\"เหนื่อยกับการพิสูจน์ตัวเองให้คนที่ไม่ได้แคร์เห็น\"",
      "hint": "ฟังเสียงข้างในอย่างซื่อสัตย์ แล้วเลือกทางที่ใจสบายที่สุดในจังหวะนี้",
      "paragraphs": [
            "ระหว่างทาง มูน่าพบกับ **สุนัขคอร์กี้ที่อยากเป็นคนเก่งในสายตาทุกคน** ที่กำลังว้าวุ่นใจอยู่ (เหนื่อยกับการพิสูจน์ตัวเองให้คนที่ไม่ได้แคร์เห็น)",
            "มูน่าเปิดโหมดโหรกระต่าย ชวนทั้งเขาและ **ตัวคุณ** มาลองเช็กอินความรู้สึกข้างใน:"
      ],
      "choices": [
            {
                  "label": "ชวนถอดบทเรียนอย่างใจเย็น: \"ลองแยกเรื่องจริงออกจากความกลัวในหัวดูก่อนไหม?\"",
                  "effects": {
                        "wisdom": 2,
                        "empathy": -1,
                        "spirit": -3,
                        "starlight": 2,
                        "awareness": 1
                  },
                  "playerInsight": {
                        "title": "ผู้แยกข้อเท็จจริงออกจากความกังวล",
                        "text": "คุณเก่งในการใช้สติดึงตัวเองกลับมาอยู่กับความจริง แทนที่จะไหลไปตามความกลัว"
                  },
                  "log": "สุนัขคอร์กี้ที่อยากเป็นคนเก่งในสายตาทุกคนพยักหน้าช้าๆ เหมือนเพิ่งเห็นทางออกจากความกังวลในหัวตัวเอง"
            },
            {
                  "label": "นั่งอยู่เป็นเพื่อนเงียบๆ: \"ไม่ต้องรีบเก่งก็ได้ แค่รู้สึกยังไงก็เล่าให้ฟังได้เลย\"",
                  "effects": {
                        "empathy": 2,
                        "courage": -1,
                        "spirit": 8,
                        "starlight": -1,
                        "awareness": 1
                  },
                  "playerInsight": {
                        "title": "ผู้สร้างพื้นที่ปลอดภัยทางใจ",
                        "text": "คุณรู้ว่าบางครั้งการรับฟังอย่างไม่ตัดสินมีพลังฮีลใจมากกว่าคำแนะนำยาวๆ"
                  },
                  "log": "สุนัขคอร์กี้ที่อยากเป็นคนเก่งในสายตาทุกคนถอนหายใจยาวอย่างโล่งอก แววตาดูอ่อนโยนและผ่อนคลายลงมาก"
            },
            {
                  "label": "ชวนลงมือก้าวเล็กๆ ทันที: \"ลองทำก้าวที่เล็กที่สุดที่ไม่กดดันตัวเองสักหนึ่งอย่างไหม?\"",
                  "effects": {
                        "courage": 2,
                        "wisdom": -1,
                        "spirit": -4,
                        "starlight": 1,
                        "awareness": 1
                  },
                  "playerInsight": {
                        "title": "ผู้ปลดล็อกด้วยก้าวเล็กๆ",
                        "text": "คุณกล้าขยับออกจากจุดเดิมด้วยสเต็ปที่พอดีตัว ไม่รอให้พร้อมร้อยเปอร์เซ็นต์"
                  },
                  "log": "สุนัขคอร์กี้ที่อยากเป็นคนเก่งในสายตาทุกคนเริ่มมีประกายไฟในตาอีกครั้ง พร้อมลองขยับก้าวแรกแบบไม่กดดัน"
            },
            {
                  "label": "ชวนเช็กขอบเขตใจ: \"ตอนนี้เรากำลังแบกความคาดหวังของคนอื่นไว้มากเกินไปหรือเปล่า?\"",
                  "effects": {
                        "wisdom": 1,
                        "empathy": 1,
                        "courage": -1,
                        "spirit": 5,
                        "starlight": 1,
                        "awareness": 1
                  },
                  "playerInsight": {
                        "title": "ผู้รู้จักวางขอบเขตให้ใจ",
                        "text": "คุณเริ่มมองเห็นชัดว่าเรื่องไหนเป็นหน้าที่ของใจเรา และเรื่องไหนควรวางลง"
                  },
                  "log": "สุนัขคอร์กี้ที่อยากเป็นคนเก่งในสายตาทุกคนนิ่งคิดสักพัก ก่อนยิ้มรับเหมือนเพิ่งอนุญาตให้ตัวเองได้พักจากแรงกดดัน"
            },
            {
                  "label": "ชวนส่งต่อพลังบวกแบบจริงใจ: \"วันนี้แค่ผ่านเรื่องหนักๆ มาได้ก็ถือว่าเก่งมากแล้วนะ\"",
                  "effects": {
                        "empathy": 1,
                        "courage": 1,
                        "wisdom": -1,
                        "spirit": 9,
                        "starlight": -1,
                        "awareness": 1
                  },
                  "playerInsight": {
                        "title": "ผู้เห็นคุณค่าในความพยายามเล็กๆ",
                        "text": "คุณไม่ลืมชื่นชมตัวเองและคนรอบข้างแม้ในวันที่ผลลัพธ์ยังไม่สมบูรณ์แบบ"
                  },
                  "log": "บรรยากาศรอบตัวอุ่นขึ้นทันตา สุนัขคอร์กี้ที่อยากเป็นคนเก่งในสายตาทุกคนยิ้มกว้างขึ้นอย่างเห็นได้ชัด"
            }
      ]
},
      "enc_c42": {
      "chapter": "อีเวนต์สุ่มระหว่างทาง • โหรกระต่ายส่องใจ",
      "badge": "✨ อีเวนต์สุ่มเจอเพื่อน",
      "title": "นกพิราบส่งสารที่ลืมส่งข้อความให้ตัวเอง",
      "location": "หอไปรษณีย์กลาง",
      "mood": "\"คอยปลอบใจเพื่อนทุกคนแต่ไม่เคยปลอบตัวเองเลย\"",
      "hint": "ฟังเสียงข้างในอย่างซื่อสัตย์ แล้วเลือกทางที่ใจสบายที่สุดในจังหวะนี้",
      "paragraphs": [
            "ระหว่างทาง มูน่าพบกับ **นกพิราบส่งสารที่ลืมส่งข้อความให้ตัวเอง** ที่กำลังว้าวุ่นใจอยู่ (คอยปลอบใจเพื่อนทุกคนแต่ไม่เคยปลอบตัวเองเลย)",
            "มูน่าเปิดโหมดโหรกระต่าย ชวนทั้งเขาและ **ตัวคุณ** มาลองเช็กอินความรู้สึกข้างใน:"
      ],
      "choices": [
            {
                  "label": "ชวนถอดบทเรียนอย่างใจเย็น: \"ลองแยกเรื่องจริงออกจากความกลัวในหัวดูก่อนไหม?\"",
                  "effects": {
                        "wisdom": 2,
                        "empathy": -1,
                        "spirit": -3,
                        "starlight": 2,
                        "awareness": 1
                  },
                  "playerInsight": {
                        "title": "ผู้แยกข้อเท็จจริงออกจากความกังวล",
                        "text": "คุณเก่งในการใช้สติดึงตัวเองกลับมาอยู่กับความจริง แทนที่จะไหลไปตามความกลัว"
                  },
                  "log": "นกพิราบส่งสารที่ลืมส่งข้อความให้ตัวเองพยักหน้าช้าๆ เหมือนเพิ่งเห็นทางออกจากความกังวลในหัวตัวเอง"
            },
            {
                  "label": "นั่งอยู่เป็นเพื่อนเงียบๆ: \"ไม่ต้องรีบเก่งก็ได้ แค่รู้สึกยังไงก็เล่าให้ฟังได้เลย\"",
                  "effects": {
                        "empathy": 2,
                        "courage": -1,
                        "spirit": 8,
                        "starlight": -1,
                        "awareness": 1
                  },
                  "playerInsight": {
                        "title": "ผู้สร้างพื้นที่ปลอดภัยทางใจ",
                        "text": "คุณรู้ว่าบางครั้งการรับฟังอย่างไม่ตัดสินมีพลังฮีลใจมากกว่าคำแนะนำยาวๆ"
                  },
                  "log": "นกพิราบส่งสารที่ลืมส่งข้อความให้ตัวเองถอนหายใจยาวอย่างโล่งอก แววตาดูอ่อนโยนและผ่อนคลายลงมาก"
            },
            {
                  "label": "ชวนลงมือก้าวเล็กๆ ทันที: \"ลองทำก้าวที่เล็กที่สุดที่ไม่กดดันตัวเองสักหนึ่งอย่างไหม?\"",
                  "effects": {
                        "courage": 2,
                        "wisdom": -1,
                        "spirit": -4,
                        "starlight": 1,
                        "awareness": 1
                  },
                  "playerInsight": {
                        "title": "ผู้ปลดล็อกด้วยก้าวเล็กๆ",
                        "text": "คุณกล้าขยับออกจากจุดเดิมด้วยสเต็ปที่พอดีตัว ไม่รอให้พร้อมร้อยเปอร์เซ็นต์"
                  },
                  "log": "นกพิราบส่งสารที่ลืมส่งข้อความให้ตัวเองเริ่มมีประกายไฟในตาอีกครั้ง พร้อมลองขยับก้าวแรกแบบไม่กดดัน"
            },
            {
                  "label": "ชวนเช็กขอบเขตใจ: \"ตอนนี้เรากำลังแบกความคาดหวังของคนอื่นไว้มากเกินไปหรือเปล่า?\"",
                  "effects": {
                        "wisdom": 1,
                        "empathy": 1,
                        "courage": -1,
                        "spirit": 5,
                        "starlight": 1,
                        "awareness": 1
                  },
                  "playerInsight": {
                        "title": "ผู้รู้จักวางขอบเขตให้ใจ",
                        "text": "คุณเริ่มมองเห็นชัดว่าเรื่องไหนเป็นหน้าที่ของใจเรา และเรื่องไหนควรวางลง"
                  },
                  "log": "นกพิราบส่งสารที่ลืมส่งข้อความให้ตัวเองนิ่งคิดสักพัก ก่อนยิ้มรับเหมือนเพิ่งอนุญาตให้ตัวเองได้พักจากแรงกดดัน"
            },
            {
                  "label": "ชวนส่งต่อพลังบวกแบบจริงใจ: \"วันนี้แค่ผ่านเรื่องหนักๆ มาได้ก็ถือว่าเก่งมากแล้วนะ\"",
                  "effects": {
                        "empathy": 1,
                        "courage": 1,
                        "wisdom": -1,
                        "spirit": 9,
                        "starlight": -1,
                        "awareness": 1
                  },
                  "playerInsight": {
                        "title": "ผู้เห็นคุณค่าในความพยายามเล็กๆ",
                        "text": "คุณไม่ลืมชื่นชมตัวเองและคนรอบข้างแม้ในวันที่ผลลัพธ์ยังไม่สมบูรณ์แบบ"
                  },
                  "log": "บรรยากาศรอบตัวอุ่นขึ้นทันตา นกพิราบส่งสารที่ลืมส่งข้อความให้ตัวเองยิ้มกว้างขึ้นอย่างเห็นได้ชัด"
            }
      ]
},
      "enc_c43": {
      "chapter": "อีเวนต์สุ่มระหว่างทาง • โหรกระต่ายส่องใจ",
      "badge": "✨ อีเวนต์สุ่มเจอเพื่อน",
      "title": "ช้างน้อยที่กลัวการเปลี่ยนแปลง",
      "location": "ทุ่งหญ้ากว้างยามเย็น",
      "mood": "\"รู้ว่าถึงเวลาโตขึ้นแต่อยากอยู่ในคอมฟอร์ตโซน\"",
      "hint": "ฟังเสียงข้างในอย่างซื่อสัตย์ แล้วเลือกทางที่ใจสบายที่สุดในจังหวะนี้",
      "paragraphs": [
            "ระหว่างทาง มูน่าพบกับ **ช้างน้อยที่กลัวการเปลี่ยนแปลง** ที่กำลังว้าวุ่นใจอยู่ (รู้ว่าถึงเวลาโตขึ้นแต่อยากอยู่ในคอมฟอร์ตโซน)",
            "มูน่าเปิดโหมดโหรกระต่าย ชวนทั้งเขาและ **ตัวคุณ** มาลองเช็กอินความรู้สึกข้างใน:"
      ],
      "choices": [
            {
                  "label": "ชวนถอดบทเรียนอย่างใจเย็น: \"ลองแยกเรื่องจริงออกจากความกลัวในหัวดูก่อนไหม?\"",
                  "effects": {
                        "wisdom": 2,
                        "empathy": -1,
                        "spirit": -3,
                        "starlight": 2,
                        "awareness": 1
                  },
                  "playerInsight": {
                        "title": "ผู้แยกข้อเท็จจริงออกจากความกังวล",
                        "text": "คุณเก่งในการใช้สติดึงตัวเองกลับมาอยู่กับความจริง แทนที่จะไหลไปตามความกลัว"
                  },
                  "log": "ช้างน้อยที่กลัวการเปลี่ยนแปลงพยักหน้าช้าๆ เหมือนเพิ่งเห็นทางออกจากความกังวลในหัวตัวเอง"
            },
            {
                  "label": "นั่งอยู่เป็นเพื่อนเงียบๆ: \"ไม่ต้องรีบเก่งก็ได้ แค่รู้สึกยังไงก็เล่าให้ฟังได้เลย\"",
                  "effects": {
                        "empathy": 2,
                        "courage": -1,
                        "spirit": 8,
                        "starlight": -1,
                        "awareness": 1
                  },
                  "playerInsight": {
                        "title": "ผู้สร้างพื้นที่ปลอดภัยทางใจ",
                        "text": "คุณรู้ว่าบางครั้งการรับฟังอย่างไม่ตัดสินมีพลังฮีลใจมากกว่าคำแนะนำยาวๆ"
                  },
                  "log": "ช้างน้อยที่กลัวการเปลี่ยนแปลงถอนหายใจยาวอย่างโล่งอก แววตาดูอ่อนโยนและผ่อนคลายลงมาก"
            },
            {
                  "label": "ชวนลงมือก้าวเล็กๆ ทันที: \"ลองทำก้าวที่เล็กที่สุดที่ไม่กดดันตัวเองสักหนึ่งอย่างไหม?\"",
                  "effects": {
                        "courage": 2,
                        "wisdom": -1,
                        "spirit": -4,
                        "starlight": 1,
                        "awareness": 1
                  },
                  "playerInsight": {
                        "title": "ผู้ปลดล็อกด้วยก้าวเล็กๆ",
                        "text": "คุณกล้าขยับออกจากจุดเดิมด้วยสเต็ปที่พอดีตัว ไม่รอให้พร้อมร้อยเปอร์เซ็นต์"
                  },
                  "log": "ช้างน้อยที่กลัวการเปลี่ยนแปลงเริ่มมีประกายไฟในตาอีกครั้ง พร้อมลองขยับก้าวแรกแบบไม่กดดัน"
            },
            {
                  "label": "ชวนเช็กขอบเขตใจ: \"ตอนนี้เรากำลังแบกความคาดหวังของคนอื่นไว้มากเกินไปหรือเปล่า?\"",
                  "effects": {
                        "wisdom": 1,
                        "empathy": 1,
                        "courage": -1,
                        "spirit": 5,
                        "starlight": 1,
                        "awareness": 1
                  },
                  "playerInsight": {
                        "title": "ผู้รู้จักวางขอบเขตให้ใจ",
                        "text": "คุณเริ่มมองเห็นชัดว่าเรื่องไหนเป็นหน้าที่ของใจเรา และเรื่องไหนควรวางลง"
                  },
                  "log": "ช้างน้อยที่กลัวการเปลี่ยนแปลงนิ่งคิดสักพัก ก่อนยิ้มรับเหมือนเพิ่งอนุญาตให้ตัวเองได้พักจากแรงกดดัน"
            },
            {
                  "label": "ชวนส่งต่อพลังบวกแบบจริงใจ: \"วันนี้แค่ผ่านเรื่องหนักๆ มาได้ก็ถือว่าเก่งมากแล้วนะ\"",
                  "effects": {
                        "empathy": 1,
                        "courage": 1,
                        "wisdom": -1,
                        "spirit": 9,
                        "starlight": -1,
                        "awareness": 1
                  },
                  "playerInsight": {
                        "title": "ผู้เห็นคุณค่าในความพยายามเล็กๆ",
                        "text": "คุณไม่ลืมชื่นชมตัวเองและคนรอบข้างแม้ในวันที่ผลลัพธ์ยังไม่สมบูรณ์แบบ"
                  },
                  "log": "บรรยากาศรอบตัวอุ่นขึ้นทันตา ช้างน้อยที่กลัวการเปลี่ยนแปลงยิ้มกว้างขึ้นอย่างเห็นได้ชัด"
            }
      ]
},
      "enc_c44": {
      "chapter": "อีเวนต์สุ่มระหว่างทาง • โหรกระต่ายส่องใจ",
      "badge": "✨ อีเวนต์สุ่มเจอเพื่อน",
      "title": "ปลาคราฟที่ว่ายทวนกระแสจนล้า",
      "location": "ลำธารน้ำเชี่ยว",
      "mood": "\"สู้ไม่ถอยจนลืมเช็กว่าทิศทางนี้ยังใช่สำหรับตัวเองไหม\"",
      "hint": "ฟังเสียงข้างในอย่างซื่อสัตย์ แล้วเลือกทางที่ใจสบายที่สุดในจังหวะนี้",
      "paragraphs": [
            "ระหว่างทาง มูน่าพบกับ **ปลาคราฟที่ว่ายทวนกระแสจนล้า** ที่กำลังว้าวุ่นใจอยู่ (สู้ไม่ถอยจนลืมเช็กว่าทิศทางนี้ยังใช่สำหรับตัวเองไหม)",
            "มูน่าเปิดโหมดโหรกระต่าย ชวนทั้งเขาและ **ตัวคุณ** มาลองเช็กอินความรู้สึกข้างใน:"
      ],
      "choices": [
            {
                  "label": "ชวนถอดบทเรียนอย่างใจเย็น: \"ลองแยกเรื่องจริงออกจากความกลัวในหัวดูก่อนไหม?\"",
                  "effects": {
                        "wisdom": 2,
                        "empathy": -1,
                        "spirit": -3,
                        "starlight": 2,
                        "awareness": 1
                  },
                  "playerInsight": {
                        "title": "ผู้แยกข้อเท็จจริงออกจากความกังวล",
                        "text": "คุณเก่งในการใช้สติดึงตัวเองกลับมาอยู่กับความจริง แทนที่จะไหลไปตามความกลัว"
                  },
                  "log": "ปลาคราฟที่ว่ายทวนกระแสจนล้าพยักหน้าช้าๆ เหมือนเพิ่งเห็นทางออกจากความกังวลในหัวตัวเอง"
            },
            {
                  "label": "นั่งอยู่เป็นเพื่อนเงียบๆ: \"ไม่ต้องรีบเก่งก็ได้ แค่รู้สึกยังไงก็เล่าให้ฟังได้เลย\"",
                  "effects": {
                        "empathy": 2,
                        "courage": -1,
                        "spirit": 8,
                        "starlight": -1,
                        "awareness": 1
                  },
                  "playerInsight": {
                        "title": "ผู้สร้างพื้นที่ปลอดภัยทางใจ",
                        "text": "คุณรู้ว่าบางครั้งการรับฟังอย่างไม่ตัดสินมีพลังฮีลใจมากกว่าคำแนะนำยาวๆ"
                  },
                  "log": "ปลาคราฟที่ว่ายทวนกระแสจนล้าถอนหายใจยาวอย่างโล่งอก แววตาดูอ่อนโยนและผ่อนคลายลงมาก"
            },
            {
                  "label": "ชวนลงมือก้าวเล็กๆ ทันที: \"ลองทำก้าวที่เล็กที่สุดที่ไม่กดดันตัวเองสักหนึ่งอย่างไหม?\"",
                  "effects": {
                        "courage": 2,
                        "wisdom": -1,
                        "spirit": -4,
                        "starlight": 1,
                        "awareness": 1
                  },
                  "playerInsight": {
                        "title": "ผู้ปลดล็อกด้วยก้าวเล็กๆ",
                        "text": "คุณกล้าขยับออกจากจุดเดิมด้วยสเต็ปที่พอดีตัว ไม่รอให้พร้อมร้อยเปอร์เซ็นต์"
                  },
                  "log": "ปลาคราฟที่ว่ายทวนกระแสจนล้าเริ่มมีประกายไฟในตาอีกครั้ง พร้อมลองขยับก้าวแรกแบบไม่กดดัน"
            },
            {
                  "label": "ชวนเช็กขอบเขตใจ: \"ตอนนี้เรากำลังแบกความคาดหวังของคนอื่นไว้มากเกินไปหรือเปล่า?\"",
                  "effects": {
                        "wisdom": 1,
                        "empathy": 1,
                        "courage": -1,
                        "spirit": 5,
                        "starlight": 1,
                        "awareness": 1
                  },
                  "playerInsight": {
                        "title": "ผู้รู้จักวางขอบเขตให้ใจ",
                        "text": "คุณเริ่มมองเห็นชัดว่าเรื่องไหนเป็นหน้าที่ของใจเรา และเรื่องไหนควรวางลง"
                  },
                  "log": "ปลาคราฟที่ว่ายทวนกระแสจนล้านิ่งคิดสักพัก ก่อนยิ้มรับเหมือนเพิ่งอนุญาตให้ตัวเองได้พักจากแรงกดดัน"
            },
            {
                  "label": "ชวนส่งต่อพลังบวกแบบจริงใจ: \"วันนี้แค่ผ่านเรื่องหนักๆ มาได้ก็ถือว่าเก่งมากแล้วนะ\"",
                  "effects": {
                        "empathy": 1,
                        "courage": 1,
                        "wisdom": -1,
                        "spirit": 9,
                        "starlight": -1,
                        "awareness": 1
                  },
                  "playerInsight": {
                        "title": "ผู้เห็นคุณค่าในความพยายามเล็กๆ",
                        "text": "คุณไม่ลืมชื่นชมตัวเองและคนรอบข้างแม้ในวันที่ผลลัพธ์ยังไม่สมบูรณ์แบบ"
                  },
                  "log": "บรรยากาศรอบตัวอุ่นขึ้นทันตา ปลาคราฟที่ว่ายทวนกระแสจนล้ายิ้มกว้างขึ้นอย่างเห็นได้ชัด"
            }
      ]
},
      "enc_c45": {
      "chapter": "อีเวนต์สุ่มระหว่างทาง • โหรกระต่ายส่องใจ",
      "badge": "✨ อีเวนต์สุ่มเจอเพื่อน",
      "title": "คาปิบาราที่แกล้งชิลทั้งที่ข้างในพัง",
      "location": "บ่อน้ำพุร้อนกลางป่า",
      "mood": "\"ทำตัวเป็นสายชิลให้เพื่อนพึ่งพิงจนไม่กล้าบอกใครว่าเหนื่อย\"",
      "hint": "ฟังเสียงข้างในอย่างซื่อสัตย์ แล้วเลือกทางที่ใจสบายที่สุดในจังหวะนี้",
      "paragraphs": [
            "ระหว่างทาง มูน่าพบกับ **คาปิบาราที่แกล้งชิลทั้งที่ข้างในพัง** ที่กำลังว้าวุ่นใจอยู่ (ทำตัวเป็นสายชิลให้เพื่อนพึ่งพิงจนไม่กล้าบอกใครว่าเหนื่อย)",
            "มูน่าเปิดโหมดโหรกระต่าย ชวนทั้งเขาและ **ตัวคุณ** มาลองเช็กอินความรู้สึกข้างใน:"
      ],
      "choices": [
            {
                  "label": "ชวนถอดบทเรียนอย่างใจเย็น: \"ลองแยกเรื่องจริงออกจากความกลัวในหัวดูก่อนไหม?\"",
                  "effects": {
                        "wisdom": 2,
                        "empathy": -1,
                        "spirit": -3,
                        "starlight": 2,
                        "awareness": 1
                  },
                  "playerInsight": {
                        "title": "ผู้แยกข้อเท็จจริงออกจากความกังวล",
                        "text": "คุณเก่งในการใช้สติดึงตัวเองกลับมาอยู่กับความจริง แทนที่จะไหลไปตามความกลัว"
                  },
                  "log": "คาปิบาราที่แกล้งชิลทั้งที่ข้างในพังพยักหน้าช้าๆ เหมือนเพิ่งเห็นทางออกจากความกังวลในหัวตัวเอง"
            },
            {
                  "label": "นั่งอยู่เป็นเพื่อนเงียบๆ: \"ไม่ต้องรีบเก่งก็ได้ แค่รู้สึกยังไงก็เล่าให้ฟังได้เลย\"",
                  "effects": {
                        "empathy": 2,
                        "courage": -1,
                        "spirit": 8,
                        "starlight": -1,
                        "awareness": 1
                  },
                  "playerInsight": {
                        "title": "ผู้สร้างพื้นที่ปลอดภัยทางใจ",
                        "text": "คุณรู้ว่าบางครั้งการรับฟังอย่างไม่ตัดสินมีพลังฮีลใจมากกว่าคำแนะนำยาวๆ"
                  },
                  "log": "คาปิบาราที่แกล้งชิลทั้งที่ข้างในพังถอนหายใจยาวอย่างโล่งอก แววตาดูอ่อนโยนและผ่อนคลายลงมาก"
            },
            {
                  "label": "ชวนลงมือก้าวเล็กๆ ทันที: \"ลองทำก้าวที่เล็กที่สุดที่ไม่กดดันตัวเองสักหนึ่งอย่างไหม?\"",
                  "effects": {
                        "courage": 2,
                        "wisdom": -1,
                        "spirit": -4,
                        "starlight": 1,
                        "awareness": 1
                  },
                  "playerInsight": {
                        "title": "ผู้ปลดล็อกด้วยก้าวเล็กๆ",
                        "text": "คุณกล้าขยับออกจากจุดเดิมด้วยสเต็ปที่พอดีตัว ไม่รอให้พร้อมร้อยเปอร์เซ็นต์"
                  },
                  "log": "คาปิบาราที่แกล้งชิลทั้งที่ข้างในพังเริ่มมีประกายไฟในตาอีกครั้ง พร้อมลองขยับก้าวแรกแบบไม่กดดัน"
            },
            {
                  "label": "ชวนเช็กขอบเขตใจ: \"ตอนนี้เรากำลังแบกความคาดหวังของคนอื่นไว้มากเกินไปหรือเปล่า?\"",
                  "effects": {
                        "wisdom": 1,
                        "empathy": 1,
                        "courage": -1,
                        "spirit": 5,
                        "starlight": 1,
                        "awareness": 1
                  },
                  "playerInsight": {
                        "title": "ผู้รู้จักวางขอบเขตให้ใจ",
                        "text": "คุณเริ่มมองเห็นชัดว่าเรื่องไหนเป็นหน้าที่ของใจเรา และเรื่องไหนควรวางลง"
                  },
                  "log": "คาปิบาราที่แกล้งชิลทั้งที่ข้างในพังนิ่งคิดสักพัก ก่อนยิ้มรับเหมือนเพิ่งอนุญาตให้ตัวเองได้พักจากแรงกดดัน"
            },
            {
                  "label": "ชวนส่งต่อพลังบวกแบบจริงใจ: \"วันนี้แค่ผ่านเรื่องหนักๆ มาได้ก็ถือว่าเก่งมากแล้วนะ\"",
                  "effects": {
                        "empathy": 1,
                        "courage": 1,
                        "wisdom": -1,
                        "spirit": 9,
                        "starlight": -1,
                        "awareness": 1
                  },
                  "playerInsight": {
                        "title": "ผู้เห็นคุณค่าในความพยายามเล็กๆ",
                        "text": "คุณไม่ลืมชื่นชมตัวเองและคนรอบข้างแม้ในวันที่ผลลัพธ์ยังไม่สมบูรณ์แบบ"
                  },
                  "log": "บรรยากาศรอบตัวอุ่นขึ้นทันตา คาปิบาราที่แกล้งชิลทั้งที่ข้างในพังยิ้มกว้างขึ้นอย่างเห็นได้ชัด"
            }
      ]
},
      "enc_c46": {
      "chapter": "อีเวนต์สุ่มระหว่างทาง • โหรกระต่ายส่องใจ",
      "badge": "✨ อีเวนต์สุ่มเจอเพื่อน",
      "title": "แมวดำนักสืบที่คอยจับผิดตัวเอง",
      "location": "ตรอกเงาจันทร์",
      "mood": "\"จำแต่ความผิดพลาดเล็กๆ แล้วลืมชื่นชมก้าวที่เดินมา\"",
      "hint": "ฟังเสียงข้างในอย่างซื่อสัตย์ แล้วเลือกทางที่ใจสบายที่สุดในจังหวะนี้",
      "paragraphs": [
            "ระหว่างทาง มูน่าพบกับ **แมวดำนักสืบที่คอยจับผิดตัวเอง** ที่กำลังว้าวุ่นใจอยู่ (จำแต่ความผิดพลาดเล็กๆ แล้วลืมชื่นชมก้าวที่เดินมา)",
            "มูน่าเปิดโหมดโหรกระต่าย ชวนทั้งเขาและ **ตัวคุณ** มาลองเช็กอินความรู้สึกข้างใน:"
      ],
      "choices": [
            {
                  "label": "ชวนถอดบทเรียนอย่างใจเย็น: \"ลองแยกเรื่องจริงออกจากความกลัวในหัวดูก่อนไหม?\"",
                  "effects": {
                        "wisdom": 2,
                        "empathy": -1,
                        "spirit": -3,
                        "starlight": 2,
                        "awareness": 1
                  },
                  "playerInsight": {
                        "title": "ผู้แยกข้อเท็จจริงออกจากความกังวล",
                        "text": "คุณเก่งในการใช้สติดึงตัวเองกลับมาอยู่กับความจริง แทนที่จะไหลไปตามความกลัว"
                  },
                  "log": "แมวดำนักสืบที่คอยจับผิดตัวเองพยักหน้าช้าๆ เหมือนเพิ่งเห็นทางออกจากความกังวลในหัวตัวเอง"
            },
            {
                  "label": "นั่งอยู่เป็นเพื่อนเงียบๆ: \"ไม่ต้องรีบเก่งก็ได้ แค่รู้สึกยังไงก็เล่าให้ฟังได้เลย\"",
                  "effects": {
                        "empathy": 2,
                        "courage": -1,
                        "spirit": 8,
                        "starlight": -1,
                        "awareness": 1
                  },
                  "playerInsight": {
                        "title": "ผู้สร้างพื้นที่ปลอดภัยทางใจ",
                        "text": "คุณรู้ว่าบางครั้งการรับฟังอย่างไม่ตัดสินมีพลังฮีลใจมากกว่าคำแนะนำยาวๆ"
                  },
                  "log": "แมวดำนักสืบที่คอยจับผิดตัวเองถอนหายใจยาวอย่างโล่งอก แววตาดูอ่อนโยนและผ่อนคลายลงมาก"
            },
            {
                  "label": "ชวนลงมือก้าวเล็กๆ ทันที: \"ลองทำก้าวที่เล็กที่สุดที่ไม่กดดันตัวเองสักหนึ่งอย่างไหม?\"",
                  "effects": {
                        "courage": 2,
                        "wisdom": -1,
                        "spirit": -4,
                        "starlight": 1,
                        "awareness": 1
                  },
                  "playerInsight": {
                        "title": "ผู้ปลดล็อกด้วยก้าวเล็กๆ",
                        "text": "คุณกล้าขยับออกจากจุดเดิมด้วยสเต็ปที่พอดีตัว ไม่รอให้พร้อมร้อยเปอร์เซ็นต์"
                  },
                  "log": "แมวดำนักสืบที่คอยจับผิดตัวเองเริ่มมีประกายไฟในตาอีกครั้ง พร้อมลองขยับก้าวแรกแบบไม่กดดัน"
            },
            {
                  "label": "ชวนเช็กขอบเขตใจ: \"ตอนนี้เรากำลังแบกความคาดหวังของคนอื่นไว้มากเกินไปหรือเปล่า?\"",
                  "effects": {
                        "wisdom": 1,
                        "empathy": 1,
                        "courage": -1,
                        "spirit": 5,
                        "starlight": 1,
                        "awareness": 1
                  },
                  "playerInsight": {
                        "title": "ผู้รู้จักวางขอบเขตให้ใจ",
                        "text": "คุณเริ่มมองเห็นชัดว่าเรื่องไหนเป็นหน้าที่ของใจเรา และเรื่องไหนควรวางลง"
                  },
                  "log": "แมวดำนักสืบที่คอยจับผิดตัวเองนิ่งคิดสักพัก ก่อนยิ้มรับเหมือนเพิ่งอนุญาตให้ตัวเองได้พักจากแรงกดดัน"
            },
            {
                  "label": "ชวนส่งต่อพลังบวกแบบจริงใจ: \"วันนี้แค่ผ่านเรื่องหนักๆ มาได้ก็ถือว่าเก่งมากแล้วนะ\"",
                  "effects": {
                        "empathy": 1,
                        "courage": 1,
                        "wisdom": -1,
                        "spirit": 9,
                        "starlight": -1,
                        "awareness": 1
                  },
                  "playerInsight": {
                        "title": "ผู้เห็นคุณค่าในความพยายามเล็กๆ",
                        "text": "คุณไม่ลืมชื่นชมตัวเองและคนรอบข้างแม้ในวันที่ผลลัพธ์ยังไม่สมบูรณ์แบบ"
                  },
                  "log": "บรรยากาศรอบตัวอุ่นขึ้นทันตา แมวดำนักสืบที่คอยจับผิดตัวเองยิ้มกว้างขึ้นอย่างเห็นได้ชัด"
            }
      ]
}
    };


    const GENERATED_CHARACTER_CATALOG = [["กระรอกนักสะสม","กระรอก","เก็บของทุกชิ้นไว้เพราะกลัวว่าวันหนึ่งจะไม่มีอะไรเหลือ","โรงเก็บเมล็ดสน","ความมั่นคงกับการยอมปล่อย"],["แมวเฝ้าประภาคาร","แมว","คอยส่องทางให้ทุกคนจนลืมถามว่าตัวเองเหนื่อยหรือยัง","ประภาคารริมทะเลหมอก","การดูแลตัวเองระหว่างดูแลผู้อื่น"],["เต่าผู้เดินทางช้า","เต่า","รู้สึกว่าตัวเองตามคนอื่นไม่ทัน","ทางลาดหินสีเงิน","จังหวะชีวิตที่ไม่จำเป็นต้องเหมือนใคร"],["แพนด้าผู้กลัวความผิดพลาด","แพนด้า","ไม่กล้าลงมือเพราะอยากให้ทุกอย่างสมบูรณ์แบบ","สวนไผ่เงียบสงบ","ความกล้าที่จะเริ่มทั้งที่ยังไม่พร้อม"],["หมาป่าผู้โดดเดี่ยว","หมาป่า","อยากมีเพื่อนแต่ไม่รู้จะเริ่มเปิดใจอย่างไร","สะพานไม้กลางป่า","ความไว้ใจที่ค่อยๆ สร้างได้"],["นากนักประดิษฐ์","นาก","มีไอเดียมากมายแต่กลัวว่าคนอื่นจะมองว่าเพ้อฝัน","โรงซ่อมริมธาร","การให้พื้นที่กับความคิดสร้างสรรค์"],["แกะผู้แบกความคาดหวัง","แกะ","ใช้ชีวิตตามสิ่งที่ครอบครัวคาดหวังจนไม่แน่ใจว่าตัวเองต้องการอะไร","ทุ่งหญ้าสายลม","การแยกเสียงของตัวเองจากเสียงคนอื่น"],["ม้าลายผู้เปรียบเทียบตัวเอง","ม้าลาย","มองเห็นแต่ข้อดีของคนอื่นและข้อเสียของตัวเอง","ทุ่งหญ้าลายแสง","คุณค่าที่ไม่ต้องแข่งขัน"],["หมีน้อยผู้พักไม่เป็น","หมี","รู้สึกผิดทุกครั้งที่หยุดพัก","กระท่อมใต้ต้นสน","การพักเป็นส่วนหนึ่งของความก้าวหน้า"],["ค้างคาวผู้กลัวความมืด","ค้างคาว","กลัวด้านที่ตัวเองไม่เข้าใจและพยายามหลีกเลี่ยงมัน","ถ้ำคริสตัล","การสำรวจเงาอย่างปลอดภัย"],["นกยูงผู้ซ่อนความไม่มั่นใจ","นกยูง","แสดงความมั่นใจเพื่อปกปิดความกลัวว่าจะไม่เป็นที่ยอมรับ","ลานน้ำพุ","การยอมรับตัวเองโดยไม่ต้องแสดง"],["กบผู้รอจังหวะ","กบ","รอเวลาที่สมบูรณ์แบบจนโอกาสผ่านไป","บึงดอกบัว","การเลือกก้าวเล็กๆ ในเวลาที่มี"],["สุนัขจิ้งจอกผู้ไม่กล้าปฏิเสธ","สุนัขจิ้งจอก","ตอบตกลงทุกอย่างเพราะกลัวคนอื่นไม่พอใจ","ตลาดกลางป่า","ขอบเขตที่ชัดเจนและความสัมพันธ์ที่ดี"],["เม่นนักอ่าน","เม่น","ใช้ความรู้เป็นเกราะกำบังไม่ให้ใครเห็นความรู้สึก","หอสมุดใต้ดิน","ความรู้สึกไม่ใช่สิ่งที่ต้องซ่อน"],["ผีเสื้อผู้กลัวการเปลี่ยนแปลง","ผีเสื้อ","คิดถึงตัวตนเก่าจนไม่กล้าก้าวสู่ช่วงใหม่","สวนดอกไม้เปลี่ยนสี","การเปลี่ยนแปลงไม่ใช่การทรยศตัวเอง"],["กวางผู้สูญเสียทิศทาง","กวาง","มีเป้าหมายมากเกินไปจนไม่รู้จะเริ่มจากตรงไหน","ทางแยกเจ็ดสาย","จัดลำดับสิ่งสำคัญ"],["นกกระเรียนผู้คิดถึงบ้าน","นกกระเรียน","รู้สึกไม่เป็นส่วนหนึ่งของที่ใดเลย","ทุ่งเกลือใต้แสงจันทร์","การสร้างความหมายของคำว่าบ้าน"],["แพะภูเขาผู้ดื้อเงียบ","แพะ","ไม่ยอมขอความช่วยเหลือแม้กำลังลำบาก","หน้าผาดาวเหนือ","ความเข้มแข็งที่ยอมรับการพึ่งพา"],["ปลาวาฬผู้เก็บความเศร้า","ปลาวาฬ","เก็บความรู้สึกไว้เพื่อไม่ให้คนอื่นเป็นห่วง","ทะเลสาบเสียงเพลง","การให้พื้นที่กับความเศร้า"],["กระต่ายนักวิ่ง","กระต่าย","รีบไปข้างหน้าจนไม่เคยรู้ว่าตัวเองต้องการอะไร","ลู่วิ่งดอกไม้","การหยุดเพื่อเช็กทิศทาง"],["อีกาผู้ระแวง","อีกา","คาดการณ์เรื่องร้ายไว้ก่อนจนไม่กล้าเชื่อใจใคร","หอคอยอีกาดำ","แยกสัญชาตญาณออกจากความกลัว"],["ปลาทองผู้หลงลืม","ปลาทอง","ลืมความสำเร็จของตัวเองและคิดว่าตนไม่เคยทำอะไรได้ดี","บ่อกระจก","การจดจำความพยายามของตัวเอง"],["สิงโตผู้กลัวอ่อนแอ","สิงโต","คิดว่าต้องเข้มแข็งตลอดเวลา","ถ้ำราชสีห์","ความเปราะบางไม่ลบความกล้าหาญ"],["หนูผู้ไม่กล้าพูด","หนู","มีความคิดแต่กลัวว่าคนอื่นจะไม่รับฟัง","ห้องประชุมเมล็ดโอ๊ก","การให้เสียงของตัวเองมีพื้นที่"],["นกฮูกผู้ยึดติดอดีต","นกฮูก","ทบทวนความผิดพลาดเดิมซ้ำๆ จนไม่กล้าเริ่มใหม่","ต้นไม้แห่งความทรงจำ","เรียนรู้โดยไม่ลงโทษตัวเอง"],["มังกรน้อยผู้ควบคุมอารมณ์","มังกร","กลัวพลังความโกรธของตัวเองจนกดทุกอย่างไว้","ปล่องภูเขาไฟสงบ","เข้าใจอารมณ์ก่อนเลือกตอบสนอง"],["แมวน้ำผู้ต้องการการยอมรับ","แมวน้ำ","เปลี่ยนตัวเองตามกลุ่มที่อยู่ด้วย","ชายหาดเปลือกหอย","การเป็นตัวเองโดยไม่ต้องขออนุญาต"],["ลิงผู้ทำทุกอย่างให้สนุก","ลิง","ใช้มุกตลกกลบความกังวลที่ไม่อยากให้ใครเห็น","สะพานเถาวัลย์","การจริงจังกับความรู้สึกของตัวเอง"],["กิ้งก่าผู้ปรับตัวเก่ง","กิ้งก่า","ปรับตัวจนไม่รู้ว่าตัวตนแท้จริงเป็นแบบไหน","สวนหินหลากสี","ความยืดหยุ่นที่ไม่ทำให้สูญเสียแก่นตัวเอง"],["นกนางแอ่นผู้กลัวการจากลา","นกนางแอ่น","ไม่กล้าผูกพันเพราะกลัววันหนึ่งต้องบอกลา","สถานีเดินทาง","เห็นคุณค่าของช่วงเวลาที่มี"],["ควายป่าผู้แบกงาน","ควายป่า","รับภาระทุกอย่างจนหมดแรง","ทุ่งนาหมอกเช้า","แบ่งภาระและยอมรับขีดจำกัด"],["ม้าน้ำผู้ไม่มั่นใจ","ม้าน้ำ","รู้สึกว่าตัวเองเล็กเกินไปเมื่อเทียบกับโลก","สวนปะการัง","คุณค่าที่ไม่ขึ้นกับขนาดหรือสถานะ"],["หิ่งห้อยผู้ซ่อนแสง","หิ่งห้อย","ไม่กล้าแสดงความสามารถเพราะกลัวโดดเด่น","ป่าหิ่งห้อย","อนุญาตให้ตัวเองเปล่งประกาย"],["นกเพนกวินผู้กลัวเริ่มต้น","เพนกวิน","ยืนอยู่ริมขอบเพราะกลัวก้าวแรก","ลานน้ำแข็ง","เริ่มจากก้าวเล็กที่ทำได้"],["อูฐผู้สะสมความอดทน","อูฐ","อดทนกับสิ่งที่บั่นทอนใจนานเกินไป","ทะเลทรายแก้ว","แยกความอดทนออกจากการฝืนทน"],["เสือดาวผู้แข่งขัน","เสือดาว","วัดคุณค่าตัวเองจากชัยชนะเหนือคนอื่น","สนามประลองเงา","เป้าหมายที่ไม่ต้องมีผู้แพ้"],["นกกระจอกผู้รู้สึกธรรมดา","นกกระจอก","คิดว่าตัวเองไม่มีอะไรพิเศษ","ลานเมล็ดข้าว","ความธรรมดาก็มีความหมาย"],["วัวผู้กลัวเปลี่ยนงาน","วัว","อยากเปลี่ยนเส้นทางแต่กลัวความไม่แน่นอน","โรงนาเก่า","ประเมินความเสี่ยงอย่างมีสติ"],["ปลาหมึกผู้คิดมาก","ปลาหมึก","คิดหลายทางจนตัดสินใจไม่ได้","อุโมงค์ใต้น้ำ","เลือกสิ่งที่สำคัญที่สุดก่อน"],["นกฟีนิกซ์ผู้เริ่มใหม่","ฟีนิกซ์","กลัวว่าความล้มเหลวจะเกิดซ้ำ","แท่นเถ้าถ่าน","เริ่มใหม่ด้วยบทเรียน ไม่ใช่ความกลัว"],["ลาใจดีผู้ถูกมองข้าม","ลา","ทำสิ่งดีๆ โดยไม่กล้าบอกความต้องการของตัวเอง","หมู่บ้านริมเขา","ความใจดีควรมีขอบเขต"],["แมงกะพรุนผู้ล่องลอย","แมงกะพรุน","ปล่อยให้คนอื่นกำหนดทิศทางชีวิต","อ่าวแสงเรือง","เลือกทิศทางด้วยคุณค่าของตัวเอง"],["เสือขาวผู้กดดันตัวเอง","เสือขาว","ตั้งมาตรฐานสูงจนไม่เคยพอใจกับผลงาน","ลานหิมะ","ยอมรับความคืบหน้าที่เกิดขึ้นจริง"],["นกแก้วผู้กลัวความเงียบ","นกแก้ว","พูดตลอดเวลาเพราะไม่อยากอยู่กับความคิดตัวเอง","สวนเสียงสะท้อน","ความเงียบช่วยให้ได้ยินใจ"],["หอยทากผู้รู้สึกช้า","หอยทาก","ถูกเร่งจากคนรอบข้างจนไม่มั่นใจในจังหวะของตัวเอง","ทางเดินมอส","ความเร็วไม่ใช่มาตรวัดคุณค่า"],["มดผู้ทำงานไม่หยุด","มด","เชื่อว่าต้องมีประโยชน์ตลอดเวลาจึงจะมีคุณค่า","อุโมงค์รากไม้","คุณค่าไม่ได้เกิดจากผลงานอย่างเดียว"]];

    const EXTRA_CHARACTER_ARCHETYPES = [
      ['นกฮูก','ผู้เฝ้าคำถาม','กลัวว่าการถามมากเกินไปจะทำให้คนอื่นรำคาญ','หอระฆังเงียบ','ความอยากรู้อยากเห็นที่เคารพขอบเขต'],
      ['กวาง','ผู้ดูแลความคาดหวัง','รับภาระความสำเร็จของครอบครัวไว้ทั้งหมด','ลานหินใต้สน','แยกความฝันของตนออกจากความคาดหวัง'],
      ['แมว','ผู้ซ่อนความอ่อนแอ','ทำเหมือนไม่ต้องการใครทั้งที่กำลังเหงา','เรือนกระจกสีเงิน','ความเข้มแข็งที่เปิดรับความช่วยเหลือ'],
      ['สุนัขจิ้งจอก','ผู้เปลี่ยนบทบาท','ปรับตัวตามคนรอบข้างจนจำเสียงตัวเองไม่ได้','ตลาดโคมดาว','รักษาตัวตนท่ามกลางความสัมพันธ์'],
      ['หมี','ผู้สะสมความสำเร็จ','หยุดพักไม่ได้เพราะกลัวว่าจะถูกทิ้งไว้ข้างหลัง','กระท่อมริมธาร','คุณค่าที่ไม่ต้องพิสูจน์ด้วยผลงาน'],
      ['นกกระเรียน','ผู้รอคำอนุญาต','ไม่กล้าเริ่มต้นหากไม่มีใครรับรอง','สะพานหมอก','อนุญาตให้ตัวเองเลือก'],
      ['เม่น','ผู้ตั้งกำแพง','ใช้คำพูดประชดเพื่อป้องกันการถูกทำร้าย','สวนหินจันทรา','ขอบเขตที่ไม่จำเป็นต้องทำร้ายกัน'],
      ['นาก','ผู้แบกทุกคน','รู้สึกผิดเมื่อเลือกความต้องการของตัวเอง','ท่าเรือแสงดาว','การดูแลตัวเองโดยไม่ทอดทิ้งผู้อื่น'],
      ['ผีเสื้อ','ผู้กลัวการเปลี่ยนชื่อ','ยึดติดกับภาพเดิมเพราะกลัวคนไม่ยอมรับตัวตนใหม่','สวนฤดูกาล','การเปลี่ยนแปลงที่ยังคงคุณค่าภายใน'],
      ['เต่า','ผู้เดินตามจังหวะคนอื่น','เร่งตัวเองจนไม่เหลือเวลารับรู้ความต้องการ','ทางเดินมอส','ความเร็วที่เหมาะสมกับชีวิตตัวเอง']
    ];
    const EXTRA_CHARACTER_CONTEXTS = [
      ['เมื่อถูกเปรียบเทียบ','เห็นแต่ข้อด้อยของตัวเองเมื่ออยู่ข้างคนเก่ง','ลานกระจก'],
      ['เมื่อทำผิดพลาด','คิดว่าความผิดพลาดครั้งเดียวลบความสามารถทั้งหมด','ห้องซ่อมนาฬิกา'],
      ['เมื่อได้รับคำชม','ไม่เชื่อคำชมและรอวันที่คนอื่นจะเปลี่ยนใจ','ระเบียงดอกไม้'],
      ['เมื่อมีความขัดแย้ง','เงียบเพื่อหลีกเลี่ยงการสูญเสียความสัมพันธ์','สะพานหิน'],
      ['เมื่อเริ่มสิ่งใหม่','กลัวว่าจะทำได้ไม่ดีเท่าที่คนอื่นคาดหวัง','ลานฝึกใต้แสงจันทร์'],
      ['เมื่ออยู่ตามลำพัง','รู้สึกว่าความเงียบแปลว่าตัวเองไม่มีความสำคัญ','ศาลาริมทะเลสาบ'],
      ['เมื่อถูกปฏิเสธ','ตีความการปฏิเสธว่าไม่มีใครต้องการตัวเอง','ประตูเมืองเก่า'],
      ['เมื่อได้รับความช่วยเหลือ','กังวลว่าจะกลายเป็นภาระและต้องตอบแทนทันที','โรงน้ำชากลางป่า'],
      ['เมื่อแผนเปลี่ยนไป','ยึดแผนเดิมเพราะไม่มั่นใจว่าจะรับมือสิ่งไม่คาดคิดได้','ทางแยกเจ็ดสาย'],
      ['เมื่อประสบความสำเร็จ','รีบตั้งเป้าหมายใหม่จนไม่เคยรับรู้ความภูมิใจ','เนินชมดาว']
    ];
    for (let i = 0; i < 100; i++) {
      const a = EXTRA_CHARACTER_ARCHETYPES[Math.floor(i / 10)];
      const c = EXTRA_CHARACTER_CONTEXTS[i % 10];
      GENERATED_CHARACTER_CATALOG.push([
        a[0] + a[1] + ' ' + c[0],
        a[0],
        a[2] + ' ' + c[1],
        c[2] + ' • ' + a[3],
        a[4] + ' เมื่อ ' + c[0]
      ]);
    }
    // ชื่อแฟนตาซีประจำตัวละคร: สร้างแบบ deterministic เพื่อให้ชื่อเดิมคงที่ทุกครั้งที่โหลดเกม
    const FANTASY_NAME_ROOTS = ['อาเรน','ลูเมียร์','เซเรน','คาเอล','เอวาริน','โนวา','อัลเทียร์','เอเลน','วาเลน','ไอริส','เรนน์','โซลาริส','เมริเดียน','คีรัน','เอลวิน'];
    const FANTASY_NAME_TAILS = ['ธารา','เวียร์','ลูนา','อาเธอร์','เซล','ริออน','เอสเทล','วาริน','เนเรีย','ออริน'];
    function getFantasyCharacterName(index, epithet) {
      const safeIndex = Math.max(0, Number(index) || 0) % (FANTASY_NAME_ROOTS.length * FANTASY_NAME_TAILS.length);
      const givenName = FANTASY_NAME_ROOTS[Math.floor(safeIndex / FANTASY_NAME_TAILS.length)] + FANTASY_NAME_TAILS[safeIndex % FANTASY_NAME_TAILS.length];
      return givenName + ' • ' + epithet;
    }
    const GENERATED_CHARACTER_IDS = GENERATED_CHARACTER_CATALOG.map((_,i)=>'enc_generated_'+String(i+1).padStart(2,'0'));
    function createGeneratedCharacter(profile,index){
      const [epithet,species,dilemma,location,lesson]=profile;\n      const name = getFantasyCharacterName(index, epithet);
      const options=[
        {label:'ใช้ปัญญาโหรช่วยมองรากของปัญหา: "'+lesson+'"',effects:{wisdom:2,awareness:1,spirit:2,starlight:1},playerInsight:{title:'ผู้มองเห็นต้นตอ',text:'คุณค่อยๆ แยกปัญหาที่เห็นออกจากความต้องการที่ซ่อนอยู่ได้'},log:name+' เริ่มเห็นต้นตอของความรู้สึกตัวเองชัดขึ้น'},
        {label:'ใช้เมตตารับฟังโดยไม่รีบตัดสิน',effects:{empathy:2,spirit:9,awareness:1},playerInsight:{title:'ผู้ฟังอย่างเข้าใจ',text:'คุณให้พื้นที่กับความรู้สึกโดยไม่จำเป็นต้องรีบแก้ทุกอย่าง'},log:name+' รู้สึกปลอดภัยพอที่จะพูดสิ่งที่เก็บไว้ออกมา'},
        {label:'ใช้ความกล้าชวนทดลองก้าวเล็กๆ ที่ทำได้จริง',effects:{courage:2,wisdom:1,spirit:-2,starlight:2,awareness:1},playerInsight:{title:'ผู้เปลี่ยนความเข้าใจเป็นการลงมือ',text:'คุณเลือกการกระทำที่พอดีแทนการรอให้ความกลัวหายไปทั้งหมด'},log:name+' ตัดสินใจลองเปลี่ยนสิ่งเล็กๆ หนึ่งอย่าง'},
        {label:'ชวนสำรวจเงาที่ซ่อนอยู่โดยไม่กล่าวโทษตัวเอง',effects:{wisdom:1,empathy:1,courage:1,awareness:2,spirit:4},playerInsight:{title:'ผู้ยอมรับทั้งแสงและเงา',text:'คุณมองเห็นด้านที่ไม่สมบูรณ์โดยไม่ลดทอนคุณค่าของตัวเอง'},log:name+' ยอมรับความรู้สึกที่เคยพยายามซ่อนไว้'}
      ];
      return {chapter:'เหตุการณ์สุ่มระหว่างทาง • พบผู้เดินทาง',badge:'✨ พบตัวละคร '+String(index+5).padStart(2,'0')+'/150',title:name+' • '+lesson,location,mood:'"'+dilemma+'..."',hint:'ใช้ศาสตร์โหรกระต่ายช่วย '+name+' สำรวจ '+lesson+' โดยไม่ตัดสิน',paragraphs:[name+' '+species+' กำลังนั่งพักอยู่ที่'+location+' เมื่อเห็นมูน่าเดินเข้ามา เขาจึงเล่าความในใจว่า "'+dilemma+'"','มูน่าเปิดเข็มทิศดารา แสงดาวเผยให้เห็นว่าปัญหานี้อาจมีความต้องการบางอย่างซ่อนอยู่ใต้ความคิดเดิมๆ','คุณจะเลือกช่วยเขาด้วยวิธีใด?'],choices:options};
    }
    GENERATED_CHARACTER_CATALOG.forEach((profile,index)=>{RANDOM_ENCOUNTERS[GENERATED_CHARACTER_IDS[index]]=createGeneratedCharacter(profile,index);});
    const RANDOM_WORLD_EVENTS = {
      evt_meteor_shower: {
        chapter: 'เหตุการณ์สุ่มระหว่างทาง • ปรากฏการณ์บนท้องฟ้า',
        badge: '🌠 อีเวนต์สุ่ม',
        title: 'ฝนดาวตกเหนือยอดสน',
        location: 'เนินหญ้าใต้ฟ้าเปิด',
        mood: '"โห... ดาวตกเต็มฟ้าเลย ไวบ์ดีมาก!"',
        hint: 'ปรากฏการณ์ธรรมชาติจะส่งผลตรงๆ ต่อแบตใจ พลังดาว และการรู้จักตัวเอง',
        paragraphs: [
          'จู่ๆ ท้องฟ้าเหนือยอดสนก็สว่างวาบไปด้วยสายฝนดาวตกสีทอง เหมือนจักรวาลกำลังส่งซิกทักทายนักเดินทางตัวน้อย'
        ],
        choices: [
          {
            label: 'หลับตาอธิษฐานเงียบๆ ให้ใจนิ่งและสงบ',
            effects: { spirit: 12, starlight: -1, awareness: 1 },
            log: 'ความสงบช่วยเติมแบตใจและความเข้าใจตัวเองขึ้นเพียบ แม้พลังดาวจะลดไปกับการอธิษฐาน'
          },
          {
            label: 'เปิดเข็มทิศดารารับแสงดาวตกแบบไม่พักเลย',
            effects: { spirit: -8, starlight: 3, awareness: 1 },
            log: 'พลังดาวพุ่งปรี๊ด แต่การโฟกัสหนักเกินไปทำให้แอบล้าเบาๆ'
          },
          {
            label: 'นั่งเหม่อดูดาวตกปล่อยใจให้ลอยชิลๆ',
            effects: { spirit: 6, starlight: 2, awareness: -1 },
            log: 'การปล่อยใจชิลๆ ช่วยเติมพลังได้ดี แต่แอบหลุดโฟกัสจากเป้าหมายไปแป๊บนึง'
          },
          {
            label: 'หยุดยืนซึมซับบรรยากาศช้าๆ แบบไม่เร่งรีบ',
            effects: { spirit: 9, starlight: 1, awareness: 1 },
            log: 'การชะลอจังหวะช่วยให้หัวใจเบาลงและเห็นรายละเอียดเล็กๆ รอบตัวชัดขึ้น'
          },
          {
            label: 'ลองใช้เข็มทิศดาราวัดคลื่นพลังงานรอบตัวแบบเจาะลึก',
            effects: { spirit: -4, starlight: 2, awareness: 1 },
            log: 'เข็มทิศดาราตอบสนองต่อพลังงานธรรมชาติอย่างแรง ช่วยเติมพลังดาวแม้จะล้าหน่อยก็ตาม'
          }
        ]
      },

      evt_silver_mist: {
        chapter: 'เหตุการณ์สุ่มระหว่างทาง • บททดสอบธรรมชาติ',
        badge: '🌫️ อีเวนต์สุ่ม',
        title: 'ม่านหมอกสีเงินกลางหุบเขา',
        location: 'ทางเดินในม่านหมอก',
        mood: '"มองไม่เห็นทางข้างหน้าเลยแฮะ เบลอไปหมด..."',
        hint: 'กลางหมอกแบบนี้ การเลือกแต่ละทางจะแลกเปลี่ยนระหว่างแบตใจ พลังดาว และความเข้าใจตัวเอง',
        paragraphs: [
          'หมอกสีเงินหนาทึบพัดเข้ามาคลุมเส้นทางแบบไม่ทันตั้งตัว จนมองไม่เห็นแม้แต่ปลายหูตัวเอง'
        ],
        choices: [
          {
            label: 'หยุดเดินแล้วฟังเสียงความคิดตัวเองในความเงียบ',
            effects: { spirit: -6, starlight: 2, awareness: 2 },
            log: 'อากาศหนาวในหมอกทำให้แบตใจลดลงนิดหน่อย แต่ได้ยินเสียงอินเนอร์ตัวเองชัดขึ้นมาก'
          },
          {
            label: 'เปิดไฟเข็มทิศดาราไล่ความมืดและหมอก',
            effects: { spirit: 10, starlight: -2, awareness: 1 },
            log: 'แสงสว่างทำให้อุ่นใจขึ้นทันที แต่ต้องแลกกับพลังดาวที่หายไปพอสมควร'
          },
          {
            label: 'สปีดวิ่งฝ่าหมอกออกไปให้พ้นไวๆ',
            effects: { spirit: -10, starlight: -1, awareness: -1 },
            log: 'ความรีบร้อนทำให้ทั้งเหนื่อยแถมหลงทิศเล็กน้อยกว่าจะหลุดออกมาได้'
          },
          {
            label: 'หยุดยืนซึมซับบรรยากาศช้าๆ แบบไม่เร่งรีบ',
            effects: { spirit: 9, starlight: 1, awareness: 1 },
            log: 'การชะลอจังหวะช่วยให้หัวใจเบาลงและเห็นรายละเอียดเล็กๆ รอบตัวชัดขึ้น'
          },
          {
            label: 'ลองใช้เข็มทิศดาราวัดคลื่นพลังงานรอบตัวแบบเจาะลึก',
            effects: { spirit: -4, starlight: 2, awareness: 1 },
            log: 'เข็มทิศดาราตอบสนองต่อพลังงานธรรมชาติอย่างแรง ช่วยเติมพลังดาวแม้จะล้าหน่อยก็ตาม'
          }
        ]
      },

      evt_ancient_sundial: {
        chapter: 'เหตุการณ์สุ่มระหว่างทาง • ร่องรอยอดีต',
        badge: '⏳ อีเวนต์สุ่ม',
        title: 'นาฬิกาแดดโบราณกลางลานมอสส์',
        location: 'ซากปรักหักพังริมทาง',
        mood: '"ดูเหมือนนาฬิกานี้จะถูกทิ้งร้างมานานมากแล้ว..."',
        hint: 'ร่องรอยของอดีตช่วยสะท้อนตัวตนและเติมพลังได้ต่างกัน',
        paragraphs: [
          'ริมทางเดินมีแท่นหินนาฬิกาแดดโบราณที่โดนเถาวัลย์กับมอสส์คลุมไว้ ลวดลายบนหินเหมือนเข็มทิศของมูน่าเป๊ะ'
        ],
        choices: [
          {
            label: 'นั่งรีแคปเรื่องที่ผ่านมาข้างแท่นหิน',
            effects: { spirit: 5, starlight: -1, awareness: 2 },
            log: 'การได้ทบทวนตัวเองทำให้เห็นเส้นทางที่ผ่านมาชัดขึ้นมาก'
          },
          {
            label: 'แตะแท่นหินเพื่อดูดพลังเวทที่ยังค้างอยู่',
            effects: { spirit: -7, starlight: 3, awareness: 1 },
            log: 'พลังดาวเก่าแก่ไหลเข้ามาเต็มๆ แต่แรงสะท้อนทำให้เพลียนิดหน่อย'
          },
          {
            label: 'เอนหลังพิงแท่นหินแล้วงีบพักสายตาสักแป๊บ',
            effects: { spirit: 14, starlight: 1, awareness: -1 },
            log: 'พาวเวอร์แนปช่วยชาร์จแบตใจได้สุดยอด แม้จะพลาดจังหวะรีเฟลกต์ไปบ้าง'
          },
          {
            label: 'หยุดยืนซึมซับบรรยากาศช้าๆ แบบไม่เร่งรีบ',
            effects: { spirit: 9, starlight: 1, awareness: 1 },
            log: 'การชะลอจังหวะช่วยให้หัวใจเบาลงและเห็นรายละเอียดเล็กๆ รอบตัวชัดขึ้น'
          },
          {
            label: 'ลองใช้เข็มทิศดาราวัดคลื่นพลังงานรอบตัวแบบเจาะลึก',
            effects: { spirit: -4, starlight: 2, awareness: 1 },
            log: 'เข็มทิศดาราตอบสนองต่อพลังงานธรรมชาติอย่างแรง ช่วยเติมพลังดาวแม้จะล้าหน่อยก็ตาม'
          }
        ]
      },

      evt_wishing_spring: {
        chapter: 'เหตุการณ์สุ่มระหว่างทาง • แหล่งพลังธรรมชาติ',
        badge: '💧 อีเวนต์สุ่ม',
        title: 'บ่อน้ำพุสะท้อนจันทร์',
        location: 'แอ่งน้ำกลางป่า',
        mood: '"น้ำใสระดับ HD เห็นเงาดาวชัดมาก!"',
        hint: 'บ่อน้ำพุธรรมชาติช่วยบาลานซ์แบตใจ พลังดาว และความเข้าใจตัวเอง',
        paragraphs: [
          'มูน่าเจอแอ่งน้ำพุธรรมชาติที่ใสกิ๊ง ผิวน้ำสะท้อนแสงฟ้าเป็นประกายระยิบระยับ'
        ],
        choices: [
          {
            label: 'วักน้ำเย็นๆ ดื่มแล้วสูดหายใจลึกๆ รีเฟรชตัวเอง',
            effects: { spirit: 15, starlight: -1, awareness: 1 },
            log: 'น้ำเย็นชื่นใจช่วยฮีลแบตใจและความสดชื่นกลับมาเต็มร้อย'
          },
          {
            label: 'จุ่มเข็มทิศดาราลงน้ำเพื่อชาร์จแสงจันทร์',
            effects: { spirit: -5, starlight: 3, awareness: 1 },
            log: 'เข็มทิศสว่างจ้าขึ้นด้วยพลังดาวแบบจัดเต็ม'
          },
          {
            label: 'จ้องเงาตัวเองในน้ำพุจนเก็ตความรู้สึกที่ซ่อนไว้',
            effects: { spirit: 6, starlight: 1, awareness: 2 },
            log: 'ผิวน้ำนิ่งสะท้อนความรู้สึกข้างในแบบเรียลๆ ทำให้รู้จักตัวเองมากขึ้น'
          },
          {
            label: 'หยุดยืนซึมซับบรรยากาศช้าๆ แบบไม่เร่งรีบ',
            effects: { spirit: 9, starlight: 1, awareness: 1 },
            log: 'การชะลอจังหวะช่วยให้หัวใจเบาลงและเห็นรายละเอียดเล็กๆ รอบตัวชัดขึ้น'
          },
          {
            label: 'ลองใช้เข็มทิศดาราวัดคลื่นพลังงานรอบตัวแบบเจาะลึก',
            effects: { spirit: -4, starlight: 2, awareness: 1 },
            log: 'เข็มทิศดาราตอบสนองต่อพลังงานธรรมชาติอย่างแรง ช่วยเติมพลังดาวแม้จะล้าหน่อยก็ตาม'
          }
        ]
      },
      "evt_w1": {
            "chapter": "อีเวนต์สุ่มระหว่างทาง • ไวบ์ธรรมชาติ",
            "badge": "🌠 อีเวนต์สุ่ม",
            "title": "ทางช้างเผือกสะท้อนหยดน้ำค้าง",
            "location": "ทุ่งหญ้ายามดึก",
            "mood": "\"ความงามเล็กน้อยช่วยเติมเต็มจิตใจได้\"",
            "hint": "ความงามเล็กน้อยช่วยเติมเต็มจิตใจได้",
            "paragraphs": [
                  "น้ำค้างบนยอดหญ้าสะท้อนแสงทางช้างเผือกราวกับพรมเพชร"
            ],
            "choices": [
                  {
                        "label": "ก้มลงดูหยดน้ำค้างใกล้ๆ อย่างสงบ",
                        "effects": {
                              "spirit": 10,
                              "starlight": -1,
                              "awareness": 1
                        },
                        "log": "ความสงบช่วยให้ใจนิ่งและเข้าใจความสุขเล็กๆ แบบฮีลใจมากขึ้น"
                  },
                  {
                        "label": "ใช้เข็มทิศดาราดูดซับแสงสะท้อน",
                        "effects": {
                              "spirit": -5,
                              "starlight": 3,
                              "awareness": 1
                        },
                        "log": "พลังดาวเพิ่มขึ้นมาก แต่การโฟกัสหนักไปหน่อยทำให้แอบล้าเบาๆ"
                  },
                  {
                        "label": "เดินลุยผ่านทุ่งหญ้าไปโดยไม่หยุดมอง",
                        "effects": {
                              "spirit": -4,
                              "starlight": 1,
                              "awareness": -1
                        },
                        "log": "รีบเกินไปจนพลาดโมเมนต์ดีๆ รอบตัว"
                  },
          {
            label: 'หยุดยืนซึมซับบรรยากาศช้าๆ แบบไม่เร่งรีบ',
            effects: { spirit: 9, starlight: 1, awareness: 1 },
            log: 'การชะลอจังหวะช่วยให้หัวใจเบาลงและเห็นรายละเอียดเล็กๆ รอบตัวชัดขึ้น'
          },
          {
            label: 'ลองใช้เข็มทิศดาราวัดคลื่นพลังงานรอบตัวแบบเจาะลึก',
            effects: { spirit: -4, starlight: 2, awareness: 1 },
            log: 'เข็มทิศดาราตอบสนองต่อพลังงานธรรมชาติอย่างแรง ช่วยเติมพลังดาวแม้จะล้าหน่อยก็ตาม'
          }
            ]
      },
      "evt_w2": {
            "chapter": "อีเวนต์สุ่มระหว่างทาง • ไวบ์ธรรมชาติ",
            "badge": "🌠 อีเวนต์สุ่ม",
            "title": "เสียงกระดิ่งลมจากยอดไม้",
            "location": "ทางเดินริมหน้าผา",
            "mood": "\"เสียงธรรมชาติช่วยปรับจังหวะความคิด\"",
            "hint": "เสียงธรรมชาติช่วยปรับจังหวะความคิด",
            "paragraphs": [
                  "กระดิ่งลมทองเหลืองโบราณส่งเสียงกังวานเมื่อลมพัดผ่าน"
            ],
            "choices": [
                  {
                        "label": "หลับตาฟังเสียงระฆังลมจนสุดเสียง",
                        "effects": {
                              "spirit": 8,
                              "starlight": 1,
                              "awareness": 2
                        },
                        "log": "เสียงใสกังวานช่วยให้ใจกระจ่างและรู้จักตัวเองมากขึ้น"
                  },
                  {
                        "label": "ขยับระฆังลมให้ดังขึ้นเพื่อปลุกความตื่นตัว",
                        "effects": {
                              "spirit": -6,
                              "starlight": 2,
                              "awareness": 1
                        },
                        "log": "พลังดาวตอบรับเสียงระฆัง แต่เสียงดังเกินไปทำให้ตกใจเล็กน้อย"
                  },
                  {
                        "label": "รีบอุดหูเดินผ่านไปเพราะกลัวเสียงดัง",
                        "effects": {
                              "spirit": -5,
                              "starlight": -1,
                              "awareness": -1
                        },
                        "log": "ความกังวลทำให้เสียทั้งพลังใจและสมาธิ"
                  },
          {
            label: 'หยุดยืนซึมซับบรรยากาศช้าๆ แบบไม่เร่งรีบ',
            effects: { spirit: 9, starlight: 1, awareness: 1 },
            log: 'การชะลอจังหวะช่วยให้หัวใจเบาลงและเห็นรายละเอียดเล็กๆ รอบตัวชัดขึ้น'
          },
          {
            label: 'ลองใช้เข็มทิศดาราวัดคลื่นพลังงานรอบตัวแบบเจาะลึก',
            effects: { spirit: -4, starlight: 2, awareness: 1 },
            log: 'เข็มทิศดาราตอบสนองต่อพลังงานธรรมชาติอย่างแรง ช่วยเติมพลังดาวแม้จะล้าหน่อยก็ตาม'
          }
            ]
      },
      "evt_w3": {
            "chapter": "อีเวนต์สุ่มระหว่างทาง • ไวบ์ธรรมชาติ",
            "badge": "🌠 อีเวนต์สุ่ม",
            "title": "รุ้งกินน้ำใต้แสงจันทร์",
            "location": "น้ำตกเล็กกลางป่า",
            "mood": "\"ปรากฏการณ์หายากมักให้แรงบันดาลใจ\"",
            "hint": "ปรากฏการณ์หายากมักให้แรงบันดาลใจ",
            "paragraphs": [
                  "ละอองน้ำตกกระทบแสงจันทร์เกิดเป็นรุ้งสีเงินจางๆ"
            ],
            "choices": [
                  {
                        "label": "ยืนรับละอองน้ำเย็นๆ ให้ชุ่มฉ่ำ",
                        "effects": {
                              "spirit": 14,
                              "starlight": -1,
                              "awareness": 1
                        },
                        "log": "ความสดชื่นช่วยเติมแบตใจได้เต็มเปี่ยม"
                  },
                  {
                        "label": "ใช้พลังดาวบันทึกภาพรุ้งไว้ในเข็มทิศ",
                        "effects": {
                              "spirit": -4,
                              "starlight": 3,
                              "awareness": 1
                        },
                        "log": "เข็มทิศกักเก็บแสงรุ้งจันทร์ไว้อย่างเต็มที่"
                  },
                  {
                        "label": "นั่งคิดถึงสิ่งที่ตัวเองกำลังตามหาอยู่หน้าน้ำตก",
                        "effects": {
                              "spirit": 4,
                              "starlight": -1,
                              "awareness": 2
                        },
                        "log": "เสียงน้ำตกช่วยให้ความคิดตกผลึกชัดเจนขึ้น"
                  },
          {
            label: 'หยุดยืนซึมซับบรรยากาศช้าๆ แบบไม่เร่งรีบ',
            effects: { spirit: 9, starlight: 1, awareness: 1 },
            log: 'การชะลอจังหวะช่วยให้หัวใจเบาลงและเห็นรายละเอียดเล็กๆ รอบตัวชัดขึ้น'
          },
          {
            label: 'ลองใช้เข็มทิศดาราวัดคลื่นพลังงานรอบตัวแบบเจาะลึก',
            effects: { spirit: -4, starlight: 2, awareness: 1 },
            log: 'เข็มทิศดาราตอบสนองต่อพลังงานธรรมชาติอย่างแรง ช่วยเติมพลังดาวแม้จะล้าหน่อยก็ตาม'
          }
            ]
      },
      "evt_w4": {
            "chapter": "อีเวนต์สุ่มระหว่างทาง • ไวบ์ธรรมชาติ",
            "badge": "🌠 อีเวนต์สุ่ม",
            "title": "ฝนปรอยตอนทไวไลท์",
            "location": "ศาลาไม้เก่า",
            "mood": "\"ความเปียกชื้นอาจบั่นทอนกำลังใจหรือสอนความอดทน\"",
            "hint": "ความเปียกชื้นอาจบั่นทอนกำลังใจหรือสอนความอดทน",
            "paragraphs": [
                  "ฝนเม็ดเล็กตกลงมาอย่างต่อเนื่องจนทางเดินเริ่มแฉะ"
            ],
            "choices": [
                  {
                        "label": "หลบฝนในศาลาและทบทวนเรื่องที่ผ่านมา",
                        "effects": {
                              "spirit": 6,
                              "starlight": -1,
                              "awareness": 2
                        },
                        "log": "เวลาที่ได้หยุดพักหลบฝนช่วยให้เข้าใจตัวเองดีขึ้น"
                  },
                  {
                        "label": "ฝ่าฝนเดินต่อไปทั้งที่เปียกปอน",
                        "effects": {
                              "spirit": -12,
                              "starlight": 2,
                              "awareness": 1
                        },
                        "log": "ตัวเปียกหนาวทำให้แบตใจลดลง แต่ได้ทดสอบความอดทน"
                  },
                  {
                        "label": "รองน้ำฝนมาล้างหน้าให้ตื่นตัว",
                        "effects": {
                              "spirit": 4,
                              "starlight": 2,
                              "awareness": -1
                        },
                        "log": "ความเย็นช่วยให้ตื่นตัวและมีพลังดาวเพิ่มขึ้น"
                  },
          {
            label: 'หยุดยืนซึมซับบรรยากาศช้าๆ แบบไม่เร่งรีบ',
            effects: { spirit: 9, starlight: 1, awareness: 1 },
            log: 'การชะลอจังหวะช่วยให้หัวใจเบาลงและเห็นรายละเอียดเล็กๆ รอบตัวชัดขึ้น'
          },
          {
            label: 'ลองใช้เข็มทิศดาราวัดคลื่นพลังงานรอบตัวแบบเจาะลึก',
            effects: { spirit: -4, starlight: 2, awareness: 1 },
            log: 'เข็มทิศดาราตอบสนองต่อพลังงานธรรมชาติอย่างแรง ช่วยเติมพลังดาวแม้จะล้าหน่อยก็ตาม'
          }
            ]
      },
      "evt_w5": {
            "chapter": "อีเวนต์สุ่มระหว่างทาง • ไวบ์ธรรมชาติ",
            "badge": "🌠 อีเวนต์สุ่ม",
            "title": "กลีบซากุระป่าปลิวว่อน",
            "location": "เนินเขาสีชมพู",
            "mood": "\"ความงามที่ร่วงโรยสอนเรื่องจังหวะเวลา\"",
            "hint": "ความงามที่ร่วงโรยสอนเรื่องจังหวะเวลา",
            "paragraphs": [
                  "ลมแรงพัดกลีบดอกไม้ปลิวเต็มท้องฟ้าอย่างงดงาม"
            ],
            "choices": [
                  {
                        "label": "ยื่นมือรับกลีบดอกไม้ที่ร่วงลงมา",
                        "effects": {
                              "spirit": 10,
                              "starlight": 1,
                              "awareness": 1
                        },
                        "log": "รู้สึกอ่อนโยนและเข้าใจการผลัดเปลี่ยนของเวลา"
                  },
                  {
                        "label": "วิ่งไล่จับกลีบดอกไม้เล่นอย่างสนุกสนาน",
                        "effects": {
                              "spirit": 12,
                              "starlight": -1,
                              "awareness": -1
                        },
                        "log": "สนุกสนานเต็มที่จนลืมความเหนื่อย แต่ใช้พลังไปไม่น้อย"
                  },
                  {
                        "label": "นั่งนิ่งสังเกตทิศทางลมที่พัดกลีบดอกไม้",
                        "effects": {
                              "spirit": -4,
                              "starlight": 2,
                              "awareness": 1
                        },
                        "log": "สังเกตจังหวะธรรมชาติได้ลึกซึ้งขึ้น"
                  },
          {
            label: 'หยุดยืนซึมซับบรรยากาศช้าๆ แบบไม่เร่งรีบ',
            effects: { spirit: 9, starlight: 1, awareness: 1 },
            log: 'การชะลอจังหวะช่วยให้หัวใจเบาลงและเห็นรายละเอียดเล็กๆ รอบตัวชัดขึ้น'
          },
          {
            label: 'ลองใช้เข็มทิศดาราวัดคลื่นพลังงานรอบตัวแบบเจาะลึก',
            effects: { spirit: -4, starlight: 2, awareness: 1 },
            log: 'เข็มทิศดาราตอบสนองต่อพลังงานธรรมชาติอย่างแรง ช่วยเติมพลังดาวแม้จะล้าหน่อยก็ตาม'
          }
            ]
      },
      "evt_w6": {
            "chapter": "อีเวนต์สุ่มระหว่างทาง • ไวบ์ธรรมชาติ",
            "badge": "🌠 อีเวนต์สุ่ม",
            "title": "เมฆดำบังแสงจันทร์",
            "location": "ทางเปลี่ยวกลางทุ่ง",
            "mood": "\"ความมืดมิดทดสอบความมั่นคงภายใน\"",
            "hint": "ความมืดมิดทดสอบความมั่นคงภายใน",
            "paragraphs": [
                  "เมฆดำก้อนใหญ่เคลื่อนมาบังแสงจันทร์จนรอบตัวมืดสนิท"
            ],
            "choices": [
                  {
                        "label": "หยุดยืนนิ่งรอให้สายตาชินกับความมืด",
                        "effects": {
                              "spirit": -6,
                              "starlight": 1,
                              "awareness": 2
                        },
                        "log": "ในความมืดสนิท คุณได้เรียนรู้วิธีตั้งสติจากภายใน"
                  },
                  {
                        "label": "เร่งพลังดาวจากเข็มทิศมาส่องทางแทน",
                        "effects": {
                              "spirit": 8,
                              "starlight": -2,
                              "awareness": 1
                        },
                        "log": "แสงสว่างทำให้อุ่นใจ แต่พลังดาวลดลงอย่างมาก"
                  },
                  {
                        "label": "เดินคลำทางต่อไปอย่างหวาดระแวง",
                        "effects": {
                              "spirit": -10,
                              "starlight": -1,
                              "awareness": -1
                        },
                        "log": "ความกลัวทำให้สะดุดล้มและเสียแบตใจ"
                  },
          {
            label: 'หยุดยืนซึมซับบรรยากาศช้าๆ แบบไม่เร่งรีบ',
            effects: { spirit: 9, starlight: 1, awareness: 1 },
            log: 'การชะลอจังหวะช่วยให้หัวใจเบาลงและเห็นรายละเอียดเล็กๆ รอบตัวชัดขึ้น'
          },
          {
            label: 'ลองใช้เข็มทิศดาราวัดคลื่นพลังงานรอบตัวแบบเจาะลึก',
            effects: { spirit: -4, starlight: 2, awareness: 1 },
            log: 'เข็มทิศดาราตอบสนองต่อพลังงานธรรมชาติอย่างแรง ช่วยเติมพลังดาวแม้จะล้าหน่อยก็ตาม'
          }
            ]
      },
      "evt_w7": {
            "chapter": "อีเวนต์สุ่มระหว่างทาง • ไวบ์ธรรมชาติ",
            "badge": "🌠 อีเวนต์สุ่ม",
            "title": "กลิ่นไอดินหลังฝนตก",
            "location": "ทางเดินป่าชื้น",
            "mood": "\"ประสาทสัมผัสช่วยดึงสติกลับมาสู่ปัจจุบัน\"",
            "hint": "ประสาทสัมผัสช่วยดึงสติกลับมาสู่ปัจจุบัน",
            "paragraphs": [
                  "กลิ่นไอดินสดชื่นลอยขึ้นมาปะทะจมูกอย่างชัดเจน"
            ],
            "choices": [
                  {
                        "label": "สูดลมหายใจลึกๆ รับความสดชื่น",
                        "effects": {
                              "spirit": 12,
                              "starlight": 1,
                              "awareness": 1
                        },
                        "log": "ร่างกายและจิตใจฟื้นตัวขึ้นอย่างรวดเร็ว"
                  },
                  {
                        "label": "นั่งวาดสัญลักษณ์ดวงดาวลงบนดินเปียก",
                        "effects": {
                              "spirit": -4,
                              "starlight": 2,
                              "awareness": 1
                        },
                        "log": "การถ่ายทอดความคิดลงบนดินช่วยให้เข้าใจตัวเองชัดเจนขึ้น"
                  },
                  {
                        "label": "รีบเดินหนีโคลนตมด้วยความหงุดหงิด",
                        "effects": {
                              "spirit": -8,
                              "starlight": -1,
                              "awareness": -1
                        },
                        "log": "ความไม่พอใจทำให้เสียพลังใจไปโดยเปล่าประโยชน์"
                  },
          {
            label: 'หยุดยืนซึมซับบรรยากาศช้าๆ แบบไม่เร่งรีบ',
            effects: { spirit: 9, starlight: 1, awareness: 1 },
            log: 'การชะลอจังหวะช่วยให้หัวใจเบาลงและเห็นรายละเอียดเล็กๆ รอบตัวชัดขึ้น'
          },
          {
            label: 'ลองใช้เข็มทิศดาราวัดคลื่นพลังงานรอบตัวแบบเจาะลึก',
            effects: { spirit: -4, starlight: 2, awareness: 1 },
            log: 'เข็มทิศดาราตอบสนองต่อพลังงานธรรมชาติอย่างแรง ช่วยเติมพลังดาวแม้จะล้าหน่อยก็ตาม'
          }
            ]
      },
      "evt_w8": {
            "chapter": "อีเวนต์สุ่มระหว่างทาง • ไวบ์ธรรมชาติ",
            "badge": "🌠 อีเวนต์สุ่ม",
            "title": "รอยเท้าโบราณบนแผ่นหิน",
            "location": "สันเขาหินปูน",
            "mood": "\"เราไม่ได้เดินบนเส้นทางนี้เป็นคนแรก\"",
            "hint": "เราไม่ได้เดินบนเส้นทางนี้เป็นคนแรก",
            "paragraphs": [
                  "รอยเท้าขนาดใหญ่ฝังอยู่ในหินราวกับเป็นเส้นทางของนักเดินทางรุ่นก่อน"
            ],
            "choices": [
                  {
                        "label": "วางเท้าทาบลงบนรอยเท้าเดิมเพื่อรับแรงบันดาลใจ",
                        "effects": {
                              "spirit": 8,
                              "starlight": 1,
                              "awareness": 1
                        },
                        "log": "รู้สึกเชื่อมโยงกับนักเดินทางในอดีต"
                  },
                  {
                        "label": "ใช้เข็มทิศวัดอายุและทิศทางของรอยเท้า",
                        "effects": {
                              "spirit": -5,
                              "starlight": 2,
                              "awareness": 1
                        },
                        "log": "ได้พลังและข้อมูลใหม่แต่ใช้สมาธิสูงมาก"
                  },
                  {
                        "label": "เดินข้ามไปโดยไม่สนใจ",
                        "effects": {
                              "spirit": 2,
                              "starlight": -1,
                              "awareness": -1
                        },
                        "log": "พลาดโอกาสเรียนรู้เรื่องราวระหว่างทาง"
                  },
          {
            label: 'หยุดยืนซึมซับบรรยากาศช้าๆ แบบไม่เร่งรีบ',
            effects: { spirit: 9, starlight: 1, awareness: 1 },
            log: 'การชะลอจังหวะช่วยให้หัวใจเบาลงและเห็นรายละเอียดเล็กๆ รอบตัวชัดขึ้น'
          },
          {
            label: 'ลองใช้เข็มทิศดาราวัดคลื่นพลังงานรอบตัวแบบเจาะลึก',
            effects: { spirit: -4, starlight: 2, awareness: 1 },
            log: 'เข็มทิศดาราตอบสนองต่อพลังงานธรรมชาติอย่างแรง ช่วยเติมพลังดาวแม้จะล้าหน่อยก็ตาม'
          }
            ]
      },
      "evt_w9": {
            "chapter": "อีเวนต์สุ่มระหว่างทาง • ไวบ์ธรรมชาติ",
            "badge": "🌠 อีเวนต์สุ่ม",
            "title": "ลมแรงพัดกระหน่ำบนยอดเนิน",
            "location": "ช่องลมระหว่างเขา",
            "mood": "\"แรงต้านภายนอกวัดความตั้งใจ\"",
            "hint": "แรงต้านภายนอกวัดความตั้งใจ",
            "paragraphs": [
                  "ลมแรงพัดโหมจนหมวกโหรแทบปลิวหลุด"
            ],
            "choices": [
                  {
                        "label": "ก้มตัวลงหลบลมหลังโขดหินและพักหายใจ",
                        "effects": {
                              "spirit": 6,
                              "starlight": -1,
                              "awareness": 1
                        },
                        "log": "รู้จักถนอมกำลังเมื่อเจอแรงต้าน"
                  },
                  {
                        "label": "จับหมวกไว้แน่นแล้วเดินฝ่าลมไปข้างหน้า",
                        "effects": {
                              "spirit": -10,
                              "starlight": 2,
                              "awareness": 1
                        },
                        "log": "เหนื่อยล้าแต่รู้สึกภูมิใจในความมุ่งมั่นของตัวเอง"
                  },
                  {
                        "label": "ปล่อยให้ลมตีจนเสียหลัก",
                        "effects": {
                              "spirit": -12,
                              "starlight": -1,
                              "awareness": -1
                        },
                        "log": "แรงลมทำให้ทั้งเหนื่อยและเสียสมาธิ"
                  },
          {
            label: 'หยุดยืนซึมซับบรรยากาศช้าๆ แบบไม่เร่งรีบ',
            effects: { spirit: 9, starlight: 1, awareness: 1 },
            log: 'การชะลอจังหวะช่วยให้หัวใจเบาลงและเห็นรายละเอียดเล็กๆ รอบตัวชัดขึ้น'
          },
          {
            label: 'ลองใช้เข็มทิศดาราวัดคลื่นพลังงานรอบตัวแบบเจาะลึก',
            effects: { spirit: -4, starlight: 2, awareness: 1 },
            log: 'เข็มทิศดาราตอบสนองต่อพลังงานธรรมชาติอย่างแรง ช่วยเติมพลังดาวแม้จะล้าหน่อยก็ตาม'
          }
            ]
      },
      "evt_w10": {
            "chapter": "อีเวนต์สุ่มระหว่างทาง • ไวบ์ธรรมชาติ",
            "badge": "🌠 อีเวนต์สุ่ม",
            "title": "ดอกไม้กลางคืนบานสะพรั่ง",
            "location": "ซุ้มไม้เลื้อย",
            "mood": "\"บางสิ่งจะงดงามที่สุดเมื่อถึงเวลาของมัน\"",
            "hint": "บางสิ่งจะงดงามที่สุดเมื่อถึงเวลาของมัน",
            "paragraphs": [
                  "ดอกไม้สีขาวนวลบานออกพร้อมกันเฉพาะยามค่ำคืน ส่งกลิ่นหอมเย็น"
            ],
            "choices": [
                  {
                        "label": "นั่งชมความงามอย่างเงียบเชียบ",
                        "effects": {
                              "spirit": 10,
                              "starlight": 2,
                              "awareness": 1
                        },
                        "log": "ความสงบงามช่วยเติมเต็มทั้งพลังใจและพลังดาว"
                  },
                  {
                        "label": "เด็ดกลีบดอกไม้มาปรุงเป็นชาสมุนไพร",
                        "effects": {
                              "spirit": 15,
                              "starlight": -1,
                              "awareness": -1
                        },
                        "log": "ได้ดื่มชาอุ่นๆ ที่ช่วยฟื้นฟูแบตใจได้ดีเยี่ยม"
                  },
                  {
                        "label": "ใช้พลังดาวเร่งให้ดอกตูมบานเร็วขึ้น",
                        "effects": {
                              "spirit": -4,
                              "starlight": -2,
                              "awareness": 1
                        },
                        "log": "ตระหนักว่าการเร่งจังหวะธรรมชาติไม่เกิดผลดี"
                  },
          {
            label: 'หยุดยืนซึมซับบรรยากาศช้าๆ แบบไม่เร่งรีบ',
            effects: { spirit: 9, starlight: 1, awareness: 1 },
            log: 'การชะลอจังหวะช่วยให้หัวใจเบาลงและเห็นรายละเอียดเล็กๆ รอบตัวชัดขึ้น'
          },
          {
            label: 'ลองใช้เข็มทิศดาราวัดคลื่นพลังงานรอบตัวแบบเจาะลึก',
            effects: { spirit: -4, starlight: 2, awareness: 1 },
            log: 'เข็มทิศดาราตอบสนองต่อพลังงานธรรมชาติอย่างแรง ช่วยเติมพลังดาวแม้จะล้าหน่อยก็ตาม'
          }
            ]
      },
      "evt_w11": {
            "chapter": "อีเวนต์สุ่มระหว่างทาง • ไวบ์ธรรมชาติ",
            "badge": "🌠 อีเวนต์สุ่ม",
            "title": "สะพานแขวนที่โยกเยกสุดหวาดเสียว",
            "location": "หุบเหวลึก",
            "mood": "\"ความหวาดเสียวเผยให้เห็นวิธีรับมือกับความกลัว\"",
            "hint": "ความหวาดเสียวเผยให้เห็นวิธีรับมือกับความกลัว",
            "paragraphs": [
                  "สะพานไม้เก่าแกว่งไกวตามแรงลมเหนือลำธารลึก"
            ],
            "choices": [
                  {
                        "label": "มองตรงไปข้างหน้าแล้วก้าวอย่างมั่นคง",
                        "effects": {
                              "spirit": -5,
                              "starlight": 1,
                              "awareness": 2
                        },
                        "log": "เข้าใจว่าความกลัวลดลงได้เมื่อโฟกัสที่ก้าวถัดไป"
                  },
                  {
                        "label": "หยุดกลางสะพานเพื่อทบทวนความกลัวของตัวเอง",
                        "effects": {
                              "spirit": -8,
                              "starlight": 2,
                              "awareness": 2
                        },
                        "log": "แม้จะหวาดเสียวแต่ได้เข้าใจรากของความกังวลชัดเจน"
                  },
                  {
                        "label": "รีบวิ่งข้ามจนสะพานแกว่งแรงกว่าเดิม",
                        "effects": {
                              "spirit": -12,
                              "starlight": -1,
                              "awareness": -1
                        },
                        "log": "ความตื่นตระหนกทำให้เสียพลังงานไปมาก"
                  },
          {
            label: 'หยุดยืนซึมซับบรรยากาศช้าๆ แบบไม่เร่งรีบ',
            effects: { spirit: 9, starlight: 1, awareness: 1 },
            log: 'การชะลอจังหวะช่วยให้หัวใจเบาลงและเห็นรายละเอียดเล็กๆ รอบตัวชัดขึ้น'
          },
          {
            label: 'ลองใช้เข็มทิศดาราวัดคลื่นพลังงานรอบตัวแบบเจาะลึก',
            effects: { spirit: -4, starlight: 2, awareness: 1 },
            log: 'เข็มทิศดาราตอบสนองต่อพลังงานธรรมชาติอย่างแรง ช่วยเติมพลังดาวแม้จะล้าหน่อยก็ตาม'
          }
            ]
      },
      "evt_w12": {
            "chapter": "อีเวนต์สุ่มระหว่างทาง • ไวบ์ธรรมชาติ",
            "badge": "🌠 อีเวนต์สุ่ม",
            "title": "หินเรืองแสงใต้เงาไม้",
            "location": "โพรงหินเล็ก",
            "mood": "\"ขุมพลังซ่อนอยู่ในที่ที่คาดไม่ถึง\"",
            "hint": "ขุมพลังซ่อนอยู่ในที่ที่คาดไม่ถึง",
            "paragraphs": [
                  "แร่หินประหลาดส่องแสงสีฟ้าอ่อนๆ ออกมาในความมืด"
            ],
            "choices": [
                  {
                        "label": "ถือเข็มทิศดาราเข้าใกล้เพื่อรับพลังแร่",
                        "effects": {
                              "spirit": -4,
                              "starlight": 3,
                              "awareness": 1
                        },
                        "log": "พลังดาวพุ่งสูงขึ้นอย่างรวดเร็ว"
                  },
                  {
                        "label": "นั่งผิงแสงสีฟ้าอ่อนเพื่อผ่อนคลายสายตา",
                        "effects": {
                              "spirit": 12,
                              "starlight": 1,
                              "awareness": 1
                        },
                        "log": "แสงนวลตาช่วยให้ใจสงบและหายเหนื่อย"
                  },
                  {
                        "label": "เผลอทำหินกลิ้งตกลงไปในซอกลึก",
                        "effects": {
                              "spirit": -6,
                              "starlight": -1,
                              "awareness": 1
                        },
                        "log": "รู้สึกเสียดายเล็กน้อยแต่ก็เตือนให้ระมัดระวังมากขึ้น"
                  },
          {
            label: 'หยุดยืนซึมซับบรรยากาศช้าๆ แบบไม่เร่งรีบ',
            effects: { spirit: 9, starlight: 1, awareness: 1 },
            log: 'การชะลอจังหวะช่วยให้หัวใจเบาลงและเห็นรายละเอียดเล็กๆ รอบตัวชัดขึ้น'
          },
          {
            label: 'ลองใช้เข็มทิศดาราวัดคลื่นพลังงานรอบตัวแบบเจาะลึก',
            effects: { spirit: -4, starlight: 2, awareness: 1 },
            log: 'เข็มทิศดาราตอบสนองต่อพลังงานธรรมชาติอย่างแรง ช่วยเติมพลังดาวแม้จะล้าหน่อยก็ตาม'
          }
            ]
      },
      "evt_w13": {
            "chapter": "อีเวนต์สุ่มระหว่างทาง • ไวบ์ธรรมชาติ",
            "badge": "🌠 อีเวนต์สุ่ม",
            "title": "เสียงเอคโค่ในถ้ำคริสตัล",
            "location": "โถงถ้ำริมทาง",
            "mood": "\"คำพูดที่เราส่งออกไปมักย้อนกลับมาหาเรา\"",
            "hint": "คำพูดที่เราส่งออกไปมักย้อนกลับมาหาเรา",
            "paragraphs": [
                  "ทุกเสียงที่พูดออกไปสะท้อนกลับมาซ้ำแล้วซ้ำเล่า"
            ],
            "choices": [
                  {
                        "label": "ลองพูดคำให้กำลังใจตัวเองดังๆ",
                        "effects": {
                              "spirit": 15,
                              "starlight": 1,
                              "awareness": 1
                        },
                        "log": "เสียงสะท้อนกลับมาปลอบประโลมใจตัวเองได้อย่างน่าประหลาด"
                  },
                  {
                        "label": "กระซิบถามคำถามที่ค้างคาใจ",
                        "effects": {
                              "spirit": -4,
                              "starlight": 2,
                              "awareness": 2
                        },
                        "log": "ได้ยินความกังวลของตัวเองชัดเจนขึ้น"
                  },
                  {
                        "label": "ตะโกนระบายความอัดอั้นออกไป",
                        "effects": {
                              "spirit": 10,
                              "starlight": -2,
                              "awareness": 1
                        },
                        "log": "รู้สึกโล่งอกขึ้นมากแม้จะเสียพลังเสียงไปบ้าง"
                  },
          {
            label: 'หยุดยืนซึมซับบรรยากาศช้าๆ แบบไม่เร่งรีบ',
            effects: { spirit: 9, starlight: 1, awareness: 1 },
            log: 'การชะลอจังหวะช่วยให้หัวใจเบาลงและเห็นรายละเอียดเล็กๆ รอบตัวชัดขึ้น'
          },
          {
            label: 'ลองใช้เข็มทิศดาราวัดคลื่นพลังงานรอบตัวแบบเจาะลึก',
            effects: { spirit: -4, starlight: 2, awareness: 1 },
            log: 'เข็มทิศดาราตอบสนองต่อพลังงานธรรมชาติอย่างแรง ช่วยเติมพลังดาวแม้จะล้าหน่อยก็ตาม'
          }
            ]
      },
      "evt_w14": {
            "chapter": "อีเวนต์สุ่มระหว่างทาง • ไวบ์ธรรมชาติ",
            "badge": "🌠 อีเวนต์สุ่ม",
            "title": "ทางเดินที่เต็มไปด้วยใบไม้กรอบๆ",
            "location": "ป่าผลัดใบ",
            "mood": "\"ความชัดเจนอาจมาพร้อมเสียงรบกวน\"",
            "hint": "ความชัดเจนอาจมาพร้อมเสียงรบกวน",
            "paragraphs": [
                  "ทุกก้าวที่เดินมีเสียงกรอบแกรบดังก้องไปทั่วบริเวณ"
            ],
            "choices": [
                  {
                        "label": "เดินอย่างแผ่วเบาที่สุดเพื่อฝึกสติ",
                        "effects": {
                              "spirit": -4,
                              "starlight": 2,
                              "awareness": 2
                        },
                        "log": "การควบคุมจังหวะก้าวช่วยให้จิตใจละเอียดอ่อนขึ้น"
                  },
                  {
                        "label": "เหยียบใบไม้แห้งเล่นให้เกิดเสียงดังสนุกสนาน",
                        "effects": {
                              "spirit": 12,
                              "starlight": -1,
                              "awareness": -1
                        },
                        "log": "ความสนุกแบบเด็กๆ ช่วยเติมแบตใจ"
                  },
                  {
                        "label": "ก้มลงเก็บใบไม้สีสวยใส่สมุดพก",
                        "effects": {
                              "spirit": 6,
                              "starlight": 1,
                              "awareness": 1
                        },
                        "log": "ได้ความทรงจำเล็กๆ ที่อบอุ่นระหว่างทาง"
                  },
          {
            label: 'หยุดยืนซึมซับบรรยากาศช้าๆ แบบไม่เร่งรีบ',
            effects: { spirit: 9, starlight: 1, awareness: 1 },
            log: 'การชะลอจังหวะช่วยให้หัวใจเบาลงและเห็นรายละเอียดเล็กๆ รอบตัวชัดขึ้น'
          },
          {
            label: 'ลองใช้เข็มทิศดาราวัดคลื่นพลังงานรอบตัวแบบเจาะลึก',
            effects: { spirit: -4, starlight: 2, awareness: 1 },
            log: 'เข็มทิศดาราตอบสนองต่อพลังงานธรรมชาติอย่างแรง ช่วยเติมพลังดาวแม้จะล้าหน่อยก็ตาม'
          }
            ]
      },
      "evt_w15": {
            "chapter": "อีเวนต์สุ่มระหว่างทาง • ไวบ์ธรรมชาติ",
            "badge": "🌠 อีเวนต์สุ่ม",
            "title": "พระอาทิตย์ทรงกลดยามสาย",
            "location": "ลานกว้างกลางหุบเขา",
            "mood": "\"แสงสว่างจ้าอาจทำให้แสบตาหากมองตรงๆ\"",
            "hint": "แสงสว่างจ้าอาจทำให้แสบตาหากมองตรงๆ",
            "paragraphs": [
                  "วงแหวนสีรุ้งล้อมรอบดวงอาทิตย์อย่างสง่างาม"
            ],
            "choices": [
                  {
                        "label": "หลบเข้าใต้ร่มไม้แล้วสังเกตเงาสะท้อน",
                        "effects": {
                              "spirit": 8,
                              "starlight": 1,
                              "awareness": 2
                        },
                        "log": "รู้จักวิธีสังเกตสิ่งยิ่งใหญ่จากมุมที่ปลอดภัย"
                  },
                  {
                        "label": "เงยหน้ามองตรงๆ เพื่อท้าทายแสงแดด",
                        "effects": {
                              "spirit": -10,
                              "starlight": 2,
                              "awareness": -1
                        },
                        "log": "ตาพร่ามัวและอ่อนล้าเล็กน้อยจากแสงจ้า"
                  },
                  {
                        "label": "นั่งพักอาบแดดอุ่นๆ ให้เต็มที่",
                        "effects": {
                              "spirit": 14,
                              "starlight": -1,
                              "awareness": 1
                        },
                        "log": "ความอบอุ่นช่วยเติมพลังใจจนเต็มเปี่ยม"
                  },
          {
            label: 'หยุดยืนซึมซับบรรยากาศช้าๆ แบบไม่เร่งรีบ',
            effects: { spirit: 9, starlight: 1, awareness: 1 },
            log: 'การชะลอจังหวะช่วยให้หัวใจเบาลงและเห็นรายละเอียดเล็กๆ รอบตัวชัดขึ้น'
          },
          {
            label: 'ลองใช้เข็มทิศดาราวัดคลื่นพลังงานรอบตัวแบบเจาะลึก',
            effects: { spirit: -4, starlight: 2, awareness: 1 },
            log: 'เข็มทิศดาราตอบสนองต่อพลังงานธรรมชาติอย่างแรง ช่วยเติมพลังดาวแม้จะล้าหน่อยก็ตาม'
          }
            ]
      },
      "evt_w16": {
            "chapter": "อีเวนต์สุ่มระหว่างทาง • ไวบ์ธรรมชาติ",
            "badge": "🌠 อีเวนต์สุ่ม",
            "title": "กองไฟที่เหลือแค่ถ่านอุ่นๆ",
            "location": "จุดพักแรมเก่า",
            "mood": "\"สิ่งที่เหลืออยู่น้อยนิดยังคงมีค่า\"",
            "hint": "สิ่งที่เหลืออยู่น้อยนิดยังคงมีค่า",
            "paragraphs": [
                  "ถ่านไม้สีแดงเรื่อยังคงให้ความอบอุ่นจางๆ ท่ามกลางลมเย็น"
            ],
            "choices": [
                  {
                        "label": "เติมกิ่งไม้แห้งลงไปให้ไฟลุกโชติช่วงอีกครั้ง",
                        "effects": {
                              "spirit": 12,
                              "starlight": -1,
                              "awareness": 1
                        },
                        "log": "ความพยายามเล็กน้อยช่วยคืนความอบอุ่นกลับมาได้"
                  },
                  {
                        "label": "ใช้มืออังไออุ่นสุดท้ายโดยไม่รบกวนถ่านไฟ",
                        "effects": {
                              "spirit": 6,
                              "starlight": 2,
                              "awareness": 1
                        },
                        "log": "รู้จักพอใจกับความอบอุ่นเท่าที่มีอยู่"
                  },
                  {
                        "label": "ปล่อยให้ไฟดับไปทั้งที่ยังหนาวอยู่",
                        "effects": {
                              "spirit": -10,
                              "starlight": 1,
                              "awareness": -1
                        },
                        "log": "ความหนาวเย็นทำให้แบตใจลดลง"
                  },
          {
            label: 'หยุดยืนซึมซับบรรยากาศช้าๆ แบบไม่เร่งรีบ',
            effects: { spirit: 9, starlight: 1, awareness: 1 },
            log: 'การชะลอจังหวะช่วยให้หัวใจเบาลงและเห็นรายละเอียดเล็กๆ รอบตัวชัดขึ้น'
          },
          {
            label: 'ลองใช้เข็มทิศดาราวัดคลื่นพลังงานรอบตัวแบบเจาะลึก',
            effects: { spirit: -4, starlight: 2, awareness: 1 },
            log: 'เข็มทิศดาราตอบสนองต่อพลังงานธรรมชาติอย่างแรง ช่วยเติมพลังดาวแม้จะล้าหน่อยก็ตาม'
          }
            ]
      },
      "evt_w17": {
            "chapter": "อีเวนต์สุ่มระหว่างทาง • ไวบ์ธรรมชาติ",
            "badge": "🌠 อีเวนต์สุ่ม",
            "title": "ผีเสื้อสีน้ำเงินบินนำทาง",
            "location": "ทางเดินแคบในพงหญ้า",
            "mood": "\"การตามสิ่งที่ไม่คุ้นเคยอาจพาไปเจอสิ่งใหม่\"",
            "hint": "การตามสิ่งที่ไม่คุ้นเคยอาจพาไปเจอสิ่งใหม่",
            "paragraphs": [
                  "ผีเสื้อปีกสีน้ำเงินเข้มบินวนอยู่ตรงหน้ามูน่าราวกับชวนให้ตามไป"
            ],
            "choices": [
                  {
                        "label": "เดินตามผีเสื้อออกนอกเส้นทางหลักเล็กน้อย",
                        "effects": {
                              "spirit": -4,
                              "starlight": 2,
                              "awareness": 1
                        },
                        "log": "ได้พบมุมมองใหม่ที่สวยงามนอกเส้นทางเดิม"
                  },
                  {
                        "label": "ยืนมองมันบินจากไปอย่างสงบ",
                        "effects": {
                              "spirit": 6,
                              "starlight": 1,
                              "awareness": 1
                        },
                        "log": "เข้าใจว่าบางความงามผ่านมาเพียงชั่วคราว"
                  },
                  {
                        "label": "รีบโบกมือไล่เพราะกลัวเสียเวลา",
                        "effects": {
                              "spirit": -4,
                              "starlight": -1,
                              "awareness": -1
                        },
                        "log": "ความเร่งรีบทำให้พลาดความมหัศจรรย์เล็กๆ"
                  },
          {
            label: 'หยุดยืนซึมซับบรรยากาศช้าๆ แบบไม่เร่งรีบ',
            effects: { spirit: 9, starlight: 1, awareness: 1 },
            log: 'การชะลอจังหวะช่วยให้หัวใจเบาลงและเห็นรายละเอียดเล็กๆ รอบตัวชัดขึ้น'
          },
          {
            label: 'ลองใช้เข็มทิศดาราวัดคลื่นพลังงานรอบตัวแบบเจาะลึก',
            effects: { spirit: -4, starlight: 2, awareness: 1 },
            log: 'เข็มทิศดาราตอบสนองต่อพลังงานธรรมชาติอย่างแรง ช่วยเติมพลังดาวแม้จะล้าหน่อยก็ตาม'
          }
            ]
      },
      "evt_w18": {
            "chapter": "อีเวนต์สุ่มระหว่างทาง • ไวบ์ธรรมชาติ",
            "badge": "🌠 อีเวนต์สุ่ม",
            "title": "ลำธารน้ำแข็งเย็นเฉียบ",
            "location": "เชิงเขาสูง",
            "mood": "\"อุปสรรคเย็นเยียบทดสอบความยืดหยุ่น\"",
            "hint": "อุปสรรคเย็นเยียบทดสอบความยืดหยุ่น",
            "paragraphs": [
                  "น้ำเย็นจัดจากหิมะละลายไหลเชี่ยวขวางทางเดินเล็กๆ"
            ],
            "choices": [
                  {
                        "label": "กระโดดข้ามก้อนหินทีละก้อนอย่างระมัดระวัง",
                        "effects": {
                              "spirit": -6,
                              "starlight": 2,
                              "awareness": 1
                        },
                        "log": "ข้ามมาได้สำเร็จด้วยความรอบคอบ"
                  },
                  {
                        "label": "เดินอ้อมไปทางต้นน้ำที่ตื้นกว่าแม้จะไกลขึ้น",
                        "effects": {
                              "spirit": 4,
                              "starlight": -1,
                              "awareness": 2
                        },
                        "log": "ยอมเสียพลังและเวลาเพื่อความปลอดภัยของตัวเอง"
                  },
                  {
                        "label": "ลุยน้ำเย็นจัดข้ามไปตรงๆ",
                        "effects": {
                              "spirit": -14,
                              "starlight": 1,
                              "awareness": 1
                        },
                        "log": "ความหนาวจัดทำให้แบตใจลดลงอย่างมาก"
                  },
          {
            label: 'หยุดยืนซึมซับบรรยากาศช้าๆ แบบไม่เร่งรีบ',
            effects: { spirit: 9, starlight: 1, awareness: 1 },
            log: 'การชะลอจังหวะช่วยให้หัวใจเบาลงและเห็นรายละเอียดเล็กๆ รอบตัวชัดขึ้น'
          },
          {
            label: 'ลองใช้เข็มทิศดาราวัดคลื่นพลังงานรอบตัวแบบเจาะลึก',
            effects: { spirit: -4, starlight: 2, awareness: 1 },
            log: 'เข็มทิศดาราตอบสนองต่อพลังงานธรรมชาติอย่างแรง ช่วยเติมพลังดาวแม้จะล้าหน่อยก็ตาม'
          }
            ]
      },
      "evt_w19": {
            "chapter": "อีเวนต์สุ่มระหว่างทาง • ไวบ์ธรรมชาติ",
            "badge": "🌠 อีเวนต์สุ่ม",
            "title": "คืนเดือนมืดที่ฟ้าไม่มีดาวสักดวง",
            "location": "ยอดเนินไร้ต้นไม้",
            "mood": "\"เมื่อไม่มีแสงนำทาง เราต้องพึ่งแสงในตัวเอง\"",
            "hint": "เมื่อไม่มีแสงนำทาง เราต้องพึ่งแสงในตัวเอง",
            "paragraphs": [
                  "เมฆหนาปิดท้องฟ้าจนไม่เห็นแสงดาวแม้แต่ดวงเดียว"
            ],
            "choices": [
                  {
                        "label": "จุดตะเกียงในใจและเดินต่อด้วยความเชื่อมั่น",
                        "effects": {
                              "spirit": 10,
                              "starlight": -2,
                              "awareness": 2
                        },
                        "log": "ค้นพบว่าความสว่างภายในสำคัญกว่าแสงภายนอก"
                  },
                  {
                        "label": "นั่งรออย่างใจเย็นจนกว่าเมฆจะผ่านไป",
                        "effects": {
                              "spirit": 4,
                              "starlight": 2,
                              "awareness": 1
                        },
                        "log": "ความอดทนช่วยรักษาพลังดาวไว้ได้"
                  },
                  {
                        "label": "รู้สึกเคว้งคว้างและสงสัยในเส้นทาง",
                        "effects": {
                              "spirit": -12,
                              "starlight": -1,
                              "awareness": -1
                        },
                        "log": "ความมืดทำให้เกิดความลังเลในใจชั่วขณะ"
                  },
          {
            label: 'หยุดยืนซึมซับบรรยากาศช้าๆ แบบไม่เร่งรีบ',
            effects: { spirit: 9, starlight: 1, awareness: 1 },
            log: 'การชะลอจังหวะช่วยให้หัวใจเบาลงและเห็นรายละเอียดเล็กๆ รอบตัวชัดขึ้น'
          },
          {
            label: 'ลองใช้เข็มทิศดาราวัดคลื่นพลังงานรอบตัวแบบเจาะลึก',
            effects: { spirit: -4, starlight: 2, awareness: 1 },
            log: 'เข็มทิศดาราตอบสนองต่อพลังงานธรรมชาติอย่างแรง ช่วยเติมพลังดาวแม้จะล้าหน่อยก็ตาม'
          }
            ]
      },
      "evt_w20": {
            "chapter": "อีเวนต์สุ่มระหว่างทาง • ไวบ์ธรรมชาติ",
            "badge": "🌠 อีเวนต์สุ่ม",
            "title": "ลมอุ่นพัดผ่านทุ่งข้าวสาลี",
            "location": "ทางราบก่อนถึงหมู่บ้าน",
            "mood": "\"ความเรียบง่ายคือที่พักพิงของหัวใจ\"",
            "hint": "ความเรียบง่ายคือที่พักพิงของหัวใจ",
            "paragraphs": [
                  "คลื่นทุ่งสีทองไหวเอนตามสายลมยามบ่ายอย่างนุ่มนวล"
            ],
            "choices": [
                  {
                        "label": "สูดกลิ่นหอมของทุ่งกว้างและยิ้มให้ตัวเอง",
                        "effects": {
                              "spirit": 14,
                              "starlight": 1,
                              "awareness": 1
                        },
                        "log": "ความสุขเล็กๆ แบบฮีลใจเติมพลังทุกด้านอย่างลงตัว"
                  },
                  {
                        "label": "จดจำความรู้สึกสงบนี้ไว้เป็นพลังสำรอง",
                        "effects": {
                              "spirit": 6,
                              "starlight": 2,
                              "awareness": 1
                        },
                        "log": "เก็บเกี่ยวความสงบไว้ใช้ในวันที่ต้องเผชิญพายุ"
                  },
                  {
                        "label": "เดินผ่านไปอย่างเร่งรีบโดยไม่หยุดชื่นชม",
                        "effects": {
                              "spirit": -4,
                              "starlight": -1,
                              "awareness": -1
                        },
                        "log": "ใจที่มัวแต่คิดถึงอนาคตทำให้พลาดความสุขตรงหน้า"
                  },
          {
            label: 'หยุดยืนซึมซับบรรยากาศช้าๆ แบบไม่เร่งรีบ',
            effects: { spirit: 9, starlight: 1, awareness: 1 },
            log: 'การชะลอจังหวะช่วยให้หัวใจเบาลงและเห็นรายละเอียดเล็กๆ รอบตัวชัดขึ้น'
          },
          {
            label: 'ลองใช้เข็มทิศดาราวัดคลื่นพลังงานรอบตัวแบบเจาะลึก',
            effects: { spirit: -4, starlight: 2, awareness: 1 },
            log: 'เข็มทิศดาราตอบสนองต่อพลังงานธรรมชาติอย่างแรง ช่วยเติมพลังดาวแม้จะล้าหน่อยก็ตาม'
          }
            ]
      }
,
      "evt_w21": {
      "chapter": "อีเวนต์สุ่มระหว่างทาง • ไวบ์ธรรมชาติ",
      "badge": "🌠 อีเวนต์สุ่ม",
      "title": "แสงออโรราสีพาสเทลพาดผ่านหุบเขา",
      "location": "ยอดเนินชมดาว",
      "mood": "\"ท้องฟ้าคืนนี้เหมือนรีเฟรชเอเนอร์จี้ให้ใจได้หายใจ\"",
      "hint": "ทุกปรากฏการณ์คือจังหวะเช็กอินพลังงานทั้งแบตใจ พลังดาว และการรู้จักตัวเอง",
      "paragraphs": [
            "จู่ๆ ระหว่างทางก็มีปรากฏการณ์ **แสงออโรราสีพาสเทลพาดผ่านหุบเขา** เกิดขึ้นตรงหน้า (ท้องฟ้าคืนนี้เหมือนรีเฟรชเอเนอร์จี้ให้ใจได้หายใจ)"
      ],
      "choices": [
            {
                  "label": "หยุดพักชาร์จแบตใจและปล่อยวางความคิดฟุ้งซ่าน",
                  "effects": {
                        "spirit": 12,
                        "starlight": 1,
                        "awareness": 1
                  },
                  "log": "คุณปล่อยใจให้ไหลไปกับจังหวะธรรมชาติ แบตใจและพลังดาวฟื้นฟูขึ้นอย่างนุ่มนวล"
            },
            {
                  "label": "เปิดเข็มทิศดาราดูดซับคลื่นพลังงานรอบตัวอย่างตั้งใจ",
                  "effects": {
                        "spirit": -4,
                        "starlight": 2,
                        "awareness": 1
                  },
                  "log": "พลังดาวพุ่งสูงขึ้นชัดเจน แม้ร่างกายจะแอบล้าเล็กน้อยจากการโฟกัส"
            },
            {
                  "label": "นั่งสังเกตความรู้สึกตัวเองเงียบๆ ท่ามกลางบรรยากาศนี้",
                  "effects": {
                        "spirit": 6,
                        "starlight": 1,
                        "awareness": 2
                  },
                  "log": "ความเงียบสงบช่วยให้คุณได้ยินเสียงความคิดข้างในชัดขึ้นอีกระดับ"
            },
            {
                  "label": "รีบเดินผ่านไปแบบไม่ทันสังเกตเพราะมัวแต่เร่งทำเวลา",
                  "effects": {
                        "spirit": -5,
                        "starlight": -1,
                        "awareness": -1
                  },
                  "log": "ความเร่งรีบทำให้คุณพลาดโมเมนต์ดีๆ ตรงหน้าและแอบเสียพลังใจไปเล็กน้อย"
            },
            {
                  "label": "จดบันทึกความประทับใจสั้นๆ ลงในสมุดสะท้อนตัวตน",
                  "effects": {
                        "spirit": 7,
                        "starlight": -1,
                        "awareness": 1
                  },
                  "log": "การบันทึกช่วยจัดระเบียบความคิดและเติมความอุ่นใจให้การเดินทางต่อ"
            }
      ]
},
      "evt_w22": {
      "chapter": "อีเวนต์สุ่มระหว่างทาง • ไวบ์ธรรมชาติ",
      "badge": "🌠 อีเวนต์สุ่ม",
      "title": "สายฝนโปรยกลิ่นดินหลังแดดแรง",
      "location": "ทางเดินดินแดง",
      "mood": "\"เสียงฝนเบาๆ ช่วยล้างความวุ่นวายในหัวให้เงียบลง\"",
      "hint": "ทุกปรากฏการณ์คือจังหวะเช็กอินพลังงานทั้งแบตใจ พลังดาว และการรู้จักตัวเอง",
      "paragraphs": [
            "จู่ๆ ระหว่างทางก็มีปรากฏการณ์ **สายฝนโปรยกลิ่นดินหลังแดดแรง** เกิดขึ้นตรงหน้า (เสียงฝนเบาๆ ช่วยล้างความวุ่นวายในหัวให้เงียบลง)"
      ],
      "choices": [
            {
                  "label": "หยุดพักชาร์จแบตใจและปล่อยวางความคิดฟุ้งซ่าน",
                  "effects": {
                        "spirit": 12,
                        "starlight": 1,
                        "awareness": 1
                  },
                  "log": "คุณปล่อยใจให้ไหลไปกับจังหวะธรรมชาติ แบตใจและพลังดาวฟื้นฟูขึ้นอย่างนุ่มนวล"
            },
            {
                  "label": "เปิดเข็มทิศดาราดูดซับคลื่นพลังงานรอบตัวอย่างตั้งใจ",
                  "effects": {
                        "spirit": -4,
                        "starlight": 2,
                        "awareness": 1
                  },
                  "log": "พลังดาวพุ่งสูงขึ้นชัดเจน แม้ร่างกายจะแอบล้าเล็กน้อยจากการโฟกัส"
            },
            {
                  "label": "นั่งสังเกตความรู้สึกตัวเองเงียบๆ ท่ามกลางบรรยากาศนี้",
                  "effects": {
                        "spirit": 6,
                        "starlight": 1,
                        "awareness": 2
                  },
                  "log": "ความเงียบสงบช่วยให้คุณได้ยินเสียงความคิดข้างในชัดขึ้นอีกระดับ"
            },
            {
                  "label": "รีบเดินผ่านไปแบบไม่ทันสังเกตเพราะมัวแต่เร่งทำเวลา",
                  "effects": {
                        "spirit": -5,
                        "starlight": -1,
                        "awareness": -1
                  },
                  "log": "ความเร่งรีบทำให้คุณพลาดโมเมนต์ดีๆ ตรงหน้าและแอบเสียพลังใจไปเล็กน้อย"
            },
            {
                  "label": "จดบันทึกความประทับใจสั้นๆ ลงในสมุดสะท้อนตัวตน",
                  "effects": {
                        "spirit": 7,
                        "starlight": -1,
                        "awareness": 1
                  },
                  "log": "การบันทึกช่วยจัดระเบียบความคิดและเติมความอุ่นใจให้การเดินทางต่อ"
            }
      ]
},
      "evt_w23": {
      "chapter": "อีเวนต์สุ่มระหว่างทาง • ไวบ์ธรรมชาติ",
      "badge": "🌠 อีเวนต์สุ่ม",
      "title": "ต้นไม้เรืองแสงผลิบานพร้อมกัน",
      "location": "ใจกลางป่าสน",
      "mood": "\"จังหวะที่ใช่จะผลิบานเองโดยไม่ต้องเร่ง\"",
      "hint": "ทุกปรากฏการณ์คือจังหวะเช็กอินพลังงานทั้งแบตใจ พลังดาว และการรู้จักตัวเอง",
      "paragraphs": [
            "จู่ๆ ระหว่างทางก็มีปรากฏการณ์ **ต้นไม้เรืองแสงผลิบานพร้อมกัน** เกิดขึ้นตรงหน้า (จังหวะที่ใช่จะผลิบานเองโดยไม่ต้องเร่ง)"
      ],
      "choices": [
            {
                  "label": "หยุดพักชาร์จแบตใจและปล่อยวางความคิดฟุ้งซ่าน",
                  "effects": {
                        "spirit": 12,
                        "starlight": 1,
                        "awareness": 1
                  },
                  "log": "คุณปล่อยใจให้ไหลไปกับจังหวะธรรมชาติ แบตใจและพลังดาวฟื้นฟูขึ้นอย่างนุ่มนวล"
            },
            {
                  "label": "เปิดเข็มทิศดาราดูดซับคลื่นพลังงานรอบตัวอย่างตั้งใจ",
                  "effects": {
                        "spirit": -4,
                        "starlight": 2,
                        "awareness": 1
                  },
                  "log": "พลังดาวพุ่งสูงขึ้นชัดเจน แม้ร่างกายจะแอบล้าเล็กน้อยจากการโฟกัส"
            },
            {
                  "label": "นั่งสังเกตความรู้สึกตัวเองเงียบๆ ท่ามกลางบรรยากาศนี้",
                  "effects": {
                        "spirit": 6,
                        "starlight": 1,
                        "awareness": 2
                  },
                  "log": "ความเงียบสงบช่วยให้คุณได้ยินเสียงความคิดข้างในชัดขึ้นอีกระดับ"
            },
            {
                  "label": "รีบเดินผ่านไปแบบไม่ทันสังเกตเพราะมัวแต่เร่งทำเวลา",
                  "effects": {
                        "spirit": -5,
                        "starlight": -1,
                        "awareness": -1
                  },
                  "log": "ความเร่งรีบทำให้คุณพลาดโมเมนต์ดีๆ ตรงหน้าและแอบเสียพลังใจไปเล็กน้อย"
            },
            {
                  "label": "จดบันทึกความประทับใจสั้นๆ ลงในสมุดสะท้อนตัวตน",
                  "effects": {
                        "spirit": 7,
                        "starlight": -1,
                        "awareness": 1
                  },
                  "log": "การบันทึกช่วยจัดระเบียบความคิดและเติมความอุ่นใจให้การเดินทางต่อ"
            }
      ]
},
      "evt_w24": {
      "chapter": "อีเวนต์สุ่มระหว่างทาง • ไวบ์ธรรมชาติ",
      "badge": "🌠 อีเวนต์สุ่ม",
      "title": "กระดิ่งลมคริสตัลดังขึ้นเองไร้สายลม",
      "location": "ซุ้มประตูหินโบราณ",
      "mood": "\"บางสัญญาณเตือนให้เราหยุดฟังอินเนอร์ข้างใน\"",
      "hint": "ทุกปรากฏการณ์คือจังหวะเช็กอินพลังงานทั้งแบตใจ พลังดาว และการรู้จักตัวเอง",
      "paragraphs": [
            "จู่ๆ ระหว่างทางก็มีปรากฏการณ์ **กระดิ่งลมคริสตัลดังขึ้นเองไร้สายลม** เกิดขึ้นตรงหน้า (บางสัญญาณเตือนให้เราหยุดฟังอินเนอร์ข้างใน)"
      ],
      "choices": [
            {
                  "label": "หยุดพักชาร์จแบตใจและปล่อยวางความคิดฟุ้งซ่าน",
                  "effects": {
                        "spirit": 12,
                        "starlight": 1,
                        "awareness": 1
                  },
                  "log": "คุณปล่อยใจให้ไหลไปกับจังหวะธรรมชาติ แบตใจและพลังดาวฟื้นฟูขึ้นอย่างนุ่มนวล"
            },
            {
                  "label": "เปิดเข็มทิศดาราดูดซับคลื่นพลังงานรอบตัวอย่างตั้งใจ",
                  "effects": {
                        "spirit": -4,
                        "starlight": 2,
                        "awareness": 1
                  },
                  "log": "พลังดาวพุ่งสูงขึ้นชัดเจน แม้ร่างกายจะแอบล้าเล็กน้อยจากการโฟกัส"
            },
            {
                  "label": "นั่งสังเกตความรู้สึกตัวเองเงียบๆ ท่ามกลางบรรยากาศนี้",
                  "effects": {
                        "spirit": 6,
                        "starlight": 1,
                        "awareness": 2
                  },
                  "log": "ความเงียบสงบช่วยให้คุณได้ยินเสียงความคิดข้างในชัดขึ้นอีกระดับ"
            },
            {
                  "label": "รีบเดินผ่านไปแบบไม่ทันสังเกตเพราะมัวแต่เร่งทำเวลา",
                  "effects": {
                        "spirit": -5,
                        "starlight": -1,
                        "awareness": -1
                  },
                  "log": "ความเร่งรีบทำให้คุณพลาดโมเมนต์ดีๆ ตรงหน้าและแอบเสียพลังใจไปเล็กน้อย"
            },
            {
                  "label": "จดบันทึกความประทับใจสั้นๆ ลงในสมุดสะท้อนตัวตน",
                  "effects": {
                        "spirit": 7,
                        "starlight": -1,
                        "awareness": 1
                  },
                  "log": "การบันทึกช่วยจัดระเบียบความคิดและเติมความอุ่นใจให้การเดินทางต่อ"
            }
      ]
},
      "evt_w25": {
      "chapter": "อีเวนต์สุ่มระหว่างทาง • ไวบ์ธรรมชาติ",
      "badge": "🌠 อีเวนต์สุ่ม",
      "title": "เงาเมฆรูปกระต่ายลอยผ่านดวงอาทิตย์",
      "location": "ทุ่งหญ้าลมโชย",
      "mood": "\"จักรวาลแอบส่งอีสเตอร์เอ้กเล็กๆ มาให้ยิ้มออก\"",
      "hint": "ทุกปรากฏการณ์คือจังหวะเช็กอินพลังงานทั้งแบตใจ พลังดาว และการรู้จักตัวเอง",
      "paragraphs": [
            "จู่ๆ ระหว่างทางก็มีปรากฏการณ์ **เงาเมฆรูปกระต่ายลอยผ่านดวงอาทิตย์** เกิดขึ้นตรงหน้า (จักรวาลแอบส่งอีสเตอร์เอ้กเล็กๆ มาให้ยิ้มออก)"
      ],
      "choices": [
            {
                  "label": "หยุดพักชาร์จแบตใจและปล่อยวางความคิดฟุ้งซ่าน",
                  "effects": {
                        "spirit": 12,
                        "starlight": 1,
                        "awareness": 1
                  },
                  "log": "คุณปล่อยใจให้ไหลไปกับจังหวะธรรมชาติ แบตใจและพลังดาวฟื้นฟูขึ้นอย่างนุ่มนวล"
            },
            {
                  "label": "เปิดเข็มทิศดาราดูดซับคลื่นพลังงานรอบตัวอย่างตั้งใจ",
                  "effects": {
                        "spirit": -4,
                        "starlight": 2,
                        "awareness": 1
                  },
                  "log": "พลังดาวพุ่งสูงขึ้นชัดเจน แม้ร่างกายจะแอบล้าเล็กน้อยจากการโฟกัส"
            },
            {
                  "label": "นั่งสังเกตความรู้สึกตัวเองเงียบๆ ท่ามกลางบรรยากาศนี้",
                  "effects": {
                        "spirit": 6,
                        "starlight": 1,
                        "awareness": 2
                  },
                  "log": "ความเงียบสงบช่วยให้คุณได้ยินเสียงความคิดข้างในชัดขึ้นอีกระดับ"
            },
            {
                  "label": "รีบเดินผ่านไปแบบไม่ทันสังเกตเพราะมัวแต่เร่งทำเวลา",
                  "effects": {
                        "spirit": -5,
                        "starlight": -1,
                        "awareness": -1
                  },
                  "log": "ความเร่งรีบทำให้คุณพลาดโมเมนต์ดีๆ ตรงหน้าและแอบเสียพลังใจไปเล็กน้อย"
            },
            {
                  "label": "จดบันทึกความประทับใจสั้นๆ ลงในสมุดสะท้อนตัวตน",
                  "effects": {
                        "spirit": 7,
                        "starlight": -1,
                        "awareness": 1
                  },
                  "log": "การบันทึกช่วยจัดระเบียบความคิดและเติมความอุ่นใจให้การเดินทางต่อ"
            }
      ]
},
      "evt_w26": {
      "chapter": "อีเวนต์สุ่มระหว่างทาง • ไวบ์ธรรมชาติ",
      "badge": "🌠 อีเวนต์สุ่ม",
      "title": "คลื่นแม่เหล็กดาวเสาร์ทำให้เข็มทิศสั่นไหว",
      "location": "ลานหินกลางแจ้ง",
      "mood": "\"เวลาเส้นทางสั่นคลอน คือจังหวะเช็กทิศทางใหม่\"",
      "hint": "ทุกปรากฏการณ์คือจังหวะเช็กอินพลังงานทั้งแบตใจ พลังดาว และการรู้จักตัวเอง",
      "paragraphs": [
            "จู่ๆ ระหว่างทางก็มีปรากฏการณ์ **คลื่นแม่เหล็กดาวเสาร์ทำให้เข็มทิศสั่นไหว** เกิดขึ้นตรงหน้า (เวลาเส้นทางสั่นคลอน คือจังหวะเช็กทิศทางใหม่)"
      ],
      "choices": [
            {
                  "label": "หยุดพักชาร์จแบตใจและปล่อยวางความคิดฟุ้งซ่าน",
                  "effects": {
                        "spirit": 12,
                        "starlight": 1,
                        "awareness": 1
                  },
                  "log": "คุณปล่อยใจให้ไหลไปกับจังหวะธรรมชาติ แบตใจและพลังดาวฟื้นฟูขึ้นอย่างนุ่มนวล"
            },
            {
                  "label": "เปิดเข็มทิศดาราดูดซับคลื่นพลังงานรอบตัวอย่างตั้งใจ",
                  "effects": {
                        "spirit": -4,
                        "starlight": 2,
                        "awareness": 1
                  },
                  "log": "พลังดาวพุ่งสูงขึ้นชัดเจน แม้ร่างกายจะแอบล้าเล็กน้อยจากการโฟกัส"
            },
            {
                  "label": "นั่งสังเกตความรู้สึกตัวเองเงียบๆ ท่ามกลางบรรยากาศนี้",
                  "effects": {
                        "spirit": 6,
                        "starlight": 1,
                        "awareness": 2
                  },
                  "log": "ความเงียบสงบช่วยให้คุณได้ยินเสียงความคิดข้างในชัดขึ้นอีกระดับ"
            },
            {
                  "label": "รีบเดินผ่านไปแบบไม่ทันสังเกตเพราะมัวแต่เร่งทำเวลา",
                  "effects": {
                        "spirit": -5,
                        "starlight": -1,
                        "awareness": -1
                  },
                  "log": "ความเร่งรีบทำให้คุณพลาดโมเมนต์ดีๆ ตรงหน้าและแอบเสียพลังใจไปเล็กน้อย"
            },
            {
                  "label": "จดบันทึกความประทับใจสั้นๆ ลงในสมุดสะท้อนตัวตน",
                  "effects": {
                        "spirit": 7,
                        "starlight": -1,
                        "awareness": 1
                  },
                  "log": "การบันทึกช่วยจัดระเบียบความคิดและเติมความอุ่นใจให้การเดินทางต่อ"
            }
      ]
},
      "evt_w27": {
      "chapter": "อีเวนต์สุ่มระหว่างทาง • ไวบ์ธรรมชาติ",
      "badge": "🌠 อีเวนต์สุ่ม",
      "title": "บ่อน้ำแร่สะท้อนภาพอดีตและอนาคต",
      "location": "ถ้ำคริสตัล",
      "mood": "\"อดีตสอนเราได้ แต่ปัจจุบันคือจุดที่เราเลือกทางใหม่\"",
      "hint": "ทุกปรากฏการณ์คือจังหวะเช็กอินพลังงานทั้งแบตใจ พลังดาว และการรู้จักตัวเอง",
      "paragraphs": [
            "จู่ๆ ระหว่างทางก็มีปรากฏการณ์ **บ่อน้ำแร่สะท้อนภาพอดีตและอนาคต** เกิดขึ้นตรงหน้า (อดีตสอนเราได้ แต่ปัจจุบันคือจุดที่เราเลือกทางใหม่)"
      ],
      "choices": [
            {
                  "label": "หยุดพักชาร์จแบตใจและปล่อยวางความคิดฟุ้งซ่าน",
                  "effects": {
                        "spirit": 12,
                        "starlight": 1,
                        "awareness": 1
                  },
                  "log": "คุณปล่อยใจให้ไหลไปกับจังหวะธรรมชาติ แบตใจและพลังดาวฟื้นฟูขึ้นอย่างนุ่มนวล"
            },
            {
                  "label": "เปิดเข็มทิศดาราดูดซับคลื่นพลังงานรอบตัวอย่างตั้งใจ",
                  "effects": {
                        "spirit": -4,
                        "starlight": 2,
                        "awareness": 1
                  },
                  "log": "พลังดาวพุ่งสูงขึ้นชัดเจน แม้ร่างกายจะแอบล้าเล็กน้อยจากการโฟกัส"
            },
            {
                  "label": "นั่งสังเกตความรู้สึกตัวเองเงียบๆ ท่ามกลางบรรยากาศนี้",
                  "effects": {
                        "spirit": 6,
                        "starlight": 1,
                        "awareness": 2
                  },
                  "log": "ความเงียบสงบช่วยให้คุณได้ยินเสียงความคิดข้างในชัดขึ้นอีกระดับ"
            },
            {
                  "label": "รีบเดินผ่านไปแบบไม่ทันสังเกตเพราะมัวแต่เร่งทำเวลา",
                  "effects": {
                        "spirit": -5,
                        "starlight": -1,
                        "awareness": -1
                  },
                  "log": "ความเร่งรีบทำให้คุณพลาดโมเมนต์ดีๆ ตรงหน้าและแอบเสียพลังใจไปเล็กน้อย"
            },
            {
                  "label": "จดบันทึกความประทับใจสั้นๆ ลงในสมุดสะท้อนตัวตน",
                  "effects": {
                        "spirit": 7,
                        "starlight": -1,
                        "awareness": 1
                  },
                  "log": "การบันทึกช่วยจัดระเบียบความคิดและเติมความอุ่นใจให้การเดินทางต่อ"
            }
      ]
},
      "evt_w28": {
      "chapter": "อีเวนต์สุ่มระหว่างทาง • ไวบ์ธรรมชาติ",
      "badge": "🌠 อีเวนต์สุ่ม",
      "title": "ฝูงหิ่งห้อยรวมตัวเป็นแผนที่ดวงดาว",
      "location": "ริมลำธารมืด",
      "mood": "\"แม้แสงเล็กๆ ก็ช่วยส่องทางในคืนที่มืดมิดได้\"",
      "hint": "ทุกปรากฏการณ์คือจังหวะเช็กอินพลังงานทั้งแบตใจ พลังดาว และการรู้จักตัวเอง",
      "paragraphs": [
            "จู่ๆ ระหว่างทางก็มีปรากฏการณ์ **ฝูงหิ่งห้อยรวมตัวเป็นแผนที่ดวงดาว** เกิดขึ้นตรงหน้า (แม้แสงเล็กๆ ก็ช่วยส่องทางในคืนที่มืดมิดได้)"
      ],
      "choices": [
            {
                  "label": "หยุดพักชาร์จแบตใจและปล่อยวางความคิดฟุ้งซ่าน",
                  "effects": {
                        "spirit": 12,
                        "starlight": 1,
                        "awareness": 1
                  },
                  "log": "คุณปล่อยใจให้ไหลไปกับจังหวะธรรมชาติ แบตใจและพลังดาวฟื้นฟูขึ้นอย่างนุ่มนวล"
            },
            {
                  "label": "เปิดเข็มทิศดาราดูดซับคลื่นพลังงานรอบตัวอย่างตั้งใจ",
                  "effects": {
                        "spirit": -4,
                        "starlight": 2,
                        "awareness": 1
                  },
                  "log": "พลังดาวพุ่งสูงขึ้นชัดเจน แม้ร่างกายจะแอบล้าเล็กน้อยจากการโฟกัส"
            },
            {
                  "label": "นั่งสังเกตความรู้สึกตัวเองเงียบๆ ท่ามกลางบรรยากาศนี้",
                  "effects": {
                        "spirit": 6,
                        "starlight": 1,
                        "awareness": 2
                  },
                  "log": "ความเงียบสงบช่วยให้คุณได้ยินเสียงความคิดข้างในชัดขึ้นอีกระดับ"
            },
            {
                  "label": "รีบเดินผ่านไปแบบไม่ทันสังเกตเพราะมัวแต่เร่งทำเวลา",
                  "effects": {
                        "spirit": -5,
                        "starlight": -1,
                        "awareness": -1
                  },
                  "log": "ความเร่งรีบทำให้คุณพลาดโมเมนต์ดีๆ ตรงหน้าและแอบเสียพลังใจไปเล็กน้อย"
            },
            {
                  "label": "จดบันทึกความประทับใจสั้นๆ ลงในสมุดสะท้อนตัวตน",
                  "effects": {
                        "spirit": 7,
                        "starlight": -1,
                        "awareness": 1
                  },
                  "log": "การบันทึกช่วยจัดระเบียบความคิดและเติมความอุ่นใจให้การเดินทางต่อ"
            }
      ]
},
      "evt_w29": {
      "chapter": "อีเวนต์สุ่มระหว่างทาง • ไวบ์ธรรมชาติ",
      "badge": "🌠 อีเวนต์สุ่ม",
      "title": "สายลมอุ่นพัดกลีบซากุระป่าปลิวว่อน",
      "location": "สะพานไม้โค้ง",
      "mood": "\"ความงามที่ผ่านเข้ามาเตือนให้เราอยู่กับโมเมนต์ตรงหน้า\"",
      "hint": "ทุกปรากฏการณ์คือจังหวะเช็กอินพลังงานทั้งแบตใจ พลังดาว และการรู้จักตัวเอง",
      "paragraphs": [
            "จู่ๆ ระหว่างทางก็มีปรากฏการณ์ **สายลมอุ่นพัดกลีบซากุระป่าปลิวว่อน** เกิดขึ้นตรงหน้า (ความงามที่ผ่านเข้ามาเตือนให้เราอยู่กับโมเมนต์ตรงหน้า)"
      ],
      "choices": [
            {
                  "label": "หยุดพักชาร์จแบตใจและปล่อยวางความคิดฟุ้งซ่าน",
                  "effects": {
                        "spirit": 12,
                        "starlight": 1,
                        "awareness": 1
                  },
                  "log": "คุณปล่อยใจให้ไหลไปกับจังหวะธรรมชาติ แบตใจและพลังดาวฟื้นฟูขึ้นอย่างนุ่มนวล"
            },
            {
                  "label": "เปิดเข็มทิศดาราดูดซับคลื่นพลังงานรอบตัวอย่างตั้งใจ",
                  "effects": {
                        "spirit": -4,
                        "starlight": 2,
                        "awareness": 1
                  },
                  "log": "พลังดาวพุ่งสูงขึ้นชัดเจน แม้ร่างกายจะแอบล้าเล็กน้อยจากการโฟกัส"
            },
            {
                  "label": "นั่งสังเกตความรู้สึกตัวเองเงียบๆ ท่ามกลางบรรยากาศนี้",
                  "effects": {
                        "spirit": 6,
                        "starlight": 1,
                        "awareness": 2
                  },
                  "log": "ความเงียบสงบช่วยให้คุณได้ยินเสียงความคิดข้างในชัดขึ้นอีกระดับ"
            },
            {
                  "label": "รีบเดินผ่านไปแบบไม่ทันสังเกตเพราะมัวแต่เร่งทำเวลา",
                  "effects": {
                        "spirit": -5,
                        "starlight": -1,
                        "awareness": -1
                  },
                  "log": "ความเร่งรีบทำให้คุณพลาดโมเมนต์ดีๆ ตรงหน้าและแอบเสียพลังใจไปเล็กน้อย"
            },
            {
                  "label": "จดบันทึกความประทับใจสั้นๆ ลงในสมุดสะท้อนตัวตน",
                  "effects": {
                        "spirit": 7,
                        "starlight": -1,
                        "awareness": 1
                  },
                  "log": "การบันทึกช่วยจัดระเบียบความคิดและเติมความอุ่นใจให้การเดินทางต่อ"
            }
      ]
},
      "evt_w30": {
      "chapter": "อีเวนต์สุ่มระหว่างทาง • ไวบ์ธรรมชาติ",
      "badge": "🌠 อีเวนต์สุ่ม",
      "title": "เสียงสะท้อนในหุบเขากระซิบคำตอบกลับ",
      "location": "ผาเสียงสะท้อน",
      "mood": "\"สิ่งที่เราส่งออกไปมักสะท้อนกลับมาในรูปแบบพลังงาน\"",
      "hint": "ทุกปรากฏการณ์คือจังหวะเช็กอินพลังงานทั้งแบตใจ พลังดาว และการรู้จักตัวเอง",
      "paragraphs": [
            "จู่ๆ ระหว่างทางก็มีปรากฏการณ์ **เสียงสะท้อนในหุบเขากระซิบคำตอบกลับ** เกิดขึ้นตรงหน้า (สิ่งที่เราส่งออกไปมักสะท้อนกลับมาในรูปแบบพลังงาน)"
      ],
      "choices": [
            {
                  "label": "หยุดพักชาร์จแบตใจและปล่อยวางความคิดฟุ้งซ่าน",
                  "effects": {
                        "spirit": 12,
                        "starlight": 1,
                        "awareness": 1
                  },
                  "log": "คุณปล่อยใจให้ไหลไปกับจังหวะธรรมชาติ แบตใจและพลังดาวฟื้นฟูขึ้นอย่างนุ่มนวล"
            },
            {
                  "label": "เปิดเข็มทิศดาราดูดซับคลื่นพลังงานรอบตัวอย่างตั้งใจ",
                  "effects": {
                        "spirit": -4,
                        "starlight": 2,
                        "awareness": 1
                  },
                  "log": "พลังดาวพุ่งสูงขึ้นชัดเจน แม้ร่างกายจะแอบล้าเล็กน้อยจากการโฟกัส"
            },
            {
                  "label": "นั่งสังเกตความรู้สึกตัวเองเงียบๆ ท่ามกลางบรรยากาศนี้",
                  "effects": {
                        "spirit": 6,
                        "starlight": 1,
                        "awareness": 2
                  },
                  "log": "ความเงียบสงบช่วยให้คุณได้ยินเสียงความคิดข้างในชัดขึ้นอีกระดับ"
            },
            {
                  "label": "รีบเดินผ่านไปแบบไม่ทันสังเกตเพราะมัวแต่เร่งทำเวลา",
                  "effects": {
                        "spirit": -5,
                        "starlight": -1,
                        "awareness": -1
                  },
                  "log": "ความเร่งรีบทำให้คุณพลาดโมเมนต์ดีๆ ตรงหน้าและแอบเสียพลังใจไปเล็กน้อย"
            },
            {
                  "label": "จดบันทึกความประทับใจสั้นๆ ลงในสมุดสะท้อนตัวตน",
                  "effects": {
                        "spirit": 7,
                        "starlight": -1,
                        "awareness": 1
                  },
                  "log": "การบันทึกช่วยจัดระเบียบความคิดและเติมความอุ่นใจให้การเดินทางต่อ"
            }
      ]
},
      "evt_w31": {
      "chapter": "อีเวนต์สุ่มระหว่างทาง • ไวบ์ธรรมชาติ",
      "badge": "🌠 อีเวนต์สุ่ม",
      "title": "รุ้งกินน้ำคู่ปรากฏหลังพายุสงบ",
      "location": "ขอบฟ้าเปิด",
      "mood": "\"พายุไม่ได้มาเพื่อทำลาย แต่มาเพื่อเคลียร์ฟ้าให้ใสขึ้น\"",
      "hint": "ทุกปรากฏการณ์คือจังหวะเช็กอินพลังงานทั้งแบตใจ พลังดาว และการรู้จักตัวเอง",
      "paragraphs": [
            "จู่ๆ ระหว่างทางก็มีปรากฏการณ์ **รุ้งกินน้ำคู่ปรากฏหลังพายุสงบ** เกิดขึ้นตรงหน้า (พายุไม่ได้มาเพื่อทำลาย แต่มาเพื่อเคลียร์ฟ้าให้ใสขึ้น)"
      ],
      "choices": [
            {
                  "label": "หยุดพักชาร์จแบตใจและปล่อยวางความคิดฟุ้งซ่าน",
                  "effects": {
                        "spirit": 12,
                        "starlight": 1,
                        "awareness": 1
                  },
                  "log": "คุณปล่อยใจให้ไหลไปกับจังหวะธรรมชาติ แบตใจและพลังดาวฟื้นฟูขึ้นอย่างนุ่มนวล"
            },
            {
                  "label": "เปิดเข็มทิศดาราดูดซับคลื่นพลังงานรอบตัวอย่างตั้งใจ",
                  "effects": {
                        "spirit": -4,
                        "starlight": 2,
                        "awareness": 1
                  },
                  "log": "พลังดาวพุ่งสูงขึ้นชัดเจน แม้ร่างกายจะแอบล้าเล็กน้อยจากการโฟกัส"
            },
            {
                  "label": "นั่งสังเกตความรู้สึกตัวเองเงียบๆ ท่ามกลางบรรยากาศนี้",
                  "effects": {
                        "spirit": 6,
                        "starlight": 1,
                        "awareness": 2
                  },
                  "log": "ความเงียบสงบช่วยให้คุณได้ยินเสียงความคิดข้างในชัดขึ้นอีกระดับ"
            },
            {
                  "label": "รีบเดินผ่านไปแบบไม่ทันสังเกตเพราะมัวแต่เร่งทำเวลา",
                  "effects": {
                        "spirit": -5,
                        "starlight": -1,
                        "awareness": -1
                  },
                  "log": "ความเร่งรีบทำให้คุณพลาดโมเมนต์ดีๆ ตรงหน้าและแอบเสียพลังใจไปเล็กน้อย"
            },
            {
                  "label": "จดบันทึกความประทับใจสั้นๆ ลงในสมุดสะท้อนตัวตน",
                  "effects": {
                        "spirit": 7,
                        "starlight": -1,
                        "awareness": 1
                  },
                  "log": "การบันทึกช่วยจัดระเบียบความคิดและเติมความอุ่นใจให้การเดินทางต่อ"
            }
      ]
},
      "evt_w32": {
      "chapter": "อีเวนต์สุ่มระหว่างทาง • ไวบ์ธรรมชาติ",
      "badge": "🌠 อีเวนต์สุ่ม",
      "title": "ดอกราตรีบานเฉพาะคืนเดือนดับ",
      "location": "สวนเงาจันทร์",
      "mood": "\"คุณค่าของบางสิ่งเปล่งประกายชัดที่สุดในความเงียบ\"",
      "hint": "ทุกปรากฏการณ์คือจังหวะเช็กอินพลังงานทั้งแบตใจ พลังดาว และการรู้จักตัวเอง",
      "paragraphs": [
            "จู่ๆ ระหว่างทางก็มีปรากฏการณ์ **ดอกราตรีบานเฉพาะคืนเดือนดับ** เกิดขึ้นตรงหน้า (คุณค่าของบางสิ่งเปล่งประกายชัดที่สุดในความเงียบ)"
      ],
      "choices": [
            {
                  "label": "หยุดพักชาร์จแบตใจและปล่อยวางความคิดฟุ้งซ่าน",
                  "effects": {
                        "spirit": 12,
                        "starlight": 1,
                        "awareness": 1
                  },
                  "log": "คุณปล่อยใจให้ไหลไปกับจังหวะธรรมชาติ แบตใจและพลังดาวฟื้นฟูขึ้นอย่างนุ่มนวล"
            },
            {
                  "label": "เปิดเข็มทิศดาราดูดซับคลื่นพลังงานรอบตัวอย่างตั้งใจ",
                  "effects": {
                        "spirit": -4,
                        "starlight": 2,
                        "awareness": 1
                  },
                  "log": "พลังดาวพุ่งสูงขึ้นชัดเจน แม้ร่างกายจะแอบล้าเล็กน้อยจากการโฟกัส"
            },
            {
                  "label": "นั่งสังเกตความรู้สึกตัวเองเงียบๆ ท่ามกลางบรรยากาศนี้",
                  "effects": {
                        "spirit": 6,
                        "starlight": 1,
                        "awareness": 2
                  },
                  "log": "ความเงียบสงบช่วยให้คุณได้ยินเสียงความคิดข้างในชัดขึ้นอีกระดับ"
            },
            {
                  "label": "รีบเดินผ่านไปแบบไม่ทันสังเกตเพราะมัวแต่เร่งทำเวลา",
                  "effects": {
                        "spirit": -5,
                        "starlight": -1,
                        "awareness": -1
                  },
                  "log": "ความเร่งรีบทำให้คุณพลาดโมเมนต์ดีๆ ตรงหน้าและแอบเสียพลังใจไปเล็กน้อย"
            },
            {
                  "label": "จดบันทึกความประทับใจสั้นๆ ลงในสมุดสะท้อนตัวตน",
                  "effects": {
                        "spirit": 7,
                        "starlight": -1,
                        "awareness": 1
                  },
                  "log": "การบันทึกช่วยจัดระเบียบความคิดและเติมความอุ่นใจให้การเดินทางต่อ"
            }
      ]
},
      "evt_w33": {
      "chapter": "อีเวนต์สุ่มระหว่างทาง • ไวบ์ธรรมชาติ",
      "badge": "🌠 อีเวนต์สุ่ม",
      "title": "อุกกาบาตจิ๋วตกลงกลางลานทราย",
      "location": "ทะเลทรายดวงดาว",
      "mood": "\"เรื่องไม่คาดฝันอาจเป็นของขวัญชิ้นใหม่ที่ซ่อนอยู่\"",
      "hint": "ทุกปรากฏการณ์คือจังหวะเช็กอินพลังงานทั้งแบตใจ พลังดาว และการรู้จักตัวเอง",
      "paragraphs": [
            "จู่ๆ ระหว่างทางก็มีปรากฏการณ์ **อุกกาบาตจิ๋วตกลงกลางลานทราย** เกิดขึ้นตรงหน้า (เรื่องไม่คาดฝันอาจเป็นของขวัญชิ้นใหม่ที่ซ่อนอยู่)"
      ],
      "choices": [
            {
                  "label": "หยุดพักชาร์จแบตใจและปล่อยวางความคิดฟุ้งซ่าน",
                  "effects": {
                        "spirit": 12,
                        "starlight": 1,
                        "awareness": 1
                  },
                  "log": "คุณปล่อยใจให้ไหลไปกับจังหวะธรรมชาติ แบตใจและพลังดาวฟื้นฟูขึ้นอย่างนุ่มนวล"
            },
            {
                  "label": "เปิดเข็มทิศดาราดูดซับคลื่นพลังงานรอบตัวอย่างตั้งใจ",
                  "effects": {
                        "spirit": -4,
                        "starlight": 2,
                        "awareness": 1
                  },
                  "log": "พลังดาวพุ่งสูงขึ้นชัดเจน แม้ร่างกายจะแอบล้าเล็กน้อยจากการโฟกัส"
            },
            {
                  "label": "นั่งสังเกตความรู้สึกตัวเองเงียบๆ ท่ามกลางบรรยากาศนี้",
                  "effects": {
                        "spirit": 6,
                        "starlight": 1,
                        "awareness": 2
                  },
                  "log": "ความเงียบสงบช่วยให้คุณได้ยินเสียงความคิดข้างในชัดขึ้นอีกระดับ"
            },
            {
                  "label": "รีบเดินผ่านไปแบบไม่ทันสังเกตเพราะมัวแต่เร่งทำเวลา",
                  "effects": {
                        "spirit": -5,
                        "starlight": -1,
                        "awareness": -1
                  },
                  "log": "ความเร่งรีบทำให้คุณพลาดโมเมนต์ดีๆ ตรงหน้าและแอบเสียพลังใจไปเล็กน้อย"
            },
            {
                  "label": "จดบันทึกความประทับใจสั้นๆ ลงในสมุดสะท้อนตัวตน",
                  "effects": {
                        "spirit": 7,
                        "starlight": -1,
                        "awareness": 1
                  },
                  "log": "การบันทึกช่วยจัดระเบียบความคิดและเติมความอุ่นใจให้การเดินทางต่อ"
            }
      ]
},
      "evt_w34": {
      "chapter": "อีเวนต์สุ่มระหว่างทาง • ไวบ์ธรรมชาติ",
      "badge": "🌠 อีเวนต์สุ่ม",
      "title": "หมอกสีทองลอยคลอเคลียยอดหญ้า",
      "location": "ทางเดินเช้าตรู่",
      "mood": "\"ความชัดเจนจะค่อยๆ ปรากฏเมื่อเราไม่รีบร้อน\"",
      "hint": "ทุกปรากฏการณ์คือจังหวะเช็กอินพลังงานทั้งแบตใจ พลังดาว และการรู้จักตัวเอง",
      "paragraphs": [
            "จู่ๆ ระหว่างทางก็มีปรากฏการณ์ **หมอกสีทองลอยคลอเคลียยอดหญ้า** เกิดขึ้นตรงหน้า (ความชัดเจนจะค่อยๆ ปรากฏเมื่อเราไม่รีบร้อน)"
      ],
      "choices": [
            {
                  "label": "หยุดพักชาร์จแบตใจและปล่อยวางความคิดฟุ้งซ่าน",
                  "effects": {
                        "spirit": 12,
                        "starlight": 1,
                        "awareness": 1
                  },
                  "log": "คุณปล่อยใจให้ไหลไปกับจังหวะธรรมชาติ แบตใจและพลังดาวฟื้นฟูขึ้นอย่างนุ่มนวล"
            },
            {
                  "label": "เปิดเข็มทิศดาราดูดซับคลื่นพลังงานรอบตัวอย่างตั้งใจ",
                  "effects": {
                        "spirit": -4,
                        "starlight": 2,
                        "awareness": 1
                  },
                  "log": "พลังดาวพุ่งสูงขึ้นชัดเจน แม้ร่างกายจะแอบล้าเล็กน้อยจากการโฟกัส"
            },
            {
                  "label": "นั่งสังเกตความรู้สึกตัวเองเงียบๆ ท่ามกลางบรรยากาศนี้",
                  "effects": {
                        "spirit": 6,
                        "starlight": 1,
                        "awareness": 2
                  },
                  "log": "ความเงียบสงบช่วยให้คุณได้ยินเสียงความคิดข้างในชัดขึ้นอีกระดับ"
            },
            {
                  "label": "รีบเดินผ่านไปแบบไม่ทันสังเกตเพราะมัวแต่เร่งทำเวลา",
                  "effects": {
                        "spirit": -5,
                        "starlight": -1,
                        "awareness": -1
                  },
                  "log": "ความเร่งรีบทำให้คุณพลาดโมเมนต์ดีๆ ตรงหน้าและแอบเสียพลังใจไปเล็กน้อย"
            },
            {
                  "label": "จดบันทึกความประทับใจสั้นๆ ลงในสมุดสะท้อนตัวตน",
                  "effects": {
                        "spirit": 7,
                        "starlight": -1,
                        "awareness": 1
                  },
                  "log": "การบันทึกช่วยจัดระเบียบความคิดและเติมความอุ่นใจให้การเดินทางต่อ"
            }
      ]
},
      "evt_w35": {
      "chapter": "อีเวนต์สุ่มระหว่างทาง • ไวบ์ธรรมชาติ",
      "badge": "🌠 อีเวนต์สุ่ม",
      "title": "ผลึกควอตซ์ใต้พื้นดินส่งคลื่นความถี่สงบ",
      "location": "ทางเดินถ้ำแร่",
      "mood": "\"การวางใจลงกับพื้นช่วยให้หัวใจกลับมาสมดุล\"",
      "hint": "ทุกปรากฏการณ์คือจังหวะเช็กอินพลังงานทั้งแบตใจ พลังดาว และการรู้จักตัวเอง",
      "paragraphs": [
            "จู่ๆ ระหว่างทางก็มีปรากฏการณ์ **ผลึกควอตซ์ใต้พื้นดินส่งคลื่นความถี่สงบ** เกิดขึ้นตรงหน้า (การวางใจลงกับพื้นช่วยให้หัวใจกลับมาสมดุล)"
      ],
      "choices": [
            {
                  "label": "หยุดพักชาร์จแบตใจและปล่อยวางความคิดฟุ้งซ่าน",
                  "effects": {
                        "spirit": 12,
                        "starlight": 1,
                        "awareness": 1
                  },
                  "log": "คุณปล่อยใจให้ไหลไปกับจังหวะธรรมชาติ แบตใจและพลังดาวฟื้นฟูขึ้นอย่างนุ่มนวล"
            },
            {
                  "label": "เปิดเข็มทิศดาราดูดซับคลื่นพลังงานรอบตัวอย่างตั้งใจ",
                  "effects": {
                        "spirit": -4,
                        "starlight": 2,
                        "awareness": 1
                  },
                  "log": "พลังดาวพุ่งสูงขึ้นชัดเจน แม้ร่างกายจะแอบล้าเล็กน้อยจากการโฟกัส"
            },
            {
                  "label": "นั่งสังเกตความรู้สึกตัวเองเงียบๆ ท่ามกลางบรรยากาศนี้",
                  "effects": {
                        "spirit": 6,
                        "starlight": 1,
                        "awareness": 2
                  },
                  "log": "ความเงียบสงบช่วยให้คุณได้ยินเสียงความคิดข้างในชัดขึ้นอีกระดับ"
            },
            {
                  "label": "รีบเดินผ่านไปแบบไม่ทันสังเกตเพราะมัวแต่เร่งทำเวลา",
                  "effects": {
                        "spirit": -5,
                        "starlight": -1,
                        "awareness": -1
                  },
                  "log": "ความเร่งรีบทำให้คุณพลาดโมเมนต์ดีๆ ตรงหน้าและแอบเสียพลังใจไปเล็กน้อย"
            },
            {
                  "label": "จดบันทึกความประทับใจสั้นๆ ลงในสมุดสะท้อนตัวตน",
                  "effects": {
                        "spirit": 7,
                        "starlight": -1,
                        "awareness": 1
                  },
                  "log": "การบันทึกช่วยจัดระเบียบความคิดและเติมความอุ่นใจให้การเดินทางต่อ"
            }
      ]
},
      "evt_w36": {
      "chapter": "อีเวนต์สุ่มระหว่างทาง • ไวบ์ธรรมชาติ",
      "badge": "🌠 อีเวนต์สุ่ม",
      "title": "พระจันทร์ทรงกลดสีรุ้งกลางฟ้า",
      "location": "ดาดฟ้าหอสังเกตการณ์",
      "mood": "\"วงแหวนรอบจันทร์เตือนให้สร้างขอบเขตใจที่อ่อนโยน\"",
      "hint": "ทุกปรากฏการณ์คือจังหวะเช็กอินพลังงานทั้งแบตใจ พลังดาว และการรู้จักตัวเอง",
      "paragraphs": [
            "จู่ๆ ระหว่างทางก็มีปรากฏการณ์ **พระจันทร์ทรงกลดสีรุ้งกลางฟ้า** เกิดขึ้นตรงหน้า (วงแหวนรอบจันทร์เตือนให้สร้างขอบเขตใจที่อ่อนโยน)"
      ],
      "choices": [
            {
                  "label": "หยุดพักชาร์จแบตใจและปล่อยวางความคิดฟุ้งซ่าน",
                  "effects": {
                        "spirit": 12,
                        "starlight": 1,
                        "awareness": 1
                  },
                  "log": "คุณปล่อยใจให้ไหลไปกับจังหวะธรรมชาติ แบตใจและพลังดาวฟื้นฟูขึ้นอย่างนุ่มนวล"
            },
            {
                  "label": "เปิดเข็มทิศดาราดูดซับคลื่นพลังงานรอบตัวอย่างตั้งใจ",
                  "effects": {
                        "spirit": -4,
                        "starlight": 2,
                        "awareness": 1
                  },
                  "log": "พลังดาวพุ่งสูงขึ้นชัดเจน แม้ร่างกายจะแอบล้าเล็กน้อยจากการโฟกัส"
            },
            {
                  "label": "นั่งสังเกตความรู้สึกตัวเองเงียบๆ ท่ามกลางบรรยากาศนี้",
                  "effects": {
                        "spirit": 6,
                        "starlight": 1,
                        "awareness": 2
                  },
                  "log": "ความเงียบสงบช่วยให้คุณได้ยินเสียงความคิดข้างในชัดขึ้นอีกระดับ"
            },
            {
                  "label": "รีบเดินผ่านไปแบบไม่ทันสังเกตเพราะมัวแต่เร่งทำเวลา",
                  "effects": {
                        "spirit": -5,
                        "starlight": -1,
                        "awareness": -1
                  },
                  "log": "ความเร่งรีบทำให้คุณพลาดโมเมนต์ดีๆ ตรงหน้าและแอบเสียพลังใจไปเล็กน้อย"
            },
            {
                  "label": "จดบันทึกความประทับใจสั้นๆ ลงในสมุดสะท้อนตัวตน",
                  "effects": {
                        "spirit": 7,
                        "starlight": -1,
                        "awareness": 1
                  },
                  "log": "การบันทึกช่วยจัดระเบียบความคิดและเติมความอุ่นใจให้การเดินทางต่อ"
            }
      ]
},
      "evt_w37": {
      "chapter": "อีเวนต์สุ่มระหว่างทาง • ไวบ์ธรรมชาติ",
      "badge": "🌠 อีเวนต์สุ่ม",
      "title": "สายธารละอองดาวไหลผ่านกลางอากาศ",
      "location": "หุบเขาเงียบ",
      "mood": "\"พลังงานดีๆ มีอยู่รอบตัวถ้าเราเปิดใจรับ\"",
      "hint": "ทุกปรากฏการณ์คือจังหวะเช็กอินพลังงานทั้งแบตใจ พลังดาว และการรู้จักตัวเอง",
      "paragraphs": [
            "จู่ๆ ระหว่างทางก็มีปรากฏการณ์ **สายธารละอองดาวไหลผ่านกลางอากาศ** เกิดขึ้นตรงหน้า (พลังงานดีๆ มีอยู่รอบตัวถ้าเราเปิดใจรับ)"
      ],
      "choices": [
            {
                  "label": "หยุดพักชาร์จแบตใจและปล่อยวางความคิดฟุ้งซ่าน",
                  "effects": {
                        "spirit": 12,
                        "starlight": 1,
                        "awareness": 1
                  },
                  "log": "คุณปล่อยใจให้ไหลไปกับจังหวะธรรมชาติ แบตใจและพลังดาวฟื้นฟูขึ้นอย่างนุ่มนวล"
            },
            {
                  "label": "เปิดเข็มทิศดาราดูดซับคลื่นพลังงานรอบตัวอย่างตั้งใจ",
                  "effects": {
                        "spirit": -4,
                        "starlight": 2,
                        "awareness": 1
                  },
                  "log": "พลังดาวพุ่งสูงขึ้นชัดเจน แม้ร่างกายจะแอบล้าเล็กน้อยจากการโฟกัส"
            },
            {
                  "label": "นั่งสังเกตความรู้สึกตัวเองเงียบๆ ท่ามกลางบรรยากาศนี้",
                  "effects": {
                        "spirit": 6,
                        "starlight": 1,
                        "awareness": 2
                  },
                  "log": "ความเงียบสงบช่วยให้คุณได้ยินเสียงความคิดข้างในชัดขึ้นอีกระดับ"
            },
            {
                  "label": "รีบเดินผ่านไปแบบไม่ทันสังเกตเพราะมัวแต่เร่งทำเวลา",
                  "effects": {
                        "spirit": -5,
                        "starlight": -1,
                        "awareness": -1
                  },
                  "log": "ความเร่งรีบทำให้คุณพลาดโมเมนต์ดีๆ ตรงหน้าและแอบเสียพลังใจไปเล็กน้อย"
            },
            {
                  "label": "จดบันทึกความประทับใจสั้นๆ ลงในสมุดสะท้อนตัวตน",
                  "effects": {
                        "spirit": 7,
                        "starlight": -1,
                        "awareness": 1
                  },
                  "log": "การบันทึกช่วยจัดระเบียบความคิดและเติมความอุ่นใจให้การเดินทางต่อ"
            }
      ]
},
      "evt_w38": {
      "chapter": "อีเวนต์สุ่มระหว่างทาง • ไวบ์ธรรมชาติ",
      "badge": "🌠 อีเวนต์สุ่ม",
      "title": "เสียงคลื่นลมทะเลสาบซัดเป็นจังหวะหายใจ",
      "location": "หาดทรายสีเงิน",
      "mood": "\"จังหวะธรรมชาติชวนให้เราปรับลมหายใจให้ช้าลง\"",
      "hint": "ทุกปรากฏการณ์คือจังหวะเช็กอินพลังงานทั้งแบตใจ พลังดาว และการรู้จักตัวเอง",
      "paragraphs": [
            "จู่ๆ ระหว่างทางก็มีปรากฏการณ์ **เสียงคลื่นลมทะเลสาบซัดเป็นจังหวะหายใจ** เกิดขึ้นตรงหน้า (จังหวะธรรมชาติชวนให้เราปรับลมหายใจให้ช้าลง)"
      ],
      "choices": [
            {
                  "label": "หยุดพักชาร์จแบตใจและปล่อยวางความคิดฟุ้งซ่าน",
                  "effects": {
                        "spirit": 12,
                        "starlight": 1,
                        "awareness": 1
                  },
                  "log": "คุณปล่อยใจให้ไหลไปกับจังหวะธรรมชาติ แบตใจและพลังดาวฟื้นฟูขึ้นอย่างนุ่มนวล"
            },
            {
                  "label": "เปิดเข็มทิศดาราดูดซับคลื่นพลังงานรอบตัวอย่างตั้งใจ",
                  "effects": {
                        "spirit": -4,
                        "starlight": 2,
                        "awareness": 1
                  },
                  "log": "พลังดาวพุ่งสูงขึ้นชัดเจน แม้ร่างกายจะแอบล้าเล็กน้อยจากการโฟกัส"
            },
            {
                  "label": "นั่งสังเกตความรู้สึกตัวเองเงียบๆ ท่ามกลางบรรยากาศนี้",
                  "effects": {
                        "spirit": 6,
                        "starlight": 1,
                        "awareness": 2
                  },
                  "log": "ความเงียบสงบช่วยให้คุณได้ยินเสียงความคิดข้างในชัดขึ้นอีกระดับ"
            },
            {
                  "label": "รีบเดินผ่านไปแบบไม่ทันสังเกตเพราะมัวแต่เร่งทำเวลา",
                  "effects": {
                        "spirit": -5,
                        "starlight": -1,
                        "awareness": -1
                  },
                  "log": "ความเร่งรีบทำให้คุณพลาดโมเมนต์ดีๆ ตรงหน้าและแอบเสียพลังใจไปเล็กน้อย"
            },
            {
                  "label": "จดบันทึกความประทับใจสั้นๆ ลงในสมุดสะท้อนตัวตน",
                  "effects": {
                        "spirit": 7,
                        "starlight": -1,
                        "awareness": 1
                  },
                  "log": "การบันทึกช่วยจัดระเบียบความคิดและเติมความอุ่นใจให้การเดินทางต่อ"
            }
      ]
},
      "evt_w39": {
      "chapter": "อีเวนต์สุ่มระหว่างทาง • ไวบ์ธรรมชาติ",
      "badge": "🌠 อีเวนต์สุ่ม",
      "title": "หินตั้งโบราณเรียงตัวตรงกับกลุ่มดาวนายพราน",
      "location": "ลานพิธีกลางป่า",
      "mood": "\"เมื่อเป้าหมายและใจตรงกัน พลังจะรวมเป็นหนึ่งเดียว\"",
      "hint": "ทุกปรากฏการณ์คือจังหวะเช็กอินพลังงานทั้งแบตใจ พลังดาว และการรู้จักตัวเอง",
      "paragraphs": [
            "จู่ๆ ระหว่างทางก็มีปรากฏการณ์ **หินตั้งโบราณเรียงตัวตรงกับกลุ่มดาวนายพราน** เกิดขึ้นตรงหน้า (เมื่อเป้าหมายและใจตรงกัน พลังจะรวมเป็นหนึ่งเดียว)"
      ],
      "choices": [
            {
                  "label": "หยุดพักชาร์จแบตใจและปล่อยวางความคิดฟุ้งซ่าน",
                  "effects": {
                        "spirit": 12,
                        "starlight": 1,
                        "awareness": 1
                  },
                  "log": "คุณปล่อยใจให้ไหลไปกับจังหวะธรรมชาติ แบตใจและพลังดาวฟื้นฟูขึ้นอย่างนุ่มนวล"
            },
            {
                  "label": "เปิดเข็มทิศดาราดูดซับคลื่นพลังงานรอบตัวอย่างตั้งใจ",
                  "effects": {
                        "spirit": -4,
                        "starlight": 2,
                        "awareness": 1
                  },
                  "log": "พลังดาวพุ่งสูงขึ้นชัดเจน แม้ร่างกายจะแอบล้าเล็กน้อยจากการโฟกัส"
            },
            {
                  "label": "นั่งสังเกตความรู้สึกตัวเองเงียบๆ ท่ามกลางบรรยากาศนี้",
                  "effects": {
                        "spirit": 6,
                        "starlight": 1,
                        "awareness": 2
                  },
                  "log": "ความเงียบสงบช่วยให้คุณได้ยินเสียงความคิดข้างในชัดขึ้นอีกระดับ"
            },
            {
                  "label": "รีบเดินผ่านไปแบบไม่ทันสังเกตเพราะมัวแต่เร่งทำเวลา",
                  "effects": {
                        "spirit": -5,
                        "starlight": -1,
                        "awareness": -1
                  },
                  "log": "ความเร่งรีบทำให้คุณพลาดโมเมนต์ดีๆ ตรงหน้าและแอบเสียพลังใจไปเล็กน้อย"
            },
            {
                  "label": "จดบันทึกความประทับใจสั้นๆ ลงในสมุดสะท้อนตัวตน",
                  "effects": {
                        "spirit": 7,
                        "starlight": -1,
                        "awareness": 1
                  },
                  "log": "การบันทึกช่วยจัดระเบียบความคิดและเติมความอุ่นใจให้การเดินทางต่อ"
            }
      ]
},
      "evt_w40": {
      "chapter": "อีเวนต์สุ่มระหว่างทาง • ไวบ์ธรรมชาติ",
      "badge": "🌠 อีเวนต์สุ่ม",
      "title": "ประกายไฟจากกองไฟเก่าลอยขึ้นเป็นกลุ่มดาว",
      "location": "ลานพักแรมร้าง",
      "mood": "\"เรื่องที่จบไปแล้วกลายเป็นเชื้อไฟให้ก้าวต่อไปได้\"",
      "hint": "ทุกปรากฏการณ์คือจังหวะเช็กอินพลังงานทั้งแบตใจ พลังดาว และการรู้จักตัวเอง",
      "paragraphs": [
            "จู่ๆ ระหว่างทางก็มีปรากฏการณ์ **ประกายไฟจากกองไฟเก่าลอยขึ้นเป็นกลุ่มดาว** เกิดขึ้นตรงหน้า (เรื่องที่จบไปแล้วกลายเป็นเชื้อไฟให้ก้าวต่อไปได้)"
      ],
      "choices": [
            {
                  "label": "หยุดพักชาร์จแบตใจและปล่อยวางความคิดฟุ้งซ่าน",
                  "effects": {
                        "spirit": 12,
                        "starlight": 1,
                        "awareness": 1
                  },
                  "log": "คุณปล่อยใจให้ไหลไปกับจังหวะธรรมชาติ แบตใจและพลังดาวฟื้นฟูขึ้นอย่างนุ่มนวล"
            },
            {
                  "label": "เปิดเข็มทิศดาราดูดซับคลื่นพลังงานรอบตัวอย่างตั้งใจ",
                  "effects": {
                        "spirit": -4,
                        "starlight": 2,
                        "awareness": 1
                  },
                  "log": "พลังดาวพุ่งสูงขึ้นชัดเจน แม้ร่างกายจะแอบล้าเล็กน้อยจากการโฟกัส"
            },
            {
                  "label": "นั่งสังเกตความรู้สึกตัวเองเงียบๆ ท่ามกลางบรรยากาศนี้",
                  "effects": {
                        "spirit": 6,
                        "starlight": 1,
                        "awareness": 2
                  },
                  "log": "ความเงียบสงบช่วยให้คุณได้ยินเสียงความคิดข้างในชัดขึ้นอีกระดับ"
            },
            {
                  "label": "รีบเดินผ่านไปแบบไม่ทันสังเกตเพราะมัวแต่เร่งทำเวลา",
                  "effects": {
                        "spirit": -5,
                        "starlight": -1,
                        "awareness": -1
                  },
                  "log": "ความเร่งรีบทำให้คุณพลาดโมเมนต์ดีๆ ตรงหน้าและแอบเสียพลังใจไปเล็กน้อย"
            },
            {
                  "label": "จดบันทึกความประทับใจสั้นๆ ลงในสมุดสะท้อนตัวตน",
                  "effects": {
                        "spirit": 7,
                        "starlight": -1,
                        "awareness": 1
                  },
                  "log": "การบันทึกช่วยจัดระเบียบความคิดและเติมความอุ่นใจให้การเดินทางต่อ"
            }
      ]
},
      "evt_w41": {
      "chapter": "อีเวนต์สุ่มระหว่างทาง • ไวบ์ธรรมชาติ",
      "badge": "🌠 อีเวนต์สุ่ม",
      "title": "น้ำค้างแข็งยามเช้าเกาะเป็นลวดลายเรขาคณิต",
      "location": "ทุ่งหญ้าสูง",
      "mood": "\"ความละเอียดอ่อนในชีวิตเกิดจากการดูแลสิ่งเล็กๆ\"",
      "hint": "ทุกปรากฏการณ์คือจังหวะเช็กอินพลังงานทั้งแบตใจ พลังดาว และการรู้จักตัวเอง",
      "paragraphs": [
            "จู่ๆ ระหว่างทางก็มีปรากฏการณ์ **น้ำค้างแข็งยามเช้าเกาะเป็นลวดลายเรขาคณิต** เกิดขึ้นตรงหน้า (ความละเอียดอ่อนในชีวิตเกิดจากการดูแลสิ่งเล็กๆ)"
      ],
      "choices": [
            {
                  "label": "หยุดพักชาร์จแบตใจและปล่อยวางความคิดฟุ้งซ่าน",
                  "effects": {
                        "spirit": 12,
                        "starlight": 1,
                        "awareness": 1
                  },
                  "log": "คุณปล่อยใจให้ไหลไปกับจังหวะธรรมชาติ แบตใจและพลังดาวฟื้นฟูขึ้นอย่างนุ่มนวล"
            },
            {
                  "label": "เปิดเข็มทิศดาราดูดซับคลื่นพลังงานรอบตัวอย่างตั้งใจ",
                  "effects": {
                        "spirit": -4,
                        "starlight": 2,
                        "awareness": 1
                  },
                  "log": "พลังดาวพุ่งสูงขึ้นชัดเจน แม้ร่างกายจะแอบล้าเล็กน้อยจากการโฟกัส"
            },
            {
                  "label": "นั่งสังเกตความรู้สึกตัวเองเงียบๆ ท่ามกลางบรรยากาศนี้",
                  "effects": {
                        "spirit": 6,
                        "starlight": 1,
                        "awareness": 2
                  },
                  "log": "ความเงียบสงบช่วยให้คุณได้ยินเสียงความคิดข้างในชัดขึ้นอีกระดับ"
            },
            {
                  "label": "รีบเดินผ่านไปแบบไม่ทันสังเกตเพราะมัวแต่เร่งทำเวลา",
                  "effects": {
                        "spirit": -5,
                        "starlight": -1,
                        "awareness": -1
                  },
                  "log": "ความเร่งรีบทำให้คุณพลาดโมเมนต์ดีๆ ตรงหน้าและแอบเสียพลังใจไปเล็กน้อย"
            },
            {
                  "label": "จดบันทึกความประทับใจสั้นๆ ลงในสมุดสะท้อนตัวตน",
                  "effects": {
                        "spirit": 7,
                        "starlight": -1,
                        "awareness": 1
                  },
                  "log": "การบันทึกช่วยจัดระเบียบความคิดและเติมความอุ่นใจให้การเดินทางต่อ"
            }
      ]
},
      "evt_w42": {
      "chapter": "อีเวนต์สุ่มระหว่างทาง • ไวบ์ธรรมชาติ",
      "badge": "🌠 อีเวนต์สุ่ม",
      "title": "เงาจันทราซ้อนทับบนผืนน้ำใส",
      "location": "ท่าเรือเงียบ",
      "mood": "\"บางครั้งความจริงไม่ได้อยู่บนฟ้า แต่อยู่ที่ใจที่นิ่งพอ\"",
      "hint": "ทุกปรากฏการณ์คือจังหวะเช็กอินพลังงานทั้งแบตใจ พลังดาว และการรู้จักตัวเอง",
      "paragraphs": [
            "จู่ๆ ระหว่างทางก็มีปรากฏการณ์ **เงาจันทราซ้อนทับบนผืนน้ำใส** เกิดขึ้นตรงหน้า (บางครั้งความจริงไม่ได้อยู่บนฟ้า แต่อยู่ที่ใจที่นิ่งพอ)"
      ],
      "choices": [
            {
                  "label": "หยุดพักชาร์จแบตใจและปล่อยวางความคิดฟุ้งซ่าน",
                  "effects": {
                        "spirit": 12,
                        "starlight": 1,
                        "awareness": 1
                  },
                  "log": "คุณปล่อยใจให้ไหลไปกับจังหวะธรรมชาติ แบตใจและพลังดาวฟื้นฟูขึ้นอย่างนุ่มนวล"
            },
            {
                  "label": "เปิดเข็มทิศดาราดูดซับคลื่นพลังงานรอบตัวอย่างตั้งใจ",
                  "effects": {
                        "spirit": -4,
                        "starlight": 2,
                        "awareness": 1
                  },
                  "log": "พลังดาวพุ่งสูงขึ้นชัดเจน แม้ร่างกายจะแอบล้าเล็กน้อยจากการโฟกัส"
            },
            {
                  "label": "นั่งสังเกตความรู้สึกตัวเองเงียบๆ ท่ามกลางบรรยากาศนี้",
                  "effects": {
                        "spirit": 6,
                        "starlight": 1,
                        "awareness": 2
                  },
                  "log": "ความเงียบสงบช่วยให้คุณได้ยินเสียงความคิดข้างในชัดขึ้นอีกระดับ"
            },
            {
                  "label": "รีบเดินผ่านไปแบบไม่ทันสังเกตเพราะมัวแต่เร่งทำเวลา",
                  "effects": {
                        "spirit": -5,
                        "starlight": -1,
                        "awareness": -1
                  },
                  "log": "ความเร่งรีบทำให้คุณพลาดโมเมนต์ดีๆ ตรงหน้าและแอบเสียพลังใจไปเล็กน้อย"
            },
            {
                  "label": "จดบันทึกความประทับใจสั้นๆ ลงในสมุดสะท้อนตัวตน",
                  "effects": {
                        "spirit": 7,
                        "starlight": -1,
                        "awareness": 1
                  },
                  "log": "การบันทึกช่วยจัดระเบียบความคิดและเติมความอุ่นใจให้การเดินทางต่อ"
            }
      ]
},
      "evt_w43": {
      "chapter": "อีเวนต์สุ่มระหว่างทาง • ไวบ์ธรรมชาติ",
      "badge": "🌠 อีเวนต์สุ่ม",
      "title": "พายุฝุ่นดาวพัดผ่านเพียงชั่วครู่",
      "location": "ทางแยกหุบเขา",
      "mood": "\"ความสับสนเป็นแค่เมฆผ่าน ไม่ใช่สภาพอากาศถาวร\"",
      "hint": "ทุกปรากฏการณ์คือจังหวะเช็กอินพลังงานทั้งแบตใจ พลังดาว และการรู้จักตัวเอง",
      "paragraphs": [
            "จู่ๆ ระหว่างทางก็มีปรากฏการณ์ **พายุฝุ่นดาวพัดผ่านเพียงชั่วครู่** เกิดขึ้นตรงหน้า (ความสับสนเป็นแค่เมฆผ่าน ไม่ใช่สภาพอากาศถาวร)"
      ],
      "choices": [
            {
                  "label": "หยุดพักชาร์จแบตใจและปล่อยวางความคิดฟุ้งซ่าน",
                  "effects": {
                        "spirit": 12,
                        "starlight": 1,
                        "awareness": 1
                  },
                  "log": "คุณปล่อยใจให้ไหลไปกับจังหวะธรรมชาติ แบตใจและพลังดาวฟื้นฟูขึ้นอย่างนุ่มนวล"
            },
            {
                  "label": "เปิดเข็มทิศดาราดูดซับคลื่นพลังงานรอบตัวอย่างตั้งใจ",
                  "effects": {
                        "spirit": -4,
                        "starlight": 2,
                        "awareness": 1
                  },
                  "log": "พลังดาวพุ่งสูงขึ้นชัดเจน แม้ร่างกายจะแอบล้าเล็กน้อยจากการโฟกัส"
            },
            {
                  "label": "นั่งสังเกตความรู้สึกตัวเองเงียบๆ ท่ามกลางบรรยากาศนี้",
                  "effects": {
                        "spirit": 6,
                        "starlight": 1,
                        "awareness": 2
                  },
                  "log": "ความเงียบสงบช่วยให้คุณได้ยินเสียงความคิดข้างในชัดขึ้นอีกระดับ"
            },
            {
                  "label": "รีบเดินผ่านไปแบบไม่ทันสังเกตเพราะมัวแต่เร่งทำเวลา",
                  "effects": {
                        "spirit": -5,
                        "starlight": -1,
                        "awareness": -1
                  },
                  "log": "ความเร่งรีบทำให้คุณพลาดโมเมนต์ดีๆ ตรงหน้าและแอบเสียพลังใจไปเล็กน้อย"
            },
            {
                  "label": "จดบันทึกความประทับใจสั้นๆ ลงในสมุดสะท้อนตัวตน",
                  "effects": {
                        "spirit": 7,
                        "starlight": -1,
                        "awareness": 1
                  },
                  "log": "การบันทึกช่วยจัดระเบียบความคิดและเติมความอุ่นใจให้การเดินทางต่อ"
            }
      ]
},
      "evt_w44": {
      "chapter": "อีเวนต์สุ่มระหว่างทาง • ไวบ์ธรรมชาติ",
      "badge": "🌠 อีเวนต์สุ่ม",
      "title": "ต้นหลิวโบราณโน้มกิ่งรับสายลมแรง",
      "location": "ริมคลองเก่า",
      "mood": "\"ความยืดหยุ่นช่วยให้เราผ่านแรงปะทะได้โดยไม่หัก\"",
      "hint": "ทุกปรากฏการณ์คือจังหวะเช็กอินพลังงานทั้งแบตใจ พลังดาว และการรู้จักตัวเอง",
      "paragraphs": [
            "จู่ๆ ระหว่างทางก็มีปรากฏการณ์ **ต้นหลิวโบราณโน้มกิ่งรับสายลมแรง** เกิดขึ้นตรงหน้า (ความยืดหยุ่นช่วยให้เราผ่านแรงปะทะได้โดยไม่หัก)"
      ],
      "choices": [
            {
                  "label": "หยุดพักชาร์จแบตใจและปล่อยวางความคิดฟุ้งซ่าน",
                  "effects": {
                        "spirit": 12,
                        "starlight": 1,
                        "awareness": 1
                  },
                  "log": "คุณปล่อยใจให้ไหลไปกับจังหวะธรรมชาติ แบตใจและพลังดาวฟื้นฟูขึ้นอย่างนุ่มนวล"
            },
            {
                  "label": "เปิดเข็มทิศดาราดูดซับคลื่นพลังงานรอบตัวอย่างตั้งใจ",
                  "effects": {
                        "spirit": -4,
                        "starlight": 2,
                        "awareness": 1
                  },
                  "log": "พลังดาวพุ่งสูงขึ้นชัดเจน แม้ร่างกายจะแอบล้าเล็กน้อยจากการโฟกัส"
            },
            {
                  "label": "นั่งสังเกตความรู้สึกตัวเองเงียบๆ ท่ามกลางบรรยากาศนี้",
                  "effects": {
                        "spirit": 6,
                        "starlight": 1,
                        "awareness": 2
                  },
                  "log": "ความเงียบสงบช่วยให้คุณได้ยินเสียงความคิดข้างในชัดขึ้นอีกระดับ"
            },
            {
                  "label": "รีบเดินผ่านไปแบบไม่ทันสังเกตเพราะมัวแต่เร่งทำเวลา",
                  "effects": {
                        "spirit": -5,
                        "starlight": -1,
                        "awareness": -1
                  },
                  "log": "ความเร่งรีบทำให้คุณพลาดโมเมนต์ดีๆ ตรงหน้าและแอบเสียพลังใจไปเล็กน้อย"
            },
            {
                  "label": "จดบันทึกความประทับใจสั้นๆ ลงในสมุดสะท้อนตัวตน",
                  "effects": {
                        "spirit": 7,
                        "starlight": -1,
                        "awareness": 1
                  },
                  "log": "การบันทึกช่วยจัดระเบียบความคิดและเติมความอุ่นใจให้การเดินทางต่อ"
            }
      ]
},
      "evt_w45": {
      "chapter": "อีเวนต์สุ่มระหว่างทาง • ไวบ์ธรรมชาติ",
      "badge": "🌠 อีเวนต์สุ่ม",
      "title": "เสียงนกอพยพร้องประสานข้ามขอบฟ้า",
      "location": "เนินเขาลมผ่าน",
      "mood": "\"การเดินทางไกลจะเบาลงเมื่อรู้ว่าไม่ได้เดินคนเดียว\"",
      "hint": "ทุกปรากฏการณ์คือจังหวะเช็กอินพลังงานทั้งแบตใจ พลังดาว และการรู้จักตัวเอง",
      "paragraphs": [
            "จู่ๆ ระหว่างทางก็มีปรากฏการณ์ **เสียงนกอพยพร้องประสานข้ามขอบฟ้า** เกิดขึ้นตรงหน้า (การเดินทางไกลจะเบาลงเมื่อรู้ว่าไม่ได้เดินคนเดียว)"
      ],
      "choices": [
            {
                  "label": "หยุดพักชาร์จแบตใจและปล่อยวางความคิดฟุ้งซ่าน",
                  "effects": {
                        "spirit": 12,
                        "starlight": 1,
                        "awareness": 1
                  },
                  "log": "คุณปล่อยใจให้ไหลไปกับจังหวะธรรมชาติ แบตใจและพลังดาวฟื้นฟูขึ้นอย่างนุ่มนวล"
            },
            {
                  "label": "เปิดเข็มทิศดาราดูดซับคลื่นพลังงานรอบตัวอย่างตั้งใจ",
                  "effects": {
                        "spirit": -4,
                        "starlight": 2,
                        "awareness": 1
                  },
                  "log": "พลังดาวพุ่งสูงขึ้นชัดเจน แม้ร่างกายจะแอบล้าเล็กน้อยจากการโฟกัส"
            },
            {
                  "label": "นั่งสังเกตความรู้สึกตัวเองเงียบๆ ท่ามกลางบรรยากาศนี้",
                  "effects": {
                        "spirit": 6,
                        "starlight": 1,
                        "awareness": 2
                  },
                  "log": "ความเงียบสงบช่วยให้คุณได้ยินเสียงความคิดข้างในชัดขึ้นอีกระดับ"
            },
            {
                  "label": "รีบเดินผ่านไปแบบไม่ทันสังเกตเพราะมัวแต่เร่งทำเวลา",
                  "effects": {
                        "spirit": -5,
                        "starlight": -1,
                        "awareness": -1
                  },
                  "log": "ความเร่งรีบทำให้คุณพลาดโมเมนต์ดีๆ ตรงหน้าและแอบเสียพลังใจไปเล็กน้อย"
            },
            {
                  "label": "จดบันทึกความประทับใจสั้นๆ ลงในสมุดสะท้อนตัวตน",
                  "effects": {
                        "spirit": 7,
                        "starlight": -1,
                        "awareness": 1
                  },
                  "log": "การบันทึกช่วยจัดระเบียบความคิดและเติมความอุ่นใจให้การเดินทางต่อ"
            }
      ]
},
      "evt_w46": {
      "chapter": "อีเวนต์สุ่มระหว่างทาง • ไวบ์ธรรมชาติ",
      "badge": "🌠 อีเวนต์สุ่ม",
      "title": "แสงสุดท้ายของวันเปลี่ยนฟ้าเป็นสีม่วงคราม",
      "location": "จุดพักชมวิว",
      "mood": "\"ทุกวันมีสิทธิ์จบลงอย่างอ่อนโยนเพื่อเริ่มวันใหม่พรุ่งนี้\"",
      "hint": "ทุกปรากฏการณ์คือจังหวะเช็กอินพลังงานทั้งแบตใจ พลังดาว และการรู้จักตัวเอง",
      "paragraphs": [
            "จู่ๆ ระหว่างทางก็มีปรากฏการณ์ **แสงสุดท้ายของวันเปลี่ยนฟ้าเป็นสีม่วงคราม** เกิดขึ้นตรงหน้า (ทุกวันมีสิทธิ์จบลงอย่างอ่อนโยนเพื่อเริ่มวันใหม่พรุ่งนี้)"
      ],
      "choices": [
            {
                  "label": "หยุดพักชาร์จแบตใจและปล่อยวางความคิดฟุ้งซ่าน",
                  "effects": {
                        "spirit": 12,
                        "starlight": 1,
                        "awareness": 1
                  },
                  "log": "คุณปล่อยใจให้ไหลไปกับจังหวะธรรมชาติ แบตใจและพลังดาวฟื้นฟูขึ้นอย่างนุ่มนวล"
            },
            {
                  "label": "เปิดเข็มทิศดาราดูดซับคลื่นพลังงานรอบตัวอย่างตั้งใจ",
                  "effects": {
                        "spirit": -4,
                        "starlight": 2,
                        "awareness": 1
                  },
                  "log": "พลังดาวพุ่งสูงขึ้นชัดเจน แม้ร่างกายจะแอบล้าเล็กน้อยจากการโฟกัส"
            },
            {
                  "label": "นั่งสังเกตความรู้สึกตัวเองเงียบๆ ท่ามกลางบรรยากาศนี้",
                  "effects": {
                        "spirit": 6,
                        "starlight": 1,
                        "awareness": 2
                  },
                  "log": "ความเงียบสงบช่วยให้คุณได้ยินเสียงความคิดข้างในชัดขึ้นอีกระดับ"
            },
            {
                  "label": "รีบเดินผ่านไปแบบไม่ทันสังเกตเพราะมัวแต่เร่งทำเวลา",
                  "effects": {
                        "spirit": -5,
                        "starlight": -1,
                        "awareness": -1
                  },
                  "log": "ความเร่งรีบทำให้คุณพลาดโมเมนต์ดีๆ ตรงหน้าและแอบเสียพลังใจไปเล็กน้อย"
            },
            {
                  "label": "จดบันทึกความประทับใจสั้นๆ ลงในสมุดสะท้อนตัวตน",
                  "effects": {
                        "spirit": 7,
                        "starlight": -1,
                        "awareness": 1
                  },
                  "log": "การบันทึกช่วยจัดระเบียบความคิดและเติมความอุ่นใจให้การเดินทางต่อ"
            }
      ]
}
    };


    const GENERATED_WORLD_EVENT_CATALOG = [["แสงเหนือเหนือหุบเขา","หุบเขาคริสตัล","ท้องฟ้าส่องแสงสีเขียวม่วงเป็นริ้ว","แสงที่เปลี่ยนไปตามมุมมอง"],["วงแหวนจันทราสามชั้น","ลานหินจันทรา","วงแสงสามชั้นปรากฏรอบดวงจันทร์","การมองปัญหาหลายระดับ"],["สายลมย้อนฤดู","ทุ่งหญ้าสี่ฤดู","ลมพัดพากลิ่นของฤดูกาลที่ผ่านไป","การยอมรับวัฏจักรชีวิต"],["ฝนดาวสีคราม","สะพานดาวตก","ละอองดาวสีน้ำเงินตกลงบนพื้น","ความหวังที่เริ่มจากสิ่งเล็ก"],["เงาจันทร์บนทะเลสาบ","ทะเลสาบกระจก","เงาจันทร์แยกเป็นภาพหลายใบ","ความจริงกับการตีความ"],["ดอกไม้บานกลางราตรี","สวนราตรี","ดอกไม้เปิดกลีบเมื่อทุกอย่างเงียบลง","การเติบโตในเวลาของตัวเอง"],["เสียงระฆังจากหอคอยร้าง","หอคอยสายลม","ระฆังดังขึ้นทั้งที่ไม่มีผู้ตี","สัญญาณที่ควรหยุดฟัง"],["หมอกสีทองเคลื่อนผ่าน","ป่าหมอกทอง","หมอกเผยเส้นทางทีละน้อย","ไม่จำเป็นต้องเห็นทุกอย่างก่อนเริ่ม"],["ธารน้ำย้อนขึ้นฟ้า","ธารน้ำดาว","สายน้ำลอยกลับขึ้นสู่ท้องฟ้า","การเปลี่ยนมุมมอง"],["ฝูงผีเสื้อแสงดาว","เนินผีเสื้อ","ผีเสื้อเรืองแสงบินวนรอบมูน่า","ความเปลี่ยนแปลงที่งดงาม"],["ลูกแก้วพยากรณ์แตกร้าว","ศาลาพยากรณ์","ลูกแก้วเผยภาพอนาคตหลายแบบ","อนาคตไม่ใช่คำตัดสิน"],["ประตูมิติกลางสวน","สวนเข็มทิศ","ประตูปรากฏขึ้นชั่วคราว","การเลือกโดยรับผิดชอบ"],["หิมะตกในฤดูร้อน","ลานอาทิตย์","เกล็ดหิมะตกท่ามกลางแสงแดด","ความขัดแย้งที่อยู่ร่วมกันได้"],["แสงเทียนที่ไม่ดับ","ถ้ำเทียนนิรันดร์","เปลวเทียนยังสว่างแม้ไร้เชื้อเพลิง","พลังใจที่ดูแลได้"],["เมล็ดพันธุ์จากดวงดาว","ทุ่งเมล็ดดาว","เมล็ดเรืองแสงตกลงบนดิน","ความตั้งใจที่ต้องลงมือปลูก"],["สุริยุปราคาชั่วขณะ","เนินสุริยัน","แสงกลางวันมืดลงแล้วกลับมาสว่าง","ช่วงมืดที่ไม่ถาวร"],["เสียงเพลงใต้ผืนดิน","ถ้ำเสียงเพลง","เสียงดนตรีดังมาจากใต้เท้า","สิ่งที่ซ่อนอยู่ภายใน"],["ฝนหยดเดียวกลางทะเลทราย","ทะเลทรายแก้ว","เม็ดฝนตกลงบนผืนทรายแห้ง","คุณค่าของสิ่งเล็กน้อย"],["สะพานสายรุ้งปรากฏ","หุบเขาสายรุ้ง","สะพานสีรุ้งเชื่อมสองหน้าผา","การเชื่อมความต่าง"],["ดวงดาวหยุดนิ่ง","ลานดาวนิ่ง","ดวงดาวดูเหมือนหยุดเคลื่อนที่","การหยุดเพื่อทบทวน"],["คลื่นแสงใต้ทะเล","ชายฝั่งเรืองแสง","คลื่นส่องประกายเมื่อซัดเข้าฝั่ง","อารมณ์ที่ขึ้นลง"],["ต้นไม้ผลัดใบในพริบตา","ป่าฤดูกาล","ต้นไม้เปลี่ยนจากผลิใบเป็นผลัดใบ","การปล่อยวาง"],["ลูกไฟนำทาง","เส้นทางโบราณ","ลูกไฟลอยนำทางไปข้างหน้า","เชื่อมั่นแต่ยังใช้วิจารณญาณ"],["ฝุ่นดาวรวมเป็นกลุ่มดาว","หอดูดาวเก่า","ฝุ่นดาวเชื่อมต่อเป็นรูปร่างใหม่","การเห็นความสัมพันธ์"],["ลมพัดพาคำกระซิบ","ทุ่งเสียงกระซิบ","เสียงแผ่วเบาลอยมากับสายลม","ความคิดที่ควรตรวจสอบ"],["น้ำพุแห่งความทรงจำ","สวนความทรงจำ","น้ำพุสะท้อนภาพเหตุการณ์เก่า","อดีตเป็นบทเรียน"],["เงาสะท้อนเดินช้ากว่า","ลานกระจก","เงาของมูน่าขยับช้ากว่าตัวจริง","ช่องว่างระหว่างใจและการกระทำ"],["ฝนใบไม้สีเงิน","ป่าใบเงิน","ใบไม้สีเงินโปรยลงจากฟ้า","การเปลี่ยนผ่านอย่างอ่อนโยน"],["ดวงจันทร์สองดวง","เนินคู่จันทร์","ดวงจันทร์สองดวงปรากฏพร้อมกัน","การยอมรับความจริงสองด้าน"],["ประกายไฟในธารน้ำ","ธารประกาย","ประกายไฟวิ่งอยู่บนผิวน้ำ","พลังที่ต่างกันอยู่ร่วมกัน"],["ประตูหินเปิดเอง","ประตูโบราณ","ประตูหินเปิดออกโดยไม่มีผู้แตะ","โอกาสกับความพร้อม"],["กลุ่มดาวรูปกระต่าย","ท้องฟ้ากระต่าย","ดาวเรียงตัวเป็นรูปร่างกระต่าย","การกลับมาหาตัวเอง"],["หมอกแยกเป็นสองทาง","ทางแยกหมอก","หมอกเปิดทางสองเส้นที่ต่างกัน","การตัดสินใจโดยรู้ข้อแลกเปลี่ยน"],["ผลึกเต้นเป็นจังหวะ","ถ้ำผลึกหัวใจ","ผลึกสั่นตามจังหวะหัวใจ","การรับฟังความรู้สึก"],["รุ้งกินน้ำใต้ดิน","ถ้ำสายรุ้ง","แสงรุ้งปรากฏในถ้ำมืด","ความหวังในพื้นที่คาดไม่ถึง"],["แสงแรกของรุ่งอรุณ","เนินรุ่งอรุณ","แสงแรกแตะขอบฟ้าหลังคืนยาวนาน","การเริ่มต้นใหม่"]];

    const EXTRA_WORLD_EVENT_TYPES = [
      ['วงแสงเหนือ','หุบเขาแสงเหนือ','แสงสีเขียวม่วงเคลื่อนตัวเหนือยอดเขา','การยอมรับความเปลี่ยนแปลง'],
      ['ธารน้ำย้อนแสง','ธารน้ำกระจก','สายน้ำสะท้อนภาพที่ไม่ตรงกับสิ่งตรงหน้า','มุมมองที่หลากหลาย'],
      ['ฝนกลีบดาว','สวนกลีบจันทร์','กลีบดอกไม้เรืองแสงโปรยลงจากท้องฟ้า','การปล่อยวางอย่างอ่อนโยน'],
      ['เสียงระฆังไร้ผู้ตี','หอคอยสายหมอก','ระฆังดังขึ้นพร้อมเสียงสะท้อนจากความทรงจำ','การรับฟังสัญญาณภายใน'],
      ['ประตูแสงเคลื่อนที่','ลานประตูดาว','ประตูโปร่งแสงปรากฏและย้ายตำแหน่งไปมา','การเลือกโดยไม่ต้องรู้ทุกคำตอบ'],
      ['เงาจันทร์แตกแขนง','ทะเลสาบเงาจันทร์','เงาของดวงจันทร์แยกเป็นเส้นทางหลายสาย','ความจริงกับการตีความ'],
      ['ลมข้ามฤดูกาล','ทุ่งหญ้าสี่ฤดู','สายลมพากลิ่นของฤดูกาลที่ยังมาไม่ถึง','จังหวะชีวิตที่ไม่เหมือนกัน'],
      ['ผลึกเต้นเป็นจังหวะ','ถ้ำผลึกชีพจร','ผลึกส่องแสงตามจังหวะหัวใจของผู้เดินทาง','การสังเกตความต้องการที่แท้จริง'],
      ['ดาวตกหยุดนิ่ง','หน้าผาดาวค้างฟ้า','ดาวตกหยุดอยู่กลางอากาศราวกับเวลาเงียบลง','การอยู่กับปัจจุบัน'],
      ['หมอกเปิดหน้าต่าง','ป่าหมอกเปิดทาง','ม่านหมอกเผยภาพสถานที่ที่มูน่าเคยผ่าน','การเรียนรู้จากประสบการณ์เดิม'],
      ['วงแหวนแสงซ้อนชั้น','ลานวงแหวนจันทรา','วงแสงหลายชั้นปรากฏรอบดวงจันทร์','การมองปัญหาหลายระดับ']
    ];
    const EXTRA_WORLD_EVENT_VARIANTS = [
      ['ยามรุ่งสาง','เมื่อแสงแรกแตะขอบฟ้า'],
      ['กลางสายลม','เมื่อสายลมเปลี่ยนทิศ'],
      ['ใต้แสงดาว','เมื่อท้องฟ้าเปิดกว้าง'],
      ['ในคืนเงียบ','เมื่อทุกเสียงค่อยๆ สงบลง'],
      ['ยามฝนพรำ','เมื่อหยดน้ำแตะพื้น'],
      ['ตรงทางแยก','เมื่อเส้นทางแยกออกเป็นหลายสาย'],
      ['ริมธารใส','เมื่อสายน้ำสะท้อนแสง'],
      ['บนเนินสูง','เมื่อมองเห็นเส้นขอบฟ้า'],
      ['ในสวนลับ','เมื่อดอกไม้เริ่มผลิบาน'],
      ['ใต้เงาจันทร์','เมื่อแสงจันทร์ทอดยาว']
    ];
    for (let i = 0; i < 110; i++) {
      const e = EXTRA_WORLD_EVENT_TYPES[Math.floor(i / 10)];
      const v = EXTRA_WORLD_EVENT_VARIANTS[i % 10];
      GENERATED_WORLD_EVENT_CATALOG.push([
        e[0] + ' ' + v[0],
        e[1] + ' ' + v[0],
        e[2] + ' ' + v[1],
        e[3] + ' ผ่านการสังเกต ' + v[1]
      ]);
    }
    const GENERATED_WORLD_EVENT_IDS = GENERATED_WORLD_EVENT_CATALOG.map((_,i)=>'evt_generated_'+String(i+1).padStart(2,'0'));
    function createGeneratedWorldEvent(profile,index){
      const [title,location,phenomenon,lesson]=profile;
      return {chapter:'เหตุการณ์สุ่มระหว่างทาง • ปรากฏการณ์บนท้องฟ้า',badge:'🌠 เหตุการณ์ '+String(index+5).padStart(2,'0')+'/150',title,location,mood:'"'+lesson+'..."',hint:'ปรากฏการณ์นี้ชวนให้มูน่าทบทวน '+lesson,hintDetail:lesson,paragraphs:[phenomenon+' มูน่าหยุดมองปรากฏการณ์ตรงหน้า แสงและเงาค่อยๆ เปลี่ยนรูปร่างราวกับกำลังส่งสารบางอย่าง','เข็มทิศดาราสั่นเบาๆ ราวกับชวนให้เลือกว่าจะตอบสนองต่อสิ่งที่พบอย่างไร'],choices:[
        {label:'สังเกตปรากฏการณ์อย่างมีสติ แล้วหาความหมายด้วยปัญญาโหร',effects:{wisdom:2,awareness:2,starlight:1},log:'มูน่ามองเห็นรายละเอียดและความเชื่อมโยงใหม่จาก '+title},
        {label:'เปิดใจรับความรู้สึกที่เกิดขึ้นโดยไม่รีบตัดสิน',effects:{empathy:2,spirit:10,awareness:1},log:'บรรยากาศรอบตัวอ่อนโยนขึ้น มูน่าได้พักใจท่ามกลาง '+title},
        {label:'ทดลองเข้าใกล้ปรากฏการณ์ด้วยความกล้าและระมัดระวัง',effects:{courage:2,starlight:2,spirit:-3,awareness:1},log:'มูน่าได้เรียนรู้จากการลงมือสำรวจ '+title},
        {label:'บันทึกสิ่งที่เห็นและเชื่อมโยงกับประสบการณ์ที่ผ่านมา',effects:{wisdom:1,empathy:1,spirit:5,awareness:2},log:'บันทึกของมูน่าช่วยให้เข้าใจ '+lesson+' ลึกซึ้งขึ้น'}
      ]};
    }
    GENERATED_WORLD_EVENT_CATALOG.forEach((profile,index)=>{RANDOM_WORLD_EVENTS[GENERATED_WORLD_EVENT_IDS[index]]=createGeneratedWorldEvent(profile,index);});

    // เงื่อนไขล็อกใช้เฉพาะ 10 ตัวละครและ 20 เหตุการณ์ที่คัดจากคลังเดิม
    // เริ่มบังคับใช้และแสดงเงื่อนไขหลังจบบทที่ 6 เท่านั้น
    function applySelectedRandomChoiceLocks(pool, count, kind) {
      Object.values(pool).forEach(scene => {
        if (scene && Array.isArray(scene.choices)) scene.choices.forEach(choice => { if (choice.requires) delete choice.requires; });
      });
      const ids = Object.keys(pool).slice(0, count);
      ids.forEach((id, index) => {
        const scene = pool[id];
        if (!scene || !Array.isArray(scene.choices) || scene.choices.length < 2) return;
        scene.choices.forEach(choice => { if (choice.requires) delete choice.requires; });
        const skillBranches = ['seer', 'elementalist', 'stargazer', 'shadowWalker'];
        scene.choices[0].requires = {
          stats: { wisdom: kind === 'character' ? 6 : 7 },
          skills: [skillBranches[index % skillBranches.length]]
        };
        scene.choices[1].requires = {
          stats: { empathy: kind === 'character' ? 6 : 7 }
        };
      });
      return ids;
    }
    const LOCKED_CHARACTER_IDS = applySelectedRandomChoiceLocks(RANDOM_ENCOUNTERS, 10, 'character');
    const LOCKED_EVENT_IDS = applySelectedRandomChoiceLocks(RANDOM_WORLD_EVENTS, 20, 'event');

    // 4. Game State (Saved in Local Storage per device)

    // Moon's Memory + Hidden Witness Memory + Lost Memory
    // This narrative layer is stored separately from the main game save.
    const MOON_MEMORY_KEY = 'moona_astrologer_rpg_moon_memory_v1';
    const LOST_MEMORY_KEY = 'moona_astrologer_rpg_lost_memory_v1';
    const MOON_MEMORY_CHARACTER_IDS = Array.from({ length: 10 }, (_, i) => 'enc_generated_' + String(i + 1).padStart(2, '0'));
    const LOST_MEMORY_MISSIONS = [
      { id: 'forgotten_voice', title: 'เสียงที่ไม่มีใครจำได้', threshold: 2, minClues: 2, hint: 'มีถ้อยคำบางคำที่ยังส่งผลต่อหัวใจ แม้ไม่มีใครจำได้ว่าใครเป็นคนพูด', completion: 'เสียงที่เคยเลือนหายกลับมาในรูปของความรู้สึกที่ยังจำได้ว่าเคยได้รับกำลังใจ' },
      { id: 'footprints_yesterday', title: 'รอยเท้าที่หายไป', threshold: 3, minClues: 3, hint: 'รอยทางที่เลือกเดินอาจเริ่มต้นจากเหตุผลเล็กกว่าที่เจ้าของเรื่องจำได้', completion: 'รอยเท้าแรกปรากฏชัดขึ้น เจ้าของเรื่องเริ่มเห็นว่าตนเลือกเส้นทางนี้เพราะอะไร' },
      { id: 'two_sides_memory', title: 'ความทรงจำสองด้าน', threshold: 3, minClues: 3, hint: 'ความทรงจำสองชุดอาจไม่ตรงกัน โดยที่ไม่มีฝ่ายใดจำเป็นต้องโกหก', completion: 'ความทรงจำสองด้านถูกวางเคียงกัน ความจริงจึงไม่จำเป็นต้องมีผู้ชนะหรือผู้แพ้' },
      { id: 'silent_witness', title: 'คนที่ยังจดจำ', threshold: 4, minClues: 3, hint: 'รายละเอียดบางอย่างยังคงอยู่ในโลก แม้เจ้าของเสียงจะไม่เอ่ยถึงมัน', completion: 'ร่องรอยจากผู้ที่ไม่เคยเอ่ยปากช่วยยืนยันว่า เหตุการณ์นั้นไม่ได้หายไปจากโลกจริงๆ' },
      { id: 'world_remembers', title: 'สิ่งที่โลกไม่เคยลืม', threshold: 5, minClues: 4, hint: 'เศษเสี้ยวจากหลายเส้นทางกำลังสะท้อนถึงเรื่องเดียวกัน', completion: 'เศษเสี้ยวจากหลายเส้นทางเชื่อมกันเป็นภาพใหญ่ ความทรงจำที่กลับมาจึงเปลี่ยนความเข้าใจต่อเรื่องราวทั้งหมด' }
    ];

    function loadMoonMemory() {
      try {
        const raw = localStorage.getItem(MOON_MEMORY_KEY);
        const parsed = raw ? JSON.parse(raw) : null;
        const data = parsed && typeof parsed === 'object' ? parsed : {};
        if (!data.characters || typeof data.characters !== 'object') data.characters = {};
        if (!Array.isArray(data.recordKeys)) data.recordKeys = [];
        if (!data.journey || typeof data.journey !== 'object') data.journey = {};
        if (!Array.isArray(data.journey.moments)) data.journey.moments = [];
        data.journey.moments = data.journey.moments.slice(-120);
        data.journey.moonaGrowthStage = Math.max(0, Math.min(4, Number(data.journey.moonaGrowthStage) || 0));
        MOON_MEMORY_CHARACTER_IDS.forEach(id => {
          const p = data.characters[id] && typeof data.characters[id] === 'object' ? data.characters[id] : {};
          data.characters[id] = {
            familiarity: Math.max(1, Math.min(5, Number(p.familiarity) || 1)),
            impression: Math.max(-10, Math.min(10, Number(p.impression) || 0)),
            latestMemory: typeof p.latestMemory === 'string' ? p.latestMemory : '',
            lastDialogueId: typeof p.lastDialogueId === 'string' ? p.lastDialogueId : '',
            recentDialogueIds: Array.isArray(p.recentDialogueIds) ? p.recentDialogueIds.slice(-4) : [],
            directMemories: Array.isArray(p.directMemories) ? p.directMemories : [],
            witnessMemories: Array.isArray(p.witnessMemories) ? p.witnessMemories : []
          };
        });
        return data;
      } catch (_) {
        const fresh = { characters: {}, recordKeys: [], journey: { moments: [], moonaGrowthStage: 0 } };
        MOON_MEMORY_CHARACTER_IDS.forEach(id => {
          fresh.characters[id] = { familiarity: 1, impression: 0, latestMemory: '', lastDialogueId: '', recentDialogueIds: [], directMemories: [], witnessMemories: [] };
        });
        return fresh;
      }
    }

    function saveMoonMemory(data) {
      try { localStorage.setItem(MOON_MEMORY_KEY, JSON.stringify(data)); } catch (_) {}
    }

    function loadLostMemory() {
      try {
        const raw = localStorage.getItem(LOST_MEMORY_KEY);
        const parsed = raw ? JSON.parse(raw) : null;
        const data = parsed && typeof parsed === 'object' ? parsed : {};
        if (!data.missions || typeof data.missions !== 'object') data.missions = {};
        if (!Array.isArray(data.witnessEvidence)) data.witnessEvidence = [];
        if (!Array.isArray(data.recordKeys)) data.recordKeys = [];
        if (!Array.isArray(data.completed)) data.completed = [];
        if (!data.runDiscovery || typeof data.runDiscovery !== 'object') data.runDiscovery = {};
        if (typeof data.pendingNarrative !== 'string') data.pendingNarrative = '';
        if (!Array.isArray(data.pendingNarratives)) data.pendingNarratives = data.pendingNarrative ? [data.pendingNarrative] : [];
        LOST_MEMORY_MISSIONS.forEach(m => {
          const q = data.missions[m.id] && typeof data.missions[m.id] === 'object' ? data.missions[m.id] : {};
          data.missions[m.id] = {
            status: ['undiscovered','in_progress','waiting_for_clue','completed'].includes(q.status) ? q.status : 'undiscovered',
            discoveredAtRun: Number(q.discoveredAtRun) || 0,
            clues: Array.isArray(q.clues) ? q.clues : [],
            lastProgressAt: Number(q.lastProgressAt) || 0,
            restorationStyle: typeof q.restorationStyle === 'string' ? q.restorationStyle : ''
          };
          if (data.completed.includes(m.id)) data.missions[m.id].status = 'completed';
        });
        return data;
      } catch (_) {
        const fresh = { missions: {}, witnessEvidence: [], recordKeys: [], completed: [], runDiscovery: {}, pendingNarrative: '', pendingNarratives: [] };
        LOST_MEMORY_MISSIONS.forEach(m => fresh.missions[m.id] = { status: 'undiscovered', discoveredAtRun: 0, clues: [], lastProgressAt: 0 });
        return fresh;
      }
    }

    function saveLostMemory(data) {
      try { localStorage.setItem(LOST_MEMORY_KEY, JSON.stringify(data)); } catch (_) {}
    }

    function getCurrentMemoryRunId() {
      return Math.max(1, Number(deviceProfile && deviceProfile.playCount) || 1);
    }

    function memoryActionTone(choice) {
      const e = choice && choice.effects ? choice.effects : {};
      if ((e.empathy || 0) > 0) return 'เมตตาและการรับฟัง';
      if ((e.courage || 0) > 0) return 'ความกล้าที่ลงมือ';
      if ((e.wisdom || 0) > 0) return 'ปัญญาในการมองรากเหตุ';
      return 'การอยู่กับสิ่งที่เกิดขึ้น';
    }

    function memoryEvidence(choice, scene) {
      const e = choice && choice.effects ? choice.effects : {};
      const element = e.wisdom > 0 ? 'ลม' : e.empathy > 0 ? 'น้ำ' : e.courage > 0 ? 'ไฟ' : 'ดิน';
      const behavior = e.empathy > 0 ? 'รับฟังอย่างอ่อนโยน' : e.courage > 0 ? 'กล้าก้าวผ่านความลังเล' : e.wisdom > 0 ? 'สำรวจต้นตอด้วยปัญญา' : 'เฝ้าสังเกตโดยไม่เร่งรัด';
      const phase = ['ข้างขึ้น','เต็มดวง','ข้างแรม','จันทร์ดับ'][Math.abs(Number(state.timePhase) || 0) % 4];
      const shadow = e.awareness > 0 || e.wisdom > 0 ? 'เงาที่เริ่มได้รับการยอมรับ' : 'ความรู้สึกที่ยังไม่มีชื่อ';
      return { element: element, behavior: behavior, timing: phase, shadow: shadow, tone: memoryActionTone(choice), location: scene && scene.location ? scene.location : '' };
    }

    function stableMemoryHash(value) {
      let h = 2166136261;
      const s = String(value || '');
      for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); }
      return h >>> 0;
    }

    function getHiddenWitnessIds(sceneId, scene) {
      // Hidden route-presence simulation: at most two of the ten may witness an event.
      const key = String(sceneId) + '|' + String(scene && scene.location || '');
      const hash = stableMemoryHash(key);
      if ((hash % 100) >= 38) return [];
      const count = 1 + ((hash >>> 5) % 2);
      const start = hash % MOON_MEMORY_CHARACTER_IDS.length;
      const result = [];
      for (let i = 0; i < MOON_MEMORY_CHARACTER_IDS.length && result.length < count; i++) {
        result.push(MOON_MEMORY_CHARACTER_IDS[(start + i * 3) % MOON_MEMORY_CHARACTER_IDS.length]);
      }
      return result;
    }

    function addWitnessMemory(sceneId, scene, choice) {
      const ids = getHiddenWitnessIds(sceneId, scene);
      if (!ids.length) return;
      const runId = getCurrentMemoryRunId();
      const key = 'witness:' + runId + ':' + sceneId;
      const moon = loadMoonMemory();
      const lost = loadLostMemory();
      if (moon.recordKeys.includes(key) || lost.recordKeys.includes(key)) return;
      const evidence = memoryEvidence(choice, scene);
      const action = String(choice && choice.log || choice && choice.label || 'การตัดสินใจของมูน่า').slice(0, 180);
      const newEvidence = [];
      ids.forEach(id => {
        const p = moon.characters[id];
        const profileIndex = Math.max(0, Number(id.replace('enc_generated_', '')) - 1);
        const profile = GENERATED_CHARACTER_CATALOG[profileIndex] || [];
        const dilemma = String(profile[2] || '');
        const lesson = String(profile[4] || 'การค่อยๆ เข้าใจตัวเอง');
        const perspective = evidence.tone.includes('เมตตา')
          ? 'มองผ่านประสบการณ์เรื่อง ' + lesson
          : evidence.tone.includes('กล้า')
            ? 'สะท้อนความลังเลเรื่อง ' + dilemma
            : evidence.tone.includes('ปัญญา')
              ? 'พยายามเข้าใจเหตุผลเบื้องหลัง ' + lesson
              : 'เชื่อมโยงเหตุการณ์กับ ' + dilemma;
        const record = { key: key + ':' + id, source: 'witness', sceneId: sceneId, action: action, evidence: evidence, interpretation: perspective, runId: runId, at: Date.now() };
        if (!p.witnessMemories.some(x => x.key === record.key)) {
          p.witnessMemories.push(record);
          p.witnessMemories = p.witnessMemories.slice(-24);
          const resonates = (evidence.tone.includes('เมตตา') && /ดูแล|ความไว้ใจ|ความสัมพันธ์|ยอมรับ/.test(lesson))
            || (evidence.tone.includes('กล้า') && /กลัว|ไม่กล้า|เปลี่ยน|เริ่ม/.test(dilemma + lesson))
            || (evidence.tone.includes('ปัญญา') && /สำรวจ|จัดลำดับ|แยก|เข้าใจ/.test(lesson));
          p.impression = Math.max(-10, Math.min(10, p.impression + (resonates ? 1 : 0)));
          newEvidence.push({ key: key + ':' + id, sceneId: sceneId, action: action, evidence: Object.assign({}, evidence, { perspective: perspective }), runId: runId, at: Date.now() });
        }
      });
      moon.recordKeys.push(key);
      moon.recordKeys = moon.recordKeys.slice(-500);
      saveMoonMemory(moon);
      if (!lost.recordKeys.includes(key)) {
        lost.recordKeys.push(key);
        newEvidence.forEach(item => lost.witnessEvidence.push(item));
        lost.witnessEvidence = lost.witnessEvidence.slice(-120);
        lost.recordKeys = lost.recordKeys.slice(-500);
        saveLostMemory(lost);
        newEvidence.forEach(item => advanceLostMemory(item.evidence));
      }
    }

    function recordDirectMoonMemory(sceneId, scene, choice) {
      if (!MOON_MEMORY_CHARACTER_IDS.includes(sceneId)) return;
      const moon = loadMoonMemory();
      const p = moon.characters[sceneId];
      const runId = getCurrentMemoryRunId();
      const key = 'direct:' + runId + ':' + sceneId;
      if (moon.recordKeys.includes(key)) return;
      const evidence = memoryEvidence(choice, scene);
      const text = String(choice && choice.log || choice && choice.label || 'มูน่าเลือกอยู่ข้างเขา').slice(0, 180);
      const profileIndex = Math.max(0, Number(sceneId.replace('enc_generated_', '')) - 1);
      const profile = GENERATED_CHARACTER_CATALOG[profileIndex] || [];
      const dilemma = String(profile[2] || '');
      const lesson = String(profile[4] || '');
      const resonates = (evidence.tone.includes('เมตตา') && /ดูแล|ความไว้ใจ|ความสัมพันธ์|ยอมรับ|บ้าน/.test(lesson))
        || (evidence.tone.includes('กล้า') && /กลัว|ไม่กล้า|เปลี่ยน|เริ่ม|ทิศทาง/.test(dilemma + lesson))
        || (evidence.tone.includes('ปัญญา') && /สำรวจ|จัดลำดับ|แยก|เข้าใจ|ความมั่นคง/.test(lesson));
      const delta = resonates ? 1 : -1;
      p.familiarity = Math.min(5, p.familiarity + 1);
      p.impression = Math.max(-10, Math.min(10, p.impression + delta));
      p.latestMemory = text;
      p.directMemories.push({ key: key, sceneId: sceneId, text: text, evidence: evidence, runId: runId, at: Date.now() });
      p.directMemories = p.directMemories.slice(-24);
      moon.recordKeys.push(key);
      moon.recordKeys = moon.recordKeys.slice(-500);
      saveMoonMemory(moon);
    }

    function recordNarrativeMemory(sceneId, scene, choice, isRandomEnc, isWorldEvent) {
      if (isRandomEnc && MOON_MEMORY_CHARACTER_IDS.includes(sceneId)) {
        recordDirectMoonMemory(sceneId, scene, choice);
      } else if (isRandomEnc) {
        addWitnessMemory(sceneId, scene, choice);
      }
    }

    function advanceLostMemory(evidence) {
      const data = loadLostMemory();
      const runId = getCurrentMemoryRunId();
      const evidenceKey = [evidence.element, evidence.behavior, evidence.timing, evidence.shadow, evidence.perspective || ''].join('|');
      LOST_MEMORY_MISSIONS.forEach(m => {
        const q = data.missions[m.id];
        if (q.status !== 'undiscovered' && q.status !== 'completed') {
          if (!q.clues.includes(evidenceKey)) q.clues.push(evidenceKey);
          const parts = q.clues.map(x => String(x).split('|'));
          const elements = new Set(parts.map(x => x[0]).filter(Boolean));
          const behaviors = new Set(parts.map(x => x[1]).filter(Boolean));
          const timings = new Set(parts.map(x => x[2]).filter(Boolean));
          const shadows = new Set(parts.map(x => x[3]).filter(Boolean));
          const perspectives = new Set(parts.map(x => x[4]).filter(Boolean));
          q.status = q.clues.length >= 2 ? 'in_progress' : 'waiting_for_clue';
          q.lastProgressAt = Date.now();
          let restored = q.clues.length >= (m.minClues || 3);
          if (m.id === 'forgotten_voice') restored = restored && behaviors.size >= 2;
          if (m.id === 'footprints_yesterday') restored = restored && elements.size >= 2;
          if (m.id === 'two_sides_memory') restored = restored && elements.size >= 2 && behaviors.size >= 2 && perspectives.size >= 2;
          if (m.id === 'silent_witness') restored = restored && timings.size >= 2;
          if (m.id === 'world_remembers') restored = restored && elements.size >= 3 && shadows.size >= 2;
          if (restored) {
            q.status = 'completed';
            q.restorationStyle = evidence.tone;
            if (!data.completed.includes(m.id)) data.completed.push(m.id);
            data.pendingNarratives.push(m.completion);
            data.pendingNarratives = data.pendingNarratives.slice(-10);
          }
        }
      });
      const foundThisRun = Number(data.runDiscovery[runId] || 0);
      const candidates = LOST_MEMORY_MISSIONS.filter(m => data.missions[m.id].status === 'undiscovered' && data.witnessEvidence.length >= m.threshold);
      if (foundThisRun < 2 && candidates.length && Math.random() < 0.52) {
        const picked = candidates[Math.floor(Math.random() * candidates.length)];
        const q = data.missions[picked.id];
        q.status = 'waiting_for_clue';
        q.discoveredAtRun = runId;
        data.runDiscovery[runId] = foundThisRun + 1;
        data.pendingNarratives.push('เข็มทิศดาราสั่นเบาๆ เมื่อธาตุ พฤติกรรม ฤกษ์ และเงาที่ซ่อนอยู่เริ่มสะท้อนถึงเรื่องราวที่ขาดหายไป: ' + picked.hint);
        data.pendingNarratives = data.pendingNarratives.slice(-10);
      }
      saveLostMemory(data);
    }

    function getMoonMemoryDialogue(sceneId) {
      const moon = loadMoonMemory();
      const p = moon.characters[sceneId];
      if (!p) return '';
      const direct = p.directMemories[p.directMemories.length - 1];
      const witness = p.witnessMemories[p.witnessMemories.length - 1];
      const index = Math.max(0, Number(String(sceneId).replace('enc_generated_', '')) - 1);
      const profile = GENERATED_CHARACTER_CATALOG[index] || [];
      const personalLesson = profile[4] || 'การค่อยๆ เข้าใจตัวเอง';
      if (direct && (!witness || Number(direct.at || 0) >= Number(witness.at || 0))) {
        if (p.impression < 0) {
          return 'เขายังระมัดระวังอยู่บ้าง แต่ก็จำได้ว่าครั้งก่อนมูน่าเลือก ' + (p.latestMemory || 'รับฟังเขา') + ' ความรู้สึกครั้งนั้นยังไม่จางหายไปทั้งหมด';
        }
        const lines = [
          'เขามองมูน่าอยู่นานกว่าครั้งก่อน ราวกับกำลังทบทวนว่าความรู้สึกคุ้นเคยนี้เริ่มต้นขึ้นเมื่อไร',
          '“ครั้งก่อนเธอไม่ได้รีบให้คำตอบ แต่ทำให้ฉันกล้าฟังตัวเองมากขึ้น”',
          'ท่าทีของเขาเปลี่ยนไปเล็กน้อย เหมือนบทสนทนาครั้งก่อนยังวางอยู่ตรงกลางระหว่างทั้งคู่'
        ];
        return p.familiarity >= 4 ? lines[1] : lines[(p.familiarity + p.directMemories.length) % lines.length];
      }
      if (witness) {
        if (witness.interpretation) return 'เขานิ่งไปเล็กน้อย ราวกับบางสิ่งที่เกิดขึ้นทำให้เขาหันกลับมามอง ' + witness.interpretation + ' อีกครั้ง โดยไม่อธิบายว่าความคิดนั้นมาจากไหน';
        const tone = witness.evidence && witness.evidence.tone ? witness.evidence.tone : '';
        if (tone.includes('เมตตา')) return '“บางทีการดูแลใครสักคนโดยไม่ตัดสิน อาจทำให้คนที่เฝ้ามองกลับมาคิดถึง ' + personalLesson + ' ของตัวเอง”';
        if (tone.includes('กล้า')) return 'เขามองไปยังเส้นทางข้างหน้า “การกล้าก้าวออกไปของใครบางคน ทำให้ฉันเริ่มทบทวนเรื่อง ' + personalLesson + '”';
        if (tone.includes('ปัญญา')) return '“บางครั้งการมองให้ลึกกว่าผิวหน้า ก็ทำให้เราเห็นเรื่อง ' + personalLesson + ' ในมุมที่ไม่เคยคิดมาก่อน”';
        return '“ฉันเริ่มเชื่อแล้วว่า สิ่งที่คนทำในช่วงเวลาหนึ่งอาจยังส่งผลต่อใครอีกคน แม้ไม่มีใครพูดถึงมัน”';
      }
      return '';
    }

    function consumeLostMemoryNarrative() {
      const data = loadLostMemory();
      if (!Array.isArray(data.pendingNarratives)) data.pendingNarratives = [];
      const line = data.pendingNarratives.shift() || data.pendingNarrative || '';
      data.pendingNarrative = '';
      saveLostMemory(data);
      return line;
    }

    const STORAGE_KEY = 'moona_astrologer_rpg_v1';
    const DEVICE_PROFILE_KEY = STORAGE_KEY + '_device_profile';
    const TUTORIAL_KEY = STORAGE_KEY + '_tutorial_done';
    const EVENT_HISTORY_KEY = STORAGE_KEY + '_event_history';

    function hasExistingGameRecord() {
      try {
        return Boolean(
          localStorage.getItem(STORAGE_KEY) ||
          localStorage.getItem(STORAGE_KEY + '_endings') ||
          localStorage.getItem(DEVICE_PROFILE_KEY) ||
          localStorage.getItem(TUTORIAL_KEY) ||
          localStorage.getItem(EVENT_HISTORY_KEY)
        );
      } catch (_) {
        return false;
      }
    }

    function loadEventHistory() {
      try {
        const raw = localStorage.getItem(EVENT_HISTORY_KEY);
        if (raw) {
          const parsed = JSON.parse(raw);
          return {
            seenEncounters: Array.isArray(parsed.seenEncounters) ? parsed.seenEncounters : [],
            seenWorldEvents: Array.isArray(parsed.seenWorldEvents) ? parsed.seenWorldEvents : []
          };
        }
      } catch (_) {}
      return { seenEncounters: [], seenWorldEvents: [] };
    }

    function saveEventHistory(history) {
      try {
        localStorage.setItem(EVENT_HISTORY_KEY, JSON.stringify(history));
      } catch (_) {}
    }

    function recordSeenEventInHistory(kind, id) {
      const history = loadEventHistory();
      const target = kind === 'world' ? history.seenWorldEvents : history.seenEncounters;
      if (!target.includes(id)) {
        target.push(id);
        saveEventHistory(history);
      }
    }

    function pickNonRepeatingEvent(kind, allIds, currentRoundSeen) {
      if (!Array.isArray(currentRoundSeen)) return null;
      const pool = allIds.filter(id => !currentRoundSeen.includes(id));
      if (pool.length === 0) return null;
      const picked = pool[Math.floor(Math.random() * pool.length)];
      recordSeenEventInHistory(kind, picked);
      return picked;
    }

    function isRandomCycleComplete() {
      const worldIds = Object.keys(RANDOM_WORLD_EVENTS);
      const encounterIds = Object.keys(RANDOM_ENCOUNTERS);
      return worldIds.length > 0 && encounterIds.length > 0 &&
        worldIds.every(id => state.seenWorldEvents.includes(id)) &&
        encounterIds.every(id => state.seenEncounters.includes(id));
    }

    const isFirstTimeDevice = !hasExistingGameRecord();

    function loadDeviceProfile() {
      try {
        const raw = localStorage.getItem(DEVICE_PROFILE_KEY);
        if (raw) {
          const parsed = JSON.parse(raw);
          if (parsed && typeof parsed.playCount === 'number' && typeof parsed.moonaLevel === 'number') {
            return parsed;
          }
        }
      } catch (_) {}
      const initProfile = { playCount: 1, moonaLevel: 1 };
      saveDeviceProfile(initProfile);
      return initProfile;
    }

    function saveDeviceProfile(profile) {
      try {
        localStorage.setItem(DEVICE_PROFILE_KEY, JSON.stringify(profile));
      } catch (_) {}
    }

    function incrementDevicePlayCount() {
      const profile = loadDeviceProfile();
      profile.playCount = (profile.playCount || 1) + 1;
      profile.moonaLevel = profile.playCount;
      saveDeviceProfile(profile);
      return profile;
    }

    function getDeviceSelfLevelTitle(lv) {
      if (lv >= 8) return 'เดินทางร่วมกันมาไกล';
      if (lv >= 5) return 'เชื่อมโยงประสบการณ์ได้มากขึ้น';
      if (lv === 4) return 'เริ่มเห็นความเปลี่ยนแปลง';
      if (lv === 3) return 'เริ่มรู้จักโลกของมูน่า';
      if (lv === 2) return 'เริ่มสะสมความทรงจำ';
      return 'เริ่มต้นการเดินทางร่วมกัน';
    }

    let deviceProfile = loadDeviceProfile();

    function loadUnlockedEndings() {
      try {
        const raw = localStorage.getItem(STORAGE_KEY + '_endings');
        return raw ? JSON.parse(raw) : [];
      } catch (_) {
        return [];
      }
    }

    function saveUnlockedEndings(list) {
      try {
        localStorage.setItem(STORAGE_KEY + '_endings', JSON.stringify(list));
      } catch (_) {}
    }


function localDateKey(date=new Date()){const y=date.getFullYear(),m=String(date.getMonth()+1).padStart(2,'0'),d=String(date.getDate()).padStart(2,'0');return y+'-'+m+'-'+d;}
function dateKeyOffset(key,offset){const d=new Date(key+'T12:00:00');d.setDate(d.getDate()+offset);return localDateKey(d);}
function sceneChapterNumber(sceneId){const scene=SCENES[sceneId];if(!scene)return 0;const m=String(scene.chapter||'').match(/บทที่\s*(\d+)/);return m?Number(m[1]):0;}
function addCharacterExp(amount,reason){const gain=Math.max(0,Math.floor(Number(amount)||0));if(!gain)return;state.characterExp=(state.characterExp||0)+gain;let leveled=false;while(state.characterExp>=100+((state.characterLevel||1)-1)*50){state.characterExp-=100+((state.characterLevel||1)-1)*50;state.characterLevel=(state.characterLevel||1)+1;leveled=true;if(state.characterLevel%2===0){const a=astroData();a.bonusPoints=(a.bonusPoints||0)+1;state.logs.push({type:'system',text:'เลื่อนระดับตัวละคร! ได้รับ Skill Point พิเศษ 1 แต้ม'});}}state.logs.push({type:'system',text:'ได้รับประสบการณ์จากการเดินทาง'+(reason?' • '+reason:'')});showToast(leveled?'มูน่าเติบโตขึ้นอีกระดับแล้ว':'ได้รับประสบการณ์จากการเดินทาง');}


const SIDE_QUEST_TEMPLATES = [
  { type: 'event', title: 'ตามรอยเหตุการณ์ลึกลับ', detail: 'ตัดสินใจในเหตุการณ์สุ่มให้ครบ 2 ครั้ง', target: 2 },
  { type: 'decision', title: 'บันทึกการตัดสินใจ', detail: 'เลือกเส้นทางระหว่างการเดินทางให้ครบ 4 ครั้ง', target: 4 },
  { type: 'item', title: 'รวบรวมสิ่งของจากการเดินทาง', detail: 'ได้รับไอเทมจากเหตุการณ์ให้ครบ 2 ชิ้น', target: 2 }
];
function getQuestChapter() {
  return state.chapter6Completed
    ? Math.max(7, Number(state.journeyChapterNumber) || 7)
    : Math.max(1, Number(state.activeStoryChapter) || sceneChapterNumber(state.sceneId) || 1);
}
function ensureSideQuests() {
  const chapter = getQuestChapter();
  if (!state.sideQuests || Number(state.sideQuests.chapter) !== chapter || !Array.isArray(state.sideQuests.missions)) {
    if (state.sideQuests && Array.isArray(state.sideQuests.missions)) {
      if (!Array.isArray(state.sideQuestHistory)) state.sideQuestHistory = [];
      state.sideQuestHistory.push({
        chapter: state.sideQuests.chapter,
        completed: state.sideQuests.missions.filter(m => m.completed).length,
        total: state.sideQuests.missions.length
      });
      state.sideQuestHistory = state.sideQuestHistory.slice(-30);
    }
    state.sideQuests = {
      chapter,
      missions: SIDE_QUEST_TEMPLATES.map((template, index) => ({
        id: 'chapter_' + chapter + '_side_' + index,
        type: template.type,
        title: template.title,
        detail: template.detail,
        target: template.target,
        progress: 0,
        completed: false,
        rewardMoon: 15 + chapter * 5,
        rewardExp: 30 + chapter * 10
      }))
    };
    saveState();
  }
  return state.sideQuests;
}
function completeSideQuest(mission) {
  if (!mission || mission.completed) return;
  mission.progress = mission.target;
  mission.completed = true;
  const moon = Math.max(0, Math.floor(Number(mission.rewardMoon) || 0));
  state.moonBalance = Math.max(0, Number(state.moonBalance) || 0) + moon;
  addCharacterExp(mission.rewardExp, 'ภารกิจเสริม: ' + mission.title);
  state.logs.push({ type: 'system', text: 'ภารกิจเสริมสำเร็จ: ' + mission.title + ' • Moon +' + moon + ' • EXP +' + mission.rewardExp });
  showToast('ภารกิจสำเร็จ! Moon +' + moon + ' • EXP +' + mission.rewardExp);
}
function progressSideQuests(type, amount = 1) {
  const board = ensureSideQuests();
  let changed = false;
  board.missions.forEach(mission => {
    if (mission.type !== type || mission.completed) return;
    mission.progress = Math.min(mission.target, (Number(mission.progress) || 0) + amount);
    changed = true;
    if (mission.progress >= mission.target) completeSideQuest(mission);
  });
  if (changed) saveState();
}
function renderSideQuestBoard() {
  const board = ensureSideQuests();
  const missions = board.missions.map(mission => {
    const pct = Math.min(100, Math.round((mission.progress / mission.target) * 100));
    return '<div class="rounded-lg border ' + (mission.completed ? 'border-emerald-300/30 bg-emerald-400/5' : 'border-indigo-300/20 bg-slate-950/50') + ' p-2.5">' +
      '<div class="flex items-start justify-between gap-2"><b class="text-[11px] text-indigo-50">' + mission.title + '</b><span class="text-[9px] ' + (mission.completed ? 'text-emerald-200' : 'text-amber-200') + '">' + (mission.completed ? 'สำเร็จแล้ว' : mission.progress + '/' + mission.target) + '</span></div>' +
      '<p class="mt-1 text-[10px] text-indigo-200/70">' + mission.detail + '</p>' +
      '<div class="mt-2 h-1.5 overflow-hidden rounded-full bg-slate-800"><div class="h-full rounded-full ' + (mission.completed ? 'bg-emerald-300' : 'bg-fuchsia-300') + '" style="width:' + pct + '%"></div></div>' +
      '<p class="mt-1.5 text-[9px] text-amber-100/80">รางวัล: Moon ' + mission.rewardMoon + ' • EXP ' + mission.rewardExp + '</p></div>';
  }).join('');
  return '<section class="mt-4 rounded-xl border border-amber-300/25 bg-amber-950/20 p-3"><div class="mb-2 flex items-center justify-between gap-2"><b class="text-xs text-amber-200">ภารกิจเสริม • บทที่ ' + board.chapter + '</b><span class="text-[9px] text-indigo-200/70">ไม่บังคับ • รับรางวัลอัตโนมัติ</span></div><div class="space-y-2">' + missions + '</div></section>';
}

function grantStreakMilestoneReward() {
  const milestones = [1, 3, 5, 7, 14, 30];
  const streak = Number(state.loginStreak || 0);
  if (!milestones.includes(streak)) return;
  if (!Array.isArray(state.streakRewardClaims)) state.streakRewardClaims = [];
  const claimKey = String(state.streakCycleId || 1) + ':' + streak;
  if (state.streakRewardClaims.includes(claimKey)) return;
  state.streakRewardClaims.push(claimKey);
  const rewards = {
    1: { exp: 30, message: 'รางวัล Streak 1 วัน: EXP +30' },
    3: { exp: 60, item: 'tea', message: 'รางวัล Streak 3 วัน: EXP +60 และชาดอกจันทร์' },
    5: { exp: 90, sp: 1, message: 'รางวัล Streak 5 วัน: EXP +90 และ Skill Point +1' },
    7: { item: 'lantern_charm', message: 'รางวัล Streak 7 วัน: เครื่องรางโคมแสง' },
    14: { exp: 180, sp: 2, item: 'mirror_shard', message: 'รางวัล Streak 14 วัน: EXP +180, Skill Point +2 และเศษกระจก' },
    30: { exp: 350, sp: 4, item: 'mirror_shard', message: 'รางวัล Streak 30 วัน: EXP +350, Skill Point +4 และเศษกระจกดารา' }
  };
  const reward = rewards[streak];
  if (reward.exp) addCharacterExp(reward.exp, 'รางวัลเล่นต่อเนื่อง ' + streak + ' วัน');
  if (reward.sp) {
    const a = astroData();
    a.bonusPoints = (a.bonusPoints || 0) + reward.sp;
  }
  if (reward.item) addInventoryItem(reward.item);
  state.logs.push({ type: 'system', text: '🎁 ' + reward.message });
  showToast(reward.message);
}

const MOONA_FOOD_DB={carrot:{name:'แครอทสด',price:12,hunger:30},moonberry:{name:'เบอร์รีจันทร์',price:20,hunger:45},clover_cake:{name:'เค้กโคลเวอร์',price:28,hunger:65}};
function hungerChallengePenalty(){const h=Math.max(0,Math.min(100,Number(state.hunger)||0));return h<=0?3:h<=25?2:h<=50?1:0;}
function renderHunger(){const h=Math.max(0,Math.min(100,Number(state.hunger)||0)),t=document.getElementById('stat-hunger-text'),b=document.getElementById('stat-hunger-bar'),shop=document.getElementById('moona-food-shop');if(t)t.textContent=h+' / 100';if(b){b.style.width=h+'%';b.className='h-full transition-all duration-300 '+(h<=25?'bg-gradient-to-r from-rose-600 to-red-400':h<=50?'bg-gradient-to-r from-amber-500 to-yellow-300':'bg-gradient-to-r from-emerald-500 to-lime-300');}if(!shop)return;shop.innerHTML=Object.entries(MOONA_FOOD_DB).map(([id,f])=>{const n=Math.max(0,Number(state.foodInventory?.[id])||0);return '<div class="flex items-center gap-2 rounded-lg border border-white/10 bg-slate-950/45 p-2"><div class="min-w-0 flex-1"><b class="block text-[11px] text-amber-100">'+f.name+'</b><small class="text-[10px] text-indigo-200/65">+'+f.hunger+' ความอิ่ม • มี '+n+' ชิ้น</small></div><button type="button" data-food-buy="'+id+'" class="rounded-lg bg-amber-400/15 border border-amber-300/30 px-2 py-1 text-[10px] font-bold text-amber-100">ซื้อ '+f.price+' Moon</button><button type="button" data-food-feed="'+id+'" '+(n<1||h>=100?'disabled':'')+' class="rounded-lg px-2 py-1 text-[10px] font-bold '+(n>0&&h<100?'bg-emerald-400/15 border border-emerald-300/30 text-emerald-100':'bg-slate-800 text-slate-500')+'">ป้อน</button></div>';}).join('');shop.querySelectorAll('[data-food-buy]').forEach(x=>x.addEventListener('click',()=>buyMoonaFood(x.dataset.foodBuy)));shop.querySelectorAll('[data-food-feed]').forEach(x=>x.addEventListener('click',()=>feedMoona(x.dataset.foodFeed)));}
function buyMoonaFood(id){const f=MOONA_FOOD_DB[id];if(!f)return;if((Number(state.moonBalance)||0)<f.price){AudioEngine.warn();showToast('Moon ยังไม่พอซื้ออาหารให้มูน่า');return;}state.moonBalance-=f.price;if(!state.foodInventory||typeof state.foodInventory!=='object')state.foodInventory={};state.foodInventory[id]=(Number(state.foodInventory[id])||0)+1;state.logs.push({type:'system',text:'ซื้อ'+f.name+' ให้มูน่าแล้ว'});saveState();renderAll();showToast('ซื้อ'+f.name+' ให้มูน่าแล้ว');}
function feedMoona(id){const f=MOONA_FOOD_DB[id];if(!f||!state.foodInventory||Number(state.foodInventory[id])<1)return;if((Number(state.hunger)||0)>=100){showToast('มูน่าอิ่มเต็มที่แล้ว');return;}state.foodInventory[id]-=1;state.hunger=Math.min(100,(Number(state.hunger)||0)+f.hunger);state.logs.push({type:'system',text:'มูน่ากิน'+f.name+' แล้วดูสดใสขึ้น'});saveState();renderAll();showToast('มูน่าอิ่มขึ้นแล้ว');}

function markChapterCompleted() {
  state.hunger = Math.max(0, Number(state.hunger ?? 100) - 12);
  state.totalChaptersCompleted = Math.max(0, Number(state.totalChaptersCompleted) || 0) + 1;
  if (!Array.isArray(state.oracleFragmentMilestones)) state.oracleFragmentMilestones = [];
  const completedMilestone = Math.floor(state.totalChaptersCompleted / 6);
  if (state.totalChaptersCompleted % 6 === 0 && completedMilestone > 0 && !state.oracleFragmentMilestones.includes(completedMilestone)) {
    state.oracleFragmentMilestones.push(completedMilestone);
    addInventoryItem('oracle_text_fragment');
    state.logs.push({ type: 'system', text: '📜 มูน่าจบบทที่ ' + state.totalChaptersCompleted + ' แล้ว ได้รับเศษชิ้นส่วนตำราโหร 1 ชิ้น!' });
    showToast('รางวัลพิเศษ: เศษชิ้นส่วนตำราโหร');
  }
  const today = localDateKey();
  state.chaptersPlayedToday = (state.chaptersPlayedToday || 0) + 1;
  if (state.lastCompletedDate !== today) {
    const yesterday = dateKeyOffset(today, -1);
    if (state.lastCompletedDate === yesterday) {
      state.loginStreak = (state.loginStreak || 0) + 1;
    } else {
      if (state.lastCompletedDate && state.lastCompletedDate !== today) {
        state.streakCycleId = (state.streakCycleId || 0) + 1;
      } else if (!state.streakCycleId) {
        state.streakCycleId = 1;
      }
      state.loginStreak = 1;
    }
    state.lastCompletedDate = today;
    grantStreakMilestoneReward();
  }
  saveState();
  return state.chaptersPlayedToday >= 2;
}
function makeUniqueJourneyChapterTitle() {
  const parts = Array.isArray(state.chapterTitleParts) ? state.chapterTitleParts : [];
  const eventPart = parts.length ? parts[parts.length - 1].event : 'เส้นทางแห่งดวงดาว';
  const answerPart = parts.length ? parts[parts.length - 1].answer : 'การเรียนรู้ที่เลือกด้วยตัวเอง';
  const cleanAnswer = String(answerPart).split(':')[0].replace(/[“”"']/g, '').trim().slice(0, 42);
  const chapterNo = state.journeyChapterNumber || 7;
  let title = 'บทที่ ' + chapterNo + ' • ' + eventPart + ' — ' + cleanAnswer;
  const used = Array.isArray(state.usedChapterTitles) ? state.usedChapterTitles : [];
  let suffix = 2;
  while (used.includes(title)) {
    title = 'บทที่ ' + chapterNo + ' • ' + eventPart + ' — ' + cleanAnswer + ' (' + suffix++ + ')';
  }
  used.push(title);
  state.usedChapterTitles = used;
  return title;
}

const MERCHANT_ITEM_RULES = {
  tea: { buy: 18, sell: 9, prophecy: { empathy: 2, awareness: 1 }, challenge: -1 },
  stardust: { buy: 22, sell: 11, prophecy: { wisdom: 2 }, challenge: 1 },
  honey_bun: { buy: 20, sell: 10, prophecy: { spirit: 1, empathy: 1 }, challenge: -1 },
  lantern_charm: { buy: 38, sell: 19, prophecy: { courage: 2, awareness: 1 }, challenge: 1 },
  mirror_shard: { buy: 42, sell: 21, prophecy: { wisdom: 1, awareness: 2 }, challenge: 2 }
};
const MERCHANT_SCENE = {
  chapter: 'เหตุการณ์พิเศษระหว่างทาง', badge: 'พ่อค้าพเนจร',
  title: 'ร้านค้าริมทางใต้แสงจันทร์', location: 'จุดพักที่ไม่ปรากฏบนแผนที่',
  mood: 'พ่อค้าพเนจรกำลังจัดเรียงสินค้าบนผ้ากำมะหยี่เก่า',
  hint: 'บางสิ่งมีค่ามากกว่าราคาที่เขียนไว้',
  paragraphs: [
    'ระหว่างทาง มูน่าพบเซเลส วาล์น พ่อค้าข้ามดาราผู้สวมหน้ากากลายจันทร์ เขาทักทายราวกับรู้จักมูน่ามานาน',
    '“เลือกดูได้ตามสบาย นักเดินทาง... ของบางชิ้นอาจเหมาะกับเจ้า มากกว่าที่เจ้าคิด”'
  ], choices: []
};
function getShopChapter() {
  return state.chapter6Completed ? Math.max(7, Number(state.journeyChapterNumber) || 7) : Math.max(1, Number(state.activeStoryChapter) || sceneChapterNumber(state.sceneId) || 1);
}
function randomMerchantInterval() {
  return 4 + Math.floor(Math.random() * 3);
}
function makeMerchantVisit(nextScene) {
  const chapter = getShopChapter();
  const stock = Object.keys(MERCHANT_ITEM_RULES).slice().sort(() => Math.random() - 0.5).slice(0, 3);
  state.merchantStock = stock;
  state.merchantReturnScene = nextScene || 'journey_loop_start';
  state.merchantVisits = (Number(state.merchantVisits) || 0) + 1;
  state.merchantLastChapter = chapter;
  state.merchantNextChapter = chapter + randomMerchantInterval();
  state.sceneId = 'merchant_stall';
  saveState();
}
function buildMerchantScene() {
  const choices = (Array.isArray(state.merchantStock) ? state.merchantStock : []).map(itemId => {
    const item = ITEMS_DB[itemId], rule = MERCHANT_ITEM_RULES[itemId];
    if (!item || !rule || (!item.stackable && state.inventory.includes(itemId))) return null;
    return { label: 'ซื้อ ' + item.name + ' • ' + rule.buy + ' Moon', merchantTrade: { action: 'buy', itemId } };
  }).filter(Boolean);
  [...new Set(state.inventory || [])].filter(id => MERCHANT_ITEM_RULES[id]).forEach(itemId => {
    const item = ITEMS_DB[itemId], rule = MERCHANT_ITEM_RULES[itemId];
    choices.push({ label: 'ขาย ' + item.name + ' • รับ ' + rule.sell + ' Moon', merchantTrade: { action: 'sell', itemId } });
  });
  choices.push({ label: 'กล่าวลาและออกเดินทางต่อ', merchantTrade: { action: 'leave' } });
  return { ...MERCHANT_SCENE, choices };
}
function applyMerchantInfluence(itemId, action) {
  const rule = MERCHANT_ITEM_RULES[itemId];
  if (!rule) return;
  if (!state.shopProphecyBias || typeof state.shopProphecyBias !== 'object') state.shopProphecyBias = { wisdom: 0, empathy: 0, courage: 0, awareness: 0, spirit: 0 };
  const direction = action === 'buy' ? 1 : -1;
  Object.entries(rule.prophecy || {}).forEach(([key, value]) => {
    state.shopProphecyBias[key] = Math.max(-8, Math.min(8, (Number(state.shopProphecyBias[key]) || 0) + direction * value));
  });
  state.challengeShift = Math.max(-3, Math.min(3, (Number(state.challengeShift) || 0) + direction * rule.challenge));
}
function removeInventoryItem(itemId) {
  const index = (state.inventory || []).indexOf(itemId);
  if (index < 0) return false;
  state.inventory.splice(index, 1);
  return true;
}
function handleMerchantTrade(choice) {
  const trade = choice && choice.merchantTrade;
  if (!trade) return false;
  if (trade.action === 'leave') {
    state.sceneId = state.merchantReturnScene || 'journey_loop_start';
    state.merchantReturnScene = null; state.merchantStock = [];
    saveState(); renderAll(); return true;
  }
  const item = ITEMS_DB[trade.itemId], rule = MERCHANT_ITEM_RULES[trade.itemId];
  if (!item || !rule) return true;
  if (trade.action === 'buy') {
    if ((Number(state.moonBalance) || 0) < rule.buy) { AudioEngine.warn(); showToast('Moon ยังไม่พอสำหรับการแลกเปลี่ยนครั้งนี้'); return true; }
    if (!item.stackable && state.inventory.includes(trade.itemId)) { showToast('มูน่ามีสิ่งนี้อยู่แล้ว'); return true; }
    state.moonBalance -= rule.buy;
    addInventoryItem(trade.itemId); applyMerchantInfluence(trade.itemId, 'buy');
    state.logs.push({ type: 'system', text: 'มูน่าแลกเปลี่ยน ' + item.name + ' กับพ่อค้าพเนจร' });
    showToast('แลกเปลี่ยนสำเร็จ');
  } else if (trade.action === 'sell') {
    if (!removeInventoryItem(trade.itemId)) return true;
    state.moonBalance = Math.max(0, Number(state.moonBalance) || 0) + rule.sell;
    applyMerchantInfluence(trade.itemId, 'sell');
    state.logs.push({ type: 'system', text: 'มูน่าแลกเปลี่ยนสิ่งของหนึ่งชิ้นกับพ่อค้าพเนจร' });
    showToast('แลกเปลี่ยนสำเร็จ');
  }
  saveState(); renderAll(); return true;
}

function queueNextRandomEncounter(nextScene) {
  if (isRandomCycleComplete()) {
    state.sceneId = 'elder_truth_finale';
    state.pendingNextScene = null;
    state.logs.push({ type: 'system', text: 'ค้นพบตัวละครครบ 150 ตัวและเหตุการณ์ครบ 150 รายการแล้ว ปู่โหรากำลังรออยู่ที่หอดูดาว' });
    return;
  }
  const candidates = [];
  const chapterNow = getShopChapter();
  const merchantDueChapter = Math.max(1, Number(state.merchantNextChapter) || (Number(state.merchantLastChapter || 0) + randomMerchantInterval()));
  const shopEligible = chapterNow >= merchantDueChapter && Number(state.merchantLastChapter || 0) !== chapterNow;
  if (shopEligible) { makeMerchantVisit(nextScene); return; }
  Object.keys(RANDOM_ENCOUNTERS).forEach(id => {
    if (!(state.seenEncounters || []).includes(id)) candidates.push({ kind: 'encounter', id });
  });
  Object.keys(RANDOM_WORLD_EVENTS).forEach(id => {
    if (!(state.seenWorldEvents || []).includes(id)) candidates.push({ kind: 'world', id });
  });
  if (!candidates.length) {
    state.sceneId = 'elder_truth_finale';
    state.pendingNextScene = null;
    return;
  }
  const picked = candidates[Math.floor(Math.random() * candidates.length)];
  if (picked.kind === 'encounter') {
    state.seenEncounters.push(picked.id);
    recordSeenEventInHistory('encounter', picked.id);
  } else {
    state.seenWorldEvents.push(picked.id);
    recordSeenEventInHistory('world', picked.id);
  }
  state.pendingNextScene = nextScene;
  state.sceneId = picked.id;
}
function refreshDailyProgress() {
  const today = localDateKey();
  if (state.dailyQuotaDate !== today) {
    state.dailyQuotaDate = today;
    state.chaptersPlayedToday = 0;
    if (state.sceneId === 'daily_rest' && state.dailyLockedNextScene) {
      const resume = state.dailyLockedNextScene;
      state.dailyLockedNextScene = null;
      if (resume === 'journey_loop_start') queueNextRandomEncounter('journey_loop_start');
      else state.sceneId = resume;
    }
    saveState();
  }
}
function advanceToMainScene(nextId) {
  const nextChapter = sceneChapterNumber(nextId);
  const currentChapter = Number(state.activeStoryChapter || 0);
  if (nextChapter && nextChapter > currentChapter) {
    if (currentChapter > 0) {
      const dailyFull = markChapterCompleted();
      if (dailyFull) {
        state.activeStoryChapter = nextChapter;
        state.dailyCurrentChapter = nextChapter;
        state.randomFindsInChapter = 0;
        state.dailyLockedNextScene = nextId;
        state.sceneId = 'daily_rest';
        showToast('วันนี้จบบทครบ 2 บทแล้ว • กลับมาเล่นต่อพรุ่งนี้');
        return;
      }
    }
    state.activeStoryChapter = nextChapter;
    state.dailyCurrentChapter = nextChapter;
    state.randomFindsInChapter = 0;
    state.chapterTitleParts = [];
  }
  state.sceneId = nextId;
}


    function createInitialState() {
      return {
        sceneId: 'prologue_1',
        timePhase: 0,
        spirit: 100,
        maxSpirit: 100,
        starlight: 5,
        maxStarlight: 10,
        wisdom: 5,
        empathy: 5,
        courage: 5,
        inventory: ['astrolabe', 'stardust'],
        totalChaptersCompleted: 0,
        oracleFragmentMilestones: [],
        truths: [],
        healingKeywords: [],
        episodeAnalyses: [],
        seenEncounters: [],
        seenWorldEvents: [],
        reflections: [],
        pendingNextScene: null,
        pendingRandomCycleKind: null,
        stepsTraveled: 0,
        selfAwareness: 1,
        characterExp: 0, characterLevel: 1, moonBalance: 0, shopProphecyBias: { wisdom: 0, empathy: 0, courage: 0, awareness: 0, spirit: 0 }, challengeShift: 0, hunger: 100, foodInventory: { carrot: 1, moonberry: 0, clover_cake: 0 }, merchantVisits: 0, merchantLastChapter: 0, merchantNextChapter: 4 + Math.floor(Math.random() * 3), merchantStock: [], merchantReturnScene: null, sideQuests: null, sideQuestHistory: [], mysteryReveals: {},
        dailyQuotaDate: localDateKey(), chaptersPlayedToday: 0, dailyCurrentChapter: 0,
        dailyLockedNextScene: null, lastPlayedDate: null, loginStreak: 0,
        lastCompletedDate: null, streakCycleId: 0, streakRewardClaims: [],
        randomFindsInChapter: 0, activeStoryChapter: 0, chapter6Completed: false,
        journeyChapterNumber: 7, currentChapterTitle: '', chapterTitleParts: [], usedChapterTitles: [],
        unlockedMilestones: [],
        usedAstrolabeCount: 0,
        usedItemsCount: 0,
        logs: [
          {
            type: 'system',
            text: 'เริ่มเกม! มูน่าเพิ่งเปิดประตูออกจากหอดูดาวเนินจันทร์เสี้ยว พร้อมลุยเควสต์แรก...'
          }
        ],
        ended: null,
        unlockedEndings: loadUnlockedEndings()
      };
    }

    function saveState() {
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
      } catch (_) {}
    }

    function loadState() {
      try {
        const raw = localStorage.getItem(STORAGE_KEY);
        if (!raw) return createInitialState();
        const parsed = JSON.parse(raw);
        if (!parsed || !parsed.sceneId) return createInitialState();
        if (!Array.isArray(parsed.seenEncounters)) parsed.seenEncounters = [];
        if (!Array.isArray(parsed.seenWorldEvents)) parsed.seenWorldEvents = [];

        if (!Array.isArray(parsed.reflections)) parsed.reflections = [];
        if (!Array.isArray(parsed.healingKeywords)) parsed.healingKeywords = [];
        if (!Array.isArray(parsed.episodeAnalyses)) parsed.episodeAnalyses = [];
        if (parsed.pendingNextScene === undefined) parsed.pendingNextScene = null;
        if (parsed.pendingRandomCycleKind === undefined) parsed.pendingRandomCycleKind = null;
        if (typeof parsed.timePhase !== 'number') parsed.timePhase = 0;
        if (typeof parsed.stepsTraveled !== 'number') parsed.stepsTraveled = 0;
        if (typeof parsed.selfAwareness !== 'number' || parsed.selfAwareness > 10) parsed.selfAwareness = 1;
        if (parsed.maxStarlight !== 10) { parsed.maxStarlight = 10; parsed.starlight = Math.min(10, parsed.starlight > 10 ? 5 : parsed.starlight); }
        if (!Array.isArray(parsed.unlockedMilestones)) parsed.unlockedMilestones = [];
        if (typeof parsed.usedAstrolabeCount !== 'number') parsed.usedAstrolabeCount = 0;
        if (typeof parsed.usedItemsCount !== 'number') parsed.usedItemsCount = 0;
        if (typeof parsed.characterExp !== 'number') parsed.characterExp = 0;
        if (typeof parsed.characterLevel !== 'number') parsed.characterLevel = 1;
        if (typeof parsed.moonBalance !== 'number' || !Number.isFinite(parsed.moonBalance)) parsed.moonBalance = 0;
        if (!parsed.shopProphecyBias || typeof parsed.shopProphecyBias !== 'object') parsed.shopProphecyBias = { wisdom: 0, empathy: 0, courage: 0, awareness: 0, spirit: 0 };
        if (typeof parsed.challengeShift !== 'number') parsed.challengeShift = 0;
        if (typeof parsed.hunger !== 'number' || !Number.isFinite(parsed.hunger)) parsed.hunger = 100;
        parsed.hunger = Math.max(0, Math.min(100, parsed.hunger));
        if (!parsed.foodInventory || typeof parsed.foodInventory !== 'object' || Array.isArray(parsed.foodInventory)) parsed.foodInventory = { carrot: 1, moonberry: 0, clover_cake: 0 };
        ['carrot', 'moonberry', 'clover_cake'].forEach(id => { parsed.foodInventory[id] = Math.max(0, Math.floor(Number(parsed.foodInventory[id]) || 0)); });
        if (typeof parsed.merchantVisits !== 'number') parsed.merchantVisits = 0;
        if (typeof parsed.merchantLastChapter !== 'number') parsed.merchantLastChapter = 0;
        if (typeof parsed.merchantNextChapter !== 'number' || parsed.merchantNextChapter < 1) {
          const savedChapter = parsed.chapter6Completed ? Math.max(7, Number(parsed.journeyChapterNumber) || 7) : Math.max(1, Number(parsed.activeStoryChapter) || 1);
          const intervalBase = parsed.merchantLastChapter > 0 ? parsed.merchantLastChapter : savedChapter;
          parsed.merchantNextChapter = intervalBase + 4 + Math.floor(Math.random() * 3);
        }
        if (!Array.isArray(parsed.merchantStock)) parsed.merchantStock = [];
        if (parsed.merchantReturnScene === undefined) parsed.merchantReturnScene = null;
        if (!Array.isArray(parsed.sideQuestHistory)) parsed.sideQuestHistory = [];
        if (!parsed.sideQuests || typeof parsed.sideQuests !== 'object') parsed.sideQuests = null;
        if (!parsed.mysteryReveals || typeof parsed.mysteryReveals !== 'object') parsed.mysteryReveals = {};
        if (typeof parsed.chaptersPlayedToday !== 'number') parsed.chaptersPlayedToday = 1;
        if (typeof parsed.dailyCurrentChapter !== 'number') parsed.dailyCurrentChapter = 1;
        if (parsed.dailyLockedNextScene === undefined) parsed.dailyLockedNextScene = null;
        if (typeof parsed.loginStreak !== 'number') parsed.loginStreak = 0;
        if (parsed.dailyQuotaDate === undefined) parsed.dailyQuotaDate = null;
        if (parsed.lastPlayedDate === undefined) parsed.lastPlayedDate = null;
        if (parsed.lastCompletedDate === undefined) parsed.lastCompletedDate = null;
        if (typeof parsed.streakCycleId !== 'number') parsed.streakCycleId = 0;
        if (!Array.isArray(parsed.streakRewardClaims)) parsed.streakRewardClaims = [];
        if (!Array.isArray(parsed.inventory)) parsed.inventory = [];
        if (typeof parsed.randomFindsInChapter !== 'number') parsed.randomFindsInChapter = 0;
        if (!Array.isArray(parsed.seenEncounters)) parsed.seenEncounters = [];
        if (!Array.isArray(parsed.seenWorldEvents)) parsed.seenWorldEvents = [];
        if (typeof parsed.activeStoryChapter !== 'number') parsed.activeStoryChapter = sceneChapterNumber(parsed.pendingNextScene) || sceneChapterNumber(parsed.sceneId) || 0;
        if (parsed.lastCompletedDate === null && parsed.sceneId !== 'daily_rest') parsed.chaptersPlayedToday = 0;
        if (typeof parsed.chapter6Completed !== 'boolean') parsed.chapter6Completed = false;
        if (typeof parsed.journeyChapterNumber !== 'number') parsed.journeyChapterNumber = 7;
        if (typeof parsed.totalChaptersCompleted !== 'number') {
          const currentChapter = Math.max(Number(parsed.activeStoryChapter) || 0, sceneChapterNumber(parsed.pendingNextScene) || sceneChapterNumber(parsed.sceneId) || 0);
          parsed.totalChaptersCompleted = parsed.chapter6Completed
            ? Math.max(6, (Number(parsed.journeyChapterNumber) || 7) - 1)
            : Math.max(0, Math.min(5, currentChapter - 1));
        }
        if (!Array.isArray(parsed.oracleFragmentMilestones)) {
          parsed.oracleFragmentMilestones = [];
          const earnedMilestones = Math.floor(parsed.totalChaptersCompleted / 6);
          for (let milestone = 1; milestone <= earnedMilestones; milestone++) {
            parsed.oracleFragmentMilestones.push(milestone);
            parsed.inventory.push('oracle_text_fragment');
          }
        }
        parsed.inventory = normalizeInventory(parsed.inventory);
        if (typeof parsed.currentChapterTitle !== 'string') parsed.currentChapterTitle = '';
        if (!Array.isArray(parsed.chapterTitleParts)) parsed.chapterTitleParts = [];
        if (!Array.isArray(parsed.usedChapterTitles)) parsed.usedChapterTitles = [];
        parsed.unlockedEndings = loadUnlockedEndings();
        return parsed;
      } catch (_) {
        return createInitialState();
      }
    }

    let state = loadState();

    // 5. UI Helpers
    function showToast(msg) {
      const toast = document.getElementById('toast');
      const toastMsg = document.getElementById('toast-msg');
      toastMsg.textContent = msg;
      toast.classList.remove('opacity-0', 'translate-y-3');
      toast.classList.add('opacity-100', 'translate-y-0');
      clearTimeout(window._toastTimer);
      window._toastTimer = setTimeout(() => {
        toast.classList.add('opacity-0', 'translate-y-3');
        toast.classList.remove('opacity-100', 'translate-y-0');
      }, 3000);
    }

    function formatMarkdownText(value) {
      const text = String(value == null ? '' : value);
      const escaped = text
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;');
      if (text.startsWith('> ')) {
        const inner = escaped.slice(2)
          .replace(/\*\*(.+?)\*\*/g, '<strong class="text-amber-200 font-semibold">$1</strong>')
          .replace(/\*(.+?)\*/g, '<em class="text-indigo-200">$1</em>');
        return `<blockquote class="border-l-2 border-amber-300/60 pl-3.5 py-1.5 my-1 bg-amber-400/5 rounded-r-xl italic text-amber-100/95">${inner}</blockquote>`;
      }
      return escaped
        .replace(/\*\*(.+?)\*\*/g, '<strong class="text-amber-200 font-semibold">$1</strong>')
        .replace(/\*(.+?)\*/g, '<em class="text-indigo-200">$1</em>');
    }

    function openModal(titleHtml, bodyHtml, footerHtml = '') {
      document.getElementById('modal-title').innerHTML = titleHtml;
      document.getElementById('modal-body').innerHTML = bodyHtml;
      document.getElementById('modal-footer').innerHTML = footerHtml || `
        <button id="modal-ok-btn" type="button" class="px-4 py-1.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 text-xs font-bold transition">ปิด</button>
      `;
      const overlay = document.getElementById('modal-overlay');
      overlay.classList.remove('hidden');
      overlay.classList.add('flex');
      if (window.lucide) lucide.createIcons();
      const okBtn = document.getElementById('modal-ok-btn');
      if (okBtn) okBtn.addEventListener('click', closeModal);
    }

    function closeModal() {
      const overlay = document.getElementById('modal-overlay');
      overlay.classList.add('hidden');
      overlay.classList.remove('flex');
      if (isFirstTimeDevice) markTutorialDone();
    }

    function renderInventory() {
      const container = document.getElementById('inventory-list');
      if (state.inventory.length === 0) {
        container.innerHTML = `<p class="text-xs text-indigo-300/60 italic py-2">กระเป๋ายังว่างเปล่า...</p>`;
        return;
      }
      const grouped = [];
      state.inventory.forEach((itemId, idx) => {
        const entry = grouped.find(item => item.itemId === itemId);
        if (entry) entry.count += 1;
        else grouped.push({ itemId, count: 1, firstIndex: idx });
      });
      container.innerHTML = grouped.map(({ itemId, count, firstIndex }) => {
        const item = ITEMS_DB[itemId];
        if (!item) return '';
        const badge = item.type === 'consumable'
          ? '<span class="px-1.5 py-0.5 rounded bg-emerald-400/20 text-emerald-200 text-[10px]">ใช้ได้</span>'
          : item.type === 'material'
            ? '<span class="px-1.5 py-0.5 rounded bg-purple-400/20 text-purple-200 text-[10px]">ชิ้นส่วนตำรา</span>'
            : '<span class="px-1.5 py-0.5 rounded bg-amber-400/20 text-amber-200 text-[10px]">เครื่องราง</span>';
        const quantity = count > 1 ? '<span class="ml-1 rounded bg-indigo-400/15 px-1.5 py-0.5 text-[10px] font-bold text-indigo-100">×' + count + '</span>' : '';
        return `
          <button type="button" data-inv-index="${firstIndex}" class="inv-btn w-full text-left p-2.5 rounded-xl bg-slate-900/65 hover:bg-slate-800/90 border border-white/10 hover:border-amber-300/40 transition flex items-center gap-2.5">
            <div class="w-8 h-8 rounded-lg bg-amber-400/15 border border-amber-300/30 flex items-center justify-center text-amber-300 shrink-0">
              <i data-lucide="${item.icon}" class="w-4 h-4"></i>
            </div>
            <div class="min-w-0 flex-1">
              <div class="flex items-center justify-between gap-1">
                <span class="text-xs font-semibold text-indigo-100 truncate">${item.name}${quantity}</span>
                ${badge}
              </div>
              <p class="text-[11px] text-indigo-300/75 truncate">${item.desc}</p>
            </div>
          </button>
        `;
      }).join('');

      container.querySelectorAll('.inv-btn').forEach(btn => {
        btn.addEventListener('click', () => {
          const idx = Number(btn.dataset.invIndex);
          inspectOrUseItem(idx);
        });
      });
    }

    function inspectOrUseItem(idx) {
      const itemId = state.inventory[idx];
      const item = ITEMS_DB[itemId];
      if (!item) return;
      AudioEngine.click();

      if (item.type === 'consumable' && !state.ended) {
        openModal(
          `<i data-lucide="${item.icon}" class="w-4 h-4 text-amber-300"></i> ${item.name}`,
          `<p class="text-indigo-100 leading-relaxed">${item.desc}</p>`,
          `
            <button id="modal-cancel-item" type="button" class="px-3.5 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-indigo-200 text-xs font-medium transition">เก็บไว้ก่อน</button>
            <button id="modal-use-item" type="button" class="px-4 py-1.5 rounded-xl bg-emerald-400 hover:bg-emerald-300 text-slate-950 text-xs font-bold transition">ใช้งานเลย</button>
          `
        );
        document.getElementById('modal-cancel-item').addEventListener('click', closeModal);
        document.getElementById('modal-use-item').addEventListener('click', () => {
          useItem(idx);
          closeModal();
        });
      } else {
        openModal(
          `<i data-lucide="${item.icon}" class="w-4 h-4 text-amber-300"></i> ${item.name}`,
          `<p class="text-indigo-100 leading-relaxed">${item.desc}</p>`
        );
      }
    }

    function useItem(idx) {
      const itemId = state.inventory[idx];
      const item = ITEMS_DB[itemId];
      if (!item || item.type !== 'consumable') return;
      if (item.effect.spirit) {
        state.spirit = Math.min(state.maxSpirit, state.spirit + item.effect.spirit);
      }
      if (item.effect.starlight) {
        state.starlight = Math.min(state.maxStarlight, state.starlight + item.effect.starlight);
      }
      state.inventory.splice(idx, 1);
      state.usedItemsCount = (state.usedItemsCount || 0) + 1;
      state.logs.push({
        type: 'action',
        text: `มูน่าใช้ ${item.name} : รู้สึกสดชื่นและมีพลังขึ้นมาทันที!`
      });
      AudioEngine.chime();
      showToast(`ใช้ ${item.name} เรียบร้อยแล้ว`);
      saveState();
      renderAll();
    }

    const TIME_PHASES = [
      { label: 'กลางวัน • มู้ดเช้าสดใส', isNight: false, icon: 'sun' },
      { label: 'กลางวัน • แดดบ่ายชิลๆ', isNight: false, icon: 'sun' },
      { label: 'กลางคืน • ทไวไลท์ไวบ์ดี', isNight: true, icon: 'moon' },
      { label: 'กลางคืน • ดึกแล้วแต่ตายังสว่าง', isNight: true, icon: 'moon-star' }
    ];

    function advanceTime() {
      state.timePhase = (state.timePhase + 1) % TIME_PHASES.length;
      const phase = TIME_PHASES[state.timePhase];
      if (phase.isNight) {
        state.starlight = Math.min(state.maxStarlight, state.starlight + 1);
      } else {
        state.spirit = Math.min(state.maxSpirit, state.spirit + 3);
      }
    }

    function renderTimeTheme() {
      const phase = TIME_PHASES[state.timePhase] || TIME_PHASES[0];
      document.body.classList.toggle('theme-night', phase.isNight);
      document.body.classList.toggle('theme-day', !phase.isNight);
      const badge = document.getElementById('time-badge');
      const icon = document.getElementById('time-icon');
      const label = document.getElementById('time-label');
      if (label) label.textContent = phase.label;
      if (icon) icon.setAttribute('data-lucide', phase.icon);
      if (badge) {
        badge.className = phase.isNight
          ? 'px-3 py-1.5 rounded-xl bg-indigo-500/20 border border-indigo-300/40 text-xs font-medium text-indigo-200 flex items-center gap-1.5'
          : 'px-3 py-1.5 rounded-xl bg-amber-400/15 border border-amber-300/35 text-xs font-medium text-amber-200 flex items-center gap-1.5';
      }
    }



    const RABBIT_BEHAVIORS_9 = [
      {
        num: 1,
        name: 'กระต่ายออกจากรัง',
        trait: 'สายเริ่มโปรเจกต์ใหม่',
        behavior: 'กล้าลงมือทำสิ่งใหม่ ลุยเชิงรุก และพร้อมเปิดทางให้ตัวเองแบบไม่รอใคร'
      },
      {
        num: 2,
        name: 'กระต่ายเงี่ยหูฟัง',
        trait: 'สายสังเกตการณ์',
        behavior: 'นิ่งฟัง เก็บข้อมูล และสแกนสถานการณ์รอบตัวก่อนตัดสินใจ'
      },
      {
        num: 3,
        name: 'กระต่ายกระโดดไปข้างหน้า',
        trait: 'สายพุ่งชนเป้าหมาย',
        behavior: 'เอเนอร์จี้ขับเคลื่อนสูง เดินหน้าเต็มสปีด และพร้อมคว้าโอกาสทันที'
      },
      {
        num: 4,
        name: 'กระต่ายหยุดระวัง',
        trait: 'สายเช็กชัวร์ไม่รีบ',
        behavior: 'ชะลอความเร็ว ตรวจเช็กความรอบคอบ และกันพลาดแบบมือโปร'
      },
      {
        num: 5,
        name: 'กระต่ายซ่อนตัว',
        trait: 'สายอินโทรเวิร์ตเก็บเวล',
        behavior: 'ซุ่มเก็บตัว ชาร์จพลังและตุนเสบียง รอจังหวะที่ใช่แบบใจเย็น'
      },
      {
        num: 6,
        name: 'กระต่ายเปลี่ยนทิศ',
        trait: 'สายปรับตัวไว',
        behavior: 'พอถึงจุดเปลี่ยนสำคัญ ก็พร้อมรีแพลนและปรับเส้นทางให้เข้ากับสถานการณ์'
      },
      {
        num: 7,
        name: 'กระต่ายวิ่งย้อนกลับ',
        trait: 'สายรีเช็กพื้นฐาน',
        behavior: 'ย้อนกลับมาทบทวน ปรับฐาน และอัปเดตแก้จุดที่เคยพลาดให้แน่นขึ้น'
      },
      {
        num: 8,
        name: 'กระต่ายอยู่ในโพรง',
        trait: 'สายเซฟโซนฮีลใจ',
        behavior: 'ขอพักในพื้นที่ปลอดภัย รักษาแบตใจให้พร้อมรับจังหวะถัดไป'
      },
      {
        num: 9,
        name: 'กระต่ายพบทางออก',
        trait: 'สายปลดล็อกทางตัน',
        behavior: 'เรื่องติดขัดเริ่มคลี่คลาย มองเห็นทางออกชัดแจ๋ว และได้ทิศทางใหม่'
      }
    ];

    function getGaugeTiers(st) {
      const sp = st.spirit || 0;
      const star = st.starlight || 0;
      const aw = (typeof st.selfAwareness === 'number') ? st.selfAwareness : 1;

      const spiritTier = sp >= 70 ? 'สูง' : sp >= 35 ? 'ปานกลาง' : 'ต่ำ';
      const starTier = star >= 8 ? 'สูง' : star >= 4 ? 'ปานกลาง' : 'ต่ำ';
      const awarenessTier = aw >= 8 ? 'ลึกซึ้ง' : aw >= 4 ? 'ปานกลาง' : 'เริ่มต้น';

      return { sp, star, aw, spiritTier, starTier, awarenessTier };
    }

    function analyzeRabbitNumber(st) {
      const gauge = getGaugeTiers(st);
      const bias = st.shopProphecyBias || {};
      const sp = Math.max(0, Math.min(st.maxSpirit || 100, gauge.sp + (Number(bias.spirit) || 0)));
      const star = gauge.star;
      const aw = Math.max(1, Math.min(10, gauge.aw + (Number(bias.awareness) || 0)));
      const spiritTier = sp >= 70 ? 'สูง' : sp >= 35 ? 'ปานกลาง' : 'ต่ำ';
      const starTier = gauge.starTier;
      const awarenessTier = aw >= 8 ? 'ลึกซึ้ง' : aw >= 4 ? 'ปานกลาง' : 'เริ่มต้น';
      const w = (st.wisdom || 0) + (Number(bias.wisdom) || 0);
      const e = (st.empathy || 0) + (Number(bias.empathy) || 0);
      const c = (st.courage || 0) + (Number(bias.courage) || 0);

      let num = 1;
      let reason = '';

      if (sp < 35 || st.ended === 'rest_ending') {
        num = 8;
        reason = `แบตใจอยู่ระดับ${spiritTier} (${sp}/100) ช่วงนี้ควรพักในเซฟโซนเพื่อชาร์จเอเนอร์จี้ก่อนค่อยไปต่อ`;
      } else if (aw >= 8 && sp >= 65 && star >= 6) {
        num = 9;
        reason = `การรู้จักตัวเองระดับ${awarenessTier} (${aw}/10) บวกกับแบตใจ (${sp}) และพลังดาว (${star}/10) ที่แน่นปึ้ก ทำให้ปัญหาคลี่คลายและเห็นทางออกชัดมาก`;
      } else if (sp >= 35 && sp < 65 && aw >= 5 && ((st.usedItemsCount || 0) > 0 || w > c)) {
        num = 7;
        reason = `แบตใจระดับ${spiritTier} (${sp}) กับการรู้จักตัวเองระดับ${awarenessTier} (${aw}/10) สะท้อนจังหวะของการทบทวนและอัปเกรดพื้นฐานให้ชัวร์`;
      } else if ((st.seenEncounters || []).length >= 2 && Math.abs(w - e) <= 1 && star >= 5) {
        num = 6;
        reason = `พลังดาวระดับ${starTier} (${star}/10) และการเจอผู้คนหลากหลาย ทำให้คุณปรับแผนและเปลี่ยนทิศได้แบบยืดหยุ่นสุดๆ`;
      } else if (star >= 8 && sp >= 40 && c <= e) {
        num = 5;
        reason = `พลังดาวระดับ${starTier} (${star}/10) ที่สะสมไว้แน่นมาก บอกถึงสกิลความอดทนในการเก็บเวลและรอจังหวะที่ใช่`;
      } else if (w >= e && w >= c && ((st.usedAstrolabeCount || 0) > 0 || star < 5)) {
        num = 4;
        reason = `พลังดาวระดับ${starTier} (${star}/10) และการใช้ปัญญาโหรนำทาง ทำให้คุณชะลอเพื่อเช็กชัวร์ก่อนตัดสินใจ`;
      } else if (c >= w && c >= e && sp >= 60 && (st.stepsTraveled || 0) >= 2) {
        num = 3;
        reason = `แบตใจระดับ${spiritTier} (${sp}/100) และความกล้าที่พุ่งนำ ส่งพลังให้กระโดดไปข้างหน้าแบบเต็มสปีด`;
      } else if (e >= w && e >= c && (st.stepsTraveled || 0) >= 1) {
        num = 2;
        reason = `การรับฟังและสังเกตสถานการณ์รอบตัวด้วยพลังเมตตา ทำให้คุณเก็บข้อมูลอย่างใจเย็นก่อนเลือกทาง`;
      } else {
        num = 1;
        reason = `จังหวะสตาร์ตของการเดินทาง (รู้จักตัวเอง ระดับ ${aw}/10) ที่พร้อมเปิดทางใหม่ให้ตัวเองแบบเฟรชๆ`;
      }

      const baseBehavior = RABBIT_BEHAVIORS_9.find(b => b.num === num) || RABBIT_BEHAVIORS_9[0];
      const riverProfile = buildSelfDiscoveryProfile(st);
      const riverCurrent = RIVER_CURRENTS.find(item => item.id === riverProfile.dominantCurrent);
      const riverDrive = riverCurrent
        ? riverCurrent.drive
        : 'ความต้องการทำความเข้าใจสิ่งที่มีความหมายกับตัวเอง';
      const riverResistance = riverCurrent
        ? riverCurrent.fear
        : 'ความไม่แน่ใจว่าการเลือกจะเปลี่ยนแปลงสิ่งสำคัญอย่างไร';
      const riverValue = riverCurrent
        ? riverCurrent.value
        : 'ความซื่อตรงต่อความรู้สึกและการเลือกของตัวเอง';

      const spiritContext = spiritTier === 'ต่ำ'
        ? 'พลังใจที่ลดลงอาจกำลังบอกว่าคุณใช้แรงไปกับบางสิ่งมากเกินกว่าที่ตัวเองมีในตอนนี้'
        : spiritTier === 'ปานกลาง'
          ? 'คุณยังประคองสิ่งต่าง ๆ ไหว แต่อาจต้องสังเกตว่ากำลังฝืนตรงไหนอยู่หรือไม่'
          : 'พลังใจที่มีอยู่ช่วยให้คุณมองสิ่งที่กำลังเผชิญได้กว้างขึ้น แต่ไม่จำเป็นต้องเข้มแข็งตลอดเวลา';

      const starContext = starTier === 'ต่ำ'
        ? 'แรงบันดาลใจอาจยังไม่ชัด ไม่จำเป็นต้องรีบตัดสินใจในวันที่มองไม่เห็นทาง'
        : starTier === 'ปานกลาง'
          ? 'คุณอาจเริ่มเห็นทางเลือกบางส่วน แม้ภาพทั้งหมดจะยังไม่ปรากฏ'
          : 'มีพื้นที่ให้ทดลองทางเลือกใหม่ แต่อย่าลืมตรวจสอบว่าทางนั้นยังตรงกับสิ่งที่คุณต้องการจริงหรือไม่';

      return {
        ...baseBehavior,
        trait: riverCurrent ? riverCurrent.title : 'กระแสที่กำลังเรียนรู้',
        behavior: riverDrive + ' ขณะเดียวกัน ' + riverResistance + ' สิ่งที่อาจกำลังพยายามรักษาไว้คือ ' + riverValue,
        reason,
        spiritTier,
        starTier,
        awarenessTier,
        overallProphecy: 'สิ่งที่กำลังขับเคลื่อนคุณอาจเป็น ' + riverDrive + ' '
          + 'แต่ก็อาจมีแรงต้านจาก ' + riverResistance + ' '
          + 'ระดับพลังใจในตอนนี้: ' + spiritContext + ' '
          + 'จังหวะและโอกาส: ' + starContext + ' '
          + (riverProfile.secondaryCurrent
            ? 'อีกมุมที่อาจยังมองไม่เห็นคือ ' + (RIVER_CURRENTS.find(item => item.id === riverProfile.secondaryCurrent)?.drive || 'ความต้องการอีกด้านหนึ่ง') + ' '
            : 'ยังมีมุมอื่นของเรื่องนี้ที่คำทำนายครั้งเดียวอาจมองไม่ครบ ')
          + 'คำทำนายนี้เป็นเพียงเลนส์หนึ่งที่ช่วยเปิดมุมมอง ไม่ใช่ข้อสรุปหรือคำสั่ง คุณเลือกได้เองว่าส่วนไหนตรงกับชีวิตและจะทำอย่างไรต่อไป'
      };
    }

    // The River of Mind: interpret choices as possible inner currents, never fixed personality labels.
    const RIVER_CURRENTS = [
      { id:'freedom', title:'กระแสแห่งอิสรภาพ', words:/อิสระ|เสรี|เปลี่ยนเส้นทาง|ทางเลือก|ข้อจำกัด|ผูกมัด|กรอบ|เป็นตัวเอง/, drive:'ความต้องการมีพื้นที่กำหนดทิศทางชีวิตด้วยตัวเอง', fear:'ความกลัวว่าอิสรภาพอาจมีราคาคือการสูญเสียความมั่นคงหรือความผูกพัน', value:'การได้เลือกด้วยตัวเอง โดยไม่ละเลยสิ่งที่ยังมีความหมาย' },
      { id:'attachment', title:'สายใยใต้ผิวน้ำ', words:/ผูกพัน|คนรัก|ครอบครัว|เพื่อน|อยู่ข้าง|จากลา|สูญเสีย|ความสัมพันธ์|คิดถึง/, drive:'ความต้องการรักษาความสัมพันธ์และสิ่งที่มีความหมาย', fear:'ความกลัวว่าการเปลี่ยนแปลงหรือการพูดความจริงจะทำให้บางอย่างแตกสลาย', value:'ความผูกพันที่ยังเหลือพื้นที่ให้แต่ละคนเติบโต' },
      { id:'responsibility', title:'ภาระที่มีความหมาย', words:/รับผิดชอบ|หน้าที่|สัญญา|ภาระ|ดูแล|ช่วยเหลือ|แบก|ต้องทำ/, drive:'ความต้องการรับผิดชอบต่อสิ่งที่ตัวเองให้ความสำคัญ', fear:'ความกลัวว่าหากวางภาระลง จะกลายเป็นคนที่ทอดทิ้งหรือทำให้ใครผิดหวัง', value:'ความรับผิดชอบที่ไม่จำเป็นต้องแลกด้วยการละทิ้งตัวเอง' },
      { id:'judgment', title:'สายตาที่อยู่ในใจ', words:/ตัดสิน|สายตาคนอื่น|ยอมรับ|คาดหวัง|ผิดหวัง|ถูกมอง|พิสูจน์ตัวเอง/, drive:'ความต้องการได้รับการยอมรับโดยไม่ต้องซ่อนตัวตนทั้งหมด', fear:'ความกลัวว่าจะถูกตัดสิน หากคนอื่นเห็นความต้องการที่แท้จริง', value:'การเป็นตัวเองโดยไม่ใช้สายตาคนอื่นเป็นเครื่องตัดสินคุณค่า' },
      { id:'certainty', title:'ความกลัวในหมอก', words:/แน่นอน|มั่นใจ|คำตอบ|ความชัดเจน|ไม่รู้|ลังเล|เสี่ยง|คาดเดา|ตัดสินใจไม่ได้/, drive:'ความต้องการเห็นทิศทางที่พอไว้วางใจได้', fear:'ความกลัวการเลือกผิด และการต้องรับมือกับผลลัพธ์ที่ยังคาดเดาไม่ได้', value:'ความชัดเจนที่เกิดจากการสำรวจ ไม่ใช่การรอให้ทุกอย่างรับประกัน' },
      { id:'vulnerability', title:'เกราะที่เคยปกป้อง', words:/เปิดใจ|ความจริง|ความลับ|อ่อนแอ|กลัว|เจ็บปวด|ปกป้อง|ไว้ใจ/, drive:'ความต้องการได้รับความเข้าใจโดยไม่ต้องสวมเกราะตลอดเวลา', fear:'ความกลัวว่าจะเจ็บซ้ำ หากเปิดเผยส่วนที่เปราะบาง', value:'ความปลอดภัยที่เกิดจากการเลือกเปิดใจอย่างมีขอบเขต' },
      { id:'change', title:'ทางน้ำที่กำลังเปลี่ยน', words:/เปลี่ยน|เริ่มใหม่|เติบโต|ก้าวต่อ|หยุด|รอ|ทบทวน|เริ่มต้น/, drive:'ความต้องการเติบโตและไม่หยุดอยู่กับสิ่งที่ไม่ตอบโจทย์แล้ว', fear:'ความกลัวว่าการเปลี่ยนทางจะทำให้สิ่งที่สร้างมาสูญเปล่า', value:'การรักษาสิ่งสำคัญไว้ พร้อมอนุญาตให้วิธีเดินทางเปลี่ยนได้' },
      { id:'control', title:'ความพยายามควบคุมกระแส', words:/ควบคุม|วางแผน|เหตุผล|ข้อมูล|ตรวจสอบ|ระวัง|เตรียมพร้อม|จัดการ/, drive:'ความต้องการสร้างความเข้าใจและเตรียมตัวให้พร้อม', fear:'ความกลัวความไม่แน่นอนที่อยู่นอกเหนือการควบคุม', value:'การแยกให้ออกว่าอะไรควบคุมได้ และอะไรควรรับรู้แล้วปล่อยให้เป็นไป' }
    ];

    function detectRiverCurrents(text) {
      const source = String(text || '');
      return RIVER_CURRENTS.filter(item => item.words.test(source));
    }

    function buildRiverReading(scene, choice) {
      const source = [scene && scene.title, scene && scene.location, scene && scene.mood,
        ...(scene && Array.isArray(scene.paragraphs) ? scene.paragraphs : []),
        choice && choice.label, choice && choice.log,
        choice && choice.playerInsight && choice.playerInsight.text].filter(Boolean).join(' ');
      const currents = detectRiverCurrents(source);
      const primary = currents[0] || {
        id:'self-listening', title:'กระแสที่ยังไม่มีชื่อ',
        drive:'ความต้องการเข้าใจสิ่งที่เกิดขึ้น ก่อนจะเลือกก้าวต่อไป',
        fear:'ความไม่แน่ใจว่าการเลือกครั้งนี้จะพาสิ่งสำคัญบางอย่างเปลี่ยนไปหรือไม่',
        value:'ความซื่อตรงต่อตัวเองและการมองเห็นผลกระทบต่อคนรอบข้าง'
      };
      const secondary = currents[1] || null;
      return {
        primary, secondary,
        drive:primary.drive,
        resistance:primary.fear,
        value:primary.value,
        tension:secondary
          ? 'อาจมีกระแสอีกด้านหนึ่งดึงอยู่พร้อมกัน: ' + secondary.drive + ' ขณะที่คุณก็อาจกลัวว่า' + secondary.fear
          : 'ลองสังเกตว่าความต้องการนี้กำลังชนกับความกลัวหรือความผูกพันอะไรอยู่หรือไม่'
      };
    }

    function buildSelfDiscoveryProfile(st) {
      const rows = Array.isArray(st.episodeAnalyses) ? st.episodeAnalyses : [];
      const counts = {};
      rows.forEach(row => {
        const ids = Array.isArray(row.riverCurrents) && row.riverCurrents.length
          ? row.riverCurrents
          : detectRiverCurrents([row.sceneTitle, row.choiceLabel, row.text].filter(Boolean).join(' ')).map(item => item.id);
        ids.forEach(id => { counts[id] = (counts[id] || 0) + 1; });
      });
      const ranked = Object.entries(counts).sort((a,b) => b[1] - a[1]);
      const dominant = RIVER_CURRENTS.find(item => item.id === (ranked[0] && ranked[0][0]));
      const secondary = RIVER_CURRENTS.find(item => item.id === (ranked[1] && ranked[1][0]));
      const first = rows[0] || null, recent = rows[rows.length - 1] || null;
      const namesFor = row => row && Array.isArray(row.riverCurrents)
        ? row.riverCurrents.map(id => RIVER_CURRENTS.find(item => item.id === id)).filter(Boolean).map(item => item.title).join(' และ ') : '';
      const firstNames = namesFor(first), recentNames = namesFor(recent);
      const archetypeTitle = dominant ? 'ภาพสะท้อนที่ปรากฏบ่อย: ' + dominant.title : 'แผนที่ใจที่กำลังค่อย ๆ ปรากฏ';
      const archetypeDesc = rows.length
        ? 'นี่คือภาพบางส่วนจากการตัดสินใจในสถานการณ์ของเกม ไม่ใช่คำจำกัดความของตัวคุณ ความต้องการหลายด้านอาจอยู่ร่วมกันและเปลี่ยนไปตามคน เวลา และสิ่งที่กำลังเผชิญ คุณเป็นผู้ตัดสินเองว่าส่วนไหนตรงหรือไม่ตรงกับประสบการณ์ของคุณ'
        : 'การเดินทางยังเพิ่งเริ่มต้น ยังไม่มีข้อมูลมากพอให้เห็นรูปแบบ และไม่จำเป็นต้องรีบสรุปว่าตัวเองเป็นใคร';
      const shiningStar = dominant ? 'สิ่งที่การเลือกหลายครั้งอาจกำลังให้ความสำคัญ: ' + dominant.value : 'ยังไม่มีรูปแบบเด่นชัด สิ่งที่มีความหมายกับคุณอาจปรากฏชัดขึ้นเมื่อเดินทางต่อ';
      const blindSpot = dominant ? 'อีกด้านที่อาจกำลังทำงานอยู่: ' + dominant.fear + ' ความกลัวนี้อาจเป็นทั้งสิ่งที่เคยช่วยปกป้องคุณ และสิ่งที่ทำให้บางทางเลือกดูยากขึ้น' : 'บางความรู้สึกอาจยังไม่มีชื่อ และไม่จำเป็นต้องรีบตีความมัน';
      const decisionStyle = secondary ? 'มีหลายแรงที่ปรากฏร่วมกัน: ' + dominant.drive + ' ขณะเดียวกันก็มี ' + secondary.drive : dominant ? 'กระแสที่พบซ้ำ: ' + dominant.drive : 'รูปแบบการเลือกยังเปิดกว้างและเปลี่ยนแปลงได้';
      const growthNote = first && recent
        ? 'ช่วงแรกของการเดินทางมีภาพของ ' + (firstNames || 'การสำรวจสิ่งที่อยู่ตรงหน้า') + ' ส่วนการเลือกช่วงล่าสุดสะท้อน ' + (recentNames || 'มุมมองที่อาจกำลังเปลี่ยนไป') + ' นี่ไม่ใช่คะแนนพัฒนาการ แต่เป็นร่องรอยให้เห็นว่าความสนใจและวิธีมองสถานการณ์อาจขยับไปอย่างไร'
        : 'เมื่อมีประสบการณ์มากขึ้น ภาพช่วงต้นและช่วงหลังของการเดินทางจะช่วยให้เห็นความเปลี่ยนแปลง โดยไม่ต้องวัดว่าใครเติบโตได้เร็วหรือช้ากว่า';
      return { archetypeTitle, archetypeDesc, shiningStar, blindSpot, decisionStyle, growthNote, dominantCurrent:dominant && dominant.id, secondaryCurrent:secondary && secondary.id };
    }

    function buildSharedJourneyReflection() {
      const memory = loadMoonMemory();
      const moments = memory.journey && Array.isArray(memory.journey.moments) ? memory.journey.moments : [];
      const stage = moments.length >= 24 ? 4 : moments.length >= 15 ? 3 : moments.length >= 8 ? 2 : moments.length >= 3 ? 1 : 0;
      const lines = [
        'มูน่ากำลังเรียนรู้ว่าการเดินทางไม่ได้มีคำตอบสำเร็จรูป และยังเปิดใจรับประสบการณ์ใหม่',
        'มูน่าเริ่มจำได้ว่าการเลือกแต่ละครั้งมีเหตุผลและความรู้สึกอยู่เบื้องหลัง',
        'มูน่าเริ่มเชื่อมโยงเรื่องราวต่าง ๆ และมองเห็นว่าคนคนหนึ่งมีหลายด้านได้',
        'มูน่าเรียนรู้ที่จะอยู่กับความเปลี่ยนแปลง โดยไม่รีบตัดสินตัวเองหรือผู้อื่น',
        'มูน่ามองการเติบโตเป็นการเดินทางที่ไม่มีรูปแบบเดียว และพร้อมเรียนรู้ต่อไป'
      ];
      const latest = moments[moments.length - 1];
      return { stage, title:['เริ่มเดินทางด้วยกัน','เริ่มจดจำสิ่งสำคัญ','เชื่อมโยงประสบการณ์','มองเห็นความเปลี่ยนแปลง','เติบโตไปพร้อมกัน'][stage],
        text:lines[stage] + (latest && latest.sceneTitle ? ' ความทรงจำล่าสุดของเราคือ ' + latest.sceneTitle + ' — ' + (latest.moonaNote || 'อีกหนึ่งประสบการณ์ที่ทำให้เราเข้าใจโลกกว้างขึ้น') : ' ทุกประสบการณ์ใหม่จะค่อย ๆ เติมเรื่องราวของเรา') };
    }

    function recordSharedJourneyGrowth(episode) {
      if (!episode) return;
      const memory = loadMoonMemory();
      if (!memory.journey || typeof memory.journey !== 'object') memory.journey = { moments: [], moonaGrowthStage: 0 };
      if (!Array.isArray(memory.journey.moments)) memory.journey.moments = [];
      const runId = getCurrentMemoryRunId();
      const key = 'journey:' + runId + ':' + episode.step + ':' + stableMemoryHash(episode.sceneTitle + '|' + episode.choiceLabel);
      if (memory.journey.moments.some(item => item.key === key)) return;
      const currents = Array.isArray(episode.riverCurrents) ? episode.riverCurrents : [];
      const moonaNote = currents.includes('freedom') || currents.includes('change')
        ? 'มูน่าเริ่มเข้าใจว่าการเปลี่ยนเส้นทางไม่ได้ลบความหมายของเส้นทางเดิม'
        : currents.includes('attachment') || currents.includes('responsibility')
          ? 'มูน่าเรียนรู้ว่าความผูกพันและความรับผิดชอบสามารถเติบโตไปพร้อมกับการเคารพตัวเอง'
          : currents.includes('certainty') || currents.includes('control')
            ? 'มูน่าเริ่มยอมรับว่าบางคำตอบจะชัดขึ้นระหว่างทาง ไม่จำเป็นต้องรู้ทุกอย่างก่อนเริ่ม'
            : 'มูน่าเรียนรู้ว่าประสบการณ์เดียวกันอาจมีความหมายได้มากกว่าหนึ่งแบบ';
      memory.journey.moments.push({ key, runId, step:episode.step, sceneTitle:episode.sceneTitle, currents, choiceLabel:episode.choiceLabel, moonaNote, at:Date.now() });
      memory.journey.moments = memory.journey.moments.slice(-120);
      const count = memory.journey.moments.length;
      memory.journey.moonaGrowthStage = count >= 24 ? 4 : count >= 15 ? 3 : count >= 8 ? 2 : count >= 3 ? 1 : 0;
      saveMoonMemory(memory);
    }

    function buildEpisodeAnalysis(scene, ch, isRandomEnc, isWorldEvent, stepNum) {
      const river = buildRiverReading(scene, ch);
      const label = ch && ch.label ? ch.label : 'การตัดสินใจครั้งนี้';
      const currents = detectRiverCurrents([
        scene && scene.title, scene && scene.location, scene && scene.mood,
        ...(scene && Array.isArray(scene.paragraphs) ? scene.paragraphs : []),
        label, ch && ch.log, ch && ch.playerInsight && ch.playerInsight.text
      ].filter(Boolean).join(' '));
      const title = river.primary.title;
      const text = 'สิ่งที่เห็นบนผิวน้ำ: คุณเลือก' + label + ' ในสถานการณ์นี้ '
        + 'แรงขับที่อาจอยู่ข้างใต้คือ ' + river.drive + ' '
        + 'ขณะเดียวกันอาจมีแรงต้านจาก ' + river.resistance + ' '
        + river.tension + ' '
        + 'สิ่งที่การเลือกนี้อาจพยายามรักษาไว้คือ ' + river.value
        + ' นี่เป็นเพียงสมมติฐานให้ลองตรวจสอบกับประสบการณ์ของตัวเอง ไม่ใช่ข้อสรุปว่าคุณเป็นคนแบบใด';
      return {
        step:stepNum, sceneTitle:scene && scene.title || 'เหตุการณ์ระหว่างทาง',
        choiceLabel:label, styleTag:'The River of Mind', title, text,
        riverCurrents:currents.map(item => item.id),
        riverDrive:river.drive, riverResistance:river.resistance, riverValue:river.value
      };
    }

    function copyReflectionSummary() {
      const ending = ENDINGS_DB[state.ended];
      const profile = buildSelfDiscoveryProfile(state);
      const rabbit = analyzeRabbitNumber(state);
      const sharedJourney = buildSharedJourneyReflection();
      const lines = [
        '🌙 บันทึกการเดินทางกับมูน่า: โหรกระต่าย',
        `ระดับการเดินทางร่วมกัน: Lv.${deviceProfile.moonaLevel} (รอบที่ ${deviceProfile.playCount})`,
        `ฉากจบของเรื่องราว: ${ending.title}`,
        `เลขโหรกระต่าย: หมายเลข ${rabbit.num} (${rabbit.name})`,
        `มุมมองจากคำทำนาย: ${rabbit.overallProphecy}`,
        `ภาพสะท้อนจากการเดินทาง: ${profile.archetypeTitle}`,
        `สิ่งที่อาจกำลังให้ความสำคัญ: ${profile.shiningStar}`,
        `อีกด้านที่อาจกำลังทำงานอยู่: ${profile.blindSpot}`,
        `การเปลี่ยนแปลงระหว่างทาง: ${profile.growthNote}`,
        `เติบโตไปพร้อมมูน่า: ${sharedJourney.text}`,
        'คุณเป็นคนเลือกเองว่าจะเก็บมุมมองใดไว้ และจะนิยามเส้นทางต่อไปอย่างไร'
      ];
      const text = lines.join('\n');
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).then(() => {
          showToast('ก๊อปปี้เรียบร้อย! เอาไปแปะแชร์ต่อได้เลย');
        }).catch(() => fallbackCopy(text));
      } else {
        fallbackCopy(text);
      }
    }

    function fallbackCopy(text) {
      try {
        const ta = document.createElement('textarea');
        ta.value = text;
        ta.style.position = 'fixed';
        ta.style.opacity = '0';
        document.body.appendChild(ta);
        ta.select();
        document.execCommand('copy');
        document.body.removeChild(ta);
        showToast('ก๊อปปี้เรียบร้อย! เอาไปแปะแชร์ต่อได้เลย');
      } catch (_) {
        showToast('ไม่สามารถคัดลอกได้ กรุณาคัดลอกจากหน้าจอ');
      }
    }


    const AWARENESS_MILESTONES = [
      {
        step: 2,
        id: 'mile_2',
        title: 'เริ่มสังเกตกระแสของตัวเอง (2 ก้าว)',
        text: 'เมื่อเจอสถานการณ์ใหม่ ลองสังเกตว่าคุณกำลังเคลื่อนไปหาสิ่งที่ต้องการ หรือกำลังถอยห่างจากสิ่งที่กลัว'
      },
      {
        step: 5,
        id: 'mile_5',
        title: 'เสียงของตัวเองท่ามกลางเสียงอื่น (5 ก้าว)',
        text: 'เมื่อความคาดหวังของคนอื่นกับความต้องการของคุณไม่ตรงกัน คุณเริ่มมองเห็นความแตกต่างนั้นหรือยัง'
      },
      {
        step: 8,
        id: 'mile_8',
        title: 'อยู่กับความไม่แน่นอน (8 ก้าว)',
        text: 'คุณไม่จำเป็นต้องมีคำตอบครบทุกข้อก่อนก้าวต่อ ลองดูว่าความไม่แน่นอนกำลังทำให้คุณปกป้องอะไร'
      },
      {
        step: 10,
        id: 'mile_10',
        title: 'เห็นรูปแบบของสายน้ำ (10+ ก้าว)',
        text: 'การเดินทางไม่ได้พิสูจน์ว่าคุณเป็นใครตายตัว แต่มันทำให้เห็นว่าความต้องการ ความกลัว และสิ่งสำคัญของคุณสัมพันธ์กันอย่างไร'
      }
    ];

    function getAwarenessStage(lv) {
      if (lv >= 9) return 'ระดับ 9-10: เคลียร์คัต! เข้าใจผืนฟ้าในใจตัวเองแล้ว';
      if (lv >= 6) return 'ระดับ 6-8: เริ่มฟังเสียงอินเนอร์ข้างในได้ชัด';
      if (lv >= 3) return 'ระดับ 3-5: เริ่มตั้งคำถามและรีเช็กใจตัวเอง';
      return 'ระดับ 1-2: มือใหม่เพิ่งออกจากเซฟโซน';
    }

    function recordDistanceProgress() {
      state.stepsTraveled = (state.stepsTraveled || 0) + 1;

      for (const m of AWARENESS_MILESTONES) {
        if (state.stepsTraveled >= m.step && !state.unlockedMilestones.includes(m.id)) {
          state.unlockedMilestones.push(m.id);
          state.reflections.push({ title: m.title, text: m.text });
          if (!Array.isArray(state.healingKeywords)) state.healingKeywords = [];
          const kwBonus = HEALING_KEYWORDS_DB.map(k => k.id).filter(id => !state.healingKeywords.includes(id));
          if (kwBonus.length > 0) {
            state.healingKeywords.push(kwBonus[0]);
          }
          state.logs.push({
            type: 'system',
            text: `🧭 ยิ่งเดินทางไกลยิ่งรู้จักตัวเอง: ปลดล็อก "${m.title}"`
          });
          showToast(`ปลดล็อกความเข้าใจตนเอง: ${m.title}`);
        }
      }
    }

function choiceRequirementState(ch, scene){if(scene && (RANDOM_ENCOUNTERS[state.sceneId] || RANDOM_WORLD_EVENTS[state.sceneId]) && !state.chapter6Completed)return{unlocked:true,missing:[]};const req=ch&&ch.requires?ch.requires:{},missing=[];Object.entries(req.stats||{}).forEach(([key,min])=>{const current=Number(state[key]||0),labels={wisdom:'ปัญญาโหร',empathy:'เมตตา',courage:'ความกล้า'};if(current<min)missing.push((labels[key]||key)+' อย่างน้อย '+min);});const unlocked=astroData().unlockedSkills||[];(req.skills||[]).forEach(id=>{if(!unlocked.includes(id)){const skill=ASTRO_SKILLS.find(x=>x.id===id);missing.push('ต้องปลดล็อก Skill Tree: '+(skill?skill.name:id));}});return{unlocked:missing.length===0,missing};}
    function renderAllUnsafe() {
      refreshDailyProgress();
      renderTimeTheme();
      ensureSideQuests();
      const moonEl = document.getElementById('stat-moon-text');
      const expEl = document.getElementById('stat-exp-text');
      if (moonEl) moonEl.textContent = Math.max(0, Number(state.moonBalance) || 0);
      if (expEl) expEl.textContent = 'Lv.' + (state.characterLevel || 1) + ' • ' + (state.characterExp || 0) + ' EXP';
      const lv = deviceProfile.moonaLevel || 1;
      const plays = deviceProfile.playCount || 1;
      const lvTitle = getDeviceSelfLevelTitle(lv);
      const badgeEl = document.getElementById('moona-level-badge');
      if (badgeEl) badgeEl.textContent = `Moona Lv.${lv}`;
      const devInfoEl = document.getElementById('device-level-info');
      if (devInfoEl) devInfoEl.textContent = `บันทึกการเดินทาง • ${lvTitle} • เดินทางมาแล้ว ${plays} รอบ`;
      document.getElementById('stat-spirit-text').textContent = `${state.spirit} / ${state.maxSpirit}`;
      document.getElementById('stat-spirit-bar').style.width = `${Math.max(0, Math.min(100, (state.spirit / state.maxSpirit) * 100))}%`;
      document.getElementById('stat-star-text').textContent = `${state.starlight} / ${state.maxStarlight}`;
      document.getElementById('stat-star-bar').style.width = `${Math.max(0, Math.min(100, (state.starlight / state.maxStarlight) * 100))}%`;

      document.getElementById('stat-distance').textContent = state.stepsTraveled || 0;
      const awarenessLv = Math.max(1, Math.min(10, (typeof state.selfAwareness === 'number') ? state.selfAwareness : 1));
      document.getElementById('stat-awareness-text').textContent = `ระดับ ${awarenessLv} / 10`;
      document.getElementById('stat-awareness-bar').style.width = `${(awarenessLv / 10) * 100}%`;
      document.getElementById('awareness-stage-label').textContent = getAwarenessStage(awarenessLv);
      const liveRabbit = analyzeRabbitNumber(state);
      document.getElementById('live-rabbit-num-text').textContent = `หมายเลข ${liveRabbit.num} : ${liveRabbit.name}`;

      document.getElementById('stat-wisdom').textContent = state.wisdom;
      document.getElementById('stat-empathy').textContent = state.empathy;
      document.getElementById('stat-courage').textContent = state.courage;
      document.getElementById('truth-count').textContent = state.truths.length;
      const kwEl = document.getElementById('keyword-count');
      if (kwEl) kwEl.textContent = (state.healingKeywords || []).length;
      document.getElementById('reflection-count').textContent = (state.episodeAnalyses || []).length;

      renderInventory();
      renderHunger();

      const logEl = document.getElementById('story-log');
      const choicesEl = document.getElementById('choices-container');
      const sideQuestEl = document.getElementById('side-quest-container');

      if (state.ended) {
        if (sideQuestEl) sideQuestEl.innerHTML = '';
        const ending = ENDINGS_DB[state.ended];
        document.getElementById('header-chapter').textContent = `บทสรุป • ${ending.title}`;
        document.getElementById('scene-badge').textContent = ending.badge;
        document.getElementById('scene-title').textContent = ending.title;
        document.getElementById('location-label').textContent = 'ใต้ผืนฟ้าเดียวกัน';
        document.getElementById('moona-mood').textContent = '"ขอบคุณที่เล่นด้วยกันจนจบนะ เจอกันใหม่รอบหน้า!"';

        let logHtml = state.logs.slice(-6).map(entry => {
          if (entry.type === 'action') {
            return `<div class="px-3 py-2 rounded-xl bg-amber-400/10 border border-amber-300/25 text-amber-100 text-xs sm:text-sm">${formatMarkdownText(entry.text)}</div>`;
          }
          return `<div class="text-indigo-200/80 text-xs sm:text-sm">${formatMarkdownText(entry.text)}</div>`;
        }).join('');

        const profile = buildSelfDiscoveryProfile(state);
        const rabbit = analyzeRabbitNumber(state);

        logHtml += `
          <div class="mt-3 p-4 rounded-2xl bg-gradient-to-br from-amber-400/15 to-indigo-900/40 border border-amber-300/40 space-y-3 animate-entry">
            <div>
              <div class="text-xs font-bold uppercase tracking-wider text-amber-300">✨ ฉากจบที่ได้รอบนี้</div>
              <h3 class="text-lg font-bold text-white mt-0.5">${ending.title}</h3>
              <p class="text-indigo-100 leading-relaxed mt-1">${ending.summary}</p>
            </div>

            <div class="p-3.5 rounded-xl bg-amber-400/10 border border-amber-300/40 space-y-2">
              <div class="flex flex-wrap items-center justify-between gap-2">
                <span class="text-xs font-bold text-amber-200 flex items-center gap-1.5">
                  <i data-lucide="sparkles" class="w-4 h-4 text-amber-300"></i>
                  เลขโหรกระต่ายของคุณ: No.${rabbit.num} (${rabbit.name})
                </span>
                <span class="px-2 py-0.5 rounded-full bg-amber-400 text-slate-950 text-[11px] font-bold">${rabbit.trait}</span>
              </div>
              <p class="text-xs text-amber-100/95 leading-relaxed">${rabbit.behavior}</p>
              <div class="flex flex-wrap gap-1.5 text-[11px]">
                <span class="px-2 py-0.5 rounded-md bg-rose-500/20 text-rose-200 border border-rose-400/30">แบตใจ: ${rabbit.spiritTier}</span>
                <span class="px-2 py-0.5 rounded-md bg-amber-500/20 text-amber-200 border border-amber-400/30">พลังดาว: ${rabbit.starTier}</span>
                <span class="px-2 py-0.5 rounded-md bg-cyan-500/20 text-cyan-200 border border-cyan-400/30">รู้จักตัวเอง: ${rabbit.awarenessTier}</span>
              </div>
              <p class="text-xs text-indigo-100 leading-relaxed"><strong class="text-amber-200">สรุปไวบ์คำทำนาย:</strong> ${rabbit.overallProphecy}</p>
              <p class="text-[11px] text-indigo-200/85 italic">ทำไมได้เลขนี้: ${rabbit.reason}</p>
            </div>

            <div class="p-3.5 rounded-xl bg-slate-950/55 border border-cyan-300/30 space-y-2">
              <div class="text-xs font-bold text-cyan-300 flex items-center gap-1.5">
                <i data-lucide="eye" class="w-3.5 h-3.5"></i>
                กระแสที่เริ่มปรากฏในการเดินทาง: ${profile.archetypeTitle}
              </div>
              <p class="text-xs text-indigo-100 leading-relaxed">${profile.archetypeDesc}</p>
              <div class="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-1 text-xs">
                <div class="p-2.5 rounded-lg bg-emerald-500/10 border border-emerald-400/25">
                  <div class="font-semibold text-emerald-200">สิ่งที่อาจกำลังให้ความสำคัญ</div>
                  <p class="text-indigo-100/90 mt-0.5 leading-relaxed">${profile.shiningStar}</p>
                </div>
                <div class="p-2.5 rounded-lg bg-rose-500/10 border border-rose-400/25">
                  <div class="font-semibold text-rose-200">อีกด้านที่อาจกำลังทำงานอยู่</div>
                  <p class="text-indigo-100/90 mt-0.5 leading-relaxed">${profile.blindSpot}</p>
                </div>
              </div>
              <p class="text-xs text-indigo-200/90"><strong class="text-amber-200">แรงขับที่ปรากฏ:</strong> ${profile.decisionStyle}</p>
              <div class="p-2.5 rounded-lg bg-amber-400/10 border border-amber-300/30 text-xs text-amber-100">
                🌙 ภาพที่เปลี่ยนไประหว่างทาง: ${profile.growthNote}
              </div>
              <div class="p-2.5 rounded-lg bg-indigo-500/10 border border-indigo-300/25 text-xs text-indigo-100">
                <strong class="text-cyan-200">เติบโตไปพร้อมมูน่า • ${buildSharedJourneyReflection().title}</strong>
                <p class="mt-1">${buildSharedJourneyReflection().text}</p>
              </div>
              <p class="text-[11px] text-indigo-200/75">คำทำนายและบันทึกนี้เป็นมุมมองหนึ่ง คุณเลือกได้เองว่าจะเชื่อ ตีความใหม่ หรือไม่เห็นด้วย</p>
            </div>

            ${state.reflections.length > 0 ? `
              <div class="pt-2 border-t border-white/10 space-y-1">
                <div class="text-xs font-semibold text-cyan-200">🔮 โน้ตที่ได้จากการเจอเพื่อนระหว่างทาง:</div>
                ${state.reflections.map(r => `<div class="text-xs text-indigo-100/90">• <strong class="text-cyan-200">${r.title}:</strong> ${r.text}</div>`).join('')}
              </div>
            ` : ''}

            <div class="pt-1 flex flex-wrap gap-2 text-xs text-amber-200">
              <span class="px-2.5 py-1 rounded-lg bg-slate-950/60 border border-white/10">เศษเสี้ยวความจริงที่ค้นพบ ${state.truths.length}</span>
              <span class="px-2.5 py-1 rounded-lg bg-cyan-950/70 border border-cyan-400/30 text-cyan-200">ระยะทางที่เดินทางร่วมกัน ${state.stepsTraveled || 0} ก้าว</span>
              <span class="px-2.5 py-1 rounded-lg bg-amber-400/15 border border-amber-300/35 text-amber-200">Moona Lv.${deviceProfile.moonaLevel} • เดินทางมาแล้ว ${deviceProfile.playCount} รอบ</span>
            </div>
          </div>
        `;
        logEl.innerHTML = logHtml;
        logEl.scrollTop = logEl.scrollHeight;

        choicesEl.innerHTML = `
          <div class="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            <button id="btn-copy-profile" type="button" class="choice-btn w-full text-left px-4 py-3 rounded-xl bg-cyan-500/20 hover:bg-cyan-500/30 border border-cyan-300/50 text-cyan-100 font-semibold text-sm flex items-center justify-between">
              <span>แบ่งปันบันทึกการเดินทาง</span>
              <i data-lucide="copy" class="w-4 h-4"></i>
            </button>
            <button id="btn-play-again" type="button" class="choice-btn w-full text-left px-4 py-3 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-bold text-sm flex items-center justify-between">
              <span>เริ่มการเดินทางครั้งใหม่</span>
              <i data-lucide="rotate-ccw" class="w-4 h-4"></i>
            </button>
          </div>
        `;
        document.getElementById('btn-copy-profile').addEventListener('click', copyReflectionSummary);
        document.getElementById('btn-play-again').addEventListener('click', resetGame);
      } else {
        const resolvedScene = state.sceneId === 'merchant_stall' ? buildMerchantScene() : (SCENES[state.sceneId] || RANDOM_ENCOUNTERS[state.sceneId] || RANDOM_WORLD_EVENTS[state.sceneId]);
        // Recover safely when an older/corrupted Local Storage save points to a scene ID
        // that no longer exists. Previously this left the story panel blank after a JS error.
        const scene = resolvedScene || SCENES.prologue_1;
        if (!resolvedScene) {
          state.sceneId = 'prologue_1';
          state.pendingNextScene = null;
          state.logs = Array.isArray(state.logs) ? state.logs : [];
          state.logs.push({ type: 'system', text: 'กู้คืนฉากเนื้อเรื่องที่ไม่พบแล้ว • เริ่มต่อจากบทนำโดยเก็บข้อมูลการเดินทางเดิมไว้' });
          saveState();
        }
        if (!Array.isArray(scene.paragraphs)) scene.paragraphs = ['มูน่ากลับมาที่หอดูดาวเพื่อเริ่มต้นการเดินทางอีกครั้ง'];
        if (!Array.isArray(scene.choices)) scene.choices = [];
        document.getElementById('header-chapter').textContent = state.journeyChapterNumber >= 7 && state.currentChapterTitle ? state.currentChapterTitle : (scene.chapter || 'การเดินทางของมูน่า');
        document.getElementById('scene-badge').textContent = scene.badge;
        document.getElementById('scene-title').textContent = scene.title;
        document.getElementById('location-label').textContent = scene.location;
        document.getElementById('moona-mood').textContent = scene.mood;

        const recentHistory = state.logs.slice(-4).map(entry => {
          if (entry.type === 'action') {
            return `<div class="px-3 py-2 rounded-xl bg-amber-400/10 border border-amber-300/25 text-amber-100/90 text-xs sm:text-sm">${formatMarkdownText(entry.text)}</div>`;
          }
          if (entry.type === 'roll') {
            return `<div class="px-3 py-2 rounded-xl bg-indigo-500/15 border border-indigo-300/30 text-indigo-100 text-xs sm:text-sm">${formatMarkdownText(entry.text)}</div>`;
          }
          return `<div class="text-indigo-300/75 text-xs">${formatMarkdownText(entry.text)}</div>`;
        }).join('');

        const memoryDialogue = getMoonMemoryDialogue(state.sceneId);
        const lostMemoryDialogue = consumeLostMemoryNarrative();
        const memoryStory = [memoryDialogue, lostMemoryDialogue].filter(Boolean).map(p => '<p class="text-purple-100/90 italic animate-entry">' + formatMarkdownText(p) + '</p>').join('');
        const riverScene = buildRiverReading(scene, null);
        const riverPanel = `
          <section class="mt-3 rounded-xl border border-violet-300/25 bg-violet-950/35 p-3 space-y-1.5">
            <div class="flex items-center gap-2 text-[11px] font-bold text-violet-200"><span>≈</span> ใต้ผิวน้ำ • The River of Mind</div>
            <p class="text-xs leading-relaxed text-indigo-100/90"><strong class="text-violet-200">แรงขับที่อาจซ่อนอยู่:</strong> ${riverScene.drive}</p>
            <p class="text-xs leading-relaxed text-indigo-100/85"><strong class="text-violet-200">แรงต้านที่อาจกำลังทำงาน:</strong> ${riverScene.resistance}</p>
            <p class="text-xs leading-relaxed text-indigo-100/85"><strong class="text-violet-200">สิ่งที่อาจกำลังพยายามรักษา:</strong> ${riverScene.value}</p>
            <p class="text-[10px] italic text-violet-200/65">นี่เป็นเพียงมุมมองหนึ่ง ลองตรวจสอบกับความรู้สึกจริงของตัวเอง</p>
          </section>`;
        const sceneBody = scene.paragraphs.map(p => '<p class="text-indigo-50 animate-entry">' + formatMarkdownText(p) + '</p>').join('') + memoryStory + getStoryMystery(state.sceneId, scene) + getRandomEventMystery(state.sceneId, scene) + riverPanel;
        logEl.innerHTML = `
          <div class="space-y-2 pb-3 border-b border-white/10">${recentHistory}</div>
          <div class="space-y-3 pt-2">${sceneBody}</div>
        `;
        if (sideQuestEl) sideQuestEl.innerHTML = renderSideQuestBoard();
        logEl.scrollTop = logEl.scrollHeight;

        choicesEl.innerHTML = state.sceneId === 'daily_rest' ? '<div class="rounded-xl border border-amber-300/30 bg-amber-400/10 p-4 text-center text-sm text-amber-100">ครบโควตาเนื้อเรื่องหลัก 2 บทของวันนี้แล้ว<br><span class="text-xs text-indigo-100/70">ความคืบหน้าถูกบันทึกไว้ • กลับมาเล่นต่อได้ในวันถัดไป</span></div>' : scene.choices.map((ch, idx) => {
          const lackStar = ch.costStar && state.starlight < ch.costStar;
          const lackTruths = ch.requireTruths && state.truths.length < ch.requireTruths;
          const requirement = choiceRequirementState(ch, scene);
          const disabled = lackStar || lackTruths || !requirement.unlocked;

          return `
            <button
              type="button"
              data-choice-idx="${idx}"
              ${disabled ? 'disabled' : ''}
              class="choice-btn w-full text-left px-4 py-3 rounded-xl border ${
                disabled
                  ? 'bg-slate-900/40 border-white/10 opacity-50 cursor-not-allowed'
                  : 'bg-slate-900/80 border-indigo-400/30 cursor-pointer'
              } flex items-start justify-between gap-3"
            >
              <div class="flex items-start gap-2.5">
                <span class="w-5 h-5 rounded-full bg-amber-400/10 border border-amber-300/25 text-amber-200/80 text-xs flex items-center justify-center shrink-0 mt-0.5">✦</span>
                <div class="text-sm font-medium text-white leading-snug">${ch.label}</div>
                ${!requirement.unlocked ? `<div class="text-[10px] text-rose-200/80 mt-1">เส้นทางนี้ยังต้องใช้ประสบการณ์อีกเล็กน้อย</div>` : ''}
              </div>
              <i data-lucide="chevron-right" class="w-4 h-4 text-amber-300/70 shrink-0 mt-1"></i>
            </button>
          `;
        }).join('');

        choicesEl.querySelectorAll('button[data-choice-idx]').forEach(btn => {
          btn.addEventListener('click', () => {
            const idx = Number(btn.dataset.choiceIdx);
            chooseOption(idx);
          });
        });
      }

      renderAstro();
      if (window.lucide) lucide.createIcons();
    }

    // Keep a rendering boundary around the full dashboard. A failure in an optional
    // panel must never leave the main narrative area completely blank.
    function renderAll() {
      try {
        renderAllUnsafe();
      } catch (error) {
        console.error('[Rabbitastro] renderAll failed:', error);
        const logEl = document.getElementById('story-log');
        const choicesEl = document.getElementById('choices-container');
        const sceneTitleEl = document.getElementById('scene-title');
        const sceneBadgeEl = document.getElementById('scene-badge');
        const headerEl = document.getElementById('header-chapter');
        const locationEl = document.getElementById('location-label');
        const moodEl = document.getElementById('moona-mood');

        if (!Array.isArray(state.logs)) state.logs = [];
        const sceneId = state && state.sceneId;
        let scene = sceneId === 'merchant_stall'
          ? (typeof buildMerchantScene === 'function' ? buildMerchantScene() : null)
          : (SCENES[sceneId] || RANDOM_ENCOUNTERS[sceneId] || RANDOM_WORLD_EVENTS[sceneId]);
        if (!scene || typeof scene !== 'object') {
          scene = SCENES.prologue_1 || {
            chapter: 'การเดินทางของมูน่า',
            badge: 'บทนำ',
            title: 'รุ่งอรุณที่หอดูดาวบนเนินจันทร์เสี้ยว',
            location: 'หอดูดาวบนเนินจันทร์เสี้ยว',
            mood: 'มูน่ากำลังรอการเดินทางครั้งใหม่',
            paragraphs: ['มูน่ากลับมาที่หอดูดาวเพื่อเริ่มต้นการเดินทางอีกครั้ง'],
            choices: []
          };
          state.sceneId = 'prologue_1';
          state.pendingNextScene = null;
          saveState();
        }
        const paragraphs = Array.isArray(scene.paragraphs) && scene.paragraphs.length
          ? scene.paragraphs
          : ['เรื่องราวกำลังรอให้มูน่าก้าวต่อไป'];
        if (headerEl) headerEl.textContent = scene.chapter || 'การเดินทางของมูน่า';
        if (sceneBadgeEl) sceneBadgeEl.textContent = scene.badge || 'ระหว่างการเดินทาง';
        if (sceneTitleEl) sceneTitleEl.textContent = scene.title || 'เรื่องราวของมูน่า';
        if (locationEl) locationEl.textContent = scene.location || 'ระหว่างการเดินทาง';
        if (moodEl) moodEl.textContent = scene.mood || '';
        if (logEl) {
          const history = state.logs.slice(-4).map(entry =>
            '<p class="text-xs text-indigo-200/75">' + formatMarkdownText(entry && entry.text || '') + '</p>'
          ).join('');
          const story = paragraphs.map(p =>
            '<p class="text-indigo-50">' + formatMarkdownText(p) + '</p>'
          ).join('');
          logEl.innerHTML = history + '<div class="space-y-3 pt-2">' + story + '</div>' +
            '<p class="mt-3 text-xs text-amber-200/80">ระบบแสดงผลบางส่วนสะดุด แต่เนื้อเรื่องหลักยังเปิดให้อ่านได้</p>';
        }
        if (choicesEl) {
          const choices = Array.isArray(scene.choices) ? scene.choices : [];
          choicesEl.innerHTML = choices.map((choice, index) =>
            '<button type="button" data-choice-idx="' + index + '" class="choice-btn w-full text-left px-4 py-3 rounded-xl border border-indigo-400/30 bg-slate-900/80 text-white">' +
            formatMarkdownText(choice && choice.label || 'ดำเนินเรื่องต่อ') + '</button>'
          ).join('') || '<p class="text-xs text-indigo-200/70">ไม่มีตัวเลือกในฉากนี้</p>';
          choicesEl.querySelectorAll('button[data-choice-idx]').forEach(button => {
            button.addEventListener('click', () => chooseOption(Number(button.dataset.choiceIdx)));
          });
        }
      }
    }

    // 6. Core Gameplay Logic
    function chooseOption(idx) {
      refreshDailyProgress();
      if (state.ended) return;
      if (state.sceneId === 'daily_rest') { showToast('วันนี้ครบ 2 บทแล้ว กลับมาเล่นต่อได้ในวันพรุ่งนี้'); return; }
      const isRandomEnc = Boolean(RANDOM_ENCOUNTERS[state.sceneId]);
      const isWorldEvent = Boolean(RANDOM_WORLD_EVENTS[state.sceneId]);
      if (state.sceneId === 'merchant_stall') {
        const merchantChoice = buildMerchantScene().choices[idx];
        if (merchantChoice) handleMerchantTrade(merchantChoice);
        return;
      }
      const scene = SCENES[state.sceneId] || RANDOM_ENCOUNTERS[state.sceneId] || RANDOM_WORLD_EVENTS[state.sceneId];
      const ch = scene && scene.choices[idx];
      if (!ch) return;

      const requirement = choiceRequirementState(ch, scene);
      if (!requirement.unlocked) { AudioEngine.warn(); showToast('เส้นทางนี้ยังไม่เปิดออกในตอนนี้ ลองเติบโตและสำรวจโลกต่อไปก่อนนะ'); return; }
      if (ch.costStar && state.starlight < ch.costStar) {
        AudioEngine.warn();
        showToast('พลังดาวไม่พอแฮะ ลองกดใช้ของในกระเป๋าดูก่อนนะ');
        return;
      }
      if (ch.requireTruths && state.truths.length < ch.requireTruths) {
        AudioEngine.warn();
        showToast(`ต้องมีเศษเสี้ยวสัจธรรมอย่างน้อย ${ch.requireTruths} ชิ้นก่อนนะ`);
        return;
      }

      progressSideQuests('decision');
      if (isRandomEnc || isWorldEvent) progressSideQuests('event');
      recordNarrativeMemory(state.sceneId, scene, ch, isRandomEnc, isWorldEvent);

      if (ch.costStar) {
        state.starlight = Math.max(0, state.starlight - ch.costStar);
      }
      if (ch.exp) addCharacterExp(ch.exp, 'การตัดสินใจใน ' + (scene.badge || scene.title));

      if (ch.check) {
        const roll = Math.floor(Math.random() * 4) + 1;
        const statVal = state[ch.check.stat] || 0;
        const skillBonus = astroCheckBonus(ch.check.stat);
        const total = statVal + roll + skillBonus;
        const hungerPenalty = hungerChallengePenalty();
        const hiddenTarget = Math.max(2, Math.min(12, ch.check.target + (Number(state.challengeShift) || 0) + hungerPenalty));
        const passed = total >= hiddenTarget;
        state.logs.push({
          type: 'roll',
          text: `${passed ? '✨ จังหวะนี้เป็นใจให้มูน่า' : '🌙 ครั้งนี้ยังไม่เป็นอย่างหวัง'} ${passed ? ch.check.successMsg : ch.check.failMsg}`
        });
        if (passed) {
          AudioEngine.success();
        } else {
          AudioEngine.warn();
          state.spirit = Math.max(0, state.spirit - 8);
        }
      } else if (ch.log) {
        AudioEngine.click();
        state.logs.push({ type: 'action', text: ch.log });
      }

      if (ch.effects) {
        if (ch.effects.wisdom) state.wisdom = Math.max(0, state.wisdom + ch.effects.wisdom);
        if (ch.effects.empathy) state.empathy = Math.max(0, state.empathy + ch.effects.empathy);
        if (ch.effects.courage) state.courage = Math.max(0, state.courage + ch.effects.courage);
        if (ch.effects.spirit) state.spirit = Math.max(0, Math.min(state.maxSpirit, state.spirit + ch.effects.spirit));
        if (ch.effects.starlight) state.starlight = Math.max(0, Math.min(state.maxStarlight, state.starlight + ch.effects.starlight));
        if (ch.effects.awareness) state.selfAwareness = Math.max(1, Math.min(10, ((typeof state.selfAwareness === 'number') ? state.selfAwareness : 1) + ch.effects.awareness));
        if (ch.effects.addItem) {
          const added = addInventoryItem(ch.effects.addItem);
          const item = ITEMS_DB[ch.effects.addItem];
          if (added && item) showToast('มูน่าได้รับ ' + item.name + ' จากการเดินทางแล้ว');
        }
        if (ch.effects.addTruth && !state.truths.includes(ch.effects.addTruth)) {
          state.truths.push(ch.effects.addTruth);
          AudioEngine.chime();
          showToast('ค้นพบเศษเสี้ยวสัจธรรมใหม่!');
        }
        if (ch.effects.addTruth2 && !state.truths.includes(ch.effects.addTruth2)) {
          state.truths.push(ch.effects.addTruth2);
        }
      }

      // ทุกสถานการณ์สุ่มให้ไอเทมตามสถานที่ ตัวละคร และเนื้อเรื่องของเหตุการณ์
      if (isRandomEnc || isWorldEvent) grantStoryItemDrop(scene, state.sceneId);

      // Unlock healing keyword (20 total)
      if (!Array.isArray(state.healingKeywords)) state.healingKeywords = [];
      const kwPool = HEALING_KEYWORDS_DB.map(k => k.id).filter(id => !state.healingKeywords.includes(id));
      if (kwPool.length > 0) {
        const pickedKwId = (isRandomEnc || isWorldEvent)
          ? kwPool[Math.floor(Math.random() * kwPool.length)]
          : kwPool[0];
        state.healingKeywords.push(pickedKwId);
        const kwObj = HEALING_KEYWORDS_DB.find(k => k.id === pickedKwId);
        if (kwObj && (isRandomEnc || isWorldEvent)) {
          state.logs.push({ type: 'system', text: `💖 ปลดล็อก${kwObj.title}` });
          showToast(`ปลดล็อก${kwObj.title}`);
        }
      }

      // Record per-episode self-analysis for EVERY choice
      if (!Array.isArray(state.episodeAnalyses)) state.episodeAnalyses = [];
      const epAnalysis = buildEpisodeAnalysis(scene, ch, isRandomEnc, isWorldEvent, state.episodeAnalyses.length + 1);
      state.episodeAnalyses.push(epAnalysis);
      recordSharedJourneyGrowth(epAnalysis);

      if (ch.playerInsight) {
        state.reflections.push(ch.playerInsight);
        showToast(`บันทึกสมุดสะท้อนตัวตน: ${ch.playerInsight.title}`);
      }

      if (state.spirit <= 0) {
        triggerEnding('rest_ending');
        return;
      }

      advanceTime();
      recordDistanceProgress();


      if (isRandomEnc || isWorldEvent) {
        state.randomFindsInChapter = (state.randomFindsInChapter || 0) + 1;
        if (!Array.isArray(state.chapterTitleParts)) state.chapterTitleParts = [];
        state.chapterTitleParts.push({ event: scene.title || 'เหตุการณ์ระหว่างทาง', answer: ch.label || 'การตัดสินใจ' });
        const nextScene = state.pendingNextScene || 'journey_loop_start';
        state.pendingNextScene = null;

        if (isRandomCycleComplete()) {
          if (nextScene === 'journey_loop_start' && state.randomFindsInChapter >= 5) {
            if (!state.chapter6Completed) state.chapter6Completed = true;
            markChapterCompleted();
          }
          state.sceneId = 'elder_truth_finale';
          state.logs.push({ type: 'system', text: 'ค้นพบครบทั้ง 150 ตัวละครและ 150 เหตุการณ์แล้ว ปู่โหราปรากฏตัวเพื่อถามบทเรียนจากการเดินทาง' });
        } else if (state.randomFindsInChapter < 5) {
          queueNextRandomEncounter(nextScene);
        } else if (nextScene === 'journey_loop_start') {
          if (!state.chapter6Completed) {
            state.chapter6Completed = true;
            state.journeyChapterNumber = 7;
          } else {
            state.journeyChapterNumber = (state.journeyChapterNumber || 7) + 1;
          }
          state.currentChapterTitle = makeUniqueJourneyChapterTitle();
          state.randomFindsInChapter = 0;
          state.chapterTitleParts = [];
          const dailyFull = markChapterCompleted();
          if (dailyFull) {
            state.dailyLockedNextScene = 'journey_loop_start';
            state.sceneId = 'daily_rest';
          } else {
            queueNextRandomEncounter('journey_loop_start');
          }
        } else {
          advanceToMainScene(nextScene);
        }
        saveState();
        renderAll();
        return;
      }

      if (ch.next === 'finale_resolve') {
        if (state.sceneId === 'elder_truth_finale') {
          resolveFinale();
        } else {
          advanceToMainScene('ch6_threshold');
          saveState();
          renderAll();
        }
      } else if (state.sceneId === 'ch6_threshold') {
        state.randomFindsInChapter = 0;
        state.chapterTitleParts = [];
        queueNextRandomEncounter('journey_loop_start');
        saveState();
        renderAll();
      } else {
        const nextScene = ch.next || state.sceneId;
        if (sceneChapterNumber(state.sceneId) > 0 && (state.randomFindsInChapter || 0) < 5) {
          queueNextRandomEncounter(nextScene);
        } else {
          advanceToMainScene(nextScene);
        }
        saveState();
        renderAll();
      }
    }

    function resolveFinale() {
      let endingId = 'empathy_ending';
      if (state.truths.length >= 5 && state.wisdom >= 7 && state.empathy >= 7 && state.courage >= 6 && state.spirit >= 60) {
        endingId = 'true_moona';
      } else if (state.selfAwareness >= 8 && state.spirit >= 50) {
        endingId = 'self_awakened';
      } else if (state.starlight >= 8 && state.wisdom >= 6) {
        endingId = 'starlight_master';
      } else if (state.empathy >= 8 && state.spirit >= 70) {
        endingId = 'healer_sanctuary';
      } else if (state.wisdom >= 8 && (state.usedAstrolabeCount || 0) >= 2) {
        endingId = 'cosmic_strategist';
      } else if (state.courage >= 8 && state.spirit >= 45) {
        endingId = 'fearless_trailblazer';
      } else if (state.empathy >= state.wisdom && state.empathy >= state.courage) {
        endingId = 'empathy_ending';
      } else if (state.wisdom >= state.empathy && state.wisdom >= state.courage) {
        endingId = 'wisdom_ending';
      } else {
        endingId = 'courage_ending';
      }
      triggerEnding(endingId);
    }

    function triggerEnding(endingId) {
      state.ended = endingId;
      if (!state.unlockedEndings.includes(endingId)) {
        state.unlockedEndings.push(endingId);
        saveUnlockedEndings(state.unlockedEndings);
      }
      AudioEngine.chime();
      saveState();
      renderAll();
    }

    function resetGame() {
      AudioEngine.click();
      deviceProfile = incrementDevicePlayCount();
      const dailyCarry = { dailyQuotaDate: state.dailyQuotaDate, chaptersPlayedToday: state.chaptersPlayedToday, dailyCurrentChapter: 0, dailyLockedNextScene: (state.chaptersPlayedToday || 0) >= 2 ? 'ch1_forest_entry' : null, lastPlayedDate: state.lastPlayedDate, lastCompletedDate: state.lastCompletedDate, loginStreak: state.loginStreak, streakCycleId: state.streakCycleId, streakRewardClaims: state.streakRewardClaims };
      state = createInitialState();
      Object.assign(state, dailyCarry);
      if ((state.chaptersPlayedToday || 0) >= 2) state.sceneId = 'daily_rest';
      saveState();
      renderAll();
      showToast(`เริ่มรอบที่ ${deviceProfile.playCount}! ระดับการเดินทางของมูน่าเพิ่มเป็น Lv.${deviceProfile.moonaLevel}`);
    }

    // 7. Header Controls & Keyboard Shortcuts
    document.getElementById('btn-sound').addEventListener('click', () => {
      const muted = AudioEngine.toggleMute();
      const icon = document.getElementById('sound-icon');
      icon.setAttribute('data-lucide', muted ? 'volume-x' : 'volume-2');
      if (window.lucide) lucide.createIcons();
      if (!muted) AudioEngine.chime();
      showToast(muted ? 'ปิดเสียงเอฟเฟกต์แล้ว' : 'เปิดเสียงเอฟเฟกต์แล้ว');
    });

    document.getElementById('btn-astrolabe').addEventListener('click', () => {
      if (state.ended) {
        showToast('รอบนี้จบแล้ว กดรีสตาร์ตเพื่อเล่นใหม่ได้เลย');
        return;
      }
      if (state.starlight < 1) {
        AudioEngine.warn();
        showToast('พลังดาวไม่พอ (ต้องใช้ 1 ระดับในการสแกน)');
        return;
      }
      state.starlight -= 1;
      state.usedAstrolabeCount = (state.usedAstrolabeCount || 0) + 1;
      const scene = SCENES[state.sceneId] || RANDOM_ENCOUNTERS[state.sceneId] || RANDOM_WORLD_EVENTS[state.sceneId];
      AudioEngine.chime();
      saveState();
      renderAll();
      openModal(
        '<i data-lucide="orbit" class="w-4 h-4 text-amber-300"></i> ทริคจากเข็มทิศดารา',
        `<p class="text-indigo-100 leading-relaxed">${scene.hint}</p>`
      );
    });

    document.getElementById('btn-rabbit-num').addEventListener('click', () => {
      AudioEngine.click();
      const current = analyzeRabbitNumber(state);
      const body = `
        <div class="p-3 rounded-xl bg-amber-400/15 border border-amber-300/40 space-y-1.5">
          <div class="flex items-center justify-between">
            <span class="font-bold text-xs text-amber-200">เลขโหรปัจจุบัน: หมายเลข ${current.num} (${current.name})</span>
            <span class="px-2 py-0.5 rounded-full bg-amber-400 text-slate-950 text-[10px] font-bold">${current.trait}</span>
          </div>
          <p class="text-xs text-indigo-100 leading-relaxed">${current.overallProphecy}</p>
          <p class="text-[11px] text-amber-200/90 italic">${current.reason}</p>
        </div>
        <div class="space-y-2 pt-1">
          ${RABBIT_BEHAVIORS_9.map(b => {
            const active = b.num === current.num;
            return `
              <div class="p-2.5 rounded-xl border ${active ? 'bg-amber-400/15 border-amber-300/50' : 'bg-slate-900/50 border-white/10 opacity-75'}">
                <div class="flex items-center justify-between gap-2">
                  <span class="font-bold text-xs ${active ? 'text-amber-200' : 'text-indigo-200'}">${b.num}. ${b.name}</span>
                  <span class="text-[10px] px-2 py-0.5 rounded-full bg-slate-950/60 text-indigo-200">${b.trait}</span>
                </div>
                <p class="text-[11px] mt-1 text-indigo-100/85">${b.behavior}</p>
              </div>
            `;
          }).join('')}
        </div>
      `;
      openModal('<i data-lucide="moon-star" class="w-4 h-4 text-amber-300"></i> เช็กไวบ์เลขโหรกระต่ายทั้ง 9', body);
    });

    document.getElementById('btn-reflections').addEventListener('click', () => {
      AudioEngine.click();
      const profile = buildSelfDiscoveryProfile(state);
      const rabbit = analyzeRabbitNumber(state);
      const analyses = state.episodeAnalyses || [];
      const totalTraitPts = Math.max(1, (state.wisdom || 0) + (state.empathy || 0) + (state.courage || 0));
      const wPct = Math.round(((state.wisdom || 0) / totalTraitPts) * 100);
      const ePct = Math.round(((state.empathy || 0) / totalTraitPts) * 100);
      const cPct = Math.max(0, 100 - wPct - ePct);

      const overallHtml = `
        <div class="p-3.5 rounded-xl bg-gradient-to-br from-cyan-500/15 to-indigo-900/40 border border-cyan-300/40 space-y-2.5">
          <div class="flex items-center justify-between gap-2">
            <span class="font-bold text-xs text-cyan-200">📊 อ่านกระแสใจจากการเดินทางทั้งหมด (${analyses.length} ตอน • Lv.${deviceProfile.moonaLevel} ${getDeviceSelfLevelTitle(deviceProfile.moonaLevel)})</span>
            <span class="px-2 py-0.5 rounded-full bg-amber-400 text-slate-950 text-[10px] font-bold">เลขโหร No.${rabbit.num}</span>
          </div>
          <div class="text-sm font-bold text-white">${profile.archetypeTitle}</div>
          <p class="text-xs text-indigo-100 leading-relaxed">${profile.archetypeDesc}</p>
          <div class="grid grid-cols-3 gap-1.5 text-[11px] text-center">
            <div class="p-1.5 rounded-lg bg-slate-950/60 border border-indigo-400/25 text-indigo-200">ปัญญาโหร ${wPct}%</div>
            <div class="p-1.5 rounded-lg bg-slate-950/60 border border-emerald-400/25 text-emerald-200">เมตตา ${ePct}%</div>
            <div class="p-1.5 rounded-lg bg-slate-950/60 border border-amber-400/25 text-amber-200">ความกล้า ${cPct}%</div>
          </div>
          <div class="text-[11px] text-indigo-200/90 space-y-1">
            <div><strong class="text-emerald-300">สิ่งที่อาจกำลังให้ความสำคัญ:</strong> ${profile.shiningStar}</div>
            <div><strong class="text-rose-300">อีกด้านที่อาจกำลังทำงานอยู่:</strong> ${profile.blindSpot}</div>
            <div><strong class="text-amber-300">แรงขับที่ปรากฏร่วมกัน:</strong> ${profile.decisionStyle}</div>
            <div><strong class="text-cyan-300">การเปลี่ยนแปลงระหว่างทาง:</strong> ${profile.growthNote}</div>
          </div>
        </div>
      `;

      const perEpisodeHtml = analyses.length === 0
        ? '<p class="text-indigo-200/80 text-xs leading-relaxed">ยังไม่มีการตอบในตอนใดเลย ลองเลือกตัวเลือกแรกเพื่อเริ่มบันทึกการวิเคราะห์ตัวตนดูนะ!</p>'
        : analyses.map(a => `
            <div class="p-3 rounded-xl border bg-slate-900/65 border-cyan-300/25 space-y-1">
              <div class="flex items-center justify-between gap-2">
                <span class="font-bold text-xs text-cyan-200">ตอนที่ ${a.step}: ${a.sceneTitle}</span>
                <span class="text-[10px] px-2 py-0.5 rounded-full bg-cyan-500/20 text-cyan-200 border border-cyan-400/30">${a.styleTag}</span>
              </div>
              <div class="text-[11px] text-amber-200/90">สิ่งที่เลือก: "${a.choiceLabel}"</div>
              <div class="text-xs font-semibold text-white pt-0.5">${a.title}</div>
              <p class="text-xs text-indigo-100/90 leading-relaxed">${a.text}</p>
            </div>
          `).join('');

      openModal(
        '<i data-lucide="eye" class="w-4 h-4 text-cyan-300"></i> สมุดอ่านกระแสใจ (รายตอน & ภาพรวม)',
        overallHtml + '<div class="p-3 rounded-xl bg-indigo-500/10 border border-indigo-300/25 text-xs text-indigo-100"><strong class="text-cyan-200">เติบโตไปพร้อมมูน่า • ' + buildSharedJourneyReflection().title + '</strong><p class="mt-1">' + buildSharedJourneyReflection().text + '</p></div><div class="text-xs font-bold text-cyan-200 pt-1">📝 บันทึกมุมมองที่ปรากฏใต้การเลือกแต่ละตอน</div>' + perEpisodeHtml
      );
    });

    document.getElementById('btn-truths').addEventListener('click', () => {
      AudioEngine.click();
      const body = TRUTHS_DB.map(t => {
        const unlocked = state.truths.includes(t.id);
        return `
          <div class="p-3 rounded-xl border ${unlocked ? 'bg-amber-400/10 border-amber-300/40' : 'bg-slate-900/50 border-white/10 opacity-60'}">
            <div class="font-bold text-xs ${unlocked ? 'text-amber-200' : 'text-indigo-300'}">${unlocked ? t.title : '??? (ยังไม่ค้นพบ)'}</div>
            <p class="text-xs mt-1 text-indigo-100/90">${unlocked ? t.text : 'ออกสำรวจและเปิดใจรับฟังเรื่องราวในเนื้อเรื่องหลักเพื่อค้นพบเศษเสี้ยวสัจธรรมนี้'}</p>
          </div>
        `;
      }).join('');
      openModal('<i data-lucide="sparkles" class="w-4 h-4 text-amber-300"></i> เศษเสี้ยวสัจธรรมทั้ง 5 (' + state.truths.length + '/5)', body);
    });

    document.getElementById('btn-keywords').addEventListener('click', () => {
      AudioEngine.click();
      const kwList = state.healingKeywords || [];
      const body = HEALING_KEYWORDS_DB.map(k => {
        const unlocked = kwList.includes(k.id);
        return `
          <div class="p-3 rounded-xl border ${unlocked ? 'bg-rose-400/10 border-rose-300/40' : 'bg-slate-900/50 border-white/10 opacity-60'}">
            <div class="font-bold text-xs ${unlocked ? 'text-rose-200' : 'text-indigo-300'}">${unlocked ? k.title : '??? (ยังไม่ปลดล็อก)'}</div>
            <p class="text-xs mt-1 text-indigo-100/90">${unlocked ? k.text : 'เล่นต่อเนื่องและสำรวจอีเวนต์ระหว่างทางเพื่อปลดล็อกคีย์เวิร์ดฮีลใจนี้'}</p>
          </div>
        `;
      }).join('');
      openModal('<i data-lucide="heart-handshake" class="w-4 h-4 text-rose-300"></i> คีย์เวิร์ดฮีลใจทั้ง 20 (' + kwList.length + '/20)', body);
    });

    document.getElementById('btn-endings').addEventListener('click', () => {
      AudioEngine.click();
      const body = Object.values(ENDINGS_DB).map(e => {
        const unlocked = state.unlockedEndings.includes(e.id);
        return `
          <div class="p-3 rounded-xl border ${unlocked ? 'bg-purple-500/15 border-purple-300/40' : 'bg-slate-900/50 border-white/10 opacity-60'}">
            <div class="flex items-center justify-between gap-2">
              <span class="font-bold text-xs ${unlocked ? 'text-purple-200' : 'text-indigo-300'}">${unlocked ? e.title : 'ฉากจบที่ยังล็อกอยู่'}</span>
              <span class="text-[10px] px-2 py-0.5 rounded-full bg-slate-950/60 text-indigo-200">${e.badge}</span>
            </div>
            <p class="text-xs mt-1 text-indigo-100/90">${unlocked ? e.summary : 'ลองเปลี่ยนสายการเลือกดู เผื่อจะปลดล็อกฉากจบนี้ได้!'}</p>
          </div>
        `;
      }).join('');
      openModal('<i data-lucide="book-open" class="w-4 h-4 text-purple-300"></i> รวมฉากจบทั้งหมด (' + state.unlockedEndings.length + '/10)', body);
    });

    document.getElementById('btn-restart').addEventListener('click', () => {
      AudioEngine.click();
      openModal(
        '<i data-lucide="rotate-ccw" class="w-4 h-4 text-rose-300"></i> รีสตาร์ตเกมใหม่ไหม?',
        '<p class="text-indigo-100">อยากรีเซ็ตรอบนี้แล้วกลับไปเริ่มที่หอดูดาวใหม่เลยไหม? (ฉากจบที่เคยปลดล็อกแล้วยังอยู่ครบนะ)</p>',
        `
          <button id="modal-cancel-reset" type="button" class="px-3.5 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-indigo-200 text-xs font-medium transition">ยกเลิก</button>
          <button id="modal-confirm-reset" type="button" class="px-4 py-1.5 rounded-xl bg-rose-500 hover:bg-rose-400 text-white text-xs font-bold transition">รีสตาร์ตเลย</button>
        `
      );
      document.getElementById('modal-cancel-reset').addEventListener('click', closeModal);
      document.getElementById('modal-confirm-reset').addEventListener('click', () => {
        closeModal();
        resetGame();
      });
    });

    document.getElementById('modal-close').addEventListener('click', closeModal);
    document.getElementById('modal-overlay').addEventListener('click', (e) => {
      if (e.target.id === 'modal-overlay') closeModal();
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        closeModal();
        return;
      }
      const modalOpen = !document.getElementById('modal-overlay').classList.contains('hidden');
      if (modalOpen) return;
      if (['1', '2', '3', '4', '5'].includes(e.key)) {
        const idx = Number(e.key) - 1;
        chooseOption(idx);
      }
    });

    // 8. First-Time Player Tutorial (Only when no Local Storage record exists)
    const TUTORIAL_STEPS = [
      {
        badge: 'Step 1/4 • ยินดีต้อนรับ',
        title: '🌙 สวัสดี! นี่คือ มูน่า: โหรกระต่ายสายมู',
        body: `
          <p class="text-xs sm:text-sm text-indigo-100 leading-relaxed">
            คุณจะได้รับบทเป็น <strong>มูน่า</strong> โหรกระต่ายฝึกหัดที่ออกเดินทางตามหาความหมายของโหราศาสตร์จากโน้ตที่ปู่โหราทิ้งไว้
          </p>
          <div class="p-3 rounded-xl bg-amber-400/10 border border-amber-300/30 text-xs text-amber-100 leading-relaxed">
            ✨ เกมนี้ไม่ได้แค่เล่นเอาเนื้อเรื่อง แต่ทุกคำตอบของคุณจะช่วยสะท้อนตัวตนและเช็กอินใจตัวเองไปพร้อมกัน!
          </div>
        `
      },
      {
        badge: 'Step 2/4 • ค่าพลัง & การเลือก',
        title: '⚡ ค่าพลังเริ่มต้น & ช้อยส์แบบ No Spoil',
        body: `
          <ul class="space-y-2 text-xs text-indigo-100 leading-relaxed">
            <li>• <strong class="text-rose-300">แบตใจ (เริ่ม 100)</strong>, <strong class="text-amber-300">พลังดาว (10 ระดับ เริ่มที่ 5)</strong>, <strong class="text-cyan-300">รู้จักตัวเอง (10 ระดับ เริ่มที่ 1)</strong></li>
            <li>• <strong class="text-indigo-200">ปัญญาโหร / เมตตา / ความกล้า</strong> เริ่มต้นที่ <strong>5</strong> เท่ากันทุกสาย</li>
            <li>• ปุ่มตัวเลือกจะ <strong>ไม่บอกผลลัพธ์ล่วงหน้า</strong> เพื่อให้คุณเลือกตามความรู้สึกจริง โดยทุกคำตอบจะบวกหรือลบค่าพลังของคุณ</li>
          </ul>
        `
      },
      {
        badge: 'Step 3/4 • ไอเทม & เวลา',
        title: '🧭 เข็มทิศดารา ไอเทม และกลางวัน-กลางคืน',
        body: `
          <ul class="space-y-2 text-xs text-indigo-100 leading-relaxed">
            <li>• <strong>กระเป๋าของมูน่า:</strong> กดใช้ชาหรือผงละอองดาวเพื่อเติมแบตใจและพลังดาวได้ตลอด</li>
            <li>• <strong>ส่องเข็มทิศดารา:</strong> ใช้พลังดาว 1 ระดับเพื่อขอดูคำใบ้ในฉากนั้นๆ</li>
            <li>• <strong>ระบบกลางวัน-กลางคืน:</strong> เวลาจะเปลี่ยนไปตามการเดินทาง กลางวันช่วยเติมแบตใจ ส่วนกลางคืนช่วยเติมพลังดาว</li>
          </ul>
        `
      },
      {
        badge: 'Step 4/4 • ของสะสม & เลเวลเครื่องนี้',
        title: '📖 สมุดสะท้อนตัวตน & เลเวลเข้าใจตัวเอง',
        body: `
          <ul class="space-y-2 text-xs text-indigo-100 leading-relaxed">
            <li>• สะสม <strong>เศษเสี้ยวสัจธรรม (5 แบบ)</strong>, <strong>คีย์เวิร์ดฮีลใจ (20 ข้อความ)</strong>, และปลดล็อก <strong>ฉากจบ 10 แบบ</strong></li>
            <li>• เปิดดู <strong>สมุดสะท้อนตัวตน</strong> เพื่ออ่านบทวิเคราะห์ตัวตนจากการตอบแต่ละตอนและภาพรวมทั้งเกม</li>
            <li>• <strong>Local Storage:</strong> เลเวลเข้าใจตัวเองของมูน่าบนอุปกรณ์นี้จะอัปขึ้นตามจำนวนรอบที่กดเล่น!</li>
            <li>• <strong>Astrology Skill Tree:</strong> ใช้ Skill Point เพิ่มระดับสกิลใน 4 สาย เมื่อสกิลก่อนหน้าถึง Lv.2 จะปลดล็อกสกิลถัดไปในสายนั้น</li>
          </ul>
        `
      }
    ];

    let currentTutorialStep = 0;

    function markTutorialDone() {
      try {
        localStorage.setItem(TUTORIAL_KEY, '1');
      } catch (_) {}
    }

    function openTutorialModal(stepIdx = 0) {
      currentTutorialStep = Math.max(0, Math.min(TUTORIAL_STEPS.length - 1, stepIdx));
      const step = TUTORIAL_STEPS[currentTutorialStep];
      const isFirst = currentTutorialStep === 0;
      const isLast = currentTutorialStep === TUTORIAL_STEPS.length - 1;

      const bodyHtml = `
        <div class="space-y-3">
          <div class="inline-block px-2.5 py-0.5 rounded-full bg-cyan-500/20 border border-cyan-300/40 text-[11px] font-semibold text-cyan-200">
            ${step.badge}
          </div>
          <div class="text-sm sm:text-base font-bold text-white">${step.title}</div>
          ${step.body}
        </div>
      `;

      const footerHtml = `
        <div class="w-full flex items-center justify-between gap-2">
          <button id="tut-skip-btn" type="button" class="px-3 py-1.5 rounded-xl bg-slate-800/80 hover:bg-slate-700 text-indigo-200 text-xs font-medium transition">
            ข้าม Tutorial
          </button>
          <div class="flex items-center gap-2">
            ${!isFirst ? '<button id="tut-prev-btn" type="button" class="px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-indigo-100 text-xs font-medium transition">ย้อนกลับ</button>' : ''}
            <button id="tut-next-btn" type="button" class="px-4 py-1.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 text-xs font-bold transition">
              ${isLast ? 'เริ่มออกเดินทางเลย!' : 'ถัดไป'}
            </button>
          </div>
        </div>
      `;

      openModal('<i data-lucide="sparkles" class="w-4 h-4 text-amber-300"></i> แนะนำการเล่นสำหรับครั้งแรก', bodyHtml, footerHtml);

      document.getElementById('tut-skip-btn').addEventListener('click', () => {
        AudioEngine.click();
        markTutorialDone();
        closeModal();
      });
      const prevBtn = document.getElementById('tut-prev-btn');
      if (prevBtn) {
        prevBtn.addEventListener('click', () => {
          AudioEngine.click();
          openTutorialModal(currentTutorialStep - 1);
        });
      }
      document.getElementById('tut-next-btn').addEventListener('click', () => {
        AudioEngine.click();
        if (isLast) {
          markTutorialDone();
          closeModal();
        } else {
          openTutorialModal(currentTutorialStep + 1);
        }
      });
    }

    
    // RABBITASTRO NATAL SYSTEM v1: additive feature; legacy game formulas are unchanged.
    const ASTRO_SKILL_PATHS = [
      { id: 'seer', name: 'Seer', subtitle: 'สายปัญญาโหร • อ่านรูปแบบและความจริง' },
      { id: 'elementalist', name: 'Elementalist', subtitle: 'สายพลังธาตุ • เปลี่ยนความเข้าใจเป็นการลงมือทำ' },
      { id: 'stargazer', name: 'Stargazer', subtitle: 'สายดารา • อ่านจังหวะและความสัมพันธ์' },
      { id: 'shadowWalker', name: 'Shadow Walker', subtitle: 'สายเงา • เผชิญแรงขับและบูรณาการตัวตน' }
    ];
    const ASTRO_SKILLS = [
      { id: 'seer', name: 'อ่านรหัสดาว', path: 'seer', tier: 1, maxLevel: 3, costPerLevel: 1, requires: [], stat: 'wisdom', bonus: 1, condition: 'always', effect: 'เพิ่มโบนัสปัญญาโหร +1 ต่อระดับ' },
      { id: 'seer_insight', name: 'มองทะลุรูปแบบ', path: 'seer', tier: 2, maxLevel: 3, costPerLevel: 1, requires: [{ id: 'seer', level: 2 }], stat: 'wisdom', bonus: 1, condition: 'always', effect: 'เพิ่มโบนัสปัญญาโหร +1 ต่อระดับ' },
      { id: 'seer_oracle', name: 'ญาณหยั่งรู้', path: 'seer', tier: 3, maxLevel: 3, costPerLevel: 2, requires: [{ id: 'seer_insight', level: 2 }], stat: 'wisdom', bonus: 1, condition: 'truths2', effect: 'เพิ่มโบนัสปัญญาโหรเมื่อสะสมสัจธรรมอย่างน้อย 2 ชิ้น' },
      { id: 'elementalist', name: 'ประสานธาตุ', path: 'elementalist', tier: 1, maxLevel: 3, costPerLevel: 2, requires: [], stat: 'courage', bonus: 1, condition: 'always', effect: 'เพิ่มโบนัสความกล้า +1 ต่อระดับ' },
      { id: 'elemental_flow', name: 'กระแสธาตุ', path: 'elementalist', tier: 2, maxLevel: 3, costPerLevel: 1, requires: [{ id: 'elementalist', level: 2 }], stat: 'courage', bonus: 1, condition: 'starlight5', effect: 'เพิ่มโบนัสความกล้าเมื่อพลังดาวอย่างน้อย 5' },
      { id: 'elemental_synthesis', name: 'หลอมรวมธาตุ', path: 'elementalist', tier: 3, maxLevel: 3, costPerLevel: 2, requires: [{ id: 'elemental_flow', level: 2 }], stat: 'courage', bonus: 1, condition: 'wisdom7', effect: 'เพิ่มโบนัสความกล้าเมื่อปัญญาโหรอย่างน้อย 7' },
      { id: 'stargazer', name: 'อ่านจังหวะดารา', path: 'stargazer', tier: 1, maxLevel: 3, costPerLevel: 2, requires: [], stat: 'wisdom', bonus: 1, condition: 'night', effect: 'เพิ่มโบนัสปัญญาโหรในช่วงกลางคืน' },
      { id: 'constellation_reader', name: 'ถอดรหัสกลุ่มดาว', path: 'stargazer', tier: 2, maxLevel: 3, costPerLevel: 1, requires: [{ id: 'stargazer', level: 2 }], stat: 'wisdom', bonus: 1, condition: 'night', effect: 'เพิ่มโบนัสปัญญาโหรในช่วงกลางคืน' },
      { id: 'celestial_timing', name: 'จังหวะจักรวาล', path: 'stargazer', tier: 3, maxLevel: 3, costPerLevel: 2, requires: [{ id: 'constellation_reader', level: 2 }], stat: 'wisdom', bonus: 1, condition: 'nightAwareness5', effect: 'เพิ่มโบนัสปัญญาโหรยามค่ำเมื่อ Self-Awareness อย่างน้อย 5' },
      { id: 'shadowWalker', name: 'เผชิญเงา', path: 'shadowWalker', tier: 1, maxLevel: 3, costPerLevel: 3, requires: [], stat: 'courage', bonus: 1, condition: 'awareness4', effect: 'เพิ่มโบนัสความกล้าเมื่อ Self-Awareness อย่างน้อย 4' },
      { id: 'shadow_integration', name: 'ผสานด้านเงา', path: 'shadowWalker', tier: 2, maxLevel: 3, costPerLevel: 1, requires: [{ id: 'shadowWalker', level: 2 }], stat: 'courage', bonus: 1, condition: 'awareness5Empathy7', effect: 'เพิ่มโบนัสความกล้าเมื่อ Self-Awareness 5 และเมตตา 7 ขึ้นไป' },
      { id: 'eclipse_guardian', name: 'ผู้พิทักษ์คราส', path: 'shadowWalker', tier: 3, maxLevel: 3, costPerLevel: 2, requires: [{ id: 'shadow_integration', level: 2 }], stat: 'courage', bonus: 1, condition: 'awareness7', effect: 'เพิ่มโบนัสความกล้าเมื่อ Self-Awareness อย่างน้อย 7' }
    ];    const STORY_MYSTERY = JSON.parse(`{"1":{"whisper":"เสียงกระซิบจากแนวสนเรียกชื่อมูน่าด้วยน้ำเสียงของปู่โหรา ทั้งที่ไม่มีใครอยู่ตรงนั้น เมื่อหันกลับไป รอยเท้าคู่หนึ่งกลับหันปลายเท้าเข้าหาป่า","clue":"ใต้เปลือกสนมีตราพระจันทร์เสี้ยวซ้อนกันสามชั้น พร้อมข้อความว่า ครั้งนี้อย่าเชื่อแผนที่","shadow":"ในแอ่งน้ำ มูน่าเห็นเงาของตัวเองยืนอยู่ข้างหลัง ทั้งที่ตัวจริงยืนอยู่เพียงลำพัง"},"2":{"whisper":"นาฬิกาทุกเรือนในตลาดเดินไม่ตรงกัน แต่จะหยุดพร้อมกันเมื่อมูน่าเอ่ยชื่อปู่โหรา พ่อค้าบางคนรีบหลบสายตาเหมือนเคยพบเธอมาแล้ว","clue":"บัญชีเก่าบันทึกชื่อมูน่าไว้ก่อนวันที่เธอเกิดหลายสิบปี พร้อมลายมือปู่โหราว่า อย่าให้เธอเห็นฉบับเต็ม","shadow":"เสียงระฆังดังขึ้นจากหอนาฬิกาที่ไม่มีระฆัง"},"3":{"whisper":"ผิวน้ำสะท้อนท้องฟ้าที่ไม่มีดาว แต่กลุ่มดาวรูปกระต่ายกลับปรากฏในน้ำ ทั้งที่บนฟ้าจริงไม่มีอยู่","clue":"เงาสะท้อนขยับช้ากว่ามูน่าหนึ่งจังหวะ และริมฝีปากของมันพูดว่า อย่าตามหาปู่ จงตามหาคนที่ปู่พยายามลืม","shadow":"เสียงจากถ้ำเป็นเสียงของมูน่าเอง แต่พูดถึงเหตุการณ์ที่เธอยังไม่เคยพบ"},"4":{"whisper":"บันทึกการเดินทางของปู่โหราหลายฉบับจบลงด้วยประโยคเดียวกัน แม้วันที่จะต่างกันราวกับเขาเขียนมันซ้ำมาหลายชีวิต","clue":"หน้าสุดท้ายมีลายเซ็นของมูน่าอยู่ใต้คำว่า ผู้เริ่มต้นรอบถัดไป","shadow":"ภาพกระต่ายสองตัวบนเพดานถือเข็มทิศและเศษกระจก ใบหน้าของทั้งคู่ถูกขูดออก"},"5":{"whisper":"เสียงสะท้อนเรียกมูน่าว่า ผู้กลับมา ไม่ใช่ ผู้มาเยือน ประตูทั้งสามบานเผยภาพสถานที่เดียวกันแต่คนละช่วงเวลา","clue":"ผลึกดาราไม่ได้เก็บคำทำนายอนาคต แต่มันเก็บความทรงจำของผู้ที่เคยเลือกเส้นทางนี้มาก่อน และหนึ่งในเสียงนั้นเป็นเสียงของมูน่า","shadow":"บนผนังมีรอยขีดนับจำนวนรอบที่ผ่านไป ตัวเลขถูกลบซ้ำจนอ่านไม่ออก"}} `);

function getMysteryChapterNumber(sceneId) {
  if (state.chapter6Completed) return Math.max(7, Number(state.journeyChapterNumber) || 7);
  return Math.max(1, Number(state.activeStoryChapter) || sceneChapterNumber(sceneId) || 1);
}
const RANDOM_MYSTERY_LINES = {
  1: ['มีใครบางคนทิ้งรอยสัญลักษณ์ไว้ก่อนมูน่าจะมาถึง', 'เสียงรอบตัวเงียบลงชั่วครู่ ราวกับโลกกำลังรอฟังคำตอบ'],
  2: ['ร่องรอยนี้ดูเหมือนถูกสร้างขึ้นเพื่อให้มูน่าพบโดยเฉพาะ', 'สิ่งของชิ้นหนึ่งหันไปทางเดียวกับเข็มทิศ ทั้งที่ไม่มีลม'],
  3: ['คำบอกเล่าของพยานสองคนขัดแย้งกัน ทั้งคู่กลับจำรายละเอียดเดียวกันได้', 'เงาที่ทอดอยู่บนพื้นไม่ตรงกับตำแหน่งของแสง'],
  4: ['มีบันทึกเหตุการณ์นี้อยู่ก่อนวันที่มันจะเกิดขึ้น', 'ชื่อของมูน่าปรากฏในหลักฐาน แต่ลายมือไม่ใช่ของปู่โหรา'],
  5: ['ร่องรอยชิ้นใหม่เชื่อมโยงกับเหตุการณ์ที่มูน่าเคยพบแล้ว', 'บางคนจำมูน่าได้ ทั้งที่เธอยืนยันว่าไม่เคยมาที่นี่'],
  6: ['ความทรงจำของสถานที่นี้เปลี่ยนไปทุกครั้งที่มูน่าหันกลับมา', 'หลักฐานชิ้นหนึ่งบอกว่ามีคนกำลังแก้ไขเรื่องราวจากเบื้องหลัง'],
  7: ['เสียงกระซิบเรียกมูน่าว่า ผู้กลับมา และหยุดทันทีเมื่อเธอหันไป', 'เหตุการณ์นี้มีร่องรอยของการเดินทางรอบก่อนซ่อนอยู่'],
  8: ['บันทึกหลายฉบับเล่าถึงเหตุการณ์เดียวกัน แต่ไม่มีฉบับใดตรงกับความจริงทั้งหมด', 'มีใครบางคนพยายามลบชื่อหนึ่งออกจากความทรงจำของทุกคน'],
  9: ['ร่องรอยชี้ว่าผู้เฝ้ามองอาจเป็นคนที่มูน่าไว้ใจ', 'สิ่งที่มูน่าจำได้กับสิ่งที่โลกบันทึกไว้เริ่มไม่ตรงกัน'],
  10: ['หลักฐานทั้งหมดชี้กลับมาที่การตัดสินใจของมูน่าในอดีตที่เธอจำไม่ได้', 'อาจไม่ใช่ปู่โหราที่หายไป แต่อาจเป็นความทรงจำของใครบางคนที่ถูกซ่อนไว้']
};
function getRandomEventMystery(sceneId, scene) {
  if (!RANDOM_ENCOUNTERS[sceneId] && !RANDOM_WORLD_EVENTS[sceneId]) return '';
  const chapter = getMysteryChapterNumber(sceneId);
  const tier = Math.min(10, chapter);
  if (!state.mysteryReveals || typeof state.mysteryReveals !== 'object') state.mysteryReveals = {};
  const key = sceneId + ':ch' + chapter;
  if (!Object.prototype.hasOwnProperty.call(state.mysteryReveals, key)) {
    const lines = RANDOM_MYSTERY_LINES[tier] || RANDOM_MYSTERY_LINES[10];
    const chance = Math.min(0.92, 0.18 + chapter * 0.065);
    const hasDeepClue = Math.random() < chance;
    const clue = lines[Math.floor(Math.random() * lines.length)];
    state.mysteryReveals[key] = { clue: hasDeepClue ? clue : '', chapter, tier };
    saveState();
  }
  const reveal = state.mysteryReveals[key];
  const title = scene && scene.title ? ' • ' + scene.title : '';
  return '<section class="mt-3 rounded-xl border border-fuchsia-300/25 bg-fuchsia-950/35 p-3 text-xs leading-relaxed"><div class="flex items-center justify-between gap-2"><b class="text-fuchsia-200">◈ เงื่อนงำที่ซ่อนอยู่' + title + '</b><span class="shrink-0 rounded-full bg-fuchsia-300/10 px-2 py-0.5 text-[9px] text-fuchsia-100">Mystery ' + tier + '/10</span></div><p class="mt-2 text-purple-100/90">ยิ่งเดินทางลึก ความผิดปกติของเหตุการณ์ยิ่งชัดขึ้น...</p>' + (reveal.clue ? '<p class="mt-2 border-l-2 border-fuchsia-300/50 pl-2 text-fuchsia-100">ร่องรอยที่พบ: ' + reveal.clue + '</p>' : '<p class="mt-2 text-indigo-200/70 italic">ครั้งนี้ยังไม่มีหลักฐานชัดเจน มีเพียงความรู้สึกว่าบางอย่างไม่ปกติ</p>') + '</section>';
}

function getStoryMystery(sceneId, scene) {
  // เปิดเผยเบาะแสเฉพาะฉากที่เนื้อเรื่องกำหนดไว้เท่านั้น
  const revealScenes = {
    ch1_forest_entry: '1',
    ch2_clockwork_lane: '2',
    ch3_mirror_lake: '3',
    ch4_ancient_library: '4',
    ch5_truth_archive: '5'
  };
  const chapter = revealScenes[sceneId];
  if (!chapter || !scene || !SCENES[sceneId]) return '';
  const layer = STORY_MYSTERY[chapter];
  if (!layer) return '';
  const levels = state.astrology?.skillLevels || {};
  const canRead = (state.wisdom || 0) >= 7 || (state.selfAwareness || 1) >= 4 || (levels.seer || 0) >= 1;
  const canSeeShadow = (state.courage || 0) >= 7 || (levels.shadowWalker || 0) >= 1;
  const clue = canRead
    ? '<div class="mt-2 rounded-lg border border-amber-300/20 bg-amber-300/5 p-2 text-amber-100/90"><b class="text-amber-200">เศษเบาะแสที่อ่านออก</b><p class="mt-1">' + layer.clue + '</p></div>'
    : '';
  const shadow = canSeeShadow ? '<p class="mt-2 text-purple-100/90"><b class="text-purple-200">สิ่งที่เห็นเพียงชั่วพริบตา:</b> ' + layer.shadow + '</p>' : '';
  return '<section class="mt-3 rounded-xl border border-purple-300/25 bg-slate-950/70 p-3 text-xs leading-relaxed"><div class="font-bold text-purple-200">◈ สัญญาณที่ไม่ควรเกิดขึ้น</div><p class="mt-2 text-indigo-100/90">' + layer.whisper + '</p>' + clue + shadow + '</section>';
}
const ZODIAC=[['มังกร',12,22,1,19,'ดิน'],['กุมภ์',1,20,2,18,'ลม'],['มีน',2,19,3,20,'น้ำ'],['เมษ',3,21,4,19,'ไฟ'],['พฤษภ',4,20,5,20,'ดิน'],['เมถุน',5,21,6,20,'ลม'],['กรกฎ',6,21,7,22,'น้ำ'],['สิงห์',7,23,8,22,'ไฟ'],['กันย์',8,23,9,22,'ดิน'],['ตุลย์',9,23,10,22,'ลม'],['พิจิก',10,23,11,21,'น้ำ'],['ธนู',11,22,12,21,'ไฟ']];
    function astroData() {
      if (!state.astrology || typeof state.astrology !== 'object') {
        state.astrology = { schemaVersion: 4, birthDate: '', birthTime: '', unlockedSkills: [], skillLevels: {}, mastery: 0, bonusPoints: 0 };
      }
      const a = state.astrology;
      if (!Array.isArray(a.unlockedSkills)) a.unlockedSkills = [];
      if (!a.skillLevels || typeof a.skillLevels !== 'object' || Array.isArray(a.skillLevels)) {
        a.skillLevels = {};
        a.unlockedSkills.forEach(id => { a.skillLevels[id] = 1; });
      }
      ASTRO_SKILLS.forEach(skill => {
        const level = Number(a.skillLevels[skill.id] || 0);
        a.skillLevels[skill.id] = Math.max(0, Math.min(skill.maxLevel, Number.isFinite(level) ? Math.floor(level) : 0));
      });
      a.unlockedSkills = ASTRO_SKILLS.filter(skill => a.skillLevels[skill.id] > 0).map(skill => skill.id);
      if (typeof a.mastery !== 'number') a.mastery = 0;
      if (typeof a.bonusPoints !== 'number') a.bonusPoints = 0;
      a.schemaVersion = 4;
      return a;
    }
        function zodiacFor(v){if(!v)return null;const d=new Date(v+'T12:00:00');if(isNaN(d))return null;const m=d.getMonth()+1,day=d.getDate();return ZODIAC.find(z=>{const after=m>z[1]||(m===z[1]&&day>=z[2]),before=m<z[3]||(m===z[3]&&day<=z[4]);return z[1]>z[3]?after||before:after&&before;})||null;}
    function rabbitBirthDigit(v){let n=v.replace(/\D/g,'').split('').reduce((a,b)=>a+Number(b),0);while(n>9)n=String(n).split('').reduce((a,b)=>a+Number(b),0);return n||9;}
    function astroPoints() {
      const earned = Math.floor((state.stepsTraveled || 0) / 4) + Math.floor(((state.selfAwareness || 1) - 1) / 2) + (astroData().bonusPoints || 0);
      const levels = astroData().skillLevels;
      const spent = ASTRO_SKILLS.reduce((total, skill) => total + (levels[skill.id] || 0) * skill.costPerLevel, 0);
      return Math.max(0, earned - spent);
    }
    function skillConditionMet(skill) {
      switch (skill.condition) {
        case 'night': return Boolean(TIME_PHASES[state.timePhase]?.isNight);
        case 'truths2': return (state.truths || []).length >= 2;
        case 'starlight5': return (state.starlight || 0) >= 5;
        case 'wisdom7': return (state.wisdom || 0) >= 7;
        case 'nightAwareness5': return Boolean(TIME_PHASES[state.timePhase]?.isNight) && (state.selfAwareness || 1) >= 5;
        case 'awareness4': return (state.selfAwareness || 1) >= 4;
        case 'awareness5Empathy7': return (state.selfAwareness || 1) >= 5 && (state.empathy || 0) >= 7;
        case 'awareness7': return (state.selfAwareness || 1) >= 7;
        default: return true;
      }
    }
    function astroCheckBonus(stat) {
      const levels = astroData().skillLevels;
      return ASTRO_SKILLS.reduce((sum, skill) => {
        const level = levels[skill.id] || 0;
        if (!level || skill.stat !== stat || !skillConditionMet(skill)) return sum;
        return sum + skill.bonus * level;
      }, 0);
    }
        function renderAstro() {
      const a = astroData();
      const date = document.getElementById('natal-date');
      const time = document.getElementById('natal-time');
      if (!date || !time) return;
      if (document.activeElement !== date) date.value = a.birthDate || '';
      if (document.activeElement !== time) time.value = a.birthTime || '';
      const z = zodiacFor(a.birthDate);
      const status = document.getElementById('natal-status');
      const out = document.getElementById('natal-results');
      status.textContent = a.birthDate ? 'บันทึกข้อมูลแล้ว' : 'ยังไม่กรอกข้อมูล • เริ่มเกมได้ตามปกติ';
      out.innerHTML = a.birthDate
        ? '<div class="rounded-xl bg-slate-950/50 p-3 border border-amber-300/20"><b class="text-amber-200">โหรกระต่าย</b><p class="mt-1">เลขวันเกิดเสริม ' + rabbitBirthDigit(a.birthDate) + ' • ใช้เป็นข้อมูลประกอบใหม่ ไม่แทนสูตรเดิม</p></div><div class="rounded-xl bg-slate-950/50 p-3 border border-cyan-300/20"><b class="text-cyan-200">Western Astrology</b><p class="mt-1">ราศีอาทิตย์ ' + (z ? z[0] : '—') + ' • ธาตุ' + (z ? z[5] : '—') + '</p><p class="text-[10px] mt-1 text-indigo-200/60">' + (a.birthTime ? 'มีเวลาเกิด แต่ไม่มีสถานที่ จึงไม่คำนวณลัคนา/เรือน' : 'ไม่มีเวลาเกิด: แสดงเฉพาะราศีอาทิตย์') + '</p></div>'
        : '<p class="text-indigo-200/70">เพิ่มวันเกิดภายหลังได้ ไม่กระทบการเริ่มเกม</p>';

      const pts = astroPoints();
      const levels = a.skillLevels;
      const tree = document.getElementById('astro-skill-tree');
      tree.innerHTML = ASTRO_SKILL_PATHS.map(path => {
        const nodes = ASTRO_SKILLS.filter(skill => skill.path === path.id).map(skill => {
          const level = levels[skill.id] || 0;
          const unmet = skill.requires.filter(req => (levels[req.id] || 0) < req.level);
          const available = unmet.length === 0;
          const canUpgrade = available && level < skill.maxLevel && pts >= skill.costPerLevel;
          const prereqText = unmet.map(req => {
            const prior = ASTRO_SKILLS.find(item => item.id === req.id);
            return prior.name + ' Lv.' + req.level + ' (ปัจจุบัน Lv.' + (levels[req.id] || 0) + ')';
          }).join(' • ');
          const stateLabel = level >= skill.maxLevel ? 'ระดับสูงสุด' : level > 0 ? 'พัฒนาแล้ว' : available ? 'ปลดล็อกแล้ว' : 'ล็อกตามสายสกิล';
          const levelText = 'Lv.' + level + ' / ' + skill.maxLevel;
          const progressionText = skill.tier < 3
            ? (level >= 2 ? 'ปลดล็อกสกิลถัดไปในสายแล้ว' : 'พัฒนาถึง Lv.2 เพื่อปลดล็อกสกิลถัดไป')
            : 'สกิลขั้นปลายของสายนี้';
          const buttonText = level === 0 ? 'เรียนรู้สกิล' : level >= skill.maxLevel ? 'เต็มระดับแล้ว' : 'อัปเกรด Lv.' + level + ' → Lv.' + (level + 1);
          return '<div class="relative rounded-xl border ' + (level > 0 ? 'border-emerald-300/40 bg-emerald-400/10' : available ? 'border-amber-300/30 bg-amber-400/5' : 'border-indigo-300/20 bg-slate-950/55') + ' p-3">' +
            '<div class="flex items-start gap-3"><span class="grid place-items-center w-9 h-9 rounded-lg ' + (level > 0 ? 'bg-emerald-300/20 text-emerald-200' : 'bg-indigo-300/10 text-indigo-200') + ' text-xs font-bold shrink-0">' + skill.tier + '</span>' +
            '<div class="min-w-0 flex-1"><div class="flex flex-wrap items-center gap-2"><b class="text-xs text-indigo-50">' + skill.name + '</b><span class="text-[9px] rounded-full px-2 py-0.5 ' + (level > 0 ? 'bg-emerald-300/15 text-emerald-200' : available ? 'bg-amber-300/15 text-amber-100' : 'bg-indigo-300/10 text-indigo-200/70') + '">' + stateLabel + '</span><span class="text-[10px] text-cyan-100 font-semibold">' + levelText + '</span></div>' +
            '<p class="text-[10px] text-indigo-200/70 mt-1">' + skill.effect + '</p>' +
            (unmet.length ? '<p class="text-[9px] text-amber-200/80 mt-1">ต้องพัฒนาก่อน: ' + prereqText + '</p>' : '<p class="text-[9px] text-indigo-200/60 mt-1">' + progressionText + '</p>') +
            '<div class="flex items-center justify-between gap-2 mt-2"><small class="text-[9px] text-indigo-200/60">' + (level >= skill.maxLevel ? 'ใช้แต้มครบแล้ว' : 'ใช้ ' + skill.costPerLevel + ' Skill Point ต่อระดับ') + '</small>' +
            '<button type="button" data-astro-skill="' + skill.id + '" ' + (!canUpgrade ? 'disabled' : '') + ' class="px-3 py-1.5 rounded-lg text-[10px] font-bold ' + (canUpgrade ? 'bg-amber-300 text-slate-950' : 'bg-slate-800 text-slate-500') + '">' + buttonText + '</button></div></div></div></div>';
        }).join('<div class="flex justify-center py-1 text-indigo-300/50"><span class="text-xs">↓</span></div>');
        return '<section class="rounded-2xl border border-indigo-300/20 bg-indigo-950/20 p-3 mb-3"><div class="mb-2"><b class="text-sm text-purple-100">' + path.name + '</b><p class="text-[10px] text-indigo-200/60 mt-0.5">' + path.subtitle + '</p></div><div class="space-y-1">' + nodes + '</div></section>';
      }).join('');

      document.getElementById('astro-mastery').textContent = 'Character Lv.' + (state.characterLevel || 1) + ' • EXP ' + (state.characterExp || 0) + ' • Streak ' + (state.loginStreak || 0) + ' วัน • Skill Point ' + pts + ' • Self-Awareness Lv.' + (state.selfAwareness || 1);
      const cycle = ['เริ่มต้น', 'เติบโต', 'เปลี่ยนผ่าน', 'ทบทวน'][Math.floor((new Date().getDate() - 1) / 8) % 4];
      document.getElementById('astro-codex').innerHTML = '<p><b class="text-purple-200">Celestial Cycle:</b> ' + cycle + ' (ธีมสะท้อนจังหวะ ไม่ใช่ตำแหน่งดาวเรียลไทม์)</p><p class="mt-2"><b class="text-purple-200">Elemental Affinity:</b> ' + (z ? 'ธาตุ' + z[5] + ' จากราศีอาทิตย์' : 'รอข้อมูลวันเกิด') + '</p><p class="mt-2"><b class="text-purple-200">Shadow Destiny:</b> ' + (z ? 'สำรวจด้านเกินพอดีและด้านที่ยังไม่กล้าใช้ของธาตุ' + z[5] + ' โดยไม่ตีตราว่าเป็นชะตาตายตัว' : 'กรอกวันเกิดเพื่อเปิดบทอ่านเงาเชิงสัญลักษณ์') + '</p><p class="mt-2 text-[10px] text-indigo-200/60">การอ่านนี้เป็นเครื่องมือสำรวจตัวเอง ไม่ใช่ข้อสรุปตายตัว</p>';
    }
        function bindAstro() {
      const form = document.getElementById('natal-form');
      if (!form) return;
      form.addEventListener('submit', e => {
        e.preventDefault();
        const a = astroData();
        a.birthDate = document.getElementById('natal-date').value;
        a.birthTime = document.getElementById('natal-time').value;
        saveState(); renderAstro(); showToast('บันทึกดวงกำเนิดแล้ว');
      });
      document.getElementById('natal-clear').addEventListener('click', () => {
        const a = astroData();
        a.birthDate = ''; a.birthTime = '';
        saveState(); renderAstro(); showToast('ลบข้อมูลวันเกิดแล้ว');
      });
      document.getElementById('astro-skill-tree').addEventListener('click', e => {
        const button = e.target.closest('[data-astro-skill]');
        if (!button) return;
        const a = astroData();
        const skill = ASTRO_SKILLS.find(item => item.id === button.dataset.astroSkill);
        if (!skill) return;
        const level = a.skillLevels[skill.id] || 0;
        const prerequisitesMet = skill.requires.every(req => (a.skillLevels[req.id] || 0) >= req.level);
        if (!prerequisitesMet || level >= skill.maxLevel || astroPoints() < skill.costPerLevel) return;
        a.skillLevels[skill.id] = level + 1;
        a.unlockedSkills = ASTRO_SKILLS.filter(item => a.skillLevels[item.id] > 0).map(item => item.id);
        a.mastery += skill.costPerLevel;
        saveState(); renderAstro();
        showToast(level === 0 ? 'เรียนรู้สกิล ' + skill.name + ' แล้ว' : 'อัปเกรด ' + skill.name + ' เป็น Lv.' + (level + 1) + ' แล้ว');
      });
      renderAstro();
    }
        astroData();window.addEventListener('load',bindAstro);

    window.addEventListener('load', () => {
      renderAll();
      if (isFirstTimeDevice) {
        openTutorialModal(0);
      }
    });
