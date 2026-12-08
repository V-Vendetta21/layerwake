'use client';

import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Chip from '@mui/material/Chip';
import IconButton from '@mui/material/IconButton';
import MenuItem from '@mui/material/MenuItem';
import TextField from '@mui/material/TextField';
import Add from '@mui/icons-material/Add';
import Close from '@mui/icons-material/Close';

export type FieldType = 'text' | 'number';
export interface FilterField {
  id: string;
  label: string;
  type: FieldType;
}
export type Operator = 'contains' | 'is' | 'gt' | 'lt';
export interface FilterRule {
  id: string;
  field: string;
  operator: Operator;
  value: string;
}

const OPERATORS: Record<FieldType, { id: Operator; label: string }[]> = {
  text: [
    { id: 'contains', label: 'contains' },
    { id: 'is', label: 'is' },
  ],
  number: [
    { id: 'gt', label: 'is more than' },
    { id: 'lt', label: 'is less than' },
    { id: 'is', label: 'equals' },
  ],
};

/** Applies rules to records. Incomplete rules are ignored. */
export function applyRules<T extends Record<string, string | number>>(
  rows: T[],
  rules: FilterRule[],
  fields: FilterField[]
): T[] {
  return rows.filter((row) =>
    rules.every((rule) => {
      const field = fields.find((f) => f.id === rule.field);
      if (!field || rule.value.trim() === '') return true;
      const cell = row[rule.field];
      if (field.type === 'number') {
        const n = Number(rule.value);
        if (!Number.isFinite(n)) return true;
        return rule.operator === 'gt'
          ? Number(cell) > n
          : rule.operator === 'lt'
            ? Number(cell) < n
            : Number(cell) === n;
      }
      const a = String(cell).toLowerCase();
      const b = rule.value.trim().toLowerCase();
      return rule.operator === 'is' ? a === b : a.includes(b);
    })
  );
}

export const describeRule = (rule: FilterRule, fields: FilterField[]) => {
  const field = fields.find((f) => f.id === rule.field);
  const op = field && OPERATORS[field.type].find((o) => o.id === rule.operator);
  return `${field?.label ?? rule.field} ${op?.label ?? rule.operator} ${rule.value || '…'}`;
};

export interface FilterBuilderProps {
  fields: FilterField[];
  rules: FilterRule[];
  onChange: (rules: FilterRule[]) => void;
}

let next = 0;
const ruleId = () => `rule-${Date.now().toString(36)}-${next++}`;

/**
 * Build filter rules from a field, an operator and a value. Changing the
 * field picks an operator that fits its type; each rule has a stable id.
 */
export function FilterBuilder({ fields, rules, onChange }: FilterBuilderProps) {
  const update = (id: string, patch: Partial<FilterRule>) =>
    onChange(rules.map((r) => (r.id === id ? { ...r, ...patch } : r)));
  const add = () =>
    onChange([
      ...rules,
      {
        id: ruleId(),
        field: fields[0].id,
        operator: OPERATORS[fields[0].type][0].id,
        value: '',
      },
    ]);

  return (
    <Box sx={{ display: 'grid', gap: 1.5 }}>
      {rules.map((rule, index) => {
        const field = fields.find((f) => f.id === rule.field)!;
        const invalid =
          field.type === 'number' &&
          rule.value !== '' &&
          !Number.isFinite(Number(rule.value));
        return (
          <Box
            key={rule.id}
            role='group'
            aria-label={`Rule ${index + 1}`}
            sx={{
              display: 'flex',
              gap: 1,
              alignItems: 'flex-start',
              flexWrap: 'wrap',
            }}
          >
            <TextField
              select
              size='small'
              label='Field'
              value={rule.field}
              onChange={(e) => {
                const f = fields.find((x) => x.id === e.target.value)!;
                const keep = OPERATORS[f.type].some(
                  (o) => o.id === rule.operator
                );
                update(rule.id, {
                  field: f.id,
                  operator: keep ? rule.operator : OPERATORS[f.type][0].id,
                  value: '',
                });
              }}
              sx={{ minWidth: 120 }}
            >
              {fields.map((f) => (
                <MenuItem key={f.id} value={f.id}>
                  {f.label}
                </MenuItem>
              ))}
            </TextField>
            <TextField
              select
              size='small'
              label='Condition'
              value={rule.operator}
              onChange={(e) =>
                update(rule.id, { operator: e.target.value as Operator })
              }
              sx={{ minWidth: 140 }}
            >
              {OPERATORS[field.type].map((o) => (
                <MenuItem key={o.id} value={o.id}>
                  {o.label}
                </MenuItem>
              ))}
            </TextField>
            <TextField
              size='small'
              label='Value'
              value={rule.value}
              onChange={(e) => update(rule.id, { value: e.target.value })}
              error={invalid}
              helperText={invalid ? 'Enter a number.' : undefined}
              slotProps={{
                htmlInput: {
                  inputMode: field.type === 'number' ? 'decimal' : 'text',
                },
              }}
              sx={{ flex: 1, minWidth: 100 }}
            />
            <IconButton
              aria-label={`Remove rule ${index + 1}`}
              onClick={() => onChange(rules.filter((r) => r.id !== rule.id))}
            >
              <Close fontSize='small' />
            </IconButton>
          </Box>
        );
      })}
      <Box
        sx={{ display: 'flex', gap: 1, flexWrap: 'wrap', alignItems: 'center' }}
      >
        <Button
          startIcon={<Add />}
          onClick={add}
          variant='outlined'
          size='small'
        >
          Add rule
        </Button>
        {rules.map((r) => (
          <Chip
            key={r.id}
            size='small'
            label={describeRule(r, fields)}
            onDelete={() => onChange(rules.filter((x) => x.id !== r.id))}
          />
        ))}
      </Box>
    </Box>
  );
}
