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
import { VariableType } from '../../naavre-common/types/NaaVRECatalogue/WorkflowCells';
import {
  deleteSelectedNodeIO,
  ISelectedNodeIO,
  updateDraftComponentDefinition,
  updateSelectedNodeIO
} from './NodeIO';
import { DraftComponentDialog } from './DraftComponentDialog';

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
  const saveDraftComponent = useCallback(
    (definition: Parameters<typeof updateDraftComponentDefinition>[2]) => {
      if (selectedNodeTitle === null) {
        return;
      }
      setChart(currentChart =>
        updateDraftComponentDefinition(
          currentChart,
          selectedNodeTitle,
          definition
        )
      );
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
      <DraftComponentDialog
        open={selectedNodeTitle !== null}
        initialCell={
          selectedNodeTitle
            ? (chart?.nodes[selectedNodeTitle]?.properties.cell ?? null)
            : null
        }
        onClose={() => setSelectedNodeTitle(null)}
        onSave={saveDraftComponent}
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
