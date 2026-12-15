import { Notification } from '@jupyterlab/apputils';

import { NaaVREExternalService } from '@naavre/communicator-jupyterlab';
import { ISettings } from '../../settings';
import {
  ArgoWorkflowPhase,
  IArgoWorkflowRun,
  IArgoWorkflowStatus
} from '../../naavre-common/types/NaaVRECatalogue/WorkflowRuns';
import { updateArgoWorkflowRunStatusInCatalogue } from '../../utils/catalog';

export const WORKFLOW_STATUS_POLL_INTERVAL = 10000; // ms

declare type WorkflowStatusResponse = {
  status: Partial<IArgoWorkflowStatus>;
};

export function isWorkflowRunActive(phase: ArgoWorkflowPhase): boolean {
  return phase === 'Pending' || phase === 'Running';
}

async function callStatusAPI(
  workflowUrl: string,
  settings: ISettings
): Promise<WorkflowStatusResponse> {
  const resp = await NaaVREExternalService(
    'GET',
    `${settings.workflowServiceUrl}/status/${settings.virtualLab}?workflow_url=${workflowUrl}`,
    {},
    {}
  );
  if (resp.status_code === 404) {
    // The workflow no longer exists (or never existed) on argo, report its phase as unknown.
    return { status: { phase: '' } };
  }
  if (resp.status_code !== 200) {
    throw `${resp.status_code} ${resp.reason}`;
  }
  const data = JSON.parse(resp.content);
  if (typeof data?.status !== 'object' || data.status === null) {
    throw `Unexpected response: ${resp.content}`;
  }
  return data;
}

async function updateCatalogueRunStatus(
  catalogueRunUrl: string,
  status: Partial<IArgoWorkflowStatus>
) {
  if (!catalogueRunUrl) {
    return;
  }
  try {
    await updateArgoWorkflowRunStatusInCatalogue(catalogueRunUrl, status);
  } catch (error) {
    const msg = `Could not update workflow run in the catalogue: ${error}`;
    console.error(msg);
    Notification.emit(msg, 'error', {
      autoClose: 5000
    });
  }
}

function notify(
  type: 'error' | 'warning',
  message: string,
  run: Pick<IArgoWorkflowRun, 'title' | 'run_url'>
) {
  Notification.emit(`${message}\n${run.title}`, type, {
    autoClose: 5000,
    actions: [
      {
        label: 'Show in workflow engine',
        callback: event => {
          event.preventDefault();
          window.open(run.run_url);
        }
      }
    ]
  });
}

/** Check the status of a workflow run once
 *
 * - Get the status from the workflow service
 * - Update the run in the catalogue (if it has a catalogue URL)
 * - Emit a notification if the status could not be retrieved, or if the
 *   workflow failed
 *
 * Returns the new status of the run.
 */
export async function checkWorkflowRunStatus(
  run: Pick<IArgoWorkflowRun, 'url' | 'title' | 'run_url'>,
  settings: ISettings
): Promise<Partial<IArgoWorkflowStatus>> {
  let statusResponse: WorkflowStatusResponse;
  try {
    statusResponse = await callStatusAPI(run.run_url, settings);
  } catch (error) {
    const msg = `Could not get workflow status: ${error}`;
    console.error(msg);
    notify('warning', msg, run);
    return { phase: '' };
  }
  await updateCatalogueRunStatus(run.url, statusResponse.status);
  switch (statusResponse.status.phase) {
    case '':
      notify('warning', 'Unknown workflow status', run);
      break;
    case 'Failed':
      notify('error', 'Workflow failed', run);
      break;
    case 'Error':
      notify('error', 'Workflow error', run);
      break;
  }
  return statusResponse.status;
}
