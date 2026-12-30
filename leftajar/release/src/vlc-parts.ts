/**
 * VLC's engine as extension/scripts/vlc.ts puts it together, file by file: the engine from extension/vlc-engine, the rest from
 * libvlc-wasm 0.2.1. Nothing else may be under vlc/. A new version is read first, and then these are changed by hand.
 * GPL-2.0-or-later as a whole, so its LICENSE and COPYING go with it, and SOURCE.txt, which says where its source is.
 */
export const vlcParts: Readonly<Record<string, string>> = {
  'vlc/COPYING': '8177f97513213526df2cf6184d8ff986c675afb514d4e68a404010521b880643',
  'vlc/LICENSE': '902c4a54ddb63060dc7e1b04a737669cb7c45e1187a18ffc90a3cd1ec0591c4f',
  'vlc/NotoSans-Regular.ttf': '478c558ea716033cd60c03438f628dfa75694dcf6b5f6d505a2f05fd2b4f3823',
  'vlc/OFL.txt': 'cee9892f9f0cc8fe882c9e9537ee6a89621d86ee7ceaf70b02e2b2b1c25c061a',
  'vlc/SOURCE.txt': 'bed12b9b16a49596448c84aec5d19cf6929c624084a8788985c883f968812c4e',
  'vlc/VLC_COMMIT': '542ac6b1dbad8388c396b5f869c45b0e195e2972c81b8c03f81ea389f9782f26',
  'vlc/engine.js': '77cae96bba36e1939d2b1c5de6eb7c6225b65bf10da933eda112b795af9a2fd2',
  'vlc/libvlc.wasm': '7af09ca95861e2b82ade82487f6c00fc3fc704609bcfbf44d6c4f8b7e63c179b',
  'vlc/page.js': 'ba2d8ab10050d8fadbb96ca2172daf8587b87a9a183b36462c4f9d6cb7307209',
  'vlc/worker.js': '2ce8142d865d3a9a0bb0e8b000cda24de59f41509f4da658dacf475cccc03b60',
  'vlc/worklet.js': '032714bd6a0b3a7ec92d7d1d0d30ff16edb3940e2755c03c444ef83c47a5ec9a',
};
