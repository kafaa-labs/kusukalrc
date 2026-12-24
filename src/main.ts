import "./style.css";
import type { DocumentNode } from "./ast";
import Lexer, { type Token, token } from "./lexer";
import Parser from "./parser";

let lrc = "";
let tokens: Token[] = [token("EOF")];
let ast: DocumentNode = {
	type: "Document",
	idTags: [],
	timeTags: [],
};

const lrcInput = document.getElementById("lrcInput") as HTMLTextAreaElement;
const problemInputs = document.querySelectorAll<HTMLInputElement>('input[name="problem"]');
const offsetProblemInterface = document.getElementById("offsetProblemInterface") as HTMLDivElement;
const speedProblemInterface = document.getElementById("speedProblemInterface") as HTMLDivElement;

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
	lrc = lrcInput.value;

	try {
		tokens = new Lexer(lrc).tokenize();
	} catch (error) {
		if (!(error instanceof Error)) {
			throw error;
		}

		console.error(error);

		tokens = [token("EOF")];
	}

	console.log(JSON.parse(JSON.stringify(tokens)));

	try {
		ast = new Parser(tokens).parse();
	} catch (error) {
		if (!(error instanceof Error)) {
			throw error;
		}

		console.error(error);

		ast = {
			type: "Document",
			idTags: [],
			timeTags: [],
		};
	}

	console.log(JSON.parse(JSON.stringify(ast)));
});
