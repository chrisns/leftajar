# Which pages are private: what the code does

Read on 22 December 2026, from two trees with no uncommitted change in either.

- **L** is leftajar/, version 0.1.0. **T** is leftajar-next/trial/, version 0.3.0.
- "L private:82" is line 82 of that file in L. Short names are listed at the end.
- "Private" here means: no picture, no address, no title. The code calls it "not pictured".
- Everything is taken from the source. No example here has been run: a run of about 170 addresses through both trees was queued, but did not get a slot. Where a pattern decides, the pattern itself is quoted. Rows marked **Tested** are asserted by a test in the tree that was read, not run. What Chrome itself does is only as the code expects it. Nothing was tried on a Chromebook.
- In every table, rows are tested from the top and the first that fits wins, unless it says otherwise.

## 1. The whole answer in one table

One tab, the one showing in its window. In order. "Private" leaves only what section 8 lists. "Not yet" means look again (section 7).

| # | Input | L | T | Where |
|---|---|---|---|---|
| 1 | The tab has no id | Private | Private | L page:26, T page:21 |
| 2 | Chrome gave no list of frames within 4,000 ms, or refused | Private | Private | L page:29,38; T page:24,33 |
| 3 | Our look inside failed, took over 4,000 ms, or gave nothing for the top page | Private | Private | L page:30,38; T page:25,33 |
| 4 | Any one frame gave no answer | Private | Private | L page:39, T page:34 |
| 5 | A password box is on show in any frame (section 6) | Private | Private | L page:39, T page:34 |
| 6 | The tab is on its way to an address that may not be pictured (section 2, with no frames) | Private | Private | L page:40, T page:35 |
| 7 | The address, the one it is going to, or any frame is on our own server | Private | No such check | L page:41 |
| 8 | The address or a frame fails section 2, or L only: the title names a help service on a search page | Private | Private | L page:42-43, T page:36-37 |
| 9 | The page is still loading, its own address differs from the tab's, it is on its way to another address, or it changed under 1,000 ms ago | Not yet | Not yet | L page:44-46, T page:38-40 |
| 10 | Otherwise | May be pictured, with address and title | Same | L page:46, T page:40 |

- Row 7, "our own server": the origin last used to reach home, and the one typed at joining (L worker:28).
- Row 9: a change time that is in the future counts as settled (L page:45, T page:39). A change is noted only for the top frame, when Chrome commits a page (L worker:244, T worker:259). It is kept in memory only.
- The look inside runs in every frame of the tab before any row is judged, on help sites as well (L page:28-31, T page:23-26).
- Incognito windows and guest use: no source in either tree tests for them, and neither manifest mentions them (T e/README.md:56 lists private windows, guest and other accounts as things Google Admin settings must shut).
- The verdict is "yes", "no" or "not yet". It carries no reason (L page:8, T page:8).

## 2. By address alone: mayPicture(address, frames)

| # | Input | L | T |
|---|---|---|---|
| 1 | The address is not an ordinary web page (section 3) | No: L private:83 | No: T private:40 |
| 2 | Any frame is a help site (section 4) | No: L private:84 | No: T private:42 |
| 3 | The address is on a money site | No: L private:88 | No: T private:41 |
| 4 | The address is on a sign-in site | No: L private:88 | No: T private:41 |
| 5 | The path has a sign-in part (section 5.3) | No: L private:89 | No: T private:41 |
| 6 | The address is a help site | No: L private:88 | No: T private:42 |
| 7 | A further sign-in test on the address (section 5.3) | No: L private:87,89 | Not looked at |
| 8 | The host's first name is a sign-in name (section 5.4) | No: L private:89 | Not looked at |
| 9 | It is a search whose words name a help service (section 5.5) | No: L private:89 | Not looked at |
| 10 | It is a copy of another page, and that page fails rows 3 to 9 | No: L private:84-90 | Only a link through Google to a help site (section 4) |
| 11 | It is a copy of something that is not a web page | The copy itself decides: L private:86 | Not looked at |
| 12 | Otherwise | Yes | Yes |

The order of rows 2 to 11 does not change the answer: any one is enough.

**What a frame can and cannot do.** Frames are only asked "are you a help site?".

| A frame holds | Outcome for the page | Where |
|---|---|---|
| A help site | No picture. **Tested** in both | L private:84, T private:42 |
| A copy of a help site (section 4) | L: no picture, **tested**. T: only through google.com/url or google.co.uk/url, **tested** | L private:84, T private:28 |
| A money site or a sign-in site | No effect. **Tested** for accounts.google.com under a Google document | L private:84, T private:42 |
| A search that names a help service | No effect | L private:72,84; T private:42 |
| A password box on show | No picture, by section 1 row 5, not by this function | L page:39, T page:34 |
| about:blank, data: or anything unreadable | No effect by address. It must still answer our look (section 1 row 4) | L address:27, T address:27 |

**What may be said about a page: describePage(address, title, frames)**

| Input | L | T |
|---|---|---|
| mayPicture says no | Nothing: L private:96 | Nothing: T private:48 |
| The page is a search page (section 5.5) and its title names a help service | Nothing: L private:96 | Not looked at |
| Otherwise | Address (section 3.2), and the first 300 characters of the title: L private:96 | Same: T private:48 |

The title is looked at only on the search places in section 5.5. On any other page a title that names a help service changes nothing (L private:48; **tested** in L for a news page and a YouTube video).

## 3. Kinds of address

### 3.1 readAddress

| Address | Kind | Can be pictured? | Where (L and T are the same lines) |
|---|---|---|---|
| Cannot be read as an address, or empty | opaque | No | L address:16-18, T address:16-18 |
| about:, chrome:, chrome-extension:, chrome-untrusted:, devtools:, file: | system | No | L address:3,19; T address:3,19 |
| data:, view-source:, javascript:, ftp:, ws: and every other scheme | opaque | No | L address:20, T address:20 |
| http: or https: | web | Goes on to section 2 | L address:21, T address:21 |
| blob: followed by an http or https address | web, judged by the address inside | Goes on to section 2 | L address:15, T address:15 |

- One dot at the end of the host is dropped before any comparison (L address:21, T address:21).
- "On a site" means the host is the same as the listed name or ends with a dot and that name (L address:27, T address:27). So childline.org.uk covers www.childline.org.uk, and does not cover notchildline.org.uk or childline.org.uk.evil.example. **Tested** in both.

### 3.2 The address that is kept: reportableUrl

| Input | L | T |
|---|---|---|
| Not a web page | Nothing: L address:32 | Nothing: T address:47 |
| Web page | Origin and path only. No "?", no "#", no name or password: L address:33-34 | Same: T address:48-51 |
| Longer than 2,000 characters | Cut at 2,000: L address:34 | Cut at 2,000, half a "%" code taken off the end, read again, and repeated until it fits: T address:50 |

What the wire accepts as a page address:

| Address sent | L (L address:39) | T (T address:54,58) |
|---|---|---|
| Comes out of reportableUrl unchanged | Accepted | Accepted |
| Has "?", "#", or a name and password | Refused | Refused |
| Over 2,000 characters | Refused | Refused |
| 2,000 or fewer, no "?" or "#", but changes when read again | Refused | Accepted. **Tested** |
| Title over 300 characters | Refused: L address:40 | Refused: T address:59 |

The wire does not itself refuse a help, money or sign-in address. The server does (section 9).

## 4. Is it a help site?

The same 18 names in both trees (L private:7-12, T private:7-12):

`beateatingdisorders.org.uk`, `ceop.police.uk`, `ceopeducation.co.uk`, `childbereavementuk.org`, `childline.org.uk`, `childrenscommissioner.gov.uk`, `coramkidscape.org.uk`, `giveusashout.org`, `hopeagain.org.uk`, `kooth.com`, `nacoa.org.uk`, `nationalbullyinghelpline.co.uk`, `nspcc.org.uk`, `refuge.org.uk`, `samaritans.org`, `themix.org.uk`, `winstonswish.org`, `youngminds.org.uk`

| Address | L: L private:72 | T: T private:28 |
|---|---|---|
| On one of the 18 | Help | Help |
| google.com/url or google.co.uk/url (with or without www.), with "q" (or, with no "q", "url") holding a help address | Not help | Help. **Tested** |
| The same on any other Google country host | Not help | Not help |
| (name).translate.goog, whose name decodes to a help host | Help. **Tested** | Not help |
| translate.google.(anything), with "u" holding a help address | Help. **Tested** | Not help |
| web.archive.org/web/(date)/(help address) | Help. **Tested** | Not help |
| (anything).cdn.ampproject.org/(word)/(s/)(help address) | Help. **Tested** | Not help |
| www.google.(anything)/amp/(s/)(help address) | Help. **Tested** | Not help |
| blob: made by a help site | Help | Help |
| A help service's page on any other site | Not help | Not help |

**How L unwraps a copy** (L private:52-70)

| Step | Rule | Where |
|---|---|---|
| blob: addresses | Never unwrapped | L private:54 |
| translate.goog host | One "-" becomes ".", two become "-". The path is kept | L private:57 |
| An inner address with no http:// or https:// | https:// is put in front | L private:56 |
| Archive address that lost a slash ("https:/x") | The slashes are put back | L private:60 |
| Archive, AMP and Google AMP | Taken from the path only, so the inner page's own "?" part is not seen | L private:60-62 |
| A copy of a copy | At most 4 addresses are judged: the outer one and 3 inside it. A fifth is not looked at | L private:68 |

**How T follows a Google link** (T address:31-42): up to 4 hops. If "q" or "url" is not a web address, the Google address itself is judged. Only the help question follows the link: money, sign-in and path rules look at the Google address (T private:41-42).

## 5. The other lists and patterns

### 5.1 Money sites

| Set | Names | L | T |
|---|---|---|---|
| In both, 26 | `americanexpress.com`, `bankofscotland.co.uk`, `barclays.co.uk`, `chase.co.uk`, `co-operativebank.co.uk`, `firstdirect.com`, `gohenry.com`, `halifax.co.uk`, `halifax-online.co.uk`, `hsbc.co.uk`, `klarna.com`, `lloydsbank.co.uk`, `lloydsbank.com`, `metrobankonline.co.uk`, `monzo.com`, `nationwide.co.uk`, `natwest.com`, `nsandi.com`, `paypal.com`, `rbs.co.uk`, `revolut.com`, `roostermoney.com`, `santander.co.uk`, `starlingbank.com`, `tsb.co.uk`, `virginmoney.com` | Private: L private:14-20 | Private: T private:14-19 |
| In L only, 9 | `barclaycard.co.uk`, `capitalone.co.uk`, `coventrybuildingsociety.co.uk`, `danskebank.co.uk`, `hyperjar.com`, `mbna.co.uk`, `tescobank.com`, `ulsterbank.co.uk`, `ybs.co.uk` | Private: L private:14-20 | May be pictured |
| Any other bank or shop | | May be pictured, unless another rule fits | Same |

### 5.2 Sign-in sites, the same 12 in both

L private:21-24, T private:20-23: `1password.com`, `1password.eu`, `account.apple.com`, `accounts.google.com`, `appleid.apple.com`, `bitwarden.com`, `idmsa.apple.com`, `login.live.com`, `login.microsoft.com`, `login.microsoftonline.com`, `myaccount.google.com`, `passwords.google.com`

### 5.3 A sign-in part in the path

Upper and lower case are the same. It must be a whole part of the path: after a "/", and followed by "/" or the end. The path is compared as Chrome writes it: codes such as %6C are not decoded.

L private:26

~~~
const signInPath = /\/(wp-login|log[-_]?in|log[-_]?on|sign[-_]?in|sign[-_]?on|sign[-_]?up|register|passwords?|(reset|forgot|forgotten)[-_]password)(\.\w{2,5})?(\/|$)/i;
~~~

T private:25

~~~
const signInPath = /\/(log-?in|sign-?in|sign-?up|register|password|passwords|reset-password|forgot-password)(\/|$)/i;
~~~

| Path part | L | T |
|---|---|---|
| login, log-in, signin, sign-in, signup, sign-up, register, password, passwords, reset-password, forgot-password | Private | Private |
| log_in, sign_in, sign_up | Private | May be pictured |
| logon, log-on, log_on, signon, sign-on, sign_on | Private | May be pictured |
| wp-login, reset_password, forgot_password, forgotten-password, forgotten_password | Private | May be pictured |
| Any of the L words with an ending of a dot and 2 to 5 letters or digits, such as login.php | Private | May be pictured |
| logins, Login_page, sign-insight, how-to-login | May be pictured | May be pictured |
| The word only in the "?" part | May be pictured | May be pictured |

L has one more sign-in test on the address, which T does not have (L private:87). **Tested** in L.

### 5.4 A sign-in name at the front of the host: L only

L private:28

~~~
const signInHost = /^(log-?in|log-?on|sign-?in|sign-?on|sso|auth|idp|accounts?)\.[^.]+\./i;
~~~

| Host | L | T |
|---|---|---|
| login, log-in, logon, log-on, signin, sign-in, signon, sign-on, sso, auth, idp, account or accounts, then at least two more parts (login.school.example) | Private | May be pictured |
| The same with only one more part (login.example) | May be pictured | May be pictured |
| Not the first part (www.login.school.example), or a longer word (logins., authors.) | May be pictured | May be pictured |

### 5.5 Searches that name a help service: L only

**Where a search is** (L private:34-42). Host and path must both fit.

| Search | Hosts | Path | Words are in |
|---|---|---|---|
| Google | google.com, google.(2 letters), google.co.(2 letters), google.com.(2 letters), with nothing, www. or images. in front | exactly /search | q |
| Bing | bing.com, with nothing, www. or cn. | /search, or /images/search, /videos/search, /news/search | q |
| DuckDuckGo | duckduckgo.com, with nothing, www., html., lite., noai. or start. | any | q |
| YouTube | youtube.com, with nothing, www., m. or music. | exactly /results or /search | search_query |
| Ecosia | www.ecosia.org only | /search, /images, /videos, /news | q |
| Brave | search.brave.com | /search, /images, /videos, /news | q |
| Yahoo | search., images.search. or video.search. on yahoo.com, with or without 2 letters and a dot in front | begins /search | p |

**What names a help service** (L private:44). Upper and lower case are the same. It may be anywhere in the words.

~~~
const helpNames = /ch[il]+d+(?:'?s)?[\s-]*l(?!ink|inea)[iy]ne?|child(?:ren)?'?s?\s+help\s*line|nspcc|samaritans|kooth|\bceop\b|young\s*minds|winston'?s\s+wish|nacoa|kidscape|give\s*us\s*a?\s*shout|\b0800[\s-]*1111\b|\b116\s*123\b|\b85258\b/i;
~~~

| Words | L |
|---|---|
| childline, Child line number, children's help line, chidline, childlin, NSPCC, samaritans phone, kooth login, 0800 1111, 116 123, text 85258, give us a shout | Private. **Tested** |
| childlink, the good samaritan, castles, 1800 11112 | May be pictured. **Tested** |
| Also in the pattern: child helpline or children's helpline, ceop as a whole word, young minds, winston's wish, nacoa, kidscape | Private |
| Listed help sites with no name of their own in the pattern: Beat, Child Bereavement UK, Children's Commissioner, Hope Again, National Bullying Helpline, Refuge, The Mix | May be pictured |

| Which text is tested | When | Where |
|---|---|---|
| Every value of the words field in the address | mayPicture, for the page, each page inside a copy, and the address it is going to | L private:48,89; L page:40 |
| The title | describePage, for the outer address only | L private:96 |
| Neither | The place is not in the table above | L private:47-48 |

In T a search that names a help service may be pictured, with its title. What happens to its words later is in section 14.

## 6. Password boxes

Looked for in every frame, and inside shadow roots, open or closed (L page:51-71, T page:45-65).

| Test on each input box | Counts as secret? |
|---|---|
| type is password | Yes |
| autocomplete holds "password" or "one-time-code" | Yes |
| type is text, and its name or id holds passwd, password or passcode, in any case | Yes |
| Anything else, such as an email or user name box | No |

| A secret box is | Outcome |
|---|---|
| On show: Chrome says it is visible, and it has at least one box on the page | Private |
| Hidden, or with no size on the page | No effect |

L page:58-61, T page:52-55. It need not be inside the part of the page scrolled into view.

## 7. "Not yet", and changes while the picture is taken

| When | L | T |
|---|---|---|
| "Not yet" for the first time this minute | Wait 3,000 ms, look once more: L minute:87-91 | Same: T minute:73-77 |
| "Not yet" again, or for a second window in the same minute | No picture, listed like a private page: L minute:92 | Same: T minute:78 |
| Private before the picture | No picture is taken: L minute:92 | Same: T minute:78 |
| Private, or "not yet", straight after the picture | The picture is thrown away. Not counted as a failure: L minute:104 | Same: T minute:89-90 |
| Still allowed after, but the full address, the kept address or the tab is different | First time this minute: wait 1,000 ms, start again. Next time: a failure, with the note "the page kept changing": L minute:105-117 | Thrown away. Not a failure, no note: T minute:90 |
| Still allowed after, same page, but the window turned to another tab and back in between | As the row above: L minute:85,105 | Not noticed: the picture is kept |

The full address, with "?" and "#", is compared on the laptop only.

## 8. What a private page leaves behind

### 8.1 In a minute where another window was pictured

| Thing | Sent? | Where |
|---|---|---|
| That a window was there, its Chrome window number, position and size, and if it was the one in use | Yes | L minute:52,56; L laptop:73; T minute:46,48; T laptop:66 |
| Address, title, picture | No | L laptop:73, T laptop:66 |
| A reason | No. An extra field is dropped on arrival. **Tested** | L laptop:73, T laptop:66 |

These windows are listed in exactly the same way:

| Cause | L | T |
|---|---|---|
| Any "private" or "not yet" row in sections 1 to 7 | L minute:56 | T minute:48 |
| The 9th picture and later in one minute (the most is 8) | L minute:84 | T minute:71 |
| Its turn came over 40,000 ms after the minute began | L minute:84 | T minute:71 |
| Pictures of this minute, large and small together, would pass 16,000,000 characters | L minute:121 | T minute:98 |
| Chrome failed, or the picture was over 4,000,000 characters at quality 60 and at 30. Also counted as a failure | L minute:96-117 | T minute:82-95 |
| The other half of a split window, always, whatever it is | L minute:58 | T minute:50 |

Not listed at all: minimised windows (L minute:153, T minute:141), windows whose page says it is hidden (L minute:40, T minute:35), windows with 1 part in 100 or less showing (L windows:39, T windows:39), and any after the 40th (L minute:51, T minute:45).

### 8.2 When nothing was pictured

In order.

| Input | What is kept | L | T |
|---|---|---|---|
| Screen locked | not-in-use | L minute:35 | T minute:30 |
| No input for 120 seconds, no video playing on show, no tab making sound | not-in-use, on a private page too | L minute:43-44 | T minute:38-39 |
| At least one window was pictured | A minute, not a gap | L minute:61 | T minute:53 |
| Over 60,000 ms passed: the lid shut | L: the next minute decides. T: no such check | L minute:62 | none |
| An allowed page failed | failed | L minute:63 | T minute:54 |
| No Chrome window has the focus | other-app | L minute:64 | T minute:55 |
| Otherwise: private pages, new tabs, still loading | not-pictured | L minute:64 | T minute:55 |

- The gap holds a random id, from, to and the reason. Nothing else (L laptop:121, T laptop:114).
- The only reasons a laptop can send are not-in-use, not-pictured, other-app, failed and no-room (L laptop:106-116, T laptop:99-109). "help-site" and "password" are refused. **Tested**.
- Neighbouring gaps with the same reason grow into one, up to 6 hours, if they are less than 45,000 ms apart in L (L gaps:42-43) and 30,000 ms in T (T worker:199-200).

### 8.3 Other traces

| Thing | On a private page | L | T |
|---|---|---|---|
| Heartbeat | Sent each minute as usual. It has the time, version, number waiting and "pictures failing". Nothing about the screen | L laptop:130-136 | T laptop:123-129 |
| The count of failures in a row | Not changed by the private page. Another window pictured or failed in the same minute still moves it | L minute:60, L worker:158,178 | T minute:52, T worker:162 |
| Notes for a grown-up | None for a page left out. In any other note, text shaped like (scheme)://... is replaced by "(address)", and it is cut at 200 characters | L minute:92; L small:13-14 | T minute:78; T small:13-14 |
| The pinned sign | Section 10 | | |
| Tab numbers and change times | In memory only | L page:13-15 | T page:13-15 |

## 9. The server looks again

For this check the server has only the kept address and the title. It has no frames, no "?" or "#", and no word on password boxes.

The comment at L api:27 says the server calls mayPicture() again. The code at L s/minutes:24 calls describePage(). In T the comment (T api:28) and the code (T s/minutes:24) both say mayPicture().

| Input | L (L s/minutes:24-27) | T (T s/minutes:24-26) |
|---|---|---|
| The page is on the server's own origin | Not pictured | Kept |
| mayPicture(address, no frames) says no | Not pictured | Not pictured |
| It is a search page and the title names a help service | Not pictured | Kept |
| Otherwise | Kept | Kept |

| Result for the minute | What is stored | What the laptop is told |
|---|---|---|
| Some windows fail | Those become window, position, "in use" only. Their pictures are never written | Success |
| All fail | One "not-pictured" gap of 60,000 ms, with the minute's id | Success |

L s/minutes:25-27, T s/minutes:24-26. Because "?" and "#" have gone, some L rules cannot act at the server, among them: the words in a search address (only the title is left), and translate.google.(anything) with "u".

## 10. The sign on the laptop

Asked when a tab is turned to, or its address or loading state changes (L worker:246-247, T worker:261-262). Only for the tab in front (L sign:27, T sign:26). It asks the same function as the camera (L sign:28, T sign:27).

| Verdict | Icon | Words |
|---|---|---|
| Private, for any row of section 1, including "we could not look" | off | "No pictures of this page." |
| May be pictured | on | The words for the whole browser |
| Not yet | on | The words for the whole browser |
| The tab has gone, or Chrome gave an error | Left as it was | Left as it was |

L sign:28-32, T sign:27-31. The comment above it reads "If we cannot tell, it says pictures are on" (L sign:23, T sign:22); a failed look gives "private", so the icon is off (L page:38, T page:33). The sign is not saved or sent.

## 11. What a person reads

| Place | Words | Where |
|---|---|---|
| The gap, short | "Not pictured" | L w/words:12, T w/words:12 |
| The gap, long | "Some pages are never pictured, such as new tabs, sign-in pages, banks and help sites. Nobody is told which it was." | L w/words:12, T w/words:12 |
| Beside a picture, other windows left out | "(number) other window(s): not pictured." | L w/viewer:145, T w/viewer:145 |
| On the drawn screen | An empty box where the window was, "Not pictured" | L w/viewer:166, T w/viewer:166 |
| Told to the child, both | "It leaves out help pages like Childline, bank pages, and pages where you type a password. It does not say which one it was." | L w/words:27, T w/words:29 |
| Told to the child, L only | "It leaves out a search for a help service by name too, like "Childline". It does take pictures of other searches." | L w/words:28 |
| Told to the child, T only | "It counts the minutes you spend on fun. Homework does not use them up. It does not count or note help pages." | T w/words:32 |
| Told to the child, T only | "When your fun time is gone, or it is late, fun pages shut. You are told before. Help pages never shut." | T w/words:33 |

Parent and child get the same day from one function (L s/day-view:15-16, T s/day-view:15-16). A gap under 5 minutes is a grey frame in a strip, and one of 5 minutes or more is a line of its own (L w/strips:16-17,63; T w/strips:16-17,63).

## 12. T only: limits and counting

"Private by address" is mayPicture(address, no frames). Frames, password boxes and titles are not part of it.

| Address | Can limits shut it? | Is its time counted? | Is the page spoken to? | Where |
|---|---|---|---|---|
| A saved web page (file: ending html, htm, xhtml, xhtm, xht, svg, mht, mhtml or xml) or another extension's page | Yes, as a site on no list, or as the strictest page framed in it | Yes, as that site | Yes, if there are rules | T e/address:45-53, T e/look:56-57 |
| Any other browser page, our own pages (kind "system") | Never | Never | No | T e/judge:52, T decide:14, T e/worker:145 |
| A help site, or a Google link to one | Never, even if the rules are broken | Never | No | T e/judge:53, T decide:15, T e/worker:145 |
| A blank tab opened by a help site | Never: judged as the help site | Never | No | T e/look:82, T e/judge:53 |
| Any other blank tab with an opener or web frames | As the strictest of them | As that page | As that page | T e/look:83,87-90 |
| Money site, sign-in site, sign-in path, unreadable address | Yes, by the rules like any page | Never | Yes, if there are rules | T decide:36 |
| A page with a password box on show, a help site in a frame, or a search for help | Yes, by the rules | Yes, by the rules | Yes, if there are rules | T decide:36 |

The answer for a help site is fixed: open, uses nothing, no deadline, no buttons, 0 fun left, 0 free time left (T decide:5-6, T e/judge:37-38). A Google link is followed first (T e/judge:50).

| Other behaviour on a help tab | Outcome | Where |
|---|---|---|
| Is it looked into for video or games? | No, by the limits. The camera's own look still is (section 1) | T e/look:61 |
| A help site framed in another page | That tab is not a help tab: the limits' look runs in every frame of it, and so does the pause of video and sound when it is shut | T e/look:61-62, T e/deliver:86 |
| Sound from it | Noticed as "busy", counts for nothing | T e/look:67, T e/worker:149-151 |
| A tab we had made silent goes to a help site | Its sound is given back. No message is sent to it | T e/deliver:51-53 |
| Chrome's own list of what may open | Help sites are always allowed, at priority 1,000,000. No rule is higher | T e/network:19,59 |
| google.com/url and google.co.uk/url with a "?" | Always allowed. Where it lands is asked by itself | T e/network:61 |
| The script in every web page (page.js) | Left out of help sites in the built package | T build:30-31 |
| The mark for "not homework" (mark.js) | Left out of help sites | T e/network:99,108 |
| No rules have been saved | No page is stopped, counted or spoken to | T e/network:37, T e/judge:54, T e/worker:145 |
| Before a restart, "are words half typed?" is asked of every tab | Sent to help tabs too. With no script of ours there, no answer counts as "no" | T e/worker:343-345 |
| The page shown in place of a shut one | Always has a link to www.childline.org.uk and the number 0800 1111 | T e/our-page:64-68,81 |

## 13. T only: asks, buttons and rules

| Act | Page | Outcome | Where |
|---|---|---|---|
| Child asks for a site | Not a web page | Refused: "That page cannot be asked for." | T e/worker:274 |
| Child asks for a site | Help site, or a Google link to one | Refused with the same words, at the page, at the laptop's store and on the wire | T e/worker:274, T e/my-time:27, T asks:16 |
| Child asks for a site | Money or sign-in page | Allowed. Kept address, and up to 300 characters of the title, are sent | T e/worker:273-275, T asks:14-17 |
| Child asks for more time | Any | Allowed. No address is sent | T e/worker:275, T asks:13 |
| Child types a help address in "Ask for a site" | Whole address on a help site, or as wide as one | "You do not need to ask. That one is always open, and it is not noted." The button is off, and the address is not kept | T w/child-now:47-48,96-101 |
| Child presses "for school" on a play page | Private by address | Refused: "That does not go with this page." | T e/claims:21-22 |
| Child presses "for school" on a play page | Has a help frame or a password box | Allowed. Address and title go with it: no frames are given to the check | T e/claims:21 |
| A claim with a page reaches the server | Any | Stored as sent. Only the shape of the address is checked, not section 2 | T c/claims:12-27, T claims:24, T address:54 |
| Child presses a button on a page that could be either | Any | The claim carries no page | T e/claims:20-21,26 |
| Parent types a site for a rule | On a help site, or wide enough to hold one, such as org.uk | "That is a help site, or holds one. Help sites are always open and never noted, so there is nothing to set." | T w/typed-site:14, T sites:91-92 |
| Rules or an order arrive that name such a site | | The server refuses: "A help site can have no rule. It is always open and never recorded." The laptop refuses such rules too | T rules:105-106, T c/rules:69,77, T e/link:185 |

## 14. T only: words, search and suggestions

**Words copied from Google documents.** Only for a page just pictured, on docs.google.com under /document/, /spreadsheets/ or /presentation/ (T f/day:62-63).

| Input | Outcome | Where |
|---|---|---|
| Any other page | Nothing is read or sent | T f/copy:18 |
| Just before reading, the page is not "may be pictured", or its kept address differs | Nothing | T f/copy:19-20 |
| Just after reading, the same test fails | What was read is thrown away | T f/copy:22 |
| The read failed or took over 2,000 ms, and the page still passes | Sent as "unreadable" | T f/copy:11,21,24 |
| The server does not hold that picture from that laptop and child | Not kept, and nothing is said | T c/flags:14 |

**Text that names a help service: namesHelp.** The words it looks for are listed in the code (T f/text:3-10). They are not the same as the pattern in section 5.5.

| Where such text turns up | Outcome | Where |
|---|---|---|
| A line read from a picture | Treated as help wording: see the code | T f/ocr:71 |
| A message, when looking for the parents' listed words | Treated as help wording: see the code | T f/text:50 |
| A message copied from a document | Kept and shown with the others | T f/messages:16,57 |
| A line that a parent's search would match (title, message or picture line) | Treated as help wording: see the code | T f/search:35 |
| A page title, in a sentence we write | "a page" in its place | T f/text:60-63 |
| A page title, in the day's pictures | Shown as it is | T w/viewer:145 |
| A page title, when 3 pictures are picked by chance | Treated as help wording: see the code | T f/look:75-76 |
| A topic word, or a title or line tested for topics | Left out | T f/suggest:21,40 |
| "A site not seen on earlier days" | Help sites are never named. A search site is, whatever was searched for | T f/marks:8,31-32 |

## 15. Where L and T differ, in one list

| Subject | L 0.1.0 | T 0.3.0 | Section |
|---|---|---|---|
| Pages of our own server | Private, at the laptop and the server | May be pictured | 1, 9 |
| Search naming a help service | Private, by words or title | May be pictured; words filtered later | 5.5, 14 |
| Copies: translate, archive, AMP | Judged as the page inside | Judged as the copying site | 4 |
| Links through google.com/url | Judged as Google | Judged by where they go, for help sites only | 4 |
| Money sites | 35 | 26 | 5.1 |
| Sign-in path | Longer list, underscores, .php endings, and one more address test | Shorter list, path only | 5.3 |
| Sign-in host names | Private | Not looked at | 5.4 |
| Page changed while the picture was taken | Tried once more, then a failure | Thrown away in silence | 7 |
| Quick turn to another tab and back | Noticed | Not noticed | 7 |
| Addresses over 2,000 characters | Cut, may then be refused on the wire | Cut so that it is accepted | 3.2 |

**Short names.** private, address, laptop, sites, asks, rules: contract/src/. page, minute, worker, sign, gaps, windows, small: extension/src/. api, claims: contract/src/. build: extension/scripts/. e/: extension/src/enforce/. decide: rules/src/. f/: find/src/. s/: server/src/. c/: server/src/control/. w/: parent/src/.
