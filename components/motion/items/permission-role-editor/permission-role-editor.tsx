'use client';

import { useState } from 'react';
import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Checkbox from '@mui/material/Checkbox';
import MenuItem from '@mui/material/MenuItem';
import Table from '@mui/material/Table';
import TableBody from '@mui/material/TableBody';
import TableCell from '@mui/material/TableCell';
import TableHead from '@mui/material/TableHead';
import TableRow from '@mui/material/TableRow';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';

export interface Permission {
  id: string;
  label: string;
}
export interface Role {
  id: string;
  label: string;
  /** Permissions every member of this role has; they can't be removed. */
  grants: string[];
  /** Permissions this role can never have. */
  denies: string[];
}
export interface Member {
  id: string;
  name: string;
  role: string;
  extra: string[];
}

export interface PermissionRoleEditorProps {
  members: Member[];
  roles: Role[];
  permissions: Permission[];
  onApply: (members: Member[]) => void;
}

const effective = (m: Member, roles: Role[]) => {
  const role = roles.find((r) => r.id === m.role)!;
  return new Set([
    ...role.grants,
    ...m.extra.filter((p) => !role.denies.includes(p)),
  ]);
};

/**
 * Assign roles and extra permissions. Permissions a role grants are shown
 * as inherited (checked and locked); ones a role forbids are locked off.
 * Changes are reviewed as a list before they are applied.
 */
export function PermissionRoleEditor({
  members,
  roles,
  permissions,
  onApply,
}: PermissionRoleEditorProps) {
  const [draft, setDraft] = useState(members);
  const [review, setReview] = useState(false);
  const update = (id: string, patch: Partial<Member>) =>
    setDraft((d) => d.map((m) => (m.id === id ? { ...m, ...patch } : m)));
  const changes = draft.flatMap((m) => {
    const before = members.find((x) => x.id === m.id)!;
    const out: string[] = [];
    if (before.role !== m.role)
      out.push(
        `${m.name}: role ${roles.find((r) => r.id === before.role)?.label} → ${roles.find((r) => r.id === m.role)?.label}`
      );
    const a = effective(before, roles);
    const b = effective(m, roles);
    for (const p of permissions) {
      if (!a.has(p.id) && b.has(p.id))
        out.push(`${m.name}: gains “${p.label}”`);
      if (a.has(p.id) && !b.has(p.id))
        out.push(`${m.name}: loses “${p.label}”`);
    }
    return out;
  });

  return (
    <Box sx={{ display: 'grid', gap: 1.5 }}>
      <Box sx={{ overflowX: 'auto' }}>
        <Table size='small' aria-label='Member permissions'>
          <TableHead>
            <TableRow>
              <TableCell>Member</TableCell>
              <TableCell>Role</TableCell>
              {permissions.map((p) => (
                <TableCell key={p.id} align='center'>
                  {p.label}
                </TableCell>
              ))}
            </TableRow>
          </TableHead>
          <TableBody>
            {draft.map((m) => {
              const role = roles.find((r) => r.id === m.role)!;
              return (
                <TableRow key={m.id}>
                  <TableCell
                    component='th'
                    scope='row'
                    sx={{ fontWeight: 600 }}
                  >
                    {m.name}
                  </TableCell>
                  <TableCell>
                    <TextField
                      select
                      size='small'
                      value={m.role}
                      onChange={(e) => update(m.id, { role: e.target.value })}
                      slotProps={{
                        htmlInput: { 'aria-label': `${m.name}’s role` },
                      }}
                      sx={{ minWidth: 110 }}
                    >
                      {roles.map((r) => (
                        <MenuItem key={r.id} value={r.id}>
                          {r.label}
                        </MenuItem>
                      ))}
                    </TextField>
                  </TableCell>
                  {permissions.map((p) => {
                    const inherited = role.grants.includes(p.id);
                    const denied = role.denies.includes(p.id);
                    const why = inherited
                      ? `inherited from ${role.label}`
                      : denied
                        ? `not allowed for ${role.label}`
                        : '';
                    return (
                      <TableCell
                        key={p.id}
                        align='center'
                        title={why || undefined}
                      >
                        <Checkbox
                          size='small'
                          checked={
                            inherited || (!denied && m.extra.includes(p.id))
                          }
                          disabled={inherited || denied}
                          onChange={(e) =>
                            update(m.id, {
                              extra: e.target.checked
                                ? [...m.extra, p.id]
                                : m.extra.filter((x) => x !== p.id),
                            })
                          }
                          slotProps={{
                            input: {
                              'aria-label': `${m.name}: ${p.label}${why ? ` (${why})` : ''}`,
                            },
                          }}
                        />
                      </TableCell>
                    );
                  })}
                </TableRow>
              );
            })}
          </TableBody>
        </Table>
      </Box>
      <Typography variant='caption' color='text.secondary'>
        Locked boxes come from the role. Hover or focus one to see why.
      </Typography>
      {review ? (
        <Alert severity='info' sx={{ display: 'block' }}>
          <Typography sx={{ fontWeight: 700 }}>
            Review {changes.length} change{changes.length === 1 ? '' : 's'}
          </Typography>
          <Box component='ul' sx={{ m: '4px 0 8px', pl: 2.5 }}>
            {changes.map((c) => (
              <li key={c}>{c}</li>
            ))}
          </Box>
          <Box sx={{ display: 'flex', gap: 1 }}>
            <Button
              size='small'
              variant='contained'
              onClick={() => {
                onApply(draft);
                setReview(false);
              }}
            >
              Apply changes
            </Button>
            <Button size='small' onClick={() => setReview(false)}>
              Keep editing
            </Button>
          </Box>
        </Alert>
      ) : (
        <Box sx={{ display: 'flex', gap: 1 }}>
          <Button
            variant='contained'
            disabled={!changes.length}
            onClick={() => setReview(true)}
          >
            Review changes{changes.length ? ` (${changes.length})` : ''}
          </Button>
          <Button disabled={!changes.length} onClick={() => setDraft(members)}>
            Discard
          </Button>
        </Box>
      )}
    </Box>
  );
}
