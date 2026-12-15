import { INaaVREExternalServiceResponse } from '@naavre/communicator-jupyterlab';
import { IArgoWorkflowRun } from '../../naavre-common/types/NaaVRECatalogue/WorkflowRuns';

function makeRun(
  id: string,
  title: string,
  created: string,
  status: Pick<IArgoWorkflowRun, 'phase' | 'progress'>
): IArgoWorkflowRun {
  return {
    url: `http://localhost:8000/workflow-runs/argo/${id}/`,
    owner: 'test-user-2',
    virtual_lab: 'test-virtual-lab-1',
    shared_with_scopes: [],
    shared_with_users: [],
    title: title,
    description: '',
    created: created,
    modified: created,
    workflow_file: `http://localhost:8000/workflow-files/${id}/`,
    parameters: [],
    run_url: `https://argo.example.com/workflows/test-virtual-lab-1/${title}`,
    nodes: {},
    ...status
  };
}

export const workflowRuns: IArgoWorkflowRun[] = [
  makeRun(
    '6a3c6b0e-2f1d-4c9a-9a51-6f2d1b3e7a01',
    'my-workflow-pending-x7k2p',
    '2025-09-22T10:15:00.000000Z',
    { phase: 'Pending', progress: '' }
  ),
  makeRun(
    '6a3c6b0e-2f1d-4c9a-9a51-6f2d1b3e7a02',
    'my-workflow-running-q9w3e',
    '2025-09-22T09:40:00.000000Z',
    { phase: 'Running', progress: '2/5' }
  ),
  makeRun(
    '6a3c6b0e-2f1d-4c9a-9a51-6f2d1b3e7a03',
    'my-workflow-succeeded-with-a-very-long-name-that-overflows-a8d4f',
    '2025-09-21T16:05:00.000000Z',
    { phase: 'Succeeded', progress: '5/5' }
  ),
  makeRun(
    '6a3c6b0e-2f1d-4c9a-9a51-6f2d1b3e7a04',
    'my-workflow-failed-m2n8b',
    '2025-09-21T14:30:00.000000Z',
    { phase: 'Failed', progress: '3/5' }
  ),
  makeRun(
    '6a3c6b0e-2f1d-4c9a-9a51-6f2d1b3e7a05',
    'my-workflow-error-z5t1c',
    '2025-09-20T08:00:00.000000Z',
    { phase: 'Error', progress: '0/5' }
  ),
  makeRun(
    '6a3c6b0e-2f1d-4c9a-9a51-6f2d1b3e7a06',
    'my-workflow-unknown-r4y6u',
    '2025-09-19T18:48:23.397000Z',
    { phase: '', progress: '' }
  )
];

function jsonResponse(
  content: unknown,
  status_code = 200,
  reason = 'OK'
): INaaVREExternalServiceResponse {
  return {
    status_code,
    reason,
    headers: {
      'content-type': 'application/json'
    },
    content: JSON.stringify(content)
  };
}

export async function getWorkflowRunsList(
  request: Request
): Promise<INaaVREExternalServiceResponse> {
  const body = await request.json();
  const url = new URL(body.query.url);
  const search = url.searchParams.get('search')?.toLowerCase();
  const results = search
    ? workflowRuns.filter(run => run.title.toLowerCase().includes(search))
    : workflowRuns;
  return jsonResponse({
    count: results.length,
    next: null,
    previous: null,
    results: results
  });
}

export async function getEmptyWorkflowRunsList(
  request: Request
): Promise<INaaVREExternalServiceResponse> {
  return jsonResponse({ count: 0, next: null, previous: null, results: [] });
}

export async function patchWorkflowRun(
  request: Request
): Promise<INaaVREExternalServiceResponse> {
  const body = await request.json();
  const run = workflowRuns.find(r => r.url === body.query.url);
  if (!run) {
    return jsonResponse({ detail: 'Not found.' }, 404, 'Not Found');
  }
  return jsonResponse({ ...run, ...body.data });
}
