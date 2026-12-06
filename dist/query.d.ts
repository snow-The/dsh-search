export declare const EMBED_DIM = 64;
export declare function extractText(html: string): string;
/** Sentence-aware chunking with overlap: splits on sentence/paragraph
 * boundaries when possible, falls back to hard size cuts. */
export declare function chunkText(text: string, size?: number): string[];
export declare function hashEmbed(text: string): Float32Array;
/**
 * Batched embedding: ARK first, local hash fallback.
 *
 * ## 2026-12-06：為什麼要多回一個「這次走哪條路」
 *
 * 量到的問題：`arkEmbed` 在沒有 `ARK_API_KEY` 時回 `null`，於是 `embedTexts` 用
 * `hashEmbed`——**64 維的字串 hash**。那不是語義表示，是把字串打散成 64 個桶。
 *
 * 而呼叫方（`search_corpus_search`）看不到差別：兩條路都回 `Float32Array`，
 * 輸出只有分數。於是「沒接 ARK 的那份 hybrid」在報告裡長得跟有接的一模一樣。
 *
 * 判準：**一個會靜默降級成完全不同演算法的路徑，必須在輸出裡自報身份；
 * 否則「我們是混合檢索」這句話對代碼路徑成立、對品質不成立，而沒有人能分辨。**
 */
export type EmbedBackend = 'ark' | 'hash';
export interface EmbedResult {
    vectors: Float32Array[];
    backend: EmbedBackend;
    /** 當 backend 是 hash 時，說明為什麼沒有走 ARK（沒有 key／呼叫失敗） */
    reason?: string;
}
export declare function embedTextsDetailed(texts: string[]): Promise<EmbedResult>;
/** 舊介面保留：只要向量。新程式碼請用 `embedTextsDetailed` 拿得到 backend。 */
export declare function embedTexts(texts: string[]): Promise<Float32Array[]>;
export declare function cosine(a: Float32Array, b: Float32Array): number;
export interface CorpusDoc {
    url: string;
    chunk: string;
    vec: Float32Array;
}
export declare class CorpusStore {
    private db;
    private insertStmt;
    private selectAllStmt;
    private countStmt;
    private clearStmt;
    constructor(dbPath?: string);
    add(url: string, chunks: string[], vecs: Float32Array[]): number;
    count(): number;
    search(query: Float32Array, topK?: number): {
        url: string;
        chunk: string;
        score: number;
    }[];
    clear(): void;
    close(): void;
}
export declare function getStore(): CorpusStore;
export declare function resetStore(): void;
