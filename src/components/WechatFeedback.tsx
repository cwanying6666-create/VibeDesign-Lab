import { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import type { ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { wechatAccount } from '../content';
import './WechatFeedback.css';

const CopyWechatContext = createContext<() => Promise<void>>(async () => {});
export const useCopyWechat = () => useContext(CopyWechatContext);

export function WechatFeedbackProvider({ children }: { children: ReactNode }) {
  const [notice, setNotice] = useState<{ copied: boolean; sequence: number } | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const sequence = useRef(0);
  const mounted = useRef(true);
  useEffect(() => {
    mounted.current = true;
    return () => { mounted.current = false; clearTimeout(timer.current); };
  }, []);
  const copy = useCallback(async () => {
    const request = ++sequence.current;
    let copied = false;
    try { await navigator.clipboard.writeText(wechatAccount); copied = true; } catch { /* Keep the account visible for manual copying. */ }
    if (!mounted.current || request !== sequence.current) return;
    clearTimeout(timer.current);
    setNotice({ copied, sequence: request });
    timer.current = setTimeout(() => setNotice(null), 3000);
  }, []);
  return <CopyWechatContext.Provider value={copy}>
    {children}
    {createPortal(<div className="wechat-feedback-host" role="status" aria-live="polite" aria-atomic="true">
      {notice && <div className="wechat-feedback" key={notice.sequence}>
        <div className="wechat-feedback-pill" />
        <img className="wechat-feedback-avatar" src="/assets/wechat-toast/IcmVL.webp" alt="" />
        <div className="wechat-feedback-copy">
          <p className="wechat-feedback-account">{wechatAccount}</p>
          <p className="wechat-feedback-description">{notice.copied ? '微信号已复制，请打开微信添加。' : '自动复制失败，请手动复制微信号。'}</p>
        </div>
      </div>}
    </div>, document.body)}
  </CopyWechatContext.Provider>;
}
