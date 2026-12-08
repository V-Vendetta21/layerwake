'use client';

import { useId, useState } from 'react';
import Box from '@mui/material/Box';
import FormControl from '@mui/material/FormControl';
import FormHelperText from '@mui/material/FormHelperText';
import InputLabel from '@mui/material/InputLabel';
import MenuItem from '@mui/material/MenuItem';
import Select from '@mui/material/Select';

export interface CategoryTree {
  [category: string]: string[];
}

export interface DependentValue {
  category: string;
  subcategory: string;
}

export interface DependentSelectFieldsProps {
  tree: CategoryTree;
  value: DependentValue;
  onChange: (value: DependentValue) => void;
  labels?: [string, string];
}

/**
 * A second select whose options depend on the first. When the first choice
 * changes and the second no longer fits, the second is cleared and the
 * field says why, instead of keeping an impossible pair.
 */
export function DependentSelectFields({
  tree,
  value,
  onChange,
  labels = ['Category', 'Subcategory'],
}: DependentSelectFieldsProps) {
  const [notice, setNotice] = useState<string | null>(null);
  const id = useId();
  const subs = value.category ? (tree[value.category] ?? []) : [];

  return (
    <Box sx={{ display: 'grid', gap: 2 }}>
      <FormControl fullWidth>
        <InputLabel id={`${id}-cat`}>{labels[0]}</InputLabel>
        <Select
          labelId={`${id}-cat`}
          label={labels[0]}
          value={value.category}
          onChange={(e) => {
            const category = e.target.value;
            const keeps = (tree[category] ?? []).includes(value.subcategory);
            setNotice(
              value.subcategory && !keeps
                ? `“${value.subcategory}” isn’t available for ${category}, so it was cleared.`
                : null
            );
            onChange({ category, subcategory: keeps ? value.subcategory : '' });
          }}
        >
          {Object.keys(tree).map((c) => (
            <MenuItem key={c} value={c}>
              {c}
            </MenuItem>
          ))}
        </Select>
      </FormControl>
      <FormControl fullWidth disabled={!value.category}>
        <InputLabel id={`${id}-sub`}>{labels[1]}</InputLabel>
        <Select
          labelId={`${id}-sub`}
          label={labels[1]}
          value={value.subcategory}
          onChange={(e) => {
            setNotice(null);
            onChange({ ...value, subcategory: e.target.value });
          }}
        >
          {subs.map((s) => (
            <MenuItem key={s} value={s}>
              {s}
            </MenuItem>
          ))}
        </Select>
        <FormHelperText role='status'>
          {notice ??
            (value.category
              ? `${subs.length} options for ${value.category}.`
              : `Choose a ${labels[0].toLowerCase()} first.`)}
        </FormHelperText>
      </FormControl>
    </Box>
  );
}
