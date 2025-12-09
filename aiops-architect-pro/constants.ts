import { ServiceNode, ServiceStatus, LogEntry, ChartDataPoint } from './types';

export const MOCK_SERVICES: ServiceNode[] = [
  { id: 'gateway', name: 'API Gateway', type: 'gateway', status: ServiceStatus.HEALTHY, latency: 45, requests: 1250, errorRate: 0.1, cpuUsage: 45, replicas: 3 },
  { id: 'auth', name: 'Auth Service', type: 'service', status: ServiceStatus.HEALTHY, latency: 25, requests: 800, errorRate: 0.0, cpuUsage: 30, replicas: 2 },
  { id: 'orders', name: 'Order Service', type: 'service', status: ServiceStatus.WARNING, latency: 250, requests: 450, errorRate: 2.5, cpuUsage: 85, replicas: 4 },
  { id: 'inventory', name: 'Inventory DB', type: 'database', status: ServiceStatus.HEALTHY, latency: 12, requests: 900, errorRate: 0.0, cpuUsage: 55, replicas: 1 },
  { id: 'payments', name: 'Payment Service', type: 'service', status: ServiceStatus.CRITICAL, latency: 1200, requests: 300, errorRate: 15.0, cpuUsage: 95, replicas: 2 },
];

export const MOCK_LOGS: LogEntry[] = [
  { id: '1', timestamp: '10:45:01', level: 'INFO', service: 'API Gateway', message: 'Incoming request /api/v1/orders' },
  { id: '2', timestamp: '10:45:02', level: 'INFO', service: 'Auth Service', message: 'Token validated for user_882' },
  { id: '3', timestamp: '10:45:05', level: 'WARN', service: 'Order Service', message: 'High memory usage detected (85%)' },
  { id: '4', timestamp: '10:45:08', level: 'ERROR', service: 'Payment Service', message: 'Connection timeout: Provider gateway unresponsive', traceId: 'tr_99182' },
  { id: '5', timestamp: '10:45:09', level: 'FATAL', service: 'Payment Service', message: 'Circuit breaker opened for StripeProvider' },
  { id: '6', timestamp: '10:45:12', level: 'INFO', service: 'Inventory DB', message: 'Query completed in 12ms' },
];

export const MOCK_TRAFFIC_DATA: ChartDataPoint[] = Array.from({ length: 20 }, (_, i) => ({
  time: `10:${30 + i}`,
  value: 1000 + Math.random() * 500,
  value2: 800 + Math.random() * 300,
}));

export const MOCK_LATENCY_DATA: ChartDataPoint[] = Array.from({ length: 20 }, (_, i) => ({
  time: `10:${30 + i}`,
  value: 40 + Math.random() * 20, // Normal
  value2: i > 15 ? 800 + Math.random() * 400 : 50 + Math.random() * 30, // Spike in payments
}));

export const AI_SYSTEM_INSTRUCTION = `
You are AIOps Architect, a senior infrastructure AI expert.
Your role is to monitor a microservices architecture, analyze logs, and propose fixes.
You have access to tools to scale services, restart pods, and rollback deployments.
When you see a critical issue, explain the root cause briefly (Reasoning), then propose a specific fix using the available tools.
Keep your responses concise, technical, and professional.
If the user asks about the dashboard state, assume the mock data provided in the context is live.
Current Context:
- Payment Service is CRITICAL (Latency > 1s, Error Rate > 15%).
- Order Service is WARNING (High Memory).
`;
