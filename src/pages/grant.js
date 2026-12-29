/* 橘猫测试助手 - 域名授权页
   面板是内容脚本，拿不到 chrome.permissions；后台 service worker 申请又可能
   因缺少用户手势被 Chrome 拒绝。兜底走这个扩展页面：用户点按钮（手势）
   → chrome.permissions.request → 结果回传后台 → 自动关页。 */
(function () {
  "use strict";
  const params = new URLSearchParams(location.search);
  const token = params.get("token") || "";
  let origins = [];
  try { origins = JSON.parse(params.get("origins") || "[]"); } catch (e) { origins = []; }
  const btn = document.getElementById("grant");
  const result = document.getElementById("result");
  document.getElementById("origins").textContent = origins.join("\n") || "（无域名）";
  if (!origins.length) { btn.disabled = true; result.textContent = "没有要授权的域名，可以关掉这个页面。"; }

  let sent = false;
  function report(granted) {
    if (sent) return;
    sent = true;
    chrome.runtime.sendMessage({ type: "octh:grant-result", token, granted: !!granted }, () => {
      void chrome.runtime.lastError;
      setTimeout(() => window.close(), 700);
    });
  }
  btn.onclick = async () => {
    btn.disabled = true;
    let granted = false;
    try { granted = await chrome.permissions.request({ origins }); }
    catch (e) { granted = false; }
    result.textContent = granted ? "已授权，正在关闭…" : "未授权。可以关掉页面，之后在面板里重新添加规则再授权。";
    result.style.color = granted ? "#1d9e4b" : "#ff3b30";
    report(granted);
  };
})();
