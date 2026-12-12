/** 다시 시도하기 전 기다리는 시간(ms). 길이가 곧 최대 재시도 횟수입니다. */
export const PREPARE_PAYMENT_RETRY_DELAYS_MS = [250, 500, 1000] as const;

const sleep = (ms: number) => new Promise<void>((resolve) => setTimeout(resolve, ms));

/**
 * run을 실행하고, shouldRetry가 true인 오류일 때만 delays 간격으로 다시 실행합니다.
 * 다른 오류이거나 재시도를 모두 쓰면 마지막 오류를 그대로 던집니다.
 * run은 매번 같은 요청(같은 주소·본문·Idempotency-Key)을 보내야 합니다.
 */
export async function retryWithDelays<T>(
  run: () => Promise<T>,
  shouldRetry: (error: unknown) => boolean,
  delays: readonly number[],
  wait: (ms: number) => Promise<void> = sleep,
): Promise<T> {
  for (let attempt = 0; ; attempt += 1) {
    try {
      return await run();
    } catch (error) {
      const delay = delays[attempt];
      if (delay === undefined || !shouldRetry(error)) {
        throw error;
      }
      await wait(delay);
    }
  }
}
