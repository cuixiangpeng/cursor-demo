export function createInputManager(target) {
  const pressed = new Set();

  function onKeyDown(e) {
    pressed.add(e.key);
    // 避免空格滚动页面
    if (e.key === " " || e.key === "ArrowUp" || e.key === "ArrowDown") {
      e.preventDefault();
    }
  }

  function onKeyUp(e) {
    pressed.delete(e.key);
  }

  target.addEventListener("keydown", onKeyDown);
  target.addEventListener("keyup", onKeyUp);

  function isPressedAny(keys) {
    return keys.some((k) => pressed.has(k));
  }

  return {
    isUp() {
      return isPressedAny(["w", "W", "ArrowUp"]);
    },
    isDown() {
      return isPressedAny(["s", "S", "ArrowDown"]);
    },
    isLeft() {
      return isPressedAny(["a", "A", "ArrowLeft"]);
    },
    isRight() {
      return isPressedAny(["d", "D", "ArrowRight"]);
    },
    isFire() {
      return isPressedAny(["j", "J", " "]);
    },
    isPause() {
      return isPressedAny(["p", "P"]);
    },
    destroy() {
      target.removeEventListener("keydown", onKeyDown);
      target.removeEventListener("keyup", onKeyUp);
    },
  };
}


