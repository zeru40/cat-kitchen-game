/**
 * 小猫点菜厨房 — 核心玩法引擎 + 4只可解锁萌猫换装系统
 * 40秒限时 · 9道菜谱 · 单击大按钮 · 选错入锅踩雷反应 · 累计积分逐步解锁换猫
 */

import { CATS, INGREDIENTS, RECIPES, ALL_INGREDIENT_IDS, DARK_DISH_HTML } from './data.js';
import { sound } from './audio.js';

const ROUND_DURATION = 40.0;
const STORAGE_KEY = 'cat_kitchen_dy_profile_v2';

const el = {
  appShell: document.getElementById('appShell'),
  timerPill: document.getElementById('timerPill'),
  timerText: document.getElementById('timerText'),
  timerBar: document.getElementById('timerBar'),
  dishCountText: document.getElementById('dishCountText'),
  coinsText: document.getElementById('coinsText'),
  btnCats: document.getElementById('btnCats'),
  btnSound: document.getElementById('btnSound'),
  btnRecipes: document.getElementById('btnRecipes'),

  orderBubble: document.getElementById('orderBubble'),
  orderCatName: document.getElementById('orderCatName'),
  orderDishName: document.getElementById('orderDishName'),
  hardBadge: document.getElementById('hardBadge'),
  orderSlots: document.getElementById('orderSlots'),
  perfectTag: document.getElementById('perfectTag'),
  comboTag: document.getElementById('comboTag'),
  wrongToast: document.getElementById('wrongToast'),

  catWrap: document.getElementById('catWrap'),
  catSprite: document.getElementById('catSprite'),
  fxLayer: document.getElementById('fxLayer'),
  servedDish: document.getElementById('servedDish'),

  potWrap: document.getElementById('potWrap'),
  boilLabel: document.getElementById('boilLabel'),
  potContents: document.getElementById('potContents'),
  ingredientsGrid: document.getElementById('ingredientsGrid'),
  flyLayer: document.getElementById('flyLayer'),

  startOverlay: document.getElementById('startOverlay'),
  startCatAvatar: document.getElementById('startCatAvatar'),
  startBestStrip: document.getElementById('startBestStrip'),
  startTotalScore: document.getElementById('startTotalScore'),
  startBestDishes: document.getElementById('startBestDishes'),
  startUnlockCount: document.getElementById('startUnlockCount'),
  btnStart: document.getElementById('btnStart'),
  btnStartCats: document.getElementById('btnStartCats'),

  resultOverlay: document.getElementById('resultOverlay'),
  resultCatAvatar: document.getElementById('resultCatAvatar'),
  resultRankBadge: document.getElementById('resultRankBadge'),
  unlockBanner: document.getElementById('unlockBanner'),
  resultTitle: document.getElementById('resultTitle'),
  resCoins: document.getElementById('resCoins'),
  resPerfect: document.getElementById('resPerfect'),
  resScore: document.getElementById('resScore'),
  resBest: document.getElementById('resBest'),
  cookedStrip: document.getElementById('cookedStrip'),
  resultCatProgress: document.getElementById('resultCatProgress'),
  resultCatGrid: document.getElementById('resultCatGrid'),
  btnRestart: document.getElementById('btnRestart'),
  btnCopyResult: document.getElementById('btnCopyResult'),
  btnResultRecipes: document.getElementById('btnResultRecipes'),

  catsOverlay: document.getElementById('catsOverlay'),
  modalTotalScore: document.getElementById('modalTotalScore'),
  modalCatGrid: document.getElementById('modalCatGrid'),
  btnCloseCats: document.getElementById('btnCloseCats'),

  recipesOverlay: document.getElementById('recipesOverlay'),
  recipeProgressCount: document.getElementById('recipeProgressCount'),
  recipesList: document.getElementById('recipesList'),
  btnCloseRecipes: document.getElementById('btnCloseRecipes')
};

const state = {
  phase: 'idle', // 'idle' | 'playing' | 'paused' | 'ended'
  timeLeft: ROUND_DURATION,
  lastTickSecond: 11,
  lastFrameTime: 0,
  rafId: null,

  dishesServed: 0,
  perfectDishes: 0,
  darkDishes: 0,
  perfectCombo: 0,
  coins: 0,
  score: 0,
  cookedHistory: [],

  currentRecipe: null,
  lastRecipeId: null,
  collected: new Set(),
  wrongIngredients: [],
  hadMistake: false,
  dishStartTime: 0,
  isBusy: false,
  timerFrozen: false,

  wrongTimer: null,
  cookTimers: [],
  profile: loadProfile()
};

/* ==========================================================================
   玩家档案持久化（最高纪录 + 累计积分 + 当前选中猫猫）
   ========================================================================== */
function loadProfile() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      return {
        bestDishes: Number(parsed.bestDishes) || 0,
        bestCoins: Number(parsed.bestCoins) || 0,
        bestScore: Number(parsed.bestScore) || 0,
        totalScore: Number(parsed.totalScore) || 0,
        selectedCatId: CATS.some((c) => c.id === parsed.selectedCatId) ? parsed.selectedCatId : 'orange',
        muted: Boolean(parsed.muted),
        recipeStats: parsed.recipeStats && typeof parsed.recipeStats === 'object' ? parsed.recipeStats : {}
      };
    }
  } catch (_) {}
  return {
    bestDishes: 0,
    bestCoins: 0,
    bestScore: 0,
    totalScore: 0,
    selectedCatId: 'orange',
    muted: false,
    recipeStats: {}
  };
}

function saveProfile() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state.profile));
  } catch (_) {}
}

function getActiveCat() {
  return CATS.find((c) => c.id === state.profile.selectedCatId) || CATS[0];
}

function isCatUnlocked(cat) {
  return state.profile.totalScore >= cat.unlockScore;
}

function getUnlockedCount() {
  return CATS.filter(isCatUnlocked).length;
}

function preloadCatSprites(cat) {
  Object.values(cat.sprites).forEach((src) => {
    const im = new Image();
    im.src = src;
  });
}

function preloadCoreAssets() {
  Object.values(INGREDIENTS).forEach((ing) => {
    const im = new Image();
    im.src = ing.img;
  });
  RECIPES.forEach((r) => {
    const m = r.dishHtml.match(/src="([^"]+)"/);
    if (m) {
      const im = new Image();
      im.src = m[1];
    }
  });
}

function setCatMood(mood) {
  const cat = getActiveCat();
  el.catWrap.dataset.mood = mood;

  let poseKey = 'idle';
  if (mood === 'happy') {
    poseKey = 'happy';
  } else if (mood === 'wrong' || mood === 'spicy' || mood === 'pout') {
    poseKey = 'pout';
  } else if (mood === 'sour' || mood === 'dizzy') {
    poseKey = 'dizzy';
  } else {
    poseKey = 'idle';
  }

  const nextSrc = cat.sprites[poseKey] || cat.sprites.idle;
  if (el.catSprite.getAttribute('src') !== nextSrc) {
    el.catSprite.setAttribute('src', nextSrc);
  }
  el.catSprite.alt = `${cat.name}（${cat.title}）`;
}

function selectCat(catId) {
  const cat = CATS.find((c) => c.id === catId);
  if (!cat || !isCatUnlocked(cat)) return;
  state.profile.selectedCatId = cat.id;
  saveProfile();
  preloadCatSprites(cat);
  sound.playCorrect(2);

  el.orderCatName.textContent = `${cat.name}想吃`;
  el.startCatAvatar.src = cat.sprites.idle;
  if (el.resultCatAvatar) {
    el.resultCatAvatar.src = state.dishesServed >= 3 ? cat.sprites.happy : cat.sprites.pout;
  }
  setCatMood(el.catWrap.dataset.mood || 'idle');
  renderAllCatPickers();
}

function renderCatGrid(container, detailed = false) {
  const total = state.profile.totalScore;
  container.innerHTML = CATS.map((cat) => {
    const unlocked = isCatUnlocked(cat);
    const selected = state.profile.selectedCatId === cat.id;
    const pct = cat.unlockScore > 0 ? Math.min(100, Math.round((total / cat.unlockScore) * 100)) : 100;
    const remain = Math.max(0, cat.unlockScore - total);

    let statusText = '';
    if (selected) {
      statusText = '出战中 ✓';
    } else if (unlocked) {
      statusText = '点我换猫';
    } else {
      statusText = detailed ? `🔒 还差 ${remain} 分` : `🔒 ${cat.unlockScore}分`;
    }

    return `
      <button
        type="button"
        class="cat-card ${selected ? 'selected' : ''} ${unlocked ? '' : 'locked'}"
        data-cat="${cat.id}"
        ${unlocked ? '' : 'disabled'}
      >
        <img class="cat-card-img" src="${cat.sprites.idle}" alt="${cat.name}" draggable="false" />
        <span class="cat-card-name">${cat.name}${detailed ? ` · ${cat.title}` : ''}</span>
        <span class="cat-card-status">${statusText}</span>
        ${
          !unlocked && detailed
            ? `<div class="cat-progress-track"><div class="cat-progress-fill" style="width:${pct}%"></div></div>`
            : ''
        }
      </button>
    `;
  }).join('');
}

function renderAllCatPickers() {
  renderCatGrid(el.resultCatGrid, false);
  renderCatGrid(el.modalCatGrid, true);
  el.modalTotalScore.textContent = String(state.profile.totalScore);
  el.startUnlockCount.textContent = `${getUnlockedCount()}/${CATS.length}`;

  const nextLocked = CATS.find((c) => !isCatUnlocked(c));
  if (nextLocked) {
    const remain = nextLocked.unlockScore - state.profile.totalScore;
    el.resultCatProgress.textContent = `再攒 ${remain} 分解锁「${nextLocked.name}」`;
  } else {
    el.resultCatProgress.textContent = '🎉 全部4只萌猫已集齐！';
  }
}

/* ==========================================================================
   工具函数
   ========================================================================== */
function shuffle(arr) {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function clearCookTimers() {
  state.cookTimers.forEach((id) => clearTimeout(id));
  state.cookTimers = [];
  if (state.wrongTimer) {
    clearTimeout(state.wrongTimer);
    state.wrongTimer = null;
  }
}

function scheduleCook(fn, ms) {
  const id = setTimeout(() => {
    state.cookTimers = state.cookTimers.filter((t) => t !== id);
    fn();
  }, ms);
  state.cookTimers.push(id);
}

/* ==========================================================================
   菜谱选择与界面渲染
   ========================================================================== */
function pickNextRecipe() {
  const simpleRecipes = RECIPES.filter((r) => !r.isHard);
  const hardRecipes = RECIPES.filter((r) => r.isHard);

  let pool;
  if (state.dishesServed < 2) {
    pool = simpleRecipes;
  } else if (state.dishesServed === 2 || (state.dishesServed > 2 && Math.random() < 0.34)) {
    pool = hardRecipes;
  } else {
    pool = RECIPES;
  }

  const candidates = pool.filter((r) => r.id !== state.lastRecipeId);
  const chosen = candidates[Math.floor(Math.random() * candidates.length)] || pool[0];
  state.lastRecipeId = chosen.id;
  return chosen;
}

function buildEightButtons(recipe) {
  const required = [...recipe.ingredients];
  const distractors = shuffle(
    ALL_INGREDIENT_IDS.filter((id) => !required.includes(id))
  ).slice(0, 8 - required.length);
  return shuffle([...required, ...distractors]);
}

function loadOrder(recipe) {
  state.currentRecipe = recipe;
  state.collected = new Set();
  state.wrongIngredients = [];
  state.hadMistake = false;
  state.dishStartTime = performance.now();
  state.isBusy = false;
  state.timerFrozen = false;

  el.potWrap.classList.remove('boiling', 'splash', 'weird-boil');
  const isFever = state.perfectCombo >= 3;
  el.potWrap.classList.toggle('fever', isFever);
  el.appShell.classList.toggle('fever-mode', isFever);
  el.boilLabel.textContent = '咕嘟咕嘟~';
  el.potContents.innerHTML = '';
  el.wrongToast.classList.remove('show');
  setCatMood('idle');

  const cat = getActiveCat();
  el.orderCatName.textContent = `${cat.name}想吃`;
  el.orderDishName.textContent = recipe.name;
  el.hardBadge.hidden = !recipe.isHard;
  el.orderBubble.classList.toggle('is-hard', recipe.isHard);
  el.orderBubble.classList.remove('pop-in');
  void el.orderBubble.offsetWidth;
  el.orderBubble.classList.add('pop-in');

  el.orderSlots.classList.toggle('four-slots', recipe.ingredients.length === 4);
  el.orderSlots.innerHTML = recipe.ingredients
    .map((id) => {
      const ing = INGREDIENTS[id];
      return `
        <div class="order-slot" data-ing="${id}">
          <div class="slot-icon">${ing.html}</div>
          <div class="slot-name">${ing.name}</div>
        </div>
      `;
    })
    .join('');

  el.perfectTag.classList.remove('lost');
  el.perfectTag.textContent = '✨ 零失误完美出餐';
  if (state.perfectCombo >= 3) {
    el.comboTag.hidden = false;
    el.comboTag.textContent = `🔥 FEVER x${state.perfectCombo} (+20%🪙)`;
  } else if (state.perfectCombo >= 2) {
    el.comboTag.hidden = false;
    el.comboTag.textContent = `🔥 完美连击 x${state.perfectCombo}`;
  } else {
    el.comboTag.hidden = true;
  }

  const deck = buildEightButtons(recipe);
  el.ingredientsGrid.innerHTML = deck
    .map((id) => {
      const ing = INGREDIENTS[id];
      return `
        <button class="ing-btn" type="button" data-ing="${id}" style="background:${ing.bg}">
          <span class="ing-icon">${ing.html}</span>
          <span class="ing-name">${ing.name}</span>
        </button>
      `;
    })
    .join('');
}

function updateHUD() {
  const displayTime = Math.max(0, state.timeLeft);
  el.timerText.textContent = `${displayTime.toFixed(1)}s`;
  const ratio = Math.max(0, Math.min(1, displayTime / ROUND_DURATION));
  el.timerBar.style.width = `${ratio * 100}%`;

  const urgent = displayTime <= 10 && state.phase === 'playing';
  el.timerPill.classList.toggle('urgent', urgent);
  el.timerBar.classList.toggle('urgent', urgent);
  el.appShell.classList.toggle('urgent-edge', urgent);

  el.dishCountText.textContent = `${state.dishesServed} 道`;
  el.coinsText.textContent = String(state.coins);
}

/* ==========================================================================
   核心点击交互（全单击）
   ========================================================================== */
function handleIngredientTap(btn) {
  if (state.phase !== 'playing' || state.isBusy) return;
  const ingId = btn.dataset.ing;
  if (!ingId || btn.disabled) return;

  const recipe = state.currentRecipe;
  if (!recipe) return;

  const isNeeded = recipe.ingredients.includes(ingId);
  if (isNeeded && !state.collected.has(ingId)) {
    onCorrectIngredient(btn, ingId);
  } else if (!isNeeded && !state.wrongIngredients.includes(ingId)) {
    onWrongIngredient(btn, ingId);
  }
}

function showCatToast(text, isReaction = false) {
  el.wrongToast.textContent = text;
  el.wrongToast.classList.toggle('reaction', isReaction);
  el.wrongToast.classList.remove('show');
  void el.wrongToast.offsetWidth;
  el.wrongToast.classList.add('show');
}

function checkPotReady() {
  const totalInPot = state.collected.size + state.wrongIngredients.length;
  if (totalInPot >= state.currentRecipe.ingredients.length) {
    state.isBusy = true;
    startCookingSequence();
  }
}

function onCorrectIngredient(btn, ingId) {
  const stepIndex = state.collected.size;
  state.collected.add(ingId);

  btn.disabled = true;
  btn.classList.add('collected');
  sound.playCorrect(stepIndex);

  flyIngredientToPot(btn, ingId, () => {
    el.potWrap.classList.remove('splash');
    void el.potWrap.offsetWidth;
    el.potWrap.classList.add('splash');

    const mini = document.createElement('div');
    mini.className = 'pot-mini-item';
    mini.innerHTML = INGREDIENTS[ingId].html;
    el.potContents.appendChild(mini);

    const slot = el.orderSlots.querySelector(`.order-slot[data-ing="${ingId}"]:not(.wrong-mixed)`);
    if (slot) slot.classList.add('collected');
  });

  checkPotReady();
}

function onWrongIngredient(btn, ingId) {
  state.hadMistake = true;
  state.perfectCombo = 0;
  state.wrongIngredients.push(ingId);

  btn.disabled = true;
  btn.classList.add('wrong-used');

  const wrongCount = state.wrongIngredients.length;
  el.perfectTag.classList.add('lost');
  el.perfectTag.textContent = `⚠️ 混入 ${wrongCount} 样错食材 · 会影响得分`;
  el.comboTag.hidden = true;

  flyIngredientToPot(btn, ingId, () => {
    el.potWrap.classList.remove('splash');
    void el.potWrap.offsetWidth;
    el.potWrap.classList.add('splash');

    const mini = document.createElement('div');
    mini.className = 'pot-mini-item';
    mini.innerHTML = INGREDIENTS[ingId].html;
    el.potContents.appendChild(mini);

    const emptySlot = el.orderSlots.querySelector('.order-slot:not(.collected):not(.wrong-mixed)');
    if (emptySlot) {
      emptySlot.classList.add('wrong-mixed');
      emptySlot.innerHTML = `
        <div class="slot-icon">${INGREDIENTS[ingId].html}</div>
        <div class="slot-name">${INGREDIENTS[ingId].name}</div>
      `;
    }
  });

  setCatMood('wrong');
  showCatToast('不是这个！', false);
  sound.playWrong();

  if (state.wrongTimer) clearTimeout(state.wrongTimer);
  state.wrongTimer = setTimeout(() => {
    if (!state.isBusy && state.phase === 'playing') {
      setCatMood('idle');
    }
  }, 480);

  checkPotReady();
}

/* ==========================================================================
   飞行抛物线 & 咕嘟煮菜 & 小猫开心/踩雷反应
   ========================================================================== */
function flyIngredientToPot(sourceBtn, ingId, onLand) {
  const shellRect = el.appShell.getBoundingClientRect();
  const btnRect = sourceBtn.getBoundingClientRect();
  const potRect = el.potWrap.getBoundingClientRect();

  const startX = btnRect.left + btnRect.width / 2 - shellRect.left;
  const startY = btnRect.top + btnRect.height / 2 - shellRect.top;
  const endX = potRect.left + potRect.width / 2 - shellRect.left;
  const endY = potRect.top + potRect.height * 0.36 - shellRect.top;
  const ctrlX = (startX + endX) / 2;
  const ctrlY = Math.min(startY, endY) - 92;

  const flyer = document.createElement('div');
  flyer.className = 'flying-ing';
  flyer.innerHTML = INGREDIENTS[ingId].html;
  el.flyLayer.appendChild(flyer);

  const duration = 250;
  const startTime = performance.now();

  function step(now) {
    const t = Math.min(1, (now - startTime) / duration);
    const inv = 1 - t;
    const x = inv * inv * startX + 2 * inv * t * ctrlX + t * t * endX;
    const y = inv * inv * startY + 2 * inv * t * ctrlY + t * t * endY;
    const scale = 1.05 - 0.35 * t;
    const rot = t * 240;

    flyer.style.transform = `translate(${x - 25}px, ${y - 25}px) scale(${scale}) rotate(${rot}deg)`;
    flyer.style.opacity = t > 0.85 ? String((1 - t) / 0.15) : '1';

    if (t < 1) {
      requestAnimationFrame(step);
    } else {
      flyer.remove();
      onLand();
    }
  }

  requestAnimationFrame(step);
}

function startCookingSequence() {
  const recipe = state.currentRecipe;
  const elapsedSec = (performance.now() - state.dishStartTime) / 1000;
  const wrongList = [...state.wrongIngredients];
  const wrongCount = wrongList.length;

  scheduleCook(() => {
    if (state.phase !== 'playing') return;
    el.potWrap.classList.add('boiling');
    if (wrongCount > 0) {
      el.potWrap.classList.add('weird-boil');
      el.potWrap.classList.remove('fever');
      el.boilLabel.textContent = wrongCount >= 2 ? '咕嘟…冒紫烟啦！' : '咕嘟…味道怪怪的？';
      setCatMood('wrong');
    } else {
      el.potWrap.classList.remove('weird-boil');
      el.boilLabel.textContent = '咕嘟咕嘟~';
      setCatMood('cooking');
    }
    sound.playBoil();

    scheduleCook(() => {
      if (state.phase !== 'playing') return;
      // 出锅庆祝/小猫反应期间短暂暂停倒计时，让玩家尽情看猫猫反应不吃亏！
      state.timerFrozen = true;
      el.potWrap.classList.remove('boiling', 'weird-boil');
      el.potContents.innerHTML = '';

      if (wrongCount === 0) {
        let speedBonusCoins = 5;
        let speedLabel = '';
        if (elapsedSec <= 2.6) {
          speedBonusCoins = 30;
          speedLabel = '极速 ';
        } else if (elapsedSec <= 4.3) {
          speedBonusCoins = 20;
          speedLabel = '飞快 ';
        } else if (elapsedSec <= 6.2) {
          speedBonusCoins = 10;
        }

        state.perfectDishes += 1;
        state.perfectCombo += 1;

        const isFever = state.perfectCombo >= 3;
        const perfectCoins = 25;
        const comboBonusScore = state.perfectCombo >= 2 ? (state.perfectCombo - 1) * 15 : 0;
        const rawCoins = recipe.baseCoins + speedBonusCoins + perfectCoins;
        const gainedCoins = isFever ? Math.round(rawCoins * 1.2) : rawCoins;
        const gainedScore = recipe.baseScore + 60 + speedBonusCoins * 2 + comboBonusScore;

        state.dishesServed += 1;
        state.coins += gainedCoins;
        state.score += gainedScore;
        recordRecipeProgress(recipe.id, true);
        state.cookedHistory.push({
          name: recipe.name,
          emoji: recipe.emoji,
          status: 'perfect'
        });

        updateHUD();

        el.servedDish.innerHTML = recipe.dishHtml;
        el.servedDish.classList.remove('pop');
        void el.servedDish.offsetWidth;
        el.servedDish.classList.add('pop');

        setCatMood('happy');
        spawnParticles(['❤️', '💖', '💕', '✨', '🧡'], 8);
        spawnFloatText(`✨ ${speedLabel}完美出餐！`, 'perfect');
        spawnFloatText(`+${gainedCoins} 🪙`, 'coin');
        sound.playServe(true);

        scheduleCook(() => {
          if (state.phase !== 'playing') return;
          loadOrder(pickNextRecipe());
        }, 640);
      } else {
        const badIng = INGREDIENTS[wrongList[wrongList.length - 1]];
        const isDarkDish = wrongCount >= 2;

        state.perfectCombo = 0;
        let gainedCoins = 0;
        let scoreDelta = 0;

        if (isDarkDish) {
          gainedCoins = 5;
          scoreDelta = -20;
          state.darkDishes += 1;
          state.score = Math.max(0, state.score + scoreDelta);
          state.coins += gainedCoins;
          state.cookedHistory.push({
            name: `黑暗${recipe.name}`,
            emoji: '💀',
            status: 'weird'
          });
        } else {
          gainedCoins = Math.max(8, Math.round(recipe.baseCoins * 0.4));
          scoreDelta = Math.round(recipe.baseScore * 0.4);
          state.dishesServed += 1;
          state.coins += gainedCoins;
          state.score += scoreDelta;
          recordRecipeProgress(recipe.id, false);
          state.cookedHistory.push({
            name: `串味${recipe.name}`,
            emoji: '😵',
            status: 'weird'
          });
        }

        updateHUD();

        el.servedDish.innerHTML = isDarkDish ? DARK_DISH_HTML : recipe.dishHtml;
        el.servedDish.classList.remove('pop');
        void el.servedDish.offsetWidth;
        el.servedDish.classList.add('pop');

        setCatMood(badIng.dislikeMood);
        showCatToast(badIng.dislikeLine, true);
        spawnParticles(badIng.dislikeFx, 6);
        spawnFloatText(
          isDarkDish ? `💀 黑暗料理 ${scoreDelta}分` : `😵 串味啦 +${scoreDelta}分`,
          'weird'
        );
        spawnFloatText(`+${gainedCoins} 🪙`, 'coin');
        sound.playDislike(badIng.dislikeMood);

        scheduleCook(() => {
          if (state.phase !== 'playing') return;
          loadOrder(pickNextRecipe());
        }, 840);
      }
    }, 560);
  }, 210);
}

function spawnParticles(symbols, count = 6) {
  for (let i = 0; i < count; i++) {
    const span = document.createElement('span');
    span.className = 'float-heart';
    span.textContent = symbols[i % symbols.length];
    const startLeft = 26 + Math.random() * 48;
    const startTop = 24 + Math.random() * 26;
    const dx = (Math.random() - 0.5) * 76;
    span.style.left = `${startLeft}%`;
    span.style.top = `${startTop}%`;
    span.style.setProperty('--dx', `${dx}px`);
    span.style.animationDelay = `${i * 55}ms`;
    el.fxLayer.appendChild(span);
    setTimeout(() => span.remove(), 1100);
  }
}

function spawnFloatText(text, extraClass = '') {
  const div = document.createElement('div');
  div.className = `float-text ${extraClass}`.trim();
  div.textContent = text;
  el.fxLayer.appendChild(div);
  setTimeout(() => div.remove(), 1100);
}

/* ==========================================================================
   主循环与局流程控制
   ========================================================================== */
function startRound() {
  sound.unlock();
  sound.playStart();
  clearCookTimers();

  state.phase = 'playing';
  state.timeLeft = ROUND_DURATION;
  state.lastTickSecond = 11;
  state.dishesServed = 0;
  state.perfectDishes = 0;
  state.darkDishes = 0;
  state.perfectCombo = 0;
  state.coins = 0;
  state.score = 0;
  state.cookedHistory = [];
  state.lastRecipeId = null;
  el.appShell.classList.remove('fever-mode', 'urgent-edge');

  el.startOverlay.hidden = true;
  el.resultOverlay.hidden = true;
  el.catsOverlay.hidden = true;
  el.recipesOverlay.hidden = true;

  updateHUD();
  loadOrder(pickNextRecipe());

  state.lastFrameTime = performance.now();
  if (state.rafId) cancelAnimationFrame(state.rafId);
  state.rafId = requestAnimationFrame(loop);
}

function loop(now) {
  if (state.phase !== 'playing') return;

  const dt = Math.min(0.1, (now - state.lastFrameTime) / 1000);
  state.lastFrameTime = now;
  if (!state.timerFrozen) {
    state.timeLeft = Math.max(0, state.timeLeft - dt);
  }

  const secCeil = Math.ceil(state.timeLeft);
  if (secCeil <= 10 && secCeil > 0 && secCeil < state.lastTickSecond) {
    state.lastTickSecond = secCeil;
    sound.playTick(secCeil <= 3);
  }

  updateHUD();

  if (state.timeLeft <= 0) {
    endRound();
    return;
  }

  state.rafId = requestAnimationFrame(loop);
}

function endRound() {
  state.phase = 'ended';
  state.isBusy = true;
  clearCookTimers();
  if (state.rafId) {
    cancelAnimationFrame(state.rafId);
    state.rafId = null;
  }

  el.potWrap.classList.remove('boiling', 'weird-boil', 'fever');
  el.appShell.classList.remove('fever-mode', 'urgent-edge');
  setCatMood(state.dishesServed >= 3 ? 'happy' : 'idle');

  const activeCat = getActiveCat();
  el.resultCatAvatar.src = state.dishesServed >= 3 ? activeCat.sprites.happy : activeCat.sprites.pout;
  el.btnCopyResult.textContent = '📋 晒战绩';

  // 计算本局新解锁的猫猫
  const prevTotal = state.profile.totalScore;
  state.profile.totalScore += state.score;
  if (state.dishesServed > state.profile.bestDishes) state.profile.bestDishes = state.dishesServed;
  if (state.coins > state.profile.bestCoins) state.profile.bestCoins = state.coins;
  if (state.score > state.profile.bestScore) state.profile.bestScore = state.score;
  saveProfile();

  const newlyUnlocked = CATS.filter(
    (c) => c.unlockScore > prevTotal && c.unlockScore <= state.profile.totalScore
  );

  sound.playFinish();

  let rank = '🐱 小猫还没吃饱呢~';
  if (state.dishesServed >= 9) {
    rank = '👑 喵界米其林三星主厨！';
  } else if (state.dishesServed >= 6) {
    rank = '🌟 大厨手艺绝了，小猫超爱！';
  } else if (state.dishesServed >= 3) {
    rank = '😋 吃得真香，肚子圆滚滚！';
  }

  el.resultRankBadge.textContent = rank;
  el.resultTitle.textContent = `40秒喂饱了 ${state.dishesServed} 道菜`;
  el.resCoins.textContent = String(state.coins);
  el.resPerfect.textContent = `${state.perfectDishes} 道`;
  el.resScore.textContent = `${state.score} / ${state.profile.totalScore}`;
  el.resBest.textContent = `${state.profile.bestDishes} 道`;

  if (newlyUnlocked.length > 0) {
    const names = newlyUnlocked.map((c) => `「${c.name}」`).join('、');
    el.unlockBanner.hidden = false;
    el.unlockBanner.textContent = `🎉 恭喜解锁新猫猫：${names}！快点下方换它上场`;
  } else {
    el.unlockBanner.hidden = true;
  }

  if (state.cookedHistory.length === 0) {
    el.cookedStrip.innerHTML = '<span class="cooked-chip">还没出锅呢，再来一次一定行！</span>';
  } else {
    el.cookedStrip.innerHTML = state.cookedHistory
      .map((item) => {
        const cls = item.status === 'perfect' ? 'perfect' : item.status === 'weird' ? 'weird' : '';
        const suffix = item.status === 'perfect' ? ' ✨' : '';
        return `<span class="cooked-chip ${cls}">${item.emoji} ${item.name}${suffix}</span>`;
      })
      .join('');
  }

  renderAllCatPickers();
  refreshStartBest();
  el.resultOverlay.hidden = false;
}

function refreshStartBest() {
  if (state.profile.totalScore > 0 || state.profile.bestDishes > 0) {
    el.startBestStrip.hidden = false;
    el.startTotalScore.textContent = String(state.profile.totalScore);
    el.startBestDishes.textContent = String(state.profile.bestDishes);
  }
  el.startCatAvatar.src = getActiveCat().sprites.idle;
}

/* ==========================================================================
   菜谱收集进度、摸猫猫彩蛋 & 一键复制战绩
   ========================================================================== */
function recordRecipeProgress(recipeId, isPerfect) {
  if (!state.profile.recipeStats[recipeId]) {
    state.profile.recipeStats[recipeId] = { count: 0, perfect: 0 };
  }
  state.profile.recipeStats[recipeId].count += 1;
  if (isPerfect) state.profile.recipeStats[recipeId].perfect += 1;
  saveProfile();
}

function petCat() {
  if (state.isBusy) return;
  sound.playPetMeow();
  const prevMood = el.catWrap.dataset.mood || 'idle';
  setCatMood('happy');
  spawnParticles(['💕', '✨', '❤️'], 3);
  setTimeout(() => {
    if (!state.isBusy && el.catWrap.dataset.mood === 'happy') {
      setCatMood(prevMood === 'happy' ? 'idle' : prevMood);
    }
  }, 420);
}

function copyRoundSummary() {
  const cat = getActiveCat();
  const darkPart = state.darkDishes > 0 ? `，还煮了${state.darkDishes}道黑暗料理把猫猫气哭了😹` : '';
  const text = `我在《小猫点菜厨房》40秒喂饱了「${cat.name}」${state.dishesServed}道菜（完美出餐${state.perfectDishes}道 · 🪙${state.coins}金币）${darkPart}！你能喂几道？`;

  const done = () => {
    el.btnCopyResult.textContent = '✅ 已复制战绩';
    setTimeout(() => {
      el.btnCopyResult.textContent = '📋 晒战绩';
    }, 1800);
  };

  if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText(text).then(done).catch(() => fallbackCopy(text, done));
  } else {
    fallbackCopy(text, done);
  }
}

function fallbackCopy(text, onDone) {
  try {
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    document.execCommand('copy');
    ta.remove();
    onDone();
  } catch (_) {}
}

function renderRecipeBook() {
  const stats = state.profile.recipeStats || {};
  const unlockedRecipes = RECIPES.filter((r) => (stats[r.id]?.count || 0) > 0).length;
  el.recipeProgressCount.textContent = `${unlockedRecipes}/${RECIPES.length}`;

  el.recipesList.innerHTML = RECIPES.map((r) => {
    const st = stats[r.id] || { count: 0, perfect: 0 };
    const discovered = st.count > 0;
    const ingsHtml = r.ingredients
      .map((id) => `<span class="mini-ing-pill">${INGREDIENTS[id].name}</span>`)
      .join('');
    const badgeHtml = st.perfect > 0
      ? `<span class="recipe-status-pill done">✨ 完美×${st.perfect}</span>`
      : discovered
      ? `<span class="recipe-status-pill done">已做×${st.count}</span>`
      : `<span class="recipe-status-pill">待制作</span>`;

    return `
      <div class="recipe-row ${r.isHard ? 'is-hard' : ''} ${discovered ? '' : 'undiscovered'}">
        <div class="recipe-dish-pic">${r.dishHtml}</div>
        <div class="recipe-info">
          <div class="recipe-row-title">
            <span>${r.name}</span>
            ${r.isHard ? '<span class="hard-badge">👑4样硬菜</span>' : ''}
            ${badgeHtml}
          </div>
          <div class="recipe-ings-line">${ingsHtml}</div>
        </div>
      </div>
    `;
  }).join('');
}

let phaseBeforeModal = 'idle';
function pauseForModal() {
  phaseBeforeModal = state.phase;
  if (state.phase === 'playing') {
    state.phase = 'paused';
    if (state.rafId) {
      cancelAnimationFrame(state.rafId);
      state.rafId = null;
    }
  }
}

function resumeFromModal() {
  if (phaseBeforeModal === 'playing' && state.timeLeft > 0) {
    state.phase = 'playing';
    state.lastFrameTime = performance.now();
    state.rafId = requestAnimationFrame(loop);
  }
}

function openRecipes() {
  pauseForModal();
  renderRecipeBook();
  el.recipesOverlay.hidden = false;
}

function closeRecipes() {
  el.recipesOverlay.hidden = true;
  resumeFromModal();
}

function openCatsModal() {
  pauseForModal();
  renderAllCatPickers();
  el.catsOverlay.hidden = false;
}

function closeCatsModal() {
  el.catsOverlay.hidden = true;
  resumeFromModal();
}

/* ==========================================================================
   事件绑定与初始化
   ========================================================================== */
function init() {
  // 恢复静音偏好
  sound.setEnabled(!state.profile.muted);
  el.btnSound.textContent = sound.enabled ? '🔊' : '🔇';

  preloadCatSprites(getActiveCat());
  preloadCoreAssets();
  renderRecipeBook();
  renderAllCatPickers();
  refreshStartBest();
  loadOrder(RECIPES[0]);
  updateHUD();

  // 使用 pointerdown 实现移动端零延迟街机手感
  el.ingredientsGrid.addEventListener('pointerdown', (e) => {
    const btn = e.target.closest('.ing-btn');
    if (btn && !btn.disabled) {
      e.preventDefault();
      handleIngredientTap(btn);
    }
  });
  el.ingredientsGrid.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' || e.key === ' ') {
      const btn = e.target.closest('.ing-btn');
      if (btn && !btn.disabled) {
        e.preventDefault();
        handleIngredientTap(btn);
      }
    }
  });

  // 切后台自动暂停计时，切回无缝恢复（适配抖音切出消息提醒）
  document.addEventListener('visibilitychange', () => {
    if (document.hidden && state.phase === 'playing') {
      state.timerFrozen = true;
    } else if (!document.hidden && state.phase === 'playing') {
      state.lastFrameTime = performance.now();
      if (!state.isBusy) state.timerFrozen = false;
    }
  });

  // 局后换猫区 & 猫猫小屋弹窗均支持一键换猫
  const onCatGridClick = (e) => {
    const card = e.target.closest('.cat-card');
    if (card && !card.disabled && card.dataset.cat) {
      selectCat(card.dataset.cat);
    }
  };
  el.resultCatGrid.addEventListener('click', onCatGridClick);
  el.modalCatGrid.addEventListener('click', onCatGridClick);

  el.btnStart.addEventListener('click', startRound);
  el.btnRestart.addEventListener('click', startRound);
  el.btnCopyResult.addEventListener('click', copyRoundSummary);
  el.catWrap.addEventListener('pointerdown', petCat);

  el.btnCats.addEventListener('click', openCatsModal);
  el.btnStartCats.addEventListener('click', openCatsModal);
  el.btnCloseCats.addEventListener('click', closeCatsModal);
  el.catsOverlay.addEventListener('click', (e) => {
    if (e.target === el.catsOverlay) closeCatsModal();
  });

  el.btnSound.addEventListener('click', () => {
    const next = !sound.enabled;
    sound.setEnabled(next);
    state.profile.muted = !next;
    saveProfile();
    el.btnSound.textContent = next ? '🔊' : '🔇';
    if (next) sound.playCorrect(1);
  });

  el.btnRecipes.addEventListener('click', openRecipes);
  el.btnResultRecipes.addEventListener('click', openRecipes);
  el.btnCloseRecipes.addEventListener('click', closeRecipes);
  el.recipesOverlay.addEventListener('click', (e) => {
    if (e.target === el.recipesOverlay) closeRecipes();
  });

  window.dispatchEvent(new CustomEvent('game:ready', { detail: { name: 'cat-kitchen' } }));
}

init();
