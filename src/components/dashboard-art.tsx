'use client';
import { useEffect, useRef, useState } from 'react';
import styles from './dashboard-home.module.css';
export type DashboardArtKind = 'video' | 'affiliate' | 'prompt' | 'ideas';
/** Original inline artwork. Animation runs only while visible; no remote assets. */
export function DashboardArt({ kind }: { kind: DashboardArtKind }) {
  const ref = useRef<SVGSVGElement>(null);
  const [running, setRunning] = useState(false);
  useEffect(() => {
    let inView = false;
    const update = () => setRunning(inView && document.visibilityState !== 'hidden');
    const observer = typeof IntersectionObserver === 'undefined' ? null : new IntersectionObserver(entries => {
      inView = entries.some(entry => entry.isIntersecting); update();
    });
    if (observer && ref.current) observer.observe(ref.current);
    else { inView = true; update(); }
    document.addEventListener('visibilitychange', update);
    return () => { observer?.disconnect(); document.removeEventListener('visibilitychange', update); };
  }, []);
  return <svg ref={ref} className={styles.art} data-running={running} viewBox="0 0 160 140" aria-hidden="true" focusable="false">
    <ellipse cx="86" cy="128" rx="49" ry="5" fill="#00d2c8" opacity=".12"/>
    <g className={styles.character}>
      <path d="M63 104h18v23H63zm23 0h18v23H86z" fill="#172c38"/><path d="M61 123h21v7H58v-4zm25 0h20l5 7H86z" fill="#6c8691"/>
      <path d="M57 79h49l8 33H51z" fill="#00bdb3"/><path d="M64 82h36l5 28H60z" fill="#00d2c8"/>
      <path d="M55 83l-9 18 11 5 10-19m35-3 13 14-9 9-13-19" fill="#f0bb93"/>
      <rect x="56" y="30" width="53" height="49" rx="17" fill="#f0bb93"/>
      <path d="M52 52V32l10-13 10 4 10-9 8 8 15-2 9 16-3 22-8-14-9-10-10 10-12-4-11 15z" fill="#27303b"/>
      <path d="M62 31l11-5 8 3-13 5z" fill="#46505a"/><path d="M68 54h5v8h-5zm25 0h5v8h-5z" fill="#17232e"/>
      <path d="M78 67q7 7 14-1" fill="none" stroke="#9d594e" strokeWidth="3" strokeLinecap="round"/>
      <path d="M77 88h12q9 0 7 7-1 5-7 5l8 9H86l-8-11h7q5 0 4-3h-8v14H73V88z" fill="#e4ffff"/>
    </g>
    {kind === 'video' && <g><path d="M35 94l-13 34m13-34 14 34m-14-34v36" stroke="#6c8691" strokeWidth="4"/><rect x="15" y="58" width="46" height="36" rx="5" fill="#243d49"/><rect x="20" y="63" width="33" height="25" rx="3" fill="#10232e"/><circle cx="37" cy="76" r="11" fill="#00d2c8"/><circle cx="37" cy="76" r="6" fill="#092630"/><path d="M61 65l12-6v33L61 84" fill="#405a65"/><circle className={styles.pulse} cx="24" cy="67" r="3" fill="#ff7d89"/></g>}
    {kind === 'affiliate' && <g className={styles.prop}><path d="M107 85h39v37h-39z" fill="#00a69d"/><path d="M116 86v-7a10 10 0 0 1 20 0v7" fill="none" stroke="#91fff4" strokeWidth="3"/><path d="M120 99h14m-7-6v15" stroke="#d6fffb" strokeWidth="3"/><path d="M16 101h36v24H16z" fill="#bb9874"/><path d="M30 101h8v24h-8z" fill="#f1cfa4"/></g>}
    {kind === 'prompt' && <g><path d="M32 96h85l-9 28H42z" fill="#354d5a"/><path d="M25 123h98v6H25z" fill="#6c8691"/><path d="M74 106h13l-8 10h10" fill="none" stroke="#c7fffa" strokeWidth="3"/><g className={styles.prop}><path d="M9 26h41v25H32l-9 8v-8H9z" fill="#a1fff4"/><path d="M17 34h25m-25 8h17" stroke="#17616a" strokeWidth="3"/><path d="M115 46h38v25h-15l-7 8v-8h-16z" fill="#00d2c8"/><path d="M122 54h22m-22 8h15" stroke="#0b5157" strokeWidth="3"/></g></g>}
    {kind === 'ideas' && <g><g className={styles.prop}><path d="M23 38a14 14 0 1 1 22 11l-3 8H28l-3-8z" fill="#d4fff0"/><path d="M28 61h14m-12 5h10" stroke="#00d2c8" strokeWidth="4"/><path d="M35 10V4M12 22l-5-4m50 4 5-4M11 43H4m54 0h7" stroke="#00d2c8" strokeWidth="3"/></g><g transform="rotate(12 127 107)"><rect x="107" y="85" width="42" height="41" rx="3" fill="#35525f"/><path d="M120 96l18 10-18 10z" fill="#a3fff3"/><path d="M111 90h4m-4 10h4m-4 10h4m26-20h4m-4 10h4m-4 10h4" stroke="#90acb6" strokeWidth="3"/></g></g>}
    <g className={styles.sparkle} fill="#00d2c8"><path d="M129 20l2 6 6 2-6 2-2 6-2-6-6-2 6-2z"/><path d="M16 73l1 4 4 1-4 1-1 4-1-4-4-1 4-1z"/></g>
  </svg>;
}
export function CreditArtwork() {
  return <svg className={styles.coins} viewBox="0 0 160 100" aria-hidden="true" focusable="false"><g fill="#087d7d" stroke="#00d2c8" strokeWidth="2"><path d="M76 34h49v36c0 17-49 17-49 0z"/><ellipse cx="100.5" cy="34" rx="24.5" ry="11" fill="#39e4d3"/><path d="M76 46c8 13 41 13 49 0m-49 13c8 13 41 13 49 0"/><path d="M25 62h49v15c0 17-49 17-49 0z"/><ellipse cx="49.5" cy="62" rx="24.5" ry="11" fill="#39e4d3"/></g><path d="M95 30h11l-7 7h10M44 58h11l-7 7h10" fill="none" stroke="#046c73" strokeWidth="3"/><path d="M24 24v13m-6-6h12m117 23v13m-6-6h12" stroke="#00d2c8" strokeWidth="2"/></svg>;
}
