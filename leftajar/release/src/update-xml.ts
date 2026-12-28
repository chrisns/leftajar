import { updatePaths } from '@leftajar/contract';

/** The address a policy gives Chrome. The server makes what is there from release.json. */
export const updateUrl = (baseAddress: string, channel: string): string => `${baseAddress}${updatePaths.packages}${channel}/update.xml`;
