import React from 'react';
import { JupyterFrontEnd } from '@jupyterlab/application';
import { ReactWidget } from '@jupyterlab/apputils';
import { Message } from '@lumino/messaging';

import { IArgoWorkflowRun } from './naavre-common/types/NaaVRECatalogue/WorkflowRuns';
import { ISettings, SettingsContext } from './settings';
import { WorkflowRunsModel } from './components/workflowRuns/WorkflowRunsModel';
import { WorkflowRunsSideBar } from './components/workflowRuns/WorkflowRunsSideBar';
import { workflowRunsIcon } from './icons';

export interface IWorkflowRunsPanel {
  addRun(run: IArgoWorkflowRun): void;
  activateWidget(): void;
}

export class WorkflowRunsWidget
  extends ReactWidget
  implements IWorkflowRunsPanel
{
  readonly model = new WorkflowRunsModel();
  private _settings: ISettings = {};
  private _shown = false;
  private _shell: JupyterFrontEnd.IShell;

  constructor(shell: JupyterFrontEnd.IShell) {
    super();
    this._shell = shell;
    this.id = 'naavre-workflow-runs';
    this.title.icon = workflowRunsIcon;
    this.title.caption = 'Workflow runs';
    this.addClass('naavre-workflow-runs-panel');
  }

  updateSettings(settings: Partial<ISettings>) {
    this._settings = { ...this._settings, ...settings };
    this._maybeFetch();
    this.update();
  }

  addRun(run: IArgoWorkflowRun) {
    this.model.addRun(run);
  }

  activateWidget() {
    this._shell.activateById(this.id);
  }

  reload() {
    this.model.fetch(this._settings);
  }

  private _maybeFetch() {
    if (
      this._shown &&
      !this.model.fetched &&
      this._settings.catalogueServiceUrl
    ) {
      this.reload();
    }
  }

  protected onAfterShow(msg: Message): void {
    super.onAfterShow(msg);
    this._shown = true;
    this._maybeFetch();
  }

  render() {
    return (
      <SettingsContext.Provider value={this._settings}>
        <WorkflowRunsSideBar
          model={this.model}
          onReload={() => this.reload()}
        />
      </SettingsContext.Provider>
    );
  }
}
