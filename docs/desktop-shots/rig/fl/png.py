import zlib,struct,sys
def png(w,h,rgb):
    ch=lambda t,d: struct.pack('>I',len(d))+t+d+struct.pack('>I',zlib.crc32(t+d))
    return b'\x89PNG\r\n\x1a\n'+ch(b'IHDR',struct.pack('>IIBBBBB',w,h,8,2,0,0,0))+ch(b'IDAT',zlib.compress((b'\0'+bytes(rgb)*w)*h))+ch(b'IEND',b'')
if __name__=='__main__': open(sys.argv[1],'wb').write(png(192,192,(200,90,20)))
