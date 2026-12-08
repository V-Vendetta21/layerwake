'use client';

import Box from '@mui/material/Box';
import Radio from '@mui/material/Radio';
import Typography from '@mui/material/Typography';

export interface CardChoice {
  id: string;
  title: string;
  detail: string;
  meta?: string;
}

export interface CardChoiceGroupProps {
  name: string;
  legend: string;
  choices: CardChoice[];
  value: string;
  onChange: (id: string) => void;
}

/**
 * Radio choices presented as whole clickable cards. Each card is a label
 * around a real radio, so clicking anywhere selects it and arrow keys move
 * between cards.
 */
export function CardChoiceGroup({
  name,
  legend,
  choices,
  value,
  onChange,
}: CardChoiceGroupProps) {
  return (
    <Box
      component='fieldset'
      sx={{ border: 0, p: 0, m: 0, display: 'grid', gap: 1.25 }}
    >
      <Typography component='legend' sx={{ fontWeight: 700, mb: 1 }}>
        {legend}
      </Typography>
      {choices.map((choice) => {
        const selected = value === choice.id;
        return (
          <Box
            key={choice.id}
            component='label'
            sx={{
              display: 'flex',
              gap: 1,
              alignItems: 'flex-start',
              p: 1.5,
              borderRadius: 1.5,
              border: 1,
              borderColor: selected ? 'text.primary' : 'divider',
              outline: selected ? '1px solid' : 'none',
              outlineColor: 'text.primary',
              cursor: 'pointer',
              transition: (t) =>
                t.transitions.create(['border-color', 'background-color']),
              bgcolor: selected ? 'action.selected' : 'background.paper',
              '&:hover': { borderColor: 'text.secondary' },
              '&:has(:focus-visible)': {
                outline: '2px solid',
                outlineColor: 'primary.main',
                outlineOffset: 2,
              },
            }}
          >
            <Radio
              name={name}
              value={choice.id}
              checked={selected}
              onChange={() => onChange(choice.id)}
              sx={{ mt: -0.75, ml: -0.75 }}
            />
            <Box sx={{ flex: 1 }}>
              <Typography sx={{ fontWeight: 700 }}>{choice.title}</Typography>
              <Typography variant='body2' color='text.secondary'>
                {choice.detail}
              </Typography>
            </Box>
            {choice.meta ? (
              <Typography sx={{ fontWeight: 700, whiteSpace: 'nowrap' }}>
                {choice.meta}
              </Typography>
            ) : null}
          </Box>
        );
      })}
    </Box>
  );
}
