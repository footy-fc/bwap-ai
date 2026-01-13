import { type Plugin } from "@elizaos/core";
import { executeGetHelp, executeGetMarketProbability } from "./actions";

export const bwapPlugin: Plugin = {
    name: "bwap",
    description: "Belief Weighted Aggregation of Probabilities (BWAP) Plugin",
    actions: [executeGetHelp, executeGetMarketProbability],
    evaluators: [],
    providers: [],
};
