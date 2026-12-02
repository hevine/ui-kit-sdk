/**
 * 音频播放器
 * ============================================================
 * 玻璃质感音频播放器：替代浏览器原生 <audio controls> 的黑色控件条。
 * 播放键 / 进度滑块 / 音量 / 倍速全部使用本组件库，配色随语种主题换肤；
 * 同时注册进全局播放协调器，开播即停掉其它媒体，避免多路同时出声。
 */
import { useCallback, useEffect, useId, useRef, useState } from 'react';
import { Select, type SelectOption } from './Select';
import { Slider } from './Slider';
import { claimMediaPlayback, registerMediaPlayer } from '../player/mediaCoordinator';

const PLAY_RATES: SelectOption[] = [
  { value: '0.5', label: '0.5×' },
  { value: '0.75', label: '0.75×' },
  { value: '1', label: '1×' },
  { value: '1.25', label: '1.25×' },
  { value: '1.5', label: '1.5×' },
  { value: '2', label: '2×' },
];

function PlayGlyph({ playing }: { playing: boolean }) {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden>
      {playing ? (
        <>
          <rect x="7" y="5.5" width="3.6" height="13" rx="1.3" fill="currentColor" />
          <rect x="13.4" y="5.5" width="3.6" height="13" rx="1.3" fill="currentColor" />
        </>
      ) : (
        <path d="M8 5.8c0-.62.68-1 1.2-.66l9.1 5.55c.5.3.5 1.02 0 1.32L9.2 17.56c-.52.34-1.2-.04-1.2-.66z" fill="currentColor" />
      )}
    </svg>
  );
}

function VolumeGlyph({ muted }: { muted: boolean }) {
  return (
    <svg width="17" height="17" viewBox="0 0 24 24" fill="none" aria-hidden>
      <path d="M4.5 9.2h3.1l4.3-3.5c.44-.36 1.1-.05 1.1.53v12.54c0 .58-.66.89-1.1.53l-4.3-3.5H4.5c-.55 0-1-.45-1-1v-4.6c0-.55.45-1 1-1z" fill="currentColor" />
      {muted ? (
        <path d="M16 9.5l4.4 5.2M20.4 9.5L16 14.7" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
      ) : (
        <>
          <path d="M16 9c1.7 1.4 1.7 4.6 0 6" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
          <path d="M18.6 6.8c2.9 2.6 2.9 7.8 0 10.4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" opacity="0.7" />
        </>
      )}
    </svg>
  );
}

function fmtTime(seconds: number): string {
  if (!Number.isFinite(seconds) || seconds < 0) return '0:00';
  const total = Math.floor(seconds);
  return `${Math.floor(total / 60)}:${`${total % 60}`.padStart(2, '0')}`;
}

export interface AudioPlayerProps {
  /** 音频地址（录音 blob URL / 服务端音频均可） */
  src: string;
  /** 无障碍标签，显示在播放器左侧 */
  label?: string;
  className?: string;
}

export function AudioPlayer({ src, label = '录音回放', className = '' }: AudioPlayerProps) {
  const audioRef = useRef<HTMLAudioElement>(null);
  const [playing, setPlaying] = useState(false);
  const [current, setCurrent] = useState(0);
  const [duration, setDuration] = useState(0);
  const [muted, setMuted] = useState(false);
  const [rate, setRate] = useState('1');
  const mediaId = `audio-${useId().replace(/:/g, '')}`;
  const loadedSrcRef = useRef<string | null>(null);

  const stop = useCallback(() => {
    audioRef.current?.pause();
  }, []);

  useEffect(() => registerMediaPlayer(mediaId, { stop }), [mediaId, stop]);

  const toggle = () => {
    const audio = audioRef.current;
    if (!audio) return;
    if (audio.paused) {
      claimMediaPlayback(mediaId);
      void audio.play().catch(() => setPlaying(false));
    } else {
      audio.pause();
    }
  };

  const seek = (value: number) => {
    const audio = audioRef.current;
    if (!audio) return;
    audio.currentTime = value;
    setCurrent(value);
  };

  const changeRate = (value: string) => {
    setRate(value);
    if (audioRef.current) audioRef.current.playbackRate = Number(value);
  };

  const toggleMute = () => {
    const audio = audioRef.current;
    if (!audio) return;
    audio.muted = !audio.muted;
    setMuted(audio.muted);
  };

  return (
    <div className={`ui-audio-player ${className}`} role="group" aria-label={label}>
      <audio
        ref={audioRef}
        src={src}
        preload="metadata"
        onPlay={() => setPlaying(true)}
        onPause={() => setPlaying(false)}
        onEnded={() => {
          setPlaying(false);
          setCurrent(0);
          if (audioRef.current) audioRef.current.currentTime = 0;
        }}
        onLoadedMetadata={(event) => {
          // 新录音就绪时复位上一轮的进度/倍速；放在这里而不是 effect 里，
          // 避免 metadata 事件先于 effect 触发时把刚读到的时长清成 0。
          if (loadedSrcRef.current !== src) {
            loadedSrcRef.current = src;
            setPlaying(false);
            setCurrent(0);
            setRate('1');
            if (audioRef.current) audioRef.current.playbackRate = 1;
          }
          const value = event.currentTarget.duration;
          setDuration(Number.isFinite(value) ? value : 0);
        }}
        onTimeUpdate={(event) => {
          const audio = event.currentTarget;
          setCurrent(audio.currentTime);
          // MediaRecorder 生成的 blob 初始 duration 可能是 Infinity，播起来后才拿到真实值
          if (Number.isFinite(audio.duration) && audio.duration > 0) setDuration(audio.duration);
        }}
      />
      <button
        type="button"
        className={`ui-audio-btn primary${playing ? ' playing' : ''}`}
        onClick={toggle}
        aria-label={playing ? '暂停回放' : '播放录音'}
        title={playing ? '暂停' : '播放'}
      >
        <PlayGlyph playing={playing} />
      </button>
      <span className="ui-audio-time">{fmtTime(current)} / {fmtTime(duration)}</span>
      <Slider
        value={Math.min(current, duration || current)}
        onChange={seek}
        min={0}
        max={duration || 1}
        step={0.1}
        disabled={!duration}
        ariaLabel="回放进度"
        className="ui-audio-progress"
      />
      <button
        type="button"
        className={`ui-audio-btn${muted ? ' muted' : ''}`}
        onClick={toggleMute}
        aria-label={muted ? '取消静音' : '静音'}
        title={muted ? '取消静音' : '静音'}
      >
        <VolumeGlyph muted={muted} />
      </button>
      {/* 不贴合按钮宽度：按钮只有 70 多像素，菜单跟着变窄会把「0.75×」截成一个字头。
          右对齐挂在播放器右端，菜单向左展开。 */}
      <Select
        value={rate}
        onChange={changeRate}
        options={PLAY_RATES}
        ariaLabel="回放倍速"
        size="sm"
        align="end"
        className="ui-audio-rate"
      />
    </div>
  );
}
