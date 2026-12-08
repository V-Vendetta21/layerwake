import { useState } from 'react';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import { LayerwakeMui } from '../../shared/mui-theme';
import { QuantityStockStepper } from './quantity-stock-stepper';

export default function Demo() {
  const [quantity, setQuantity] = useState(2);
  return (
    <LayerwakeMui>
      <Box sx={{ maxWidth: 360, mx: 'auto', display: 'grid', gap: 1.5 }}>
        <Typography sx={{ fontWeight: 700 }}>
          Dock line, 12 mm × 10 m
        </Typography>
        <QuantityStockStepper
          value={quantity}
          onChange={setQuantity}
          stock={7}
          unitPrice={34.5}
        />
      </Box>
    </LayerwakeMui>
  );
}
