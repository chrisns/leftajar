"""True pictures of the VM's screen, read from the display by ChromeOS's own screenshot tool. refs.py FOLDER MINUTES"""
import sys,os,time,subprocess
d,n=sys.argv[1],int(sys.argv[2]); os.makedirs(d,exist_ok=True)
m=(int(time.time())//60+1)*60
for i in range(n):
    for off in (0.3,2,4,6,9):
        t=m+i*60+off; time.sleep(max(0,t-time.time())); a=time.time()
        subprocess.run(['/usr/local/sbin/screenshot','%s/%02d-%d-%.1f.png'%(d,i,m+i*60,off)],stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL)
