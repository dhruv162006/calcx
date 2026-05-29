export interface CalcContext {
  expression: string;
  ast: any | null;
  result: number | null;
  logs: string[];
  steps: string[];
  error: string | null;
}
