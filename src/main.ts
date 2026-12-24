import "./style.css";
import Lexer, { type Token } from "./lexer";
import Parser from "./parser";

const lrcInput = document.getElementById("lrcInput") as HTMLTextAreaElement;
const problemInputs = document.querySelectorAll<HTMLInputElement>('input[name="problem"]');
const offsetProblemInterface = document.getElementById("offsetProblemInterface") as HTMLDivElement;
const speedProblemInterface = document.getElementById("speedProblemInterface") as HTMLDivElement;
const tokensPreview = document.getElementById("tokensPreview") as HTMLPreElement;
const astPreview = document.getElementById("astPreview") as HTMLPreElement;

type Problem = "offset" | "speed";

problemInputs.forEach((problemInput) => {
	problemInput.addEventListener("change", () => {
		changeProblem(problemInput.value as Problem);
	});
});

const changeProblem = (problem: Problem) => {
	if (problem === "offset") {
		offsetProblemInterface.style.display = "";
		speedProblemInterface.style.display = "none";
	} else if (problem === "speed") {
		offsetProblemInterface.style.display = "none";
		speedProblemInterface.style.display = "";
	}
};

lrcInput.addEventListener("input", () => {
	let tokens: Token[] = [];
	try {
		tokens = new Lexer(lrcInput.value).tokenize();

		tokensPreview.textContent = tokens
			.map(({ type, value }) => JSON.stringify([type, value]))
			.join("\n");
	} catch (error) {
		if (!(error instanceof Error)) {
			throw error;
		}

		tokensPreview.textContent = error.message;
	}

	try {
		const ast = new Parser(tokens).parse();

		astPreview.textContent = JSON.stringify(ast, null, 2);
	} catch (error) {
		if (!(error instanceof Error)) {
			throw error;
		}

		astPreview.textContent = error.message;
	}
});
