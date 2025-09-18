import { useState } from 'react';
import { TextField, Button, Stack } from '@mui/material';
import PackageService from '../../../services/package.service';

export default function PackageForm({ pkg, onClose, onSuccess }) {
  const [formData, setFormData] = useState(pkg || {
    name: '',
    speed: '',
    price: '',
    duration: 30
  });

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const sanitizedData = {
        ...formData,
        speed: parseInt(formData.speed, 10),
        price: parseInt(formData.price, 10),
        duration: parseInt(formData.duration, 10),
      };

      if (sanitizedData.id) {
        await PackageService.update(sanitizedData.id, sanitizedData);
      } else {
        await PackageService.create(sanitizedData);
      }
      onSuccess();
      onClose();
    } catch (error) {
      console.error('Error saving package:', error);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="p-4 w-96">
      <Stack spacing={3}>
        <TextField
          label="Package Name"
          required
          value={formData.name}
          onChange={(e) => setFormData({ ...formData, name: e.target.value })}
        />
        
        <TextField
          label="Speed (Mbps)"
          type="number"
          required
          value={formData.speed}
          onChange={(e) => setFormData({ ...formData, speed: e.target.value })}
        />
        
        <TextField
          label="Price"
          type="number"
          required
          value={formData.price}
          onChange={(e) => setFormData({ ...formData, price: e.target.value })}
        />
        
        <TextField
          label="Validity (days)"
          type="number"
          value={formData.duration}
          onChange={(e) => setFormData({ ...formData, duration: e.target.value })}
        />

        <div className="flex justify-end space-x-2">
          <Button variant="outlined" onClick={onClose}>Cancel</Button>
          <Button variant="contained" type="submit">
            {formData.id ? 'Update' : 'Create'}
          </Button>
        </div>
      </Stack>
    </form>
  );
}