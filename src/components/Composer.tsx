import * as React from 'react';
import { createRef } from 'react';
import { mapValues } from 'lodash';
import { ThemeProvider } from '@mui/material/styles';
import Box from '@mui/material/Box';
import CircularProgress from '@mui/material/CircularProgress';
import Alert from '@mui/material/Alert';
import * as actions from '@mrblenny/react-flow-chart/src/container/actions';
import {
  FlowChart,
  IConfig,
  INodeDefaultProps
} from '@mrblenny/react-flow-chart';

import {
  ICell,
  VariableType
} from '../naavre-common/types/NaaVRECatalogue/WorkflowCells';
import { IChart, IChartParam, validateLink } from '../utils/chart';
import { theme } from '../Theme';
import { SettingsContext } from '../settings';
import { nodeCustomFactory } from './chart/DraftNode';
import { nodeInnerCustomFactory } from './chart/NodeInnerCustom';
import { portCustomFactory } from './chart/PortCustom';
import { LinkCustom } from './chart/LinkCustom';
import { ChartElementEditor } from './chart/ChartElementEditor';
import {
  WorkflowAction,
  WorkflowActionDialog
} from './workflowActionDialog/WorkflowActionDialog';
import { CellsSideBar } from './cells/CellsSideBar';
import { CellPopup } from './cells/CellPopup';
import { NodeParamValueDialog } from './chart/NodeParamValue';
import { NodeIODialog, NodeIODirection } from './chart/NodeIODialog';
import { DraftComponentDialog } from './chart/DraftComponentDialog';
import { IDraftComponentDefinition } from './chart/DraftComponentDialog';
import {
  isCellNameAvailable,
  upsertDraftCellInCatalogue
} from '../utils/catalog';
import { IUserInfo } from '../hooks/use-user-info';

import {
  deleteSelectedNodeIO,
  ISelectedNodeIO,
  updateDraftComponentDefinition,
  updateSelectedNodeIO
} from './chart/NodeIO';

interface ISelectedNodeTitle {
  nodeId: string;
}

export interface IProps {
  userinfo?: IUserInfo;
}

interface IWorkflowActionDialogState {
  open: boolean;
  action: WorkflowAction;
}

export interface IState {
  chart: IChart | null;
  selectedCellInList: ICell | null;
  selectedCellNode: HTMLDivElement | null;
  selectedChartParam: IChartParam | null;
  selectedNodeIO: ISelectedNodeIO | null;
  selectedNodeTitle: ISelectedNodeTitle | null;
  workflowActionDialog: IWorkflowActionDialogState;
  draftCellSaveError: string | null;
  catalogueRefreshKey: number;
}

export const DefaultState: IState = {
  chart: null,
  selectedCellInList: null,
  selectedCellNode: null,
  selectedChartParam: null,
  selectedNodeIO: null,
  selectedNodeTitle: null,
  workflowActionDialog: {
    open: false,
    action: 'run'
  },
  draftCellSaveError: null,
  catalogueRefreshKey: 0
};

export class Composer extends React.Component<IProps, IState> {
  state = DefaultState;
  containerRef: React.RefObject<HTMLDivElement>;
  NodeCustom: ReturnType<typeof nodeCustomFactory>;
  PortCustom: ReturnType<typeof portCustomFactory>;
  draftCellSaveQueue: Promise<void> = Promise.resolve();
  static contextType = SettingsContext;
  declare context: React.ContextType<typeof SettingsContext>;

  constructor(props: IProps) {
    super(props);
    this.containerRef = createRef();
    this.NodeCustom = nodeCustomFactory(
      this.setSelectedNodeIO,
      this.setSelectedNodeTitle
    );
    this.PortCustom = portCustomFactory(this.setSelectedNodeIO);
  }

  chartStateActions = mapValues(
    actions,
    (func: any, actionKey) =>
      (...args: any) => {
        const newChartTransformer = func(...args);
        const newChart: IChart = newChartTransformer(this.state.chart);
        let selectedNodeTitle = this.state.selectedNodeTitle;
        switch (actionKey) {
          case 'onDeleteKey': {
            // Remove params that reference removed nodes
            newChart.properties.params = newChart.properties.params.filter(
              param => param.node_id in newChart.nodes
            );
            break;
          }
          case 'onCanvasDrop': {
            const droppedNodeId = args[0]?.id;
            const droppedNode =
              droppedNodeId === undefined
                ? undefined
                : newChart.nodes[droppedNodeId];
            const abstractDraftNodeId =
              droppedNode?.type === 'abstract-draft'
                ? droppedNode.id
                : undefined;
            if (
              abstractDraftNodeId !== undefined &&
              droppedNode !== undefined
            ) {
              const draftCell = {
                ...droppedNode.properties.cell,
                ...(this.props.userinfo?.preferred_username
                  ? { owner: this.props.userinfo.preferred_username }
                  : {})
              } as ICell & { type?: string };
              delete draftCell.type;
              const normalizedNode = {
                ...droppedNode,
                type: 'workflow-cell',
                properties: {
                  ...droppedNode.properties,
                  cell: draftCell
                },
                ports: Object.fromEntries(
                  Object.entries(droppedNode.ports).map(([portName, port]) => [
                    portName,
                    {
                      ...port,
                      properties: {
                        ...port.properties,
                        parentNodeType: 'workflow-cell',
                        parentNodeOwner: draftCell.owner
                      }
                    }
                  ])
                )
              };
              newChart.nodes[abstractDraftNodeId] = normalizedNode;
              selectedNodeTitle = { nodeId: abstractDraftNodeId };
            }
            break;
          }
        }
        this.setState({
          chart: { ...this.state.chart, ...newChart },
          selectedNodeTitle
        });
      }
  ) as typeof actions;

  chartConfig: IConfig = {
    // This is needed because onDeleteKey assumes config.readonly is defined...
    // https://github.com/MrBlenny/react-flow-chart/blob/0.0.14/src/container/actions.ts#L182
    readonly: false,
    validateLink: validateLink
  };

  setSelectedCell = (cell: ICell | null, cellNode: HTMLDivElement | null) => {
    this.setState({
      selectedCellInList: cell,
      selectedCellNode: cellNode
    });
  };

  setChart = (nextChart: IChart | ((prev: IChart | null) => IChart | null)) => {
    if (typeof nextChart === 'function') {
      this.setState(prevState => ({ chart: nextChart(prevState.chart) }));
    } else {
      this.setState({ chart: nextChart });
    }
  };

  setSelectedChartParam = (selectedChartParam: IChartParam | null) => {
    this.setState({
      selectedChartParam: selectedChartParam
    });
  };

  setSelectedNodeIO = (
    nodeId: string,
    direction: NodeIODirection,
    name?: string
  ) => {
    this.setState({ selectedNodeIO: { nodeId, direction, name } });
  };

  setSelectedNodeTitle = (nodeId: string) => {
    this.setState({ selectedNodeTitle: { nodeId } });
  };

  onSaveNodeIO = (name: string, type: VariableType) => {
    const selectedNodeIO = this.state.selectedNodeIO;
    if (selectedNodeIO === null) {
      return;
    }

    const updatedChart = updateSelectedNodeIO(
      this.state.chart,
      selectedNodeIO,
      name,
      type
    );
    if (updatedChart !== null) {
      this.setChart(updatedChart);
      const updatedCell =
        updatedChart.nodes[selectedNodeIO.nodeId]?.properties.cell;
      if (updatedCell?.is_draft === true) {
        void this.saveDraftCellToCatalogue(
          selectedNodeIO.nodeId,
          updatedCell
        ).catch(() => undefined);
      }
    }
    this.setState({ selectedNodeIO: null });
  };

  onDeleteNodeIO = () => {
    const selectedNodeIO = this.state.selectedNodeIO;
    if (selectedNodeIO === null) {
      return;
    }

    const updatedChart = deleteSelectedNodeIO(this.state.chart, selectedNodeIO);
    if (updatedChart !== null && updatedChart !== this.state.chart) {
      this.setChart(updatedChart);
      const updatedCell =
        updatedChart.nodes[selectedNodeIO.nodeId]?.properties.cell;
      if (updatedCell?.is_draft === true) {
        void this.saveDraftCellToCatalogue(
          selectedNodeIO.nodeId,
          updatedCell
        ).catch(() => undefined);
      }
    }
    this.setState({ selectedNodeIO: null });
  };

  saveDraftCellToCatalogue = (nodeId: string, cell: ICell) => {
    const save = this.draftCellSaveQueue
      .catch(() => undefined)
      .then(async () => {
        let cellToSave = cell;
        if (cell.url === 'new-draft-component') {
          const owner = this.props.userinfo?.preferred_username;
          if (!owner) {
            throw new Error(
              'Cannot save a new draft workflow component before user information is available'
            );
          }
          cellToSave = { ...cell, owner };
        }

        const savedCell = await upsertDraftCellInCatalogue(
          cellToSave,
          this.context
        );
        await new Promise<void>(resolve => {
          this.setState(state => {
            const chart = state.chart;
            const node = chart?.nodes[nodeId];
            if (chart === null || chart === undefined || node === undefined) {
              return null;
            }
            return {
              chart: {
                ...chart,
                nodes: {
                  ...chart.nodes,
                  [nodeId]: {
                    ...node,
                    properties: {
                      ...node.properties,
                      cell: {
                        ...node.properties.cell,
                        title: savedCell.title,
                        owner: savedCell.owner ?? cellToSave.owner,
                        url: savedCell.url,
                        version: 1,
                        versions: savedCell.versions
                      }
                    }
                  }
                }
              },
              draftCellSaveError: null,
              catalogueRefreshKey: state.catalogueRefreshKey + 1
            };
          }, resolve);
        });
      })
      .catch(error => {
        console.error('Failed to save draft cell to catalogue', error);
        this.setState({
          draftCellSaveError:
            error instanceof Error ? error.message : String(error)
        });
        throw error;
      });

    this.draftCellSaveQueue = save;
    return save;
  };

  saveDraftComponentDefinition = async (
    definition: IDraftComponentDefinition
  ) => {
    const selectedNodeTitle = this.state.selectedNodeTitle;
    if (selectedNodeTitle === null) {
      throw new Error('No draft component is selected');
    }

    const chart = this.state.chart;
    const node = chart?.nodes[selectedNodeTitle.nodeId];
    if (
      chart === null ||
      node === undefined ||
      node.properties.cell.is_draft !== true
    ) {
      throw new Error(
        `Cannot modify missing or non-draft node: ${selectedNodeTitle.nodeId}`
      );
    }

    if (
      node.properties.cell.owner !== this.props.userinfo?.preferred_username
    ) {
      throw new Error(
        `Cannot modify draft node not owned by current user: ${selectedNodeTitle.nodeId}`
      );
    }

    const updatedChart = updateDraftComponentDefinition(
      chart,
      node.id,
      definition
    );
    if (updatedChart === null || updatedChart === chart) {
      throw new Error(
        `Failed to update draft component: ${selectedNodeTitle.nodeId}`
      );
    }

    this.setChart(updatedChart);
    await this.saveDraftCellToCatalogue(
      node.id,
      updatedChart.nodes[node.id].properties.cell
    );
  };

  setWorkflowActionDialog = (
    workflowActionDialog: IWorkflowActionDialogState
  ) => {
    this.setState({ workflowActionDialog: workflowActionDialog });
  };

  componentDidUpdate() {
    // TODO: Implement chart sanity checks
  }

  render(): React.ReactElement {
    if (this.state.chart === null) {
      return (
        <ThemeProvider theme={theme}>
          <Box
            display="flex"
            justifyContent="center"
            alignItems="center"
            minHeight="100vh"
          >
            <CircularProgress />
          </Box>
        </ThemeProvider>
      );
    } else {
      return (
        <ThemeProvider theme={theme}>
          <div
            ref={this.containerRef}
            style={{
              display: 'flex',
              flexDirection: 'row',
              flex: 1,
              maxWidth: '100vw',
              maxHeight: '100vh'
            }}
          >
            <WorkflowActionDialog
              open={this.state.workflowActionDialog.open}
              onClose={() =>
                this.setWorkflowActionDialog({
                  ...this.state.workflowActionDialog,
                  open: false
                })
              }
              action={this.state.workflowActionDialog.action}
              chart={this.state.chart}
              container={this.containerRef.current}
            />
            {this.state.draftCellSaveError && (
              <Alert
                severity="error"
                sx={{
                  position: 'absolute',
                  bottom: 16,
                  left: 16,
                  zIndex: 1
                }}
              >
                Failed to save draft workflow component:{' '}
                {this.state.draftCellSaveError}
              </Alert>
            )}
            <div
              style={{
                display: 'flex',
                flexDirection: 'column',
                flex: '1',
                overflow: 'hidden'
              }}
            >
              <FlowChart
                chart={this.state.chart}
                callbacks={this.chartStateActions}
                config={this.chartConfig}
                Components={{
                  Node: this
                    .NodeCustom as React.FunctionComponent<INodeDefaultProps>,
                  NodeInner: nodeInnerCustomFactory(
                    this.state.chart,
                    this.setSelectedChartParam
                  ),
                  Port: this.PortCustom,
                  Link: LinkCustom
                }}
              />
              {this.state.chart.selected.id && (
                <ChartElementEditor
                  chart={this.state.chart}
                  setChart={this.setChart}
                  callbacks={this.chartStateActions}
                  config={this.chartConfig}
                />
              )}
              <NodeParamValueDialog
                chart={this.state.chart}
                setChart={this.setChart}
                chartParam={this.state.selectedChartParam}
                setSelectedChartParam={this.setSelectedChartParam}
              />
              <NodeIODialog
                open={this.state.selectedNodeIO !== null}
                direction={this.state.selectedNodeIO?.direction ?? null}
                initialName={this.state.selectedNodeIO?.name ?? ''}
                initialType={
                  this.state.selectedNodeIO
                    ? (this.state.chart.nodes[
                        this.state.selectedNodeIO.nodeId
                      ]?.properties.cell[
                        this.state.selectedNodeIO.direction === 'input'
                          ? 'inputs'
                          : 'outputs'
                      ].find(
                        variable =>
                          variable.name === this.state.selectedNodeIO?.name
                      )?.type ?? 'str')
                    : 'str'
                }
                existingNames={
                  this.state.selectedNodeIO
                    ? Object.keys(
                        this.state.chart.nodes[this.state.selectedNodeIO.nodeId]
                          ?.ports ?? {}
                      ).filter(name => name !== this.state.selectedNodeIO?.name)
                    : []
                }
                onClose={() => this.setState({ selectedNodeIO: null })}
                onSave={this.onSaveNodeIO}
                onDelete={this.onDeleteNodeIO}
              />
              <DraftComponentDialog
                open={this.state.selectedNodeTitle !== null}
                initialCell={
                  this.state.selectedNodeTitle
                    ? (this.state.chart.nodes[
                        this.state.selectedNodeTitle.nodeId
                      ]?.properties.cell ?? null)
                    : null
                }
                onClose={() => this.setState({ selectedNodeTitle: null })}
                onSave={this.saveDraftComponentDefinition}
                isTitleAvailable={title => {
                  const node = this.state.selectedNodeTitle
                    ? this.state.chart?.nodes[
                        this.state.selectedNodeTitle.nodeId
                      ]
                    : undefined;
                  if (node === undefined) {
                    return Promise.resolve(false);
                  }
                  if (node.properties.cell.title === title) {
                    return Promise.resolve(true);
                  }
                  return isCellNameAvailable(title, this.context);
                }}
              />
              {this.state.selectedCellInList && (
                <CellPopup
                  cell={this.state.selectedCellInList}
                  cellNode={this.state.selectedCellNode}
                  onClose={() => this.setSelectedCell(null, null)}
                />
              )}
              <CellsSideBar
                refreshKey={this.state.catalogueRefreshKey}
                selectedCellInList={this.state.selectedCellInList}
                setSelectedCell={this.setSelectedCell}
              />
            </div>
          </div>
        </ThemeProvider>
      );
    }
  }
}
