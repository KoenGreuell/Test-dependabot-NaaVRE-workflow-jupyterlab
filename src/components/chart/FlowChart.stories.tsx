import React, { useCallback, useMemo, useRef, useState } from 'react';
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
import { portCustomFactory, PortsCustom } from './PortCustom';
import { LinkCustom } from './LinkCustom';
import { IChart, IChartParam, validateLink } from '../../utils/chart';
import { updateDraftComponentDefinition } from './NodeIO';
import { DraftComponentDialog } from './DraftComponentDialog';

function FlowChartStory() {
  const [chart, setChart] = useState<IChart | null>(mockChart);
  const [selectedNodeTitle, setSelectedNodeTitle] = useState<string | null>(
    null
  );
  const chartRef = useRef(chart);
  chartRef.current = chart;
  const setSelectedChartParam = useCallback(
    (chartParam: IChartParam) => {},
    []
  );
  const NodeInner = useMemo(
    () => nodeInnerCustomFactory(() => chartRef.current, setSelectedChartParam),
    [setSelectedChartParam]
  );
  const Node = useMemo(
    () => nodeCustomFactory(nodeId => setSelectedNodeTitle(nodeId)),
    []
  );
  const Port = useMemo(() => portCustomFactory(), []);
  const chartStateActions = mapValues(
    actions,
    (func: any) =>
      (...args: any) => {
        const newChartTransformer = func(...args);
        const newChart = newChartTransformer(chart);
        setChart(chart => ({ ...chart, ...newChart }));
      }
  ) as typeof actions;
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
          NodeInner,
          Ports: PortsCustom,
          Port,
          Link: LinkCustom
        }}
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
