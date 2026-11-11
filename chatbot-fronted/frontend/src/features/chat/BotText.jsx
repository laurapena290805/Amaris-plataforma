import React, { useEffect, useRef, useState } from 'react';
import { prefersReducedMotion } from '../../utils/motion';

const animatedKeys = new Set();

export const BotText = ({ text, animKey, animate, onTick }) => {
  const shouldAnimate = useRef(!!animate && !animatedKeys.has(animKey) && !prefersReducedMotion());
  const [shown, setShown] = useState(shouldAnimate.current ? 0 : text.length);

  useEffect(() => {
    if (!shouldAnimate.current) return undefined;
    let i = 0;
    const step = Math.max(2, Math.ceil(text.length / 100));
    const id = setInterval(() => {
      i = Math.min(i + step, text.length);
      setShown(i);
      if (onTick) onTick();
      if (i >= text.length) clearInterval(id);
    }, 20);
    return () => { clearInterval(id); animatedKeys.add(animKey); };
  }, []);

  return <>{shouldAnimate.current ? text.slice(0, shown) : text}</>;
};