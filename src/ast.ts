export type Node = ProgramNode | IDTagNode | TimeTagNode;

export type ProgramNode = {
	type: "Program";
	idTags: IDTagNode[];
	timeTags: TimeTagNode[];
};

export type IDTagNode = {
	type: "IDTag";
	tagType: IDTagNode;
	tagValue: string;
};

export type TimeTagNode = {
	type: "TimeTag";
	time: number;
	lyric: string;
};
