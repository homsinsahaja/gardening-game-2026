// Keyboard and mouse, reduced to what the game loop reads each frame:
// a held direction (unused by the garden, kept for the gardener's stroll),
// one-shot actions, and the pointer's position over the canvas.
export const ACTION_CONFIRM = 1 << 0;
export const ACTION_PAUSE = 1 << 1;
export const ACTION_END_DAY = 1 << 2;
export const ACTION_SHOP = 1 << 3;
export const ACTION_SELL = 1 << 4;
export const ACTION_MUTE = 1 << 5;
export const ACTION_TOOL_CAN = 1 << 6;
export const ACTION_TOOL_HAND = 1 << 7;
export const ACTION_TOOL_HOE = 1 << 8;

const KEY_ACTIONS = {
  Enter: ACTION_CONFIRM,
  Space: ACTION_CONFIRM,
  KeyP: ACTION_PAUSE,
  Escape: ACTION_PAUSE,
  KeyN: ACTION_END_DAY,
  KeyB: ACTION_SHOP,
  KeyS: ACTION_SELL,
  KeyM: ACTION_MUTE,
  KeyW: ACTION_TOOL_CAN,
  KeyE: ACTION_TOOL_HAND,
  KeyH: ACTION_TOOL_HOE,
};

export function createInput(canvas) {
  let actions = 0;
  let click = null;
  const pointer = { x: -1, y: -1, down: false };
  const held = new Set();

  function canvasPoint(event) {
    const rect = canvas.getBoundingClientRect();
    const scaleX = canvas.width / Math.max(1, rect.width);
    const scaleY = canvas.height / Math.max(1, rect.height);
    return { x: (event.clientX - rect.left) * scaleX, y: (event.clientY - rect.top) * scaleY };
  }

  function onKeyDown(event) {
    if (event.repeat) return;
    held.add(event.code);
    const action = KEY_ACTIONS[event.code];
    if (action !== undefined) {
      actions |= action;
      event.preventDefault();
      return;
    }
    if (event.code.startsWith('Digit')) {
      const digit = Number(event.code.slice(5));
      if (digit >= 1 && digit <= 4) actions |= 1 << (10 + digit);
    }
  }

  function onKeyUp(event) {
    held.delete(event.code);
  }

  function onPointerMove(event) {
    const p = canvasPoint(event);
    pointer.x = p.x;
    pointer.y = p.y;
  }

  function onPointerDown(event) {
    const p = canvasPoint(event);
    pointer.x = p.x;
    pointer.y = p.y;
    pointer.down = true;
    click = { x: p.x, y: p.y };
  }

  function onPointerUp() {
    pointer.down = false;
  }

  canvas.addEventListener('pointermove', onPointerMove);
  canvas.addEventListener('pointerdown', onPointerDown);
  window.addEventListener('pointerup', onPointerUp);
  window.addEventListener('keydown', onKeyDown);
  window.addEventListener('keyup', onKeyUp);

  return {
    pointer,
    held,
    /** Actions pressed since the last read, then cleared. */
    takeActions() {
      const taken = actions;
      actions = 0;
      return taken;
    },
    /** The seed key (1-4) pressed since the last read, or 0. */
    takeSeedKey() {
      for (let digit = 1; digit <= 4; digit += 1) {
        const bit = 1 << (10 + digit);
        if (actions & bit) {
          actions &= ~bit;
          return digit;
        }
      }
      return 0;
    },
    /** The last click since the last read, then cleared. */
    takeClick() {
      const taken = click;
      click = null;
      return taken;
    },
  };
}
