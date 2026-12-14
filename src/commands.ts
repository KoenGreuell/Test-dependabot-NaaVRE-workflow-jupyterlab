import { JupyterFrontEnd } from '@jupyterlab/application';
import { CommandRegistry } from '@lumino/commands';
import { IFileBrowserFactory } from '@jupyterlab/filebrowser';

import { WorkflowWidget } from './widget';
import { launcherIcon, workflowRunsIcon } from './icons';
import { WORKFLOW_RUNS_WIDGET_ID } from './workflowRunsWidget';

export namespace CommandIDs {
  export const createNew = 'create-vre-composer';
  export const openWorkflowRuns = 'naavre-open-workflow-runs';
}

async function createNew(commands: CommandRegistry, cwd: any, FACTORY: string) {
  const model = await commands.execute('docmanager:new-untitled', {
    path: cwd,
    type: 'file',
    ext: 'naavrewf'
  });
  if (model !== undefined) {
    const widget = (await commands.execute('docmanager:open', {
      path: model.path,
      factory: FACTORY
    })) as unknown as WorkflowWidget;
    widget.isUntitled = true;
    return widget;
  }
}

export namespace Commands {
  export function addCommands(
    commands: CommandRegistry,
    shell: JupyterFrontEnd.IShell,
    browserFactory: IFileBrowserFactory,
    FACTORY: string
  ) {
    commands.addCommand(CommandIDs.createNew, {
      label: 'Experiment Manager',
      caption: 'Launch Workflow Composition',
      icon: args => (args['isPalette'] ? undefined : launcherIcon),
      execute: args => {
        return createNew(
          commands,
          args.cwd || browserFactory.tracker.currentWidget?.model.path,
          FACTORY
        );
      }
    });
    commands.addCommand(CommandIDs.openWorkflowRuns, {
      label: 'Workflow runs',
      caption: 'Show workflow runs',
      icon: args => (args['isPalette'] ? undefined : workflowRunsIcon),
      execute: () => shell.activateById(WORKFLOW_RUNS_WIDGET_ID)
    });
  }
}
