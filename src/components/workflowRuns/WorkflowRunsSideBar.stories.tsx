import React from 'react';
import type { Meta, StoryObj } from '@storybook/react-webpack5';
import { http } from 'msw';

import { WorkflowRunsSideBar } from './WorkflowRunsSideBar';
import {
  externalServiceHandlers,
  getExternalServiceHandler
} from '../../mocks/handlers';
import { getEmptyWorkflowRunsList } from '../../mocks/catalogue-service/workflow-runs';

const meta = {
  component: WorkflowRunsSideBar,
  decorators: [
    Story => (
      <div style={{ width: '300px', height: '600px' }}>
        <Story />
      </div>
    )
  ]
} satisfies Meta<typeof WorkflowRunsSideBar>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const Empty: Story = {
  parameters: {
    msw: {
      handlers: [
        http.post(
          '/naavre-communicator/external-service',
          getExternalServiceHandler(
            'GET',
            'http://localhost:8000',
            '/workflow-runs/argo/',
            getEmptyWorkflowRunsList
          )
        ),
        ...externalServiceHandlers
      ]
    }
  }
};
