const DatabaseStats = ({ data }) => {
  if (!data) {
    return (
      <div className="bg-white rounded-lg shadow p-6">
        <h2 className="text-lg font-semibold text-gray-900 mb-4">Database Statistics</h2>
        <p className="text-gray-500">No database statistics available</p>
      </div>
    );
  }

  const formatNumber = (num) => {
    return new Intl.NumberFormat().format(num || 0);
  };

  // Convert the tables object to an array for rendering
  const tablesArray = data.tables ? Object.entries(data.tables).map(([name, count]) => ({
    name: name.charAt(0).toUpperCase() + name.slice(1),
    count: count
  })) : [];

  // Sort by count descending
  tablesArray.sort((a, b) => b.count - a.count);

  return (
    <div className="bg-white rounded-lg shadow p-6">
      <h2 className="text-lg font-semibold text-gray-900 mb-4">Database Statistics</h2>

      {/* Summary Cards */}
      <div className="grid grid-cols-2 md:grid-cols-3 gap-4 mb-6">
        <div className="bg-blue-50 rounded-lg p-4">
          <p className="text-sm text-blue-600 font-medium">Total Tables</p>
          <p className="text-2xl font-bold text-blue-900">{tablesArray.length}</p>
        </div>
        <div className="bg-green-50 rounded-lg p-4">
          <p className="text-sm text-green-600 font-medium">Total Records</p>
          <p className="text-2xl font-bold text-green-900">
            {formatNumber(data.total)}
          </p>
        </div>
        <div className="bg-purple-50 rounded-lg p-4">
          <p className="text-sm text-purple-600 font-medium">Largest Table</p>
          <p className="text-base font-bold text-purple-900">
            {tablesArray[0]?.name || 'N/A'}
          </p>
          <p className="text-xs text-purple-600">
            {formatNumber(tablesArray[0]?.count)} records
          </p>
        </div>
      </div>

      {/* Tables Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {tablesArray.length === 0 ? (
          <div className="col-span-full text-center py-8 text-gray-500">
            No table data available
          </div>
        ) : (
          tablesArray.map((table, index) => (
            <div
              key={index}
              className="border border-gray-200 rounded-lg p-4 hover:shadow-md transition-shadow"
            >
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center gap-2">
                  <svg className="w-5 h-5 text-gray-400" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M3 4a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zm0 4a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zm0 4a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zm0 4a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1z" clipRule="evenodd" />
                  </svg>
                  <h3 className="font-medium text-gray-900">{table.name}</h3>
                </div>
              </div>
              <div className="text-2xl font-bold text-gray-900">
                {formatNumber(table.count)}
              </div>
              <div className="text-xs text-gray-500 mt-1">
                records
              </div>
              
              {/* Progress bar showing relative size */}
              <div className="mt-3">
                <div className="w-full bg-gray-200 rounded-full h-1.5">
                  <div
                    className="bg-blue-600 h-1.5 rounded-full transition-all"
                    style={{
                      width: `${(table.count / tablesArray[0]?.count) * 100}%`
                    }}
                  ></div>
                </div>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};

export default DatabaseStats;