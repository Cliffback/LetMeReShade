// A callable response is plain JSON, or one of two markers:
// { $pending: true } never resolves (to capture loading states),
// { $throw: 'msg' } rejects (to capture error handling).
export type FixtureResponse =
  | { $pending: true }
  | { $throw: string }
  | Record<string, unknown>
  | unknown[]
  | string
  | number
  | boolean
  | null;

export interface Fixture {
  responses: Record<string, FixtureResponse>;
}
