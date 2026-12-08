import { useState } from 'react';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import { LayerwakeMui } from '../../shared/mui-theme';
import {
  PermissionRoleEditor,
  type Member,
  type Permission,
  type Role,
} from './permission-role-editor';

const PERMISSIONS: Permission[] = [
  { id: 'view', label: 'View logs' },
  { id: 'edit', label: 'Edit plans' },
  { id: 'billing', label: 'Billing' },
];
const ROLES: Role[] = [
  { id: 'guest', label: 'Guest', grants: ['view'], denies: ['billing'] },
  { id: 'crew', label: 'Crew', grants: ['view', 'edit'], denies: [] },
  {
    id: 'owner',
    label: 'Owner',
    grants: ['view', 'edit', 'billing'],
    denies: [],
  },
];

export default function Demo() {
  const [members, setMembers] = useState<Member[]>([
    { id: 'm1', name: 'Ada', role: 'crew', extra: [] },
    { id: 'm2', name: 'Tomas', role: 'guest', extra: [] },
    { id: 'm3', name: 'Ines', role: 'owner', extra: [] },
  ]);
  return (
    <LayerwakeMui>
      <Box sx={{ maxWidth: 600, mx: 'auto', display: 'grid', gap: 1.5 }}>
        <PermissionRoleEditor
          key={JSON.stringify(members)}
          members={members}
          roles={ROLES}
          permissions={PERMISSIONS}
          onApply={setMembers}
        />
        <Typography role='status' variant='caption' color='text.secondary'>
          Applied:{' '}
          {members
            .map(
              (m) =>
                `${m.name} (${ROLES.find((r) => r.id === m.role)!.label}${m.extra.length ? ` + ${m.extra.join(', ')}` : ''})`
            )
            .join(', ')}
        </Typography>
      </Box>
    </LayerwakeMui>
  );
}
