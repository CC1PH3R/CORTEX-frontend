const Logo = ({ collapsed = false, theme = 'admin' }) => {
  // Theme-specific text colors
  const themeColors = {
    admin: 'text-orange-600',
    super: 'text-green-600'
  };

  const accentColor = themeColors[theme];

  return (
    <div className="flex items-center gap-3 p-4">
      <img
        src="/parrot.svg"
        alt="cortex logo"
        className={`transition-all duration-300 ${collapsed ? 'w-6 h-6' : 'w-8 h-8'}`}
      />
      {!collapsed && (
        <div className="flex flex-col">
          <span className={`font-semibold text-sm ${accentColor}`}>Cortex Auto Bill</span>
          <span className="text-gray-500 text-xs">Mukima Network Solutions</span>
        </div>
      )}
    </div>
  );
};

export default Logo;