/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export type DiagramType = 'c4_context' | 'c4_container' | 'use_case' | 'erd' | 'dfd' | 'sequence';

export interface DiagramNode {
  id: string;
  label: string;
  type: string; // e.g., 'Actor', 'System', 'Database', 'API', 'Webhook', 'Entity'
  description?: string;
  x: number;
  y: number;
  width?: number;
  height?: number;
  tech?: string; // technology string (e.g., 'React', 'NestJS', 'PostgreSQL')
  meta?: {
    fields?: { name: string; type: string; constraints?: string }[];
    endpoints?: { path: string; method: string; auth: boolean; description: string }[];
    rules?: string[];
  };
}

export interface DiagramEdge {
  id: string;
  from: string;
  to: string;
  label: string;
  protocol?: string; // e.g., 'HTTPS', 'SQL', 'SMS', 'JSON'
  pathType?: 'straight' | 'curved' | 'orthogonal' | 'sequence';
  sequenceNumber?: number;
}

export interface DiagramData {
  id: DiagramType;
  title: string;
  description: string;
  nodes: DiagramNode[];
  edges: DiagramEdge[];
  technicalHighlights?: string[];
}

// Sandbox interactive elements
export interface SandboxNode {
  id: string;
  label: string;
  type: 'actor' | 'system' | 'database' | 'api' | 'external';
  description: string;
  tech: string;
  x: number;
  y: number;
}

export interface SandboxEdge {
  id: string;
  from: string;
  to: string;
  label: string;
  protocol: string;
}
