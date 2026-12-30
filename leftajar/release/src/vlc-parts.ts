/**
 * VLC's engine as extension/scripts/vlc.ts puts it together from libvlc-wasm 0.2.1, file by file. Nothing else may be under vlc/. A new
 * version is read first, and then these are changed by hand. GPL-2.0-or-later as a whole, and its LICENSE and COPYING go with it.
 */
export const vlcParts: Readonly<Record<string, string>> = {
  'vlc/COPYING': '8177f97513213526df2cf6184d8ff986c675afb514d4e68a404010521b880643',
  'vlc/LICENSE': '902c4a54ddb63060dc7e1b04a737669cb7c45e1187a18ffc90a3cd1ec0591c4f',
  'vlc/NotoSans-Regular.ttf': '478c558ea716033cd60c03438f628dfa75694dcf6b5f6d505a2f05fd2b4f3823',
  'vlc/OFL.txt': 'cee9892f9f0cc8fe882c9e9537ee6a89621d86ee7ceaf70b02e2b2b1c25c061a',
  'vlc/VLC_COMMIT': '542ac6b1dbad8388c396b5f869c45b0e195e2972c81b8c03f81ea389f9782f26',
  'vlc/engine.js': '5cb11bc6323cff41c65d4c21e798002bf6a1c705250ced58fe9bdf0aa8ccc6b7',
  'vlc/libvlc.wasm': '1d6ddf3267a45e1172339e7d02ee2141f08f2c0965c3bbc69a0fdd6f472c1f86',
  'vlc/page.js': 'ba2d8ab10050d8fadbb96ca2172daf8587b87a9a183b36462c4f9d6cb7307209',
  'vlc/worker.js': '1e9011bcd6296645b83bdb09a43dadd81ee4fb1a8e87ab4984738e2f7bf9bc7f',
  'vlc/worklet.js': '032714bd6a0b3a7ec92d7d1d0d30ff16edb3940e2755c03c444ef83c47a5ec9a',
};
