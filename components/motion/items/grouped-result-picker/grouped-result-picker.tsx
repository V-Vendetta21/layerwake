'use client';

import Autocomplete from '@mui/material/Autocomplete';
import Box from '@mui/material/Box';
import ListSubheader from '@mui/material/ListSubheader';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';

export interface GroupedRecord {
  id: string;
  /** The group heading the record is listed under. */
  group: string;
  label: string;
  detail: string;
}

export interface GroupedResultPickerProps {
  records: GroupedRecord[];
  value: GroupedRecord | null;
  onChange: (record: GroupedRecord | null) => void;
  label?: string;
  /** Group headings in display order. Defaults to first appearance. */
  groupOrder?: string[];
}

/**
 * One search field over several kinds of record, listed under group headings.
 * Arrow keys move through every result across groups; Enter picks one.
 */
export function GroupedResultPicker({
  records,
  value,
  onChange,
  label = 'Search files, people and projects',
  groupOrder,
}: GroupedResultPickerProps) {
  const order = groupOrder ?? [...new Set(records.map((r) => r.group))];
  // Autocomplete needs options sorted by group for headings to appear once.
  const options = [...records].sort(
    (a, b) => order.indexOf(a.group) - order.indexOf(b.group)
  );
  return (
    <Autocomplete
      options={options}
      value={value}
      onChange={(_, next) => onChange(next)}
      groupBy={(record) => record.group}
      getOptionLabel={(record) => record.label}
      isOptionEqualToValue={(a, b) => a.id === b.id}
      filterOptions={(list, { inputValue }) => {
        const q = inputValue.trim().toLowerCase();
        return q
          ? list.filter((r) =>
              `${r.label} ${r.detail}`.toLowerCase().includes(q)
            )
          : list;
      }}
      noOptionsText='No files, people or projects match'
      renderGroup={(params) => (
        <li key={params.key}>
          <ListSubheader
            component='div'
            sx={{ top: -8, lineHeight: '32px', fontWeight: 700 }}
          >
            {params.group}
          </ListSubheader>
          <Box component='ul' sx={{ p: 0 }}>
            {params.children}
          </Box>
        </li>
      )}
      renderOption={(props, record) => {
        const { key, ...rest } = props;
        return (
          <li key={key} {...rest}>
            <Box>
              <Typography variant='body2' sx={{ fontWeight: 600 }}>
                {record.label}
              </Typography>
              <Typography variant='caption' color='text.secondary'>
                {record.detail}
              </Typography>
            </Box>
          </li>
        );
      }}
      renderInput={(params) => <TextField {...params} label={label} />}
    />
  );
}
