import React, { CSSProperties, ReactNode } from 'react';
import Tooltip from '@mui/material/Tooltip';
import styled from 'styled-components';
import {
  IPortDefaultProps,
  IPortsDefaultProps,
  PortsDefault
} from '@mrblenny/react-flow-chart';
import { PORT_HEIGHT_PX } from './portLayout';

const PORTS_TOP_OFFSET_PX = 8;

const PortsWithOffsetOutputs = styled(PortsDefault)<{
  $inputPortCount: number;
}>`
  > div:nth-of-type(3) {
    top: ${props =>
      props.$inputPortCount * PORT_HEIGHT_PX + PORTS_TOP_OFFSET_PX}px;
    justify-content: flex-start;
  }

  > div:nth-of-type(4) {
    top: ${PORTS_TOP_OFFSET_PX}px;
    justify-content: flex-start;
  }
`;

export function PortsCustom({ node, ...props }: IPortsDefaultProps) {
  const inputPortCount = Object.values(node.ports).filter(
    port => port.type === 'left'
  ).length;

  return (
    <PortsWithOffsetOutputs
      {...props}
      node={node}
      $inputPortCount={inputPortCount}
    />
  );
}

function PortDefaultOuter({ children }: { children: ReactNode }) {
  return (
    <div
      style={{
        width: '20px',
        height: '20px',
        cursor: 'pointer',
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center'
      }}
    >
      {children}
    </div>
  );
}

function PortDot({ color }: { color: CSSProperties['color'] }) {
  return (
    <div
      style={{
        width: '20px',
        height: '20px',
        background: color,
        borderRadius: '50%',
        cursor: 'pointer'
      }}
    />
  );
}

function PortLabel({ children }: { children: ReactNode }) {
  return (
    <div
      style={{
        display: 'inline-block',
        maxWidth: '200px',
        whiteSpace: 'nowrap',
        overflow: 'hidden',
        textOverflow: 'ellipsis',
        marginLeft: '5px',
        marginRight: '5px',
        fontSize: '13px'
      }}
    >
      {children}
    </div>
  );
}

function PortCustomElement(props: IPortDefaultProps) {
  const isSpecialNode =
    props.port.properties.parentNodeType !== 'workflow-cell';

  const positionStyle = props.port.type === 'left' ? { left: 0 } : { right: 0 };

  return (
    <PortDefaultOuter>
      <Tooltip title={props.port.id} placement="bottom" arrow>
        <div
          style={{
            position: 'absolute',
            display: 'flex',
            width: 'max-content',
            ...positionStyle
          }}
        >
          {isSpecialNode ? (
            <PortDot color="#3C8F49" />
          ) : (
            <>
              {props.port.type === 'right' && (
                <PortLabel>{props.port.id}</PortLabel>
              )}
              <PortDot color={props.port.properties.color} />
              {props.port.type === 'left' && (
                <PortLabel>{props.port.id}</PortLabel>
              )}
            </>
          )}
        </div>
      </Tooltip>
    </PortDefaultOuter>
  );
}

export const PortCustom = (props: IPortDefaultProps) =>
  PortCustomElement(props);

export function portCustomFactory() {
  return (props: IPortDefaultProps) => PortCustomElement(props);
}
