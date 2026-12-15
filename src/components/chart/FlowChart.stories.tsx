import React, { useCallback, useMemo, useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react-webpack5';
import { mapValues } from 'lodash';
import {
  actions,
  FlowChart,
  INodeDefaultProps
} from '@mrblenny/react-flow-chart';

import { chart as mockChart } from '../../mocks/chart';
import { nodeCustomFactory } from './DraftNode';
import { nodeInnerCustomFactory } from './NodeInnerCustom';
import { portCustomFactory } from './PortCustom';
import { LinkCustom } from './LinkCustom';
import { IChart, IChartParam, validateLink } from '../../utils/chart';
import { NodeIODialog } from './NodeIODialog';
import { NodeTitleDialog } from './NodeTitleDialog';
import { VariableType } from '../../naavre-common/types/NaaVRECatalogue/WorkflowCells';
import {
  deleteSelectedNodeIO,
  ISelectedNodeIO,
  updateSelectedNodeIO
} from './NodeIO';

function FlowChartStory() {
  const [chart, setChart] = useState<IChart | null>(mockChart);
  const [selectedNodeIO, setSelectedNodeIO] = useState<ISelectedNodeIO | null>(
    null
  );
  const [selectedNodeTitle, setSelectedNodeTitle] = useState<string | null>(
    null
  );
  const setSelectedChartParam = (chartParam: IChartParam) => {};
  const Node = useMemo(
    () =>
      nodeCustomFactory(
        (nodeId, direction) => setSelectedNodeIO({ nodeId, direction }),
        nodeId => setSelectedNodeTitle(nodeId)
      ),
    []
  );
  const Port = useMemo(
    () =>
      portCustomFactory((nodeId, direction, name) =>
        setSelectedNodeIO({ nodeId, direction, name })
      ),
    []
  );
  const chartStateActions = mapValues(
    actions,
    (func: any) =>
      (...args: any) => {
        const newChartTransformer = func(...args);
        const newChart = newChartTransformer(chart);
        setChart(chart => ({ ...chart, ...newChart }));
      }
  ) as typeof actions;
  const saveNodeIO = useCallback(
    (name: string, type: VariableType) => {
      if (selectedNodeIO === null) {
        return;
      }
      setChart(currentChart =>
        updateSelectedNodeIO(currentChart, selectedNodeIO, name, type)
      );
      setSelectedNodeIO(null);
    },
    [selectedNodeIO]
  );
  const deleteNodeIO = useCallback(() => {
    if (selectedNodeIO === null) {
      return;
    }
    setChart(currentChart =>
      deleteSelectedNodeIO(currentChart, selectedNodeIO)
    );
    setSelectedNodeIO(null);
  }, [selectedNodeIO]);
  const selectedNode = selectedNodeIO
    ? chart?.nodes[selectedNodeIO.nodeId]
    : undefined;
  const saveNodeTitle = useCallback(
    (title: string) => {
      if (selectedNodeTitle === null) {
        return;
      }
      setChart(currentChart => {
        const node = currentChart?.nodes[selectedNodeTitle];
        if (currentChart === null || node === undefined) {
          return currentChart;
        }
        return {
          ...currentChart,
          nodes: {
            ...currentChart.nodes,
            [node.id]: {
              ...node,
              properties: {
                ...node.properties,
                cell: {
                  ...node.properties.cell,
                  title
                }
              }
            }
          }
        };
      });
      setSelectedNodeTitle(null);
    },
    [selectedNodeTitle]
  );
  return (
    <>
      <FlowChart
        chart={chart ?? mockChart}
        callbacks={chartStateActions}
        config={{
          readonly: false,
          validateLink: validateLink
        }}
        Components={{
          Node: Node as React.FunctionComponent<INodeDefaultProps>,
          NodeInner: nodeInnerCustomFactory(chart, setSelectedChartParam),
          Port,
          Link: LinkCustom
        }}
      />
      <NodeIODialog
        open={selectedNodeIO !== null}
        direction={selectedNodeIO?.direction ?? null}
        initialName={selectedNodeIO?.name ?? ''}
        initialType={
          selectedNodeIO
            ? (selectedNode?.properties.cell[
                selectedNodeIO.direction === 'input' ? 'inputs' : 'outputs'
              ].find(variable => variable.name === selectedNodeIO.name)?.type ??
              'str')
            : 'str'
        }
        existingNames={Object.keys(selectedNode?.ports ?? {}).filter(
          name => name !== selectedNodeIO?.name
        )}
        onClose={() => setSelectedNodeIO(null)}
        onSave={saveNodeIO}
        onDelete={deleteNodeIO}
      />
      <NodeTitleDialog
        open={selectedNodeTitle !== null}
        title={
          selectedNodeTitle
            ? (chart?.nodes[selectedNodeTitle]?.properties.cell.title ?? '')
            : ''
        }
        onClose={() => setSelectedNodeTitle(null)}
        onSave={saveNodeTitle}
        isTitleAvailable={async () => true}
      />
    </>
  );
}

const meta = {
  component: FlowChartStory
} satisfies Meta<typeof FlowChart>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {};
