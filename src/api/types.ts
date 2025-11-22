export interface ApiResponse {
  success: boolean;
  message: string;
}

export interface LoginRequest {
  username: string;
  password: string;
}

export interface RegisterRequest {
  username: string;
  password: string;
  email: string;
  firstName: string;
  lastName: string;
}

export interface AddSystemRequest {
  machineName: string;
  displayName: string;
  description: string;
  operatingSystem: string;
}

export interface UpdateSystemRequest {
  displayName: string;
  description: string;
  isActive: boolean;
}

export interface AuthResponse {
  success: boolean;
  message: string;
  data?: {
    accessToken: string;
    refreshToken: string;
    user: UserResponse;
  };
}

export interface UserResponse {
  id: number;
  username: string;
  email: string;
  firstName: string;
  lastName: string;
  createdAt: string;
}

export interface MachineResponse {
  id: number;
  machineName: string;
  displayName: string;
  description: string;
  isActive: boolean;
  lastSeen: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface MetricResponse {
  id: number;
  cpuUsage: number;
  memoryUsage: number;
  memoryTotal: number;
  diskUsage: number;
  diskTotal: number;
  networkIn: number;
  networkOut: number;
  loadAverage: number;
  uptime: number;
  timestamp: string;
}

// Base API Response
export interface ApiResponse {
  success: boolean;
  message: string;
}

// Auth Types
export interface LoginRequest {
  username: string;
  password: string;
}

export interface RegisterRequest {
  username: string;
  password: string;
  email: string;
  firstName: string;
  lastName: string;
}

export interface AuthResponse {
  success: boolean;
  message: string;
  data?: {
    accessToken: string;
    refreshToken: string;
    user: UserResponse;
  };
}

// User Types
export interface UserResponse {
  id: number;
  username: string;
  email: string;
  firstName: string;
  lastName: string;
  createdAt: string;
}

// Machine/System Types
export interface AddSystemRequest {
  machineName: string;
  displayName: string;
  description: string;
  operatingSystem: string;
}

export interface UpdateSystemRequest {
  displayName: string;
  description: string;
  isActive: boolean;
}

export interface MachineResponse {
  id: number;
  machineName: string;
  displayName: string;
  description: string;
  isActive: boolean;
  lastSeen: string | null;
  createdAt: string;
  updatedAt: string;
}

// Metrics Types
export interface MetricResponse {
  id: number;
  cpuUsage: number;
  memoryUsage: number;
  memoryTotal: number;
  diskUsage: number;
  diskTotal: number;
  networkIn: number;
  networkOut: number;
  loadAverage: number;
  uptime: number;
  timestamp: string;
}

// Dashboard Types
export interface DashboardOverview {
  totalMachines: number;
  activeMachines: number;
  inactiveMachines: number;
  recentMetrics: MetricResponse[];
  machines: MachineResponse[];
}

export interface MachineMetrics {
  machine: MachineResponse;
  metrics: MetricResponse[];
  summary: {
    avgCpuUsage: number;
    avgMemoryUsage: number;
    avgDiskUsage: number;
    maxLoadAverage: number;
    totalUptime: number;
  };
}

// Form Types
export interface LoginFormData {
  username: string;
  password: string;
}

export interface RegisterFormData {
  username: string;
  password: string;
  confirmPassword: string;
  email: string;
  firstName: string;
  lastName: string;
}

export interface AddSystemFormData {
  machineName: string;
  displayName: string;
  description: string;
  operatingSystem: string;
}

export interface UpdateSystemFormData {
  displayName: string;
  description: string;
  isActive: boolean;
}

// UI State Types
export interface AuthState {
  isAuthenticated: boolean;
  user: UserResponse | null;
  loading: boolean;
  error: string | null;
}

export interface SystemsState {
  machines: MachineResponse[];
  loading: boolean;
  error: string | null;
}

export interface DashboardState {
  overview: DashboardOverview | null;
  selectedMachine: MachineResponse | null;
  metrics: MetricResponse[];
  loading: boolean;
  error: string | null;
}

// Error Types
export interface ApiError {
  message: string;
  status?: number;
  data?: any;
}

// Component Props Types
export interface ProtectedRouteProps {
  children: React.ReactNode;
}

export interface LoadingSpinnerProps {
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

export interface AlertProps {
  type: 'success' | 'error' | 'warning' | 'info';
  message: string;
  onClose?: () => void;
  className?: string;
}

export interface ButtonProps {
  variant?: 'primary' | 'secondary' | 'danger' | 'success';
  size?: 'sm' | 'md' | 'lg';
  disabled?: boolean;
  loading?: boolean;
  onClick?: () => void;
  type?: 'button' | 'submit' | 'reset';
  className?: string;
  children: React.ReactNode;
}

export interface InputProps {
  label?: string;
  type?: string;
  placeholder?: string;
  value: string;
  onChange: (value: string) => void;
  error?: string;
  required?: boolean;
  disabled?: boolean;
  className?: string;
}

// Chart/Visualization Types
export interface ChartDataPoint {
  timestamp: string;
  value: number;
  label?: string;
}

export interface MetricChartData {
  cpuUsage: ChartDataPoint[];
  memoryUsage: ChartDataPoint[];
  diskUsage: ChartDataPoint[];
  networkIn: ChartDataPoint[];
  networkOut: ChartDataPoint[];
  loadAverage: ChartDataPoint[];
}