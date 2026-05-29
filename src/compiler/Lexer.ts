export interface Token {
  type: TokenType;
  value: string;
  line: number;
  column: number;
}

export enum TokenType {
  NUMBER = "NUMBER",
  IDENTIFIER = "IDENTIFIER",
  OPERATOR = "OPERATOR",
  PAREN_L = "PAREN_L",
  PAREN_R = "PAREN_R",
  COMMA = "COMMA",
  EOF = "EOF",
  UNKNOWN = "UNKNOWN"
}

export class Lexer {
  private input: string;
  private pos: number = 0;
  private line: number = 1;
  private col: number = 1;

  constructor(input: string) {
    this.input = input;
  }

  public tokenize(): { tokens: Token[], logs: string[] } {
    const rawTokens: Token[] = [];
    const logs: string[] = [];
    
    logs.push(">> Starting Lexical Analysis...");

    while (this.pos < this.input.length) {
      let char = this.input[this.pos];

      if (/\s/.test(char)) {
        if (char === '\n') {
          this.line++;
          this.col = 1;
        } else {
          this.col++;
        }
        this.pos++;
        continue;
      }

      if (/[0-9]/.test(char) || char === '.') {
        const startCol = this.col;
        let value = "";
        let hasDot = false;

        while (this.pos < this.input.length && (/[0-9]/.test(this.input[this.pos]) || this.input[this.pos] === '.')) {
          if (this.input[this.pos] === '.') {
            if (hasDot) break;
            hasDot = true;
          }
          value += this.input[this.pos];
          this.pos++;
          this.col++;
        }

        rawTokens.push({ type: TokenType.NUMBER, value, line: this.line, column: startCol });
        logs.push(`[Tokenized] NUMBER: '${value}' at ${this.line}:${startCol}`);
        continue;
      }

      if (/[a-zA-Z_]/.test(char)) {
        const startCol = this.col;
        let value = "";
        while (this.pos < this.input.length && /[a-zA-Z0-9_]/.test(this.input[this.pos])) {
          value += this.input[this.pos];
          this.pos++;
          this.col++;
        }
        rawTokens.push({ type: TokenType.IDENTIFIER, value, line: this.line, column: startCol });
        logs.push(`[Tokenized] IDENTIFIER: '${value}' at ${this.line}:${startCol}`);
        continue;
      }

      // Two-character operators first
      if (this.pos + 1 < this.input.length) {
        const twoChar = this.input.substring(this.pos, this.pos + 2);
        if (['<=', '>=', '==', '!='].includes(twoChar)) {
          rawTokens.push({ type: TokenType.OPERATOR, value: twoChar, line: this.line, column: this.col });
          logs.push(`[Tokenized] OPERATOR: '${twoChar}' at ${this.line}:${this.col}`);
          this.pos += 2;
          this.col += 2;
          continue;
        }
      }

      const operators = ['+', '-', '*', '/', '^', '%', '=', '<', '>', '!'];
      if (operators.includes(char)) {
        rawTokens.push({ type: TokenType.OPERATOR, value: char, line: this.line, column: this.col });
        logs.push(`[Tokenized] OPERATOR: '${char}' at ${this.line}:${this.col}`);
        this.pos++;
        this.col++;
        continue;
      }

      if (char === '(') {
        rawTokens.push({ type: TokenType.PAREN_L, value: char, line: this.line, column: this.col });
        logs.push(`[Tokenized] PAREN_L: '(' at ${this.line}:${this.col}`);
        this.pos++;
        this.col++;
        continue;
      }

      if (char === ')') {
        rawTokens.push({ type: TokenType.PAREN_R, value: char, line: this.line, column: this.col });
        logs.push(`[Tokenized] PAREN_R: ')' at ${this.line}:${this.col}`);
        this.pos++;
        this.col++;
        continue;
      }
      
      if (char === ',') {
        rawTokens.push({ type: TokenType.COMMA, value: char, line: this.line, column: this.col });
        logs.push(`[Tokenized] COMMA: ',' at ${this.line}:${this.col}`);
        this.pos++;
        this.col++;
        continue;
      }

      // Handle unknown character
      rawTokens.push({ type: TokenType.UNKNOWN, value: char, line: this.line, column: this.col });
      logs.push(`[WARN] Unknown Token: '${char}' at ${this.line}:${this.col}`);
      this.pos++;
      this.col++;
    }

    rawTokens.push({ type: TokenType.EOF, value: "", line: this.line, column: this.col });

    // Second Pass: Implicit Multiplication (e.g., 2x -> 2 * x, 2(3) -> 2 * 3)
    const tokens: Token[] = [];
    for (let i = 0; i < rawTokens.length; i++) {
      tokens.push(rawTokens[i]);
      if (i < rawTokens.length - 1) {
        const curr = rawTokens[i];
        const next = rawTokens[i + 1];
        
        const needsMul = 
          curr.line === next.line && (
            (curr.type === TokenType.NUMBER && next.type === TokenType.IDENTIFIER) ||
            (curr.type === TokenType.NUMBER && next.type === TokenType.PAREN_L) ||
            (curr.type === TokenType.PAREN_R && next.type === TokenType.PAREN_L) ||
            (curr.type === TokenType.PAREN_R && next.type === TokenType.NUMBER) ||
            (curr.type === TokenType.PAREN_R && next.type === TokenType.IDENTIFIER)
          );

        if (needsMul) {
          tokens.push({ type: TokenType.OPERATOR, value: '*', line: curr.line, column: curr.column + 1 });
          logs.push(`[Tokenized] Inserted implicit '*' between '${curr.value}' and '${next.value}'`);
        }
      }
    }

    logs.push(">> Lexical Analysis Complete.");
    return { tokens, logs };
  }
}
