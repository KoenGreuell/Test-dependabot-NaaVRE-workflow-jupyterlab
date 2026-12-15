import React from 'react';
import Edit from '@mui/icons-material/Edit';
import IconButton from '@mui/material/IconButton';
import Tooltip from '@mui/material/Tooltip';

export function EditDraftComponent({ onClick }: { onClick: () => void }) {
  return (
    <Tooltip title="Edit draft component">
      <IconButton
        aria-label="Edit draft component"
        size="small"
        onClick={event => {
          event.stopPropagation();
          onClick();
        }}
        onMouseDown={event => event.stopPropagation()}
        onMouseUp={event => event.stopPropagation()}
      >
        <Edit fontSize="small" />
      </IconButton>
    </Tooltip>
  );
}
