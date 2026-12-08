import Box from '@mui/material/Box';
import { LayerwakeMui } from '../../shared/mui-theme';
import {
  ResourceBreadcrumbNavigator,
  type Node,
} from './resource-breadcrumb-navigator';

const TREE: Node = {
  id: 'root',
  name: 'Boat files',
  children: [
    {
      id: 'voyages',
      name: 'Voyages',
      children: [
        {
          id: 'autumn',
          name: 'Autumn passage',
          children: [
            { id: 'a1', name: 'Plan.pdf' },
            { id: 'a2', name: 'Crew.xlsx' },
          ],
        },
        {
          id: 'spring',
          name: 'Spring shakedown',
          children: [{ id: 's1', name: 'Checklist.pdf' }],
        },
        { id: 'race', name: 'Winter series', children: [] },
      ],
    },
    {
      id: 'manuals',
      name: 'Manuals',
      children: [
        { id: 'engine', name: 'Engine.pdf' },
        { id: 'radio', name: 'Radio.pdf' },
      ],
    },
    { id: 'readme', name: 'Read me.txt' },
  ],
};

export default function Demo() {
  return (
    <LayerwakeMui>
      <Box sx={{ maxWidth: 480, mx: 'auto' }}>
        <ResourceBreadcrumbNavigator root={TREE} initial='autumn' />
      </Box>
    </LayerwakeMui>
  );
}
