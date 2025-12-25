const StatusCard = ({ title, items, className = "" }) => (
  <div className={`bg-white p-6 rounded-lg shadow-sm border border-gray-200 ${className}`}>
    <h2 className="text-lg font-semibold mb-4 text-gray-800">{title}</h2>
    <div className="space-y-3">
      {items.map((item, index) => (
        <div key={index} className="flex justify-between items-center">
          <span className="text-gray-600 text-sm">{item.label}</span>
          <span className={`font-medium text-sm ${
            item.label === 'Status' 
              ? item.value === 'Connected' 
                ? 'text-green-600' 
                : 'text-red-600'
              : 'text-gray-800'
          }`}>
            {item.value}
          </span>
        </div>
      ))}
    </div>
  </div>
);

export default StatusCard;