import { Database } from 'lucide-react';
import { Card, CardHeader, CardBody, StatCard } from '../../../../components/ui/Card';

const DatabaseStats = ({ data }: { data?: { tables?: Record<string, number>; total: number } }) => {
  if (!data) {
    return (
      <Card>
        <CardHeader title="Database Statistics" />
        <CardBody><p className="text-gray-500 dark:text-slate-400">No database statistics available</p></CardBody>
      </Card>
    );
  }

  const formatNumber = (num: number) => {
    return new Intl.NumberFormat().format(num || 0);
  };

  // Convert the tables object to an array for rendering
  const tablesArray = data.tables ? Object.entries(data.tables).map(([name, count]) => ({
    name: name.charAt(0).toUpperCase() + name.slice(1),
    count: count
  })) : [];

  // Sort by count descending
  tablesArray.sort((a: { count: number }, b: { count: number }) => b.count - a.count);

  return (
    <Card>
      <CardHeader title="Database Statistics" />
      <CardBody>
        {/* Summary Cards */}
        <div className="grid grid-cols-2 md:grid-cols-3 gap-4 mb-6">
          <StatCard label="Total Tables" value={tablesArray.length} color="blue" />
          <StatCard label="Total Records" value={formatNumber(data.total)} color="green" />
          <StatCard
            label="Largest Table"
            value={tablesArray[0]?.name || 'N/A'}
            subLabel={tablesArray[0] ? `${formatNumber(tablesArray[0].count)} records` : ''}
            color="purple"
          />
        </div>

        {/* Tables Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {tablesArray.length === 0 ? (
            <div className="col-span-full text-center py-8 text-gray-500 dark:text-slate-400">No table data available</div>
          ) : (
            tablesArray.map((table, index) => (
              <Card key={index} className="hover:shadow-md transition-shadow">
                <CardBody>
                  <div className="flex items-center gap-2 mb-2">
                    <Database className="w-5 h-5 text-gray-400 dark:text-slate-500" />
                    <h3 className="font-medium text-gray-900 dark:text-slate-100">{table.name}</h3>
                  </div>
                  <div className="text-2xl font-bold text-gray-900 dark:text-slate-100">{formatNumber(table.count)}</div>
                  <div className="text-xs text-gray-500 dark:text-slate-400 mt-1">records</div>
                  <div className="mt-3">
                    <div className="w-full bg-gray-200 dark:bg-slate-600 rounded-full h-1.5">
                      <div
                        className="bg-blue-600 h-1.5 rounded-full transition-all"
                        style={{ width: `${((table.count as number) / (tablesArray[0]?.count as number)) * 100}%` }}
                      />
                    </div>
                  </div>
                </CardBody>
              </Card>
            ))
          )}
        </div>
      </CardBody>
    </Card>
  );
};

export default DatabaseStats;
