/**
 * 轻量全局播放协调器 —— 杜绝同屏两个媒体播放器实例互相串台。
 *
 * 背景（对应 HANDOVER-PLAYER.md 的 P0-1）：
 *   浏览器原生 speechSynthesis 是全局单例，两个组件各播各的会互相打断。
 *   SDK 的每个 MediaPlayer 已有独立 sessionId，内核层面不串台；但两个
 *   React 实例同时 play 仍会出现"两个都在响"的观感问题。这里在宿主层
 *   维护一个极小的注册表：任一实例播放前先广播 stop 给其他实例，保证
 *   同一时刻全局只有一个媒体播放器在出声。
 *
 * 设计约束：
 *   - 零第三方依赖（不引 zustand / howler 之类）；
 *   - 只协调"谁在播"，不碰 SDK 的解码 / 状态机；
 *   - 同级对外广播 activeId，方便 UI 显示"当前占用者"。
 */

/** 注册进协调器的最小句柄：只需要能被 stop。 */
export interface MediaControllable {
  stop: () => void;
}

type Listener = (activeId: string | null) => void;

/** 模块级单例注册表：全局只此一份，跨组件 / 跨路由共享。 */
const registry = new Map<string, MediaControllable>();
const listeners = new Set<Listener>();
let activeId: string | null = null;

/**
 * 朗读出声权（P0-5）：speechSynthesis 是全局单例，无法像媒体播放器那样按实例注册。
 * 这里登记所有「朗读源」的 stop 函数——useVoicePlayer 的每个实例、音色库试听等。
 * 媒体抢权时逐个调用，保证同一时刻不会 TTS 与媒体同时出声。
 */
const speechStops = new Set<() => void>();

function broadcast(): void {
  listeners.forEach((fn) => fn(activeId));
}

/** 注册一个朗读源；返回注销函数。Audio 仲裁统一走这里，不再各处手写 cancel。 */
export function registerSpeechStop(stop: () => void): () => void {
  speechStops.add(stop);
  return () => speechStops.delete(stop);
}

/** 停掉所有正在朗读的 TTS / 云端音频（媒体或讲解视频开播前调用）。 */
export function stopAllSpeech(): void {
  speechStops.forEach((stop) => stop());
  if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
    window.speechSynthesis.cancel();
  }
}

/** 朗读准备开播：停掉所有媒体播放器，让自己成为唯一音源。 */
export function claimSpeechPlayback(): void {
  registry.forEach((ctl) => ctl.stop());
  if (activeId !== null) {
    activeId = null;
    broadcast();
  }
}

/**
 * 注册一个播放器实例。返回注销函数，组件卸载时必须调用（StrictMode 下
 * effect 会 mount → unmount → mount，成对注册/注销才能保证不残留）。
 */
export function registerMediaPlayer(id: string, ctl: MediaControllable): () => void {
  registry.set(id, ctl);
  return () => {
    // 只有当前登记的实例才是自己注册的那个，避免 StrictMode 二次挂载误删
    if (registry.get(id) === ctl) {
      registry.delete(id);
      // P0-5：卸载即停。过去只删注册表不 stop，切 tab / 卸载后媒体仍会残留声音。
      ctl.stop();
    }
    if (activeId === id) {
      activeId = null;
      broadcast();
    }
  };
}

/**
 * 申请播放权：停掉除 selfId 外的所有实例，并把 selfId 记为当前占用者。
 * 每个实例的 play 按钮都必须先调它再 play。
 */
export function claimMediaPlayback(selfId: string): void {
  registry.forEach((ctl, id) => {
    if (id !== selfId) ctl.stop();
  });
  // P0-5：媒体开播时抢占全局出声权，停掉所有 TTS / 云端朗读
  stopAllSpeech();
  if (activeId !== selfId) {
    activeId = selfId;
    broadcast();
  }
}

/** 主动释放播放权（点停止时调用）。 */
export function releaseMediaPlayback(selfId: string): void {
  if (activeId === selfId) {
    activeId = null;
    broadcast();
  }
}

/** 当前占用播放权的实例 id；无则 null。 */
export function getActiveMediaId(): string | null {
  return activeId;
}

/** 订阅占用者变化，返回取消订阅函数。 */
export function subscribeActiveMedia(fn: Listener): () => void {
  listeners.add(fn);
  return () => listeners.delete(fn);
}
