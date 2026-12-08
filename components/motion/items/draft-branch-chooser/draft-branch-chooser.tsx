'use client';

import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Chip from '@mui/material/Chip';
import List from '@mui/material/List';
import ListItemButton from '@mui/material/ListItemButton';
import ListItemText from '@mui/material/ListItemText';
import Typography from '@mui/material/Typography';

export interface Draft {
  id: string;
  name: string;
  author: string;
  /** Paragraphs. */
  body: string[];
  /** Version of the main text this draft started from. */
  base: number;
}

/** Paragraph indexes that differ between two texts. */
export function changedParagraphs(a: string[], b: string[]) {
  return Array.from(
    { length: Math.max(a.length, b.length) },
    (_, i) => i
  ).filter((i) => a[i] !== b[i]);
}

/**
 * Several people drafted alternatives to the same text. Pick a draft to
 * read it against the main version, with changed paragraphs marked; drafts
 * started from an older version are flagged before you adopt one.
 * A Layerwake original.
 */
export function DraftBranchChooser({
  main,
  version,
  drafts,
  chosen,
  onChoose,
  onAdopt,
}: {
  main: string[];
  version: number;
  drafts: Draft[];
  chosen: string;
  onChoose: (id: string) => void;
  onAdopt: (draft: Draft) => void;
}) {
  const draft = drafts.find((d) => d.id === chosen);
  const body = draft?.body ?? main;
  const changed = draft ? changedParagraphs(main, draft.body) : [];
  const stale = draft && draft.base < version;

  return (
    <Box
      sx={{
        display: 'grid',
        gridTemplateColumns: {
          xs: 'minmax(0, 1fr)',
          sm: '190px minmax(0, 1fr)',
        },
        gap: 2,
      }}
    >
      <List
        dense
        aria-label='Drafts'
        sx={{
          border: 1,
          borderColor: 'divider',
          borderRadius: 1,
          alignSelf: 'start',
        }}
      >
        <ListItemButton
          selected={chosen === 'main'}
          aria-current={chosen === 'main' ? 'true' : undefined}
          onClick={() => onChoose('main')}
        >
          <ListItemText primary='Main' secondary={`Version ${version}`} />
        </ListItemButton>
        {drafts.map((d) => (
          <ListItemButton
            key={d.id}
            selected={chosen === d.id}
            aria-current={chosen === d.id ? 'true' : undefined}
            onClick={() => onChoose(d.id)}
          >
            <ListItemText
              primary={d.name}
              secondary={`${d.author}${d.base < version ? ' · outdated' : ''}`}
            />
          </ListItemButton>
        ))}
      </List>
      <Box sx={{ display: 'grid', gap: 1, minWidth: 0, alignContent: 'start' }}>
        <Box
          sx={{ display: 'grid', gap: 1 }}
          aria-label='Draft text'
          role='region'
        >
          {body.map((p, i) => (
            <Box
              key={i}
              sx={{
                pl: 1.5,
                borderLeft: 3,
                borderColor: changed.includes(i)
                  ? 'text.primary'
                  : 'transparent',
              }}
            >
              {changed.includes(i) ? (
                <Chip size='small' label='Changed' sx={{ mb: 0.5 }} />
              ) : null}
              <Typography variant='body2'>{p}</Typography>
            </Box>
          ))}
        </Box>
        {draft ? (
          <Button
            variant='contained'
            size='small'
            sx={{ justifySelf: 'start' }}
            disabled={!changed.length}
            onClick={() => onAdopt(draft)}
          >
            Use this draft
          </Button>
        ) : null}
        <Typography role='status' variant='body2' sx={{ fontWeight: 600 }}>
          {!draft
            ? `Main, version ${version}.`
            : !changed.length
              ? `“${draft.name}” matches Main.`
              : `“${draft.name}” changes ${changed.length} paragraph${changed.length === 1 ? '' : 's'}.${stale ? ` It started from version ${draft.base}, so check it against the latest text.` : ''}`}
        </Typography>
      </Box>
    </Box>
  );
}
