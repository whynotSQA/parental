importScripts("blocked-sites.js");

function isBlocked(url) {
  if (!url) return false;
  const lowerUrl = url.toLowerCase();
  return BLOCKED_KEYWORDS.some((keyword) => lowerUrl.includes(keyword));
}

// Monitor tab URL changes
chrome.tabs.onUpdated.addListener((tabId, changeInfo, tab) => {
  const url = changeInfo.url || tab.url;
  if (url && isBlocked(url)) {
    console.warn("BLOCKED SITE DETECTED:", url);
    playAlarm();
  }
});

// Monitor tab switches (catching already-open blocked tabs)
chrome.tabs.onActivated.addListener(async (activeInfo) => {
  try {
    const tab = await chrome.tabs.get(activeInfo.tabId);
    if (tab.url && isBlocked(tab.url)) {
      playAlarm();
    }
  } catch (e) {
    // tab may have been closed
  }
});

let creatingOffscreen = null;

async function ensureOffscreen() {
  if (creatingOffscreen) return creatingOffscreen;

  const existingContexts = await chrome.runtime.getContexts({
    contextTypes: ["OFFSCREEN_DOCUMENT"],
  });
  if (existingContexts.length > 0) return;

  creatingOffscreen = chrome.offscreen.createDocument({
    url: "offscreen.html",
    reasons: ["AUDIO_PLAYBACK"],
    justification: "Play alarm sound for parental control",
  });
  await creatingOffscreen;
  creatingOffscreen = null;
}

async function playAlarm() {
  try {
    await ensureOffscreen();
    chrome.runtime.sendMessage({ action: "PLAY_ALARM" });
  } catch (e) {
    console.error("Failed to play alarm:", e);
  }
}
