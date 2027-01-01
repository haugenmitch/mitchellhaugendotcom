// Reads the markdown pages under src/pages/{posts,puzzles} so the file tree,
// list pages, and home page all share one view of the site's content.

type MarkdownModule = {
    frontmatter: Record<string, any>;
    url: string;
    file: string;
    rawContent(): string;
};

const sources = {
    posts: import.meta.glob<MarkdownModule>("../pages/posts/*.md", { eager: true }),
    puzzles: import.meta.glob<MarkdownModule>("../pages/puzzles/*.md", { eager: true }),
};

export type Section = keyof typeof sources;

export type Entry = {
    title: string;
    url: string;
    /** File name shown in the tree, e.g. "posting_plans.md". */
    name: string;
    date?: Date;
    summary: string;
    /** Words in the text, not counting HTML tags or inline SVG. */
    words?: number;
};

/** "src/pages/posts/20260719-posting_plans.md" -> "posting_plans.md" */
export function fileName(file: string): string {
    return file.split("/").pop()!.replace(/^\d{8}-/, "");
}

export function fmtDate(date?: Date): string {
    return date ? date.toISOString().slice(0, 10) : "";
}

/** Rough markdown-to-text for list summaries. Skips code and hidden solutions. */
function plainText(md: string): string {
    return md
        .replace(/```[\s\S]*?```/g, " ")
        .replace(/<details[\s\S]*?<\/details>/gi, " ")
        .replace(/<[^>]+>/g, " ")
        .replace(/!\[[^\]]*\]\([^)]*\)/g, " ")
        .replace(/\[([^\]]*)\]\([^)]*\)/g, "$1")
        .replace(/^\s*[-|: ]{3,}\s*$/gm, " ")
        .replace(/^\s{0,3}(#{1,6}|>|[-*+]|\d+\.)\s+/gm, "")
        .replace(/\*\*|__|[*`|]/g, "")
        .replace(/\s+/g, " ")
        .trim()
        .slice(0, 400);
}

export function getEntries(section: Section): Entry[] {
    return Object.values(sources[section])
        .map((m) => ({
            title: m.frontmatter.title,
            url: m.url.replace(/\/?$/, "/"),
            name: fileName(m.file),
            date: m.frontmatter.pubDate ? new Date(m.frontmatter.pubDate) : undefined,
            summary: m.frontmatter.description || plainText(m.rawContent()),
            words: m
                .rawContent()
                .replace(/<svg[\s\S]*?<\/svg>/g, " ")
                .replace(/<[^>]+>/g, " ")
                .split(/\s+/)
                .filter(Boolean).length,
        }))
        .sort((a, b) => (b.date?.getTime() ?? 0) - (a.date?.getTime() ?? 0));
}

/** A project folder under src/pages/tools/, holding one or more interactive tools. */
export type Project = Entry & { entries: Entry[] };

/** Interactive tools, grouped by project: ~/tools/<project>/<tool>.html. */
export const projects: Project[] = [
    {
        title: "sparse circular rulers",
        url: "/tools/ruler/",
        name: "ruler",
        summary: "Tools from my search for minimal complete circular rulers: rings of segments whose runs measure every distance around the circle.",
        entries: [
            {
                title: "sparse circular ruler analyzer",
                url: "/tools/ruler/analyzer/",
                name: "analyzer.html",
                summary: "Type a circular ruler's segments and check whether it measures every distance, see its dial, distance matrix, and the rulers one edit away.",
                    },
            {
                title: "sparse circular ruler solution graph",
                url: "/tools/ruler/solution_graph/",
                name: "solution_graph.html",
                summary: "A 3D graph of every minimal complete circular ruler up to length 50, linked by the one-segment edits that turn one into another.",
                    },
        ],
    },
];
