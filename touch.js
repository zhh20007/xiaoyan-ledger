// Safari may ignore viewport limits. Only intercept multi-touch gestures.
const stopZoom = (e) => {
  if (e.cancelable) e.preventDefault();
};
for (const event of ["gesturestart", "gesturechange", "gestureend"])
  document.addEventListener(event, stopZoom, { capture: true, passive: false });
for (const event of ["touchstart", "touchmove"])
  document.addEventListener(
    event,
    (e) => {
      if (e.touches.length > 1) stopZoom(e);
    },
    { capture: true, passive: false },
  );
