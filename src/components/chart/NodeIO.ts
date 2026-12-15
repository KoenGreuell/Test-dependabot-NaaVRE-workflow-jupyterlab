import { VariableType } from '../../naavre-common/types/NaaVRECatalogue/WorkflowCells';
import { getVariableColor, IChart } from '../../utils/chart';
import { NodeIODirection } from './NodeIODialog';

export interface ISelectedNodeIO {
  nodeId: string;
  direction: NodeIODirection;
  name?: string;
}

export function updateSelectedNodeIO(
  chart: IChart | null,
  selectedNodeIO: ISelectedNodeIO,
  name: string,
  type: VariableType
): IChart | null {
  if (chart === null) {
    return chart;
  }

  const node = chart.nodes[selectedNodeIO.nodeId];
  if (node === undefined) {
    console.error(
      `Cannot add variable to missing node: ${selectedNodeIO.nodeId}`
    );
    return chart;
  }
  const variablesKey =
    selectedNodeIO.direction === 'input' ? 'inputs' : 'outputs';
  const variables = node.properties.cell[variablesKey];
  const existingVariable =
    selectedNodeIO.name === undefined
      ? undefined
      : variables.find(variable => variable.name === selectedNodeIO.name);
  if (selectedNodeIO.name !== undefined && existingVariable === undefined) {
    console.error(
      `Cannot edit missing ${selectedNodeIO.direction}: ${selectedNodeIO.name}`
    );
    return chart;
  }
  const existingPort =
    selectedNodeIO.name === undefined
      ? undefined
      : node.ports[selectedNodeIO.name];
  if (selectedNodeIO.name !== undefined && existingPort === undefined) {
    console.error(
      `Cannot edit missing port: ${selectedNodeIO.name} on node ${node.id}`
    );
    return chart;
  }
  if (name in node.ports && name !== selectedNodeIO.name) {
    console.error(`Cannot use duplicate variable name: ${name}`);
    return chart;
  }

  const cell = node.properties.cell;
  const variable = { name, type };
  const updatedVariables =
    selectedNodeIO.name === undefined
      ? [...variables, variable]
      : variables.map(existing =>
          existing.name === selectedNodeIO.name ? variable : existing
        );
  const updatedPorts = { ...node.ports };
  if (selectedNodeIO.name !== undefined && existingPort !== undefined) {
    delete updatedPorts[selectedNodeIO.name];
    updatedPorts[name] = {
      ...existingPort,
      id: name,
      properties: {
        ...existingPort.properties,
        color: getVariableColor(name)
      }
    };
  } else {
    updatedPorts[name] = {
      id: name,
      type: selectedNodeIO.direction === 'input' ? 'left' : 'right',
      properties: {
        color: getVariableColor(name),
        parentNodeType: node.type,
        parentNodeIsDraft: cell.is_draft === true,
        parentNodeOwner: cell.owner
      }
    };
  }

  const updatedNode = {
    ...node,
    properties: {
      ...node.properties,
      cell: {
        ...cell,
        [variablesKey]: updatedVariables
      }
    },
    ports: updatedPorts
  };
  const links =
    selectedNodeIO.name === undefined
      ? chart.links
      : Object.fromEntries(
          Object.entries(chart.links).map(([linkId, link]) => [
            linkId,
            {
              ...link,
              from:
                link.from.nodeId === node.id &&
                link.from.portId === selectedNodeIO.name
                  ? { ...link.from, portId: name }
                  : link.from,
              to:
                link.to.nodeId === node.id &&
                link.to.portId === selectedNodeIO.name
                  ? { ...link.to, portId: name }
                  : link.to
            }
          ])
        );
  return {
    ...chart,
    links,
    nodes: {
      ...chart.nodes,
      [node.id]: updatedNode
    }
  };
}

export function deleteSelectedNodeIO(
  chart: IChart | null,
  selectedNodeIO: ISelectedNodeIO
): IChart | null {
  if (chart === null) {
    return chart;
  }

  const node = chart.nodes[selectedNodeIO.nodeId];
  if (node === undefined) {
    console.error(
      `Cannot delete variable from missing node: ${selectedNodeIO.nodeId}`
    );
    return chart;
  }
  if (selectedNodeIO.name === undefined) {
    console.error('Cannot delete variable without a name');
    return chart;
  }

  const variablesKey =
    selectedNodeIO.direction === 'input' ? 'inputs' : 'outputs';
  const variables = node.properties.cell[variablesKey];
  if (!variables.some(variable => variable.name === selectedNodeIO.name)) {
    console.error(
      `Cannot delete missing ${selectedNodeIO.direction}: ${selectedNodeIO.name}`
    );
    return chart;
  }
  if (node.ports[selectedNodeIO.name] === undefined) {
    console.error(
      `Cannot delete missing port: ${selectedNodeIO.name} on node ${node.id}`
    );
    return chart;
  }

  const updatedPorts = { ...node.ports };
  delete updatedPorts[selectedNodeIO.name];
  return {
    ...chart,
    links: Object.fromEntries(
      Object.entries(chart.links).filter(
        ([, link]) =>
          !(
            (link.from.nodeId === node.id &&
              link.from.portId === selectedNodeIO.name) ||
            (link.to.nodeId === node.id &&
              link.to.portId === selectedNodeIO.name)
          )
      )
    ),
    nodes: {
      ...chart.nodes,
      [node.id]: {
        ...node,
        properties: {
          ...node.properties,
          cell: {
            ...node.properties.cell,
            [variablesKey]: variables.filter(
              variable => variable.name !== selectedNodeIO.name
            )
          }
        },
        ports: updatedPorts
      }
    }
  };
}
