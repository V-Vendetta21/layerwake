import Box from '@mui/material/Box';
import { LayerwakeMui } from '../../shared/mui-theme';
import {
  ProductComparisonMatrix,
  type Product,
} from './product-comparison-matrix';

const FEATURES = [
  { id: 'range', label: 'Range' },
  { id: 'battery', label: 'Battery' },
  { id: 'waterproof', label: 'Waterproof' },
  { id: 'ais', label: 'AIS receiver' },
];
const RADIOS: Product[] = [
  {
    id: 'a',
    name: 'Tern 200',
    values: { range: '25 km', battery: '12 h', waterproof: 'IPX7', ais: 'No' },
  },
  {
    id: 'b',
    name: 'Tern 400',
    values: { range: '25 km', battery: '18 h', waterproof: 'IPX7', ais: 'Yes' },
  },
  {
    id: 'c',
    name: 'Petrel X',
    values: { range: '30 km', battery: '18 h', waterproof: 'IPX8', ais: 'Yes' },
  },
  {
    id: 'd',
    name: 'Gannet',
    values: { range: '20 km', battery: '10 h', waterproof: 'IPX6', ais: 'No' },
  },
];

export default function Demo() {
  return (
    <LayerwakeMui>
      <Box sx={{ maxWidth: 600, mx: 'auto' }}>
        <ProductComparisonMatrix products={RADIOS} features={FEATURES} />
      </Box>
    </LayerwakeMui>
  );
}
