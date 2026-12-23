/**
 * 輸入控制模組 (controller.js)
 * 集中管理使用者滑鼠點擊、表單輸入與鍵盤事件，轉換為狀態更新、音效回饋與後端 API 呼叫。
 */
(function (global) {
  'use strict';

  class InputController {
    constructor(params) {
      this.store = params.store;
      this.renderer = params.renderer;
      this.audio = params.audio;
      this.api = params.api;
    }

    init() {
      this.bindClickDelegation();
      this.bindFormInputs();
      this.bindKeyboardShortcuts();
    }

    bindClickDelegation() {
      document.addEventListener('click', (e) => {
        const actionNode = e.target.closest('[data-action]');
        if (!actionNode) return;

        const action = actionNode.getAttribute('data-action');
        this.dispatchAction(action, actionNode, e);
      });
    }

    dispatchAction(action, node) {
      switch (action) {
        case 'select-category': {
          const catId = Number(node.getAttribute('data-category-id')) || 0;
          this.audio.playTabSwitch();
          this.store.setFilter({ categoryId: catId });
          break;
        }
        case 'toggle-caffeine-free': {
          this.audio.playTabSwitch();
          this.store.setFilter({ onlyCaffeineFree: !this.store.filter.onlyCaffeineFree });
          break;
        }
        case 'toggle-cold-only': {
          this.audio.playTabSwitch();
          this.store.setFilter({ onlyCold: !this.store.filter.onlyCold });
          break;
        }
        case 'clear-search': {
          this.audio.playOptionClick();
          this.store.setFilter({ query: '' });
          if (this.renderer.els.searchInput) this.renderer.els.searchInput.focus();
          break;
        }
        case 'reset-filter': {
          this.audio.playTabSwitch();
          this.store.resetFilter();
          break;
        }
        case 'open-customize': {
          const drinkId = Number(node.getAttribute('data-drink-id'));
          this.audio.playOptionClick();
          this.store.openCustomizeModal(drinkId);
          break;
        }
        case 'close-customize': {
          this.audio.playOptionClick();
          this.store.closeCustomizeModal();
          break;
        }
        case 'modal-variant': {
          this.audio.playOptionClick();
          this.store.updateModalDraft({ variant: node.getAttribute('data-value') });
          break;
        }
        case 'modal-size': {
          this.audio.playOptionClick();
          this.store.updateModalDraft({ sizeCode: node.getAttribute('data-value') });
          break;
        }
        case 'modal-sugar': {
          this.audio.playOptionClick();
          this.store.updateModalDraft({ sugar: node.getAttribute('data-value') });
          break;
        }
        case 'modal-ice': {
          this.audio.playOptionClick();
          this.store.updateModalDraft({ ice: node.getAttribute('data-value') });
          break;
        }
        case 'modal-topping': {
          const toppingId = Number(node.getAttribute('data-topping-id'));
          const added = this.store.toggleModalTopping(toppingId);
          this.audio.playToppingToggle(added);
          break;
        }
        case 'modal-qty': {
          const delta = Number(node.getAttribute('data-delta')) || 0;
          this.audio.playQuantityChange(delta);
          this.store.updateModalDraft({ quantity: this.store.modal.quantity + delta });
          break;
        }
        case 'confirm-add-to-cart': {
          const addedItem = this.store.commitModalToCart();
          if (addedItem) {
            this.audio.playAddToCart();
            this.renderer.showToast('已加入：' + addedItem.getDisplayTitle() + ' x' + addedItem.quantity, 'success');
          }
          break;
        }
        case 'cart-qty': {
          const uid = node.getAttribute('data-uid');
          const delta = Number(node.getAttribute('data-delta')) || 0;
          this.audio.playQuantityChange(delta);
          this.store.updateCartItemQuantity(uid, delta);
          break;
        }
        case 'cart-remove': {
          const uid = node.getAttribute('data-uid');
          this.audio.playRemoveItem();
          this.store.removeCartItem(uid);
          break;
        }
        case 'clear-cart': {
          this.audio.playRemoveItem();
          this.store.clearCart();
          this.renderer.showToast('已清空購物車', 'info');
          break;
        }
        case 'select-pickup': {
          const pickup = node.getAttribute('data-pickup');
          this.audio.playOptionClick();
          this.store.updateCustomer({ pickupType: pickup });
          break;
        }
        case 'toggle-sound': {
          const muted = this.store.toggleSoundMuted();
          this.audio.setMuted(muted);
          if (!muted) this.audio.playTabSwitch();
          break;
        }
        case 'open-settings': {
          this.audio.playOptionClick();
          this.renderer.setGasTestFeedback('', true);
          this.store.setSettingsOpen(true);
          break;
        }
        case 'close-settings': {
          this.audio.playOptionClick();
          this.store.setSettingsOpen(false);
          break;
        }
        case 'save-gas-url': {
          this.handleSaveGasUrl();
          break;
        }
        case 'test-gas-url': {
          this.handleTestGasUrl();
          break;
        }
        case 'open-history': {
          this.audio.playOptionClick();
          this.store.setHistoryOpen(true);
          break;
        }
        case 'close-history': {
          this.audio.playOptionClick();
          this.store.setHistoryOpen(false);
          break;
        }
        case 'close-success': {
          this.audio.playOptionClick();
          this.store.closeOrderSuccessModal();
          break;
        }
        case 'open-mobile-cart': {
          this.audio.playOptionClick();
          this.store.setMobileCartOpen(true);
          break;
        }
        case 'close-mobile-cart': {
          this.audio.playOptionClick();
          this.store.setMobileCartOpen(false);
          break;
        }
        case 'submit-order': {
          this.handleSubmitOrder(false);
          break;
        }
        case 'demo-submit-order': {
          this.store.setSettingsOpen(false);
          this.handleSubmitOrder(true);
          break;
        }
        default:
          break;
      }
    }

    bindFormInputs() {
      const els = this.renderer.els;

      if (els.searchInput) {
        els.searchInput.addEventListener('input', (e) => {
          this.store.setFilter({ query: e.target.value });
        });
      }

      if (els.inputCustomerName) {
        els.inputCustomerName.addEventListener('input', (e) => {
          this.store.updateCustomer({ name: e.target.value });
        });
      }
      if (els.inputCustomerGroup) {
        els.inputCustomerGroup.addEventListener('input', (e) => {
          this.store.updateCustomer({ group: e.target.value });
        });
      }
      if (els.inputCustomerPhone) {
        els.inputCustomerPhone.addEventListener('input', (e) => {
          this.store.updateCustomer({ phone: e.target.value });
        });
      }
      if (els.inputOrderNote) {
        els.inputOrderNote.addEventListener('input', (e) => {
          this.store.updateCustomer({ orderNote: e.target.value });
        });
      }

      document.addEventListener('input', (e) => {
        if (e.target && e.target.id === 'modalCustomNoteInput') {
          this.store.updateModalDraft({ customNote: e.target.value });
        }
      });
    }

    bindKeyboardShortcuts() {
      document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') {
          if (this.store.modal.isOpen) {
            this.store.closeCustomizeModal();
          } else if (this.store.ui.settingsOpen) {
            this.store.setSettingsOpen(false);
          } else if (this.store.ui.historyOpen) {
            this.store.setHistoryOpen(false);
          } else if (this.store.ui.lastSubmittedOrder) {
            this.store.closeOrderSuccessModal();
          } else if (this.store.ui.mobileCartOpen) {
            this.store.setMobileCartOpen(false);
          }
        }

        // 支援鍵盤 Enter 開啟飲品卡片
        if (e.key === 'Enter' && e.target && e.target.matches('.drink-card[data-drink-id]')) {
          const drinkId = Number(e.target.getAttribute('data-drink-id'));
          this.audio.playOptionClick();
          this.store.openCustomizeModal(drinkId);
        }
      });
    }

    handleSaveGasUrl() {
      const input = this.renderer.els.inputGasUrl;
      const val = input ? input.value.trim() : '';
      this.store.setGasUrl(val);
      this.audio.playAddToCart();
      this.renderer.setGasTestFeedback(val ? '已儲存 Apps Script 部署網址！現在可直接送出訂單。' : '已清除網址設定。', true);
      this.renderer.showToast(val ? '試算表 API 網址已儲存' : '已清除試算表網址', 'success');
    }

    async handleTestGasUrl() {
      const input = this.renderer.els.inputGasUrl;
      const url = input ? input.value.trim() : this.store.ui.gasUrl;
      this.renderer.setGasTestFeedback('正在測試連線至 Google Apps Script...', true);

      try {
        const res = await this.api.testConnection(url);
        if (url && !this.store.ui.isNativeGas) {
          this.store.setGasUrl(url);
        }
        this.audio.playOrderSuccess();
        this.renderer.setGasTestFeedback(
          '連線成功！試算表名稱：「' + (res.spreadsheetName || '已綁定試算表') + '」',
          true
        );
      } catch (err) {
        this.audio.playError();
        this.renderer.setGasTestFeedback('連線測試失敗：' + err.message, false);
      }
    }

    async handleSubmitOrder(useDemoMode) {
      if (this.store.ui.isSubmitting) return;

      const order = this.store.buildCurrentOrder();
      const check = order.validate();
      if (!check.valid) {
        this.audio.playError();
        this.renderer.showToast(check.message, 'error');
        if (check.field === 'customerName' && this.renderer.els.inputCustomerName) {
          this.renderer.els.inputCustomerName.focus();
        } else if (check.field === 'customerGroup' && this.renderer.els.inputCustomerGroup) {
          this.renderer.els.inputCustomerGroup.focus();
        }
        return;
      }

      // 若為分離模式且尚未設定 GAS 網址，引導使用者填入網址或使用模擬送單測試
      if (!useDemoMode && !this.store.isBackendReady()) {
        this.audio.playOptionClick();
        this.store.setSettingsOpen(true);
        this.renderer.renderSettingsModal(this.store, true);
        this.renderer.setGasTestFeedback('請貼上 Google 試算表 Apps Script 部署網址（/exec），或點擊下方模擬按鈕測試流程。', false);
        return;
      }

      this.store.setSubmitting(true);
      const payload = order.toPayload();

      try {
        const result = await this.api.submitOrder(payload, this.store.ui.gasUrl, useDemoMode);
        if (result.orderId) {
          payload.orderId = result.orderId;
        }
        this.store.recordSubmittedOrder(payload, result.syncLabel);
        this.audio.playOrderSuccess();
      } catch (err) {
        this.store.setSubmitting(false);
        this.audio.playError();
        this.renderer.showToast('訂單送出失敗：' + err.message, 'error');
      }
    }
  }

  global.InputController = InputController;
})(window);
