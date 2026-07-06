type LogoTheme = 'admin' | 'super';

interface LogoProps {
  collapsed?: boolean;
  theme?: LogoTheme;
}

const Logo = ({ collapsed = false, theme = 'admin' }: LogoProps) => {
  // Theme-specific text colors
  const themeColors: Record<LogoTheme, string> = {
    admin: 'text-white font-semibold',
    super: 'text-white font-semibold'
  };

  const accentColor = themeColors[theme];

  return (
    <div className="flex items-center gap-3 p-4">
      <img
        src="/cortex_logo.jpg"
        alt="cortex logo"
        className={`transition-all duration-300 ${collapsed ? 'w-6 h-6' : 'w-8 h-8'}`}
      />
      {!collapsed && (
        <div className="flex flex-col">
          <span className={`font-semibold text-sm ${accentColor}`}>Cortex AutoBill</span>
          <span className="text-white/70 text-xs">Indie Tinkerer Solutions</span>
        </div>
      )}
    </div>
  );
};

export default Logo;