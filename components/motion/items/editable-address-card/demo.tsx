import { useState } from 'react';
import Box from '@mui/material/Box';
import { LayerwakeMui } from '../../shared/mui-theme';
import {
  EditableAddressCard,
  type Address,
  type CountryRule,
} from './editable-address-card';

const COUNTRIES: CountryRule[] = [
  {
    code: 'NL',
    label: 'Netherlands',
    postal: /^\d{4} ?[A-Z]{2}$/i,
    example: '1011 AB',
  },
  {
    code: 'US',
    label: 'United States',
    postal: /^\d{5}(-\d{4})?$/,
    example: '02110',
  },
  {
    code: 'GB',
    label: 'United Kingdom',
    postal: /^[A-Z]{1,2}\d[A-Z\d]? ?\d[A-Z]{2}$/i,
    example: 'SW1A 1AA',
  },
];

export default function Demo() {
  // A fictional address.
  const [address, setAddress] = useState<Address>({
    name: 'Ines Duarte',
    line1: 'Havenkade 12',
    line2: '',
    city: 'Harlingen',
    postal: '8861 AB',
    country: 'NL',
  });
  return (
    <LayerwakeMui>
      <Box sx={{ maxWidth: 360, mx: 'auto' }}>
        <EditableAddressCard
          value={address}
          onChange={setAddress}
          countries={COUNTRIES}
        />
      </Box>
    </LayerwakeMui>
  );
}
