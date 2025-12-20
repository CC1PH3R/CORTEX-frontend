const BillingSummaryCard = ({ title, value, icon: Icon, color, description }) => {
  const colorClasses = {
    green: 'bg-green-50 text-green-600',
    blue: 'bg-blue-50 text-blue-600',
    purple: 'bg-purple-50 text-purple-600',
    orange: 'bg-orange-50 text-orange-600'
  };

  return (
    <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6 hover:shadow-md transition-shadow">
      {/* Icon Section */}
      <div className={`inline-flex p-3 rounded-lg ${colorClasses[color] || colorClasses.green} mb-4`}>
        <Icon size={24} />
      </div>

      {/* Title */}
      <h3 className="text-sm font-medium text-gray-600 mb-2">
        {title}
      </h3>

      {/* Value - Primary Focus */}
      <p className="text-2xl font-bold text-gray-900 mb-2">
        {value}
      </p>

      {/* Description - Context */}
      <p className="text-xs text-gray-500">
        {description}
      </p>
    </div>
  );
};

export default BillingSummaryCard;