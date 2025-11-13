export async function sleep(ms: number) {
    await new Promise(resolve => setTimeout(resolve, ms));
}

export interface PollerOptions<T> {
    task: () => Promise<T>;
    maxRetries: number;
    interval: number;
    shouldStop?: (result: T) => boolean | Promise<boolean>;
    onSuccess?: (result: T) => void;
    onError?: (error: Error) => void;
}


export class HollyPoller<T> {
    private maxRetries: number;
    private interval: number;
    private shouldStop: (result: T) => boolean | Promise<boolean>;
    private onSuccess: (result: T) => void;
    private onError: (error: Error) => void;
    private task: () => Promise<T>;
    private isPolling: boolean;

    constructor(private options: PollerOptions<T>) {
        this.interval = options.interval ?? 1000;
        this.maxRetries = options.maxRetries ?? 10;
        this.shouldStop = options.shouldStop ?? (() => false);
        this.onSuccess = options.onSuccess ?? (() => { });
        this.onError = options.onError ?? (() => { });
        this.task = options.task;
        this.isPolling = false
    }

    /**
     * start short polling
     */
    async startPolling(): Promise<T | null> {
        let retries = 0;

        while (retries < this.maxRetries) {
            try {
                const res = await this.task();
                return res;
            } catch (error) {
                retries++;
                await sleep(this.interval * Math.pow(2, retries));
            }
        }
        return null;
    }

    /**
     * start long polling
     */
    async startLongPolling(): Promise<T | null> {
        this.isPolling = true;
        let retries = 0;

        while (this.isPolling && retries < this.maxRetries) {
            retries++;
            try {
                const res = await this.task();
                if (await this.shouldStop(res)) {
                    this.isPolling = false;
                    return res;
                }
                this.onSuccess(res);
            } catch (error) {
                this.onError(error as Error);
            }
            if (this.isPolling && retries < this.maxRetries) {
                await sleep(this.interval);
            }
        }

        this.isPolling = false;
        return null
    }

    stop() {
        this.isPolling = false;
    }
}

