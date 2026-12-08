'use client';
import { useEffect, useRef, useState } from 'react';
import { parseExamples, type ExamplesSnapshot, type VideoExample } from '@/lib/video-examples/types';
import { requestJson, RequestError } from '@/lib/errors/client';
import styles from './video-examples.module.css';
import home from './dashboard-home.module.css';
import { DashboardArt, CreditArtwork, type DashboardArtKind } from './dashboard-art';
import { accountDisplayName, accountEmailName } from './workspace-greeting';
import { dashboardRecent, type DashboardHistoryStatus } from '@/lib/history/dashboard';
import type { RecentVideo } from '@/lib/history/recent';
import type { CreditSnapshot } from '@/lib/credits/types';
import type { StudioTab } from '@/lib/affiliate/location';
const shortcuts: { title: string; description: string; icon: string; art: DashboardArtKind; tab?: StudioTab }[] = [
  { title: 'Create Video', description: 'Turn your ideas into engaging videos.', icon: '▣', art: 'video', tab: 'video' },
  { title: 'Affiliate Products', description: 'Find products for your next video.', icon: '◇', art: 'affiliate', tab: 'affiliate' },
  { title: 'Hook & Prompt', description: 'Catchy hooks and ready-to-use prompts.', icon: '▤', art: 'prompt', tab: 'hooks-prompts' },
  { title: 'Video Ideas', description: 'Find inspiration for your next creation.', icon: '✧', art: 'ideas' },
];
const formatExpiry = (value: string) => new Date(value).toLocaleString('en-MY', { timeZone: 'Asia/Kuala_Lumpur', day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' });
export type DashboardPanelProps = {
  accountEmail?: string; accountName?: string; credits?: CreditSnapshot;
  history?: RecentVideo[]; historyStatus?: DashboardHistoryStatus;
  onNavigate?: (tab: StudioTab) => void; onCredits?: () => void; onTopUp?: () => void;
  onHistory?: (id: string | null) => void;
};
export function ExamplePlayer({ example, playing, onPlay, onStop }: { example: VideoExample; playing: boolean; onPlay:()=>void; onStop:()=>void }) {
  const [thumbnailFailed,setThumbnailFailed] = useState(false);
  return <div>
    <div className={styles.frame}>
      {playing ? <iframe title={`${example.title} — YouTube video`} src={`https://www.youtube-nocookie.com/embed/${example.videoId}?autoplay=1&playsinline=1&rel=0`} allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowFullScreen referrerPolicy="strict-origin-when-cross-origin"/> :
        <button type="button" className={styles.poster} onClick={onPlay} aria-label={`Play ${example.title}`}>
          {!thumbnailFailed && <img src={`https://i.ytimg.com/vi/${example.videoId}/hqdefault.jpg`} alt="" loading="lazy" decoding="async" referrerPolicy="no-referrer" onError={()=>setThumbnailFailed(true)}/>}
          <span className={styles.play} aria-hidden="true">▶</span><span className={styles.posterTitle}>{example.title}</span>
        </button>}
    </div>
    {playing && <div className={styles.playerActions}><button type="button" onClick={onStop}>Close video</button><a href={`https://www.youtube.com/watch?v=${example.videoId}`} target="_blank" rel="noopener noreferrer">Watch on YouTube ↗</a></div>}
  </div>;
}
export function DashboardPanel({ accountEmail = '', accountName = '', credits = { status: 'unavailable' }, history = [], historyStatus = 'loading', onNavigate, onCredits, onTopUp, onHistory }: DashboardPanelProps = {}) {
  const ideas = useRef<HTMLElement>(null);
  const name = accountEmailName(accountEmail) || accountDisplayName(accountName);
  const recent = dashboardRecent(history, Date.now());
  const navigate = (tab: StudioTab) => {
    if (onNavigate) onNavigate(tab);
    else window.location.assign(tab === 'video' ? '/studio' : `/studio?tab=${tab}`);
  };
  const [snapshot,setSnapshot] = useState<ExamplesSnapshot|null>(null), [loading,setLoading] = useState(true), [message,setMessage] = useState('');
  const [playing,setPlaying] = useState<string|null>(null), [attempt,setAttempt] = useState(0);
  useEffect(()=>{
    const controller=new AbortController();setLoading(true);setMessage('');setSnapshot(null);setPlaying(null);
    requestJson('/api/video-examples',{signal:controller.signal}).then(data=>{if(!controller.signal.aborted)setSnapshot(parseExamples(data));}).catch(e=>{
      if(controller.signal.aborted)return;
      if(e instanceof RequestError && e.status===401)window.location.assign('/login');
      else setMessage('Video ideas could not be loaded. Please try again.');
    }).finally(()=>{if(!controller.signal.aborted)setLoading(false);});
    return ()=>controller.abort();
  },[attempt]);
  return <section className={home.home} aria-labelledby="dashboard-title">
    <header className={home.welcome}>
      <div><h1 id="dashboard-title">Welcome back{name ? `, ${name}` : ''}</h1><p>What content would you like to create today?</p></div>
      <button type="button" className="primary small" onClick={() => navigate('video')}>＋ Create Video</button>
    </header>
    <section className={home.balanceCard} aria-labelledby="dashboard-credit-title">
      <CreditArtwork/>
      <div className={home.balanceDetails}><h2 id="dashboard-credit-title">Credit Balance</h2>
        {credits.status === 'ready' ? <p className={home.balanceAmount} aria-live="polite">{credits.balance}<span>credits available</span></p> : <p className={home.unavailable}>Balance unavailable</p>}
      </div>
      <div className={home.balanceActions}><button type="button" className="secondary" onClick={onCredits}>Credits</button><button type="button" className="primary small" onClick={onTopUp}>＋ Top Up</button></div>
    </section>
    <nav className={home.shortcuts} aria-label="Dashboard shortcuts">
      {shortcuts.map(shortcut => <button type="button" key={shortcut.art} className={home.shortcut} onClick={() => shortcut.tab ? navigate(shortcut.tab) : ideas.current?.scrollIntoView({ block: 'start' })}>
        <span className={home.shortcutIcon} aria-hidden="true">{shortcut.icon}</span><strong>{shortcut.title}</strong><small>{shortcut.description}</small><DashboardArt kind={shortcut.art}/>
      </button>)}
    </nav>
    <section className={home.history} aria-labelledby="dashboard-history-title">
      <div className={home.sectionHeading}><h2 id="dashboard-history-title">Recent History</h2><button type="button" className={home.textButton} onClick={() => onHistory?.(null)}>View all →</button></div>
      {historyStatus === 'unavailable' && <p className={home.historyState} role="status">History could not be refreshed. Available videos are shown below.</p>}
      {recent.length > 0 ? <ul className={home.historyList}>{recent.map(item => <li key={item.id} className={home.historyRow}>
        <span className={home.historyPoster} aria-hidden="true">▷</span>
        <div className={home.historyDetails}><strong>{item.prompt}</strong><p>{item.orientation === 'portrait' ? '9:16' : '16:9'} · {item.resolution}p · 15 seconds</p><p>Expires {formatExpiry(item.generation.expiresAt)}</p></div>
        <button type="button" className="secondary" aria-label={`Preview and download: ${item.prompt.slice(0, 80)}`} onClick={() => onHistory?.(item.id)}>Preview &amp; download</button>
      </li>)}</ul> : historyStatus === 'loading' ? <p className={home.historyState} role="status">Loading recent videos…</p> : <p className={home.historyState}>{historyStatus === 'unavailable' ? 'Your saved history will appear when the connection is restored.' : 'No completed videos available yet. Create your first video to get started.'}</p>}
    </section>
    <section ref={ideas} id="dashboard-video-ideas" className={home.ideas} aria-labelledby="dashboard-ideas-title">
    <header className={home.ideasHeading}><div><h2 id="dashboard-ideas-title">Video Ideas</h2><p>Find inspiration for your next video.</p></div><button type="button" className="secondary" disabled={loading} onClick={() => setAttempt(n => n + 1)}>Refresh ideas</button></header>
    {snapshot?.admin && <a className={styles.adminLink} href="/admin/video-examples">Manage Video Examples →</a>}
    {loading ? <p role="status">Loading video ideas…</p> : message ? <p className="notice" role="alert">{message}</p> : snapshot?.examples.length === 0 ? <div className={styles.empty}><h2>Video ideas are on the way</h2><p>You can start creating your own video now.</p></div> : <div className={`${styles.grid} ${home.ideasGrid}`}>{snapshot?.examples.map(example=><article key={example.id} className={styles.card}>
      <ExamplePlayer example={example} playing={playing===example.id} onPlay={()=>setPlaying(example.id)} onStop={()=>setPlaying(null)}/>
      <div className={styles.caption}><h2>{example.title}</h2>{example.description && <p>{example.description}</p>}</div>
    </article>)}</div>}
    <div className={styles.cta}><p>Ready to bring your idea to life?</p><a className="primary" href="/studio" onClick={onNavigate ? e => { e.preventDefault(); navigate('video'); } : undefined}><span aria-hidden="true">▣ </span>Create Video</a><small>Examples are for inspiration. Results depend on your prompt and reference images.</small></div>
    </section>
  </section>;
}
