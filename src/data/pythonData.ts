import type { ChapterItem } from '../types/studio';

export interface PythonBlueprint {
  id: string;
  chapter: string;
  title: string;
  purpose: string;
  code: string;
}

export const PYTHON_CYBER_BLUEPRINTS: PythonBlueprint[] = [
  {
    id: 'fim-hashlib',
    chapter: 'Auto A2 • hashlib & pathlib',
    title: 'File Integrity Monitor (FIM) — SHA-256 Baseline',
    purpose: 'Hash critical configs in chunks (avoid OOM on huge binaries) and compare against baseline.',
    code: `import hashlib, json
from pathlib import Path

def sha256_file(path: Path) -> str:
    h = hashlib.sha256()
    with path.open("rb") as f:
        for chunk in iter(lambda: f.read(65536), b""):
            h.update(chunk)
    return h.hexdigest()

baseline = {str(p): sha256_file(p) for p in Path("/etc").glob("*.conf") if p.is_file()}
print(json.dumps(baseline, indent=2))`,
  },
  {
    id: 'brute-window',
    chapter: 'Auto A3.3 • collections.deque',
    title: 'SSH Brute-Force Sliding Window Detector',
    purpose: 'Flag any source IP hitting >= 5 failed SSH logins within a 60-second sliding window.',
    code: `import re
from collections import defaultdict, deque
from datetime import datetime

LOG_RE = re.compile(r"^(\\S+)\\s+.*Failed password.*from\\s+(\\d+\\.\\d+\\.\\d+\\.\\d+)")
hits = defaultdict(deque)

for line in log_lines:
    m = LOG_RE.search(line)
    if not m:
        continue
    ts = datetime.fromisoformat(m.group(1).replace("Z", "+00:00")).timestamp()
    ip = m.group(2)
    q = hits[ip]
    q.append(ts)
    while q and (ts - q[0]) > 60:
        q.popleft()
    if len(q) >= 5:
        print(f"[ALERT] Brute-force {ip}: {len(q)} fails in <= 60s")`,
  },
  {
    id: 'socket-scanner',
    chapter: 'Auto A6 & A15 • socket + ThreadPoolExecutor',
    title: 'Concurrent TCP Banner Grabber & Port Checker',
    purpose: 'Safely scan authorized hosts concurrently using connect_ex + short timeout.',
    code: `import socket
from concurrent.futures import ThreadPoolExecutor

def check_port(host: str, port: int, timeout: float = 0.8):
    with socket.socket(socket.AF_INET, socket.SOCK_STREAM) as s:
        s.settimeout(timeout)
        if s.connect_ex((host, port)) == 0:
            try:
                banner = s.recv(128).decode(errors="ignore").strip()
            except OSError:
                banner = "(no banner)"
            return port, banner
    return None

with ThreadPoolExecutor(max_workers=20) as pool:
    for res in pool.map(lambda p: check_port("127.0.0.1", p), [21, 22, 80, 443, 8080]):
        if res:
            print(f"OPEN {res[0]}: {res[1]}")`,
  },
  {
    id: 'scapy-sniffer',
    chapter: 'Auto A10 • Scapy',
    title: 'Scapy Custom Packet Craft & SYN Count',
    purpose: 'Inspect L3/L4 packet layers or craft test SYN probes in an isolated lab.',
    code: `from scapy.all import IP, TCP, sr1

pkt = IP(dst="192.168.1.10") / TCP(dport=80, flags="S")
resp = sr1(pkt, timeout=1.5, verbose=0)
if resp and resp.haslayer(TCP):
    if resp[TCP].flags == "SA":
        print("Port 80 OPEN (SYN-ACK received)")`,
  },
];

export const PYTHON_CHAPTERS: ChapterItem[] = [
  {
    id: 'py-core-foundations',
    trackId: 'python',
    volumeOrPart: 'Part 1: Core Python (Ch 0–15)',
    code: 'Ch 0–15',
    title: 'Python Core: Data Structures, File I/O, Exceptions & Modules',
    subtitle: 'Lists/Dicts/Sets, list comprehensions, context managers (`with open`), OOP & stdlib essentials.',
    bookPages: 'Python Book • pp. 1–34',
    recommendedWorkbench: 'python-sec',
    workbenchPresetLabel: 'Open Python Cyber Studio',
    keyTools: ['dict / set / deque', 'with open()', 'try/except', 'json / re', 'venv'],
    steps: [
      {
        num: '01',
        title: 'Choose the Right Container: Set vs Dict vs Deque',
        practicalTakeaway:
          'Membership lookup `ip in blocked_set` is O(1) vs O(n) in a list! Use `collections.deque` for O(1) sliding-window log timestamps (popleft) and `defaultdict(int)` for fast IP counters.',
        samjho:
          'Agar 10,000 malicious IPs check karni hain toh `list` slow padegi — `set` use karo, turant O(1) me answer milega!',
        commandOrSnippet: 'blocked = {"203.0.113.55", "198.51.100.77"}\nif src_ip in blocked:\n    drop_packet(src_ip)',
      },
      {
        num: '02',
        title: 'Safe Resource Handling with `with` & Specific Exceptions',
        practicalTakeaway:
          'Always wrap file/socket I/O in `with` so descriptors close even on exceptions. Catch specific errors (`TimeoutError`, `OSError`, `json.JSONDecodeError`) rather than bare `except:`.',
        commandOrSnippet: 'try:\n    data = json.loads(raw_text)\nexcept json.JSONDecodeError as exc:\n    print(f"Invalid payload: {exc}")',
      },
    ],
    quiz: [
      {
        id: 'pq-1',
        question: 'Why does Ch A3.3 use `collections.deque` instead of a regular Python `list` for popping expired timestamps from the left?',
        options: ['deque automatically encrypts timestamps', 'deque.popleft() is O(1), whereas list.pop(0) shifts every element in O(n)', 'list cannot hold floating-point timestamps', 'deque runs on multiple CPU cores'],
        correctIndex: 1,
        explanation: 'A Python list must shift all remaining elements when popping index 0 (O(n)), while deque supports O(1) pops from both ends.',
        bookRef: 'Python A3.3',
      },
    ],
  },
  {
    id: 'py-cyber-automation',
    trackId: 'python',
    volumeOrPart: 'Part 2: Cybersecurity Automation (A1–A16)',
    code: 'Auto A1–A16',
    title: 'CIDR Math, Hashlib FIM, Brute-Force Windows, Sockets & Scapy',
    subtitle: 'Automate security tasks: ipaddress, sliding-window log alerts, HMAC integrity, socket scanning & CLI.',
    bookPages: 'Python Book • pp. 35–67',
    recommendedWorkbench: 'python-sec',
    workbenchPresetLabel: 'Run Interactive Cyber Lab',
    keyTools: ['ipaddress', 'hashlib / hmac', 're + deque', 'socket', 'scapy', 'paramiko', 'argparse'],
    steps: [
      {
        num: '01',
        title: 'IPv4/IPv6 Subnetting with `ipaddress`',
        practicalTakeaway:
          '`ipaddress.ip_network("192.168.10.0/26")` computes network, broadcast, usable `.hosts()`, and membership checks (`ip in net`) without manual bit bugs.',
        commandOrSnippet: 'import ipaddress\nnet = ipaddress.ip_network("10.10.20.0/26")\nprint(net.broadcast_address, net.num_addresses - 2)',
        tryIt: {
          id: 'try-py-cidr',
          label: 'Run Brute-Force & CIDR Lab',
          prompt: 'Simulate the A3.3 sliding-window detector on live auth logs & generate SHA-256/HMAC digests inside Python Studio.',
          actionHint: 'Open Brute-Force Detector & Crypto tabs.',
        },
      },
      {
        num: '02',
        title: 'Integrity (SHA-256 / HMAC) vs Password Hashing (bcrypt)',
        practicalTakeaway:
          'Never store passwords with raw SHA-256 (too fast for GPU cracking). Use `hashlib` for File Integrity Monitoring (FIM), `hmac.compare_digest()` for tamper-proof tokens, and `bcrypt`/`argon2` for passwords.',
      },
    ],
    quiz: [
      {
        id: 'pq-2',
        question: 'Which stdlib function compares two HMAC signatures in constant time to prevent timing side-channel attacks?',
        options: ['a == b', 'hmac.compare_digest(a, b)', 'hashlib.sha256(a) == b', 'str.casefold(a)'],
        correctIndex: 1,
        explanation: '`hmac.compare_digest()` prevents an attacker from measuring character-by-character comparison latency.',
        bookRef: 'Python A12',
      },
    ],
  },
];
