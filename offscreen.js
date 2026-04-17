chrome.runtime.onMessage.addListener((msg) => {
  if (msg.action === "PLAY_ALARM") {
    const audio = document.getElementById("alarm");
    audio.currentTime = 0;
    audio.volume = 1.0;
    audio.loop = true;
    audio.play();

    // Stop after 30 seconds
    setTimeout(() => {
      audio.pause();
      audio.loop = false;
    }, 30000);
  }
});
