export function updateHud({ lives, score, enemiesRemaining, state }) {
  const livesEl = document.getElementById("hud-lives");
  const scoreEl = document.getElementById("hud-score");
  const enemiesEl = document.getElementById("hud-enemies");
  const statusEl = document.getElementById("hud-status");

  if (livesEl) livesEl.textContent = String(lives);
  if (scoreEl) scoreEl.textContent = String(score);
  if (enemiesEl) enemiesEl.textContent = String(Math.max(0, enemiesRemaining));

  if (statusEl) {
    let text = "就绪";
    if (state === "playing") text = "战斗中";
    else if (state === "paused") text = "已暂停";
    else if (state === "gameover") text = "失败";
    else if (state === "victory") text = "胜利";
    statusEl.textContent = text;
  }

  const overlay = document.getElementById("overlay");
  const overlayTitle = document.getElementById("overlay-title");
  const overlaySub = document.getElementById("overlay-sub");
  if (!overlay || !overlayTitle || !overlaySub) return;

  if (state === "menu") {
    overlay.classList.remove("hidden");
    overlayTitle.textContent = "坦克大战";
    overlaySub.textContent = "消灭所有敌军，保护基地不被摧毁。";
  } else if (state === "gameover") {
    overlay.classList.remove("hidden");
    overlayTitle.textContent = "战斗失败";
    overlaySub.textContent = "基地被摧毁或坦克全灭，按「重开」再战一局。";
  } else if (state === "victory") {
    overlay.classList.remove("hidden");
    overlayTitle.textContent = "胜利！";
    overlaySub.textContent = "你已消灭所有敌军，按「重开」继续挑战。";
  } else {
    overlay.classList.add("hidden");
  }
}

export function bindUi({ startGame, pauseGame, restartGame, getGameState }) {
  const btnStart = document.getElementById("btn-start");
  const btnPause = document.getElementById("btn-pause");
  const btnRestart = document.getElementById("btn-restart");
  const overlayStart = document.getElementById("overlay-start");
  const overlayClose = document.getElementById("overlay-close");
  const overlay = document.getElementById("overlay");

  function safe(fn) {
    return (e) => {
      e.preventDefault();
      fn && fn();
    };
  }

  if (btnStart) btnStart.addEventListener("click", safe(startGame));
  if (btnPause)
    btnPause.addEventListener(
      "click",
      safe(() => {
        pauseGame && pauseGame();
      }),
    );
  if (btnRestart) btnRestart.addEventListener("click", safe(restartGame));

  if (overlayStart) overlayStart.addEventListener("click", safe(startGame));
  if (overlayClose)
    overlayClose.addEventListener(
      "click",
      safe(() => {
        if (overlay) overlay.classList.add("hidden");
      }),
    );

  // 键盘快速开始/重开
  window.addEventListener("keydown", (e) => {
    if (e.key === "Enter") {
      const state = getGameState();
      if (state === "menu" || state === "gameover" || state === "victory") {
        startGame();
      }
    }
  });
}


