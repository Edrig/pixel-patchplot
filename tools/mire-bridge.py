#!/usr/bin/env python3
"""Pont de test Pixel PatchPlot : reçoit les trames DMX de la page (WebSocket local) et les envoie
en Art-Net ou en sACN (E1.31) sur le réseau lumière. Python 3.8 ou plus, sans rien à installer.

    python3 mire-bridge.py              (écoute sur ws://127.0.0.1:20811)
    python3 mire-bridge.py --port 20811 --iface 2.0.0.10

Sécurité :
  - n'écoute que sur 127.0.0.1 (cet ordinateur) ;
  - n'accepte que les pages de https://edrig.github.io et du poste local (http://localhost, http://127.0.0.1) ;
  - n'envoie que vers des adresses de réseau local (10/8, 172.16/12, 192.168/16, 2/8 et 10/8 Art-Net,
    169.254/16, multicast sACN 239.255/16, cet ordinateur, broadcast) ;
  - Ctrl+C : noir sur tous les univers envoyés, puis arrêt.
"""
import argparse, asyncio, base64, hashlib, ipaddress, json, socket, struct, sys, time, uuid

ORIGINS = ('https://edrig.github.io', 'http://localhost', 'http://127.0.0.1')
GUID = b'258EAFA5-E914-47DA-95CA-C5AB0DC85B11'
CID = uuid.uuid4().bytes   # identifiant sACN de ce pont
NETS = [ipaddress.ip_network(n) for n in ('10.0.0.0/8', '172.16.0.0/12', '192.168.0.0/16', '2.0.0.0/8', '169.254.0.0/16', '239.255.0.0/16', '127.0.0.0/8', '255.255.255.255/32')]


def dest_ok(ip):
    try:
        a = ipaddress.ip_address(ip)
    except ValueError:
        return False
    if a.version != 4:
        return False
    if any(a in n for n in NETS):
        return True
    return str(a).endswith('.255')   # broadcast d'un sous-réseau local


def artdmx(universe, data, seq):
    return (b'Art-Net\x00' + struct.pack('<H', 0x5000) + struct.pack('>H', 14) + bytes([seq & 0xFF, 0])
            + struct.pack('<H', universe & 0x7FFF) + struct.pack('>H', len(data)) + data)


def e131(universe, data, seq):
    n = len(data) + 1
    dmp = struct.pack('>HBBHHH', 0x7000 | (10 + n), 0x02, 0xA1, 0, 1, n) + b'\x00' + data
    frame = struct.pack('>HI', 0x7000 | (77 + len(dmp)), 0x00000002) + b'Pixel PatchPlot'.ljust(64, b'\x00') + bytes([100]) + struct.pack('>H', 0) + bytes([seq & 0xFF, 0]) + struct.pack('>H', universe)
    root = struct.pack('>HH', 0x0010, 0x0000) + b'ASC-E1.17\x00\x00\x00' + struct.pack('>HI', 0x7000 | (22 + len(frame) + len(dmp)), 0x00000004) + CID
    return root + frame + dmp


class Sender:
    def __init__(self, iface):
        self.s = socket.socket(socket.AF_INET, socket.SOCK_DGRAM)
        self.s.setsockopt(socket.SOL_SOCKET, socket.SO_BROADCAST, 1)
        self.s.setsockopt(socket.IPPROTO_IP, socket.IP_MULTICAST_TTL, 1)
        if iface:
            self.s.bind((iface, 0))
        self.last = {}   # (proto, ip, univers) -> données, renvoyées chaque seconde (sinon les nœuds coupent)
        self.seq = 0

    def send(self, proto, ip, u, data):
        self.seq = (self.seq + 1) % 256 or 1
        if proto == 'sacn':
            target = ip or '239.255.%d.%d' % ((u >> 8) & 0xFF, u & 0xFF)
            self.s.sendto(e131(u, data, self.seq), (target, 5568))
        else:
            self.s.sendto(artdmx(u, data, self.seq), (ip or '255.255.255.255', 6454))
        self.last[(proto, ip, u)] = data

    def refresh(self):
        for (proto, ip, u), data in list(self.last.items()):
            self.send(proto, ip, u, data)

    def blackout(self):
        for (proto, ip, u) in list(self.last.keys()):
            self.send(proto, ip, u, bytes(512))


async def ws_read(reader):
    """Une trame WebSocket (masquée, venue du navigateur). Renvoie (opcode, données)."""
    h = await reader.readexactly(2)
    op, ln = h[0] & 0x0F, h[1] & 0x7F
    if ln == 126:
        ln = struct.unpack('>H', await reader.readexactly(2))[0]
    elif ln == 127:
        ln = struct.unpack('>Q', await reader.readexactly(8))[0]
    if ln > 1 << 20:
        raise ValueError('message trop long')
    mask = await reader.readexactly(4) if h[1] & 0x80 else b'\x00' * 4
    data = bytearray(await reader.readexactly(ln))
    for i in range(ln):
        data[i] ^= mask[i % 4]
    return op, bytes(data)


def ws_frame(text):
    b = text.encode()
    n = len(b)
    head = bytes([0x81, n]) if n < 126 else bytes([0x81, 126]) + struct.pack('>H', n)
    return head + b


async def client(reader, writer, snd):
    try:
        req = (await reader.readuntil(b'\r\n\r\n')).decode('latin-1')
        hd = {k.strip().lower(): v.strip() for k, v in (l.split(':', 1) for l in req.split('\r\n')[1:] if ':' in l)}
        origin = hd.get('origin', '')
        if not any(origin == o or origin.startswith(o + ':') for o in ORIGINS) or 'sec-websocket-key' not in hd:
            writer.write(b'HTTP/1.1 403 Forbidden\r\nContent-Length: 0\r\n\r\n'); await writer.drain(); writer.close(); return
        acc = base64.b64encode(hashlib.sha1(hd['sec-websocket-key'].encode() + GUID).digest()).decode()
        writer.write(('HTTP/1.1 101 Switching Protocols\r\nUpgrade: websocket\r\nConnection: Upgrade\r\nSec-WebSocket-Accept: %s\r\n\r\n' % acc).encode())
        writer.write(ws_frame(json.dumps({'t': 'hello', 'v': 1})))
        await writer.drain()
        print('Page connectée :', origin)
        while True:
            op, data = await ws_read(reader)
            if op == 8:
                break
            if op == 9:
                writer.write(bytes([0x8A, len(data)]) + data); await writer.drain(); continue
            if op != 1:
                continue
            m = json.loads(data.decode())
            if m.get('t') == 'dmx':
                proto = 'sacn' if m.get('proto') == 'sacn' else 'artnet'
                ip = str(m.get('ip') or '')
                if ip and not dest_ok(ip):
                    writer.write(ws_frame(json.dumps({'t': 'err', 'msg': 'adresse refusée (pas un réseau local) : ' + ip[:40]}))); await writer.drain(); continue
                for u, b64 in (m.get('u') or {}).items():
                    u = int(u)
                    if not 0 <= u <= 32767 or (proto == 'sacn' and not 1 <= u <= 63999):
                        continue
                    d = base64.b64decode(b64)[:512].ljust(512, b'\x00')
                    snd.send(proto, ip, u, d)
            elif m.get('t') == 'noir':
                snd.blackout()
    except (asyncio.IncompleteReadError, ConnectionError, ValueError, json.JSONDecodeError):
        pass
    finally:
        print('Page déconnectée')
        try:
            writer.close()
        except Exception:
            pass


async def main():
    ap = argparse.ArgumentParser(description='Pont de test Pixel PatchPlot (Art-Net / sACN)')
    ap.add_argument('--port', type=int, default=20811)
    ap.add_argument('--iface', default='', help='adresse IP de la carte réseau lumière (facultatif)')
    a = ap.parse_args()
    snd = Sender(a.iface)
    srv = await asyncio.start_server(lambda r, w: client(r, w, snd), '127.0.0.1', a.port)
    print('Pont Pixel PatchPlot prêt sur ws://127.0.0.1:%d — Ctrl+C pour arrêter (noir puis arrêt)' % a.port)

    async def keep():
        while True:
            await asyncio.sleep(1)
            snd.refresh()
    asyncio.ensure_future(keep())
    try:
        async with srv:
            await srv.serve_forever()
    finally:
        snd.blackout()


if __name__ == '__main__':
    try:
        asyncio.run(main())
    except KeyboardInterrupt:
        print('\nNoir envoyé, arrêt.')
        sys.exit(0)
