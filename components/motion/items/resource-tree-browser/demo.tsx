import Box from '@mui/material/Box';
import { LayerwakeMui } from '../../shared/mui-theme';
import { ResourceTreeBrowser, type Resource } from './resource-tree-browser';

const FILES: Resource[] = [
  {
    id: 'boats',
    label: 'Boats',
    children: [
      {
        id: 'cormorant',
        label: 'Cormorant',
        children: [
          {
            id: 'engine',
            label: 'Engine',
            children: [
              {
                id: 'impeller',
                label: 'Impeller log.pdf',
                kind: 'PDF',
                size: '240 KB',
                updated: '3 Jan',
              },
              {
                id: 'service',
                label: 'Service 2026.pdf',
                kind: 'PDF',
                size: '1.1 MB',
                updated: '12 Nov',
              },
            ],
          },
          {
            id: 'insurance',
            label: 'Insurance.pdf',
            kind: 'PDF',
            size: '380 KB',
            updated: '2 Feb',
          },
        ],
      },
      {
        id: 'halyard',
        label: 'Halyard',
        children: [
          {
            id: 'sails',
            label: 'Sail plan.png',
            kind: 'Image',
            size: '2.4 MB',
            updated: '20 Dec',
          },
        ],
      },
    ],
  },
  {
    id: 'harbor',
    label: 'Harbor',
    children: [
      {
        id: 'rules',
        label: 'Harbor rules.md',
        kind: 'Text',
        size: '6 KB',
        updated: '8 Jan',
      },
      {
        id: 'tides',
        label: 'Tide table 2027.csv',
        kind: 'Spreadsheet',
        size: '48 KB',
        updated: '30 Dec',
      },
    ],
  },
];

export default function Demo() {
  return (
    <LayerwakeMui>
      <Box sx={{ maxWidth: 600, mx: 'auto' }}>
        <ResourceTreeBrowser items={FILES} label='Club documents' />
      </Box>
    </LayerwakeMui>
  );
}
