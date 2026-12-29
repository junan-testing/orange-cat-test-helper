/* 请求记录 + 错误收集：hook 页面 fetch / XMLHttpRequest 与全局错误（MAIN world）。
   只记录插件注入之后页面 JS 发起的请求与发生的错误；记录经 postMessage 交给面板，
   只存面板内存、不落盘、不上报。消息：{source:'octh-observe', kind:'request'|'error', data:{...}} */
(function () {
  "use strict";
  if (window.__octhObserveHooked) return;
  window.__octhObserveHooked = true;

  function post(kind, data) {
    try { window.postMessage({ source: "octh-observe", kind: kind, data: data }, "*"); } catch (e) { /* 忽略 */ }
  }
  function absUrl(u) {
    try { return new URL(String(u), location.href).href; } catch (e) { return String(u || ""); }
  }
  function headersToObj(h) {
    const out = {};
    try {
      if (!h) return out;
      if (typeof Headers !== "undefined" && h instanceof Headers) h.forEach((v, k) => { out[k] = v; });
      else if (Array.isArray(h)) h.forEach((p) => { if (p && p[0]) out[p[0]] = p[1]; });
      else Object.keys(h).forEach((k) => { out[k] = h[k]; });
    } catch (e) { /* 忽略 */ }
    return out;
  }
  function bodyToStr(b) {
    if (b == null) return "";
    if (typeof b === "string") return b.slice(0, 4000);
    if (typeof URLSearchParams !== "undefined" && b instanceof URLSearchParams) return b.toString().slice(0, 4000);
    return ""; // FormData/Blob 等不记录正文
  }

  const origFetch = window.fetch;
  window.fetch = function (input, init) {
    const start = performance.now();
    const url = absUrl(typeof input === "string" ? input : (input && input.url) || "");
    const method = String((init && init.method) || (input && input.method) || "GET").toUpperCase();
    const headers = headersToObj((init && init.headers) || (input && input.headers));
    const body = bodyToStr(init && init.body);
    const record = (status, error) => post("request", {
      method: method, url: url, status: status, error: error || "",
      duration: Math.round(performance.now() - start),
      headers: headers, body: body, time: Date.now()
    });
    let p;
    try { p = origFetch.apply(this, arguments); }
    catch (e) { record(0, String(e && e.message || e)); throw e; }
    return p.then((res) => { record(res.status); return res; },
      (err) => { record(0, String(err && err.message || err)); throw err; });
  };

  const OrigXHR = window.XMLHttpRequest;
  function ObserveXHR() {
    const xhr = new OrigXHR();
    let url = "", method = "GET", body = "", start = 0;
    const headers = {};
    const origOpen = xhr.open.bind(xhr);
    xhr.open = function (m, u) { method = String(m || "GET").toUpperCase(); url = absUrl(u); return origOpen.apply(null, arguments); };
    const origSetHeader = xhr.setRequestHeader.bind(xhr);
    xhr.setRequestHeader = function (k, v) { headers[k] = v; return origSetHeader(k, v); };
    const origSend = xhr.send.bind(xhr);
    xhr.send = function (b) {
      body = bodyToStr(b); start = performance.now();
      xhr.addEventListener("loadend", () => {
        post("request", {
          method: method, url: url, status: xhr.status,
          error: xhr.status === 0 ? "请求失败（网络/被拦截）" : "",
          duration: Math.round(performance.now() - start),
          headers: headers, body: body, time: Date.now()
        });
      });
      return origSend.apply(null, arguments);
    };
    return xhr;
  }
  ObserveXHR.prototype = OrigXHR.prototype;
  window.XMLHttpRequest = ObserveXHR;

  window.addEventListener("error", (e) => {
    if (e && e.message) {
      post("error", {
        type: "JS 错误", message: String(e.message),
        source: (e.filename || "") + (e.lineno ? ":" + e.lineno : ""),
        time: Date.now()
      });
    } else if (e && e.target && (e.target.src || e.target.href)) {
      post("error", {
        type: "资源加载失败", message: String(e.target.src || e.target.href),
        source: e.target.tagName || "", time: Date.now()
      });
    }
  }, true);
  window.addEventListener("unhandledrejection", (e) => {
    const r = e && e.reason;
    post("error", {
      type: "未处理 Promise 拒绝",
      message: String((r && r.message) || r || "unknown"),
      source: "", time: Date.now()
    });
  });
})();
