export default function AppLogo({ size = 'md', showText = true, subtitle, style, className = '' }) {
  const pixels = typeof size === 'number' ? size : size === 'sm' ? 28 : size === 'lg' ? 44 : 36;
  return (
    <div className={'app-brand-logo ' + className} style={style}>
      <img width={pixels} height={pixels} src="/optiwork.svg" alt={showText ? '' : 'OptiWork'} />
      {showText && <div>
        <strong style={{ fontSize: pixels >= 36 ? 23 : 20 }}>OptiWork</strong>
        {subtitle && <small>{subtitle}</small>}
      </div>}
    </div>
  );
}
