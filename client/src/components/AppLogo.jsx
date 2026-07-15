import hawkIcon from '../assets/hawk-icon.png';

export default function AppLogo({ compact = false }) {
  return (
    <div className={`brand-logo ${compact ? 'brand-logo-compact' : 'brand-logo-full'}`}>
      <img
        className="brand-logo-mark"
        src={hawkIcon}
        alt="SOU Raiders logo"
      />
      {!compact && (
        <div className="brand-logo-copy">
          <span className="brand-logo-kicker">SOU Raiders</span>
          <span className="brand-logo-title">Sports Trivia</span>
        </div>
      )}
    </div>
  );
}