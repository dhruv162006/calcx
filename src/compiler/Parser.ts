export type ASTNode = 
  | { type: 'NumberLiteral', value: number }
  | { type: 'Identifier', name: string }
  | { type: 'BinaryExpression', operator: string, left: ASTNode, right: ASTNode }
  | { type: 'UnaryExpression', operator: string, argument: ASTNode }
  | { type: 'Factorial', argument: ASTNode }
  | { type: 'FunctionCall', name: string, args: ASTNode[] }
  | { type: 'Assignment', name: string, value: ASTNode }
  | { type: 'FunctionDefinition', name: string, params: string[], body: ASTNode }
  | { type: 'ConditionalExpression', condition: ASTNode, consequent: ASTNode, alternate: ASTNode }

import { Token, TokenType } from "./Lexer";

export class Parser {
  private tokens: Token[];
  private current: number = 0;
  private logs: string[] = [];

  constructor(tokens: Token[]) {
    this.tokens = tokens;
  }

  public parse(): { ast: ASTNode[] | null, logs: string[] } {
    this.logs.push(">> Starting Syntax Analysis (Parsing)...");
    const program: ASTNode[] = [];
    try {
      while (!this.isAtEnd()) {
        program.push(this.parseStatement());
      }
      this.logs.push(">> Syntax Analysis Complete. AST Generated.");
      return { ast: program, logs: this.logs };
    } catch (e: any) {
      this.logs.push(`[ERROR] ${e.message}`);
      return { ast: null, logs: this.logs };
    }
  }

  private parseStatement(): ASTNode {
    const startPos = this.current;

    // Check if it's an assignment or function definition
    if (this.matchType(TokenType.IDENTIFIER)) {
      const idToken = this.previous();
      
      // Variable assignment: x = ...
      if (this.matchValue('=')) {
        this.logs.push(`[Parse] Found Variable Assignment for '${idToken.value}'`);
        const value = this.parseExpression();
        return { type: 'Assignment', name: idToken.value, value };
      }
      
      // Function definition: f(x, y) = ...
      if (this.matchType(TokenType.PAREN_L)) {
        let peekIdx = this.current;
        let isFuncDefPattern = false;
        
        // Let's do a quick lookahead to see if there's an '=' after closing paren
        let parenCount = 1;
        while (peekIdx < this.tokens.length) {
          const t = this.tokens[peekIdx];
          if (t.type === TokenType.PAREN_R) parenCount--;
          if (t.type === TokenType.PAREN_L) parenCount++;
          if (parenCount === 0) {
             if (peekIdx + 1 < this.tokens.length && this.tokens[peekIdx+1].value === '=') {
                isFuncDefPattern = true;
             }
             break;
          }
          peekIdx++;
        }

        if (isFuncDefPattern) {
          const params: string[] = [];
          if (!this.check(TokenType.PAREN_R)) {
            do {
              if (this.matchType(TokenType.IDENTIFIER)) {
                params.push(this.previous().value);
              } else {
                 throw new Error(`Syntax Error: Expected parameter name in function definition (at line ${this.peek().line}, col ${this.peek().column})`);
              }
            } while (this.matchType(TokenType.COMMA));
          }
          this.consume(TokenType.PAREN_R, "Expected ')' after parameters.");
          this.consumeValue('=', "Expected '=' in function definition.");
          
          this.logs.push(`[Parse] Found Function Definition for '${idToken.value}' with params (${params.join(', ')})`);
          const body = this.parseExpression();
          return { type: 'FunctionDefinition', name: idToken.value, params, body };
        }
      }
    }
    
    // Backtrack if it wasn't an assignment or function definition
    this.current = startPos;
    return this.parseExpression();
  }

  private parseExpression(): ASTNode {
    return this.parseComparison();
  }

  private parseComparison(): ASTNode {
    let expr = this.parseAddition();

    while (this.matchValue('<', '>', '<=', '>=', '==', '!=')) {
      const operator = this.previous().value;
      const right = this.parseAddition();
      expr = { type: 'BinaryExpression', operator, left: expr, right };
    }

    return expr;
  }

  private parseAddition(): ASTNode {
    let expr = this.parseMultiplication();

    while (this.matchValue('+', '-')) {
      const operator = this.previous().value;
      const right = this.parseMultiplication();
      expr = { type: 'BinaryExpression', operator, left: expr, right };
    }

    return expr;
  }

  private parseMultiplication(): ASTNode {
    let expr = this.parsePower();

    while (this.matchValue('*', '/', '%')) {
      const operator = this.previous().value;
      const right = this.parsePower();
      expr = { type: 'BinaryExpression', operator, left: expr, right };
    }

    return expr;
  }

  private parsePower(): ASTNode {
    let expr = this.parseUnary();

    while (this.matchValue('^')) {
      const operator = this.previous().value;
      const right = this.parseUnary();
      expr = { type: 'BinaryExpression', operator, left: expr, right };
    }

    return expr;
  }

  private parseUnary(): ASTNode {
    if (this.matchValue('-', '+')) {
      const operator = this.previous().value;
      const argument = this.parseUnary();
      return { type: 'UnaryExpression', operator, argument };
    }

    return this.parseFactorial();
  }

  private parseFactorial(): ASTNode {
    let expr = this.parsePrimary();

    while (this.matchValue('!')) {
      expr = { type: 'Factorial', argument: expr };
    }

    return expr;
  }

  private parsePrimary(): ASTNode {
    if (this.matchType(TokenType.NUMBER)) {
      return { type: 'NumberLiteral', value: parseFloat(this.previous().value) };
    }

    if (this.matchType(TokenType.IDENTIFIER)) {
      const idToken = this.previous();
      
      // Function call
      if (this.matchType(TokenType.PAREN_L)) {
        const args: ASTNode[] = [];
        if (!this.check(TokenType.PAREN_R)) {
          do {
            args.push(this.parseExpression());
          } while (this.matchType(TokenType.COMMA));
        }
        this.consume(TokenType.PAREN_R, "Expected ')' after arguments.");
        if (idToken.value === 'if') {
          if (args.length !== 3) throw new Error(`ArgumentMismatchError: if() requires exactly 3 arguments (at line ${this.peek().line}, col ${this.peek().column})`);
          return { type: 'ConditionalExpression', condition: args[0], consequent: args[1], alternate: args[2] };
        }
        return { type: 'FunctionCall', name: idToken.value, args };
      }

      return { type: 'Identifier', name: idToken.value };
    }

    if (this.matchType(TokenType.PAREN_L)) {
      const expr = this.parseExpression();
      this.consume(TokenType.PAREN_R, "Expected ')' after expression.");
      return expr;
    }

    throw new Error(`Syntax Error: Unexpected token '${this.peek().value}' at line ${this.peek().line}, col ${this.peek().column}`);
  }

  // --- Helpers ---
  private matchType(...types: TokenType[]): boolean {
    for (const type of types) {
      if (this.check(type)) {
        this.advance();
        return true;
      }
    }
    return false;
  }

  private matchValue(...values: string[]): boolean {
    for (const value of values) {
      if (this.checkValue(value)) {
        this.advance();
        return true;
      }
    }
    return false;
  }

  private check(type: TokenType): boolean {
    if (this.isAtEnd()) return false;
    return this.peek().type === type;
  }

  private checkValue(value: string): boolean {
    if (this.isAtEnd()) return false;
    return this.peek().value === value;
  }

  private advance(): Token {
    if (!this.isAtEnd()) this.current++;
    return this.previous();
  }

  private consume(type: TokenType, message: string): Token {
    if (this.check(type)) return this.advance();
    throw new Error(`Syntax Error: ${message} (at line ${this.peek().line}, col ${this.peek().column}, token: '${this.peek().value}')`);
  }

  private consumeValue(val: string, message: string): Token {
    if (this.checkValue(val)) return this.advance();
    throw new Error(`Syntax Error: ${message} (at line ${this.peek().line}, col ${this.peek().column}, token: '${this.peek().value}')`);
  }

  private isAtEnd(): boolean {
    return this.peek().type === TokenType.EOF;
  }

  private peek(): Token {
    return this.tokens[this.current];
  }

  private previous(): Token {
    return this.tokens[this.current - 1];
  }
}
