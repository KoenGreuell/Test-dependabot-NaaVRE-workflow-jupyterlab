import { INaaVREExternalServiceResponse } from '@naavre/communicator-jupyterlab';

const checkCounts: { [workflowUrl: string]: number } = {};

export async function getWorkflowStatus(
  request: Request
): Promise<INaaVREExternalServiceResponse> {
  const body = await request.json();
  const url = new URL(body.query.url);
  const workflowUrl = url.searchParams.get('workflow_url') || '';
  const count = (checkCounts[workflowUrl] ?? 0) + 1;
  checkCounts[workflowUrl] = count;
  const total = 5;
  const done = Math.min(count + 1, total);
  const status =
    done < total
      ? { phase: 'Running', progress: `${done}/${total}`, nodes: {} }
      : { phase: 'Succeeded', progress: `${total}/${total}`, nodes: {} };
  return {
    status_code: 200,
    reason: 'OK',
    headers: {
      'content-type': 'application/json'
    },
    content: JSON.stringify({ status })
  };
}
