import { VariableType } from '../../naavre-common/types/NaaVRECatalogue/WorkflowCells';
import { getVariableColor, IChart } from '../../utils/chart';
import {
  IDraftComponentDefinition,
  IDraftComponentVariable
} from './DraftComponentDialog';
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

function updateDraftComponentNode(
  chart: IChart | null,
  nodeId: string,
  definition: IDraftComponentDefinition,
  node = chart?.nodes[nodeId]
): IChart | null {
  if (chart === null) {
    return chart;
  }

  if (node === undefined) {
    console.error(`Cannot update missing draft component node: ${nodeId}`);
    return chart;
  }

  const cell = node.properties.cell;
  const oldNames = new Set([
    ...cell.inputs.map(variable => variable.name),
    ...cell.outputs.map(variable => variable.name)
  ]);
  const variables: Array<{
    direction: NodeIODirection;
    variable: IDraftComponentVariable;
  }> = [
    ...definition.inputs.map(variable => ({
      direction: 'input' as const,
      variable
    })),
    ...definition.outputs.map(variable => ({
      direction: 'output' as const,
      variable
    }))
  ];
  const definitionNames = variables.map(({ variable }) => variable.name);
  if (new Set(definitionNames).size !== definitionNames.length) {
    console.error(
      `Cannot update draft component with duplicate IO names: ${nodeId}`
    );
    return chart;
  }

  const editedOriginalNames = new Set<string>();
  for (const { variable } of variables) {
    const sourceName = variable.originalName;
    if (variable.name in node.ports && !oldNames.has(variable.name)) {
      console.error(`Cannot use duplicate port name: ${variable.name}`);
      return chart;
    }
    if (sourceName === undefined) {
      continue;
    }
    if (!oldNames.has(sourceName) || editedOriginalNames.has(sourceName)) {
      console.error(
        `Cannot update unknown or duplicate variable: ${sourceName}`
      );
      return chart;
    }
    if (node.ports[sourceName] === undefined) {
      console.error(
        `Cannot update missing port: ${sourceName} on node ${nodeId}`
      );
      return chart;
    }
    editedOriginalNames.add(sourceName);
  }

  for (const oldName of oldNames) {
    if (node.ports[oldName] === undefined) {
      console.error(`Cannot update missing port: ${oldName} on node ${nodeId}`);
      return chart;
    }
  }

  const renamedPorts = new Map<string, string>();
  const updatedPorts = { ...node.ports };

  oldNames.forEach(name => {
    delete updatedPorts[name];
  });

  variables.forEach(({ direction, variable }) => {
    const sourceName = variable.originalName;
    const existingPort =
      sourceName === undefined ? undefined : node.ports[sourceName];

    const updatedPort = existingPort
      ? {
          ...existingPort,
          id: variable.name,
          type: direction === 'input' ? 'left' : 'right',
          properties: {
            ...existingPort.properties,
            color: getVariableColor(variable.name)
          }
        }
      : {
          id: variable.name,
          type: direction === 'input' ? 'left' : 'right',
          properties: {
            color: getVariableColor(variable.name),
            parentNodeType: node.type,
            parentNodeIsDraft: cell.is_draft === true,
            parentNodeOwner: cell.owner
          }
        };
    updatedPorts[variable.name] = updatedPort;
    if (sourceName !== undefined) {
      renamedPorts.set(sourceName, variable.name);
    }
  });

  const removedPortNames = new Set(
    [...oldNames].filter(name => !renamedPorts.has(name))
  );
  const links = Object.fromEntries(
    Object.entries(chart.links).flatMap(([linkId, link]) => {
      const fromIsRemoved =
        link.from.nodeId === nodeId &&
        link.from.portId !== undefined &&
        removedPortNames.has(link.from.portId);
      const toIsRemoved =
        link.to.nodeId === nodeId &&
        link.to.portId !== undefined &&
        removedPortNames.has(link.to.portId);
      if (fromIsRemoved || toIsRemoved) {
        return [];
      }
      const fromPort =
        link.from.nodeId === nodeId && link.from.portId !== undefined
          ? renamedPorts.get(link.from.portId)
          : undefined;
      const toPort =
        link.to.nodeId === nodeId && link.to.portId !== undefined
          ? renamedPorts.get(link.to.portId)
          : undefined;
      return [
        [
          linkId,
          {
            ...link,
            from:
              fromPort === undefined
                ? link.from
                : { ...link.from, portId: fromPort },
            to: toPort === undefined ? link.to : { ...link.to, portId: toPort }
          }
        ]
      ];
    })
  );

  return {
    ...chart,
    links,
    nodes: {
      ...chart.nodes,
      [nodeId]: {
        ...node,
        properties: {
          ...node.properties,
          cell: {
            ...cell,
            title: definition.title,
            description: definition.description,
            inputs: definition.inputs.map(({ name, type }) => ({ name, type })),
            outputs: definition.outputs.map(({ name, type }) => ({
              name,
              type
            }))
          }
        },
        ports: updatedPorts
      }
    }
  };
}

export function updateDraftComponentDefinition(
  chart: IChart | null,
  nodeId: string,
  definition: IDraftComponentDefinition
): IChart | null {
  if (chart === null) {
    return chart;
  }

  const selectedNode = chart.nodes[nodeId];
  if (selectedNode === undefined) {
    console.error(`Cannot update missing draft component node: ${nodeId}`);
    return chart;
  }

  const cellUrl = selectedNode.properties.cell.url;
  const matchingNodeIds =
    selectedNode.properties.cell.is_draft === true &&
    cellUrl !== undefined &&
    cellUrl !== 'new-draft-component'
      ? Object.values(chart.nodes)
          .filter(
            candidate =>
              candidate.properties.cell.is_draft === true &&
              candidate.properties.cell.url === cellUrl
          )
          .map(candidate => candidate.id)
      : [nodeId];

  let updatedChart = chart;
  for (const matchingNodeId of matchingNodeIds) {
    const updated = updateDraftComponentNode(
      updatedChart,
      matchingNodeId,
      definition,
      chart.nodes[matchingNodeId]
    );
    if (updated === null || updated === updatedChart) {
      return chart;
    }
    updatedChart = updated;
  }
  return updatedChart;
}
