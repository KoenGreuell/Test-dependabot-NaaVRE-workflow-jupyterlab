import React, { ChangeEvent, useContext, useEffect, useState } from 'react';
import AutoModeIcon from '@mui/icons-material/AutoMode';
import Button from '@mui/material/Button';
import CheckCircleOutlineIcon from '@mui/icons-material/CheckCircleOutline';
import Stack from '@mui/material/Stack';
import TextField from '@mui/material/TextField';
import { green, grey } from '@mui/material/colors';
import { ThemeProvider } from '@mui/material/styles';
import { stringify } from 'yaml';

import {
  IParam,
  ISecret
} from '../../naavre-common/types/NaaVRECatalogue/WorkflowCells';
import { NaaVREExternalService } from '@naavre/communicator-jupyterlab';
import { theme } from '../../Theme';
import WorkflowRepeatPicker from '../WorkflowRepeatPicker';
import DialogTitle from '@mui/material/DialogTitle';
import Dialog from '@mui/material/Dialog';
import DialogContent from '@mui/material/DialogContent';
import Alert from '@mui/material/Alert';
import {
  getChartParam,
  IChart,
  INormalizedChart,
  normalizeChart
} from '../../utils/chart';
import { JupyterContext } from '../../jupyter-context';
import { PathExt } from '@jupyterlab/coreutils';
import { ISettings, SettingsContext } from '../../settings';
import { Notification } from '@jupyterlab/apputils';
import { addArgoWorkflowRunToCatalogue } from '../../utils/catalog';
import {
  IArgoWorkflowRun,
  IWorkflowRunParameter
} from '../../naavre-common/types/NaaVRECatalogue/WorkflowRuns';

const ignoredParams = ['param_max_branches'];

interface IBaseVariableFormValue {
  name: string;
  node_ids: Array<string>;
  value: string | null;
}

interface IParamFormValue extends IBaseVariableFormValue {
  default_value: string | null;
}

interface ISecretFormValue extends IBaseVariableFormValue {}

interface IBaseVariablePayloadValue {
  name: string;
  node_id: string;
  value: string;
}

interface IParamValuePayload extends IBaseVariablePayloadValue {}

interface ISecretValuePayload extends IBaseVariablePayloadValue {}

// Partial type for POST {workflowServiceUrl}/submit
declare type SubmitWorkflowResponse = {
  run_url: string;
};

export declare type WorkflowAction = 'run' | 'export';

function getWorkflowActionLabel(action: WorkflowAction) {
  switch (action) {
    case 'run':
      return 'Run';
    case 'export':
      return 'Export';
  }
}

function getWorkflowActionRoute(action: WorkflowAction) {
  switch (action) {
    case 'run':
      return '/submit';
    case 'export':
      return '/convert';
  }
}

async function addRunToCatalogue(args: {
  chart: INormalizedChart;
  title: string;
  runUrl: string;
  parameters: Array<IWorkflowRunParameter>;
  settings: ISettings;
}): Promise<IArgoWorkflowRun | null> {
  if (!args.settings.catalogueServiceUrl) {
    return null;
  }
  try {
    return await addArgoWorkflowRunToCatalogue(args);
  } catch (error) {
    const msg = `Could not add workflow run to the catalogue: ${error}`;
    console.error(msg);
    Notification.warning(msg, {
      autoClose: 5000
    });
    return null;
  }
}

/** Fallback local run for when addRunToCatalogue fails  */
function localRun(args: {
  runUrl: string;
  parameters: Array<IWorkflowRunParameter>;
  settings: ISettings;
}): IArgoWorkflowRun {
  return {
    url: '',
    title: args.runUrl.split('/').at(-1) || args.runUrl,
    created: new Date().toISOString(),
    virtual_lab: args.settings.virtualLab,
    workflow_file: '',
    parameters: args.parameters,
    run_url: args.runUrl,
    phase: '',
    progress: '',
    nodes: {}
  };
}

export function WorkflowActionDialog({
  open,
  onClose,
  action,
  chart,
  container
}: {
  open: boolean;
  onClose: () => void;
  action: WorkflowAction;
  chart: IChart;
  container: HTMLDivElement | null;
}) {
  return (
    <Dialog onClose={onClose} open={open} container={container}>
      <DialogTitle>{getWorkflowActionLabel(action)} Workflow</DialogTitle>
      <DialogContent>
        <WorkflowActionDialogContent
          onClose={onClose}
          action={action}
          chart={chart}
        />
      </DialogContent>
    </Dialog>
  );
}

function WorkflowActionDialogContent({
  onClose,
  action,
  chart
}: {
  onClose: () => void;
  action: WorkflowAction;
  chart: IChart;
}) {
  const settings = useContext(SettingsContext);
  const { app, docManager, browserFactory, labShell, workflowRuns } =
    useContext(JupyterContext);
  const [params, setParams] = useState<{ [name: string]: IParamFormValue }>({});
  const [secrets, setSecrets] = useState<{ [name: string]: ISecretFormValue }>(
    {}
  );
  const [cron, setCron] = useState<string | null>(null);
  const [hasDraftCells, setHasDraftCells] = useState<boolean>(false);
  const [submittedWorkflow, setSubmittedWorkflow] =
    useState<SubmitWorkflowResponse | null>(null);
  const [exportedWorkflow, setExportedWorkflow] = useState<string | null>(null);

  const setParam = (name: string, value: IParamFormValue) => {
    setParams(prevState => ({ ...prevState, [name]: value }));
  };
  const setSecret = (name: string, value: ISecretFormValue) => {
    setSecrets(prevState => ({ ...prevState, [name]: value }));
  };
  const isCron = cron !== null;

  useEffect(() => {
    let hasDraftCells = false;
    const params: { [name: string]: IParamFormValue } = {};
    const secrets: { [name: string]: ISecretFormValue } = {};
    const paramNodeIds: { [name: string]: Array<string> } = {};
    const secretNodeIds: { [name: string]: Array<string> } = {};
    Object.values(chart.nodes).forEach(node => {
      if (node.properties.cell.is_draft === true) {
        hasDraftCells = true;
      }
      node.properties.cell.params.forEach((param: IParam) => {
        const isParamInChartProperties =
          getChartParam(chart, { node_id: node.id, name: param.name }) !==
          undefined;
        const isIgnored = ignoredParams.includes(param.name);
        if (!isParamInChartProperties && !isIgnored) {
          if (!(param.name in paramNodeIds)) {
            paramNodeIds[param.name] = [];
          }
          paramNodeIds[param.name].push(node.id);
          params[param.name] = {
            name: param.name,
            node_ids: paramNodeIds[param.name],
            value: null,
            default_value: param.default_value || null
          };
        }
      });
      node.properties.cell.secrets.forEach((secret: ISecret) => {
        if (!(secret.name in secretNodeIds)) {
          secretNodeIds[secret.name] = [];
        }
        secretNodeIds[secret.name].push(node.id);
        secrets[secret.name] = {
          name: secret.name,
          node_ids: secretNodeIds[secret.name],
          value: null
        };
      });
    });
    setHasDraftCells(hasDraftCells);
    setParams(Object.fromEntries(Object.entries(params).sort()));
    setSecrets(Object.fromEntries(Object.entries(secrets).sort()));
  }, [chart.properties, chart.nodes]);

  const updateParamValue = async (
    event: ChangeEvent<{ value: string }>,
    key: string
  ) => {
    setParam(key, {
      ...params[key],
      value: event.target.value
    });
  };

  const updateSecretValue = async (
    event: ChangeEvent<{ value: string }>,
    key: string
  ) => {
    setSecret(key, {
      ...secrets[key],
      value: event.target.value
    });
  };

  const allValuesFilled = () => {
    let all_filled = true;
    Object.values(params).forEach(param => {
      all_filled = all_filled && param.value !== null;
    });
    Object.values(secrets).forEach(secret => {
      all_filled = all_filled && secret.value !== null;
    });
    return all_filled;
  };

  const getValuesFromCatalog = async () => {
    Object.entries(params).forEach(([k, v]) => {
      setParam(k, {
        ...v,
        value: v.default_value || null
      });
    });
  };

  const doWorkflowAction = async (
    params: {
      [name: string]: IParamFormValue;
    },
    secrets: {
      [name: string]: ISecretFormValue;
    }
  ) => {
    const paramsPayload: Array<IParamValuePayload> = [];
    const secretsPayload: Array<ISecretValuePayload> = [];
    Object.values(params).forEach(({ node_ids, name, value, ...rest }) => {
      node_ids.forEach(nodeId => {
        if (value === null) {
          throw Error(
            `Cannot perform action on workflow with null param: ${name}`
          );
        }
        paramsPayload.push({
          node_id: nodeId,
          name: name,
          value: value
        });
      });
    });
    Object.values(chart.properties.params).forEach(
      ({ node_id, name, value, ...rest }) => {
        if (value === undefined) {
          throw Error(
            `Cannot perform action on workflow with undefined node param: ${name}`
          );
        }
        paramsPayload.push({
          node_id: node_id,
          name: name,
          value: value
        });
      }
    );
    Object.values(secrets).forEach(({ node_ids, name, value, ...rest }) => {
      node_ids.forEach(nodeId => {
        if (value === null) {
          throw Error(
            `Cannot perform action on workflow with null secret: ${name}`
          );
        }
        secretsPayload.push({
          node_id: nodeId,
          name: name,
          value: value
        });
      });
    });
    const currentWidget = labShell?.currentWidget;
    const context =
      currentWidget && docManager?.contextForWidget(currentWidget);
    const baseName = context
      ? PathExt.basename(context.path, PathExt.extname(context.path))
      : 'workflow';
    const normalizedChart = normalizeChart(chart);
    NaaVREExternalService(
      'POST',
      `${settings.workflowServiceUrl}${getWorkflowActionRoute(action)}`,
      {},
      {
        virtual_lab: settings.virtualLab,
        naavrewf2: normalizedChart,
        params: paramsPayload,
        secrets: secretsPayload,
        cron_schedule: cron
      }
    )
      .then(async resp => {
        if (resp.status_code !== 200) {
          throw `${resp.status_code} ${resp.reason}`;
        }
        const data: SubmitWorkflowResponse = JSON.parse(resp.content);
        if (action === 'run') {
          setSubmittedWorkflow(data);
          if (!isCron) {
            const runArgs = {
              chart: normalizedChart,
              title: baseName,
              runUrl: data.run_url,
              parameters: paramsPayload,
              settings: settings,
              phase: 'Pending'
            };
            const run = (await addRunToCatalogue(runArgs)) || localRun(runArgs);
            workflowRuns?.addRun(run);
            workflowRuns?.activateWidget();
          }
        } else if (action === 'export') {
          const filename = `${baseName}.yaml`;
          browserFactory?.tracker.currentWidget?.model
            .upload(new File([stringify(data)], filename))
            .then(() => {
              setExportedWorkflow(filename);
            });
        }
      })
      .catch(error => {
        const msg = `Error performing workflow action: ${error}`;
        console.log(msg);
        alert(msg);
      });
  };

  return (
    <ThemeProvider theme={theme}>
      <div
        style={{
          display: 'flex',
          overflow: 'scroll',
          flexDirection: 'column'
        }}
      >
        {submittedWorkflow || exportedWorkflow ? (
          <div>
            <div
              style={{
                padding: '10px',
                alignItems: 'center',
                display: 'flex',
                flexDirection: 'column'
              }}
            >
              <CheckCircleOutlineIcon
                fontSize="large"
                sx={{ color: green[500] }}
              />
              {submittedWorkflow && (
                <>
                  <p style={{ fontSize: 'large' }}>
                    {isCron
                      ? 'Recurring workflow scheduled'
                      : 'Workflow submitted'}
                  </p>
                  <p style={{ fontSize: 'medium' }}>
                    <a
                      style={{
                        textDecoration: 'underline',
                        color: 'var(--jp-content-link-color)'
                      }}
                      href={submittedWorkflow.run_url}
                      target="_blank"
                    >
                      Show in workflow engine
                    </a>
                  </p>
                </>
              )}
              {exportedWorkflow && (
                <p style={{ fontSize: 'large' }}>
                  Workflow exported
                  {app && (
                    <>
                      {' as '}
                      <a
                        style={{
                          textDecoration: 'underline',
                          color: 'var(--jp-content-link-color)',
                          cursor: 'pointer'
                        }}
                        onClick={() =>
                          app.commands.execute('docmanager:open', {
                            path: exportedWorkflow
                          })
                        }
                      >
                        {exportedWorkflow}
                      </a>
                    </>
                  )}
                </p>
              )}
            </div>
            <Stack
              direction="row"
              spacing={2}
              style={{
                float: 'right',
                alignItems: 'center'
              }}
            >
              <Button
                variant="contained"
                className={'lw-panel-button'}
                onClick={onClose}
                color="primary"
                style={{
                  float: 'right'
                }}
              >
                Ok
              </Button>
            </Stack>
          </div>
        ) : (
          <div>
            {Object.keys(params).length !== 0 && (
              <div
                style={{
                  textAlign: 'right',
                  padding: '10px 15px 10px 15px'
                }}
              >
                <Button
                  disabled={false}
                  onClick={getValuesFromCatalog}
                  size="small"
                  variant="text"
                  endIcon={<AutoModeIcon fontSize="inherit" />}
                  style={{ color: grey[900], textTransform: 'none' }}
                >
                  Use default parameter values
                </Button>
              </div>
            )}
            <Stack
              direction="column"
              spacing={2}
              style={{ width: '80vw', maxWidth: '100%' }}
            >
              {Object.entries(params).map(([k, v]) => (
                <TextField
                  key={k}
                  label={k}
                  slotProps={{ inputLabel: { shrink: true } }}
                  value={params[k].value}
                  onChange={e => updateParamValue(e, k)}
                />
              ))}
              {Object.entries(secrets).map(([k, v]) => (
                <TextField
                  key={k}
                  label={k}
                  slotProps={{ inputLabel: { shrink: true } }}
                  type="password"
                  autoComplete="off"
                  value={secrets[k].value}
                  onChange={e => updateSecretValue(e, k)}
                />
              ))}
            </Stack>
            {hasDraftCells && (
              <Stack
                direction="column"
                spacing={2}
                style={{
                  marginTop: '2rem'
                }}
              >
                <Alert severity="error">
                  You cannot run this workflow because it contains draft cells.
                </Alert>
              </Stack>
            )}
            <Stack
              direction="row"
              spacing={2}
              style={{
                float: 'right',
                marginTop: '2rem',
                alignItems: 'center'
              }}
            >
              <WorkflowRepeatPicker
                setCron={setCron}
                disabled={hasDraftCells}
              />
              <Button
                variant="contained"
                className={'lw-panel-button'}
                onClick={() => doWorkflowAction(params, secrets)}
                color="primary"
                disabled={hasDraftCells || !allValuesFilled()}
                style={{
                  float: 'right'
                }}
              >
                {getWorkflowActionLabel(action)}
              </Button>
            </Stack>
          </div>
        )}
      </div>
    </ThemeProvider>
  );
}
