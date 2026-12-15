import { chart as mockChart } from '../../mocks/chart';
import { deleteSelectedNodeIO, updateSelectedNodeIO } from './NodeIO';

describe('updateSelectedNodeIO', () => {
  it('updates a draft input name and type while preserving its link', () => {
    const nodeId = '9862c7b5-d539-40ab-8403-2bf660487df6';
    const node = mockChart.nodes[nodeId];
    const chart = {
      ...mockChart,
      nodes: {
        ...mockChart.nodes,
        [nodeId]: {
          ...node,
          properties: {
            ...node.properties,
            cell: {
              ...node.properties.cell,
              is_draft: true
            }
          }
        }
      }
    };

    const updatedChart = updateSelectedNodeIO(
      chart,
      { nodeId, direction: 'input', name: 'splitter_source' },
      'renamed_input',
      'float'
    );

    expect(updatedChart?.nodes[nodeId].properties.cell.inputs).toContainEqual({
      name: 'renamed_input',
      type: 'float'
    });

    expect(updatedChart?.nodes[nodeId].ports.renamed_input).toMatchObject({
      id: 'renamed_input',
      type: 'left'
    });
    expect(updatedChart?.nodes[nodeId].ports.splitter_source).toBeUndefined();
    expect(
      updatedChart?.links['5e0433e2-efbf-49c9-aec1-3b14e1c9fca5'].to
    ).toEqual({ nodeId, portId: 'renamed_input' });
  });
});

describe('deleteSelectedNodeIO', () => {
  it('removes a draft input, its port, and its connected link', () => {
    const nodeId = '9862c7b5-d539-40ab-8403-2bf660487df6';
    const chart = {
      ...mockChart,
      nodes: {
        ...mockChart.nodes,
        [nodeId]: {
          ...mockChart.nodes[nodeId],
          properties: {
            ...mockChart.nodes[nodeId].properties,
            cell: {
              ...mockChart.nodes[nodeId].properties.cell,
              is_draft: true
            }
          }
        }
      }
    };

    const updatedChart = deleteSelectedNodeIO(chart, {
      nodeId,
      direction: 'input',
      name: 'splitter_source'
    });

    expect(
      updatedChart?.nodes[nodeId].properties.cell.inputs
    ).not.toContainEqual(expect.objectContaining({ name: 'splitter_source' }));
    expect(updatedChart?.nodes[nodeId].ports.splitter_source).toBeUndefined();
    expect(
      updatedChart?.links['5e0433e2-efbf-49c9-aec1-3b14e1c9fca5']
    ).toBeUndefined();
  });
});
