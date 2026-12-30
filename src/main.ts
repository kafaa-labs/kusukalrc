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
const lrcErrorDiv = document.getElementById("lrcError") as HTMLDivElement;
const lrcErrorMessage = document.getElementById("lrcErrorMessage") as HTMLDivElement;
const problemInputs = document.querySelectorAll<HTMLInputElement>('input[name="problem"]');
const offsetProblemInterface = document.getElementById("offsetProblemInterface") as HTMLDivElement;
const speedProblemInterface = document.getElementById("speedProblemInterface") as HTMLDivElement;

const updateError = (error: Error | null) => {
	lrcErrorDiv.style.display = error === null ? "none" : "";
	lrcErrorMessage.textContent = error?.message ?? "";
};

type Problem = "offset" | "speed";

for (const problemInput of problemInputs) {
	problemInput.addEventListener("change", () => {
		changeProblem(problemInput.value as Problem);
	});
}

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
	updateError(null);

	lrc = lrcInput.value;

	try {
		tokens = new Lexer(lrc).tokenize();
	} catch (error) {
		if (!(error instanceof Error)) {
			throw error;
		}

		updateError(error);

		tokens = [token("EOF")];
	}

	console.log(structuredClone(tokens));

	try {
		ast = new Parser(tokens).parse();
	} catch (error) {
		if (!(error instanceof Error)) {
			throw error;
		}

		updateError(error);

		ast = {
			type: "Document",
			idTags: [],
			timeTags: [],
		};
	}

	updateOffsetPreview();

	console.log(structuredClone(ast));
});

// ============================== OFFSET ==============================
const offsetAmountInput = document.getElementById("offsetAmountInput") as HTMLInputElement;
const offsetPreviewFrom = document.getElementById("offsetPreviewFrom") as HTMLSpanElement;
const offsetPreviewTo = document.getElementById("offsetPreviewTo") as HTMLSpanElement;
const offsetPreviewLyric = document.getElementById("offsetPreviewLyric") as HTMLDivElement;
const offsetApplyButton = document.getElementById("offsetApplyButton") as HTMLButtonElement;
const offsetResult = document.getElementById("offsetResult") as HTMLDivElement;
const offsetResultTextarea = document.getElementById("offsetResultTextarea") as HTMLTextAreaElement;

let offsetAmount = 0;

offsetAmountInput.addEventListener("input", () => {
	offsetAmount = parseInt(offsetAmountInput.value, 10) || 0;

	// ignore the last digit
	offsetAmount = offsetAmount / 10;
	offsetAmount -= offsetAmount % 1;
	offsetAmount *= 10;

	console.log(offsetAmount);
	updateOffsetPreview();
});

const updateOffsetPreview = () => {
	const firstTimeTag = ast.timeTags[0];

	if (typeof firstTimeTag === "undefined") {
		offsetPreviewFrom.textContent = "[mm:ss.xx]";
		offsetPreviewTo.textContent = "[mm:ss.xx]";
		offsetPreviewLyric.textContent = "Enter the lyrics to see how the first line is shifted.";
		return;
	}

	const from = parseTime(firstTimeTag.time * 1000);
	const to = parseTime(firstTimeTag.time * 1000 + offsetAmount);
	offsetPreviewFrom.textContent = `[${from.mm}:${from.ss}.${from.xx}]`;
	offsetPreviewTo.textContent = `[${to.mm}:${to.ss}.${to.xx}]`;
	offsetPreviewLyric.textContent = firstTimeTag.lyric;
};

const applyOffset = (): string => {
	const newDocument = structuredClone(ast);

	newDocument.timeTags = newDocument.timeTags.map((timeTag) => ({
		...timeTag,
		time: (timeTag.time * 1000 + offsetAmount) / 1000,
	}));

	return generateLRC(newDocument);
};

offsetApplyButton.addEventListener("click", () => {
	offsetResult.style.display = "";
	offsetResultTextarea.value = applyOffset();
});

offsetResultTextarea.addEventListener("focus", () => {
	offsetResultTextarea.select();
});

// ============================== HELPERS ==============================
const parseTime = (milliseconds: number) => {
	const mm = Math.floor(milliseconds / 1000 / 60);
	const ss = Math.floor(milliseconds / 1000 - mm * 60);
	const ms = milliseconds - mm * 60 * 1000 - ss * 1000;
	const xx = Math.floor(ms / 10);

	return {
		mm: mm.toString().padStart(2, "0"),
		ss: ss.toString().padStart(2, "0"),
		xx: xx.toString().padStart(2, "0"),
	};
};

const generateLRC = (document: DocumentNode) => {
	let lrc = "";

	for (const idTag of document.idTags) {
		lrc += `[${idTag.tagType}:${idTag.tagValue}]\n`;
	}

	if (document.idTags.length > 0) {
		lrc += "\n";
	}

	for (const timeTag of document.timeTags) {
		const { mm, ss, xx } = parseTime(timeTag.time * 1000);
		lrc += `[${mm}:${ss}.${xx}]${timeTag.lyric}\n`;
	}

	return lrc;
};
