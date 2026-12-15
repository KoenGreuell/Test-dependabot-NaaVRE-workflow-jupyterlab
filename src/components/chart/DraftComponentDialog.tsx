import React, { useEffect, useRef, useState } from 'react';
import Alert from '@mui/material/Alert';
import Button from '@mui/material/Button';
import Dialog from '@mui/material/Dialog';
import DialogActions from '@mui/material/DialogActions';
import DialogContent from '@mui/material/DialogContent';
import DialogTitle from '@mui/material/DialogTitle';
import FormControl from '@mui/material/FormControl';
import IconButton from '@mui/material/IconButton';
import InputLabel from '@mui/material/InputLabel';
import MenuItem from '@mui/material/MenuItem';
import Select from '@mui/material/Select';
import Stack from '@mui/material/Stack';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';
import AddIcon from '@mui/icons-material/Add';
import DeleteOutlineIcon from '@mui/icons-material/DeleteOutline';

import {
  ICell,
  VariableType
} from '../../naavre-common/types/NaaVRECatalogue/WorkflowCells';

const VARIABLE_TYPES: VariableType[] = ['str', 'int', 'float', 'list'];
const DEFAULT_TYPE: VariableType = 'str';

export interface IDraftComponentVariable {
  name: string;
  type: VariableType;
  originalName?: string;
}

export interface IDraftComponentDefinition {
  title: string;
  description: string;
  inputs: IDraftComponentVariable[];
  outputs: IDraftComponentVariable[];
}

function toVariables(
  variables: Array<{ name: string; type: VariableType | null }> | undefined
): IDraftComponentVariable[] {
  return (variables ?? []).map(variable => ({
    name: variable.name,
    type: variable.type ?? DEFAULT_TYPE,
    originalName: variable.name
  }));
}

function VariableListEditor({
  label,
  variables,
  setVariables
}: {
  label: string;
  variables: IDraftComponentVariable[];
  setVariables: (variables: IDraftComponentVariable[]) => void;
}) {
  const [focusIndex, setFocusIndex] = useState<number | null>(null);
  const nameFieldRefs = useRef<Array<HTMLInputElement | null>>([]);

  useEffect(() => {
    if (focusIndex === null) {
      return;
    }

    const nameField = nameFieldRefs.current[focusIndex];
    nameField?.focus();
    nameField?.select();
    setFocusIndex(null);
  }, [focusIndex, variables]);

  const update = (index: number, patch: Partial<IDraftComponentVariable>) => {
    setVariables(
      variables.map((variable, i) =>
        i === index ? { ...variable, ...patch } : variable
      )
    );
  };

  return (
    <>
      <Stack
        direction="row"
        sx={{ mt: 2, alignItems: 'center', justifyContent: 'space-between' }}
      >
        <Typography variant="subtitle2">{label}</Typography>
        <Button
          size="small"
          startIcon={<AddIcon />}
          onClick={() => {
            setFocusIndex(variables.length);
            setVariables([...variables, { name: '', type: DEFAULT_TYPE }]);
          }}
        >
          Add
        </Button>
      </Stack>
      {variables.length === 0 && (
        <Typography variant="body2" sx={{ color: 'text.secondary', mb: 1 }}>
          No {label.toLowerCase()} yet.
        </Typography>
      )}
      {variables.map((variable, index) => (
        <Stack
          key={`${variable.originalName ?? 'new'}-${index}`}
          direction="row"
          spacing={1}
          sx={{ mt: 1 }}
        >
          <TextField
            size="small"
            label="Name"
            value={variable.name}
            onChange={event => update(index, { name: event.target.value })}
            inputRef={element => {
              nameFieldRefs.current[index] = element;
            }}
            sx={{ flex: 2 }}
          />
          <FormControl size="small" sx={{ flex: 1 }}>
            <InputLabel>Type</InputLabel>
            <Select
              label="Type"
              value={variable.type}
              onChange={event =>
                update(index, { type: event.target.value as VariableType })
              }
            >
              {VARIABLE_TYPES.map(type => (
                <MenuItem key={type} value={type}>
                  {type}
                </MenuItem>
              ))}
            </Select>
          </FormControl>
          <IconButton
            aria-label={`Remove ${label} ${index + 1}`}
            onClick={() =>
              setVariables(variables.filter((_, i) => i !== index))
            }
          >
            <DeleteOutlineIcon />
          </IconButton>
        </Stack>
      ))}
    </>
  );
}

export function DraftComponentDialog({
  open,
  initialCell,
  onClose,
  onSave,
  isTitleAvailable
}: {
  open: boolean;
  initialCell: ICell | null;
  onClose: () => void;
  onSave: (definition: IDraftComponentDefinition) => void | Promise<void>;
  isTitleAvailable: (title: string) => Promise<boolean>;
}) {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [inputs, setInputs] = useState<IDraftComponentVariable[]>([]);
  const [outputs, setOutputs] = useState<IDraftComponentVariable[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const wasOpen = useRef(false);

  useEffect(() => {
    if (open && !wasOpen.current) {
      setTitle(initialCell?.title ?? '');
      setDescription(initialCell?.description ?? '');
      setInputs(toVariables(initialCell?.inputs));
      setOutputs(toVariables(initialCell?.outputs));
      setError(null);
    }
    wasOpen.current = open;
  }, [open, initialCell]);

  const trimmedTitle = title.trim();
  const allVariables = [...inputs, ...outputs];
  const names = allVariables.map(variable => variable.name.trim());
  const duplicateNames = names.filter(
    (name, index) => name !== '' && names.indexOf(name) !== index
  );
  const hasEmptyName = names.some(name => name === '');
  const hasDuplicateName = duplicateNames.length > 0;
  const isValid =
    trimmedTitle !== '' && !hasEmptyName && !hasDuplicateName && !saving;

  const handleSave = async () => {
    if (!isValid) {
      return;
    }

    setSaving(true);
    setError(null);
    try {
      if (trimmedTitle !== initialCell?.title) {
        if (!(await isTitleAvailable(trimmedTitle))) {
          setError(
            'A workflow component with this title already exists in the catalogue.'
          );
          return;
        }
      }

      await onSave({
        title: trimmedTitle,
        description: description.trim(),
        inputs: inputs.map(variable => ({
          ...variable,
          name: variable.name.trim()
        })),
        outputs: outputs.map(variable => ({
          ...variable,
          name: variable.name.trim()
        }))
      });
      onClose();
    } catch (saveError) {
      console.error(
        'Failed to save draft workflow component definition',
        saveError
      );
      setError(
        saveError instanceof Error ? saveError.message : String(saveError)
      );
    } finally {
      setSaving(false);
    }
  };

  return (
    <Dialog
      aria-labelledby="draft-component-dialog-title"
      open={open}
      onClose={() => {
        if (!saving) {
          onClose();
        }
      }}
      maxWidth="sm"
      fullWidth
    >
      <DialogTitle id="draft-component-dialog-title">
        Edit draft component
      </DialogTitle>
      <DialogContent>
        <TextField
          autoFocus
          fullWidth
          required
          label="Title"
          value={title}
          onChange={event => {
            setTitle(event.target.value);
            setError(null);
          }}
          sx={{ mt: 1 }}
        />
        <TextField
          fullWidth
          multiline
          minRows={2}
          label="Description"
          value={description}
          onChange={event => setDescription(event.target.value)}
          sx={{ mt: 1 }}
        />
        <VariableListEditor
          label="Inputs"
          variables={inputs}
          setVariables={setInputs}
        />
        <VariableListEditor
          label="Outputs"
          variables={outputs}
          setVariables={setOutputs}
        />
        {trimmedTitle === '' && (
          <Alert severity="error" sx={{ mt: 2 }}>
            A title is required.
          </Alert>
        )}
        {hasEmptyName && (
          <Alert severity="error" sx={{ mt: 2 }}>
            Every input and output needs a name.
          </Alert>
        )}
        {hasDuplicateName && (
          <Alert severity="error" sx={{ mt: 2 }}>
            Input and output names must be unique:{' '}
            {Array.from(new Set(duplicateNames)).join(', ')}
          </Alert>
        )}
        {error !== null && (
          <Alert severity="error" sx={{ mt: 2 }}>
            {error}
          </Alert>
        )}
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose} disabled={saving}>
          Cancel
        </Button>
        <Button
          variant="contained"
          disabled={!isValid}
          onClick={() => void handleSave()}
        >
          Save
        </Button>
      </DialogActions>
    </Dialog>
  );
}
