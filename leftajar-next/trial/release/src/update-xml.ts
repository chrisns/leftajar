import { updatePaths, type Release } from '@leftajar/contract';

export const channelFolder = (channel: string): string => `${updatePaths.packages}${channel}/`;
/** The address a policy gives Chrome. */
export const updateUrl = (baseAddress: string, channel: string): string => `${baseAddress}${channelFolder(channel)}update.xml`;

/** What Chrome reads to learn whether there is a newer version, and where. */
export function updateXml(release: Release, baseAddress: string, channel: string): string {
  const check = {
    codebase: `${baseAddress}${channelFolder(channel)}${release.file}`,
    version: release.version,
    prodversionmin: release.minimumChrome,
    hash_sha256: release.sha256,
  };
  const attributes = Object.entries(check).map(([name, value]) => `${name}="${escaped(value)}"`).join(' ');
  return `<?xml version="1.0" encoding="UTF-8"?>
<gupdate xmlns="http://www.google.com/update2/response" protocol="2.0">
  <app appid="${escaped(release.extensionId)}">
    <updatecheck ${attributes}/>
  </app>
</gupdate>
`;
}
const escaped = (text: string): string => text.replace(/[&<>"]/g, (c) => `&#${c.charCodeAt(0)};`);
