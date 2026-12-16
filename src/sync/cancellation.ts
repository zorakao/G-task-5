// Only cancellations explicitly owned by this application are expected.
export class SyncCancelledError extends Error {
 constructor(public readonly reason:'workspace-left'|'removed'|'cleared'='workspace-left'){super('同步已由應用程式取消');this.name='SyncCancelledError';}
}
export function throwIfCancelled(signal?:AbortSignal){if(signal?.aborted)throw signal.reason??new DOMException('非預期同步取消','AbortError');}
