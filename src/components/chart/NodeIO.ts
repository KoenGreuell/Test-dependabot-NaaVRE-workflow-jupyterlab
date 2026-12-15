import { getVariableColor, IChart } from '../../utils/chart';
import {
  IDraftComponentDefinition,
  IDraftComponentVariable
} from './DraftComponentDialog';
type NodeIODirection = 'input' | 'output';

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
