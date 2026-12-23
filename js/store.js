/**
 * 狀態管理模組 (store.js)
 * 採用觀察者模式 (Observer Pattern) 集中管理菜單篩選、客製化彈窗、購物車與系統連線狀態。
 * 完全不直接操作 DOM，確保狀態與渲染邏輯解耦。
 */
(function (global) {
  'use strict';

  const Models = global.Models;
  const Config = global.AppConfig;

  class OrderStore {
    constructor() {
      this.listeners = [];

      // 菜單實體集合
      this.categories = [];
      this.drinks = [];
      this.toppings = [];
      this.sugarOptions = [];
      this.iceOptions = [];

      // 篩選與搜尋狀態
      this.filter = {
        categoryId: 0, // 0 代表全部
        query: '',
        onlyCaffeineFree: false,
        onlyCold: false
      };

      // 客製化飲品彈窗草稿狀態
      this.modal = {
        isOpen: false,
        drink: null,
        sizeCode: 'L',
        variant: '',
        sugar: '正常糖',
        ice: '正常',
        toppingIds: [],
        quantity: 1,
        customNote: '',
        ruleNotice: ''
      };

      // 購物車與訂購人資料
      this.cart = [];
      this.customer = {
        name: '',
        group: '',
        phone: '',
        pickupType: '自取',
        orderNote: ''
      };

      // 系統與連線狀態
      this.ui = {
        isSubmitting: false,
        settingsOpen: false,
        historyOpen: false,
        mobileCartOpen: false,
        lastSubmittedOrder: null,
        soundMuted: false,
        isNativeGas: Boolean(typeof google !== 'undefined' && google.script && google.script.run),
        gasUrl: Config.DEFAULT_GAS_WEB_APP_URL || ''
      };

      this.recentOrders = [];
    }

    subscribe(listener) {
      if (typeof listener === 'function') {
        this.listeners.push(listener);
      }
      return () => {
        this.listeners = this.listeners.filter(function (fn) { return fn !== listener; });
      };
    }

    emit(changeType, payload) {
      const snapshot = this;
      this.listeners.forEach(function (fn) {
        fn(changeType, snapshot, payload);
      });
    }

    /**
     * 初始化菜單資料並還原瀏覽器本機暫存狀態
     */
    initCatalog(rawMenu) {
      this.categories = (rawMenu.categories || []).map(function (c) { return new Models.Category(c); });
      this.drinks = (rawMenu.drinks || []).map(function (d) { return new Models.DrinkItem(d); });
      this.toppings = (rawMenu.toppings || []).map(function (t) { return new Models.Topping(t); });
      this.sugarOptions = (rawMenu.sugar_options || []).map(function (s) { return new Models.OptionItem(s); });
      this.iceOptions = (rawMenu.ice_options || []).map(function (i) { return new Models.OptionItem(i); });

      this.restoreFromStorage();
      this.emit('INIT');
    }

    getDrinkById(id) {
      const target = Number(id);
      return this.drinks.find(function (d) { return d.id === target; }) || null;
    }

    getToppingById(id) {
      const target = Number(id);
      return this.toppings.find(function (t) { return t.id === target; }) || null;
    }

    /**
     * 依目前分類、關鍵字與標籤篩選飲品列表
     */
    getFilteredDrinks() {
      const catId = this.filter.categoryId;
      const q = this.filter.query.trim().toLowerCase();
      const onlyCF = this.filter.onlyCaffeineFree;
      const onlyCold = this.filter.onlyCold;

      return this.drinks.filter(function (drink) {
        if (catId !== 0 && drink.categoryId !== catId) {
          return false;
        }
        if (onlyCF && !drink.caffeineFree) {
          return false;
        }
        if (onlyCold && !drink.coldOnly) {
          return false;
        }
        if (q) {
          const hay = (drink.name + ' ' + drink.category + ' ' + (drink.note || '')).toLowerCase();
          if (hay.indexOf(q) === -1) {
            return false;
          }
        }
        return true;
      });
    }

    setFilter(patch) {
      Object.assign(this.filter, patch);
      this.emit('FILTER_CHANGED');
    }

    resetFilter() {
      this.filter = {
        categoryId: 0,
        query: '',
        onlyCaffeineFree: false,
        onlyCold: false
      };
      this.emit('FILTER_CHANGED');
    }

    /**
     * 開啟飲品客製化視窗並套用預設規格與冷飲限制規則
     */
    openCustomizeModal(drinkId) {
      const drink = this.getDrinkById(drinkId);
      if (!drink) return;

      const sizes = drink.getAvailableSizes();
      const defaultSize = sizes.find(function (s) { return s.code === 'L'; }) || sizes[0];
      const variants = drink.getFlavorVariants();

      this.modal = {
        isOpen: true,
        drink: drink,
        sizeCode: defaultSize ? defaultSize.code : 'L',
        variant: variants.length > 0 ? variants[0] : '',
        sugar: drink.isFixedSpec() ? '固定' : '少糖',
        ice: drink.isFixedSpec() ? '固定' : '少冰',
        toppingIds: [],
        quantity: 1,
        customNote: '',
        ruleNotice: drink.coldOnly
          ? '此品項為冷飲限定，不提供溫／熱飲選項。'
          : (drink.isFixedSpec() ? '此品項為固定規格商品，甜度與溫度固定。' : '')
      };

      this.emit('MODAL_CHANGED');
    }

    closeCustomizeModal() {
      this.modal.isOpen = false;
      this.modal.drink = null;
      this.emit('MODAL_CHANGED');
    }

    isModalHotSelected() {
      return this.modal.ice === '溫' || this.modal.ice === '熱';
    }

    isIceDisabledInModal(iceName) {
      if (!this.modal.drink) return false;
      if (this.modal.drink.isFixedSpec()) return true;
      if (this.modal.drink.coldOnly && (iceName === '溫' || iceName === '熱')) {
        return true;
      }
      return false;
    }

    isToppingDisabledInModal(topping) {
      if (!this.modal.drink) return false;
      if (this.modal.drink.isFixedSpec()) return true;
      if (topping.coldOnly && this.isModalHotSelected()) {
        return true;
      }
      return false;
    }

    updateModalDraft(patch) {
      if (!this.modal.isOpen || !this.modal.drink) return;
      const drink = this.modal.drink;
      let notice = '';

      if (patch.sizeCode !== undefined) {
        this.modal.sizeCode = patch.sizeCode;
      }
      if (patch.variant !== undefined) {
        this.modal.variant = patch.variant;
      }
      if (patch.sugar !== undefined && !drink.isFixedSpec()) {
        this.modal.sugar = patch.sugar;
      }
      if (patch.ice !== undefined && !drink.isFixedSpec()) {
        if (drink.coldOnly && (patch.ice === '溫' || patch.ice === '熱')) {
          notice = '此品項為冷飲限定，無法選擇溫或熱飲。';
        } else {
          this.modal.ice = patch.ice;
          // 若切換為溫或熱飲，自動移除限冷飲加料（脆啵啵球、蜂蜜黑糖粉粿）
          if (patch.ice === '溫' || patch.ice === '熱') {
            const beforeCount = this.modal.toppingIds.length;
            this.modal.toppingIds = this.modal.toppingIds.filter((id) => {
              const t = this.getToppingById(id);
              return t && !t.coldOnly;
            });
            if (this.modal.toppingIds.length < beforeCount) {
              notice = '切換為溫／熱飲，已自動取消「冷飲限定」加料項目。';
            }
          }
        }
      }
      if (patch.quantity !== undefined) {
        this.modal.quantity = Math.max(1, Math.min(99, Number(patch.quantity) || 1));
      }
      if (patch.customNote !== undefined) {
        this.modal.customNote = patch.customNote;
      }
      if (notice) {
        this.modal.ruleNotice = notice;
      } else if (drink.coldOnly) {
        this.modal.ruleNotice = '此品項為冷飲限定，不提供溫／熱飲選項。';
      } else if (!drink.isFixedSpec()) {
        this.modal.ruleNotice = '';
      }

      this.emit('MODAL_UPDATED');
    }

    toggleModalTopping(toppingId) {
      if (!this.modal.isOpen || !this.modal.drink) return false;
      const topping = this.getToppingById(toppingId);
      if (!topping || this.isToppingDisabledInModal(topping)) {
        return false;
      }

      const idx = this.modal.toppingIds.indexOf(topping.id);
      let added = false;
      if (idx === -1) {
        this.modal.toppingIds.push(topping.id);
        added = true;
      } else {
        this.modal.toppingIds.splice(idx, 1);
        added = false;
      }
      this.emit('MODAL_UPDATED');
      return added;
    }

    /**
     * 將目前彈窗草稿轉換為預覽用 CartItem 實體，供即時計算金額與 Canvas 繪圖使用
     */
    buildDraftCartItem() {
      const d = this.modal.drink;
      if (!d) return null;
      const sizes = d.getAvailableSizes();
      const chosenSize = sizes.find((s) => s.code === this.modal.sizeCode) || sizes[0];
      const chosenToppings = this.modal.toppingIds
        .map((id) => this.getToppingById(id))
        .filter(Boolean);

      return new Models.CartItem({
        drink: d,
        sizeCode: chosenSize.code,
        sizeLabel: chosenSize.label,
        basePrice: chosenSize.price,
        variant: this.modal.variant,
        sugar: this.modal.sugar,
        ice: this.modal.ice,
        toppings: chosenToppings,
        quantity: this.modal.quantity,
        customNote: this.modal.customNote
      });
    }

    commitModalToCart() {
      const draftItem = this.buildDraftCartItem();
      if (!draftItem) return null;

      const sig = draftItem.getSignatureKey();
      const existing = this.cart.find(function (item) {
        return item.getSignatureKey() === sig;
      });

      if (existing) {
        existing.quantity += draftItem.quantity;
      } else {
        this.cart.push(draftItem);
      }

      this.modal.isOpen = false;
      this.modal.drink = null;
      this.persistCart();
      this.emit('MODAL_CHANGED');
      this.emit('CART_CHANGED', draftItem);
      return draftItem;
    }

    updateCartItemQuantity(uid, delta) {
      const idx = this.cart.findIndex(function (item) { return item.uid === uid; });
      if (idx === -1) return;

      const nextQty = this.cart[idx].quantity + delta;
      if (nextQty <= 0) {
        this.cart.splice(idx, 1);
      } else {
        this.cart[idx].quantity = Math.min(99, nextQty);
      }
      this.persistCart();
      this.emit('CART_CHANGED');
    }

    removeCartItem(uid) {
      this.cart = this.cart.filter(function (item) { return item.uid !== uid; });
      this.persistCart();
      this.emit('CART_CHANGED');
    }

    clearCart() {
      this.cart = [];
      this.persistCart();
      this.emit('CART_CHANGED');
    }

    getCartTotalCups() {
      return this.cart.reduce(function (sum, item) { return sum + item.quantity; }, 0);
    }

    getCartTotalAmount() {
      return this.cart.reduce(function (sum, item) { return sum + item.getSubtotal(); }, 0);
    }

    updateCustomer(patch) {
      Object.assign(this.customer, patch);
      this.saveStorage(Config.STORAGE_KEYS.CUSTOMER, this.customer);
      this.emit('CUSTOMER_CHANGED');
    }

    buildCurrentOrder() {
      return new Models.Order({
        customerName: this.customer.name,
        customerGroup: this.customer.group,
        customerPhone: this.customer.phone,
        pickupType: this.customer.pickupType,
        orderNote: this.customer.orderNote,
        items: this.cart.slice()
      });
    }

    setSubmitting(flag) {
      this.ui.isSubmitting = Boolean(flag);
      this.emit('UI_CHANGED');
    }

    recordSubmittedOrder(orderPayload, modeLabel) {
      const record = Object.assign({}, orderPayload, {
        syncMode: modeLabel || 'Google 試算表'
      });
      this.recentOrders.unshift(record);
      if (this.recentOrders.length > 15) {
        this.recentOrders = this.recentOrders.slice(0, 15);
      }
      this.ui.lastSubmittedOrder = record;
      this.ui.isSubmitting = false;
      this.ui.mobileCartOpen = false;
      this.cart = [];
      this.customer.orderNote = '';
      this.persistCart();
      this.saveStorage(Config.STORAGE_KEYS.CUSTOMER, this.customer);
      this.saveStorage(Config.STORAGE_KEYS.HISTORY, this.recentOrders);
      this.emit('ORDER_SUBMITTED', record);
    }

    closeOrderSuccessModal() {
      this.ui.lastSubmittedOrder = null;
      this.emit('UI_CHANGED');
    }

    setSettingsOpen(open) {
      this.ui.settingsOpen = Boolean(open);
      this.emit('UI_CHANGED');
    }

    setHistoryOpen(open) {
      this.ui.historyOpen = Boolean(open);
      this.emit('UI_CHANGED');
    }

    setMobileCartOpen(open) {
      this.ui.mobileCartOpen = Boolean(open);
      this.emit('UI_CHANGED');
    }

    setGasUrl(url) {
      this.ui.gasUrl = (url || '').trim();
      this.saveStorage(Config.STORAGE_KEYS.GAS_URL, this.ui.gasUrl);
      this.emit('UI_CHANGED');
    }

    toggleSoundMuted() {
      this.ui.soundMuted = !this.ui.soundMuted;
      this.saveStorage(Config.STORAGE_KEYS.MUTED, this.ui.soundMuted);
      this.emit('UI_CHANGED');
      return this.ui.soundMuted;
    }

    isBackendReady() {
      return this.ui.isNativeGas || Boolean(this.ui.gasUrl);
    }

    persistCart() {
      const serialized = this.cart.map(function (item) { return item.toStorageObject(); });
      this.saveStorage(Config.STORAGE_KEYS.CART, serialized);
    }

    restoreFromStorage() {
      const savedCustomer = this.loadStorage(Config.STORAGE_KEYS.CUSTOMER);
      if (savedCustomer && typeof savedCustomer === 'object') {
        Object.assign(this.customer, savedCustomer);
      }

      const savedUrl = this.loadStorage(Config.STORAGE_KEYS.GAS_URL);
      if (typeof savedUrl === 'string' && savedUrl.trim()) {
        this.ui.gasUrl = savedUrl.trim();
      }

      const savedMuted = this.loadStorage(Config.STORAGE_KEYS.MUTED);
      if (typeof savedMuted === 'boolean') {
        this.ui.soundMuted = savedMuted;
      }

      const savedHistory = this.loadStorage(Config.STORAGE_KEYS.HISTORY);
      if (Array.isArray(savedHistory)) {
        this.recentOrders = savedHistory;
      }

      const savedCart = this.loadStorage(Config.STORAGE_KEYS.CART);
      if (Array.isArray(savedCart)) {
        const restored = [];
        savedCart.forEach((raw) => {
          const drink = this.getDrinkById(raw.drinkId);
          if (!drink) return;
          const toppings = (raw.toppingIds || [])
            .map((id) => this.getToppingById(id))
            .filter(Boolean);
          restored.push(new Models.CartItem({
            uid: raw.uid,
            drink: drink,
            sizeCode: raw.sizeCode,
            sizeLabel: raw.sizeLabel,
            basePrice: raw.basePrice,
            variant: raw.variant,
            sugar: raw.sugar,
            ice: raw.ice,
            toppings: toppings,
            quantity: raw.quantity,
            customNote: raw.customNote
          }));
        });
        this.cart = restored;
      }
    }

    saveStorage(key, value) {
      try {
        window.localStorage.setItem(key, JSON.stringify(value));
      } catch (_e) {
        // 忽略無痕或內嵌 iframe 的存取限制
      }
    }

    loadStorage(key) {
      try {
        const raw = window.localStorage.getItem(key);
        return raw ? JSON.parse(raw) : null;
      } catch (_e) {
        return null;
      }
    }
  }

  global.OrderStore = OrderStore;
})(window);
