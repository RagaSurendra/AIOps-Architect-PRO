export enum ServiceStatus {
  HEALTHY = 'HEALTHY',
  WARNING = 'WARNING',
  CRITICAL = 'CRITICAL',
  MAINTENANCE = 'MAINTENANCE'
}

export interface ServiceNode {
  id: string;
  name: string;
  type: 'service' | 'database' | 'gateway';
  status: ServiceStatus;
  latency: number; // ms
  requests: number; // rps
  errorRate: number; // %
  cpuUsage: number; // %
  replicas: number;
}

export interface LogEntry {
  id: string;
  timestamp: string;
  level: 'INFO' | 'WARN' | 'ERROR' | 'FATAL';
  service: string;
  message: string;
  traceId?: string;
}

export interface ChartDataPoint {
  time: string;
  value: number;
  value2?: number;
}

export enum MessageType {
  USER = 'user',
  AI = 'model',
  SYSTEM = 'system'
}

export interface ActionProposal {
  type: 'scale' | 'fix' | 'restart';
  target: string;
  details: string;
  status: 'pending' | 'approved' | 'rejected' | 'executed';
}

export interface ChatMessage {
  id: string;
  role: MessageType;
  content: string;
  timestamp: Date;
  proposal?: ActionProposal; // If the message includes an actionable card
  thinking?: string; // For showing AI reasoning
}

export interface SystemMetrics {
  totalRequests: number;
  avgLatency: number;
  errorRate: number;
  activeIncidents: number;
}