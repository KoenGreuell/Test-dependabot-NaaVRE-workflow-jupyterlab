import { chart as mockChart } from '../../mocks/chart';
import {
  deleteSelectedNodeIO,
  updateDraftComponentDefinition,
  updateSelectedNodeIO
} from './NodeIO';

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

describe('updateDraftComponentDefinition', () => {
  it('updates component metadata and IO while preserving renamed links', () => {
    const nodeId = '9862c7b5-d539-40ab-8403-2bf660487df6';
    const copyNodeId = 'draft-component-copy';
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
              owner: 'test-owner',
              is_draft: true
            }
          }
        },
        [copyNodeId]: {
          ...node,
          id: copyNodeId,
          properties: {
            ...node.properties,
            cell: {
              ...node.properties.cell,
              is_draft: true
            }
          }
        }
      },
      links: {
        ...mockChart.links,
        'copy-input-link': {
          ...mockChart.links['5e0433e2-efbf-49c9-aec1-3b14e1c9fca5'],
          id: 'copy-input-link',
          to: { nodeId: copyNodeId, portId: 'splitter_source' }
        },
        'copy-output-link': {
          ...mockChart.links['76db8048-88d0-41e2-8251-aae72aea2598'],
          id: 'copy-output-link',
          from: { nodeId: copyNodeId, portId: 'splitter_target' }
        }
      }
    };

    const updatedChart = updateDraftComponentDefinition(chart, nodeId, {
      title: 'Updated splitter',
      description: 'Updated description',
      inputs: [
        {
          name: 'renamed_input',
          type: 'float',
          originalName: 'splitter_source'
        }
      ],
      outputs: [{ name: 'new_output', type: 'str' }]
    });

    const updatedNode = updatedChart?.nodes[nodeId];
    expect(updatedNode?.properties.cell).toMatchObject({
      title: 'Updated splitter',
      description: 'Updated description',
      inputs: [{ name: 'renamed_input', type: 'float' }],
      outputs: [{ name: 'new_output', type: 'str' }]
    });
    expect(updatedNode?.ports.renamed_input).toMatchObject({
      id: 'renamed_input',
      type: 'left'
    });
    expect(updatedNode?.ports.new_output).toMatchObject({
      id: 'new_output',
      type: 'right'
    });
    expect(updatedNode?.ports.splitter_source).toBeUndefined();
    expect(updatedNode?.ports.splitter_target).toBeUndefined();
    expect(
      updatedChart?.links['5e0433e2-efbf-49c9-aec1-3b14e1c9fca5'].to
    ).toEqual({ nodeId, portId: 'renamed_input' });
    expect(
      Object.values(updatedChart?.links ?? {}).some(
        link =>
          (link.from.nodeId === nodeId &&
            link.from.portId === 'splitter_target') ||
          (link.to.nodeId === nodeId && link.to.portId === 'splitter_target')
      )
    ).toBe(false);
    expect(updatedChart?.nodes[copyNodeId].properties.cell).toMatchObject({
      title: 'Updated splitter',
      description: 'Updated description',
      inputs: [{ name: 'renamed_input', type: 'float' }],
      outputs: [{ name: 'new_output', type: 'str' }]
    });
    expect(updatedChart?.nodes[copyNodeId].ports.renamed_input).toBeDefined();
    expect(updatedChart?.nodes[copyNodeId].ports.new_output).toBeDefined();
    expect(updatedChart?.links['copy-input-link'].to).toEqual({
      nodeId: copyNodeId,
      portId: 'renamed_input'
    });
    expect(updatedChart?.links['copy-output-link']).toBeUndefined();
  });
});
