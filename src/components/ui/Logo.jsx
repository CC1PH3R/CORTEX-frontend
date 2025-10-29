const Logo = ({ collapsed = false }) => {
  return (
    <div className="flex items-center gap-3 p-4">
      <img
        src="/parrot.svg"
        alt="cortex logo"
        className={`transition-all duration-300 ${collapsed ? 'w-6 h-6' : 'w-8 h-8'}`}
      />
      {!collapsed && (
        <div className="flex flex-col">
          <span className="text-gray-800 font-semibold text-sm">Cortex Auto Bill</span>
          <span className="text-gray-500 text-xs">Mukima Network Solutions</span>
        </div>
      )}
    </div>
  );
};

export default Logo;