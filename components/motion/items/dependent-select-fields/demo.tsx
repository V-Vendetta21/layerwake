import { useState } from 'react';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import { LayerwakeMui } from '../../shared/mui-theme';
import {
  DependentSelectFields,
  type CategoryTree,
  type DependentValue,
} from './dependent-select-fields';

const PARTS: CategoryTree = {
  Rigging: ['Halyard', 'Sheet', 'Shackle', 'Block'],
  Electrical: ['Battery', 'Fuse', 'Nav light'],
  Engine: ['Impeller', 'Filter', 'Belt', 'Shackle'],
};

export default function Demo() {
  const [value, setValue] = useState<DependentValue>({
    category: 'Rigging',
    subcategory: 'Halyard',
  });
  return (
    <LayerwakeMui>
      <Box sx={{ maxWidth: 360, mx: 'auto', display: 'grid', gap: 2 }}>
        <DependentSelectFields
          tree={PARTS}
          value={value}
          onChange={setValue}
          labels={['Part type', 'Part']}
        />
        <Typography variant='body2' color='text.secondary'>
          Order:{' '}
          {value.subcategory
            ? `${value.category} › ${value.subcategory}`
            : 'incomplete'}
        </Typography>
      </Box>
    </LayerwakeMui>
  );
}
