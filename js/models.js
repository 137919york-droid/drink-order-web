/**
 * 實體類別模組 (models.js)
 * 封裝分類、加料、飲品、購物車項目與訂單之領域邏輯與驗證規則。
 */
(function (global) {
  'use strict';

  class Category {
    constructor(raw) {
      this.id = Number(raw.id);
      this.name = String(raw.name);
      this.hasM = Boolean(raw.has_m);
      this.hasL = Boolean(raw.has_l);
      this.hasSingle = Boolean(raw.has_single);
    }
  }

  class Topping {
    constructor(raw) {
      this.id = Number(raw.id);
      this.name = String(raw.name);
      this.price = Number(raw.price);
      this.coldOnly = Boolean(raw.cold_only);
    }
  }

  class OptionItem {
    constructor(raw) {
      this.id = Number(raw.id);
      this.name = String(raw.name);
    }

    isHotOrWarm() {
      return this.name === '溫' || this.name === '熱';
    }
  }

  class DrinkItem {
    constructor(raw) {
      this.id = Number(raw.id);
      this.categoryId = Number(raw.category_id);
      this.category = String(raw.category);
      this.name = String(raw.name);
      this.note = raw.note ? String(raw.note) : null;
      this.priceM = raw.price_m !== null && raw.price_m !== undefined ? Number(raw.price_m) : null;
      this.priceL = raw.price_l !== null && raw.price_l !== undefined ? Number(raw.price_l) : null;
      this.priceSingle = raw.price_single !== null && raw.price_single !== undefined ? Number(raw.price_single) : null;
      this.coldOnly = Boolean(raw.cold_only);
      this.caffeineFree = Boolean(raw.caffeine_free);
    }

    isIceCream() {
      return this.categoryId === 4;
    }

    isFamilyBottle() {
      return this.id === 27;
    }

    /**
     * 冰淇淋與家庭號純鮮奶屬於固定規格品項（不調整甜度、冰塊與加料）
     */
    isFixedSpec() {
      return this.isIceCream() || this.isFamilyBottle();
    }

    /**
     * 取得該飲品可選規格與對應價格
     */
    getAvailableSizes() {
      const sizes = [];
      if (this.priceM !== null) {
        sizes.push({ code: 'M', label: 'M 中杯', shortLabel: 'M', price: this.priceM });
      }
      if (this.priceL !== null) {
        sizes.push({ code: 'L', label: 'L 大杯', shortLabel: 'L', price: this.priceL });
      }
      if (this.priceSingle !== null) {
        const label = this.isIceCream()
          ? '單支冰品'
          : (this.isFamilyBottle() ? '家庭號瓶裝' : '單一規格');
        const shortLabel = this.isIceCream() ? '冰品' : (this.isFamilyBottle() ? '家庭號' : '單一');
        sizes.push({ code: 'SINGLE', label: label, shortLabel: shortLabel, price: this.priceSingle });
      }
      return sizes;
    }

    /**
     * 解析菜單中含有斜線二選一的風味/茶底選項
     */
    getFlavorVariants() {
      if (this.name === '伯爵/大正紅茶') {
        return ['伯爵紅茶', '大正紅茶'];
      }
      if (this.name === '珍珠紅茶拿鐵' && this.note === '伯爵/大正') {
        return ['伯爵茶底', '大正茶底'];
      }
      if (this.name === '冬瓜檸檬/麥茶') {
        return ['冬瓜檸檬', '冬瓜麥茶'];
      }
      if (this.name === '柳丁綠茶/青茶') {
        return ['柳丁綠茶', '柳丁青茶'];
      }
      if (this.name === '冰萃柳丁/檸檬') {
        return ['冰萃柳丁', '冰萃檸檬'];
      }
      return [];
    }

    getMinPrice() {
      const prices = [this.priceM, this.priceL, this.priceSingle].filter(function (p) {
        return p !== null;
      });
      return prices.length ? Math.min.apply(null, prices) : 0;
    }

    /**
     * 為 HTML5 Canvas 飲品視覺預覽器提供對應色系與容器造型
     */
    getVisualPalette() {
      const n = this.name;
      let style = 'cup';
      if (this.isIceCream()) {
        style = 'popsicle';
      } else if (this.isFamilyBottle()) {
        style = 'bottle';
      }

      if (n.indexOf('抹茶') !== -1) {
        return { primary: '#689F38', secondary: '#AED581', accent: '#F1F8E9', style: style };
      }
      if (n.indexOf('芋頭') !== -1) {
        return { primary: '#B39DDB', secondary: '#EDE7F6', accent: '#FFFFFF', style: style };
      }
      if (n.indexOf('黑糖') !== -1) {
        return { primary: '#8D5524', secondary: '#FFF8E1', accent: '#D7A86E', style: style };
      }
      if (n.indexOf('芒果') !== -1 || n.indexOf('柳丁') !== -1 || n.indexOf('熱帶水果') !== -1) {
        return { primary: '#FBC02D', secondary: '#FFF59D', accent: '#43A047', style: style };
      }
      if (n.indexOf('洛神') !== -1 || n.indexOf('蜜桃') !== -1) {
        return { primary: '#E57373', secondary: '#FFCDD2', accent: '#FFF59D', style: style };
      }
      if (n.indexOf('青梅') !== -1 || n.indexOf('檸檬') !== -1 || n.indexOf('青檸') !== -1 || n.indexOf('香柚') !== -1 || n.indexOf('柚蜜') !== -1 || n.indexOf('甘蔗') !== -1) {
        return { primary: '#C0CA33', secondary: '#F0F4C3', accent: '#FDD835', style: style };
      }
      if (n.indexOf('純鮮奶') !== -1 || n.indexOf('珍珠鮮奶') !== -1 || n.indexOf('仙草凍奶') !== -1) {
        return { primary: '#F5F7F0', secondary: '#FFFFFF', accent: '#FDD835', style: style };
      }
      if (n.indexOf('拿鐵') !== -1 || n.indexOf('冰淇淋') !== -1 || n.indexOf('養樂多') !== -1) {
        return { primary: '#D7B377', secondary: '#FFF8E7', accent: '#A67C52', style: style };
      }
      if (n.indexOf('綠茶') !== -1 || n.indexOf('青茶') !== -1) {
        return { primary: '#9CCC65', secondary: '#DCEDC8', accent: '#FDD835', style: style };
      }
      return { primary: '#C68642', secondary: '#F5DEB3', accent: '#FDD835', style: style };
    }
  }

  class CartItem {
    constructor(params) {
      this.uid = params.uid || ('ci_' + Date.now() + '_' + Math.random().toString(36).slice(2, 7));
      this.drink = params.drink; // DrinkItem instance
      this.sizeCode = params.sizeCode;
      this.sizeLabel = params.sizeLabel;
      this.basePrice = Number(params.basePrice);
      this.variant = params.variant || '';
      this.sugar = params.sugar || '正常糖';
      this.ice = params.ice || '正常';
      this.toppings = Array.isArray(params.toppings) ? params.toppings.slice() : [];
      this.quantity = Math.max(1, Number(params.quantity) || 1);
      this.customNote = (params.customNote || '').trim();
    }

    getToppingsPrice() {
      return this.toppings.reduce(function (sum, t) {
        return sum + Number(t.price);
      }, 0);
    }

    getUnitPrice() {
      return this.basePrice + this.getToppingsPrice();
    }

    getSubtotal() {
      return this.getUnitPrice() * this.quantity;
    }

    getDisplayTitle() {
      if (!this.variant) {
        return this.drink.name;
      }
      if (this.drink.name.indexOf('/') !== -1) {
        return this.variant;
      }
      return this.drink.name + '（' + this.variant + '）';
    }

    getSpecSummary() {
      if (this.drink.isFixedSpec()) {
        const parts = [this.sizeLabel, '固定規格'];
        if (this.customNote) {
          parts.push('備註：' + this.customNote);
        }
        return parts.join('｜');
      }
      const parts = [this.sizeLabel, this.sugar, this.ice];
      if (this.toppings.length > 0) {
        const tNames = this.toppings.map(function (t) { return t.name; }).join('、');
        parts.push('加：' + tNames);
      }
      if (this.customNote) {
        parts.push('備註：' + this.customNote);
      }
      return parts.join('｜');
    }

    getSignatureKey() {
      const toppingIds = this.toppings
        .map(function (t) { return t.id; })
        .sort(function (a, b) { return a - b; })
        .join(',');
      return [
        this.drink.id,
        this.sizeCode,
        this.variant,
        this.sugar,
        this.ice,
        toppingIds,
        this.customNote
      ].join('::');
    }

    toStorageObject() {
      return {
        uid: this.uid,
        drinkId: this.drink.id,
        sizeCode: this.sizeCode,
        sizeLabel: this.sizeLabel,
        basePrice: this.basePrice,
        variant: this.variant,
        sugar: this.sugar,
        ice: this.ice,
        toppingIds: this.toppings.map(function (t) { return t.id; }),
        quantity: this.quantity,
        customNote: this.customNote
      };
    }

    toOrderItemPayload() {
      return {
        drinkId: this.drink.id,
        category: this.drink.category,
        menuName: this.drink.name,
        displayName: this.getDisplayTitle(),
        variant: this.variant || null,
        size: this.sizeLabel,
        sizeCode: this.sizeCode,
        sugar: this.drink.isFixedSpec() ? '固定' : this.sugar,
        ice: this.drink.isFixedSpec() ? '固定' : this.ice,
        toppings: this.toppings.map(function (t) {
          return { id: t.id, name: t.name, price: t.price };
        }),
        toppingsText: this.toppings.map(function (t) { return t.name; }).join('、') || '無',
        unitPrice: this.getUnitPrice(),
        quantity: this.quantity,
        subtotal: this.getSubtotal(),
        note: this.customNote || ''
      };
    }
  }

  class Order {
    constructor(params) {
      this.orderId = params.orderId || Order.generateOrderId();
      this.createdAt = params.createdAt || new Date().toISOString();
      this.customerName = (params.customerName || '').trim();
      this.customerGroup = (params.customerGroup || '').trim();
      this.customerPhone = (params.customerPhone || '').trim();
      this.pickupType = params.pickupType || '自取';
      this.orderNote = (params.orderNote || '').trim();
      this.items = Array.isArray(params.items) ? params.items : [];
    }

    static generateOrderId() {
      const now = new Date();
      const pad = function (n) { return String(n).padStart(2, '0'); };
      const datePart = String(now.getFullYear()).slice(-2) + pad(now.getMonth() + 1) + pad(now.getDate());
      const timePart = pad(now.getHours()) + pad(now.getMinutes()) + pad(now.getSeconds());
      const rand = Math.floor(100 + Math.random() * 900);
      return 'ORD-' + datePart + '-' + timePart + '-' + rand;
    }

    getTotalCups() {
      return this.items.reduce(function (sum, item) {
        return sum + item.quantity;
      }, 0);
    }

    getTotalAmount() {
      return this.items.reduce(function (sum, item) {
        return sum + item.getSubtotal();
      }, 0);
    }

    getSummaryText() {
      return this.items.map(function (item) {
        const toppingStr = item.toppings.length
          ? '+' + item.toppings.map(function (t) { return t.name; }).join('+')
          : '';
        const specStr = item.drink.isFixedSpec()
          ? item.sizeLabel
          : (item.sizeCode + '/' + item.sugar + '/' + item.ice + toppingStr);
        return item.getDisplayTitle() + '(' + specStr + ') x' + item.quantity;
      }).join('；');
    }

    validate() {
      if (this.items.length === 0) {
        return { valid: false, field: 'cart', message: '購物車目前是空的，請先選擇喜愛的飲品！' };
      }
      if (!this.customerName) {
        return { valid: false, field: 'customerName', message: '請填寫「訂購人姓名或暱稱」！' };
      }
      if (this.pickupType === '外送' && !this.customerGroup && !this.orderNote) {
        return { valid: false, field: 'customerGroup', message: '選擇外送時，請於「班級/部門/地址」或備註填寫送達地點！' };
      }
      return { valid: true, field: null, message: '' };
    }

    toPayload() {
      return {
        orderId: this.orderId,
        createdAt: this.createdAt,
        customerName: this.customerName,
        customerGroup: this.customerGroup,
        customerPhone: this.customerPhone,
        pickupType: this.pickupType,
        orderNote: this.orderNote,
        totalCups: this.getTotalCups(),
        totalAmount: this.getTotalAmount(),
        summaryText: this.getSummaryText(),
        items: this.items.map(function (item) {
          return item.toOrderItemPayload();
        })
      };
    }
  }

  global.Models = {
    Category: Category,
    Topping: Topping,
    OptionItem: OptionItem,
    DrinkItem: DrinkItem,
    CartItem: CartItem,
    Order: Order
  };
})(window);
