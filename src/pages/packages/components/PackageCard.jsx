import { Card, CardContent, Typography, Button, Chip } from '@mui/material';

export default function PackageCard({ pkg, onEdit, onDelete }) {
  return (
    <Card className="hover:shadow-lg transition-shadow">
      <CardContent className="space-y-2">
        <div className="flex justify-between">
          <Typography variant="h6">{pkg.name}</Typography>
          <Chip label={`Ksh ${Number(pkg.price).toLocaleString()}/month`} color="primary" />
        </div>
        
        <div className="space-y-1">
          <Typography variant="body2">
            Speed: {pkg.speed} Mbps
          </Typography>
          <Typography variant="body2">
            Valid: {pkg.duration} days
          </Typography>
        </div>

        <div className="flex gap-2 mt-4">
          <Button 
            size="small" 
            variant="outlined" 
            onClick={() => onEdit(pkg)}
          >
            Edit
          </Button>
          <Button
            size="small"
            variant="outlined"
            color="error"
            onClick={() => onDelete(pkg.id)}
          >
            Delete
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}