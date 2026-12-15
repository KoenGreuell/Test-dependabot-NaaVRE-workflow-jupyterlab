import { Notification } from '@jupyterlab/apputils';
import { NaaVREExternalService } from '@naavre/communicator-jupyterlab';

import {
  checkWorkflowRunStatus,
  isWorkflowRunActive
} from './workflowRunStatus';
import { updateArgoWorkflowRunStatusInCatalogue } from '../../utils/catalog';
import { ISettings } from '../../settings';

jest.mock('@naavre/communicator-jupyterlab', () => ({
  NaaVREExternalService: jest.fn()
}));
jest.mock('@jupyterlab/apputils', () => ({
  Notification: { emit: jest.fn() }
}));
jest.mock('../../utils/catalog', () => ({
  updateArgoWorkflowRunStatusInCatalogue: jest.fn()
}));

const mockExternalService = jest.mocked(NaaVREExternalService);
const mockUpdateStatus = jest.mocked(updateArgoWorkflowRunStatusInCatalogue);
const mockNotificationEmit = jest.mocked(Notification.emit);

const settings: ISettings = {
  workflowServiceUrl: 'https://workflow.example',
  virtualLab: 'test-lab'
};
const run = {
  url: 'https://catalogue.example/workflow-runs/argo/r1/',
  title: 'wf-abcde',
  run_url: 'https://argo.example/workflows/ns/wf-abcde'
};

function statusResponse(status_code: number, content: unknown) {
  return {
    status_code,
    reason: 'reason',
    headers: {},
    content: typeof content === 'string' ? content : JSON.stringify(content)
  };
}

describe('isWorkflowRunActive', () => {
  test.each([
    ['Pending', true],
    ['Running', true],
    ['', false],
    ['Succeeded', false],
    ['Failed', false],
    ['Error', false]
  ] as const)('%s -> %s', (phase, expected) => {
    expect(isWorkflowRunActive(phase)).toBe(expected);
  });
});

describe('checkWorkflowRunStatus', () => {
  beforeEach(() => {
    mockExternalService.mockReset();
    mockUpdateStatus.mockReset();
    mockNotificationEmit.mockReset();
  });

  test('queries the workflow service', async () => {
    mockExternalService.mockResolvedValueOnce(
      statusResponse(200, {
        status: { phase: 'Running', progress: '0/1', nodes: {} }
      })
    );
    await checkWorkflowRunStatus(run, settings);
    expect(mockExternalService).toHaveBeenCalledWith(
      'GET',
      `https://workflow.example/status/test-lab?workflow_url=${run.run_url}`,
      {},
      {}
    );
  });

  test.each(['Pending', 'Running', 'Succeeded'])(
    'updates the catalogue without notifying when %s',
    async phase => {
      const status = { phase, progress: '1/2', nodes: { a: {} } };
      mockExternalService.mockResolvedValueOnce(
        statusResponse(200, { status })
      );

      expect(await checkWorkflowRunStatus(run, settings)).toEqual(status);
      expect(mockUpdateStatus.mock.calls).toEqual([[run.url, status]]);
      expect(mockNotificationEmit).not.toHaveBeenCalled();
    }
  );

  test.each([
    ['Failed', 'error'],
    ['Error', 'error'],
    ['', 'warning']
  ])('updates the catalogue and notifies when %s', async (phase, type) => {
    const status = { phase, progress: '1/2', nodes: {} };
    mockExternalService.mockResolvedValueOnce(statusResponse(200, { status }));

    expect(await checkWorkflowRunStatus(run, settings)).toEqual(status);
    expect(mockUpdateStatus.mock.calls).toEqual([[run.url, status]]);
    expect(mockNotificationEmit).toHaveBeenCalledWith(
      expect.stringContaining(run.title),
      type,
      expect.anything()
    );
  });

  test('marks the run as unknown in the catalogue on 404 response', async () => {
    mockExternalService.mockResolvedValueOnce(statusResponse(404, 'Not Found'));

    expect(await checkWorkflowRunStatus(run, settings)).toEqual({ phase: '' });
    expect(mockUpdateStatus.mock.calls).toEqual([[run.url, { phase: '' }]]);
    expect(mockNotificationEmit).toHaveBeenCalledWith(
      expect.stringContaining('Unknown workflow status'),
      'warning',
      expect.anything()
    );
  });

  test.each([
    ['500', statusResponse(500, 'Internal Server Error')],
    ['non-JSON', statusResponse(200, '<html>')],
    ['null body', statusResponse(200, null)],
    ['missing status', statusResponse(200, {})]
  ])(
    'returns unknown without updating the catalogue on %s response',
    async (_, resp) => {
      mockExternalService.mockResolvedValueOnce(resp);

      expect(await checkWorkflowRunStatus(run, settings)).toEqual({
        phase: ''
      });
      expect(mockUpdateStatus).not.toHaveBeenCalled();
      expect(mockNotificationEmit).toHaveBeenCalledWith(
        expect.stringContaining('Could not get workflow status'),
        'warning',
        expect.anything()
      );
    }
  );

  test('returns unknown without updating the catalogue when the request fails', async () => {
    mockExternalService.mockRejectedValueOnce(new Error('network'));

    expect(await checkWorkflowRunStatus(run, settings)).toEqual({ phase: '' });
    expect(mockUpdateStatus).not.toHaveBeenCalled();
  });

  test('does not update the catalogue without a run record', async () => {
    mockExternalService.mockResolvedValueOnce(
      statusResponse(200, {
        status: { phase: 'Running', progress: '0/1', nodes: {} }
      })
    );

    await checkWorkflowRunStatus({ ...run, url: '' }, settings);

    expect(mockUpdateStatus).not.toHaveBeenCalled();
  });

  test('ignores catalogue update errors', async () => {
    const status = { phase: 'Running', progress: '0/1', nodes: {} };
    mockExternalService.mockResolvedValueOnce(statusResponse(200, { status }));
    mockUpdateStatus.mockRejectedValueOnce('500 Internal Server Error');
    jest.spyOn(console, 'error').mockImplementationOnce(() => {});

    expect(await checkWorkflowRunStatus(run, settings)).toEqual(status);
    expect(mockNotificationEmit).toHaveBeenCalled();
  });
});
