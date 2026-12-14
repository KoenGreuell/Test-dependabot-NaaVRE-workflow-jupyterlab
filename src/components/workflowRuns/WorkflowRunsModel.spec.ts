import { WorkflowRunsModel } from './WorkflowRunsModel';
import { fetchArgoWorkflowRunsFromCatalogue } from '../../utils/catalog';
import { IArgoWorkflowRun } from '../../naavre-common/types/NaaVRECatalogue/WorkflowRuns';

jest.mock('@naavre/communicator-jupyterlab', () => ({
  NaaVREExternalService: jest.fn()
}));
jest.mock('@jupyterlab/apputils', () => ({
  Notification: { emit: jest.fn() }
}));
jest.mock('../../utils/catalog', () => ({
  fetchArgoWorkflowRunsFromCatalogue: jest.fn()
}));

const mockFetchRuns = jest.mocked(fetchArgoWorkflowRunsFromCatalogue);

const settings = { catalogueServiceUrl: 'https://catalogue.example' };

function makeRun(
  id: string,
  overrides: Partial<IArgoWorkflowRun> = {}
): IArgoWorkflowRun {
  return {
    url: `https://catalogue.example/workflow-runs/argo/${id}/`,
    title: `wf-${id}`,
    workflow_file: '',
    parameters: [],
    run_url: `https://argo.example/workflows/ns/wf-${id}`,
    phase: 'Succeeded',
    progress: '1/1',
    nodes: {},
    ...overrides
  };
}

const keys = (model: WorkflowRunsModel) =>
  model.state.runs.map(r => r.url || r.run_url);

describe('WorkflowRunsModel', () => {
  beforeEach(() => {
    mockFetchRuns.mockReset();
  });

  test('fetches the runs', async () => {
    const model = new WorkflowRunsModel();
    const changed = jest.fn();
    model.changed.connect(changed);
    mockFetchRuns.mockResolvedValueOnce([makeRun('a'), makeRun('b')]);

    expect(model.fetched).toBe(false);
    const done = model.fetch(settings);
    expect(model.fetched).toBe(true);
    expect(model.state.loading).toBe(true);
    await done;

    expect(model.state.loading).toBe(false);
    expect(model.state.runs).toEqual([makeRun('a'), makeRun('b')]);
    expect(changed).toHaveBeenCalledTimes(2);
  });

  test('reports fetch errors', async () => {
    const model = new WorkflowRunsModel();
    mockFetchRuns.mockRejectedValueOnce('500 Internal Server Error');
    jest.spyOn(console, 'error').mockImplementationOnce(() => {});

    await model.fetch(settings);

    expect(model.state.loading).toBe(false);
    expect(model.state.errorMessage).toMatch('500 Internal Server Error');
  });

  test('adds runs at the top of the list', async () => {
    const model = new WorkflowRunsModel();
    mockFetchRuns.mockResolvedValueOnce([makeRun('a')]);
    await model.fetch(settings);

    model.addRun(makeRun('b', { phase: 'Pending' }));

    expect(keys(model)).toEqual([makeRun('b').url, makeRun('a').url]);
  });

  test('updates the status of a run', () => {
    const model = new WorkflowRunsModel();
    model.addRun(makeRun('a', { phase: 'Pending' }));
    model.addRun(makeRun('b', { phase: 'Pending' }));

    model.updateRunStatus(makeRun('a').url, {
      phase: 'Running',
      progress: '0/1'
    });

    expect(model.state.runs[1]).toMatchObject({
      phase: 'Running',
      progress: '0/1'
    });
    expect(model.state.runs[0].phase).toEqual('Pending');
  });

  test('keeps added runs and watched statuses when reloading', async () => {
    const model = new WorkflowRunsModel();
    // Added before the first fetch, and not added to the catalogue
    const localRun = makeRun('local', { url: '', phase: 'Pending' });
    model.addRun(localRun);
    // Added and being watched, but the catalogue was not updated yet
    model.addRun(makeRun('new', { phase: 'Running', progress: '0/1' }));
    mockFetchRuns.mockResolvedValueOnce([
      makeRun('new', { phase: '', progress: '' }),
      makeRun('old')
    ]);

    await model.fetch(settings);

    expect(keys(model)).toEqual([
      localRun.run_url,
      makeRun('new').url,
      makeRun('old').url
    ]);
    expect(model.state.runs[1]).toMatchObject({
      phase: 'Running',
      progress: '0/1'
    });
  });

  test('uses the catalogue status for runs that are not watched', async () => {
    const model = new WorkflowRunsModel();
    model.addRun(makeRun('a', { phase: 'Failed' }));
    mockFetchRuns.mockResolvedValueOnce([makeRun('a', { phase: 'Error' })]);

    await model.fetch(settings);

    expect(model.state.runs[0].phase).toEqual('Error');
  });
});
