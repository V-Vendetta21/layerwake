'use client';

import { useId, useLayoutEffect, useRef, useState } from 'react';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import FormControlLabel from '@mui/material/FormControlLabel';
import MenuItem from '@mui/material/MenuItem';
import Slider from '@mui/material/Slider';
import Switch from '@mui/material/Switch';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';

export interface CopySet {
  id: string;
  label: string;
  title: string;
  body: string;
  action: string;
}

/**
 * Put real-world copy into a card and squeeze it: long words, unbroken
 * links and translated labels. Every part is measured after each change and
 * overflow is reported in pixels, so a layout bug is found before release.
 * A Layerwake original.
 */
export function ResponsiveCopyStressTest({ sets }: { sets: CopySet[] }) {
  const [setId, setSetId] = useState(sets[0].id);
  const [width, setWidth] = useState(360);
  const [breakAnywhere, setBreakAnywhere] = useState(false);
  const [report, setReport] = useState<string[]>([]);
  const card = useRef<HTMLDivElement>(null);
  const widthId = useId();
  const copy = sets.find((s) => s.id === setId) ?? sets[0];

  useLayoutEffect(() => {
    const root = card.current;
    if (!root) return;
    const found: string[] = [];
    root.querySelectorAll<HTMLElement>('[data-part]').forEach((el) => {
      const over = el.scrollWidth - el.clientWidth;
      if (over > 1) found.push(`${el.dataset.part} overflows by ${over} px`);
    });
    const outer = root.scrollWidth - root.clientWidth;
    if (outer > 1 && !found.length) found.push(`Card overflows by ${outer} px`);
    setReport(found);
  }, [copy, width, breakAnywhere]);

  const wrap = breakAnywhere
    ? { overflowWrap: 'anywhere' as const }
    : { overflowWrap: 'normal' as const };

  return (
    <Box sx={{ display: 'grid', gap: 2 }}>
      <Box
        sx={{ display: 'flex', gap: 2, flexWrap: 'wrap', alignItems: 'center' }}
      >
        <TextField
          select
          size='small'
          label='Copy'
          value={setId}
          onChange={(e) => setSetId(e.target.value)}
          sx={{ minWidth: 180 }}
        >
          {sets.map((s) => (
            <MenuItem key={s.id} value={s.id}>
              {s.label}
            </MenuItem>
          ))}
        </TextField>
        <FormControlLabel
          control={
            <Switch
              checked={breakAnywhere}
              onChange={(e) => setBreakAnywhere(e.target.checked)}
            />
          }
          label='Break long words'
        />
      </Box>
      <Box>
        <Typography id={widthId} variant='body2'>
          Card width: {width} px
        </Typography>
        <Slider
          aria-labelledby={widthId}
          min={200}
          max={520}
          step={20}
          value={width}
          onChange={(_, v) => setWidth(v as number)}
          sx={{ maxWidth: 360 }}
        />
      </Box>
      <Box sx={{ overflow: 'hidden' }}>
        <Box
          ref={card}
          sx={{
            width,
            p: 2,
            border: 1,
            borderColor: 'divider',
            borderRadius: 1,
            overflow: 'hidden',
            display: 'grid',
            gap: 1,
          }}
        >
          <Typography
            data-part='Title'
            sx={{ fontWeight: 700, fontSize: 18, ...wrap, overflow: 'hidden' }}
          >
            {copy.title}
          </Typography>
          <Typography
            data-part='Body'
            variant='body2'
            color='text.secondary'
            sx={{ ...wrap, overflow: 'hidden' }}
          >
            {copy.body}
          </Typography>
          <Box
            data-part='Button row'
            sx={{ display: 'flex', overflow: 'hidden' }}
          >
            <Button
              variant='contained'
              size='small'
              sx={{ whiteSpace: 'nowrap', flex: 'none' }}
            >
              {copy.action}
            </Button>
          </Box>
        </Box>
      </Box>
      <Typography role='status' variant='body2' sx={{ fontWeight: 600 }}>
        {report.length
          ? `${report.join('. ')}.`
          : `No overflow at ${width} px.`}
      </Typography>
    </Box>
  );
}
