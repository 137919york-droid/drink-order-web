/**
 * 菜單資料模組 (menuData.js)
 * 資料完整同步自 ../菜單.json，並提供 MenuRepository 支援 HTTP 動態讀取 ../菜單.json 或離線/GAS 環境直接載入。
 */
(function (global) {
  'use strict';

  const EMBEDDED_MENU_DATA = {
  "categories": [
    { "id": 1, "name": "愛茶的牛", "has_m": false, "has_l": true, "has_single": false },
    { "id": 2, "name": "無咖啡因", "has_m": true, "has_l": true, "has_single": false },
    { "id": 3, "name": "牧場鮮奶茶", "has_m": true, "has_l": true, "has_single": false },
    { "id": 4, "name": "牧場鮮奶冰", "has_m": false, "has_l": false, "has_single": true },
    { "id": 5, "name": "綠光牧場鮮奶", "has_m": true, "has_l": true, "has_single": true },
    { "id": 6, "name": "手作特調", "has_m": false, "has_l": true, "has_single": false }
  ],
  "drinks": [
    {
      "id": 1,
      "category_id": 1,
      "category": "愛茶的牛",
      "name": "水之森玄米抹茶",
      "note": "日本直送",
      "price_m": null,
      "price_l": 50,
      "price_single": null,
      "cold_only": false,
      "caffeine_free": false
    },
    {
      "id": 2,
      "category_id": 1,
      "category": "愛茶的牛",
      "name": "娜杯紅茶",
      "note": null,
      "price_m": null,
      "price_l": 40,
      "price_single": null,
      "cold_only": false,
      "caffeine_free": false
    },
    {
      "id": 3,
      "category_id": 1,
      "category": "愛茶的牛",
      "name": "伯爵/大正紅茶",
      "note": null,
      "price_m": null,
      "price_l": 35,
      "price_single": null,
      "cold_only": false,
      "caffeine_free": false
    },
    {
      "id": 4,
      "category_id": 1,
      "category": "愛茶的牛",
      "name": "原片初露青茶",
      "note": null,
      "price_m": null,
      "price_l": 35,
      "price_single": null,
      "cold_only": false,
      "caffeine_free": false
    },
    {
      "id": 5,
      "category_id": 1,
      "category": "愛茶的牛",
      "name": "茉莉原淬綠茶",
      "note": null,
      "price_m": null,
      "price_l": 35,
      "price_single": null,
      "cold_only": false,
      "caffeine_free": false
    },
    {
      "id": 6,
      "category_id": 1,
      "category": "愛茶的牛",
      "name": "琥珀高峰烏龍",
      "note": null,
      "price_m": null,
      "price_l": 35,
      "price_single": null,
      "cold_only": false,
      "caffeine_free": false
    },
    {
      "id": 7,
      "category_id": 2,
      "category": "無咖啡因",
      "name": "輕纖蕎麥茶",
      "note": null,
      "price_m": null,
      "price_l": 45,
      "price_single": null,
      "cold_only": false,
      "caffeine_free": true
    },
    {
      "id": 8,
      "category_id": 2,
      "category": "無咖啡因",
      "name": "輕纖蕎麥拿鐵",
      "note": null,
      "price_m": 65,
      "price_l": 75,
      "price_single": null,
      "cold_only": false,
      "caffeine_free": true
    },
    {
      "id": 9,
      "category_id": 2,
      "category": "無咖啡因",
      "name": "原鄉冬瓜茶",
      "note": null,
      "price_m": null,
      "price_l": 40,
      "price_single": null,
      "cold_only": false,
      "caffeine_free": true
    },
    {
      "id": 10,
      "category_id": 2,
      "category": "無咖啡因",
      "name": "焙香決明大麥",
      "note": null,
      "price_m": null,
      "price_l": 35,
      "price_single": null,
      "cold_only": false,
      "caffeine_free": true
    },
    {
      "id": 11,
      "category_id": 2,
      "category": "無咖啡因",
      "name": "焙香大麥拿鐵",
      "note": null,
      "price_m": 50,
      "price_l": 60,
      "price_single": null,
      "cold_only": false,
      "caffeine_free": true
    },
    {
      "id": 12,
      "category_id": 3,
      "category": "牧場鮮奶茶",
      "name": "娜杯紅茶拿鐵",
      "note": null,
      "price_m": 55,
      "price_l": 65,
      "price_single": null,
      "cold_only": false,
      "caffeine_free": false
    },
    {
      "id": 13,
      "category_id": 3,
      "category": "牧場鮮奶茶",
      "name": "伯爵紅茶拿鐵",
      "note": null,
      "price_m": 50,
      "price_l": 60,
      "price_single": null,
      "cold_only": false,
      "caffeine_free": false
    },
    {
      "id": 14,
      "category_id": 3,
      "category": "牧場鮮奶茶",
      "name": "大正紅茶拿鐵",
      "note": null,
      "price_m": 50,
      "price_l": 60,
      "price_single": null,
      "cold_only": false,
      "caffeine_free": false
    },
    {
      "id": 15,
      "category_id": 3,
      "category": "牧場鮮奶茶",
      "name": "琥珀烏龍拿鐵",
      "note": null,
      "price_m": 50,
      "price_l": 60,
      "price_single": null,
      "cold_only": false,
      "caffeine_free": false
    },
    {
      "id": 16,
      "category_id": 3,
      "category": "牧場鮮奶茶",
      "name": "茉香綠茶拿鐵",
      "note": null,
      "price_m": 50,
      "price_l": 60,
      "price_single": null,
      "cold_only": false,
      "caffeine_free": false
    },
    {
      "id": 17,
      "category_id": 3,
      "category": "牧場鮮奶茶",
      "name": "原片青茶拿鐵",
      "note": null,
      "price_m": 50,
      "price_l": 60,
      "price_single": null,
      "cold_only": false,
      "caffeine_free": false
    },
    {
      "id": 18,
      "category_id": 3,
      "category": "牧場鮮奶茶",
      "name": "珍珠紅茶拿鐵",
      "note": "伯爵/大正",
      "price_m": 60,
      "price_l": 70,
      "price_single": null,
      "cold_only": false,
      "caffeine_free": false
    },
    {
      "id": 19,
      "category_id": 3,
      "category": "牧場鮮奶茶",
      "name": "珍珠娜杯紅茶拿鐵",
      "note": null,
      "price_m": 65,
      "price_l": 75,
      "price_single": null,
      "cold_only": false,
      "caffeine_free": false
    },
    {
      "id": 20,
      "category_id": 4,
      "category": "牧場鮮奶冰",
      "name": "紅茶拿鐵冰淇淋",
      "note": null,
      "price_m": null,
      "price_l": null,
      "price_single": 65,
      "cold_only": false,
      "caffeine_free": false
    },
    {
      "id": 21,
      "category_id": 4,
      "category": "牧場鮮奶冰",
      "name": "愛文芒果歐蕾冰淇淋",
      "note": null,
      "price_m": null,
      "price_l": null,
      "price_single": 70,
      "cold_only": false,
      "caffeine_free": false
    },
    {
      "id": 22,
      "category_id": 5,
      "category": "綠光牧場鮮奶",
      "name": "芋頭鮮奶",
      "note": null,
      "price_m": 65,
      "price_l": 85,
      "price_single": null,
      "cold_only": false,
      "caffeine_free": true
    },
    {
      "id": 23,
      "category_id": 5,
      "category": "綠光牧場鮮奶",
      "name": "珍珠鮮奶",
      "note": null,
      "price_m": 65,
      "price_l": 85,
      "price_single": null,
      "cold_only": false,
      "caffeine_free": true
    },
    {
      "id": 24,
      "category_id": 5,
      "category": "綠光牧場鮮奶",
      "name": "手炒黑糖鮮奶",
      "note": null,
      "price_m": 65,
      "price_l": 85,
      "price_single": null,
      "cold_only": false,
      "caffeine_free": true
    },
    {
      "id": 25,
      "category_id": 5,
      "category": "綠光牧場鮮奶",
      "name": "嫩仙草凍奶",
      "note": null,
      "price_m": 65,
      "price_l": 85,
      "price_single": null,
      "cold_only": false,
      "caffeine_free": true
    },
    {
      "id": 26,
      "category_id": 5,
      "category": "綠光牧場鮮奶",
      "name": "玄米抹茶鮮奶",
      "note": null,
      "price_m": 65,
      "price_l": 85,
      "price_single": null,
      "cold_only": false,
      "caffeine_free": false
    },
    {
      "id": 27,
      "category_id": 5,
      "category": "綠光牧場鮮奶",
      "name": "綠光純鮮奶家庭號",
      "note": null,
      "price_m": null,
      "price_l": null,
      "price_single": 169,
      "cold_only": false,
      "caffeine_free": true
    },
    {
      "id": 28,
      "category_id": 6,
      "category": "手作特調",
      "name": "海鹽芒果綠",
      "note": null,
      "price_m": null,
      "price_l": 65,
      "price_single": null,
      "cold_only": true,
      "caffeine_free": false
    },
    {
      "id": 29,
      "category_id": 6,
      "category": "手作特調",
      "name": "島嶼芒果青梅綠",
      "note": null,
      "price_m": null,
      "price_l": 65,
      "price_single": null,
      "cold_only": true,
      "caffeine_free": false
    },
    {
      "id": 30,
      "category_id": 6,
      "category": "手作特調",
      "name": "熱帶水果氣泡",
      "note": null,
      "price_m": null,
      "price_l": 75,
      "price_single": null,
      "cold_only": true,
      "caffeine_free": true
    },
    {
      "id": 31,
      "category_id": 6,
      "category": "手作特調",
      "name": "蜜桃烏龍",
      "note": null,
      "price_m": null,
      "price_l": 70,
      "price_single": null,
      "cold_only": true,
      "caffeine_free": false
    },
    {
      "id": 32,
      "category_id": 6,
      "category": "手作特調",
      "name": "蜜桃茉莉",
      "note": null,
      "price_m": null,
      "price_l": 70,
      "price_single": null,
      "cold_only": true,
      "caffeine_free": false
    },
    {
      "id": 33,
      "category_id": 6,
      "category": "手作特調",
      "name": "熟釀青梅綠",
      "note": null,
      "price_m": null,
      "price_l": 60,
      "price_single": null,
      "cold_only": true,
      "caffeine_free": false
    },
    {
      "id": 34,
      "category_id": 6,
      "category": "手作特調",
      "name": "熟釀青梅檸",
      "note": null,
      "price_m": null,
      "price_l": 60,
      "price_single": null,
      "cold_only": true,
      "caffeine_free": true
    },
    {
      "id": 35,
      "category_id": 6,
      "category": "手作特調",
      "name": "白甘蔗青茶",
      "note": null,
      "price_m": null,
      "price_l": 70,
      "price_single": null,
      "cold_only": false,
      "caffeine_free": false
    },
    {
      "id": 36,
      "category_id": 6,
      "category": "手作特調",
      "name": "冬瓜青茶",
      "note": null,
      "price_m": null,
      "price_l": 55,
      "price_single": null,
      "cold_only": false,
      "caffeine_free": false
    },
    {
      "id": 37,
      "category_id": 6,
      "category": "手作特調",
      "name": "冬瓜檸檬/麥茶",
      "note": null,
      "price_m": null,
      "price_l": 55,
      "price_single": null,
      "cold_only": false,
      "caffeine_free": true
    },
    {
      "id": 38,
      "category_id": 6,
      "category": "手作特調",
      "name": "柳丁綠茶/青茶",
      "note": null,
      "price_m": null,
      "price_l": 65,
      "price_single": null,
      "cold_only": true,
      "caffeine_free": false
    },
    {
      "id": 39,
      "category_id": 6,
      "category": "手作特調",
      "name": "青檸香茶",
      "note": null,
      "price_m": null,
      "price_l": 70,
      "price_single": null,
      "cold_only": true,
      "caffeine_free": false
    },
    {
      "id": 40,
      "category_id": 6,
      "category": "手作特調",
      "name": "香柚綠茶",
      "note": null,
      "price_m": null,
      "price_l": 60,
      "price_single": null,
      "cold_only": true,
      "caffeine_free": false
    },
    {
      "id": 41,
      "category_id": 6,
      "category": "手作特調",
      "name": "柚蜜白玉",
      "note": null,
      "price_m": null,
      "price_l": 70,
      "price_single": null,
      "cold_only": true,
      "caffeine_free": false
    },
    {
      "id": 42,
      "category_id": 6,
      "category": "手作特調",
      "name": "蜂蜜檸檬晶凍",
      "note": null,
      "price_m": null,
      "price_l": 60,
      "price_single": null,
      "cold_only": true,
      "caffeine_free": false
    },
    {
      "id": 43,
      "category_id": 6,
      "category": "手作特調",
      "name": "養樂多綠",
      "note": null,
      "price_m": null,
      "price_l": 55,
      "price_single": null,
      "cold_only": true,
      "caffeine_free": false
    },
    {
      "id": 44,
      "category_id": 6,
      "category": "手作特調",
      "name": "冰萃柳丁/檸檬",
      "note": null,
      "price_m": null,
      "price_l": 65,
      "price_single": null,
      "cold_only": true,
      "caffeine_free": false
    },
    {
      "id": 45,
      "category_id": 6,
      "category": "手作特調",
      "name": "冰糖洛神梅",
      "note": null,
      "price_m": null,
      "price_l": 50,
      "price_single": null,
      "cold_only": false,
      "caffeine_free": true
    }
  ],
  "toppings": [
    { "id": 1, "name": "珍珠", "price": 10, "cold_only": false },
    { "id": 2, "name": "仙草凍", "price": 10, "cold_only": false },
    { "id": 3, "name": "綠茶凍", "price": 10, "cold_only": false },
    { "id": 4, "name": "脆啵啵球", "price": 15, "cold_only": true },
    { "id": 5, "name": "蜂蜜黑糖粉粿", "price": 15, "cold_only": true }
  ],
  "sugar_options": [
    { "id": 1, "name": "正常糖" },
    { "id": 2, "name": "少糖" },
    { "id": 3, "name": "半糖" },
    { "id": 4, "name": "微糖" },
    { "id": 5, "name": "無糖" }
  ],
  "ice_options": [
    { "id": 1, "name": "正常" },
    { "id": 2, "name": "少冰" },
    { "id": 3, "name": "微冰" },
    { "id": 4, "name": "去冰" },
    { "id": 5, "name": "溫" },
    { "id": 6, "name": "熱" }
  ]
};

  class MenuRepository {
    /**
     * 優先嘗試從 ../菜單.json 動態載入最新菜單（適用於本機或雲端 HTTP 伺服器），
     * 若於 file:// 直接開啟或部署於 Google Apps Script 環境則無縫回退至內嵌資料。
     */
    static async loadMenuData(jsonUrl) {
      if (typeof google !== 'undefined' && google.script && google.script.run) {
        return EMBEDDED_MENU_DATA;
      }
      if (window.location && window.location.protocol === 'file:') {
        return EMBEDDED_MENU_DATA;
      }
      try {
        const response = await fetch(jsonUrl || '../菜單.json', { cache: 'no-store' });
        if (response.ok) {
          const data = await response.json();
          if (data && Array.isArray(data.drinks) && Array.isArray(data.categories)) {
            return data;
          }
        }
      } catch (_err) {
        // 回退至同步內嵌的菜單.json 資料
      }
      return EMBEDDED_MENU_DATA;
    }

    static getEmbeddedData() {
      return EMBEDDED_MENU_DATA;
    }
  }

  global.MenuRepository = MenuRepository;
})(window);