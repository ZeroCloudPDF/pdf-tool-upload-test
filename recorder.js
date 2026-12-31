/*
  Upload recorder. Paste this in the browser Console BEFORE you add a file.
  It lists what the page sends out and how many bytes were in each request body.
  It keeps the list in the tab only and sends nothing anywhere.

  1. Open the tool page, open Console, paste this, press Enter.
  2. Run  __makeFile()  to download the dummy PDF, then add that file to the tool.
  3. Run the tool, then run  __report()  and compare the numbers with the file size.

  Limits: it sees fetch, XMLHttpRequest, sendBeacon and WebSocket calls made by
  the page itself. It does not see calls made inside a web worker, a service
  worker or an iframe, so always check the Network tab as well.
*/
(() => {
  const log = (window.__log = []);
  const abs = (u) => new URL(u, location.href).href.split("?")[0];
  const size = (b) => {
    if (b == null) return 0;
    if (typeof b === "string") return new Blob([b]).size;
    if (b instanceof FormData) return [...b.values()].reduce((n, v) => n + (typeof v === "string" ? new Blob([v]).size : v.size), 0);
    if (b instanceof URLSearchParams) return b.toString().length;
    return b.size ?? b.byteLength ?? -1; // -1 means "could not measure"
  };
  const add = (via, method, url, bytes) => log.push({ via, method, url: abs(url), bytes });

  const f = window.fetch;
  window.fetch = async function (input, init) {
    const req = input instanceof Request ? input : null;
    let bytes = size(init && init.body);
    if (req && req.body && !bytes) {
      try { bytes = (await req.clone().arrayBuffer()).byteLength; } catch { bytes = -1; }
    }
    add("fetch", (init && init.method) || (req && req.method) || "GET", req ? req.url : input, bytes);
    return f.apply(this, arguments);
  };
  const open = XMLHttpRequest.prototype.open, send = XMLHttpRequest.prototype.send;
  XMLHttpRequest.prototype.open = function (m, u) { this.__req = [m, u]; return open.apply(this, arguments); };
  XMLHttpRequest.prototype.send = function (b) { add("xhr", ...this.__req, size(b)); return send.apply(this, arguments); };
  const beacon = navigator.sendBeacon.bind(navigator);
  navigator.sendBeacon = (u, b) => { add("beacon", "POST", u, size(b)); return beacon(u, b); };
  const ws = WebSocket.prototype.send;
  WebSocket.prototype.send = function (b) { add("websocket", "SEND", this.url, size(b)); return ws.apply(this, arguments); };

  window.__dummy = () => {
    let s = "%PDF-1.4\n", seed = 7;
    const off = [], put = (t) => { off.push(s.length); s += t; };
    const rnd = (n) => (seed = (seed * 16807) % 2147483647) % n;
    let ops = "BT /F1 14 Tf 60 780 Td (ZCP upload test. Dummy file, no real data.) Tj ET\n";
    for (let i = 0; i < 9000; i++) ops += 40 + rnd(510) + " " + (40 + rnd(700)) + " 4 4 re f\n";
    put("1 0 obj\n<</Type/Catalog/Pages 2 0 R>>\nendobj\n");
    put("2 0 obj\n<</Type/Pages/Kids[3 0 R]/Count 1>>\nendobj\n");
    put("3 0 obj\n<</Type/Page/Parent 2 0 R/MediaBox[0 0 595 842]/Contents 4 0 R/Resources<</Font<</F1 5 0 R>>>>>>\nendobj\n");
    put("4 0 obj\n<</Length " + ops.length + ">>\nstream\n" + ops + "endstream\nendobj\n");
    put("5 0 obj\n<</Type/Font/Subtype/Type1/BaseFont/Helvetica>>\nendobj\n");
    const x = s.length;
    s += "xref\n0 6\n0000000000 65535 f \n" + off.map((o) => String(o).padStart(10, "0") + " 00000 n \n").join("");
    s += "trailer\n<</Size 6/Root 1 0 R>>\nstartxref\n" + x + "\n%%EOF\n";
    return new File([s], "upload-test-dummy.pdf", { type: "application/pdf" });
  };
  window.__makeFile = () => {
    const a = document.createElement("a"), file = window.__dummy();
    a.href = URL.createObjectURL(file); a.download = file.name; a.click();
    return file.name + ", " + file.size + " bytes";
  };
  window.__report = () => { console.table(log.filter((r) => r.method !== "GET")); return log; };
  return "Recorder on. Now run __makeFile() and add that file to the tool.";
})();
