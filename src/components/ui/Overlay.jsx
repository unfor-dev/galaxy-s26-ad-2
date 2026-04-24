import { ULTRA_COLORS } from '../../config/colors.js';
import { SamsungLogo } from './SamsungLogo.jsx';

export function Overlay({ activeColorIdx, onColorChange, uiVisible }) {
  return (
    <div className={`overlay ${uiVisible ? 'ov--in' : 'ov--out'}`}>
      <header className="ov__top">
        <SamsungLogo width={70} color="#161232" />
        <h1 className="ov__headline">Galaxy S26 Ultra</h1>
        <div className="ov__ai">
          <span className="ov__ai-text">
            Galaxy <span className="ov__ai-grad">AI</span>
          </span>
          <img
            src="https://live-chat-static.sprinklr.com/prod-124-8805/icons/Spinnerlogo.gif"
            alt="Galaxy AI"
            className="ov__ai-icon"
            style={{ width: 20, height: 20, objectFit: 'contain' }}
          />
        </div>
      </header>

      <footer className="ov__bottom">
        <div className="ov__colors">
          {ULTRA_COLORS.map((c, i) => (
            <button
              key={c.key}
              className={`cdot ${i === activeColorIdx ? 'cdot--on' : ''}`}
              style={{ '--c': c.buttonColor }}
              onClick={(e) => { e.stopPropagation(); onColorChange(i); }}
              title={c.displayName}
              aria-label={c.displayName}
            />
          ))}
        </div>
        <a
          className="ov__cta"
          href="https://www.samsung.com/uz_ru/smartphones/galaxy-s26-ultra/"
          target="_blank"
          rel="noopener noreferrer"
          onClick={(e) => e.stopPropagation()}
        >
          Buy now
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M5 12h14M12 5l7 7-7 7"/></svg>
        </a>
      </footer>
    </div>
  );
}
