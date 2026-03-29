const StatusCard = ({ title, items, className = "", color = "blue", icon }: { title: string; items: { label: string; value: string | number }[]; className?: string; color?: string; icon?: React.ReactNode }) => {
  const colorClasses = {
    blue: {
      border: "border-l-blue-500",
      gradient: "from-blue-50 to-white",
      iconBg: "bg-blue-100",
      iconText: "text-blue-600",
      title: "text-blue-900"
    },
    green: {
      border: "border-l-green-500",
      gradient: "from-green-50 to-white",
      iconBg: "bg-green-100",
      iconText: "text-green-600",
      title: "text-green-900"
    },
    purple: {
      border: "border-l-purple-500",
      gradient: "from-purple-50 to-white",
      iconBg: "bg-purple-100",
      iconText: "text-purple-600",
      title: "text-purple-900"
    },
    orange: {
      border: "border-l-sky-500",
      gradient: "from-sky-50 to-white",
      iconBg: "bg-sky-100",
      iconText: "text-sky-600",
      title: "text-sky-900"
    }
  };

  const colors = (colorClasses as Record<string, { border: string; gradient: string; iconBg: string; iconText: string; title: string }>)[color] || colorClasses.blue;

  return (
    <div className={`bg-gradient-to-br ${colors.gradient} p-6 rounded-xl shadow-lg border-l-4 ${colors.border} border-t border-r border-b border-gray-100 hover:shadow-xl transition-all duration-300 transform hover:-translate-y-1 ${className}`}>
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
          <div key={index} className="flex justify-between items-center pb-3 border-b border-gray-100 last:border-0 last:pb-0">
            <span className="text-gray-700 font-medium text-sm">{item.label}</span>
            <span className={`font-bold text-sm ${
              item.label === 'Status' 
                ? item.value === 'Connected' 
                  ? 'text-green-600 bg-green-100 px-3 py-1 rounded-full' 
                  : 'text-red-600 bg-red-100 px-3 py-1 rounded-full'
                : 'text-gray-800'
            }`}>
              {item.value}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
};

export default StatusCard;
