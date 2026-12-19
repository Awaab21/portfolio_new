'use client';
import { useEffect } from 'react';
import { startInk } from '@/lib/inkEngine';

// Starts the pen/scroll engine after hydration and cleans it up on unmount.
export default function InkEngine() {
  useEffect(() => startInk(), []);
  return null;
}
