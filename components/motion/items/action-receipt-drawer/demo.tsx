import { useState } from 'react';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Typography from '@mui/material/Typography';
import { LayerwakeMui } from '../../shared/mui-theme';
import { ActionReceiptDrawer, type Receipt } from './action-receipt-drawer';

let next = 4810;

export default function Demo() {
  const [receipts, setReceipts] = useState<Receipt[]>([]);
  const [open, setOpen] = useState(false);
  const [seen, setSeen] = useState(0);
  const [berth, setBerth] = useState('C14');
  const [reminders, setReminders] = useState(0);

  const add = (r: Omit<Receipt, 'id' | 'at'>) => {
    const id = `LW-${next++}`;
    setReceipts((all) => [{ ...r, id, at: 'just now' }, ...all]);
    return id;
  };
  const mark = (id: string) =>
    setReceipts((all) =>
      all.map((r) =>
        r.id === id ? { ...r, undone: true, undo: undefined } : r
      )
    );

  const moveBerth = () => {
    const from = berth;
    const to = from === 'C14' ? 'D02' : 'C14';
    setBerth(to);
    const id = add({
      summary: `Moved Halyard to berth ${to}`,
      detail: `Was ${from}`,
      undo: () => {
        setBerth(from);
        mark(id);
      },
    });
  };

  return (
    <LayerwakeMui>
      <Box
        sx={{
          maxWidth: 420,
          mx: 'auto',
          display: 'grid',
          gap: 1.5,
          minHeight: 300,
        }}
      >
        <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap' }}>
          <Button variant='contained' size='small' onClick={moveBerth}>
            Move Halyard
          </Button>
          <Button
            variant='contained'
            size='small'
            onClick={() => {
              setReminders((n) => n + 1);
              add({
                summary: 'Sent a payment reminder to Kestrel',
                detail: 'Email, invoice 2027-014',
              });
            }}
          >
            Send reminder
          </Button>
          <ActionReceiptDrawer
            receipts={receipts}
            open={open}
            unread={receipts.length - seen}
            onOpenChange={(o) => {
              setOpen(o);
              if (o) setSeen(receipts.length);
            }}
          />
        </Box>
        <Typography role='status' variant='body2'>
          Halyard is at berth {berth}. Reminders sent: {reminders}.
        </Typography>
      </Box>
    </LayerwakeMui>
  );
}
