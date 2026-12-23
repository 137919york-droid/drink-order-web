/**
 * 應用程式啟動模組 (main.js)
 * 組裝狀態管理 (OrderStore)、音效合成 (AudioSynthesizer)、Canvas 視覺 (HeaderCanvasBanner)、
 * 後端服務 (GasApiService)、渲染器 (UIRenderer) 與輸入控制器 (InputController)。
 */
(function (global) {
  'use strict';

  class DrinkOrderApp {
    constructor() {
      this.store = new global.OrderStore();
      this.audio = new global.AudioSynthesizer();
      this.api = new global.GasApiService();
      this.renderer = new global.UIRenderer(this.store);
      this.controller = new global.InputController({
        store: this.store,
        renderer: this.renderer,
        audio: this.audio,
        api: this.api
      });
      this.bannerCanvas = null;
    }

    async start() {
      this.renderer.cacheElements();

      // 訂閱狀態變更以驅動渲染器
      this.store.subscribe((changeType, storeSnapshot) => {
        this.renderer.handleStoreChange(changeType, storeSnapshot);
      });

      // 載入菜單 JSON 資料並初始化狀態
      const menuData = await global.MenuRepository.loadMenuData(global.AppConfig.MENU_JSON_REL_PATH);
      this.store.initCatalog(menuData);
      this.audio.setMuted(this.store.ui.soundMuted);

      // 啟動頂部 HTML5 Canvas 牧場茶飲互動橫幅
      this.bannerCanvas = new global.Visuals.HeaderCanvasBanner(
        this.renderer.els.brandCanvas,
        () => this.audio.playBubbleBurst()
      );

      // 綁定使用者輸入控制
      this.controller.init();
    }
  }

  function bootDrinkOrderApp() {
    if (global.drinkOrderApp) return;
    const app = new DrinkOrderApp();
    global.drinkOrderApp = app;
    app.start();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', bootDrinkOrderApp);
  } else {
    bootDrinkOrderApp();
  }
})(window);
