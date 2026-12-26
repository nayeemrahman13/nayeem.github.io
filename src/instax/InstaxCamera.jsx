import { useCallback, useEffect, useRef, useState } from 'react';
import Lens from '../lens/Lens';
import { STOPS, stopIndex } from '../lens/stops';
import { useZoomRing } from '../lens/useZoomRing';
import { MINI } from './body';
import DeskFrames from './DeskFrames';
import MiniBody from './MiniBody';
import Print from './Print';
import { usePrintGesture } from './usePrintGesture';
import { useRelease } from './useRelease';

export default function InstaxCamera() {
  const ring = useZoomRing();
  const { activeStop, reduceMotion, selectStop } = ring;
  const hasPrint = activeStop.id !== 'rest';
  const progressRef = useRef(0);
  const returnFocus = useCallback(() => {
    ring.lensRef.current?.focus({ preventScroll: true });
  }, [ring.lensRef]);
  const { anchorRef, cameraRef, deskRef, printRef, scrollRef, developRef, schedule } = useRelease({
    enabled: hasPrint,
    reduceMotion,
    resetKey: activeStop.id,
    slot: MINI.slot,
    progressRef,
    onReturnFocus: returnFocus,
  });
  const { reveal, retract, snap } = usePrintGesture({
    enabled: hasPrint,
    reduceMotion,
    scrollRef,
    progressRef,
    onProgress: schedule,
  });
  const [flashKey, setFlashKey] = useState(0);
  const releaseAfterTurn = useRef(false);

  // A new topic means a new print, so the old one goes back in.
  useEffect(() => {
    if (!hasPrint) {
      snap();
      return;
    }
    if (releaseAfterTurn.current) {
      releaseAfterTurn.current = false;
      snap();
      reveal();
      return;
    }
    retract();
  }, [activeStop.id, hasPrint, reveal, retract, snap]);

  useEffect(() => {
    document.title =
      activeStop.id === 'rest' ? 'Nayeem Rahman' : `${activeStop.label} · Nayeem Rahman`;
  }, [activeStop]);

  const putBack = useCallback(() => {
    if (progressRef.current > 0) retract();
  }, [retract]);

  useEffect(() => {
    const onKeyDown = (event) => {
      if (event.key === 'Escape') putBack();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [putBack]);

  const shoot = () => {
    if (!reduceMotion) {
      setFlashKey((key) => key + 1);
      const flash = cameraRef.current?.querySelector('.flash-window');
      flash?.animate([{ fill: '#fffdf6' }, { fill: flash.getAttribute('fill') }], {
        duration: 420,
        easing: 'ease-out',
      });
    }
    if (!hasPrint) {
      releaseAfterTurn.current = true;
      selectStop(STOPS[1]);
      return;
    }
    reveal();
  };

  const pullOnTap = () => {
    if (printRef.current?.dataset.out !== 'true') reveal();
  };

  return (
    <div className="instax">
      <a className="skip-link" href="#stop-about">
        Skip to topics
      </a>
      <nav className="sr-only" aria-label="Topics">
        {STOPS.filter((stop) => stop.hash).map((stop) => (
          <a key={stop.id} href={stop.hash}>
            {stop.label}
          </a>
        ))}
      </nav>

      <main className="release-track">
        <div className="release-stage">
          <div className="camera-anchor" ref={anchorRef} style={MINI.vars}>
            <div className="camera" ref={cameraRef}>
              <div className="camera-idle">
                <MiniBody counter={stopIndex(activeStop) + 1} />
                <Lens ring={ring} onOpen={shoot} />
                <button type="button" className="shutter" aria-label="Take the picture" onClick={shoot} />
              </div>
            </div>
          </div>
          <DeskFrames deskRef={deskRef} cameraAnchorRef={anchorRef} reduceMotion={reduceMotion} />
          <Print
            stop={activeStop}
            printRef={printRef}
            scrollRef={scrollRef}
            developRef={developRef}
            onFocus={pullOnTap}
            onClick={pullOnTap}
            onBack={putBack}
          />
        </div>
      </main>

      {flashKey > 0 ? <div key={flashKey} className="flash-burst" aria-hidden="true" /> : null}
    </div>
  );
}
