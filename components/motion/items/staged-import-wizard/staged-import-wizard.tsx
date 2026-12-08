'use client';

import { useMemo, useState } from 'react';
import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import MenuItem from '@mui/material/MenuItem';
import Step from '@mui/material/Step';
import StepLabel from '@mui/material/StepLabel';
import Stepper from '@mui/material/Stepper';
import Table from '@mui/material/Table';
import TableBody from '@mui/material/TableBody';
import TableCell from '@mui/material/TableCell';
import TableHead from '@mui/material/TableHead';
import TableRow from '@mui/material/TableRow';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';

export interface TargetField {
  id: string;
  label: string;
  /** Returns a problem with a value, or null. */
  check: (value: string) => string | null;
}

/** Minimal CSV: commas, double-quoted fields with "" escapes, no newlines in fields. */
export function parseCsv(text: string): string[][] {
  return text
    .trim()
    .split(/\r?\n/)
    .map((line) => {
      const cells: string[] = [];
      let cell = '';
      let quoted = false;
      for (let i = 0; i < line.length; i++) {
        const ch = line[i];
        if (quoted) {
          if (ch === '"' && line[i + 1] === '"') {
            cell += '"';
            i++;
          } else if (ch === '"') quoted = false;
          else cell += ch;
        } else if (ch === '"') quoted = true;
        else if (ch === ',') {
          cells.push(cell.trim());
          cell = '';
        } else cell += ch;
      }
      cells.push(cell.trim());
      return cells;
    });
}

const STEPS = ['Check file', 'Map columns', 'Review'];

/**
 * Import a CSV in three steps: see what was read, map columns to fields,
 * then review. Invalid rows are flagged with the reason and left out; Back
 * keeps every choice.
 */
export function StagedImportWizard({
  csv,
  fields,
  onImport,
}: {
  csv: string;
  fields: TargetField[];
  onImport: (rows: Record<string, string>[]) => void;
}) {
  const [step, setStep] = useState(0);
  const [header, ...rows] = useMemo(() => parseCsv(csv), [csv]);
  const guess = (f: TargetField) => {
    const i = header.findIndex((h) =>
      h.toLowerCase().includes(f.label.toLowerCase().split(' ')[0])
    );
    return i >= 0 ? String(i) : '';
  };
  const [mapping, setMapping] = useState<Record<string, string>>(() =>
    Object.fromEntries(fields.map((f) => [f.id, guess(f)]))
  );
  const used = Object.values(mapping).filter(Boolean);
  const duplicate = used.length !== new Set(used).size;
  const complete = fields.every((f) => mapping[f.id] !== '');
  const checked = rows.map((r, i) => {
    const record = Object.fromEntries(
      fields.map((f) => [f.id, r[Number(mapping[f.id])] ?? ''])
    );
    const problems = fields.flatMap((f) => {
      const p = f.check(record[f.id]);
      return p ? [`${f.label}: ${p}`] : [];
    });
    return { line: i + 2, record, problems };
  });
  const good = checked.filter((c) => !c.problems.length);

  return (
    // minmax(0, 1fr): long CSV lines scroll inside their box instead of
    // widening the whole wizard.
    <Box
      sx={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1fr)', gap: 2 }}
    >
      <Stepper activeStep={step} alternativeLabel>
        {STEPS.map((s) => (
          <Step key={s}>
            <StepLabel>{s}</StepLabel>
          </Step>
        ))}
      </Stepper>
      <Box role='region' aria-label={STEPS[step]} sx={{ minHeight: 160 }}>
        {step === 0 ? (
          <>
            <Typography variant='body2' sx={{ mb: 1 }}>
              Read {rows.length} rows and {header.length} columns:{' '}
              {header.join(', ')}.
            </Typography>
            <Box
              component='pre'
              sx={{
                m: 0,
                p: 1.5,
                fontSize: 12,
                bgcolor: 'action.hover',
                borderRadius: 1,
                overflow: 'auto',
                maxHeight: 140,
              }}
            >
              {csv.trim()}
            </Box>
          </>
        ) : null}
        {step === 1 ? (
          <Box sx={{ display: 'grid', gap: 1.5 }}>
            {fields.map((f) => (
              <TextField
                key={f.id}
                select
                size='small'
                label={`${f.label} comes from`}
                value={mapping[f.id]}
                onChange={(e) =>
                  setMapping({ ...mapping, [f.id]: e.target.value })
                }
              >
                <MenuItem value=''>Choose a column</MenuItem>
                {header.map((h, i) => (
                  <MenuItem key={h} value={String(i)}>
                    {h}
                  </MenuItem>
                ))}
              </TextField>
            ))}
            {duplicate ? (
              <Alert severity='warning'>
                Two fields use the same column. Choose a different column for
                one.
              </Alert>
            ) : null}
          </Box>
        ) : null}
        {step === 2 ? (
          <>
            <Typography
              role='status'
              variant='body2'
              sx={{ mb: 1, fontWeight: 600 }}
            >
              {good.length} of {checked.length} rows will import;{' '}
              {checked.length - good.length} have problems and will be skipped.
            </Typography>
            <Box sx={{ overflowX: 'auto' }}>
              <Table size='small' aria-label='Import preview'>
                <TableHead>
                  <TableRow>
                    <TableCell>Line</TableCell>
                    {fields.map((f) => (
                      <TableCell key={f.id}>{f.label}</TableCell>
                    ))}
                    <TableCell>Status</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {checked.map((c) => (
                    <TableRow
                      key={c.line}
                      sx={
                        c.problems.length
                          ? { '& td': { color: 'text.secondary' } }
                          : undefined
                      }
                    >
                      <TableCell>{c.line}</TableCell>
                      {fields.map((f) => (
                        <TableCell key={f.id}>{c.record[f.id]}</TableCell>
                      ))}
                      <TableCell
                        sx={{ fontWeight: c.problems.length ? 700 : 400 }}
                      >
                        {c.problems.length
                          ? `Skipped: ${c.problems.join('; ')}`
                          : 'Ready'}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </Box>
          </>
        ) : null}
      </Box>
      <Box sx={{ display: 'flex', gap: 1, justifyContent: 'space-between' }}>
        <Button disabled={step === 0} onClick={() => setStep(step - 1)}>
          Back
        </Button>
        {step < 2 ? (
          <Button
            variant='contained'
            disabled={step === 1 && (!complete || duplicate)}
            onClick={() => setStep(step + 1)}
          >
            {step === 0 ? 'Map columns' : 'Review import'}
          </Button>
        ) : (
          <Button
            variant='contained'
            disabled={!good.length}
            onClick={() => onImport(good.map((g) => g.record))}
          >
            Import {good.length} rows
          </Button>
        )}
      </Box>
    </Box>
  );
}
