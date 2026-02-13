
export enum RoleLevel {
  JUNIOR = '初级测试人员',
  MIDDLE = '中级测试人员',
  SENIOR = '高级测试人员',
  MANAGER = '测试管理人员'
}

export enum Category {
  KPI = '核心绩效指标 (KPI)',
  CPI = '辅助绩效指标 (CPI)',
  BONUS = '加分项',
  PENALTY = '扣分项'
}

export interface Attachment {
  id: string;
  name: string;
  size: number;
  type: string;
  data: string; // Base64 representation for simulation
}

export interface Criterion {
  id: string;
  category: Category;
  title: string;
  description: string;
  weight: number;
  roles?: RoleLevel[]; // Which roles this applies to
  maxScore: number;
}

export interface AppraisalSchema {
  id: string;
  name: string;
  version: string;
  criteria: Criterion[];
  gradeRules: {
    grade: string;
    minScore: number;
    description: string;
  }[];
  createdAt: number;
}

export interface AssessmentResult {
  score: number;
  grade: string;
  kpiScore: number;
  cpiScore: number;
  bonusScore: number;
  penaltyScore: number;
  feedback: string;
  recommendations: string[];
  attachments?: string[]; // List of file names provided as evidence
}

export enum AppState {
  INITIAL = 'INITIAL',
  SELECT_ROLE = 'SELECT_ROLE',
  SCORING = 'SCORING',
  RESULT = 'RESULT'
}
