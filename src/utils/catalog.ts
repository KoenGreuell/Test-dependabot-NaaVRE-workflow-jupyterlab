import { NaaVREExternalService } from '@naavre/communicator-jupyterlab';
import { ceil } from 'lodash';
import { ICell } from '../naavre-common/types/NaaVRECatalogue/WorkflowCells';
import {
  IFileAssetPresignResponse,
  IWorkflowFile
} from '../naavre-common/types/NaaVRECatalogue/FileAssets';
import {
  IArgoWorkflowRun,
  IArgoWorkflowStatus,
  IWorkflowRunParameter
} from '../naavre-common/types/NaaVRECatalogue/WorkflowRuns';
import { ISettings } from '../settings';
import { INormalizedChart } from './chart';

const workflowFileContentType = 'application/json';

export interface ICatalogueListResponse<T> {
  count: number;
  next: string | null;
  previous: string | null;
  results: Array<T>;
}

export function urlToPageNumber(url: string) {
  const u = new URL(url);
  if (u.searchParams.has('page')) {
    const p = Number(u.searchParams.get('page'));
    if (isNaN(p)) {
      throw Error(`Unexpected url: ${url}`);
    }
    return p;
  } else {
    return 1;
  }
}

export function getPageNumberAndCount(resp: ICatalogueListResponse<any>) {
  // The catalogue does not send back the page size and page count, so we get
  // to have fun with arithmetics
  let currentPage: number;
  let pageCount: number;
  if (resp.previous === null && resp.next === null) {
    // only one page
    currentPage = 1;
    pageCount = 1;
  } else if (resp.previous === null && resp.next !== null) {
    // first of several pages
    currentPage = 1;
    pageCount = ceil(resp.count / resp.results.length);
  } else if (resp.previous !== null && resp.next !== null) {
    // neither first nor last of several pages
    const previousPage = urlToPageNumber(resp.previous);
    currentPage = previousPage + 1;
    const pageSize = resp.results.length;
    pageCount = ceil(resp.count / pageSize);
  } else if (resp.previous !== null && resp.next === null) {
    // last of several pages
    const previousPage = urlToPageNumber(resp.previous);
    currentPage = previousPage + 1;
    pageCount = currentPage;
  } else {
    throw Error(`Unexpected pagination: ${resp}`);
  }
  return [currentPage, pageCount];
}

export async function fetchListPageFromCatalogue<T>(
  url: string
): Promise<ICatalogueListResponse<T>> {
  const resp = await NaaVREExternalService('GET', url, {
    accept: 'application/json'
  });
  if (resp.status_code !== 200) {
    throw `${resp.status_code} ${resp.reason}`;
  }
  return JSON.parse(resp.content);
}

export async function fetchListFromCatalogue<T>(
  url: string,
  getAllPages?: boolean
): Promise<ICatalogueListResponse<T>> {
  let pageContent = await fetchListPageFromCatalogue<T>(url);
  if (!getAllPages) {
    return pageContent;
  } else {
    const content: ICatalogueListResponse<T> = {
      count: pageContent.count,
      next: null,
      previous: null,
      results: pageContent.results
    };
    while (pageContent.next !== null) {
      pageContent = await fetchListPageFromCatalogue<T>(pageContent.next);
      content.results = content.results.concat(pageContent.results);
    }
    return content;
  }
}

async function findCellsInCatalogue({
  searchParams,
  settings
}: {
  searchParams: URLSearchParams;
  settings: ISettings;
}): Promise<ICatalogueListResponse<ICell>> {
  return fetchListFromCatalogue<ICell>(
    `${settings.catalogueServiceUrl}/workflow-cells/?${searchParams}`,
    true
  );
}

export async function isCellNameAvailable(
  title: string,
  settings: ISettings
): Promise<boolean> {
  if (!settings.catalogueServiceUrl) {
    throw Error('Catalogue service URL is not configured');
  }

  const searchParams = new URLSearchParams({ title });
  if (settings.virtualLab) {
    searchParams.set('virtual_lab', settings.virtualLab);
  }
  const cells = await findCellsInCatalogue({
    searchParams,
    settings
  });
  return !cells.results.some(cell => cell.title === title);
}

async function saveDraftCellToCatalogue(
  cell: ICell,
  settings: ISettings,
  method: 'POST' | 'PATCH',
  url: string
): Promise<ICell> {
  const payload: Partial<ICell> = { ...cell };
  delete payload.version;
  delete payload.versions;
  delete payload.url;
  if (method === 'PATCH') {
    payload.version = 1;
  }
  const resp = await NaaVREExternalService(
    method,
    url,
    {},
    {
      ...payload,
      description: cell.title,
      virtual_lab: settings.virtualLab || undefined
    }
  );
  if (resp.status_code !== (method === 'PATCH' ? 200 : 201)) {
    throw `${resp.status_code} ${resp.reason}`;
  }
  const savedCell: ICell = JSON.parse(resp.content);
  return {
    ...savedCell,
    version: 1,
    versions: savedCell.versions?.filter(version => version.version === 1)
  };
}

export async function insertNewDraftCellInCatalogue(
  cell: ICell,
  settings: ISettings
): Promise<ICell> {
  if (!settings.catalogueServiceUrl) {
    throw Error('Catalogue service URL is not configured');
  }
  if (!(await isCellNameAvailable(cell.title, settings))) {
    throw Error(
      `A workflow component named "${cell.title}" already exists in the catalogue`
    );
  }

  return saveDraftCellToCatalogue(
    cell,
    settings,
    'POST',
    `${settings.catalogueServiceUrl}/workflow-cells/`
  );
}

export async function patchDraftCellInCatalogue(
  cell: ICell,
  settings: ISettings
): Promise<ICell> {
  if (!settings.catalogueServiceUrl) {
    throw Error('Catalogue service URL is not configured');
  }
  if (!cell.url) {
    throw Error('Cannot patch a draft cell without a catalogue URL');
  }
  return saveDraftCellToCatalogue(cell, settings, 'PATCH', cell.url);
}

export async function upsertDraftCellInCatalogue(
  cell: ICell,
  settings: ISettings
): Promise<ICell> {
  if (cell.url === 'new-draft-component') {
    return insertNewDraftCellInCatalogue(cell, settings);
  }
  return patchDraftCellInCatalogue(cell, settings);
}

function bytesToBase64(bytes: Uint8Array): string {
  return btoa(String.fromCharCode(...bytes));
}

export function base64ToBase64url(value: string): string {
  return value.replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

export async function sha256sum(content: string): Promise<string> {
  const digest = await crypto.subtle.digest(
    'SHA-256',
    new TextEncoder().encode(content)
  );
  return bytesToBase64(new Uint8Array(digest));
}

export function serializeWorkflowFile(chart: INormalizedChart): string {
  return JSON.stringify(chart, null, 2);
}

async function findWorkflowFileInCatalogue({
  checksum,
  settings
}: {
  checksum: string;
  settings: ISettings;
}): Promise<IWorkflowFile | null> {
  const searchParams = new URLSearchParams({
    sha256sum: base64ToBase64url(checksum),
    ordering: '-created'
  });
  if (settings.virtualLab) {
    searchParams.set('virtual_lab', settings.virtualLab);
  }
  const files = await fetchListFromCatalogue<IWorkflowFile>(
    `${settings.catalogueServiceUrl}/workflow-files/?${searchParams}`
  );
  return (
    files.results.find(
      f =>
        f.sha256sum === checksum &&
        (f.virtual_lab ?? undefined) === settings.virtualLab
    ) || null
  );
}

async function uploadWorkflowFileToCatalogue({
  content,
  checksum,
  title,
  settings
}: {
  content: string;
  checksum: string;
  title: string;
  settings: ISettings;
}): Promise<IWorkflowFile> {
  const filename = title.endsWith('.naavrewf') ? title : `${title}.naavrewf`;
  const presignResp = await NaaVREExternalService(
    'POST',
    `${settings.catalogueServiceUrl}/workflow-files/presign/`,
    { accept: 'application/json' },
    {
      filename: filename,
      content_type: workflowFileContentType,
      sha256sum: checksum
    }
  );
  if (presignResp.status_code !== 200) {
    throw `${presignResp.status_code} ${presignResp.reason}: ${presignResp.content}`;
  }
  const presign: IFileAssetPresignResponse = JSON.parse(presignResp.content);

  const uploadResp = await fetch(presign.url, {
    method: 'PUT',
    headers: {
      'Content-Type': workflowFileContentType,
      'x-amz-checksum-sha256': checksum
    },
    body: content
  });
  if (!uploadResp.ok) {
    throw `Upload failed: ${uploadResp.status} ${uploadResp.statusText}`;
  }

  const resp = await NaaVREExternalService(
    'POST',
    `${settings.catalogueServiceUrl}/workflow-files/`,
    { accept: 'application/json' },
    {
      title: title,
      key: presign.key,
      virtual_lab: settings.virtualLab
    }
  );
  if (resp.status_code !== 201) {
    throw `${resp.status_code} ${resp.reason}: ${resp.content}`;
  }
  return JSON.parse(resp.content);
}

async function getOrCreateWorkflowFile({
  chart,
  title,
  settings
}: {
  chart: INormalizedChart;
  title: string;
  settings: ISettings;
}): Promise<IWorkflowFile> {
  const content = serializeWorkflowFile(chart);
  const checksum = await sha256sum(content);
  return (
    (await findWorkflowFileInCatalogue({ checksum, settings })) ||
    (await uploadWorkflowFileToCatalogue({
      content,
      checksum,
      title,
      settings
    }))
  );
}

/** Add an Argo workflow run to the catalogue
 *
 * - Get or create a WorkflowFile asset for the naavrewf chart
 * - Create an ArgoWorkflowRun record
 */
export async function addArgoWorkflowRunToCatalogue({
  chart,
  title,
  runUrl,
  parameters,
  settings,
  phase
}: {
  chart: INormalizedChart;
  title: string;
  runUrl: string;
  parameters: Array<IWorkflowRunParameter>;
  settings: ISettings;
  phase?: string;
}): Promise<IArgoWorkflowRun> {
  if (!settings.catalogueServiceUrl) {
    throw Error('Catalogue service URL is not configured');
  }
  const workflowFile = await getOrCreateWorkflowFile({
    chart,
    title,
    settings
  });
  const resp = await NaaVREExternalService(
    'POST',
    `${settings.catalogueServiceUrl}/workflow-runs/argo/`,
    { accept: 'application/json' },
    {
      title: runUrl.split('/').at(-1) || title,
      virtual_lab: settings.virtualLab,
      workflow_file: workflowFile.url,
      parameters: parameters,
      run_url: runUrl,
      phase: phase ?? '',
      progress: '',
      nodes: {}
    }
  );
  if (resp.status_code !== 201) {
    throw `${resp.status_code} ${resp.reason}: ${resp.content}`;
  }
  return JSON.parse(resp.content);
}

/** List the user's Argo workflow runs */
// TODO: this must be paginated
export async function fetchArgoWorkflowRunsFromCatalogue(
  settings: ISettings
): Promise<Array<IArgoWorkflowRun>> {
  if (!settings.catalogueServiceUrl) {
    throw Error('Catalogue service URL is not configured');
  }
  const searchParams = new URLSearchParams({
    ordering: '-created',
    shared_with_me: 'false',
    page_size: '100'
  });
  if (settings.virtualLab) {
    searchParams.set('virtual_lab', settings.virtualLab);
  }
  const runs = await fetchListFromCatalogue<IArgoWorkflowRun>(
    `${settings.catalogueServiceUrl}/workflow-runs/argo/?${searchParams}`,
    true
  );
  return runs.results;
}

/** Update the status of an Argo workflow run in the catalogue */
export async function updateArgoWorkflowRunStatusInCatalogue(
  catalogueRunUrl: string,
  status: Partial<IArgoWorkflowStatus>
): Promise<void> {
  const data: Partial<IArgoWorkflowStatus> = {
    phase: status.phase || ''
  };
  if (status.progress !== undefined) {
    data.progress = status.progress || '';
  }
  if (status.nodes !== undefined) {
    data.nodes = status.nodes || {};
  }
  const resp = await NaaVREExternalService(
    'PATCH',
    catalogueRunUrl,
    { accept: 'application/json' },
    data
  );
  if (resp.status_code !== 200) {
    throw `${resp.status_code} ${resp.reason}: ${resp.content}`;
  }
}
