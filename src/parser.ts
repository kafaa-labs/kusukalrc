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

		return program;
	}
}
