// Invented pages using the class names found in Google's own code on 22 December 2026. They prove our reading of those names,
// not that a real Doc looks like this. A real signed-in Doc is still to be tried.
const page = (body: string): string => '<!doctype html><title>Rivers project - Google Docs</title><body style="font:14px Arial;margin:0;min-height:100vh"><div id="docs-chat-message-a11y"></div><canvas width=600 height=400></canvas>' + body;
const button = '<div id="docs-docos-commentsbutton" class="docos-commentsbutton">Comments</div>';
const post = (author: string, time: string, text: string, more = 'docos-replyview-comment'): string =>
  '<div class="docos-replyview docos-anchoredreplyview ' + more + '"><div class="docos-anchoredreplyview-header"><div class="docos-anchoredreplyview-authortimestamp"><div class="docos-anchoredreplyview-author docos-author">' + author
  + '</div><div class="docos-anchoredreplyview-timestamp docos-replyview-timestamp">' + time + '</div></div></div><div class="docos-anchoredreplyview-body docos-replyview-body">' + text + '</div></div>';
const thread = (...posts: string[]): string => '<div class="docos-docoview docos-anchoreddocoview"><div class="docos-anchoreddocoview-content">' + posts.join('')
  + '</div><div class="docos-docoview-input-pane docos-input"><div class="docos-input-contenteditable" contenteditable="true">NOT POSTED YET</div></div></div>';

const url = (name: string): string => 'docs.google.com/document/d/' + name + '/edit';
export const docsPages: Record<string, string> = {
  [url('comments')]: page(button
    + thread(post('Linden Example', '4:12 PM Today', 'your part is rubbish, go away'), post('Nell Example', '4:13 PM Today', 'that is not kind'))
    + thread(post('Rowan Example', '4:14 PM Today', 'Add: "a very silly river"', 'docos-replyview-suggest'))),
  [url('shut')]: page(button + '<div style="display:none">' + thread(post('Linden Example', '4:12 PM Today', 'hidden')) + '</div>'),
  [url('none')]: page(button + '<div class="docos-activity-sidebar"><div class="docos-streampane-zero-state">No comments yet</div></div>'),
  [url('renamed')]: '<!doctype html><title>Doc</title><body>' + button + '<div class="docos-newthing"><div class="docos-newthing-body">your part is rubbish</div></div>',
  [url('chat-open')]: page(button + '<div id="docs-chat-sidebar" style="width:300px;height:300px">Linden Example: hello</div>'),
};
