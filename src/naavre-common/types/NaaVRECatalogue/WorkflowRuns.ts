import { IBaseAsset } from './BaseAssets';

// Partial https://argo-workflows.readthedocs.io/en/latest/fields/#nodestatus
export interface IArgoNodeStatus {
  id: string;
  name: string;
  displayName: string;
  phase:
    | 'Pending'
    | 'Running'
    | 'Succeeded'
    | 'Skipped'
    | 'Failed'
    | 'Error'
    | 'Omitted';
}

export type ArgoWorkflowPhase =
  | ''
  | 'Pending'
  | 'Running'
  | 'Succeeded'
  | 'Failed'
  | 'Error';

// Partial https://argo-workflows.readthedocs.io/en/latest/fields/#workflowstatus
export interface IArgoWorkflowStatus {
  phase: ArgoWorkflowPhase;
  progress: string;
  nodes: { [id: string]: IArgoNodeStatus };
}

export interface IWorkflowRunParameter {
  node_id: string;
  name: string;
  value: string;
}

export interface IArgoWorkflowRun extends IBaseAsset {
  workflow_file: string;
  parameters: Array<IWorkflowRunParameter>;
  run_url: string;
  phase: ArgoWorkflowPhase;
  progress: string;
  nodes: { [id: string]: IArgoNodeStatus };
}
