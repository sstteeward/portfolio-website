import { useEffect } from 'react';
import type { RefObject } from 'react';

export type Direction = -1 | 1;

const WHEEL_IDLE_MS = 175;
const WHEEL_INERTIA_MS = 450;
const WHEEL_THRESHOLD = 60;
const SWIPE_THRESHOLD = 48;

export function findScrollable(target: EventTarget | null, panel: HTMLElement, direction: Direction) {
  let element = target instanceof Element && panel.contains(target) ? target : panel;

  while (element) {
    const canScroll = direction === 1
      ? element.scrollTop + element.clientHeight < element.scrollHeight - 1
      : element.scrollTop > 1;

    if (canScroll && (element === panel || /^(auto|scroll|overlay)$/.test(getComputedStyle(element).overflowY))) {
      return element;
    }
    if (element === panel || !element.parentElement) break;
    element = element.parentElement;
  }
  return null;
}

interface Swipe {
  panel: HTMLElement;
  identifier: number;
  x: number;
  y: number;
  canScrollUp: boolean;
  canScrollDown: boolean;
}

export function useStageGestures(
  frame: RefObject<HTMLDivElement | null>,
  getPanel: () => HTMLElement | null,
  step: (direction: Direction) => void,
  isMoving: () => boolean,
) {
  useEffect(() => {
    const element = frame.current;
    if (!element) return;

    let lastWheelAt = -Infinity;
    let previousDelta = 0;
    let wheelDistance = 0;
    let wheelHandled = false;
    let wheelScrolled = false;
    let swipe: Swipe | null = null;

    const onWheel = (event: WheelEvent) => {
      const mode = event.deltaMode;
      if (event.ctrlKey || event.shiftKey || !event.deltaY || Math.abs(event.deltaX) > Math.abs(event.deltaY)) return;
      const panel = getPanel();
      if (!panel || element.hasAttribute('data-menu-open') || element.querySelector('dialog[open]')) return;

      const unit = mode === 1 ? 20 : mode === 2 ? panel.clientHeight : 1;
      const delta = event.deltaY * unit;
      const now = event.timeStamp;
      const gap = now - lastWheelAt;
      // A later, smaller same-direction packet can still belong to the momentum tail.
      const decaying = (wheelHandled || wheelScrolled) && gap < WHEEL_INERTIA_MS
        && Math.sign(delta) === Math.sign(previousDelta)
        && Math.abs(delta) < Math.abs(previousDelta);
      if ((gap >= WHEEL_IDLE_MS && !decaying) || Math.sign(delta) !== Math.sign(previousDelta)) {
        wheelDistance = 0;
        wheelHandled = false;
        wheelScrolled = false;
      }
      lastWheelAt = now;
      previousDelta = delta;

      if (isMoving() || wheelHandled) {
        wheelHandled = true;
        event.preventDefault();
        return;
      }

      const direction = event.deltaY > 0 ? 1 : -1;
      const scroller = findScrollable(event.target, panel, direction);
      if (scroller) {
        wheelScrolled = true;
        // Wheel input over the header still reads the panel before leaving it.
        if (!(event.target instanceof Node && panel.contains(event.target))) {
          event.preventDefault();
          scroller.scrollTop += delta;
        }
        return;
      }

      event.preventDefault();
      // A burst that scrolled content belongs to that panel, including its inertia.
      if (wheelScrolled) return;
      wheelDistance += delta;
      if (Math.abs(wheelDistance) >= WHEEL_THRESHOLD) {
        wheelHandled = true;
        step(wheelDistance > 0 ? 1 : -1);
      }
    };

    const onTouchStart = (event: TouchEvent) => {
      const panel = getPanel();
      if (isMoving() || event.touches.length !== 1 || !panel || element.hasAttribute('data-menu-open') || element.querySelector('dialog[open]')) {
        swipe = null;
        return;
      }

      const touch = event.touches[0];
      swipe = {
        panel,
        identifier: touch.identifier,
        x: touch.clientX,
        y: touch.clientY,
        canScrollUp: !!findScrollable(event.target, panel, -1),
        canScrollDown: !!findScrollable(event.target, panel, 1),
      };
    };

    const swipeDistance = (touch: Touch, start: Swipe) => {
      const dy = start.y - touch.clientY;
      if (Math.abs(dy) <= Math.abs(start.x - touch.clientX) * 1.25) return 0;
      return (dy > 0 ? start.canScrollDown : start.canScrollUp) ? 0 : dy;
    };

    const onTouchMove = (event: TouchEvent) => {
      if (event.touches.length !== 1 || !swipe) return;
      const touch = event.touches[0];
      // Leave native scrolling alone when the gesture started inside readable content.
      if (touch.identifier !== swipe.identifier || getPanel() !== swipe.panel) return;
      const distance = swipeDistance(touch, swipe);
      if (Math.abs(distance) > 8 && event.cancelable) event.preventDefault();
    };

    const clearSwipe = () => {
      swipe = null;
    };

    const onTouchEnd = (event: TouchEvent) => {
      const start = swipe;
      clearSwipe();
      if (!start || event.touches.length || getPanel() !== start.panel) return;
      const touch = Array.from(event.changedTouches).find(item => item.identifier === start.identifier);
      if (!touch) return;
      const distance = swipeDistance(touch, start);
      if (Math.abs(distance) < SWIPE_THRESHOLD) return;
      if (event.cancelable) event.preventDefault();
      step(distance > 0 ? 1 : -1);
    };

    element.addEventListener('wheel', onWheel, { passive: false });
    element.addEventListener('touchstart', onTouchStart, { passive: true });
    element.addEventListener('touchmove', onTouchMove, { passive: false });
    element.addEventListener('touchend', onTouchEnd, { passive: false });
    element.addEventListener('touchcancel', clearSwipe);
    return () => {
      element.removeEventListener('wheel', onWheel);
      element.removeEventListener('touchstart', onTouchStart);
      element.removeEventListener('touchmove', onTouchMove);
      element.removeEventListener('touchend', onTouchEnd);
      element.removeEventListener('touchcancel', clearSwipe);
    };
  }, [frame, getPanel, step, isMoving]);
}
