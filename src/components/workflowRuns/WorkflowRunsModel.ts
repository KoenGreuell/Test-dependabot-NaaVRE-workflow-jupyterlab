import { ISignal, Signal } from '@lumino/signaling';

import {
  IArgoWorkflowRun,
  IArgoWorkflowStatus
} from '../../naavre-common/types/NaaVRECatalogue/WorkflowRuns';
import { ISettings } from '../../settings';
import { fetchArgoWorkflowRunsFromCatalogue } from '../../utils/catalog';
import { isWorkflowRunActive } from './workflowRunStatus';

export interface IWorkflowRunsState {
  runs: Array<IArgoWorkflowRun>;
  loading: boolean;
  errorMessage: string | null;
}

/** Unique key of a run
 *
 * Catalogue record url, with fall back to argo run url
 */
export function workflowRunKey(run: IArgoWorkflowRun): string {
  return run.url || run.run_url;
}

/** List of workflow runs shown by the WorkflowRunSideBar */
export class WorkflowRunsModel {
  private _state: IWorkflowRunsState = {
    runs: [],
    loading: false,
    errorMessage: null
  };
  private _fetched = false;
  // Runs added during this session, which should survive a reload of the list
  private _addedKeys = new Set<string>();
  private _changed = new Signal<this, IWorkflowRunsState>(this);

  get state(): IWorkflowRunsState {
    return this._state;
  }

  get fetched(): boolean {
    return this._fetched;
  }

  get changed(): ISignal<this, IWorkflowRunsState> {
    return this._changed;
  }

  private _setState(state: Partial<IWorkflowRunsState>) {
    this._state = { ...this._state, ...state };
    this._changed.emit(this._state);
  }

  /** Get the list of runs from the catalogue */
  async fetch(settings: ISettings): Promise<void> {
    if (this._state.loading) {
      return;
    }
    this._fetched = true;
    this._setState({ loading: true, errorMessage: null });
    try {
      const fetchedRuns = await fetchArgoWorkflowRunsFromCatalogue(settings);
      this._setState({
        runs: this._merge(fetchedRuns),
        loading: false
      });
    } catch (error) {
      const msg = `Error listing workflow runs: ${String(error)}`;
      console.error(msg);
      this._setState({ loading: false, errorMessage: msg });
    }
  }

  private _merge(
    fetchedRuns: Array<IArgoWorkflowRun>
  ): Array<IArgoWorkflowRun> {
    const localRuns = new Map(
      this._state.runs.map(r => [workflowRunKey(r), r])
    );
    const fetchedKeys = new Set(fetchedRuns.map(workflowRunKey));
    // Runs added during this session but not returned by the catalogue
    const localOnlyRuns = this._state.runs.filter(
      r =>
        this._addedKeys.has(workflowRunKey(r)) &&
        !fetchedKeys.has(workflowRunKey(r))
    );
    return [
      ...localOnlyRuns,
      ...fetchedRuns.map(fetchedRun => {
        // Keep local status of active runs because it could be more recent than comes from the catalogue
        const localRun = localRuns.get(workflowRunKey(fetchedRun));
        if (localRun && isWorkflowRunActive(localRun.phase)) {
          return {
            ...fetchedRun,
            phase: localRun.phase,
            progress: localRun.progress,
            nodes: localRun.nodes
          };
        }
        return fetchedRun;
      })
    ];
  }

  /** Add a run at the top of the list */
  addRun(run: IArgoWorkflowRun) {
    const key = workflowRunKey(run);
    this._addedKeys.add(key);
    this._setState({
      runs: [run, ...this._state.runs.filter(r => workflowRunKey(r) !== key)]
    });
  }

  /** Update the status of a run */
  updateRunStatus(key: string, status: Partial<IArgoWorkflowStatus>) {
    this._setState({
      runs: this._state.runs.map(r =>
        workflowRunKey(r) === key ? { ...r, ...status } : r
      )
    });
  }
}
