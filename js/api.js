/**
 * 後端通訊模組 (api.js)
 * 支援兩種 Google 試算表 Apps Script 通訊架構：
 * 1. GAS 內建網頁應用程式模式：透過 google.script.run 直接呼叫後端 Code.gs 函式
 * 2. 前後端分離 API 模式：透過 fetch POST (text/plain 避免 CORS 預檢阻擋) 傳送 JSON 至 GAS Web App URL
 */
(function (global) {
  'use strict';

  class GasApiService {
    isNativeGasEnvironment() {
      return Boolean(typeof google !== 'undefined' && google.script && google.script.run);
    }

    /**
     * 送出訂單至 Google 試算表後端
     */
    async submitOrder(orderPayload, gasUrl, useDemoMode) {
      // 模式一：運行於 Google Apps Script HtmlService 內建環境
      if (this.isNativeGasEnvironment()) {
        return new Promise(function (resolve, reject) {
          google.script.run
            .withSuccessHandler(function (res) {
              if (res && res.success) {
                resolve(Object.assign({ syncLabel: 'Google 試算表（內建部署）' }, res));
              } else {
                reject(new Error((res && res.message) || '試算表寫入失敗'));
              }
            })
            .withFailureHandler(function (err) {
              reject(new Error((err && err.message) || '呼叫 Apps Script 失敗'));
            })
            .processOrderFromClient(orderPayload);
        });
      }

      // 模式二：本機展示模擬送單（供尚未部署試算表時測試完整點餐流程）
      if (useDemoMode) {
        await new Promise(function (r) { setTimeout(r, 420); });
        return {
          success: true,
          orderId: orderPayload.orderId,
          syncLabel: '本機展示模擬（未寫入雲端）',
          message: '已完成本機模擬點餐！部署 Apps Script 後即可實際寫入 Google 試算表。'
        };
      }

      // 模式三：前後端分離 HTTP POST 至 Google Apps Script Web App URL
      const cleanUrl = (gasUrl || '').trim();
      if (!cleanUrl) {
        throw new Error('尚未設定 Google Apps Script 部署網址');
      }

      const response = await fetch(cleanUrl, {
        method: 'POST',
        redirect: 'follow',
        headers: {
          // 使用 text/plain;charset=utf-8 避免瀏覽器對 GAS 發送 OPTIONS 預檢請求造成 CORS 失敗
          'Content-Type': 'text/plain;charset=utf-8'
        },
        body: JSON.stringify({
          action: 'submitOrder',
          order: orderPayload
        })
      });

      if (!response.ok) {
        throw new Error('連線回應異常 (HTTP ' + response.status + ')');
      }

      const result = await response.json();
      if (!result || !result.success) {
        throw new Error((result && result.message) || '寫入試算表時發生錯誤');
      }

      return Object.assign({ syncLabel: 'Google 試算表（API 連線）' }, result);
    }

    /**
     * 測試 Google Apps Script Web App 網址是否有效
     */
    async testConnection(gasUrl) {
      if (this.isNativeGasEnvironment()) {
        return new Promise(function (resolve, reject) {
          google.script.run
            .withSuccessHandler(function (res) { resolve(res); })
            .withFailureHandler(function (err) { reject(err); })
            .pingServer();
        });
      }

      const cleanUrl = (gasUrl || '').trim();
      if (!cleanUrl) {
        throw new Error('請先輸入 Apps Script 網頁應用程式網址（以 /exec 結尾）');
      }

      const sep = cleanUrl.indexOf('?') === -1 ? '?' : '&';
      const response = await fetch(cleanUrl + sep + 'action=ping', {
        method: 'GET',
        redirect: 'follow'
      });

      if (!response.ok) {
        throw new Error('HTTP 狀態碼 ' + response.status + '，請確認部署權限已設為「所有人」');
      }

      const data = await response.json();
      if (!data || !data.success) {
        throw new Error((data && data.message) || '回應格式不符');
      }
      return data;
    }
  }

  global.GasApiService = GasApiService;
})(window);
