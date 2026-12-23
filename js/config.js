/**
 * 系統設定檔 (config.js)
 * 若採用「前後端分離部署」，可將 Google 試算表 Apps Script 部署後的「網頁應用程式網址 (Web App URL)」
 * 直接填入下方 DEFAULT_GAS_WEB_APP_URL，或在網頁右上角「試算表連線」按鈕中設定。
 */
(function (global) {
  'use strict';

  global.AppConfig = {
    APP_TITLE: '綠光牧場飲品｜線上訂餐系統',
    MENU_JSON_REL_PATH: '../菜單.json',
    // 已部署之 Google Apps Script 網頁應用程式網址
    DEFAULT_GAS_WEB_APP_URL: 'https://script.google.com/macros/s/AKfycbxbw_-IEj65fO9Uh0UubHN0PlqWw90quu_BjLLw7dfCabBC5vw5WUCykzUH9e0C3sVB/exec',
    STORAGE_KEYS: {
      CART: 'drink_order_cart_v1',
      CUSTOMER: 'drink_order_customer_v1',
      GAS_URL: 'drink_order_gas_url_v1',
      HISTORY: 'drink_order_history_v1',
      MUTED: 'drink_order_sound_muted_v1'
    }
  };
})(window);
