import React from 'react';
import { JupyterFrontEnd } from '@jupyterlab/application';
import { ReactWidget } from '@jupyterlab/apputils';
import { Message } from '@lumino/messaging';

import { ISettings, SettingsContext } from './settings';
import { WorkflowRunsSideBar } from './components/workflowRuns/WorkflowRunsSideBar';
import { workflowRunsIcon } from './icons';

export const WORKFLOW_RUNS_WIDGET_ID = 'naavre-workflow-runs';

export interface IWorkflowRunsPanel {
  reload(): void;
  activateWidget(): void;
}

export class WorkflowRunsWidget
  extends ReactWidget
  implements IWorkflowRunsPanel
{
  private _settings: ISettings = {};
  private _shown = false;
  private _refreshKey = 0;
  private _flashKey = 0;
  private _shell: JupyterFrontEnd.IShell;

  constructor(shell: JupyterFrontEnd.IShell) {
    super();
    this._shell = shell;
    this.id = WORKFLOW_RUNS_WIDGET_ID;
    this.title.icon = workflowRunsIcon;
    this.title.caption = 'Workflow runs';
    this.addClass('naavre-workflow-runs-panel');
  }

  updateSettings(settings: Partial<ISettings>) {
    this._settings = { ...this._settings, ...settings };
    this.update();
  }

  activateWidget() {
    const wasShown = this._shown;
    this._shell.activateById(this.id);
    if (wasShown) {
      this._flashKey += 1;
      this.update();
    }
  }

  reload() {
    this._refreshKey += 1;
    this.update();
  }

  protected onAfterShow(msg: Message): void {
    super.onAfterShow(msg);
    if (!this._shown) {
      this._shown = true;
      this.update();
    }
  }

  render() {
    if (!this._shown || !this._settings.catalogueServiceUrl) {
      return null;
    }
    return (
      <SettingsContext.Provider value={this._settings}>
        <WorkflowRunsSideBar key={this._refreshKey} flashKey={this._flashKey} />
      </SettingsContext.Provider>
    );
  }
}
