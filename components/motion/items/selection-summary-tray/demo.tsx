import { useEffect, useRef, useState } from 'react';
import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import Checkbox from '@mui/material/Checkbox';
import FormControlLabel from '@mui/material/FormControlLabel';
import FormGroup from '@mui/material/FormGroup';
import { LayerwakeMui } from '../../shared/mui-theme';
import { SelectionSummaryTray } from './selection-summary-tray';

const PHOTOS = [
  'Dawn at anchor',
  'Gull Point light',
  'Reefed main',
  'Harbor wall',
  'Night watch',
  'Spinnaker run',
].map((label, i) => ({ id: `ph${i}`, label }));

export default function Demo() {
  const [items, setItems] = useState(PHOTOS);
  const [selected, setSelected] = useState<string[]>([]);
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState<string | null>(null);
  const timer = useRef<number>(undefined);
  useEffect(() => () => window.clearTimeout(timer.current), []);
  const chosen = items.filter((i) => selected.includes(i.id));
  return (
    <LayerwakeMui>
      <Box sx={{ maxWidth: 420, mx: 'auto', display: 'grid', gap: 1.5 }}>
        <FormGroup>
          {items.map((item) => (
            <FormControlLabel
              key={item.id}
              label={item.label}
              control={
                <Checkbox
                  checked={selected.includes(item.id)}
                  onChange={(e) =>
                    setSelected((s) =>
                      e.target.checked
                        ? [...s, item.id]
                        : s.filter((id) => id !== item.id)
                    )
                  }
                />
              }
            />
          ))}
        </FormGroup>
        {result ? (
          <Alert severity='success' onClose={() => setResult(null)}>
            {result}
          </Alert>
        ) : null}
        <SelectionSummaryTray
          selected={chosen}
          onRemove={(id) => setSelected((s) => s.filter((x) => x !== id))}
          onClear={() => setSelected([])}
          actionLabel='Archive'
          busy={busy}
          onAction={() => {
            setBusy(true);
            // Simulated: archives locally after a short delay.
            timer.current = window.setTimeout(() => {
              setItems((all) => all.filter((i) => !selected.includes(i.id)));
              setResult(
                `Archived ${chosen.length}: ${chosen.map((c) => c.label).join(', ')}.`
              );
              setSelected([]);
              setBusy(false);
            }, 600);
          }}
        />
      </Box>
    </LayerwakeMui>
  );
}
