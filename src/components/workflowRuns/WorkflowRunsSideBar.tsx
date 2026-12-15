import React, { useContext, useEffect, useRef, useState } from 'react';
import Box from '@mui/material/Box';
import Chip from '@mui/material/Chip';
import CircularProgress from '@mui/material/CircularProgress';
import IconButton from '@mui/material/IconButton';
import LinearProgress from '@mui/material/LinearProgress';
import List from '@mui/material/List';
import ListItem from '@mui/material/ListItem';
import ListItemText from '@mui/material/ListItemText';
import Tooltip from '@mui/material/Tooltip';
import OpenInNewIcon from '@mui/icons-material/OpenInNew';
import RefreshIcon from '@mui/icons-material/Refresh';
import { ThemeProvider } from '@mui/material/styles';

import {
  ArgoWorkflowPhase,
  IArgoWorkflowRun,
  IArgoWorkflowStatus
} from '../../naavre-common/types/NaaVRECatalogue/WorkflowRuns';
import { ISettings, SettingsContext } from '../../settings';
import { theme } from '../../Theme';
import { useCatalogueList } from '../../hooks/use-catalogue-list';
import { ListFilter } from '../common/ListFilter';
import { PageNav } from '../common/PageNav';
import {
  checkWorkflowRunStatus,
  isWorkflowRunActive,
  WORKFLOW_STATUS_POLL_INTERVAL
} from './workflowRunStatus';
import { TooltipOverflowLabel } from '../common/TooltipOverflowLabel';

function useWorkflowRunWatcher(
  run: IArgoWorkflowRun,
  settings: ISettings,
  onStatus: (status: Partial<IArgoWorkflowStatus>) => void
) {
  const active = isWorkflowRunActive(run.phase);
  const runRef = useRef(run);
  runRef.current = run;
  const onStatusRef = useRef(onStatus);
  onStatusRef.current = onStatus;
  const { workflowServiceUrl, virtualLab } = settings;

  useEffect(() => {
    if (!active || !workflowServiceUrl) {
      return;
    }
    let cancelled = false;
    let timer: ReturnType<typeof setTimeout>;
    const check = async () => {
      const status = await checkWorkflowRunStatus(runRef.current, {
        workflowServiceUrl,
        virtualLab
      });
      if (cancelled) {
        return;
      }
      onStatusRef.current(status);
      if (isWorkflowRunActive(status.phase ?? '')) {
        timer = setTimeout(check, WORKFLOW_STATUS_POLL_INTERVAL);
      }
    };
    timer = setTimeout(check, WORKFLOW_STATUS_POLL_INTERVAL);
    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [active, run.url, workflowServiceUrl, virtualLab]);
}

function phaseChip(run: IArgoWorkflowRun) {
  const props: {
    label: string;
    color: 'default' | 'primary' | 'success' | 'error' | 'warning';
  } = (
    {
      '': { label: 'Unknown', color: 'warning' },
      Pending: { label: 'Pending', color: 'default' },
      Running: {
        label: run.progress ? `Running (${run.progress})` : 'Running',
        color: 'primary'
      },
      Succeeded: { label: 'Succeeded', color: 'success' },
      Failed: { label: 'Failed', color: 'error' },
      Error: { label: 'Error', color: 'error' }
    } as const
  )[run.phase as ArgoWorkflowPhase] || { label: run.phase, color: 'default' };
  return (
    <Chip
      size="small"
      variant="outlined"
      label={props.label}
      color={props.color}
      icon={
        isWorkflowRunActive(run.phase) ? (
          <CircularProgress size={12} color="inherit" />
        ) : undefined
      }
    />
  );
}

function WorkflowRunItem({ run: fetchedRun }: { run: IArgoWorkflowRun }) {
  const settings = useContext(SettingsContext);
  const [status, setStatus] = useState<Partial<IArgoWorkflowStatus>>({});
  useEffect(() => setStatus({}), [fetchedRun]);
  const run = { ...fetchedRun, ...status };
  useWorkflowRunWatcher(run, settings, setStatus);

  return (
    <ListItem
      divider
      secondaryAction={
        <Tooltip title="Show in workflow engine" arrow>
          <IconButton
            edge="end"
            aria-label="Show in workflow engine"
            href={run.run_url}
            target="_blank"
          >
            <OpenInNewIcon fontSize="small" />
          </IconButton>
        </Tooltip>
      }
    >
      <ListItemText
        primary={<TooltipOverflowLabel label={run.title} />}
        secondary={
          <span
            style={{
              display: 'flex',
              flexWrap: 'wrap',
              alignItems: 'center',
              gap: '6px',
              marginTop: '4px'
            }}
          >
            {phaseChip(run)}
            {run.created && (
              <span>{new Date(run.created).toLocaleString()}</span>
            )}
          </span>
        }
        slotProps={{ secondary: { component: 'span' } }}
      />
    </ListItem>
  );
}

export function WorkflowRunsSideBar({ flashKey = 0 }: { flashKey?: number }) {
  const settings = useContext(SettingsContext);
  const {
    setUrl,
    loading,
    errorMessage,
    fetchResponse,
    response: runsListResponse
  } = useCatalogueList<IArgoWorkflowRun>({
    settings,
    initialPath: 'workflow-runs/argo/?ordering=-created'
  });

  return (
    <ThemeProvider theme={theme}>
      <div
        style={{
          position: 'relative',
          display: 'flex',
          flexDirection: 'column',
          height: '100%',
          background: 'var(--jp-layout-color1)'
        }}
      >
        {flashKey > 0 && (
          <Box
            key={flashKey}
            sx={{
              '@keyframes naavre-workflow-runs-flash': {
                from: { opacity: 1 },
                to: { opacity: 0 }
              },
              position: 'absolute',
              inset: 0,
              zIndex: 1,
              pointerEvents: 'none',
              backgroundColor: 'var(--jp-brand-color3)',
              opacity: 0,
              animation: 'naavre-workflow-runs-flash 1s ease-out'
            }}
          />
        )}
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            minHeight: '40px',
            paddingRight: '10px',
            paddingLeft: '10px',
            background: '#3c8f49',
            color: 'white',
            fontSize: 'medium'
          }}
        >
          <span style={{ overflow: 'hidden', textOverflow: 'ellipsis' }}>
            Workflow runs
          </span>
          <Tooltip title="Refresh" arrow>
            <span>
              <IconButton
                aria-label="Reload"
                style={{ color: 'white', borderRadius: '100%' }}
                onClick={() => fetchResponse()}
                disabled={loading}
              >
                <RefreshIcon />
              </IconButton>
            </span>
          </Tooltip>
        </div>
        <ListFilter setUrl={setUrl} showFilterCheckboxes={false} />
        <div style={{ height: '4px' }}>{loading && <LinearProgress />}</div>
        <div style={{ flexGrow: 1, overflowY: 'auto' }}>
          {errorMessage !== null && (
            <p style={{ margin: '10px', textAlign: 'center' }}>
              {errorMessage}
            </p>
          )}
          {!loading &&
            errorMessage === null &&
            runsListResponse.count === 0 && (
              <p style={{ margin: '10px', textAlign: 'center' }}>
                No workflow runs found.
              </p>
            )}
          <List dense disablePadding>
            {runsListResponse.results.map(run => (
              <WorkflowRunItem key={run.url} run={run} />
            ))}
          </List>
        </div>
        <PageNav listResponse={runsListResponse} setUrl={setUrl} />
      </div>
    </ThemeProvider>
  );
}
