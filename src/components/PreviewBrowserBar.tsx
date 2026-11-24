/** Positions and SVG assets are taken from Pen's nQGD5 component. */
export function PreviewBrowserBar({ onClose }: { onClose: () => void }) {
  return <div className="article-preview-browser">
    <div className="preview-window-dots"><button type="button" className="preview-close" aria-label="关闭文章预览" onClick={onClose}><img src="/assets/shelf/browser-close.svg" alt="" /></button><span /><span /></div>
    <span className="preview-browser-tools" aria-hidden="true"><img src="/assets/shelf/browser-panel-left.svg" alt="" /><img src="/assets/shelf/browser-chevron-down.svg" alt="" /></span><span className="preview-browser-arrows" aria-hidden="true"><img src="/assets/shelf/browser-chevron-left.svg" alt="" /><img src="/assets/shelf/browser-chevron-right.svg" alt="" /></span>
    <span className="preview-address">vibedesignlab.xyz</span>
  </div>;
}
