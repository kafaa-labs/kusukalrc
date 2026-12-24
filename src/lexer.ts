export type TokenType =
	| "OpenSquareBracket"
	| "CloseSquareBracket"
	| "Identifier"
	| "Number"
	| "Colon"
	| "Dot"
	| "String"
	| "EOF";

export type Token = {
	type: TokenType;
	value: string;
};

export function token(type: TokenType, value: string = ""): Token {
	return { type, value };
}

export default class Lexer {
	private input: string;
	private tokens: Token[];
	private cursor: number;

	public constructor(input: string) {
		this.input = input;
		this.tokens = [];
		this.cursor = 0;
	}

	public tokenize() {
		while (this.cursor < this.input.length) {
			const character = this.input[this.cursor];

			if (character === "[") {
				this.tokens.push(token("OpenSquareBracket"));
				this.advance();
			} else if (character === "]") {
				this.tokens.push(token("CloseSquareBracket"));
				this.advance();
				this.tokenizeString();
			} else if (character === ":") {
				this.tokens.push(token("Colon"));
				this.advance();
			} else if (character === ".") {
				this.tokens.push(token("Dot"));
				this.advance();
			} else if (this.isDigit(character)) {
				this.tokenizeNumber();
			} else if (this.isAlphabetic(character)) {
				this.tokenizeIdentifier();
				if (this.input[this.cursor] === ":") {
					this.tokens.push(token("Colon"));
					this.advance();
					this.tokenizeString();
				}
			} else if (character === "\n") {
				this.advance();
			} else {
				throw new Error(`Unexpected symbol: ${JSON.stringify(this.input[this.cursor])}`);
			}
		}

		this.tokens.push(token("EOF"));

		return this.tokens;
	}

	private tokenizeNumber(): void {
		let digits = "";

		while (this.isDigit(this.input[this.cursor])) {
			digits += this.input[this.cursor];

			this.advance();
		}

		this.tokens.push(token("Number", digits));
	}

	private tokenizeString(): void {
		let str = "";

		while (this.cursor < this.input.length) {
			if (this.input[this.cursor] === "\n") {
				break;
			}

			if (this.input[this.cursor] === "]" && this.input[this.cursor + 1] === "\n") {
				break;
			}

			str += this.input[this.cursor];

			this.advance();
		}

		if (str === "") {
			return;
		}

		this.tokens.push(token("String", str));
	}

	private tokenizeIdentifier(): void {
		let identifier = "";

		while (this.isAlphabetic(this.input[this.cursor])) {
			identifier += this.input[this.cursor];

			this.advance();
		}

		this.tokens.push(token("Identifier", identifier));
	}

	private advance(): void {
		this.cursor++;
	}

	private isDigit(input: string): boolean {
		return input >= "0" && input <= "9";
	}

	private isAlphabetic(input: string): boolean {
		return (input >= "a" && input <= "z") || (input >= "A" && input <= "Z");
	}
}
