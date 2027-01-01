export const demoLimits = { jobs: 50, activities: 200, phases: 5, requestBytes: 100_000 };

export type DemoResource = "jobs" | "activities" | "phases";
export type DemoErrorCode = "demoRestricted" | "demoLimitReached";
