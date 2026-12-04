import { createSurface } from '@flyingrobots/bijou';
import { describe, expect, it } from 'vitest';
import { createGradient, gradientSurface, tween as motion } from './index.js';

describe('property motion', () => {
  it('eases numeric properties and reverses on the repeat', () => {
    const tween = motion.to([{ scale: 1, x: 0 }], {
      props: { scale: 0.25, x: 12 }, duration: 1, ease: 'power1.inOut', repeat: 1, yoyo: true,
    });
    expect(tween.sample(0.25, 0, 'x')).toBe(1.5);
    expect(tween.sample(1, 0, 'scale')).toBe(0.25);
    expect(tween.sample(1.75, 0, 'x')).toBe(1.5);
    expect(tween.sample(2, 0, 'scale')).toBe(1);
  });

  it('starts at the grid center and spreads the configured amount to the corners', () => {
    const tween = motion.to(Array.from({ length: 9 }, () => ({ x: 0 })), {
      props: { x: 10 }, duration: 1, ease: 'linear',
      stagger: { grid: [3, 3], from: 'center', amount: 1 },
    });
    expect(tween.sample(0.5, 4, 'x')).toBe(5);
    expect(tween.sample(0.5, 0, 'x')).toBe(0);
    expect(tween.sample(1.5, 0, 'x')).toBe(5);
    expect(tween.duration).toBe(2);
    tween.revert();
    expect(tween.sample(2, 4, 'x')).toBe(0);
  });

  it('holds during the repeat delay and supports continuous repeats', () => {
    const tween = motion.to([{ x: 0 }], {
      props: { x: 8 }, duration: 1, ease: 'linear', repeat: -1, repeatDelay: 0.5, yoyo: true,
    });
    expect(tween.sample(1.25, 0, 'x')).toBe(8);
    expect(tween.sample(2, 0, 'x')).toBe(4);
    expect(tween.sample(3.5, 0, 'x')).toBe(4);
    expect(tween.duration).toBe(Infinity);
  });
});

describe('Surface gradients', () => {
  it('fits the gradient to the visible Braille columns inside a padded specimen', () => {
    const gradient = createGradient([{ pos: 0, color: [0, 0, 0] }, { pos: 1, color: [240, 120, 60] }]);
    const source = createSurface(100, 2);
    source.fill({ char: '⠿', empty: false }, 12, 0, 9, 1);
    source.set(99, 1, { char: '⠀', empty: false });
    const painted = gradientSurface(source, gradient, { fit: 'ink' });
    expect(painted.get(12, 0).fg).toBe('#000000');
    expect(painted.get(16, 0).fg).toBe('#783c1e');
    expect(painted.get(20, 0).fg).toBe('#f0783c');
    expect(painted.get(99, 1).fg).toBeUndefined();
  });

  it('moves color across ink without changing the Braille mask or the original Surface', () => {
    const gradient = createGradient([{ pos: 0, color: [0, 0, 0] }, { pos: 1, color: [200, 100, 50] }]);
    const source = createSurface(3, 1);
    source.set(0, 0, { char: '⠁', bg: '#101010', modifiers: ['bold'], empty: false });
    source.set(2, 0, { char: '⠞', empty: false });
    const sweep = motion.to([{ offset: 0 }], { props: { offset: 1 }, duration: 1, ease: 'linear' });
    const colored = gradientSurface(source, gradient, { offset: sweep.sample(0.5, 0, 'offset') });
    expect(gradient.sample(0.5)).toEqual([100, 50, 25]);
    expect(colored.get(0, 0)).toMatchObject({ char: '⠁', fg: '#643219', bg: '#101010', modifiers: ['bold'] });
    expect(colored.get(1, 0)).toEqual(source.get(1, 0));
    expect(colored.get(2, 0)).toMatchObject({ char: '⠞', fg: '#c86432' });
    expect(source.get(0, 0).fg).toBeUndefined();
    expect(gradientSurface(source, gradient, { offset: -0.5, wrap: true }).get(0, 0).fg).toBe('#643219');
  });
});
