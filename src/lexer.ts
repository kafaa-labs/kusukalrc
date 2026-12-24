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
		while (this.hasNextCharacter()) {
			const character = this.at();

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
				if (this.at() === ":") {
					this.tokens.push(token("Colon"));
					this.advance();
					this.tokenizeString();
				}
			} else if (character === "\n") {
				this.advance();
			} else {
				throw new Error(`Unexpected symbol: ${JSON.stringify(this.at())}`);
			}
		}

		this.tokens.push(token("EOF"));

		return this.tokens;
	}

	private tokenizeNumber(): void {
		let digits = "";

		while (this.isDigit(this.at())) {
			digits += this.at();

			this.advance();
		}

		this.tokens.push(token("Number", digits));
	}

	private tokenizeString(): void {
		let str = "";

		while (this.hasNextCharacter()) {
			if (this.at() === "\n") {
				break;
			}

			if (this.at() === "]" && this.input[this.cursor + 1] === "\n") {
				break;
			}

			str += this.at();

			this.advance();
		}

		if (str === "") {
			return;
		}

		this.tokens.push(token("String", str));
	}

	private tokenizeIdentifier(): void {
		let identifier = "";

		while (this.isAlphabetic(this.at())) {
			identifier += this.at();

			this.advance();
		}

		this.tokens.push(token("Identifier", identifier));
	}

	private hasNextCharacter(): boolean {
		return this.cursor < this.input.length;
	}

	private at(): string {
		return this.input[this.cursor];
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
