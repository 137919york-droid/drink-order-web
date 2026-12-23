/**
 * 渲染邏輯模組 (renderer.js)
 * 專責根據 OrderStore 狀態更新 DOM 與 Canvas 視覺，不直接修改任何業務狀態。
 */
(function (global) {
  'use strict';

  const SvgIcons = global.Visuals.SvgIcons;
  const CupCanvasVisualizer = global.Visuals.CupCanvasVisualizer;

  function escapeHtml(value) {
    if (value === null || value === undefined) return '';
    return String(value)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  class UIRenderer {
    constructor(store) {
      this.store = store;
      this.els = {};
      this.cupVisualizer = null;
    }

    cacheElements() {
      const ids = [
        'brandCanvas', 'btnToggleSound', 'btnOpenHistory', 'historyCountBadge',
        'btnOpenSettings', 'backendStatusDot', 'backendStatusText',
        'categoryTabs', 'searchInput', 'btnClearSearch',
        'btnFilterCaffeineFree', 'btnFilterColdOnly', 'resultCountText',
        'drinkGrid', 'cartPanel', 'cartBackdrop', 'btnCloseMobileCart',
        'cartItemsList', 'btnClearCart',
        'inputCustomerName', 'inputCustomerGroup', 'inputCustomerPhone',
        'pickupToggleGroup', 'inputOrderNote',
        'cartTotalCups', 'cartTotalAmount', 'btnSubmitOrder',
        'mobileCartBar', 'mobileCartCups', 'mobileCartAmount', 'btnOpenMobileCart',
        'customizeModal', 'cupPreviewCanvas', 'modalCategoryBadge',
        'modalDrinkTitle', 'modalDrinkTags', 'modalRuleNotice',
        'modalOptionsContainer', 'modalQtyValue', 'btnConfirmAddToCart',
        'settingsModal', 'settingsModeBadge', 'inputGasUrl',
        'gasTestFeedback', 'demoSubmitBanner',
        'historyModal', 'historyListContainer',
        'successModal', 'successOrderContent',
        'toastContainer'
      ];
      ids.forEach((id) => {
        this.els[id] = document.getElementById(id);
      });

      if (this.els.cupPreviewCanvas) {
        this.cupVisualizer = new CupCanvasVisualizer(this.els.cupPreviewCanvas);
      }
      this.injectStaticIcons();
    }

    injectStaticIcons() {
      document.querySelectorAll('[data-svg-icon]').forEach(function (node) {
        const name = node.getAttribute('data-svg-icon');
        node.innerHTML = SvgIcons.ui(name);
      });
    }

    /**
     * 根據狀態事件類型局部更新對應區塊，維持流暢互動與輸入法焦點穩定
     */
    handleStoreChange(changeType, store) {
      switch (changeType) {
        case 'INIT':
          this.renderHeaderStatus(store);
          this.renderCategories(store);
          this.renderFilterBar(store);
          this.renderDrinkGrid(store);
          this.renderCart(store);
          this.renderCustomerForm(store);
          this.renderCustomizeModal(store);
          this.renderSettingsModal(store);
          this.renderHistoryModal(store);
          this.renderSuccessModal(store);
          break;
        case 'FILTER_CHANGED':
          this.renderCategories(store);
          this.renderFilterBar(store);
          this.renderDrinkGrid(store);
          break;
        case 'MODAL_CHANGED':
        case 'MODAL_UPDATED':
          this.renderCustomizeModal(store);
          break;
        case 'CART_CHANGED':
          this.renderCart(store);
          this.renderCustomizeModal(store);
          break;
        case 'CUSTOMER_CHANGED':
          this.renderCustomerForm(store);
          break;
        case 'ORDER_SUBMITTED':
          this.renderHeaderStatus(store);
          this.renderCart(store);
          this.renderCustomerForm(store);
          this.renderHistoryModal(store);
          this.renderSuccessModal(store);
          this.renderMobileCartDrawer(store);
          break;
        case 'UI_CHANGED':
          this.renderHeaderStatus(store);
          this.renderCartSubmitState(store);
          this.renderSettingsModal(store);
          this.renderHistoryModal(store);
          this.renderSuccessModal(store);
          this.renderMobileCartDrawer(store);
          break;
        default:
          break;
      }
    }

    renderHeaderStatus(store) {
      if (this.els.btnToggleSound) {
        const muted = store.ui.soundMuted;
        this.els.btnToggleSound.innerHTML =
          SvgIcons.ui(muted ? 'soundOff' : 'soundOn') +
          '<span>' + (muted ? '音效關' : '音效開') + '</span>';
        this.els.btnToggleSound.classList.toggle('is-muted', muted);
      }

      if (this.els.historyCountBadge) {
        const count = store.recentOrders.length;
        this.els.historyCountBadge.textContent = String(count);
        this.els.historyCountBadge.hidden = count === 0;
      }

      if (this.els.backendStatusDot && this.els.backendStatusText) {
        const ready = store.isBackendReady();
        this.els.backendStatusDot.classList.toggle('is-online', ready);
        this.els.backendStatusText.textContent = store.ui.isNativeGas
          ? '試算表已內建連線'
          : (store.ui.gasUrl ? '試算表 API 已設定' : '設定試算表連線');
      }
    }

    renderCategories(store) {
      if (!this.els.categoryTabs) return;
      const activeId = store.filter.categoryId;

      let html =
        '<button type="button" class="cat-tab ' + (activeId === 0 ? 'is-active' : '') + '" ' +
        'data-action="select-category" data-category-id="0">' +
        SvgIcons.category(0) +
        '<span>全部品項</span>' +
        '<span class="cat-count">' + store.drinks.length + '</span>' +
        '</button>';

      store.categories.forEach(function (cat) {
        const count = store.drinks.filter(function (d) { return d.categoryId === cat.id; }).length;
        const activeClass = activeId === cat.id ? 'is-active' : '';
        html +=
          '<button type="button" class="cat-tab ' + activeClass + '" ' +
          'data-action="select-category" data-category-id="' + cat.id + '">' +
          SvgIcons.category(cat.id) +
          '<span>' + escapeHtml(cat.name) + '</span>' +
          '<span class="cat-count">' + count + '</span>' +
          '</button>';
      });

      this.els.categoryTabs.innerHTML = html;
    }

    renderFilterBar(store) {
      if (this.els.searchInput && document.activeElement !== this.els.searchInput) {
        this.els.searchInput.value = store.filter.query;
      }
      if (this.els.btnClearSearch) {
        this.els.btnClearSearch.hidden = !store.filter.query;
      }
      if (this.els.btnFilterCaffeineFree) {
        this.els.btnFilterCaffeineFree.classList.toggle('is-active', store.filter.onlyCaffeineFree);
        this.els.btnFilterCaffeineFree.setAttribute('aria-pressed', String(store.filter.onlyCaffeineFree));
      }
      if (this.els.btnFilterColdOnly) {
        this.els.btnFilterColdOnly.classList.toggle('is-active', store.filter.onlyCold);
        this.els.btnFilterColdOnly.setAttribute('aria-pressed', String(store.filter.onlyCold));
      }
    }

    renderDrinkGrid(store) {
      if (!this.els.drinkGrid) return;
      const filtered = store.getFilteredDrinks();

      if (this.els.resultCountText) {
        this.els.resultCountText.textContent = '共 ' + filtered.length + ' 款飲品';
      }

      if (filtered.length === 0) {
        this.els.drinkGrid.innerHTML =
          '<div class="empty-grid-box">' +
          '<p class="empty-grid-title">找不到符合篩選條件的飲品</p>' +
          '<button type="button" class="btn-flat btn-yellow" data-action="reset-filter">清除所有篩選條件</button>' +
          '</div>';
        return;
      }

      const cardsHtml = filtered.map(function (drink) {
        const badges = [];
        if (drink.note) {
          badges.push('<span class="tag tag-note">' + escapeHtml(drink.note) + '</span>');
        }
        if (drink.caffeineFree) {
          badges.push('<span class="tag tag-caffeine-free"><i class="dot dot-brown"></i>無咖啡因</span>');
        }
        if (drink.coldOnly) {
          badges.push('<span class="tag tag-cold-only"><i class="dot dot-blue"></i>冷飲限定</span>');
        }

        const priceChips = drink.getAvailableSizes().map(function (sz) {
          return (
            '<span class="price-pill">' +
            '<b class="size-badge">' + escapeHtml(sz.shortLabel) + '</b>' +
            '<strong class="price-num">$' + sz.price + '</strong>' +
            '</span>'
          );
        }).join('');

        return (
          '<article class="drink-card" data-action="open-customize" data-drink-id="' + drink.id + '" tabindex="0" role="button" aria-label="點選 ' + escapeHtml(drink.name) + '">' +
          '<div class="drink-card-top">' +
          '<span class="drink-cat-label">' + SvgIcons.category(drink.categoryId) + escapeHtml(drink.category) + '</span>' +
          '</div>' +
          '<h3 class="drink-title">' + escapeHtml(drink.name) + '</h3>' +
          '<div class="drink-tags">' + (badges.join('') || '<span class="tag tag-classic">經典牧場茶飲</span>') + '</div>' +
          '<div class="drink-card-footer">' +
          '<div class="price-group">' + priceChips + '</div>' +
          '<span class="btn-card-add">+ 選擇</span>' +
          '</div>' +
          '</article>'
        );
      }).join('');

      this.els.drinkGrid.innerHTML = cardsHtml;
    }

    renderCart(store) {
      const totalCups = store.getCartTotalCups();
      const totalAmount = store.getCartTotalAmount();

      if (this.els.cartTotalCups) this.els.cartTotalCups.textContent = totalCups + ' 杯';
      if (this.els.cartTotalAmount) this.els.cartTotalAmount.textContent = 'NT$ ' + totalAmount;
      if (this.els.mobileCartCups) this.els.mobileCartCups.textContent = totalCups + ' 項飲品';
      if (this.els.mobileCartAmount) this.els.mobileCartAmount.textContent = 'NT$ ' + totalAmount;
      if (this.els.btnClearCart) this.els.btnClearCart.hidden = store.cart.length === 0;

      if (this.els.cartItemsList) {
        if (store.cart.length === 0) {
          this.els.cartItemsList.innerHTML =
            '<div class="cart-empty">' +
            SvgIcons.ui('emptyCup') +
            '<p class="cart-empty-title">購物車還是空的</p>' +
            '<p class="cart-empty-sub">點擊左側菜單挑選您喜愛的茶飲或鮮奶</p>' +
            '</div>';
        } else {
          this.els.cartItemsList.innerHTML = store.cart.map(function (item) {
            return (
              '<div class="cart-item">' +
              '<div class="cart-item-main">' +
              '<div class="cart-item-header">' +
              '<strong class="cart-item-title">' + escapeHtml(item.getDisplayTitle()) + '</strong>' +
              '<span class="cart-item-subtotal">NT$ ' + item.getSubtotal() + '</span>' +
              '</div>' +
              '<p class="cart-item-spec">' + escapeHtml(item.getSpecSummary()) + '</p>' +
              '</div>' +
              '<div class="cart-item-controls">' +
              '<span class="unit-price-hint">單價 $' + item.getUnitPrice() + '</span>' +
              '<div class="qty-stepper">' +
              '<button type="button" class="qty-btn" data-action="cart-qty" data-uid="' + escapeHtml(item.uid) + '" data-delta="-1" aria-label="減少數量">−</button>' +
              '<span class="qty-num">' + item.quantity + '</span>' +
              '<button type="button" class="qty-btn" data-action="cart-qty" data-uid="' + escapeHtml(item.uid) + '" data-delta="1" aria-label="增加數量">+</button>' +
              '<button type="button" class="btn-icon-remove" data-action="cart-remove" data-uid="' + escapeHtml(item.uid) + '" title="刪除此品項" aria-label="刪除">' +
              SvgIcons.ui('trash') +
              '</button>' +
              '</div>' +
              '</div>' +
              '</div>'
            );
          }).join('');
        }
      }

      this.renderCartSubmitState(store);
    }

    renderCartSubmitState(store) {
      if (!this.els.btnSubmitOrder) return;
      const isEmpty = store.cart.length === 0;
      const busy = store.ui.isSubmitting;
      this.els.btnSubmitOrder.disabled = isEmpty || busy;
      this.els.btnSubmitOrder.textContent = busy
        ? '正在寫入 Google 試算表...'
        : '送出訂單至試算表（NT$ ' + store.getCartTotalAmount() + '）';
    }

    renderCustomerForm(store) {
      const c = store.customer;
      if (this.els.inputCustomerName && document.activeElement !== this.els.inputCustomerName) {
        this.els.inputCustomerName.value = c.name;
      }
      if (this.els.inputCustomerGroup && document.activeElement !== this.els.inputCustomerGroup) {
        this.els.inputCustomerGroup.value = c.group;
      }
      if (this.els.inputCustomerPhone && document.activeElement !== this.els.inputCustomerPhone) {
        this.els.inputCustomerPhone.value = c.phone;
      }
      if (this.els.inputOrderNote && document.activeElement !== this.els.inputOrderNote) {
        this.els.inputOrderNote.value = c.orderNote;
      }
      if (this.els.pickupToggleGroup) {
        this.els.pickupToggleGroup.querySelectorAll('[data-pickup]').forEach(function (btn) {
          const val = btn.getAttribute('data-pickup');
          btn.classList.toggle('is-active', val === c.pickupType);
        });
      }
    }

    renderMobileCartDrawer(store) {
      if (this.els.cartPanel) {
        this.els.cartPanel.classList.toggle('is-mobile-open', store.ui.mobileCartOpen);
      }
      if (this.els.cartBackdrop) {
        this.els.cartBackdrop.hidden = !store.ui.mobileCartOpen;
      }
    }

    renderCustomizeModal(store) {
      if (!this.els.customizeModal) return;
      const m = store.modal;
      if (!m.isOpen || !m.drink) {
        this.els.customizeModal.hidden = true;
        if (this.cupVisualizer) this.cupVisualizer.setDraftItem(null);
        return;
      }

      this.els.customizeModal.hidden = false;
      const drink = m.drink;
      const draftItem = store.buildDraftCartItem();
      if (this.cupVisualizer) {
        this.cupVisualizer.setDraftItem(draftItem);
      }

      if (this.els.modalCategoryBadge) {
        this.els.modalCategoryBadge.innerHTML = SvgIcons.category(drink.categoryId) + '<span>' + escapeHtml(drink.category) + '</span>';
      }
      if (this.els.modalDrinkTitle) {
        this.els.modalDrinkTitle.textContent = drink.name;
      }
      if (this.els.modalDrinkTags) {
        const tags = [];
        if (drink.note) tags.push('<span class="tag tag-note">' + escapeHtml(drink.note) + '</span>');
        if (drink.caffeineFree) tags.push('<span class="tag tag-caffeine-free"><i class="dot dot-brown"></i>無咖啡因</span>');
        if (drink.coldOnly) tags.push('<span class="tag tag-cold-only"><i class="dot dot-blue"></i>冷飲限定</span>');
        this.els.modalDrinkTags.innerHTML = tags.join('');
      }
      if (this.els.modalRuleNotice) {
        this.els.modalRuleNotice.textContent = m.ruleNotice || '';
        this.els.modalRuleNotice.hidden = !m.ruleNotice;
      }

      let sectionsHtml = '';

      // 1. 風味/茶底二選一（針對斜線品項自動呈現）
      const variants = drink.getFlavorVariants();
      if (variants.length > 0) {
        const variantBtns = variants.map(function (v) {
          const active = m.variant === v ? 'is-selected' : '';
          return '<button type="button" class="opt-pill ' + active + '" data-action="modal-variant" data-value="' + escapeHtml(v) + '">' + escapeHtml(v) + '</button>';
        }).join('');
        sectionsHtml +=
          '<div class="opt-group">' +
          '<label class="opt-label">選擇風味／茶底 <span class="req-mark">必選</span></label>' +
          '<div class="opt-grid">' + variantBtns + '</div>' +
          '</div>';
      }

      // 2. 規格尺寸 (M / L / 單一規格)
      const sizes = drink.getAvailableSizes();
      const sizeBtns = sizes.map(function (sz) {
        const active = m.sizeCode === sz.code ? 'is-selected' : '';
        return (
          '<button type="button" class="opt-pill ' + active + '" data-action="modal-size" data-value="' + sz.code + '">' +
          '<span>' + escapeHtml(sz.label) + '</span>' +
          '<strong>$' + sz.price + '</strong>' +
          '</button>'
        );
      }).join('');
      sectionsHtml +=
        '<div class="opt-group">' +
        '<label class="opt-label">容量規格</label>' +
        '<div class="opt-grid">' + sizeBtns + '</div>' +
        '</div>';

      // 3. 糖量、冰量與加料（非固定規格品項才開放選擇）
      if (!drink.isFixedSpec()) {
        const sugarBtns = store.sugarOptions.map(function (s) {
          const active = m.sugar === s.name ? 'is-selected' : '';
          return '<button type="button" class="opt-pill ' + active + '" data-action="modal-sugar" data-value="' + escapeHtml(s.name) + '">' + escapeHtml(s.name) + '</button>';
        }).join('');
        sectionsHtml +=
          '<div class="opt-group">' +
          '<label class="opt-label">糖量選擇</label>' +
          '<div class="opt-grid opt-grid-compact">' + sugarBtns + '</div>' +
          '</div>';

        const iceBtns = store.iceOptions.map(function (i) {
          const disabled = store.isIceDisabledInModal(i.name);
          const active = !disabled && m.ice === i.name ? 'is-selected' : '';
          return (
            '<button type="button" class="opt-pill ' + active + '" ' +
            (disabled ? 'disabled title="冷飲限定品項不提供溫熱飲"' : '') +
            ' data-action="modal-ice" data-value="' + escapeHtml(i.name) + '">' +
            escapeHtml(i.name) +
            '</button>'
          );
        }).join('');
        sectionsHtml +=
          '<div class="opt-group">' +
          '<label class="opt-label">冰量／溫度</label>' +
          '<div class="opt-grid opt-grid-compact">' + iceBtns + '</div>' +
          '</div>';

        const toppingBtns = store.toppings.map(function (t) {
          const disabled = store.isToppingDisabledInModal(t);
          const selected = m.toppingIds.indexOf(t.id) !== -1;
          const coldBadge = t.coldOnly ? '<i class="dot dot-blue" title="冷飲限定加料"></i>' : '';
          return (
            '<button type="button" class="opt-pill opt-topping ' + (selected ? 'is-selected' : '') + '" ' +
            (disabled ? 'disabled title="溫／熱飲無法加選冷飲限定配料"' : '') +
            ' data-action="modal-topping" data-topping-id="' + t.id + '">' +
            '<span>' + coldBadge + escapeHtml(t.name) + '</span>' +
            '<strong>+$' + t.price + '</strong>' +
            '</button>'
          );
        }).join('');
        sectionsHtml +=
          '<div class="opt-group">' +
          '<label class="opt-label">口感加料 <span class="opt-hint">可複選（藍點為限冷飲）</span></label>' +
          '<div class="opt-grid">' + toppingBtns + '</div>' +
          '</div>';
      }

      // 4. 單品備註
      sectionsHtml +=
        '<div class="opt-group">' +
        '<label class="opt-label" for="modalCustomNoteInput">單品備註（選填）</label>' +
        '<input type="text" id="modalCustomNoteInput" class="flat-input" maxlength="40" placeholder="例如：茶味重一點、分開裝..." value="' + escapeHtml(m.customNote) + '">' +
        '</div>';

      if (this.els.modalOptionsContainer) {
        const activeEl = document.activeElement;
        const wasTypingNote = activeEl && activeEl.id === 'modalCustomNoteInput';
        if (!wasTypingNote) {
          this.els.modalOptionsContainer.innerHTML = sectionsHtml;
        }
      }

      if (this.els.modalQtyValue) {
        this.els.modalQtyValue.textContent = String(m.quantity);
      }
      if (this.els.btnConfirmAddToCart && draftItem) {
        this.els.btnConfirmAddToCart.textContent = '加入購物車｜NT$ ' + draftItem.getSubtotal();
      }
    }

    renderSettingsModal(store, showDemoShortcut) {
      if (!this.els.settingsModal) return;
      this.els.settingsModal.hidden = !store.ui.settingsOpen;
      if (!store.ui.settingsOpen) return;

      if (this.els.settingsModeBadge) {
        if (store.ui.isNativeGas) {
          this.els.settingsModeBadge.textContent = '目前模式：Google Apps Script 內建網頁模式（無需額外設定網址，可直接寫入試算表）';
          this.els.settingsModeBadge.className = 'status-banner status-ok';
        } else if (store.ui.gasUrl) {
          this.els.settingsModeBadge.textContent = '目前模式：前後端分離 API 模式（已設定 Apps Script 部署網址）';
          this.els.settingsModeBadge.className = 'status-banner status-ok';
        } else {
          this.els.settingsModeBadge.textContent = '尚未綁定 Google Apps Script 網頁應用程式網址（請貼上部署後的 /exec 網址）';
          this.els.settingsModeBadge.className = 'status-banner status-warn';
        }
      }

      if (this.els.inputGasUrl && document.activeElement !== this.els.inputGasUrl) {
        this.els.inputGasUrl.value = store.ui.gasUrl;
        this.els.inputGasUrl.disabled = store.ui.isNativeGas;
      }

      if (this.els.demoSubmitBanner) {
        this.els.demoSubmitBanner.hidden = !(showDemoShortcut && store.cart.length > 0 && !store.isBackendReady());
      }
    }

    setGasTestFeedback(message, isSuccess) {
      if (!this.els.gasTestFeedback) return;
      this.els.gasTestFeedback.hidden = !message;
      this.els.gasTestFeedback.textContent = message;
      this.els.gasTestFeedback.className = 'test-feedback ' + (isSuccess ? 'is-ok' : 'is-err');
    }

    renderHistoryModal(store) {
      if (!this.els.historyModal) return;
      this.els.historyModal.hidden = !store.ui.historyOpen;
      if (!store.ui.historyOpen || !this.els.historyListContainer) return;

      if (store.recentOrders.length === 0) {
        this.els.historyListContainer.innerHTML =
          '<p class="empty-history-text">本機尚無已送出的點餐紀錄。</p>';
        return;
      }

      this.els.historyListContainer.innerHTML = store.recentOrders.map(function (ord) {
        const timeStr = new Date(ord.createdAt).toLocaleString('zh-TW', { hour12: false });
        return (
          '<div class="history-card">' +
          '<div class="history-card-head">' +
          '<strong>' + escapeHtml(ord.orderId) + '</strong>' +
          '<span class="history-sync-tag">' + escapeHtml(ord.syncMode || 'Google 試算表') + '</span>' +
          '</div>' +
          '<p class="history-meta">' + escapeHtml(timeStr) + '｜訂購人：' + escapeHtml(ord.customerName) +
          (ord.customerGroup ? '（' + escapeHtml(ord.customerGroup) + '）' : '') +
          '｜' + escapeHtml(ord.pickupType) + '</p>' +
          '<p class="history-summary">' + escapeHtml(ord.summaryText) + '</p>' +
          '<div class="history-total">共 ' + ord.totalCups + ' 杯｜總計 <strong>NT$ ' + ord.totalAmount + '</strong></div>' +
          '</div>'
        );
      }).join('');
    }

    renderSuccessModal(store) {
      if (!this.els.successModal) return;
      const ord = store.ui.lastSubmittedOrder;
      this.els.successModal.hidden = !ord;
      if (!ord || !this.els.successOrderContent) return;

      const itemsList = (ord.items || []).map(function (it) {
        const detail = it.size + ' / ' + it.sugar + ' / ' + it.ice +
          (it.toppingsText && it.toppingsText !== '無' ? ' / 加：' + it.toppingsText : '');
        return (
          '<li>' +
          '<span><strong>' + escapeHtml(it.displayName) + '</strong>（' + escapeHtml(detail) + '）x ' + it.quantity + '</span>' +
          '<strong>NT$ ' + it.subtotal + '</strong>' +
          '</li>'
        );
      }).join('');

      this.els.successOrderContent.innerHTML =
        '<div class="receipt-box">' +
        '<div class="receipt-row"><span>訂單編號</span><strong>' + escapeHtml(ord.orderId) + '</strong></div>' +
        '<div class="receipt-row"><span>寫入狀態</span><strong class="sync-badge">' + escapeHtml(ord.syncMode) + '</strong></div>' +
        '<div class="receipt-row"><span>訂購人</span><strong>' + escapeHtml(ord.customerName) + (ord.customerGroup ? ' / ' + escapeHtml(ord.customerGroup) : '') + '</strong></div>' +
        '<div class="receipt-row"><span>取餐方式</span><strong>' + escapeHtml(ord.pickupType) + '</strong></div>' +
        '<ul class="receipt-items">' + itemsList + '</ul>' +
        '<div class="receipt-total"><span>總計（' + ord.totalCups + ' 杯）</span><strong>NT$ ' + ord.totalAmount + '</strong></div>' +
        '</div>';
    }

    showToast(message, type) {
      if (!this.els.toastContainer) return;
      const toast = document.createElement('div');
      toast.className = 'flat-toast toast-' + (type || 'info');
      toast.textContent = message;
      this.els.toastContainer.appendChild(toast);

      setTimeout(function () {
        toast.classList.add('is-leaving');
        setTimeout(function () {
          if (toast.parentNode) toast.parentNode.removeChild(toast);
        }, 220);
      }, 2600);
    }
  }

  global.UIRenderer = UIRenderer;
})(window);
