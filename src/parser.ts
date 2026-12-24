import type { ProgramNode } from "./ast";
import type { Token, TokenType } from "./lexer";

export default class Parser {
	private tokens: Token[];

	public constructor(tokens: Token[]) {
		this.tokens = tokens;
	}

	public parse(): ProgramNode {
		const program: ProgramNode = {
			type: "Program",
			idTags: [],
			timeTags: [],
		};

		while (this.tokens.length > 0 && this.notEOF()) {
			this.eat();
		}

		this.expect("EOF");

		return program;
	}

	/**
	 * Call this only when the array tokens isn't empty.
	 */
	private notEOF(): boolean {
		return this.at().type !== "EOF";
	}

	/**
	 * Call this only when the array tokens isn't empty.
	 */
	private at(): Token {
		return this.tokens[0];
	}

	/**
	 * Call this only when the array tokens isn't empty.
	 */
	private eat(): Token {
		return this.tokens.shift() as Token;
	}

	private expect(type: TokenType): Token {
		const prev = this.eat();
		if (!prev || prev.type !== type) {
			throw new Error(`Parser Error: Expecting ${type} found ${prev?.value}`);
		}

		return prev;
	}
}
