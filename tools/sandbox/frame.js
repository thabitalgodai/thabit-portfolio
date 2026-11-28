/* Sandbox relay. Loaded inside an iframe WITHOUT allow-same-origin (opaque origin). */
(function () {
  var inner = document.getElementById('inner');
  window.addEventListener('message', function (e) {
    if (e.source === window.parent && e.data && e.data.type === 'run') {
      var shim = '(function(){function s(a){try{return Array.prototype.map.call(a,function(x){return typeof x==="object"?JSON.stringify(x):String(x)}).join(" ")}catch(_){return String(a)}}var P=function(t){parent.postMessage({type:"log",text:t},"*")};["log","info","warn","error"].forEach(function(k){var o=console[k];console[k]=function(){P((k==="log"?"":k+": ")+s(arguments))}});window.addEventListener("error",function(ev){P("error: "+ev.message)});})();';
      var js = String(e.data.js || '').replace(/<\/script/gi, '<\\/script');
      inner.srcdoc = '<!doctype html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><style>' + String(e.data.css || '').replace(/<\/style/gi, '<\\/style') + '</style></head><body>' + String(e.data.html || '') + '<script>' + shim + '<\/script><script>' + js + '<\/script></body></html>';
    } else if (e.source === inner.contentWindow && e.data && e.data.type === 'log') {
      window.parent.postMessage({ type: 'log', text: e.data.text }, '*');
    }
  });
  window.parent.postMessage({ type: 'ready' }, '*');
})();
