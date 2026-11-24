import { socialLinks } from '../content';
import { useCopyWechat } from './WechatFeedback';
import './HeroSocialLinks.css';


export function HeroSocialLinks() {
  const copyWechat = useCopyWechat();
  return <nav className="hero-social" aria-label="社交主页">
    {socialLinks.map((link, index) => {
      const defaultImage = ['WhaVL', 'ZE6nS', 'vnsMl', 'buVhc'][index];
      const hoverImage = ['lBpnB', 'c7zQqi', 'JCvrn', 'r6OUR'][index];
      const icon = <>
        <img className="hero-social-art hero-social-art-default" src={`/assets/hero-social/${defaultImage}.webp`} width="60" height="60" alt="" draggable={false} />
        <img className="hero-social-art hero-social-art-hover" src={`/assets/hero-social/${hoverImage}.webp`} width="60" height="60" alt="" draggable={false} />
      </>;
      return <div className="hero-social-item" key={link.label}>
        {link.href
          ? <a className="hero-social-button" href={link.href} target="_blank" rel="noopener noreferrer" aria-label={`${link.label}主页（新窗口）`}>{icon}</a>
          : <button className="hero-social-button" type="button" onClick={copyWechat} aria-label="微信，复制微信号">{icon}</button>}
      </div>;
    })}
  </nav>;
}
