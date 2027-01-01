import { useEffect, useState } from 'react';
import { clock, follow, within } from './clock';

// Which of a beat's steps the clock is on
export function useStep(id, count) {
  const [step, setStep] = useState(0);
  useEffect(() => follow(() => setStep(Math.min(count - 1, Math.floor(within(id) * count)))), [id, count]);
  return step;
}

// Which beat is on now: changes halfway between two beats
export function useBeat() {
  const [id, setId] = useState('');
  useEffect(() => follow(() => setId(clock.beats.find((b) => clock.y < b.out)?.id ?? '')), []);
  return id;
}
