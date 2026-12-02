// Lexicon Forge: the keyboard. Mouse clicks are wired by the renderer;
// this module turns keys into the same actions: 1-6 picks a rack tile,
// Enter forges, Space starts or restarts, R restarts from the end screen.
// Digit keys are read by the main loop each frame, so a held key never
// fires twice and a press during a repaint is not lost.
export const ACTION_FORGE = 1;
export const ACTION_START = 2;
export const ACTION_RESTART = 4;

/** Listen for keys; `takeActions` drains what has been pressed since. */
export function createInput() {
  let queued = 0;
  let pickedIndex = 0;
  const onKey = (event) => {
    if (event.key >= '1' && event.key <= '6') {
      pickedIndex = Number(event.key);
      return;
    }
    if (event.key === 'Enter') queued |= ACTION_FORGE;
    else if (event.key === ' ') {
      queued |= ACTION_START;
      event.preventDefault();
    } else if (event.key === 'r' || event.key === 'R') queued |= ACTION_RESTART;
  };
  document.addEventListener('keydown', onKey);
  return {
    takeActions() {
      const actions = queued;
      queued = 0;
      return actions;
    },
    /** The rack position (1-6) of the last digit key, 0 when none was pressed. */
    takePickedIndex() {
      const index = pickedIndex;
      pickedIndex = 0;
      return index;
    },
  };
}
