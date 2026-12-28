"""real input through /dev/uinput"""
import time
from evdev import UInput,ecodes as e,AbsInfo
K={c:getattr(e,'KEY_'+c.upper()) for c in 'abcdefghijklmnopqrstuvwxyz0123456789'}
K.update({' ':e.KEY_SPACE,'.':e.KEY_DOT,'/':e.KEY_SLASH,'-':e.KEY_MINUS,'\n':e.KEY_ENTER}); SH={':':e.KEY_SEMICOLON,'@':e.KEY_2,'?':e.KEY_SLASH}
M=dict(ctrl=e.KEY_LEFTCTRL,shift=e.KEY_LEFTSHIFT,alt=e.KEY_LEFTALT,search=e.KEY_LEFTMETA,esc=e.KEY_ESC,tab=e.KEY_TAB,enter=e.KEY_ENTER,f12=e.KEY_F12,down=e.KEY_DOWN,up=e.KEY_UP,space=e.KEY_SPACE,left=e.KEY_LEFT,right=e.KEY_RIGHT,delete=e.KEY_DELETE)
class Kb:
    def __init__(s): s.u=UInput(name='lab-kbd'); time.sleep(1.5)
    def k(s,c,v): s.u.write(e.EV_KEY,c,v); s.u.syn(); time.sleep(.03)
    def combo(s,t):
        ks=[M.get(x) or K[x] for x in t.split('+')]
        for c in ks: s.k(c,1)
        for c in reversed(ks): s.k(c,0)
        time.sleep(.3)
    def type(s,t):
        for ch in t:
            if ch in SH: s.k(M['shift'],1); s.k(SH[ch],1); s.k(SH[ch],0); s.k(M['shift'],0)
            else: s.k(K[ch],1); s.k(K[ch],0)
class Mouse:
    def __init__(s,w=1280,h=800):
        s.w,s.h=w,h; s.u=UInput({e.EV_KEY:[e.BTN_LEFT,e.BTN_RIGHT],e.EV_ABS:[(e.ABS_X,AbsInfo(0,0,w,0,0,0)),(e.ABS_Y,AbsInfo(0,0,h,0,0,0))]},name='lab-tablet'); time.sleep(1.5)
    def move(s,x,y): s.u.write(e.EV_ABS,e.ABS_X,x); s.u.write(e.EV_ABS,e.ABS_Y,y); s.u.syn(); time.sleep(.15)
    def click(s,x,y,b=None):
        s.move(x-3,y); s.move(x,y); b=b or e.BTN_LEFT; s.u.write(e.EV_KEY,b,1); s.u.syn(); time.sleep(.06); s.u.write(e.EV_KEY,b,0); s.u.syn(); time.sleep(.4)
