/**
 * 零外部音频文件：Web Audio API 合成萌系音效
 * 轻量化、免加载、兼容移动端首次点击自动解锁 AudioContext
 */

class SoundEngine {
  constructor() {
    this.ctx = null;
    this.enabled = true;
  }

  unlock() {
    if (!this.enabled) return;
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
  }

  setEnabled(val) {
    this.enabled = Boolean(val);
  }

  _tone(freqStart, freqEnd, duration, type = 'sine', gainVal = 0.16, delay = 0) {
    if (!this.enabled || !this.ctx) return;
    const now = this.ctx.currentTime + delay;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freqStart, now);
    if (freqEnd !== freqStart) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(40, freqEnd), now + duration);
    }
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(gainVal, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);
    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  // 点对食材：音阶递增的清脆入锅声
  playCorrect(stepIndex = 0) {
    this.unlock();
    const scale = [523.25, 659.25, 783.99, 1046.5];
    const base = scale[Math.min(stepIndex, scale.length - 1)];
    this._tone(base, base * 1.18, 0.11, 'triangle', 0.18, 0);
    this._tone(base * 1.5, base * 1.5, 0.09, 'sine', 0.1, 0.05);
  }

  // 点错食材：呆萌低音摇头声
  playWrong() {
    this.unlock();
    this._tone(240, 175, 0.14, 'sawtooth', 0.09, 0);
    this._tone(185, 130, 0.16, 'triangle', 0.12, 0.09);
  }

  // 咕嘟咕嘟开煮泡泡声
  playBoil() {
    this.unlock();
    const times = [0, 0.11, 0.22, 0.34, 0.45];
    times.forEach((t, idx) => {
      const f = 320 + (idx % 3) * 85;
      this._tone(f, f * 1.65, 0.09, 'sine', 0.11, t);
    });
  }

  // 小猫开心喵呜 + 出餐叮咚
  playServe(isPerfect = false) {
    this.unlock();
    // 萌系小猫 "喵~" 滑音
    this._tone(680, 980, 0.12, 'triangle', 0.14, 0);
    this._tone(980, 760, 0.16, 'triangle', 0.12, 0.11);

    if (isPerfect) {
      // 完美出餐亮晶晶三和弦
      this._tone(784, 784, 0.16, 'sine', 0.13, 0.06);
      this._tone(987.77, 987.77, 0.18, 'sine', 0.13, 0.14);
      this._tone(1174.66, 1318.5, 0.24, 'sine', 0.15, 0.22);
    }
  }

  // 吃到不喜欢的食材：委屈喵呜滑音
  playDislike(mood = 'pout') {
    this.unlock();
    if (mood === 'sour') {
      // 酸到抖动短促音
      this._tone(740, 520, 0.1, 'triangle', 0.13, 0);
      this._tone(680, 420, 0.14, 'triangle', 0.13, 0.1);
    } else if (mood === 'dizzy') {
      // 晕乎乎波浪滑音
      this._tone(520, 340, 0.14, 'sine', 0.14, 0);
      this._tone(340, 480, 0.12, 'sine', 0.12, 0.12);
      this._tone(480, 260, 0.16, 'sine', 0.12, 0.23);
    } else if (mood === 'spicy') {
      // 呛到委屈哼唧
      this._tone(620, 440, 0.12, 'triangle', 0.13, 0);
      this._tone(480, 310, 0.18, 'triangle', 0.12, 0.12);
    } else {
      // 挑食委屈喵~
      this._tone(560, 380, 0.22, 'triangle', 0.13, 0);
      this._tone(410, 290, 0.18, 'sine', 0.1, 0.16);
    }
  }

  // 摸摸头撒娇喵~
  playPetMeow() {
    this.unlock();
    this._tone(720, 1080, 0.11, 'triangle', 0.12, 0);
    this._tone(1080, 860, 0.13, 'triangle', 0.1, 0.1);
  }

  // 最后10秒滴答声
  playTick(urgent = false) {
    this.unlock();
    this._tone(urgent ? 920 : 720, urgent ? 860 : 680, 0.055, 'square', 0.045, 0);
  }

  // 开局提示音
  playStart() {
    this.unlock();
    this._tone(523.25, 523.25, 0.09, 'triangle', 0.14, 0);
    this._tone(659.25, 659.25, 0.09, 'triangle', 0.14, 0.08);
    this._tone(783.99, 1046.5, 0.18, 'triangle', 0.16, 0.16);
  }

  // 40秒结束结算音
  playFinish() {
    this.unlock();
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((n, i) => {
      this._tone(n, n, 0.18, 'triangle', 0.14, i * 0.09);
    });
  }
}

export const sound = new SoundEngine();
