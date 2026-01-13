export interface HelpResponse {
    name: string;
    version: string;
    description: string;
    baseUrl: string;
    endpoints: EndpointDefinition[];
    types: Record<string, any>;
    authentication: Record<string, any>;
    notes: string[];
}

export interface EndpointDefinition {
    path: string;
    method: string;
    description: string;
    auth: boolean;
    parameters: any[];
    response: any;
}

export interface MarketKey {
    underlying: string;
    stat: string; // 'MIN' | 'MAX'
    horizonEnd: string;
    unit: string;
}

export interface Market {
    marketKey: MarketKey;
    marketKeyId: string; // Canonical ID
    routingId: string; // Source-scoped ID (e.g. pm:...)
    marketKeyShort: string;
    description: string;
    source: string;
}

export interface MarketsResponse {
    count: number;
    markets: Market[];
}

export interface SnapshotResponse {
    snapshotId: string;
    marketKeyId: string;
    marketKey: MarketKey;
    asOf: string;
    configHash: string;
    input: any;
    normalizedPoints: any[];
    model: any;
    diagnostics?: any;
}

export interface SnapshotQuantileResponse {
    snapshotId: string;
    marketKeyId: string;
    p: number;
    q: number;
}

export interface SnapshotCdfResponse {
    snapshotId: string;
    marketKeyId: string;
    q: number;
    p: number;
}

// x402
export interface X402Data {
    amount: string;
    currency: string;
    network: string; // eip155:8453
    scheme: string; // exact
    receiver: {
        address: string;
        network: string;
        asset: string;
        scheme: string;
    };
    facilitator: string;
    idempotencyKey?: string;
    instructions?: string;
}

export interface PaymentRequiredResponse {
    error: string;
    x402: X402Data;
}
