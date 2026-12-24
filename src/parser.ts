import type { ProgramNode } from "./ast";
import type { Token } from "./lexer";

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

		while (this.tokens.length > 0) {
			this.eat();
		}

		return program;
	}

	/**
	 * Call this only when the array tokens isn't empty.
	 */
	private eat(): Token {
		return this.tokens.shift() as Token;
	}
}
