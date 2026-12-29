/* 响应 Mock：hook 页面 fetch / XMLHttpRequest（MAIN world）。
   只覆盖页面 JS 发起的请求；规则由面板通过 postMessage 下发。
   消息：{source:'octh-mock', rules:[{urlIncludes,method,status,body,enabled}]} */
(function () {
  if (window.__octhMockHooked) return;
  window.__octhMockHooked = true;
  let rules = [];
  window.addEventListener("message", (e) => {
    if (e.source === window && e.data && e.data.source === "octh-mock") {
      rules = (e.data.rules || []).filter((r) => r.enabled);
    }
  });
  function match(url, method) {
    return rules.find((r) =>
      String(url).includes(r.urlIncludes) &&
      (!r.method || r.method === "*" || String(method || "GET").toUpperCase() === r.method.toUpperCase()));
  }
  const origFetch = window.fetch;
  window.fetch = function (input, init) {
    const url = typeof input === "string" ? input : (input && input.url) || "";
    const method = (init && init.method) || (input && input.method) || "GET";
    const r = match(url, method);
    if (r) {
      return Promise.resolve(new Response(r.body || "", {
        status: r.status || 200,
        headers: { "Content-Type": "application/json; charset=utf-8", "X-OCTH-Mock": "1" }
      }));
    }
    return origFetch.apply(this, arguments);
  };
  const OrigXHR = window.XMLHttpRequest;
  function MockXHR() {
    const xhr = new OrigXHR();
    let url = "", method = "GET", rule = null;
    const origOpen = xhr.open.bind(xhr);
    xhr.open = function (m, u) { method = m; url = u; rule = match(u, m); return origOpen.apply(null, arguments); };
    const origSend = xhr.send.bind(xhr);
    xhr.send = function () {
      if (!rule) return origSend.apply(null, arguments);
      const body = rule.body || "", status = rule.status || 200;
      setTimeout(() => {
        Object.defineProperty(xhr, "readyState", { value: 4 });
        Object.defineProperty(xhr, "status", { value: status });
        Object.defineProperty(xhr, "statusText", { value: "OK (Mock)" });
        Object.defineProperty(xhr, "responseText", { value: body });
        Object.defineProperty(xhr, "response", { value: body });
        if (typeof xhr.onreadystatechange === "function") xhr.onreadystatechange();
        if (typeof xhr.onload === "function") xhr.onload();
        xhr.dispatchEvent(new Event("load"));
        xhr.dispatchEvent(new Event("loadend"));
      }, 10);
    };
    return xhr;
  }
  MockXHR.prototype = OrigXHR.prototype;
  window.XMLHttpRequest = MockXHR;
})();
