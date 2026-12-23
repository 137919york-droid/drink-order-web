/**
 * 視覺繪圖模組 (visuals.js)
 * 零外部圖片依賴，所有圖示與互動視覺完全由內嵌 SVG 與原生 HTML5 Canvas 繪製。
 */
(function (global) {
  'use strict';

  /**
   * 扁平化內嵌 SVG 圖示庫
   */
  class SvgIcons {
    static category(categoryId) {
      switch (Number(categoryId)) {
        case 1: // 愛茶的牛 - 雙茶葉
          return '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" aria-hidden="true">' +
            '<path d="M5 19C5 11 11 5 19 5C19 13 13 19 5 19Z" fill="#43A047"/>' +
            '<path d="M5 19L15 9" stroke="#FFFDE7" stroke-width="2" stroke-linecap="round"/>' +
            '<circle cx="17" cy="17" r="3.5" fill="#FDD835"/>' +
            '</svg>';
        case 2: // 無咖啡因 - 蕎麥穀穗
          return '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" aria-hidden="true">' +
            '<path d="M12 21V5" stroke="#2E7D32" stroke-width="2.2" stroke-linecap="round"/>' +
            '<ellipse cx="9" cy="8" rx="2.5" ry="1.6" transform="rotate(-30 9 8)" fill="#FBC02D"/>' +
            '<ellipse cx="15" cy="8" rx="2.5" ry="1.6" transform="rotate(30 15 8)" fill="#FBC02D"/>' +
            '<ellipse cx="9" cy="13" rx="2.5" ry="1.6" transform="rotate(-30 9 13)" fill="#FDD835"/>' +
            '<ellipse cx="15" cy="13" rx="2.5" ry="1.6" transform="rotate(30 15 13)" fill="#FDD835"/>' +
            '<circle cx="12" cy="4.5" r="2" fill="#43A047"/>' +
            '</svg>';
        case 3: // 牧場鮮奶茶 - 手搖奶茶杯
          return '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" aria-hidden="true">' +
            '<path d="M14 2L11 7" stroke="#2E7D32" stroke-width="2.2" stroke-linecap="round"/>' +
            '<rect x="5" y="7" width="14" height="2.5" rx="1" fill="#2E7D32"/>' +
            '<path d="M6.5 9.5H17.5L16 21H8L6.5 9.5Z" fill="#FDD835"/>' +
            '<circle cx="10" cy="18" r="1.3" fill="#1B4332"/>' +
            '<circle cx="14" cy="18" r="1.3" fill="#1B4332"/>' +
            '</svg>';
        case 4: // 牧場鮮奶冰 - 冰棒（呼應原菜單圖示）
          return '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" aria-hidden="true">' +
            '<rect x="7" y="3" width="10" height="13" rx="5" fill="#FDD835" stroke="#2E7D32" stroke-width="1.8"/>' +
            '<path d="M7 11.5C9 10.5 11 12.5 13 11.5C14.5 10.7 15.8 11.2 17 11.5V14C17 15.1 16.1 16 15 16H9C7.9 16 7 15.1 7 14V11.5Z" fill="#43A047"/>' +
            '<rect x="10.6" y="16" width="2.8" height="5" rx="1.2" fill="#2E7D32"/>' +
            '</svg>';
        case 5: // 綠光牧場鮮奶 - 鮮奶瓶
          return '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" aria-hidden="true">' +
            '<rect x="9" y="3" width="6" height="2.5" rx="1" fill="#2E7D32"/>' +
            '<path d="M9.5 5.5H14.5L17 9.5V20C17 20.6 16.6 21 16 21H8C7.4 21 7 20.6 7 20V9.5L9.5 5.5Z" fill="#FFFFFF" stroke="#2E7D32" stroke-width="1.8"/>' +
            '<rect x="7.8" y="12" width="8.4" height="4.5" fill="#FDD835"/>' +
            '</svg>';
        case 6: // 手作特調 - 鮮果切片
          return '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" aria-hidden="true">' +
            '<circle cx="12" cy="12" r="8.5" fill="#FDD835" stroke="#2E7D32" stroke-width="1.8"/>' +
            '<path d="M12 4.5V19.5M4.5 12H19.5M6.8 6.8L17.2 17.2M17.2 6.8L6.8 17.2" stroke="#FFFFFF" stroke-width="1.5"/>' +
            '<circle cx="12" cy="12" r="2" fill="#43A047"/>' +
            '</svg>';
        default: // 全部品項
          return '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" aria-hidden="true">' +
            '<rect x="4" y="4" width="7" height="7" rx="1.5" fill="#2E7D32"/>' +
            '<rect x="13" y="4" width="7" height="7" rx="1.5" fill="#FDD835"/>' +
            '<rect x="4" y="13" width="7" height="7" rx="1.5" fill="#43A047"/>' +
            '<rect x="13" y="13" width="7" height="7" rx="1.5" fill="#2E7D32"/>' +
            '</svg>';
      }
    }

    static ui(name) {
      const icons = {
        search: '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" aria-hidden="true"><circle cx="11" cy="11" r="6.5" stroke="currentColor" stroke-width="2.2"/><path d="M16 16L20.5 20.5" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/></svg>',
        cart: '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" aria-hidden="true"><path d="M4 5H6.5L8.5 15.5H18.5L20.5 8H7.2" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/><circle cx="9.5" cy="19" r="1.8" fill="currentColor"/><circle cx="17.5" cy="19" r="1.8" fill="currentColor"/></svg>',
        soundOn: '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" aria-hidden="true"><path d="M4 9.5H8L13 5V19L8 14.5H4V9.5Z" fill="currentColor"/><path d="M16.5 8.5C17.8 9.8 18.5 10.8 18.5 12C18.5 13.2 17.8 14.2 16.5 15.5" stroke="currentColor" stroke-width="2" stroke-linecap="round"/><path d="M19 6C21 8 21.8 9.8 21.8 12C21.8 14.2 21 16 19 18" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>',
        soundOff: '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" aria-hidden="true"><path d="M4 9.5H8L13 5V19L8 14.5H4V9.5Z" fill="currentColor"/><path d="M16.5 9.5L21 14M21 9.5L16.5 14" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/></svg>',
        sheet: '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" aria-hidden="true"><rect x="4" y="3" width="16" height="18" rx="2" stroke="currentColor" stroke-width="2"/><path d="M4 9H20M4 14.5H20M10 9V21" stroke="currentColor" stroke-width="1.8"/></svg>',
        history: '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" aria-hidden="true"><circle cx="12" cy="12" r="8.5" stroke="currentColor" stroke-width="2"/><path d="M12 7.5V12.2L15.2 14.2" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>',
        trash: '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" aria-hidden="true"><path d="M5 7H19M9 7V4.5H15V7M7.5 7L8.3 19.5H15.7L16.5 7" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>',
        close: '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" aria-hidden="true"><path d="M6 6L18 18M18 6L6 18" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/></svg>',
        check: '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" aria-hidden="true"><path d="M5 12.5L9.8 17.2L19 7.5" stroke="currentColor" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round"/></svg>',
        emptyCup: '<svg viewBox="0 0 120 120" width="96" height="96" fill="none" aria-hidden="true">' +
          '<circle cx="60" cy="64" r="44" fill="#E8F5E9"/>' +
          '<path d="M68 18L59 38" stroke="#2E7D32" stroke-width="4.5" stroke-linecap="round"/>' +
          '<rect x="33" y="36" width="54" height="8" rx="3" fill="#2E7D32"/>' +
          '<path d="M38 44H82L76 96H44L38 44Z" fill="#FFFFFF" stroke="#2E7D32" stroke-width="3.5"/>' +
          '<path d="M41.5 68H78.5L76 93H44L41.5 68Z" fill="#FDD835"/>' +
          '<circle cx="52" cy="84" r="3.5" fill="#1B4332"/>' +
          '<circle cx="60" cy="87" r="3.5" fill="#1B4332"/>' +
          '<circle cx="68" cy="84" r="3.5" fill="#1B4332"/>' +
          '</svg>'
      };
      return icons[name] || '';
    }
  }

  /**
   * 頂部橫幅 HTML5 Canvas 扁平化牧場茶飲動態插畫
   */
  class HeaderCanvasBanner {
    constructor(canvas, onInteract) {
      this.canvas = canvas;
      this.ctx = canvas ? canvas.getContext('2d') : null;
      this.onInteract = onInteract;
      this.bubbles = [];
      this.tick = 0;
      this.rafId = null;

      if (this.canvas && this.ctx) {
        this.seedBubbles();
        this.bindEvents();
        this.resize();
        this.start();
      }
    }

    seedBubbles() {
      this.bubbles = [];
      for (let i = 0; i < 12; i++) {
        this.bubbles.push({
          x: Math.random() * 200,
          y: 10 + Math.random() * 54,
          r: 2.5 + Math.random() * 4.5,
          speed: 0.25 + Math.random() * 0.45,
          isYellow: i % 2 === 0
        });
      }
    }

    bindEvents() {
      window.addEventListener('resize', () => this.resize());
      this.canvas.addEventListener('click', (e) => {
        const rect = this.canvas.getBoundingClientRect();
        const clickX = e.clientX - rect.left;
        const clickY = e.clientY - rect.top;
        for (let i = 0; i < 6; i++) {
          this.bubbles.push({
            x: clickX + (Math.random() - 0.5) * 26,
            y: clickY + (Math.random() - 0.5) * 12,
            r: 3 + Math.random() * 4,
            speed: 0.7 + Math.random() * 0.8,
            isYellow: Math.random() > 0.35,
            temp: true
          });
        }
        if (typeof this.onInteract === 'function') {
          this.onInteract();
        }
      });
    }

    resize() {
      if (!this.canvas || !this.ctx) return;
      const dpr = window.devicePixelRatio || 1;
      const cssW = this.canvas.clientWidth || 168;
      const cssH = this.canvas.clientHeight || 56;
      this.canvas.width = Math.round(cssW * dpr);
      this.canvas.height = Math.round(cssH * dpr);
      this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      this.width = cssW;
      this.height = cssH;
    }

    start() {
      const loop = () => {
        this.tick += 0.03;
        this.draw();
        this.rafId = window.requestAnimationFrame(loop);
      };
      this.rafId = window.requestAnimationFrame(loop);
    }

    draw() {
      const ctx = this.ctx;
      const w = this.width || 168;
      const h = this.height || 56;
      if (!ctx) return;

      ctx.clearRect(0, 0, w, h);

      // 扁平化淺米黃天空底塊
      ctx.fillStyle = '#FFFDE7';
      ctx.fillRect(0, 0, w, h);

      // 暖黃太陽
      const sunY = 16 + Math.sin(this.tick) * 1.8;
      ctx.fillStyle = '#FDD835';
      ctx.beginPath();
      ctx.arc(w - 28, sunY, 11, 0, Math.PI * 2);
      ctx.fill();

      // 遠景翠綠牧場山丘
      ctx.fillStyle = '#66BB6A';
      ctx.beginPath();
      ctx.moveTo(0, h);
      ctx.quadraticCurveTo(w * 0.32, h * 0.36, w * 0.68, h * 0.72);
      ctx.quadraticCurveTo(w * 0.86, h * 0.52, w, h * 0.66);
      ctx.lineTo(w, h);
      ctx.closePath();
      ctx.fill();

      // 近景深綠牧場草坡
      ctx.fillStyle = '#2E7D32';
      ctx.beginPath();
      ctx.moveTo(0, h);
      ctx.quadraticCurveTo(w * 0.25, h * 0.62, w * 0.55, h * 0.82);
      ctx.quadraticCurveTo(w * 0.82, h * 0.96, w, h * 0.74);
      ctx.lineTo(w, h);
      ctx.closePath();
      ctx.fill();

      // 扁平幾何小茶杯標誌
      const cupX = 24;
      const cupY = 15;
      ctx.strokeStyle = '#1B4332';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(cupX + 9, cupY - 6);
      ctx.lineTo(cupX + 5, cupY + 3);
      ctx.stroke();

      ctx.fillStyle = '#FFFFFF';
      ctx.beginPath();
      ctx.moveTo(cupX - 8, cupY + 3);
      ctx.lineTo(cupX + 12, cupY + 3);
      ctx.lineTo(cupX + 9, cupY + 29);
      ctx.lineTo(cupX - 5, cupY + 29);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = '#FDD835';
      ctx.fillRect(cupX - 9, cupY + 1, 22, 4);

      // 漂浮珍珠與鮮奶氣泡
      for (let i = this.bubbles.length - 1; i >= 0; i--) {
        const b = this.bubbles[i];
        b.y -= b.speed;
        if (b.y + b.r < 0) {
          if (b.temp) {
            this.bubbles.splice(i, 1);
            continue;
          }
          b.y = h + b.r;
          b.x = 46 + Math.random() * (w - 56);
        }
        ctx.fillStyle = b.isYellow ? '#FBC02D' : '#43A047';
        ctx.beginPath();
        ctx.arc(b.x, b.y, b.r, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }

  /**
   * 客製化視窗即時飲品預覽 HTML5 Canvas 渲染器
   * 依據杯型 (M/L/冰棒/家庭號)、飲品色系、糖量、冰量/溫熱蒸氣與 5 種加料即時動態繪製。
   */
  class CupCanvasVisualizer {
    constructor(canvas) {
      this.canvas = canvas;
      this.ctx = canvas ? canvas.getContext('2d') : null;
      this.cartItem = null;
      this.phase = 0;
      this.rafId = null;
      this.isRunning = false;
    }

    setDraftItem(cartItem) {
      this.cartItem = cartItem;
      if (this.cartItem && !this.isRunning) {
        this.resize();
        this.start();
      } else if (!this.cartItem && this.isRunning) {
        this.stop();
      }
    }

    resize() {
      if (!this.canvas || !this.ctx) return;
      const dpr = window.devicePixelRatio || 1;
      const cssW = 210;
      const cssH = 240;
      this.canvas.width = Math.round(cssW * dpr);
      this.canvas.height = Math.round(cssH * dpr);
      this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      this.width = cssW;
      this.height = cssH;
    }

    start() {
      if (!this.ctx) return;
      this.isRunning = true;
      const loop = () => {
        if (!this.isRunning) return;
        this.phase += 0.045;
        this.draw();
        this.rafId = window.requestAnimationFrame(loop);
      };
      this.rafId = window.requestAnimationFrame(loop);
    }

    stop() {
      this.isRunning = false;
      if (this.rafId) {
        window.cancelAnimationFrame(this.rafId);
        this.rafId = null;
      }
    }

    draw() {
      const ctx = this.ctx;
      if (!ctx || !this.cartItem) return;

      const w = this.width || 210;
      const h = this.height || 240;
      const drink = this.cartItem.drink;
      const palette = drink.getVisualPalette();

      ctx.clearRect(0, 0, w, h);

      // 扁平圓形淺綠襯底
      ctx.fillStyle = '#E8F5E9';
      ctx.beginPath();
      ctx.arc(w / 2, h / 2 + 8, 82, 0, Math.PI * 2);
      ctx.fill();

      // 底部扁平幾何平台
      ctx.fillStyle = '#C8E6C9';
      ctx.beginPath();
      ctx.ellipse(w / 2, 212, 58, 8, 0, 0, Math.PI * 2);
      ctx.fill();

      if (palette.style === 'popsicle') {
        this.drawPopsicle(ctx, w, h, palette);
        return;
      }
      if (palette.style === 'bottle') {
        this.drawFamilyBottle(ctx, w, h, palette);
        return;
      }
      this.drawDrinkCup(ctx, w, h, palette);
    }

    drawPopsicle(ctx, w, h, palette) {
      const cx = w / 2;
      // 木棒
      ctx.fillStyle = '#D7A86E';
      ctx.strokeStyle = '#1B4332';
      ctx.lineWidth = 2.5;
      this.roundRect(ctx, cx - 8, 156, 16, 48, 6);
      ctx.fill();
      ctx.stroke();

      // 冰棒主體
      ctx.fillStyle = palette.primary;
      this.roundRect(ctx, cx - 38, 48, 76, 114, 36);
      ctx.fill();
      ctx.stroke();

      // 鮮奶雙色頂層
      ctx.save();
      this.roundRect(ctx, cx - 38, 48, 76, 114, 36);
      ctx.clip();
      ctx.fillStyle = '#FFFDF7';
      ctx.fillRect(cx - 40, 48, 80, 38);
      ctx.restore();

      // 重繪外框確保俐落線條
      this.roundRect(ctx, cx - 38, 48, 76, 114, 36);
      ctx.stroke();

      // 冷氣幾何星點
      ctx.fillStyle = '#FDD835';
      for (let i = 0; i < 3; i++) {
        const sx = cx - 54 + i * 54;
        const sy = 64 + Math.sin(this.phase + i) * 5;
        ctx.beginPath();
        ctx.arc(sx, sy, 4, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    drawFamilyBottle(ctx, w, h) {
      const cx = w / 2;
      ctx.lineWidth = 2.5;
      ctx.strokeStyle = '#1B4332';

      // 瓶身
      ctx.fillStyle = '#FFFFFF';
      ctx.beginPath();
      ctx.moveTo(cx - 20, 52);
      ctx.lineTo(cx + 20, 52);
      ctx.lineTo(cx + 38, 86);
      ctx.lineTo(cx + 38, 202);
      ctx.lineTo(cx - 38, 202);
      ctx.lineTo(cx - 38, 86);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // 綠光牧場標貼（綠黃扁平色塊）
      ctx.fillStyle = '#2E7D32';
      ctx.fillRect(cx - 36.5, 112, 73, 46);
      ctx.fillStyle = '#FDD835';
      ctx.fillRect(cx - 36.5, 112, 73, 10);

      // 標貼內小茶葉圓點
      ctx.fillStyle = '#FFFFFF';
      ctx.beginPath();
      ctx.arc(cx, 140, 9, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#43A047';
      ctx.beginPath();
      ctx.arc(cx, 140, 5, 0, Math.PI * 2);
      ctx.fill();

      // 瓶蓋
      ctx.fillStyle = '#43A047';
      this.roundRect(ctx, cx - 23, 38, 46, 15, 4);
      ctx.fill();
      ctx.stroke();
    }

    drawDrinkCup(ctx, w, h, palette) {
      const cx = w / 2;
      const isMedium = this.cartItem.sizeCode === 'M';
      const topY = isMedium ? 74 : 54;
      const bottomY = 204;
      const topHalfW = isMedium ? 44 : 47;
      const botHalfW = 34;

      const isHot = this.cartItem.ice === '溫' || this.cartItem.ice === '熱';

      // 吸管（冷飲插吸管，溫熱飲顯示蒸氣）
      if (!isHot) {
        ctx.save();
        ctx.strokeStyle = '#2E7D32';
        ctx.lineWidth = 8;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(cx + 16, topY - 26);
        ctx.lineTo(cx + 4, topY + 24);
        ctx.stroke();

        ctx.strokeStyle = '#FDD835';
        ctx.lineWidth = 3.5;
        ctx.beginPath();
        ctx.moveTo(cx + 16, topY - 26);
        ctx.lineTo(cx + 4, topY + 24);
        ctx.stroke();
        ctx.restore();
      } else {
        // 扁平化上升熱蒸氣曲線
        ctx.save();
        ctx.strokeStyle = '#43A047';
        ctx.lineWidth = 2.5;
        ctx.lineCap = 'round';
        for (let i = -1; i <= 1; i++) {
          const sx = cx + i * 16;
          const offset = Math.sin(this.phase + i) * 4;
          ctx.beginPath();
          ctx.moveTo(sx, topY - 8);
          ctx.quadraticCurveTo(sx + 6 + offset, topY - 20, sx, topY - 30);
          ctx.quadraticCurveTo(sx - 6 + offset, topY - 38, sx + 2, topY - 46);
          ctx.stroke();
        }
        ctx.restore();
      }

      // 杯身裁切區與茶湯填色
      ctx.save();
      ctx.beginPath();
      ctx.moveTo(cx - topHalfW, topY);
      ctx.lineTo(cx + topHalfW, topY);
      ctx.lineTo(cx + botHalfW, bottomY);
      ctx.lineTo(cx - botHalfW, bottomY);
      ctx.closePath();
      ctx.fillStyle = '#FFFFFF';
      ctx.fill();
      ctx.clip();

      // 茶湯液面波動
      const liquidTop = topY + 15;
      ctx.fillStyle = palette.primary;
      ctx.beginPath();
      ctx.moveTo(cx - topHalfW - 6, liquidTop);
      for (let x = -topHalfW - 6; x <= topHalfW + 6; x += 10) {
        const waveY = liquidTop + Math.sin(this.phase + x * 0.08) * 2.4;
        ctx.lineTo(cx + x, waveY);
      }
      ctx.lineTo(cx + topHalfW + 6, bottomY + 6);
      ctx.lineTo(cx - topHalfW - 6, bottomY + 6);
      ctx.closePath();
      ctx.fill();

      // 拿鐵或鮮奶類漸層雙色扁平分層
      if (this.cartItem.drink.name.indexOf('拿鐵') !== -1 || this.cartItem.drink.categoryId === 5) {
        ctx.fillStyle = palette.secondary;
        ctx.fillRect(cx - topHalfW, liquidTop + 6, topHalfW * 2, 24);
      }

      // 冰塊繪製（正常6顆、少冰4顆、微冰2顆、去冰0顆）
      const iceMap = { '正常': 6, '少冰': 4, '微冰': 2, '去冰': 0 };
      const iceCount = iceMap[this.cartItem.ice] || 0;
      ctx.fillStyle = 'rgba(255, 255, 255, 0.88)';
      ctx.strokeStyle = '#2E7D32';
      ctx.lineWidth = 1.4;
      for (let i = 0; i < iceCount; i++) {
        const col = i % 3;
        const row = Math.floor(i / 3);
        const ix = cx - 24 + col * 19;
        const iy = liquidTop + 10 + row * 15 + Math.sin(this.phase + i * 1.1) * 2;
        this.roundRect(ctx, ix, iy, 12, 11, 2.5);
        ctx.fill();
        ctx.stroke();
      }

      // 底部 5 種加料即時繪製
      this.drawToppingsInCup(ctx, cx, bottomY);

      ctx.restore();

      // 杯身外框
      ctx.strokeStyle = '#1B4332';
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.moveTo(cx - topHalfW, topY);
      ctx.lineTo(cx + topHalfW, topY);
      ctx.lineTo(cx + botHalfW, bottomY);
      ctx.lineTo(cx - botHalfW, bottomY);
      ctx.closePath();
      ctx.stroke();

      // 封口杯蓋（扁平亮黃色塊）
      ctx.fillStyle = '#FDD835';
      this.roundRect(ctx, cx - topHalfW - 5, topY - 7, (topHalfW + 5) * 2, 9, 3.5);
      ctx.fill();
      ctx.stroke();

      // 杯身正面尺寸圓章 (M / L)
      ctx.fillStyle = '#FFFFFF';
      ctx.beginPath();
      ctx.arc(cx, (topY + bottomY) / 2 + 2, 15, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#2E7D32';
      ctx.lineWidth = 2;
      ctx.stroke();

      ctx.fillStyle = '#1B4332';
      ctx.font = 'bold 14px "Microsoft JhengHei", sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(this.cartItem.sizeCode, cx, (topY + bottomY) / 2 + 2.5);

      // 右上角甜度扁平指示豆
      this.drawSugarMeter(ctx, w);
    }

    drawToppingsInCup(ctx, cx, bottomY) {
      const toppings = this.cartItem.toppings || [];
      if (!toppings.length) return;

      let baseRowY = bottomY - 9;
      toppings.forEach((topping, layerIdx) => {
        const y = baseRowY - layerIdx * 13;
        for (let i = 0; i < 5; i++) {
          const x = cx - 22 + i * 11 + (layerIdx % 2) * 2;
          if (topping.id === 1) {
            // 珍珠：深褐圓珠
            ctx.fillStyle = '#2D1B14';
            ctx.beginPath();
            ctx.arc(x, y, 4.6, 0, Math.PI * 2);
            ctx.fill();
          } else if (topping.id === 2) {
            // 仙草凍：烏黑方凍
            ctx.fillStyle = '#263238';
            this.roundRect(ctx, x - 4.5, y - 4.5, 9, 8.5, 2);
            ctx.fill();
          } else if (topping.id === 3) {
            // 綠茶凍：翠綠方凍
            ctx.fillStyle = '#2E7D32';
            this.roundRect(ctx, x - 4.5, y - 4.5, 9, 8.5, 2);
            ctx.fill();
          } else if (topping.id === 4) {
            // 脆啵啵球：晶透白黃圓球
            ctx.fillStyle = '#FFFFFF';
            ctx.strokeStyle = '#0288D1';
            ctx.lineWidth = 1.4;
            ctx.beginPath();
            ctx.arc(x, y, 4.4, 0, Math.PI * 2);
            ctx.fill();
            ctx.stroke();
          } else if (topping.id === 5) {
            // 蜂蜜黑糖粉粿：金黃琥珀軟塊
            ctx.fillStyle = '#F59E0B';
            this.roundRect(ctx, x - 5, y - 4.5, 10, 8.5, 2.5);
            ctx.fill();
          }
        }
      });
    }

    drawSugarMeter(ctx, w) {
      const sugarLevels = { '正常糖': 4, '少糖': 3, '半糖': 2, '微糖': 1, '無糖': 0 };
      const count = sugarLevels[this.cartItem.sugar];
      if (count === undefined) return;

      const startX = w - 18;
      const startY = 20;
      for (let i = 0; i < 4; i++) {
        ctx.fillStyle = i < count ? '#FBC02D' : '#DCEEDC';
        ctx.strokeStyle = '#2E7D32';
        ctx.lineWidth = 1.3;
        ctx.beginPath();
        ctx.arc(startX, startY + i * 13, 4.2, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      }
    }

    roundRect(ctx, x, y, width, height, radius) {
      const r = Math.min(radius, width / 2, height / 2);
      ctx.beginPath();
      ctx.moveTo(x + r, y);
      ctx.lineTo(x + width - r, y);
      ctx.quadraticCurveTo(x + width, y, x + width, y + r);
      ctx.lineTo(x + width, y + height - r);
      ctx.quadraticCurveTo(x + width, y + height, x + width - r, y + height);
      ctx.lineTo(x + r, y + height);
      ctx.quadraticCurveTo(x, y + height, x, y + height - r);
      ctx.lineTo(x, y + r);
      ctx.quadraticCurveTo(x, y, x + r, y);
      ctx.closePath();
    }
  }

  global.Visuals = {
    SvgIcons: SvgIcons,
    HeaderCanvasBanner: HeaderCanvasBanner,
    CupCanvasVisualizer: CupCanvasVisualizer
  };
})(window);
