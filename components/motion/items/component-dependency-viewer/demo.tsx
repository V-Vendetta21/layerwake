import Box from '@mui/material/Box';
import { LayerwakeMui } from '../../shared/mui-theme';
import {
  ComponentDependencyViewer,
  type Graph,
} from './component-dependency-viewer';

// Fixture: a small app's component graph.
const GRAPH: Graph = {
  'Booking page': ['Berth table', 'Booking form', 'Toast'],
  'Berth table': ['Checkbox', 'Icon button', 'Status chip'],
  'Booking form': ['Text field', 'Date picker', 'Button'],
  'Date picker': ['Icon button', 'Popover', 'Text field'],
  'Icon button': ['Icon'],
  Button: ['Icon'],
  Popover: ['Focus trap'],
  Toast: ['Button', 'Icon button'],
  'Status chip': ['Icon'],
  'Text field': [],
  Checkbox: ['Icon'],
  Icon: [],
  'Focus trap': [],
};

export default function Demo() {
  return (
    <LayerwakeMui>
      <Box sx={{ maxWidth: 600, mx: 'auto' }}>
        <ComponentDependencyViewer graph={GRAPH} />
      </Box>
    </LayerwakeMui>
  );
}
