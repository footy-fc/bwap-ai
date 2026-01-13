import {
    type Action,
    type IAgentRuntime,
    type Memory,
    type State,
    type HandlerCallback,
    elizaLogger,
} from "@elizaos/core";
import { BwapService } from "./service";

const bwapService = new BwapService();

export const executeGetHelp: Action = {
    name: "GET_BWAP_HELP",
    similes: ["HELP_BWAP", "BWAP_API_HELP", "WHAT_CAN_YOU_DO"],
    description: "Discover available BWAP API endpoints and capabilities.",
    validate: async (runtime: IAgentRuntime, message: Memory) => {
        return true;
    },
    handler: async (
        runtime: IAgentRuntime,
        message: Memory,
        state: State,
        options: { [key: string]: unknown },
        callback: HandlerCallback
    ) => {
        try {
            const helpData = await bwapService.getHelp();
            // Basic formatting
            const endpoints = helpData.endpoints.map(e => `- ${e.method} ${e.path}: ${e.description}`).join("\n");

            callback({
                text: `Here is what I can do using the BWAP API (${helpData.version}):\n\n${endpoints}\n\nI can check markets, get snapshots, and calculate probabilities for you.`,
            });
            return;
        } catch (error) {
            elizaLogger.error("Error fetching BWAP help:", error);
            callback({
                text: "I'm having trouble connecting to the BWAP API right now.",
            });
            return;
        }
    },
    examples: [
        [
            {
                name: "{{user1}}",
                content: { text: "What can you do?" },
            },
            {
                name: "{{agentName}}",
                content: { text: "Here is what I can do using the BWAP API..." },
            },
        ],
        [
            {
                name: "{{user1}}",
                content: { text: "Help me with BWAP" },
            },
            {
                name: "{{agentName}}",
                content: { text: "Here is the BWAP API documentation..." },
            },
        ],
    ],
};

export const executeGetMarketProbability: Action = {
    name: "GET_MARKET_PROBABILITY",
    similes: ["CHECK_CHANCE", "MARKET_PROBABILITY", "PREDICTION"],
    description: "Get the probability or chance of an event from a BWAP market.",
    validate: async (runtime: IAgentRuntime, message: Memory) => {
        if (!message.content.text) return false;
        const text = message.content.text.toLowerCase();
        return text.includes("chance") || text.includes("probability") || text.includes("likely");
    },
    handler: async (
        runtime: IAgentRuntime,
        message: Memory,
        state: State,
        options: { [key: string]: unknown },
        callback: HandlerCallback
    ) => {
        const text = message.content.text;
        if (!text) return;

        try {
            const queryRaw = text
                .replace(/what|is|the|chance|of|probability|likely/gi, "")
                .trim();

            const numberMatch = queryRaw.match(/(\d+(\.\d+)?)/);
            const targetValue = numberMatch ? parseFloat(numberMatch[0]) : null;

            const searchConsole = queryRaw.replace(/(\d+(\.\d+)?)/, "").trim();

            if (!searchConsole) {
                callback({ text: "Could you specify which market you are interested in?" });
                return;
            }

            const marketsRes = await bwapService.getMarkets(searchConsole);

            if (marketsRes.count === 0) {
                callback({ text: `I couldn't find any markets matching "${searchConsole}".` });
                return;
            }

            const market = marketsRes.markets[0];
            const marketId = market.marketKeyId;

            if (targetValue !== null) {
                const cdf = await bwapService.getSnapshotCdf(marketId, targetValue);
                const probGreater = (1 - cdf.p) * 100;

                callback({
                    text: `For ${market.description}, the chance of the value being greater than ${targetValue} is about ${probGreater.toFixed(1)}% (CDF: ${cdf.p.toFixed(2)}).`,
                });
            } else {
                const quantile = await bwapService.getSnapshotQuantile(marketId, 0.5);
                callback({
                    text: `For ${market.description}, the median (50% probability) value is currently ${quantile.q}.\n(Market ID: ${market.marketKeyId})`,
                });
            }

            return;
        } catch (error) {
            elizaLogger.error("Error in GET_MARKET_PROBABILITY:", error);
            callback({
                text: "I encountered an error checking the market probability.",
            });
            return;
        }
    },
    examples: [
        [
            {
                name: "{{user1}}",
                content: { text: "What is the chance of BTC hitting 100000?" },
            },
            {
                name: "{{agentName}}",
                content: { text: "For BTC-USD MAX, the chance is about 45%." },
            },
        ],
    ],
};
