(() => {
  const config = window.RIMINEKO_CONFIG || {
    unlockClicks: 5,
    showComingSoonCard: true,
    sites: []
  };

  const UNLOCK_CLICKS = Math.max(1, Number(config.unlockClicks) || 5);

  const catButton = document.getElementById("catButton");
  const speechBubble = document.getElementById("speechBubble");
  const speechText = document.getElementById("speechText");
  const pawProgress = document.getElementById("pawProgress");
  const heroSub = document.getElementById("heroSub");
  const portalBackdrop = document.getElementById("portalBackdrop");
  const portalCloseBtn = document.getElementById("portalCloseBtn");
  const portalGrid = document.getElementById("portalGrid");
  const portalShortcutBtn = document.getElementById("portalShortcutBtn");
  const soundToggleBtn = document.getElementById("soundToggleBtn");
  const soundIcon = document.getElementById("soundIcon");
  const pupils = document.querySelectorAll(".pupil");

  let clickCount = 0;
  let unlocked = false;
  let soundEnabled = true;
  let meowTimer = null;
  let bubbleTimer = null;
  let audioCtx = null;

  // 每次点击对应的台词（前5次推进彩蛋，之后随机卖萌）
  const stageLines = [
    "喵~？",
    "喵呜~ 别戳啦！",
    "咪呀~ 好痒喵！",
    "喵喵！再戳一下秘密就要藏不住啦...",
    "喵呜！！好吧，分站入口给你打开喵✨"
  ];

  const idleLines = [
    "喵~ 呼噜呼噜~",
    "咪呀~ 今天也要开心喵！",
    "喵呜？想吃小鱼干了喵...",
    "ฅ^•ﻌ•^ฅ 蹭蹭你~",
    "喵~ 秘密入口在右上角也可以随时打开哦！"
  ];

  // ===== 1. 初始化爪印进度点 =====
  function initPawProgress() {
    pawProgress.innerHTML = "";
    for (let i = 0; i < UNLOCK_CLICKS; i++) {
      const span = document.createElement("span");
      span.className = "paw-dot";
      span.textContent = "🐾";
      pawProgress.appendChild(span);
    }
  }

  function updatePawProgress(count) {
    const dots = pawProgress.querySelectorAll(".paw-dot");
    dots.forEach((dot, idx) => {
      dot.classList.toggle("active", idx < count);
    });
  }

  // ===== 2. 渲染分站导航列表（读取 sites.js，方便后续扩展） =====
  function renderPortalSites() {
    portalGrid.innerHTML = "";
    const sites = Array.isArray(config.sites) ? config.sites : [];

    sites.forEach((site) => {
      const card = document.createElement("a");
      card.className = "site-card";
      card.href = site.url;
      card.target = "_blank";
      card.rel = "noopener noreferrer";
      if (site.theme) {
        card.dataset.theme = site.theme;
      }

      card.innerHTML = `
        <div class="site-card-top">
          <span class="site-icon">${escapeHtml(site.icon || "🐾")}</span>
          ${site.badge ? `<span class="site-badge">${escapeHtml(site.badge)}</span>` : ""}
        </div>
        <div class="site-name">${escapeHtml(site.name || "未命名分站")}</div>
        <div class="site-desc">${escapeHtml(site.description || "")}</div>
        <div class="site-host">
          <span>${escapeHtml(site.host || site.url)}</span>
          <span>进入 →</span>
        </div>
      `;
      portalGrid.appendChild(card);
    });

    if (config.showComingSoonCard !== false) {
      const placeholder = document.createElement("div");
      placeholder.className = "site-card coming-soon";
      placeholder.innerHTML = `
        <div class="coming-soon-icon">🚧🐾</div>
        <div class="coming-soon-title">更多分站筹备中...</div>
        <div class="coming-soon-sub">小猫正在努力搬砖建新窝喵~</div>
      `;
      portalGrid.appendChild(placeholder);
    }
  }

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  // ===== 3. Web Audio API 萌系“喵~”合成音效 =====
  function ensureAudioContext() {
    if (!audioCtx) {
      const AudioContextClass = window.AudioContext || window.webkitAudioContext;
      if (AudioContextClass) {
        audioCtx = new AudioContextClass();
      }
    }
    if (audioCtx && audioCtx.state === "suspended") {
      audioCtx.resume();
    }
    return audioCtx;
  }

  function playMeowSound(pitchOffset = 0) {
    if (!soundEnabled) return;
    const ctx = ensureAudioContext();
    if (!ctx) return;

    const now = ctx.currentTime;
    const duration = 0.42;

    // 主声源（柔化三角波 + 轻正弦泛音，模拟奶声奶气的猫叫）
    const osc1 = ctx.createOscillator();
    const osc2 = ctx.createOscillator();
    osc1.type = "triangle";
    osc2.type = "sine";

    const baseFreq = 620 + pitchOffset + (Math.random() * 55 - 25);

    // 典型的“咪-呀-呜~”上扬再温柔下滑音高曲线
    osc1.frequency.setValueAtTime(baseFreq * 0.84, now);
    osc1.frequency.exponentialRampToValueAtTime(baseFreq * 1.38, now + 0.13);
    osc1.frequency.exponentialRampToValueAtTime(baseFreq * 1.12, now + 0.27);
    osc1.frequency.exponentialRampToValueAtTime(baseFreq * 0.72, now + duration);

    osc2.frequency.setValueAtTime(baseFreq * 1.68, now);
    osc2.frequency.exponentialRampToValueAtTime(baseFreq * 2.7, now + 0.13);
    osc2.frequency.exponentialRampToValueAtTime(baseFreq * 1.45, now + duration);

    // 带通共振峰滤波，让声音更像“喵”的元音变化
    const filter = ctx.createBiquadFilter();
    filter.type = "bandpass";
    filter.Q.setValueAtTime(2.6, now);
    filter.frequency.setValueAtTime(1100, now);
    filter.frequency.exponentialRampToValueAtTime(2200, now + 0.14);
    filter.frequency.exponentialRampToValueAtTime(950, now + duration);

    const gain1 = ctx.createGain();
    const gain2 = ctx.createGain();
    const master = ctx.createGain();

    gain1.gain.setValueAtTime(0.85, now);
    gain2.gain.setValueAtTime(0.22, now);

    master.gain.setValueAtTime(0.0001, now);
    master.gain.linearRampToValueAtTime(0.24, now + 0.05);
    master.gain.exponentialRampToValueAtTime(0.16, now + 0.22);
    master.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    osc1.connect(gain1);
    osc2.connect(gain2);
    gain1.connect(filter);
    gain2.connect(filter);
    filter.connect(master);
    master.connect(ctx.destination);

    osc1.start(now);
    osc2.start(now);
    osc1.stop(now + duration + 0.02);
    osc2.stop(now + duration + 0.02);
  }

  function playUnlockChime() {
    if (!soundEnabled) return;
    const ctx = ensureAudioContext();
    if (!ctx) return;

    const notes = [523.25, 659.25, 783.99, 1046.5]; // C5 E5 G5 C6
    const start = ctx.currentTime + 0.16;

    notes.forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "sine";
      const t = start + i * 0.075;
      osc.frequency.setValueAtTime(freq, t);

      gain.gain.setValueAtTime(0.0001, t);
      gain.gain.linearRampToValueAtTime(0.14, t + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.34);

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(t);
      osc.stop(t + 0.36);
    });
  }

  // ===== 4. 猫咪点击互动与粒子特效 =====
  function showBubble(text) {
    speechText.textContent = text;
    speechBubble.classList.add("show");
    clearTimeout(bubbleTimer);
    bubbleTimer = setTimeout(() => {
      speechBubble.classList.remove("show");
    }, 2600);
  }

  function spawnClickParticles(x, y, burstCount = 6) {
    const emojis = ["🐾", "💗", "✨", "🎵", "🌸", "⭐"];
    for (let i = 0; i < burstCount; i++) {
      const el = document.createElement("span");
      el.className = "click-particle";
      el.textContent = emojis[Math.floor(Math.random() * emojis.length)];
      const angle = (Math.PI * 2 * i) / burstCount + (Math.random() * 0.5 - 0.25);
      const dist = 48 + Math.random() * 58;
      const dx = Math.cos(angle) * dist;
      const dy = Math.sin(angle) * dist - 28;
      const rot = (Math.random() * 60 - 30).toFixed(1) + "deg";

      el.style.left = `${x}px`;
      el.style.top = `${y}px`;
      el.style.setProperty("--dx", `${dx.toFixed(1)}px`);
      el.style.setProperty("--dy", `${dy.toFixed(1)}px`);
      el.style.setProperty("--rot", rot);
      document.body.appendChild(el);

      setTimeout(() => el.remove(), 980);
    }
  }

  function openPortal() {
    portalBackdrop.classList.remove("hidden");
  }

  function closePortal() {
    portalBackdrop.classList.add("hidden");
  }

  function handleCatClick(event) {
    clickCount += 1;

    // 触发猫咪 Q 弹喵叫动画
    catButton.classList.remove("meowing");
    void catButton.offsetWidth; // 强制重排以重新触发动画
    catButton.classList.add("meowing");
    clearTimeout(meowTimer);
    meowTimer = setTimeout(() => {
      catButton.classList.remove("meowing");
    }, 520);

    // 播放喵叫声（点击越接近5次音调越雀跃）
    playMeowSound(Math.min(clickCount, UNLOCK_CLICKS) * 26);

    // 粒子位置（支持键盘回车触发时取猫咪中心）
    const rect = catButton.getBoundingClientRect();
    const px = event.clientX || rect.left + rect.width / 2;
    const py = event.clientY || rect.top + rect.height * 0.42;
    spawnClickParticles(px, py, clickCount === UNLOCK_CLICKS ? 14 : 6);

    if (!unlocked) {
      updatePawProgress(clickCount);
      const lineIdx = Math.min(clickCount - 1, stageLines.length - 1);
      showBubble(stageLines[lineIdx]);

      if (clickCount >= UNLOCK_CLICKS) {
        unlocked = true;
        heroSub.textContent = "秘密通道已解锁！随时可以点右上角进入分站喵~";
        portalShortcutBtn.classList.remove("hidden");
        playUnlockChime();
        setTimeout(openPortal, 420);
      }
    } else {
      const randomLine = idleLines[Math.floor(Math.random() * idleLines.length)];
      showBubble(randomLine);
    }
  }

  catButton.addEventListener("click", handleCatClick);
  portalShortcutBtn.addEventListener("click", openPortal);
  portalCloseBtn.addEventListener("click", closePortal);

  portalBackdrop.addEventListener("click", (e) => {
    if (e.target === portalBackdrop) {
      closePortal();
    }
  });

  window.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && !portalBackdrop.classList.contains("hidden")) {
      closePortal();
    }
  });

  soundToggleBtn.addEventListener("click", () => {
    soundEnabled = !soundEnabled;
    soundIcon.textContent = soundEnabled ? "🔊" : "🔇";
    soundToggleBtn.classList.toggle("muted", !soundEnabled);
    if (soundEnabled) {
      playMeowSound(40);
    }
  });

  // ===== 5. 猫咪自动眨眼 & 眼睛轻微追随鼠标 =====
  function scheduleBlink() {
    const delay = 2600 + Math.random() * 3400;
    setTimeout(() => {
      if (!catButton.classList.contains("meowing")) {
        catButton.classList.add("blinking");
        setTimeout(() => catButton.classList.remove("blinking"), 130);
      }
      scheduleBlink();
    }, delay);
  }
  scheduleBlink();

  window.addEventListener("pointermove", (e) => {
    const rect = catButton.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height * 0.42;
    const dx = Math.max(-1, Math.min(1, (e.clientX - cx) / 260));
    const dy = Math.max(-1, Math.min(1, (e.clientY - cy) / 260));
    pupils.forEach((p) => {
      p.style.transform = `translate(${(dx * 3.2).toFixed(2)}px, ${(dy * 2.6).toFixed(2)}px)`;
    });
  });

  // ===== 6. 动态 Canvas 背景（飘落樱花瓣、闪亮星星、可爱猫爪印） =====
  const canvas = document.getElementById("bgCanvas");
  const ctx = canvas.getContext("2d");
  let width = 0;
  let height = 0;
  const items = [];

  function resizeCanvas() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    width = window.innerWidth;
    height = window.innerHeight;
    canvas.width = width * dpr;
    canvas.height = height * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function createBgItem(randomY = false) {
    const types = ["petal", "petal", "star", "paw"];
    const type = types[Math.floor(Math.random() * types.length)];
    return {
      type,
      x: Math.random() * width,
      y: randomY ? Math.random() * height : -24,
      size: type === "paw" ? 10 + Math.random() * 7 : 6 + Math.random() * 8,
      speedY: 0.35 + Math.random() * 0.75,
      speedX: Math.random() * 0.5 - 0.25,
      swayAmp: 0.4 + Math.random() * 0.8,
      swayPhase: Math.random() * Math.PI * 2,
      angle: Math.random() * Math.PI * 2,
      rotSpeed: (Math.random() - 0.5) * 0.015,
      alpha: 0.28 + Math.random() * 0.36
    };
  }

  function drawPetal(item) {
    ctx.fillStyle = `rgba(255, 166, 201, ${item.alpha})`;
    ctx.beginPath();
    ctx.ellipse(0, 0, item.size, item.size * 0.58, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  function drawStar(item) {
    ctx.fillStyle = `rgba(255, 214, 128, ${item.alpha + 0.12})`;
    ctx.beginPath();
    const r = item.size;
    for (let i = 0; i < 4; i++) {
      const a = (i * Math.PI) / 2;
      ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r);
      ctx.lineTo(Math.cos(a + Math.PI / 4) * (r * 0.36), Math.sin(a + Math.PI / 4) * (r * 0.36));
    }
    ctx.closePath();
    ctx.fill();
  }

  function drawPaw(item) {
    const r = item.size * 0.42;
    ctx.fillStyle = `rgba(255, 143, 184, ${item.alpha * 0.85})`;
    ctx.beginPath();
    ctx.ellipse(0, r * 0.5, r * 1.05, r * 0.82, 0, 0, Math.PI * 2);
    ctx.fill();

    const toes = [
      [-r * 0.95, -r * 0.45],
      [-r * 0.34, -r * 0.92],
      [r * 0.34, -r * 0.92],
      [r * 0.95, -r * 0.45]
    ];
    toes.forEach(([tx, ty]) => {
      ctx.beginPath();
      ctx.arc(tx, ty, r * 0.36, 0, Math.PI * 2);
      ctx.fill();
    });
  }

  function animateBg(time) {
    ctx.clearRect(0, 0, width, height);
    for (const item of items) {
      item.y += item.speedY;
      item.x += item.speedX + Math.sin(time * 0.001 + item.swayPhase) * item.swayAmp * 0.35;
      item.angle += item.rotSpeed;

      if (item.y > height + 30) {
        Object.assign(item, createBgItem(false));
      }
      if (item.x < -30) item.x = width + 25;
      if (item.x > width + 30) item.x = -25;

      ctx.save();
      ctx.translate(item.x, item.y);
      ctx.rotate(item.angle);
      if (item.type === "petal") drawPetal(item);
      else if (item.type === "star") drawStar(item);
      else drawPaw(item);
      ctx.restore();
    }
    requestAnimationFrame(animateBg);
  }

  resizeCanvas();
  const count = Math.min(34, Math.max(18, Math.floor(width / 42)));
  for (let i = 0; i < count; i++) {
    items.push(createBgItem(true));
  }
  window.addEventListener("resize", resizeCanvas);
  requestAnimationFrame(animateBg);

  // 初始化页面状态
  initPawProgress();
  renderPortalSites();

  // 页面加载后1秒轻轻冒出一句问候气泡
  setTimeout(() => {
    if (clickCount === 0) {
      showBubble("喵~？（戳戳我试试看）");
    }
  }, 900);
})();
