export type Node = DocumentNode | IDTagNode | TimeTagNode;

export type DocumentNode = {
	type: "Document";
	idTags: IDTagNode[];
	timeTags: TimeTagNode[];
};

export type IDTagNode = {
	type: "IDTag";
	tagType: string;
	tagValue: string;
};

export type TimeTagNode = {
	type: "TimeTag";
	time: number;
	lyric: string;
};
