// pages/Dashboard/components/MetricCard.jsx

/**
 * MetricCard - Display a single metric with title, value, and optional subtitle
 * @param {string} title - Main title
 * @param {number|string} value - Primary metric value
 * @param {string} subtitle - Optional secondary text
 * @param {string} bgColor - Tailwind background color class
 * @param {string} icon - Optional icon (lucide-react icon name)
 */
const MetricCard = ({ title, value, subtitle, bgColor = 'bg-white', icon }) => {
  const formatValue = (val) => {
    if (val === null || val === undefined) return 'N/A';
    
    // Handle numbers
    if (typeof val === 'number') {
      // Large numbers (revenue) - add commas
      if (val >= 1000) {
        return val.toLocaleString('en-US', {
          minimumFractionDigits: 0,
          maximumFractionDigits: 2
        });
      }
      return val.toString();
    }
    
    return String(val);
  };

  return (
    <div className={`${bgColor} p-6 rounded-lg shadow-sm border border-gray-200 hover:shadow-md transition-shadow duration-200`}>
      <div className="flex items-start justify-between">
        <div className="flex-1">
          <h3 className="text-gray-600 text-xs font-medium uppercase tracking-wider mb-2">
            {title}
          </h3>
          <p className="text-3xl font-bold text-gray-900 mb-1">
            {formatValue(value)}
          </p>
          {subtitle && (
            <p className="text-sm text-gray-500 mt-1">
              {subtitle}
            </p>
          )}
        </div>
        {icon && (
          <div className="ml-4 text-gray-400">
            {icon}
          </div>
        )}
      </div>
    </div>
  );
};

export default MetricCard;