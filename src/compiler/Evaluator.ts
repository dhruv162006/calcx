import { ASTNode } from "./Parser";

export interface SymbolTable {
  variables: Record<string, number>;
  functions: Record<string, { params: string[], body: ASTNode }>;
}

export class Evaluator {
  private symbols: SymbolTable;
  public logs: string[] = [];
  public steps: string[] = [];

  constructor(symbols: SymbolTable) {
    this.symbols = symbols;
  }

  public evaluate(ast: ASTNode[]): number {
    this.logs.push(">> Starting Evaluation Engine...");
    this.steps = [];
    try {
      let lastResult = 0;
      for (const node of ast) {
        lastResult = this.evalNode(node);
      }
      this.logs.push(`>> Evaluation Complete. Final Result: ${lastResult}`);
      return lastResult;
    } catch (e: any) {
      this.logs.push(`[RUNTIME ERROR] ${e.message}`);
      throw e;
    }
  }

  private evalNode(node: ASTNode, localScope: Record<string, number> = {}): number {
    switch (node.type) {
      case 'NumberLiteral':
        return node.value;

      case 'Identifier':
        if (node.name in localScope) return localScope[node.name];
        if (node.name in this.symbols.variables) return this.symbols.variables[node.name];
        
        // Mathematical constants
        if (node.name.toLowerCase() === 'pi') return Math.PI;
        if (node.name.toLowerCase() === 'e') return Math.E;

        throw new Error(`UndefinedVariableError: Undefined variable '${node.name}'`);

      case 'Assignment':
        const val = this.evalNode(node.value, localScope);
        this.symbols.variables[node.name] = val;
        this.steps.push(`Variable ${node.name} assigned value ${val}`);
        return val;

      case 'FunctionDefinition':
        this.symbols.functions[node.name] = { params: node.params, body: node.body };
        this.steps.push(`Function ${node.name}(${node.params.join(', ')}) defined.`);
        return NaN; // Function def doesn't return a math value

      case 'UnaryExpression': {
        const arg = this.evalNode(node.argument, localScope);
        const res = node.operator === '-' ? -arg : arg;
        return res;
      }

      case 'BinaryExpression': {
        const left = this.evalNode(node.left, localScope);
        const right = this.evalNode(node.right, localScope);
        let res = 0;
        switch (node.operator) {
          case '+': res = left + right; break;
          case '-': res = left - right; break;
          case '*': res = left * right; break;
          case '/': 
            if (right === 0) throw new Error("Division by zero");
            res = left / right; break;
          case '^': res = Math.pow(left, right); break;
          case '%': res = left % right; break;
          case '<': res = left < right ? 1 : 0; break;
          case '>': res = left > right ? 1 : 0; break;
          case '<=': res = left <= right ? 1 : 0; break;
          case '>=': res = left >= right ? 1 : 0; break;
          case '==': res = left === right ? 1 : 0; break;
          case '!=': res = left !== right ? 1 : 0; break;
          default: throw new Error(`Unknown operator ${node.operator}`);
        }
        
        // Avoid spamming steps for very simple things unless it's top level, 
        // but for a compiler project, showing all operations is cool.
        this.steps.push(`${left} ${node.operator} ${right} = ${res}`);
        return res;
      }

      case 'Factorial': {
        const arg = this.evalNode(node.argument, localScope);
        if (arg < 0) throw new Error("Invalid factorial input: negative number");
        if (!Number.isInteger(arg)) throw new Error("Invalid factorial input: non-integer");
        let f = 1;
        for (let i = 2; i <= arg; i++) f *= i;
        this.steps.push(`${arg}! = ${f}`);
        return f;
      }

      case 'ConditionalExpression': {
        const cond = this.evalNode(node.condition, localScope);
        let res = 0;
        if (cond !== 0) {
          res = this.evalNode(node.consequent, localScope);
        } else {
          res = this.evalNode(node.alternate, localScope);
        }
        this.steps.push(`if(${cond} !== 0) evaluated to ${res}`);
        return res;
      }

      case 'FunctionCall': {
        // Built-in math functions extended
        const builtIns: Record<string, (...args: number[]) => number> = {
          'sin': (x) => Math.sin(x),
          'cos': (x) => Math.cos(x),
          'tan': (x) => Math.tan(x),
          'asin': (x) => Math.asin(x),
          'acos': (x) => Math.acos(x),
          'atan': (x) => Math.atan(x),
          'sinh': (x) => Math.sinh(x),
          'cosh': (x) => Math.cosh(x),
          'tanh': (x) => Math.tanh(x),
          'sec': (x) => 1 / Math.cos(x),
          'csc': (x) => 1 / Math.sin(x),
          'cot': (x) => 1 / Math.tan(x),
          'exp': (x) => Math.exp(x),
          'log': (x) => Math.log10(x),
          'ln': (x) => Math.log(x),
          'sqrt': (x) => Math.sqrt(x),
          'cbrt': (x) => Math.cbrt(x),
          'abs': (x) => Math.abs(x),
          'pow': (x, y) => Math.pow(x, y),
          'floor': (x) => Math.floor(x),
          'ceil': (x) => Math.ceil(x),
          'round': (x) => Math.round(x),
          'rad': (x) => x * (Math.PI / 180),
          'deg': (x) => x * (180 / Math.PI),
          'factorial': (x) => {
            if (x < 0) throw new Error("Factorial of negative");
            if (!Number.isInteger(x)) throw new Error("Invalid factorial input: non-integer");
            let f = 1;
            for (let i = 2; i <= x; i++) f *= i;
            return f;
          }
        };

        const args = node.args.map(a => this.evalNode(a, localScope));

        if (node.name in builtIns) {
          const res = builtIns[node.name](...args);
          this.steps.push(`${node.name}(${args.join(', ')}) = ${res.toFixed(4)}`);
          return res;
        }

        // Custom functions
        if (node.name in this.symbols.functions) {
          const func = this.symbols.functions[node.name];
          if (args.length !== func.params.length) {
            throw new Error(`ArgumentMismatchError: Function '${node.name}' expects ${func.params.length} arguments, got ${args.length}`);
          }
          
          const newScope = { ...localScope };
          for (let i = 0; i < args.length; i++) {
            newScope[func.params[i]] = args[i];
          }

          this.steps.push(`Evaluating ${node.name}(${args.join(', ')})`);
          const res = this.evalNode(func.body, newScope);
          return res;
        }

        throw new Error(`UndefinedFunctionError: Undefined function '${node.name}'`);
      }
    }
    
    throw new Error(`Syntax Error: Unknown AST Node type: ${(node as any).type}`);
  }
}
