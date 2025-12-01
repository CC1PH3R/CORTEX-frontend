import { User, Mail, Calendar, Shield } from 'lucide-react';

const AccountInfoCard = ({ accountInfo }) => {
  if (!accountInfo) return null;

  const formatDate = (date) => {
    return new Date(date).toLocaleDateString('en-US', {
      month: 'long',
      day: 'numeric',
      year: 'numeric'
    });
  };

  const infoItems = [
    { icon: User, label: 'Username', value: accountInfo.username },
    { icon: Mail, label: 'Email', value: accountInfo.email },
    { icon: Shield, label: 'Role', value: accountInfo.role.toUpperCase() },
    { icon: Calendar, label: 'Account Created', value: formatDate(accountInfo.createdAt) }
  ];

  return (
    <div className="bg-white rounded-lg border border-gray-200 p-6">
      <h2 className="text-lg font-semibold text-gray-800 mb-4">Account Information</h2>
      
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {infoItems.map((item, index) => (
          <div key={index} className="flex items-start gap-3">
            <div className="p-2 bg-blue-50 rounded-lg">
              <item.icon size={18} className="text-blue-600" />
            </div>
            <div>
              <p className="text-xs text-gray-500 mb-1">{item.label}</p>
              <p className="text-sm font-medium text-gray-900">{item.value}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default AccountInfoCard;