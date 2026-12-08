'use client';

import Accordion from '@mui/material/Accordion';
import AccordionDetails from '@mui/material/AccordionDetails';
import AccordionSummary from '@mui/material/AccordionSummary';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Checkbox from '@mui/material/Checkbox';
import Chip from '@mui/material/Chip';
import FormControlLabel from '@mui/material/FormControlLabel';
import FormGroup from '@mui/material/FormGroup';
import Typography from '@mui/material/Typography';
import ExpandMore from '@mui/icons-material/ExpandMore';

export interface Facet {
  id: string;
  label: string;
}
/** Selected values per facet id. */
export type FacetSelection = Record<string, string[]>;

export function matchesFacets<T extends Record<string, string>>(
  item: T,
  selection: FacetSelection,
  skip?: string
) {
  return Object.entries(selection).every(
    ([facet, values]) =>
      facet === skip || values.length === 0 || values.includes(item[facet])
  );
}

export interface FacetedFilterPanelProps<T extends Record<string, string>> {
  items: T[];
  facets: Facet[];
  value: FacetSelection;
  onChange: (value: FacetSelection) => void;
}

/**
 * Filter by several facets at once. Each option's count shows how many
 * results it would give with the other facets applied, so no choice leads
 * to an unexpected empty list.
 */
export function FacetedFilterPanel<T extends Record<string, string>>({
  items,
  facets,
  value,
  onChange,
}: FacetedFilterPanelProps<T>) {
  const active = facets.flatMap((f) =>
    (value[f.id] ?? []).map((v) => ({ facet: f, value: v }))
  );
  const set = (facet: string, values: string[]) =>
    onChange({ ...value, [facet]: values });

  return (
    <Box sx={{ display: 'grid', gap: 1.5 }}>
      <Box
        sx={{
          display: 'flex',
          gap: 1,
          flexWrap: 'wrap',
          alignItems: 'center',
          minHeight: 32,
        }}
        aria-label='Active filters'
        role='group'
      >
        {active.length === 0 ? (
          <Typography variant='body2' color='text.secondary'>
            No filters applied.
          </Typography>
        ) : (
          <>
            {active.map(({ facet, value: v }) => (
              <Chip
                key={`${facet.id}:${v}`}
                label={`${facet.label}: ${v}`}
                onDelete={() =>
                  set(
                    facet.id,
                    (value[facet.id] ?? []).filter((x) => x !== v)
                  )
                }
                size='small'
              />
            ))}
            <Button size='small' onClick={() => onChange({})}>
              Clear all
            </Button>
          </>
        )}
      </Box>
      <Box>
        {facets.map((facet) => {
          const options = [...new Set(items.map((i) => i[facet.id]))].sort();
          const chosen = value[facet.id] ?? [];
          return (
            <Accordion
              key={facet.id}
              defaultExpanded
              disableGutters
              variant='outlined'
            >
              <AccordionSummary expandIcon={<ExpandMore />}>
                <Typography sx={{ fontWeight: 700 }}>
                  {facet.label}
                  {chosen.length ? ` (${chosen.length})` : ''}
                </Typography>
              </AccordionSummary>
              <AccordionDetails sx={{ pt: 0 }}>
                <FormGroup>
                  {options.map((option) => {
                    const count = items.filter(
                      (i) =>
                        i[facet.id] === option &&
                        matchesFacets(i, value, facet.id)
                    ).length;
                    return (
                      <FormControlLabel
                        key={option}
                        control={
                          <Checkbox
                            size='small'
                            checked={chosen.includes(option)}
                            onChange={(e) =>
                              set(
                                facet.id,
                                e.target.checked
                                  ? [...chosen, option]
                                  : chosen.filter((x) => x !== option)
                              )
                            }
                          />
                        }
                        label={`${option} (${count})`}
                        disabled={count === 0 && !chosen.includes(option)}
                      />
                    );
                  })}
                </FormGroup>
              </AccordionDetails>
            </Accordion>
          );
        })}
      </Box>
    </Box>
  );
}
