let enabled = false, focused = false, busy = false, generation = 0, timer;
// Remember only a matching URL, never unrelated clipboard text.
let previous, baseline;
function display(error = false) {
  const action = browser.browserAction;
  action.setBadgeBackgroundColor({color: error ? "#b3261e" : enabled ? "#087853" : "#535762"});
  action.setBadgeText({text: error ? "!" : enabled ? "ON" : "OFF"});
  action.setTitle({title: error ? "VX Clip • Clipboard unavailable" :
    enabled ? "VX Clip is on • Click to pause" : "VX Clip is off • Click to resume"});
}
let failed = false;
async function check() {
  if (busy || !enabled || !focused) return;
  busy = true;
  const current = generation;
  try {
    const value = await navigator.clipboard.readText();
    if (current !== generation) return;
    if (failed) { failed = false; display(); }
    const result = clean(value);
    if (baseline) {
      baseline = false;
      previous = result ? value : undefined;
      return;
    }
    if (!result) { previous = undefined; return; }
    if (previous === value) return;
    // Avoid overwriting a newer copy or writing after pause.
    if (await navigator.clipboard.readText() !== value || current !== generation) return;
    await navigator.clipboard.writeText(result);
  } catch {
    if (current === generation && !failed) { failed = true; display(true); }
  } finally { busy = false; }
}
function refresh() {
  generation++;
  clearInterval(timer);
  previous = undefined;
  baseline = true;
  failed = false;
  display();
  if (enabled && focused) {
    check();
    timer = setInterval(check, 100);
  }
}
async function start() {
  enabled = (await browser.storage.local.get({enabled:true})).enabled;
  focused = (await browser.windows.getAll()).some(w => w.focused);
  browser.windows.onFocusChanged.addListener(id => {
    focused = id !== browser.windows.WINDOW_ID_NONE;
    refresh();
  });
  browser.browserAction.onClicked.addListener(() => {
    enabled = !enabled;
    refresh();
    browser.storage.local.set({enabled});
  });
  refresh();
}
start();
