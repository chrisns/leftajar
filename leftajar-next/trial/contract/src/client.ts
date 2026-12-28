import { ApiError, ErrorBody, picturePath, routes, type Input, type Output, type PictureSize, type RouteName } from './api.ts';

export type ClientOptions = {
  origin: string;
  /** The laptop's token. null before pairing, and for a parent's page, where the browser sends the cookie. */
  token: string | null;
  /** The FetchHandler in a test, or (request) => fetch(request). Network failures are thrown as they come. */
  fetch: (request: Request) => Promise<Response>;
};
export type Call = <R extends RouteName>(name: R, input: Input<R>, signal?: AbortSignal) => Promise<Output<R>>;

const signed = ({ token }: ClientOptions): Record<string, string> => (token ? { authorization: 'Bearer ' + token } : {});

export function createClient(options: ClientOptions): Call {
  return async (name, input, signal) => {
    const response = await options.fetch(new Request(`${options.origin}/api/${name}`, {
      method: 'POST',
      headers: { 'content-type': 'application/json', ...signed(options) },
      body: JSON.stringify(routes[name].input.parse(input)),
      ...(signal ? { signal } : {}),
    }));
    if (!response.ok) throw await errorFrom(response);
    return routes[name].output.parse(await response.json()) as Output<typeof name>;
  };
}

/** For the child's page, which needs the laptop's token. A parent's page can put picturePath() straight in an <img>. */
export async function fetchPicture(options: ClientOptions, id: string, size: PictureSize, signal?: AbortSignal): Promise<Blob> {
  const response = await options.fetch(new Request(options.origin + picturePath(id, size), { headers: signed(options), ...(signal ? { signal } : {}) }));
  if (!response.ok) throw await errorFrom(response);
  return response.blob();
}

async function errorFrom(response: Response): Promise<ApiError> {
  const parsed = ErrorBody.safeParse(await response.json().catch(() => null));
  if (parsed.success) return new ApiError(parsed.data.error.code, parsed.data.error.message);
  // From a proxy in front of the server. Sending it again would block the queue for ever.
  if (response.status === 413) return new ApiError('bad-request', 'Too big for the server or a proxy in front of it');
  return new ApiError('internal', `HTTP ${response.status} from something that is not our server`);
}
