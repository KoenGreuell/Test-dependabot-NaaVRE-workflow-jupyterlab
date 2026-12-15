import { createContext } from 'react';
import { IDocumentManager } from '@jupyterlab/docmanager';
import { IFileBrowserFactory } from '@jupyterlab/filebrowser';
import { ILabShell, JupyterFrontEnd } from '@jupyterlab/application';
import type { IWorkflowRunsPanel } from './workflowRunsWidget';

export interface IJupyterContext {
  app?: JupyterFrontEnd;
  browserFactory?: IFileBrowserFactory;
  docManager?: IDocumentManager;
  labShell?: ILabShell;
  workflowRuns?: IWorkflowRunsPanel;
}

export const JupyterContext = createContext<IJupyterContext>({});
