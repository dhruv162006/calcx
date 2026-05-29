import { Lexer } from "./Lexer";
import { Parser } from "./Parser";
import { Evaluator, SymbolTable } from "./Evaluator";

export class CalcXCompiler {
  private symbols: SymbolTable = { variables: {}, functions: {} };

  public compileAndRun(input: string) {
    try {
      // 1. Lexical Analysis
      const lexer = new Lexer(input);
      const { tokens, logs: lexerLogs } = lexer.tokenize();

      // 2. Syntax Analysis
      const parser = new Parser(tokens);
      const { ast, logs: parserLogs } = parser.parse();

      if (!ast) {
        return { 
          result: null, 
          logs: [...lexerLogs, ...parserLogs], 
          ast: null,
          steps: []
        };
      }

      // 3. Evaluation (Semantic + IRS + Code Gen conceptually wrapped)
      const evaluator = new Evaluator(this.symbols);
      const result = evaluator.evaluate(ast);

      return {
        result,
        logs: [...lexerLogs, ...parserLogs, ...evaluator.logs],
        ast,
        steps: evaluator.steps
      };

    } catch (e: any) {
      return {
        result: null,
        logs: [`[FATAL ERROR] ${e.message}`],
        ast: null,
        steps: []
      };
    }
  }

  // To plot functions
  public evaluateFunction(name: string, xData: number[]): {x: number, y: number}[] {
     if (!(name in this.symbols.functions)) return [];
     
     const evaluator = new Evaluator(this.symbols);
     const func = this.symbols.functions[name];
     if (func.params.length !== 1) return []; // only 1D plot for now
     
     const pName = func.params[0];
     return xData.map(x => {
        try {
          const y = (evaluator as any).evalNode(func.body, { [pName]: x });
          return {x, y};
        } catch {
          return {x, y: 0};
        }
     });
  }
}
