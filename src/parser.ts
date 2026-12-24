import type { ProgramNode, TimeTagNode } from "./ast";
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
			timeTags: this.parseTimeTags(),
		};

		this.expect("EOF");

		return program;
	}

	private parseTimeTags(): TimeTagNode[] {
		const nodes: TimeTagNode[] = [];

		while (this.tokens.length > 0 && this.notEOF()) {
			this.expect("OpenSquareBracket");
			const mm = parseInt(this.expect("Number").value, 10);
			this.expect("Colon");
			const ss = parseInt(this.expect("Number").value, 10);
			this.expect("Dot");
			const xx = parseInt(this.expect("Number").value, 10);
			this.expect("CloseSquareBracket");

			let lyric = "";
			if (this.at().type === "String") {
				lyric = this.eat().value;
			}

			nodes.push({
				type: "TimeTag",
				time: mm * 60 + ss + xx / 100,
				lyric,
			});
		}

		return nodes;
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
			throw new Error(`Parser Error: Expecting ${type} found ${JSON.stringify(prev?.value)}`);
		}

		return prev;
	}
}
