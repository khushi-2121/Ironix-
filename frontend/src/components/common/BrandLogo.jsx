import officialLogo from '../../assets/ironix-logo.png';
import officialSymbol from '../../assets/ironix-symbol.png';

/**
 * Renders the exact official IRONIX TECHNOLOGY logo without redesign,
 * proportion distortion, or color modification.
 * On dark Midnight Navy surfaces (variant="light-text"), places the official
 * logo inside a crisp white badge so the original dark wordmark remains legible.
 */
const BrandLogo = ({ variant = 'dark-text', symbol = false, className = 'h-11 w-auto' }) => {
  if (symbol) {
    return (
      <img
        src={officialSymbol}
        alt="IRONIX TECHNOLOGY Symbol"
        className={`object-contain select-none ${className}`}
        draggable="false"
      />
    );
  }

  const imgEl = (
    <img
      src={officialLogo}
      alt="IRONIX TECHNOLOGY Official Logo"
      className={`object-contain select-none ${className}`}
      draggable="false"
    />
  );

  if (variant === 'light-text') {
    return (
      <span className="inline-flex items-center bg-white px-3.5 py-2 rounded-2xl shadow-cyan-sm border border-brand-ice/60">
        {imgEl}
      </span>
    );
  }

  return imgEl;
};

export default BrandLogo;
