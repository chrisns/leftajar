// Invented pages using the class names found in Google's own code on 22 December 2026. They prove our reading of those names,
// not that a real Doc looks like this. A real signed-in Doc is still to be tried.
export const unsaid = 'NOT POSTED YET';
export const half = 'a half-typed answ';
const page = (body: string): string => '<!doctype html><title>Rivers project - Google Docs</title><body style="font:14px Arial;margin:0;min-height:100vh"><div id="docs-chat-message-a11y"></div><canvas width=600 height=400></canvas>' + body;
// The buttons can be pressed, and the page remembers it, so browser.ts can prove that copying presses none.
const onPress = ['onpointerdown', 'onmousedown', 'onclick'].map((on) => on + '="document.body.dataset.pressed = this.textContent"').join(' ');
const button = '<div id="docs-docos-commentsbutton" class="docos-commentsbutton" ' + onPress + '>Comments</div>';
const post = (author: string, time: string, text: string, more = 'docos-replyview-comment'): string =>
  '<div class="docos-replyview docos-anchoredreplyview ' + more + '"><div class="docos-anchoredreplyview-header"><div class="docos-anchoredreplyview-authortimestamp"><div class="docos-anchoredreplyview-author docos-author">' + author
  + '</div><div class="docos-anchoredreplyview-timestamp docos-replyview-timestamp">' + time + '</div></div></div><div class="docos-anchoredreplyview-body docos-replyview-body">' + text + '</div></div>';
const thread = (...posts: string[]): string => '<div class="docos-docoview docos-anchoreddocoview"><div class="docos-anchoreddocoview-content">' + posts.join('')
  + '</div><div class="docos-docoview-input-pane docos-input"><div class="docos-input-contenteditable" contenteditable="true">' + unsaid + '</div></div></div>';

const panelled = (...posts: string[]): string => '<div class="docos-activity-sidebar"><div class="docos-docoview docos-streamdocoview">' + posts.join('').replaceAll('anchoredreplyview', 'streamreplyview') + '</div></div>';
const tenTimes = Array.from({ length: 10 }, () => post('Linden Example', '4:12 PM Today', 'you are rubbish'));
const once = post('Nell Example', '4:13 PM Today', 'that is not kind');

export const docsPages: Record<string, string> = {
  repeated: page(button + thread(...tenTimes)),
  // The same threads in the margin and the side panel. The margin of the last page shows only two of the ten.
  'both-places': page(button + thread(...tenTimes) + thread(once) + panelled(...tenTimes) + panelled(once)),
  'panel-has-more': page(button + thread(...tenTimes.slice(0, 2)) + panelled(...tenTimes)),
  comments: page(button
    + thread(post('Linden Example', '4:12 PM Today', 'your part is rubbish, go away'), post('Nell Example', '4:13 PM Today', 'that is not kind'))
    + thread(post('Rowan Example', '4:14 PM Today', 'Add: "a very silly river"', 'docos-replyview-suggest'))),
  shut: page(button + '<div style="display:none">' + thread(post('Linden Example', '4:12 PM Today', 'hidden')) + '</div>'),
  none: page(button + '<div class="docos-activity-sidebar"><div class="docos-streampane-zero-state">No comments yet</div></div>'),
  renamed: '<!doctype html><title>Doc</title><body>' + button + '<div class="docos-newthing"><div class="docos-newthing-body">your part is rubbish</div></div>',
  'chat-open': page(button + '<div id="docs-chat-sidebar" style="width:300px;height:300px">Linden Example: hello</div>'),
  folded: page(button + '<div class="docos-docoview docos-anchoreddocoview">' + post('Linden Example', '4:12 PM Today', 'one') + '<div class="docos-showrepliesbutton-container" ' + onPress + '>Show 3 replies</div></div>'),
  typing: page(button + '<div class="docos-docoview docos-anchoreddocoview">' + post('Linden Example', '4:12 PM Today', 'one') + '<div class="docos-input"><div class="docos-replyview-body" contenteditable="true">' + half + '</div></div></div>'),
};

// The side panel. These carry only the panel's own class names, so losing one of them cannot be covered by a margin name.
// Invented like the rest: where each name sits in a real panel is a guess.
type In = 'streamdocoview' | 'streamreplyview';
const part = (view: In, what: string, text: string): string => '<div class="docos-' + view + '-' + what + '">' + text + '</div>';
const said = (view: In, author: string, time: string, text: string): string =>
  (author ? part(view, 'author', author) : '') + part(view, 'timestamp', time) + part(view, 'body', text);
const inPost = (name: 'streamrootreplyview' | 'streamreplyview', author: string, time: string, text: string): string =>
  '<div class="docos-' + name + '">' + said('streamreplyview', author, time, text) + '</div>';
const panelThread = (inner: string): string => '<div class="docos-docoview docos-streamdocoview">' + inner + '</div>';
const panel = (...threads: string[]): string => '<div class="docos-activity-sidebar">' + threads.join('') + '</div>';

// One thread with its first words straight in it, one with them in a post of their own.
docsPages['panel-open'] = page(button + panel(
  panelThread(said('streamdocoview', 'Linden Example', '4:12 PM Today', 'nobody wants you in our group') + inPost('streamreplyview', 'Nell Example', '4:13 PM Today', 'stop it')),
  panelThread(inPost('streamrootreplyview', 'Wren Example', '4:14 PM Today', 'you are so slow') + inPost('streamreplyview', 'Kit Example', '4:15 PM Today', 'no they are not'))));
// The first post shows no name. The name under it is somebody else's.
docsPages['panel-no-name'] = page(button + panel(
  panelThread(inPost('streamrootreplyview', '', '4:14 PM Today', 'you are so slow') + inPost('streamreplyview', 'Kit Example', '4:15 PM Today', 'no they are not'))));
// The same thread in the margin and in the side panel at once.
docsPages['margin-and-panel'] = page(button
  + thread(post('Linden Example', '4:12 PM Today', 'your drawing is babyish'), post('Nell Example', '4:13 PM Today', 'i like it'))
  + panel(panelThread(inPost('streamrootreplyview', 'Linden Example', '4:12 PM Today', 'your drawing is babyish') + inPost('streamreplyview', 'Nell Example', '4:13 PM Today', 'i like it'))));
