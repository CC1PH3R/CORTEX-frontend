const StatusCard = ({ title, items, className = "", color = "blue", icon }: { title: string; items: { label: string; value: string | number }[]; className?: string; color?: string; icon?: React.ReactNode }) => {
  const colorClasses = {
    blue: {
      border: "border-l-blue-500",
      gradient: "from-blue-50 dark:from-slate-800 to-white dark:to-slate-800",
      iconBg: "bg-blue-100 dark:bg-blue-900/30",
      iconText: "text-blue-600 dark:text-blue-400",
      title: "text-blue-900 dark:text-blue-300"
    },
    green: {
      border: "border-l-green-500",
      gradient: "from-green-50 dark:from-slate-800 to-white dark:to-slate-800",
      iconBg: "bg-green-100 dark:bg-green-900/30",
      iconText: "text-green-600 dark:text-green-400",
      title: "text-green-900 dark:text-green-300"
    },
    purple: {
      border: "border-l-purple-500",
      gradient: "from-purple-50 dark:from-slate-800 to-white dark:to-slate-800",
      iconBg: "bg-purple-100 dark:bg-purple-900/30",
      iconText: "text-purple-600 dark:text-purple-400",
      title: "text-purple-900 dark:text-purple-300"
    },
    orange: {
      border: "border-l-sky-500",
      gradient: "from-sky-50 dark:from-slate-800 to-white dark:to-slate-800",
      iconBg: "bg-sky-100 dark:bg-sky-900/30",
      iconText: "text-sky-600 dark:text-sky-400",
      title: "text-sky-900 dark:text-sky-300"
    }
  };

  const colors = (colorClasses as Record<string, { border: string; gradient: string; iconBg: string; iconText: string; title: string }>)[color] || colorClasses.blue;

  return (
    <div className={`bg-gradient-to-br ${colors.gradient} p-6 rounded-xl shadow-lg border-l-4 ${colors.border} border-t border-r border-b border-gray-100 dark:border-slate-700/50 hover:shadow-xl transition-all duration-300 transform hover:-translate-y-1 ${className}`}>
      <div className="flex items-center justify-between mb-5">
        <h2 className={`text-xl font-bold ${colors.title}`}>{title}</h2>
        {icon && (
          <div className={`p-3 rounded-lg ${colors.iconBg}`}>
            <div className={colors.iconText}>
              {icon}
            </div>
          </div>
        )}
      </div>
      <div className="space-y-4">
        {items.map((item, index: number) => (
          <div key={index} className="flex justify-between items-center pb-3 border-b border-gray-100 dark:border-slate-700/50 last:border-0 last:pb-0">
            <span className="text-gray-700 dark:text-slate-300 font-medium text-sm">{item.label}</span>
            {item.label === 'Status' ? (
              <span className={`flex items-center gap-1.5 font-bold text-sm ${
                item.value === 'Connected' ? 'text-green-600 dark:text-green-400' : 'text-red-600 dark:text-red-400'
              }`}>
                <span className={`h-2 w-2 rounded-full shrink-0 ${
                  item.value === 'Connected' ? 'bg-green-500 animate-pulse' : 'bg-red-500'
                }`} />
                {item.value}
              </span>
            ) : (
              <span className="font-bold text-sm text-gray-800 dark:text-slate-200">{item.value}</span>
            )}
          </div>
        ))}
      </div>
    </div>
  );
};

export default StatusCard;
