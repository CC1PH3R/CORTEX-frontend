import { useState, useEffect } from 'react';
import { Button, Dialog } from '@mui/material';
import PackageService from '../../services/package.service';
import PackageForm from './components/PackageForm';
import PackageCard from './components/PackageCard';

export default function Packages() {
  const [packages, setPackages] = useState([]);
  const [openDialog, setOpenDialog] = useState(false);
  const [selectedPackage, setSelectedPackage] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchPackages();
  }, []);

  const fetchPackages = async () => {
    try {
      setLoading(true);
      const data = await PackageService.getAll();
      setPackages(data);
      setError('');
    } catch (err) {
      console.error('Package fetch error:', err);
      setError('Failed to load packages. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id) => {
    if (!id) {
      console.error('Delete failed: No ID provided');
      return;
    }

    if (window.confirm('Are you sure you want to delete this package?')) {
      try {
        await PackageService.delete(id);
        console.log('Package deleted successfully');
        await fetchPackages(); // Refresh list after deletion
      } catch (err) {
        console.error('Delete error:', err);
        setError('Failed to delete package. Please try again.');
      }
    }
  };

  const handleEditClick = (pkg) => {
    if (!pkg?.id) {
      console.error('Invalid package data for editing:', pkg);
      return;
    }
    setSelectedPackage(pkg);
    setOpenDialog(true);
  };

  return (
    <div className="p-4 space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-bold">Packages</h1>
        <Button 
          variant="contained" 
          onClick={() => {
            setSelectedPackage(null);
            setOpenDialog(true);
          }}
        >
          Add Package
        </Button>
      </div>

      {error && (
        <div className="p-3 bg-red-100 text-red-700 rounded">
          {error}
        </div>
      )}

      {loading ? (
        <div className="text-center">Loading packages...</div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {packages.map(pkg => (
            <PackageCard
              key={pkg.id}
              pkg={pkg}
              onEdit={() => handleEditClick(pkg)}
              onDelete={() => handleDelete(pkg.id)}
            />
          ))}
        </div>
      )}

      <Dialog 
        open={openDialog} 
        onClose={() => setOpenDialog(false)}
        maxWidth="sm"
        fullWidth
      >
        <PackageForm
          key={selectedPackage?.id || 'create'} // Force re-render on edit
          pkg={selectedPackage}
          onClose={() => setOpenDialog(false)}
          onSuccess={() => {
            fetchPackages();
            setSelectedPackage(null);
          }}
        />
      </Dialog>
    </div>
  );
}