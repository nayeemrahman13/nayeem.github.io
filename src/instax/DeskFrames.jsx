import { useCallback, useEffect, useRef, useState } from 'react';
import { deskFrames } from '../lens/content';
import './deskFrames.css';

const MARGIN_PX = 12;
const CAMERA_GAP_PX = 10;
const KEY_STEP_PX = 16;
const MAX_LIVE_TILT = 6;
const MAX_REST_TILT = 4;
const MOVE_SLOP_PX = 2;

function clamp(value, min, max) {
  if (min > max) return 0;
  return Math.min(max, Math.max(min, value));
}

function initialState() {
  return Object.fromEntries(
    deskFrames.map((frame, index) => [
      frame.id,
      { x: 0, y: 0, z: index + 1, angle: frame.angle },
    ]),
  );
}

// Derive resting bounds from layout coordinates so CSS transitions, hover
// scaling, and rotation never distort clamp limits or drop placement.
function measureBase(element, frame) {
  if (!element || !element.offsetWidth || !element.offsetParent) return null;
  const parentRect = element.offsetParent.getBoundingClientRect();
  const width = element.offsetWidth;
  const height = element.offsetHeight;
  const left = parentRect.left + element.offsetLeft;
  const top = parentRect.top + element.offsetTop - (frame.centeredY ? height / 2 : 0);
  return {
    left,
    top,
    width,
    height,
    minX: MARGIN_PX - left,
    maxX: window.innerWidth - MARGIN_PX - (left + width),
    minY: MARGIN_PX - top,
    maxY: window.innerHeight - MARGIN_PX - (top + height),
  };
}

function resolveCameraClearance(x, y, base, cameraRect) {
  const cx = clamp(x, base.minX, base.maxX);
  const cy = clamp(y, base.minY, base.maxY);
  if (!cameraRect) return { x: cx, y: cy };

  const camLeft = cameraRect.left - CAMERA_GAP_PX;
  const camRight = cameraRect.right + CAMERA_GAP_PX;
  const camTop = cameraRect.top - CAMERA_GAP_PX;
  const camBottom = cameraRect.bottom + CAMERA_GAP_PX;

  const fl = base.left + cx;
  const ft = base.top + cy;
  const fr = fl + base.width;
  const fb = ft + base.height;

  if (fr <= camLeft || fl >= camRight || fb <= camTop || ft >= camBottom) {
    return { x: cx, y: cy };
  }

  const candidates = [
    { x: camLeft - base.width - base.left, y: cy },
    { x: camRight - base.left, y: cy },
    { x: cx, y: camTop - base.height - base.top },
    { x: cx, y: camBottom - base.top },
  ].filter(
    (cand) =>
      cand.x >= base.minX &&
      cand.x <= base.maxX &&
      cand.y >= base.minY &&
      cand.y <= base.maxY,
  );

  if (!candidates.length) return { x: cx, y: cy };
  return candidates.reduce((best, cand) => {
    const dist = Math.hypot(cand.x - cx, cand.y - cy);
    const bestDist = Math.hypot(best.x - cx, best.y - cy);
    return dist < bestDist ? cand : best;
  });
}

export default function DeskFrames({ deskRef, cameraAnchorRef, reduceMotion }) {
  const [frames, setFrames] = useState(initialState);
  const [draggingId, setDraggingId] = useState(null);
  const framesRef = useRef(frames);
  framesRef.current = frames;
  const frameElsRef = useRef({});
  const topZRef = useRef(deskFrames.length);
  const dragRef = useRef(null);

  useEffect(() => {
    const onResize = () => {
      const camRect = cameraAnchorRef?.current?.getBoundingClientRect();
      const prev = framesRef.current;
      let changed = false;
      const next = { ...prev };

      for (const frame of deskFrames) {
        const entry = prev[frame.id];
        if (!entry || (entry.x === 0 && entry.y === 0)) continue;
        const base = measureBase(frameElsRef.current[frame.id], frame);
        if (!base) continue;
        const resolved = resolveCameraClearance(entry.x, entry.y, base, camRect);
        if (Math.abs(resolved.x - entry.x) > 0.5 || Math.abs(resolved.y - entry.y) > 0.5) {
          next[frame.id] = { ...entry, x: resolved.x, y: resolved.y };
          changed = true;
        }
      }

      if (changed) setFrames(next);
    };

    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, [cameraAnchorRef]);

  const onPointerDown = useCallback((event, frame) => {
    if (dragRef.current) return;
    if (event.pointerType === 'mouse' && event.button !== 0) return;
    const element = event.currentTarget;
    const base = measureBase(element, frame);
    if (!base) return;
    const current = framesRef.current[frame.id];
    const z = ++topZRef.current;

    element.setPointerCapture?.(event.pointerId);
    dragRef.current = {
      id: frame.id,
      baseAngle: frame.angle,
      base,
      pointerId: event.pointerId,
      startX: event.clientX,
      startY: event.clientY,
      originX: current.x,
      originY: current.y,
      lastX: event.clientX,
      tilt: 0,
      moved: false,
    };

    setDraggingId(frame.id);
    setFrames((prev) => ({
      ...prev,
      [frame.id]: { ...prev[frame.id], z },
    }));
  }, []);

  const onPointerMove = useCallback(
    (event) => {
      const drag = dragRef.current;
      if (!drag || event.pointerId !== drag.pointerId) return;

      const deltaX = event.clientX - drag.startX;
      const deltaY = event.clientY - drag.startY;
      if (!drag.moved && Math.hypot(deltaX, deltaY) > MOVE_SLOP_PX) {
        drag.moved = true;
      }

      const x = clamp(drag.originX + deltaX, drag.base.minX, drag.base.maxX);
      const y = clamp(drag.originY + deltaY, drag.base.minY, drag.base.maxY);
      const stepX = event.clientX - drag.lastX;
      drag.lastX = event.clientX;
      const rawTilt = reduceMotion ? 0 : clamp(stepX * 0.35, -MAX_LIVE_TILT, MAX_LIVE_TILT);
      drag.tilt = reduceMotion ? 0 : drag.tilt * 0.6 + rawTilt * 0.4;

      setFrames((prev) => {
        const entry = prev[drag.id];
        return {
          ...prev,
          [drag.id]: {
            ...entry,
            x,
            y,
            angle: drag.moved ? drag.baseAngle + drag.tilt : entry.angle,
          },
        };
      });
    },
    [reduceMotion],
  );

  const finishDrag = useCallback(
    (event) => {
      const drag = dragRef.current;
      if (!drag || event.pointerId !== drag.pointerId) return;

      dragRef.current = null;
      const element = event.currentTarget;
      if (element.hasPointerCapture?.(event.pointerId)) {
        element.releasePointerCapture(event.pointerId);
      }

      setDraggingId(null);

      if (drag.moved) {
        const current = framesRef.current[drag.id];
        const camRect = cameraAnchorRef?.current?.getBoundingClientRect();
        const cleared = resolveCameraClearance(current.x, current.y, drag.base, camRect);
        const settledAngle =
          drag.baseAngle + (reduceMotion ? 0 : clamp(drag.tilt, -MAX_REST_TILT, MAX_REST_TILT));
        setFrames((prev) => ({
          ...prev,
          [drag.id]: { ...prev[drag.id], x: cleared.x, y: cleared.y, angle: settledAngle },
        }));
      }
    },
    [cameraAnchorRef, reduceMotion],
  );

  const resetFrame = useCallback((frame) => {
    setFrames((prev) => ({
      ...prev,
      [frame.id]: { ...prev[frame.id], x: 0, y: 0, angle: frame.angle },
    }));
  }, []);

  const onKeyDown = useCallback(
    (event, frame) => {
      if (event.key === 'Backspace' || event.key === '0') {
        event.preventDefault();
        resetFrame(frame);
        return;
      }

      let dx = 0;
      let dy = 0;
      if (event.key === 'ArrowLeft') dx = -KEY_STEP_PX;
      if (event.key === 'ArrowRight') dx = KEY_STEP_PX;
      if (event.key === 'ArrowUp') dy = -KEY_STEP_PX;
      if (event.key === 'ArrowDown') dy = KEY_STEP_PX;
      if (!dx && !dy) return;

      event.preventDefault();
      const base = measureBase(event.currentTarget, frame);
      if (!base) return;
      const current = framesRef.current[frame.id];
      const camRect = cameraAnchorRef?.current?.getBoundingClientRect();
      const resolved = resolveCameraClearance(current.x + dx, current.y + dy, base, camRect);
      const z = ++topZRef.current;

      setFrames((prev) => ({
        ...prev,
        [frame.id]: {
          ...prev[frame.id],
          x: resolved.x,
          y: resolved.y,
          z,
        },
      }));
    },
    [cameraAnchorRef, resetFrame],
  );

  return (
    <div className="desk-frames" ref={deskRef} aria-label="Pinned photos">
      {deskFrames.map((frame) => {
        const state = frames[frame.id];
        return (
          <figure
            key={frame.id}
            ref={(el) => {
              frameElsRef.current[frame.id] = el;
            }}
            className="desk-frame"
            role="group"
            tabIndex={0}
            aria-label={frame.caption}
            aria-roledescription="draggable photo"
            data-centered-y={frame.centeredY ? 'true' : undefined}
            data-dragging={draggingId === frame.id}
            style={{
              ...frame.anchor,
              zIndex: state.z,
              '--dx': `${state.x.toFixed(1)}px`,
              '--dy': `${state.y.toFixed(1)}px`,
              '--rot': `${state.angle.toFixed(2)}deg`,
            }}
            onPointerDown={(event) => onPointerDown(event, frame)}
            onPointerMove={onPointerMove}
            onPointerUp={finishDrag}
            onPointerCancel={finishDrag}
            onLostPointerCapture={finishDrag}
            onDoubleClick={() => resetFrame(frame)}
            onKeyDown={(event) => onKeyDown(event, frame)}
          >
            <div className="desk-frame-photo">
              <img src={frame.src} alt={frame.alt} draggable={false} />
            </div>
            <figcaption className="desk-frame-caption">{frame.caption}</figcaption>
          </figure>
        );
      })}
    </div>
  );
}
