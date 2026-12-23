/**
 * 音效合成模組 (audio.js)
 * 零外部音訊依賴，完全使用原生 Web Audio API 程式化合成互動音效。
 */
(function (global) {
  'use strict';

  class AudioSynthesizer {
    constructor() {
      this.ctx = null;
      this.muted = false;
    }

    setMuted(flag) {
      this.muted = Boolean(flag);
    }

    ensureContext() {
      if (this.muted) return null;
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return null;

      if (!this.ctx) {
        this.ctx = new AudioCtx();
      }
      if (this.ctx.state === 'suspended') {
        this.ctx.resume().catch(function () {});
      }
      return this.ctx;
    }

    /**
     * 基礎單音合成器（含平滑起音與指數衰減包絡線，避免爆音）
     */
    playTone(options) {
      const ctx = this.ensureContext();
      if (!ctx) return;

      const type = options.type || 'sine';
      const startFreq = options.startFreq || 440;
      const endFreq = options.endFreq || startFreq;
      const duration = options.duration || 0.08;
      const volume = options.volume || 0.12;
      const delay = options.delay || 0;

      const now = ctx.currentTime + delay;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type = type;
      osc.frequency.setValueAtTime(startFreq, now);
      if (endFreq !== startFreq) {
        osc.frequency.exponentialRampToValueAtTime(Math.max(20, endFreq), now + duration);
      }

      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.linearRampToValueAtTime(volume, now + Math.min(0.012, duration * 0.25));
      gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

      osc.connect(gain);
      gain.connect(ctx.destination);

      osc.start(now);
      osc.stop(now + duration + 0.015);
    }

    playTabSwitch() {
      this.playTone({
        type: 'triangle',
        startFreq: 560,
        endFreq: 740,
        duration: 0.055,
        volume: 0.1
      });
    }

    playOptionClick() {
      this.playTone({
        type: 'sine',
        startFreq: 480,
        endFreq: 560,
        duration: 0.045,
        volume: 0.09
      });
    }

    playToppingToggle(added) {
      if (added) {
        this.playTone({
          type: 'sine',
          startFreq: 390,
          endFreq: 830,
          duration: 0.085,
          volume: 0.12
        });
      } else {
        this.playTone({
          type: 'sine',
          startFreq: 580,
          endFreq: 340,
          duration: 0.075,
          volume: 0.09
        });
      }
    }

    playQuantityChange(delta) {
      this.playTone({
        type: 'triangle',
        startFreq: delta > 0 ? 520 : 440,
        endFreq: delta > 0 ? 660 : 360,
        duration: 0.05,
        volume: 0.09
      });
    }

    playAddToCart() {
      this.playTone({ type: 'triangle', startFreq: 523.25, endFreq: 523.25, duration: 0.09, volume: 0.13, delay: 0 });
      this.playTone({ type: 'triangle', startFreq: 659.25, endFreq: 659.25, duration: 0.09, volume: 0.13, delay: 0.065 });
      this.playTone({ type: 'sine', startFreq: 783.99, endFreq: 880, duration: 0.14, volume: 0.14, delay: 0.13 });
    }

    playRemoveItem() {
      this.playTone({
        type: 'triangle',
        startFreq: 310,
        endFreq: 155,
        duration: 0.11,
        volume: 0.11
      });
    }

    playOrderSuccess() {
      const notes = [523.25, 659.25, 783.99, 1046.5]; // C5 - E5 - G5 - C6
      notes.forEach((freq, index) => {
        this.playTone({
          type: 'triangle',
          startFreq: freq,
          endFreq: freq,
          duration: index === notes.length - 1 ? 0.28 : 0.11,
          volume: 0.14,
          delay: index * 0.08
        });
      });
    }

    playError() {
      this.playTone({ type: 'sawtooth', startFreq: 210, endFreq: 190, duration: 0.09, volume: 0.07, delay: 0 });
      this.playTone({ type: 'sawtooth', startFreq: 175, endFreq: 155, duration: 0.12, volume: 0.07, delay: 0.11 });
    }

    playBubbleBurst() {
      const freqs = [480, 640, 860];
      freqs.forEach((f, idx) => {
        this.playTone({
          type: 'sine',
          startFreq: f,
          endFreq: f * 1.35,
          duration: 0.065,
          volume: 0.08,
          delay: idx * 0.045
        });
      });
    }
  }

  global.AudioSynthesizer = AudioSynthesizer;
})(window);
