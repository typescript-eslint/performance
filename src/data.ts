export const casesPath = "cases";

export const localTypeScriptESLintPath =
	process.env.TYPESCRIPT_ESLINT_PATH ?? undefined;

export const nativePreviewVersion =
	process.env.TYPESCRIPT_NATIVE_VERSION ?? "7.1.0-dev.20261001.1";

export interface CaseData {
	files: number;
	layout: "even" | "references" | "wide";
	rules: "floating" | "floating-heavy" | "recommended";
	singleRun: boolean;
	types: "project" | "service" | "tsgo";
}

export interface Comparison {
	/** Passed to ESLint's `--concurrency`, when set. */
	concurrency?: number;
	description: string;
	files: readonly number[];
	layout: CaseData["layout"];
	rules: readonly CaseData["rules"][];
	singleRun: boolean;
	types: readonly CaseData["types"][];
}

export interface NamedCaseData extends CaseData {
	name: string;
}

export const comparisons = {
	default: {
		description: "parserOptions.project against parserOptions.projectService",
		files: [1024],
		layout: "even",
		rules: ["recommended"],
		singleRun: true,
		types: localTypeScriptESLintPath
			? ["project", "service", "tsgo"]
			: ["project", "service"],
	},
	tsgo: {
		description:
			"the classic project service against the experimental TypeScript 7.1 tsgo backend",
		files: [128, 1024, 4096, 8192],
		layout: "even",
		rules: ["floating", "recommended"],
		singleRun: false,
		types: ["service", "tsgo"],
	},
	"tsgo-concurrency-4": {
		concurrency: 4,
		description:
			"the classic project service against the experimental TypeScript 7.1 tsgo backend, linting with --concurrency 4",
		files: [128, 1024, 4096, 8192],
		layout: "even",
		rules: ["floating", "recommended"],
		singleRun: false,
		types: ["service", "tsgo"],
	},
	"tsgo-concurrency-8": {
		concurrency: 8,
		description:
			"the classic project service against the experimental TypeScript 7.1 tsgo backend, linting with --concurrency 8",
		files: [128, 1024, 4096, 8192],
		layout: "even",
		rules: ["floating", "recommended"],
		singleRun: false,
		types: ["service", "tsgo"],
	},
	"tsgo-concurrency-16": {
		concurrency: 16,
		description:
			"the classic project service against the experimental TypeScript 7.1 tsgo backend, linting with --concurrency 16",
		files: [128, 1024, 4096, 8192],
		layout: "even",
		rules: ["floating", "recommended"],
		singleRun: false,
		types: ["service", "tsgo"],
	},
	"tsgo-floating-heavy": {
		description:
			"the classic project service against the experimental TypeScript 7.1 tsgo backend, with many no-floating-promises candidates per file",
		files: [128, 1024, 4096, 8192],
		layout: "even",
		rules: ["floating-heavy"],
		singleRun: false,
		types: ["service", "tsgo"],
	},
	"tsgo-floating-heavy-concurrency-4": {
		concurrency: 4,
		description:
			"the classic project service against the experimental TypeScript 7.1 tsgo backend, with many no-floating-promises candidates per file, linting with --concurrency 4",
		files: [128, 1024, 4096, 8192],
		layout: "even",
		rules: ["floating-heavy"],
		singleRun: false,
		types: ["service", "tsgo"],
	},
	"tsgo-floating-heavy-concurrency-8": {
		concurrency: 8,
		description:
			"the classic project service against the experimental TypeScript 7.1 tsgo backend, with many no-floating-promises candidates per file, linting with --concurrency 8",
		files: [128, 1024, 4096, 8192],
		layout: "even",
		rules: ["floating-heavy"],
		singleRun: false,
		types: ["service", "tsgo"],
	},
} satisfies Record<string, Comparison>;

export type ComparisonName = keyof typeof comparisons;

export function getComparison(): Comparison & { name: ComparisonName } {
	const name = (process.argv[2] ?? "default") as ComparisonName;
	if (!Object.hasOwn(comparisons, name)) {
		throw new Error(
			`Unknown comparison '${name}'. Expected one of: ${Object.keys(comparisons).join(", ")}.`,
		);
	}
	if (name.startsWith("tsgo") && !localTypeScriptESLintPath) {
		throw new Error(
			"The tsgo comparison needs TYPESCRIPT_ESLINT_PATH, as the tsgo backend is unpublished.",
		);
	}
	return { ...comparisons[name], name };
}

export function getComparisonCases(comparison: Comparison): CaseData[] {
	return comparison.files.flatMap((files) =>
		comparison.rules.flatMap((rules) =>
			comparison.types.map((types) => ({
				files,
				layout: comparison.layout,
				rules,
				singleRun: comparison.singleRun,
				types,
			})),
		),
	);
}
