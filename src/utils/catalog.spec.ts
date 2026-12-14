import { webcrypto } from 'crypto';
import { TextEncoder } from 'util';
import { ceil } from 'lodash';
import { NaaVREExternalService } from '@naavre/communicator-jupyterlab';
import {
  addArgoWorkflowRunToCatalogue,
  base64ToBase64url,
  fetchArgoWorkflowRunsFromCatalogue,
  getPageNumberAndCount,
  isCellNameAvailable,
  serializeWorkflowFile,
  sha256sum,
  updateArgoWorkflowRunStatusInCatalogue,
  upsertDraftCellInCatalogue,
  urlToPageNumber
} from './catalog';
import { defaultChart, IChart, normalizeChart } from './chart';
import { ISettings } from '../settings';

jest.mock('@naavre/communicator-jupyterlab', () => ({
  NaaVREExternalService: jest.fn()
}));

const mockExternalService = jest.mocked(NaaVREExternalService);

describe('isCellNameAvailable', () => {
  const settings: ISettings = {
    catalogueServiceUrl: 'https://catalogue.example'
  };

  beforeEach(() => {
    mockExternalService.mockReset();
  });

  test('checks every catalogue page for an existing title', async () => {
    mockExternalService
      .mockResolvedValueOnce({
        status_code: 200,
        reason: 'OK',
        headers: {},
        content: JSON.stringify({
          count: 2,
          next: 'https://catalogue.example/workflow-cells/?page=2',
          previous: null,
          results: [{ title: 'other-cell', url: '/cells/1/' }]
        })
      })
      .mockResolvedValueOnce({
        status_code: 200,
        reason: 'OK',
        headers: {},
        content: JSON.stringify({
          count: 2,
          next: null,
          previous: 'https://catalogue.example/workflow-cells/',
          results: [{ title: 'existing-cell', url: '/cells/2/' }]
        })
      });

    await expect(isCellNameAvailable('existing-cell', settings)).resolves.toBe(
      false
    );
    expect(mockExternalService).toHaveBeenCalledTimes(2);
  });

  test('reports a title as unavailable when it exists in the catalogue', async () => {
    mockExternalService.mockResolvedValueOnce({
      status_code: 200,
      reason: 'OK',
      headers: {},
      content: JSON.stringify({
        count: 1,
        next: null,
        previous: null,
        results: [{ title: 'current-cell', url: '/cells/current/' }]
      })
    });

    await expect(isCellNameAvailable('current-cell', settings)).resolves.toBe(
      false
    );
  });
});

describe('upsertDraftCellInCatalogue', () => {
  const settings: ISettings = {
    catalogueServiceUrl: 'https://catalogue.example'
  };
  const cell = {
    url: 'https://catalogue.example/workflow-cells/draft-1/',
    title: 'draft-cell',
    container_image: null,
    dependencies: [],
    inputs: [],
    outputs: [],
    confs: [],
    params: [],
    secrets: [],
    is_draft: true
  };
  const savedCell = {
    ...cell,
    version: 1,
    versions: [{ version: 1, url: cell.url }]
  };

  beforeEach(() => {
    mockExternalService.mockReset();
  });

  test('updates an existing draft using PATCH to its v1 URL', async () => {
    mockExternalService.mockResolvedValueOnce({
      status_code: 200,
      reason: 'OK',
      headers: {},
      content: JSON.stringify(savedCell)
    });

    await upsertDraftCellInCatalogue(cell, settings);

    expect(mockExternalService).toHaveBeenCalledTimes(1);
    expect(mockExternalService.mock.calls[0][0]).toBe('PATCH');
    expect(mockExternalService.mock.calls[0][1]).toBe(cell.url);
    expect(mockExternalService.mock.calls[0][3]).toMatchObject({
      version: 1,
      title: cell.title
    });
  });

  test('creates a draft only when no same-title cell exists', async () => {
    mockExternalService
      .mockResolvedValueOnce({
        status_code: 200,
        reason: 'OK',
        headers: {},
        content: JSON.stringify({
          count: 0,
          next: null,
          previous: null,
          results: []
        })
      })
      .mockResolvedValueOnce({
        status_code: 201,
        reason: 'Created',
        headers: {},
        content: JSON.stringify(savedCell)
      });

    await upsertDraftCellInCatalogue(
      { ...cell, url: 'new-draft-component' },
      settings
    );

    expect(mockExternalService).toHaveBeenCalledTimes(2);
    expect(mockExternalService.mock.calls[1][0]).toBe('POST');
    expect(mockExternalService.mock.calls[1][1]).toBe(
      'https://catalogue.example/workflow-cells/'
    );
    expect(mockExternalService.mock.calls[1][3]).not.toHaveProperty('url');
  });

  test('rejects inserting a new draft when a cell with the same title exists', async () => {
    const existingDraft = {
      ...savedCell,
      url: 'https://catalogue.example/workflow-cells/existing-draft/',
      versions: [
        {
          version: 1,
          url: 'https://catalogue.example/workflow-cells/existing-draft/'
        }
      ]
    };
    mockExternalService.mockResolvedValueOnce({
      status_code: 200,
      reason: 'OK',
      headers: {},
      content: JSON.stringify({
        count: 1,
        next: null,
        previous: null,
        results: [existingDraft]
      })
    });

    await expect(
      upsertDraftCellInCatalogue(
        { ...cell, url: 'new-draft-component' },
        settings
      )
    ).rejects.toThrow(
      'A workflow component named "draft-cell" already exists in the catalogue'
    );
    expect(mockExternalService).toHaveBeenCalledTimes(1);
  });

  test('does not insert a draft when a non-draft cell already has its title', async () => {
    mockExternalService.mockResolvedValueOnce({
      status_code: 200,
      reason: 'OK',
      headers: {},
      content: JSON.stringify({
        count: 1,
        next: null,
        previous: null,
        results: [{ ...cell, is_draft: false }]
      })
    });

    await expect(
      upsertDraftCellInCatalogue(
        { ...cell, url: 'new-draft-component' },
        settings
      )
    ).rejects.toThrow(
      'A workflow component named "draft-cell" already exists in the catalogue'
    );
    expect(mockExternalService).toHaveBeenCalledTimes(1);
  });
});

test.each([
  { url: 'https://example.com/path/to/', pageNumber: 1 },
  { url: 'https://example.com/path/to/?page=7', pageNumber: 7 },
  { url: 'https://example.com/path/to/?page=43', pageNumber: 43 },
  { url: 'https://example.com/path/to/?page=355', pageNumber: 355 }
])('get page number from URL', ({ url, pageNumber }) => {
  expect(urlToPageNumber(url)).toBe(pageNumber);
});

describe('get current page number and page count', () => {
  [
    { itemCount: 0, pageSize: 10 },
    { itemCount: 1, pageSize: 10 },
    { itemCount: 5, pageSize: 10 },
    { itemCount: 9, pageSize: 10 },
    { itemCount: 10, pageSize: 10 },
    { itemCount: 11, pageSize: 10 },
    { itemCount: 19, pageSize: 10 },
    { itemCount: 20, pageSize: 10 },
    { itemCount: 21, pageSize: 10 },
    { itemCount: 24, pageSize: 10 },
    { itemCount: 34, pageSize: 10 }
  ].forEach(({ itemCount, pageSize }) => {
    const pageCount = itemCount === 0 ? 1 : ceil(itemCount / pageSize);
    for (let currentPage = 1; currentPage <= pageCount; currentPage++) {
      test(`${itemCount} items - page ${currentPage} of ${pageCount}`, () => {
        const currentPageSize =
          currentPage === pageCount
            ? itemCount - pageSize * (pageCount - 1)
            : pageSize;
        const resp = {
          count: itemCount,
          previous:
            currentPage === 1
              ? null
              : currentPage === 2
                ? 'https://example.com/path/to/'
                : `https://example.com/path/to/?page=${currentPage - 1}`,
          next: currentPage === pageCount ? null : `?page=${currentPage + 1}`,
          results: Array(currentPageSize)
        };
        console.debug(resp);
        expect(getPageNumberAndCount(resp)).toStrictEqual([
          currentPage,
          pageCount
        ]);
      });
    }
  });
});

const mockFetch = jest.fn();

Object.defineProperty(globalThis, 'crypto', { value: webcrypto });
Object.defineProperty(globalThis, 'TextEncoder', { value: TextEncoder });
Object.defineProperty(globalThis, 'fetch', { value: mockFetch });

function jsonResponse(status_code: number, content: object) {
  return {
    status_code,
    reason: 'reason',
    headers: {},
    content: JSON.stringify(content)
  };
}

const workflowSettings: ISettings = {
  catalogueServiceUrl: 'https://catalogue.example',
  virtualLab: 'test-lab'
};

const chart: IChart = {
  ...defaultChart,
  offset: { x: 12, y: 34 },
  scale: 2,
  selected: { type: 'node', id: 'a' }
};

const runArgs = {
  chart: normalizeChart(chart),
  title: 'my-workflow',
  runUrl: 'https://argo.example/workflows/ns/my-workflow-abcde',
  parameters: [{ node_id: 'n1', name: 'param_a', value: '1' }],
  settings: workflowSettings,
  phase: 'Starting'
};

describe('normalizeChart', () => {
  test('removes view state', () => {
    const normalized = normalizeChart(chart);
    expect(normalized).toEqual({
      nodes: {},
      links: {},
      properties: { params: [] }
    });
  });

  test('serialization does not depend on view state', () => {
    expect(serializeWorkflowFile(normalizeChart(chart))).toEqual(
      serializeWorkflowFile(normalizeChart(defaultChart))
    );
  });
});

describe('addArgoWorkflowRunToCatalogue', () => {
  beforeEach(() => {
    mockExternalService.mockReset();
    mockFetch.mockReset();
  });

  test('reuses an existing workflow file with the same checksum', async () => {
    const checksum = await sha256sum(serializeWorkflowFile(runArgs.chart));
    mockExternalService
      .mockResolvedValueOnce(
        jsonResponse(200, {
          count: 1,
          next: null,
          previous: null,
          results: [
            {
              url: 'https://catalogue.example/workflow-files/f1/',
              sha256sum: checksum,
              virtual_lab: 'test-lab'
            }
          ]
        })
      )
      .mockResolvedValueOnce(
        jsonResponse(201, {
          url: 'https://catalogue.example/workflow-runs/argo/r1/'
        })
      );

    const run = await addArgoWorkflowRunToCatalogue(runArgs);

    expect(run.url).toEqual('https://catalogue.example/workflow-runs/argo/r1/');
    expect(mockFetch).not.toHaveBeenCalled();
    expect(mockExternalService).toHaveBeenCalledTimes(2);
    const listUrl = new URL(mockExternalService.mock.calls[0][1]);
    expect(listUrl.pathname).toEqual('/workflow-files/');
    expect(listUrl.searchParams.get('sha256sum')).toEqual(
      base64ToBase64url(checksum)
    );
    expect(listUrl.searchParams.get('virtual_lab')).toEqual('test-lab');
    expect(listUrl.searchParams.get('ordering')).toEqual('-created');
    expect(mockExternalService.mock.calls[1]).toEqual([
      'POST',
      'https://catalogue.example/workflow-runs/argo/',
      { accept: 'application/json' },
      {
        title: 'my-workflow-abcde',
        virtual_lab: 'test-lab',
        workflow_file: 'https://catalogue.example/workflow-files/f1/',
        parameters: runArgs.parameters,
        run_url: runArgs.runUrl,
        phase: 'Starting',
        progress: '',
        nodes: {}
      }
    ]);
  });

  test('uploads the workflow file when no match exists', async () => {
    const content = serializeWorkflowFile(runArgs.chart);
    const checksum = await sha256sum(content);
    mockExternalService
      .mockResolvedValueOnce(
        jsonResponse(200, { count: 0, next: null, previous: null, results: [] })
      )
      .mockResolvedValueOnce(
        jsonResponse(200, { key: 'files/k.naavrewf', url: 'https://s3/put' })
      )
      .mockResolvedValueOnce(
        jsonResponse(201, {
          url: 'https://catalogue.example/workflow-files/f2/'
        })
      )
      .mockResolvedValueOnce(
        jsonResponse(201, {
          url: 'https://catalogue.example/workflow-runs/argo/r2/'
        })
      );
    mockFetch.mockResolvedValueOnce({ ok: true });

    const run = await addArgoWorkflowRunToCatalogue(runArgs);

    expect(run.url).toEqual('https://catalogue.example/workflow-runs/argo/r2/');
    expect(mockExternalService.mock.calls[1].slice(0, 2)).toEqual([
      'POST',
      'https://catalogue.example/workflow-files/presign/'
    ]);
    expect(mockExternalService.mock.calls[1][3]).toEqual({
      filename: 'my-workflow.naavrewf',
      content_type: 'application/json',
      sha256sum: checksum
    });
    expect(mockFetch).toHaveBeenCalledWith('https://s3/put', {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        'x-amz-checksum-sha256': checksum
      },
      body: content
    });
    expect(mockExternalService.mock.calls[2][3]).toEqual({
      title: 'my-workflow',
      key: 'files/k.naavrewf',
      virtual_lab: 'test-lab'
    });
    expect(mockExternalService.mock.calls[3][3]).toMatchObject({
      workflow_file: 'https://catalogue.example/workflow-files/f2/'
    });
  });

  test('fails when the upload fails', async () => {
    mockExternalService
      .mockResolvedValueOnce(
        jsonResponse(200, { count: 0, next: null, previous: null, results: [] })
      )
      .mockResolvedValueOnce(
        jsonResponse(200, { key: 'files/k.naavrewf', url: 'https://s3/put' })
      );
    mockFetch.mockResolvedValueOnce({
      ok: false,
      status: 400,
      statusText: 'Bad Request'
    });

    await expect(addArgoWorkflowRunToCatalogue(runArgs)).rejects.toMatch(
      'Upload failed: 400 Bad Request'
    );
    expect(mockExternalService).toHaveBeenCalledTimes(2);
  });
});

// TODO: this must be updated when the functions stops getting all pages
describe('fetchArgoWorkflowRunsFromCatalogue', () => {
  beforeEach(() => {
    mockExternalService.mockReset();
  });

  test("lists the user's runs in the virtual lab, newest first", async () => {
    mockExternalService
      .mockResolvedValueOnce(
        jsonResponse(200, {
          count: 2,
          next: 'https://catalogue.example/workflow-runs/argo/?page=2',
          previous: null,
          results: [{ url: 'r1' }]
        })
      )
      .mockResolvedValueOnce(
        jsonResponse(200, {
          count: 2,
          next: null,
          previous: 'https://catalogue.example/workflow-runs/argo/',
          results: [{ url: 'r2' }]
        })
      );

    const runs = await fetchArgoWorkflowRunsFromCatalogue({
      catalogueServiceUrl: 'https://catalogue.example',
      virtualLab: 'test-lab'
    });

    expect(runs).toEqual([{ url: 'r1' }, { url: 'r2' }]);
    const url = new URL(mockExternalService.mock.calls[0][1]);
    expect(url.pathname).toEqual('/workflow-runs/argo/');
    expect(url.searchParams.get('ordering')).toEqual('-created');
    expect(url.searchParams.get('shared_with_me')).toEqual('false');
    expect(url.searchParams.get('virtual_lab')).toEqual('test-lab');
  });
});

describe('updateArgoWorkflowRunStatusInCatalogue', () => {
  beforeEach(() => {
    mockExternalService.mockReset();
  });

  test('patches the run status', async () => {
    mockExternalService.mockResolvedValueOnce(jsonResponse(200, {}));
    const nodes = {
      n: { id: 'n', name: 'n', displayName: 'n', phase: 'Running' as const }
    };
    await updateArgoWorkflowRunStatusInCatalogue(
      'https://catalogue.example/workflow-runs/argo/r1/',
      { phase: 'Running', progress: '1/2', nodes }
    );
    expect(mockExternalService).toHaveBeenCalledWith(
      'PATCH',
      'https://catalogue.example/workflow-runs/argo/r1/',
      { accept: 'application/json' },
      { phase: 'Running', progress: '1/2', nodes }
    );
  });
});
