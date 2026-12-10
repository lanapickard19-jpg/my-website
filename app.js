const $ = (id) => document.getElementById(id);
const output = $("output");
let lastResult = [];

function credentials() {
  return {
    email: $("email").value.trim(),
    password: $("password").value,
    host: $("host").value.trim(),
    port: Number($("port").value || 993),
    secure: $("secure").value === "true",
    mailbox: $("mailbox").value.trim() || "INBOX"
  };
}
function setMessage(message, error=false) {
  const el = $("connectionMessage");
  el.textContent = message;
  el.className = "inline-message" + (error ? " error" : "");
}
function setStatus(text, connected=false) {
  $("connectionStatus").textContent = text;
  const dot = document.querySelector(".top-status .status-dot");
  dot.style.background = connected ? "#45a77b" : "#d19c48";
}
function selectedMode() {
  return document.querySelector('input[name="mode"]:checked').value;
}
function updateCounts() {
  const chars = output.value.length;
  $("charCount").textContent = `${chars.toLocaleString()} chars`;
  $("emailCount").textContent = `${lastResult.length} emails`;
  $("charReadout").textContent = `${chars.toLocaleString()} characters`;
}
function setBusy(busy, text="Working…") {
  $("startExtraction").disabled = busy;
  $("testConnection").disabled = busy;
  $("progressWrap").classList.toggle("visible", busy);
  $("progressText").textContent = text;
}
function validate() {
  const c = credentials();
  if (!c.email || !c.password || !c.host) throw new Error("Enter your email, IMAP host and app password.");
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(c.email)) throw new Error("Enter a valid email address.");
  if (!Number.isInteger(c.port) || c.port < 1 || c.port > 65535) throw new Error("Enter a valid IMAP port.");
  return c;
}
async function postApi(payload) {
  const response = await fetch("/api/extract", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload)
  });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(data.error || `Request failed (${response.status}).`);
  return data;
}
$("togglePassword").addEventListener("click", () => {
  const field = $("password");
  field.type = field.type === "password" ? "text" : "password";
});
$("testConnection").addEventListener("click", async () => {
  try {
    const c = validate();
    setBusy(true, "Testing IMAP connection…");
    setMessage("");
    const result = await postApi({ action: "test", ...c });
    setStatus("Connected", true);
    setMessage(`Connected successfully. Folder: ${result.mailbox}`);
  } catch (e) {
    setStatus("Not connected");
    setMessage(e.message, true);
  } finally { setBusy(false); }
});
$("startExtraction").addEventListener("click", async () => {
  try {
    const c = validate();
    const start = Math.max(1, Number($("start").value || 1));
    const limit = Math.min(50, Math.max(1, Number($("limit").value || 10)));
    setBusy(true, "Connecting and extracting messages…");
    setMessage("");
    $("resultMeta").textContent = "Retrieving messages from the selected IMAP folder…";
    const result = await postApi({
      action: "extract", ...c, start, limit,
      mode: selectedMode(),
      includeDoctype: $("includeDoctype").checked,
      addLinks: $("addLinks").checked,
      subjectFilter: $("subjectFilter").value.trim(),
      fromFilter: $("fromFilter").value.trim()
    });
    lastResult = result.items || [];
    output.value = result.output || "";
    $("resultMeta").textContent = result.message || "Extraction completed.";
    updateCounts();
    setStatus("Connected", true);
    setMessage(`Completed: ${lastResult.length} email(s) extracted.`);
  } catch (e) {
    $("resultMeta").textContent = "Extraction could not be completed.";
    setMessage(e.message, true);
    setStatus("Connection issue");
  } finally { setBusy(false); }
});
document.querySelectorAll('input[name="mode"]').forEach((radio) => {
  radio.addEventListener("change", () => {
    document.querySelectorAll(".mode-option").forEach(x => x.classList.remove("selected"));
    radio.closest(".mode-option").classList.add("selected");
  });
});
output.addEventListener("input", updateCounts);
$("copyBtn").addEventListener("click", async () => {
  if (!output.value) return setMessage("There is no result to copy.", true);
  try { await navigator.clipboard.writeText(output.value); setMessage("Result copied to clipboard."); }
  catch { output.select(); document.execCommand("copy"); setMessage("Result copied."); }
});
$("compressBtn").addEventListener("click", () => {
  output.value = output.value.replace(/[ \t]+/g, " ").replace(/\n{3,}/g, "\n\n").trim();
  updateCounts(); setMessage("Whitespace compressed.");
});
$("titleCaseBtn").addEventListener("click", () => {
  output.value = output.value.replace(/\b[a-z][a-zA-Z'-]*/g, s => s.charAt(0).toUpperCase() + s.slice(1));
  updateCounts(); setMessage("Title case applied.");
});
$("downloadBtn").addEventListener("click", () => {
  if (!output.value) return setMessage("There is no result to download.", true);
  const blob = new Blob([output.value], {type:"text/plain;charset=utf-8"});
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url; a.download = `email-extraction-${new Date().toISOString().slice(0,10)}.txt`;
  a.click(); URL.revokeObjectURL(url);
});
$("clearBtn").addEventListener("click", () => {
  output.value = ""; lastResult = []; $("resultMeta").textContent = "Output cleared."; updateCounts();
});
$("resetBtn").addEventListener("click", () => {
  $("password").value = ""; $("email").value = ""; $("host").value = "imap.gmail.com";
  $("port").value = "993"; $("mailbox").value = "INBOX"; setStatus("Not connected");
  setMessage("Credentials cleared from this page."); output.value = ""; lastResult = []; updateCounts();
});
