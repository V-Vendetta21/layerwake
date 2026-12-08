'use client';

import { useState } from 'react';
import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import Check from '@mui/icons-material/Check';
import Close from '@mui/icons-material/Close';
import EditOutlined from '@mui/icons-material/EditOutlined';
import {
  DataGrid,
  GridActionsCellItem,
  GridRowModes,
  type GridColDef,
  type GridRowModesModel,
} from '@mui/x-data-grid';

export interface InventoryItem {
  id: string;
  name: string;
  quantity: number;
}

/** Problems with an edited row, or an empty list when it can be saved. */
export function inventoryErrors(row: InventoryItem) {
  const errors: string[] = [];
  if (!String(row.name).trim()) errors.push('Name can’t be empty.');
  if (!Number.isInteger(row.quantity) || row.quantity < 0 || row.quantity > 999)
    errors.push('Quantity must be a whole number from 0 to 999.');
  return errors;
}

/**
 * Edit rows in place with explicit Save and Cancel. Invalid values are
 * rejected with a message and the row stays in edit mode; Cancel restores
 * the stored values. The free MIT Data Grid's row editing does the work.
 */
export function EditableInventoryGrid({
  rows,
  onChange,
}: {
  rows: InventoryItem[];
  onChange: (rows: InventoryItem[]) => void;
}) {
  const [modes, setModes] = useState<GridRowModesModel>({});
  const [message, setMessage] = useState<{
    kind: 'success' | 'error';
    text: string;
  } | null>(null);

  const columns: GridColDef<InventoryItem>[] = [
    {
      field: 'name',
      headerName: 'Item',
      flex: 1,
      minWidth: 140,
      editable: true,
    },
    {
      field: 'quantity',
      headerName: 'Quantity',
      type: 'number',
      width: 110,
      editable: true,
    },
    {
      field: 'actions',
      type: 'actions',
      headerName: 'Actions',
      width: 100,
      getActions: ({ id, row }) =>
        modes[id]?.mode === GridRowModes.Edit
          ? [
              <GridActionsCellItem
                key='save'
                icon={<Check />}
                label={`Save ${row.name}`}
                onClick={() =>
                  setModes({ ...modes, [id]: { mode: GridRowModes.View } })
                }
              />,
              <GridActionsCellItem
                key='cancel'
                icon={<Close />}
                label={`Cancel editing ${row.name}`}
                onClick={() => {
                  setModes({
                    ...modes,
                    [id]: {
                      mode: GridRowModes.View,
                      ignoreModifications: true,
                    },
                  });
                  setMessage({
                    kind: 'success',
                    text: `Kept the stored values for ${row.name}.`,
                  });
                }}
              />,
            ]
          : [
              <GridActionsCellItem
                key='edit'
                icon={<EditOutlined />}
                label={`Edit ${row.name}`}
                onClick={() =>
                  setModes({ ...modes, [id]: { mode: GridRowModes.Edit } })
                }
              />,
            ],
    },
  ];

  return (
    <Box
      sx={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1fr)', gap: 1 }}
    >
      <Box sx={{ height: 280 }}>
        <DataGrid
          rows={rows}
          columns={columns}
          label='Inventory'
          editMode='row'
          rowModesModel={modes}
          onRowModesModelChange={setModes}
          processRowUpdate={(next) => {
            const errors = inventoryErrors(next);
            if (errors.length) throw new Error(errors.join(' '));
            const cleaned = { ...next, name: next.name.trim() };
            onChange(rows.map((r) => (r.id === cleaned.id ? cleaned : r)));
            setMessage({
              kind: 'success',
              text: `Saved ${cleaned.name}: ${cleaned.quantity}.`,
            });
            return cleaned;
          }}
          onProcessRowUpdateError={(error: Error) =>
            setMessage({ kind: 'error', text: `Not saved. ${error.message}` })
          }
          hideFooter
          density='compact'
        />
      </Box>
      <Box role='status' aria-live='polite'>
        {message ? (
          <Alert severity={message.kind}>{message.text}</Alert>
        ) : (
          <Typography variant='body2' color='text.secondary'>
            Use Edit on a row, change it, then Save or Cancel. Enter saves;
            Escape cancels.
          </Typography>
        )}
      </Box>
    </Box>
  );
}
