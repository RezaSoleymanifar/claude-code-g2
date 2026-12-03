# End-to-end check of the noVNC live view: speaks VNC over the same WebSocket URL the phone uses,
# pulls one full frame and saves it as a PNG. Usage: vnc_check.py ws://host:port/websockify out.png
import socket,os,base64,struct,sys,zlib,urllib.parse
u=urllib.parse.urlparse(sys.argv[1]); s=socket.create_connection((u.hostname,u.port),timeout=10)
key=base64.b64encode(os.urandom(16)).decode()
s.sendall(f"GET {u.path} HTTP/1.1\r\nHost: {u.hostname}:{u.port}\r\nUpgrade: websocket\r\nConnection: Upgrade\r\nSec-WebSocket-Key: {key}\r\nSec-WebSocket-Version: 13\r\nSec-WebSocket-Protocol: binary\r\n\r\n".encode())
h=b''
while b'\r\n\r\n' not in h: h+=s.recv(1)
assert b' 101 ' in h.split(b'\r\n')[0], h[:80]
buf=b''
def need(n):
    global buf
    while len(buf)<n:
        hd=s.recv(2,socket.MSG_WAITALL); ln=hd[1]&127
        if ln==126: ln=struct.unpack('>H',s.recv(2,socket.MSG_WAITALL))[0]
        elif ln==127: ln=struct.unpack('>Q',s.recv(8,socket.MSG_WAITALL))[0]
        d=b''
        while len(d)<ln: d+=s.recv(ln-len(d))
        buf+=d
    r,buf=buf[:n],buf[n:]; return r
def send(d):
    m=os.urandom(4); n=len(d)
    hd=bytes([0x82,0x80|n]) if n<126 else bytes([0x82,0x80|126])+struct.pack('>H',n)
    s.sendall(hd+m+bytes(b^m[i%4] for i,b in enumerate(d)))
ver=need(12); send(b'RFB 003.008\n')
nt=need(1)[0]; types=need(nt); assert 1 in types, types; send(b'\x01'); assert need(4)==b'\0\0\0\0'
send(b'\x01'); w,hh=struct.unpack('>HH',need(4)); pf=need(16); nl=struct.unpack('>I',need(4))[0]; name=need(nl)
send(b'\x00\0\0\0'+struct.pack('>BBBBHHHBBB3x',32,24,0,1,255,255,255,16,8,0))  # SetPixelFormat 32bpp
send(b'\x02\0'+struct.pack('>Hi',1,0))  # SetEncodings: raw
send(struct.pack('>BBHHHH',3,0,0,0,w,hh))
img=bytearray(w*hh*3)
assert need(1)[0]==0; need(1); nr=struct.unpack('>H',need(2))[0]
for _ in range(nr):
    x,y,rw,rh,enc=struct.unpack('>HHHHi',need(12)); px=need(rw*rh*4)
    for j in range(rh):
        for i in range(rw):
            o=(j*rw+i)*4; p=((y+j)*w+x+i)*3; img[p:p+3]=bytes([px[o+2],px[o+1],px[o]])
raw=b''.join(b'\0'+bytes(img[r*w*3:(r+1)*w*3]) for r in range(hh))
ch=lambda t,d:struct.pack('>I',len(d))+t+d+struct.pack('>I',zlib.crc32(t+d))
open(sys.argv[2],'wb').write(b'\x89PNG\r\n\x1a\n'+ch(b'IHDR',struct.pack('>IIBBBBB',w,hh,8,2,0,0,0))+ch(b'IDAT',zlib.compress(raw))+ch(b'IEND',b''))
print('ok',ver.strip().decode(),f'{w}x{hh}',name.decode())
