import { Volume2, VolumeX } from 'lucide-react';
import type { SceneSoundtrack } from './useSceneSoundtrack';

export default function MusicToggle({soundtrack}: {soundtrack: SceneSoundtrack}) {
 const {enabled, unavailable, toggle}=soundtrack;
 const label=enabled?'Turn music off':'Turn music on';
 return <button type="button" className="music-toggle" aria-label={label} aria-pressed={enabled}
  title={unavailable?'Music could not start. Tap to retry.':label} onClick={toggle}>
  {enabled?<Volume2 size={18} strokeWidth={1.7}/>:<VolumeX size={18} strokeWidth={1.7}/>}
  <span>Music {enabled?'on':'off'}</span>
  {enabled&&<span className="music-bars" aria-hidden="true"><i/><i/><i/></span>}
 </button>;
}
