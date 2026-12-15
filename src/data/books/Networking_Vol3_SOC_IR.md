# Computer Networking — Volume 3: Web, Cloud, Host & Telemetry (Ch 47–62)

*Curated strictly for SOC Analyst (L1/L2) and Incident Response (IR) operations.*

---

# Chapter 47: Advanced HTTP (HTTP/1.1, HTTP/2, HTTP/3) and URL Inspection for SOC

Module 47  |  Index topics P3-001 to P3-010

### Chapter Overview

Web traffic makes up the majority of enterprise perimeter and C2 traffic today. Attackers hide malware downloads, command-and-control beacons, and injection payloads inside seemingly normal HTTP requests, while defenders rely on URL normalization, header inspection, and ALPN protocol visibility to catch them. In this chapter you will move beyond basic HTTP GET/POST to inspect how URLs can be obfuscated, which HTTP headers matter most during log triage, how HTTP/1.1 connection reuse enables request smuggling, and how HTTP/2 binary framing and HTTP/3 over QUIC change what network sensors see.

After this chapter you will be able to:

- Differentiate URI, URL, and URN and spot URL normalization / percent-encoding evasion in proxy logs.
- Parse HTTP request lines, status lines, methods (including `TRACE`, `CONNECT`, `OPTIONS`), and method-override risks.
- Investigate forensic headers (`Host`, `X-Forwarded-For`, `Forwarded`, `User-Agent`, `Referer`, `Origin`, `Authorization`).
- Explain HTTP/1.1 `keep-alive`, `Transfer-Encoding: chunked` vs `Content-Length`, and why parser disagreement causes smuggling.
- Inspect HTTP/2 binary frames (`HEADERS`, `DATA`, `RST_STREAM`, `GOAWAY`), HPACK, and `h2` ALPN negotiation.
- Explain HTTP/3 over QUIC (UDP 443, `h3` ALPN, 0-RTT risks) and why UDP-blocking or QUIC visibility matters for SOC teams.
- Analyze redirect chains (`301/302/307/308`) and `206 Partial Content` / `Range` payload staging.

Prerequisites: Chapters 24 (HTTP/HTTPS Basics) and 25 (TLS and Certificates).

---

## 47.1 URI, URL, URN and Normalization Evasion (P3-001, P3-002)

In web logs and WAF alerts, analysts constantly inspect URIs and URLs. Understanding exact parser components stops attackers from slipping past naive regex detections.

| Term | Meaning | Example | SOC Relevance |
| :--- | :--- | :--- | :--- |
| **URI** | Uniform Resource Identifier (superset of URL & URN) | `https://api.corp.local/v1/users?id=5` | Full target string matched in WAF/SIEM |
| **URL** | Uniform Resource Locator (tells *where* and *how* to fetch) | `https://user@evil.com:8443/drop.bin` | Phishing `userinfo@` deception & non-standard ports |
| **URN** | Uniform Resource Name (persistent name without location) | `urn:isbn:0451450523` | Seen inside XML/SAML assertions |

### URL Structure & Attack Tricks

`scheme://userinfo@hostname:port/path/segment?query=param#fragment`

- **Userinfo Phishing (`@` Trick):** `https://login.microsoft.com@attacker.tld/auth` connects to `attacker.tld`, NOT Microsoft! Browsers treat everything before `@` as `userinfo`.
- **Percent-Encoding & Double Encoding:** `/` encoded once is `%2F`, encoded twice is `%252F`. If an IDS or proxy checks decoded text once while the backend decodes twice, `..%252F..%252Fetc%252Fpasswd` bypasses path-traversal signatures.
- **URL Normalization Mismatch:** Backslashes (`\admin`), dot segments (`/public/../admin`), or mixed case (`/Admin`) can bypass simple allow/deny path checks if the proxy normalizes differently from the origin server.
- **Fragment Identifier (`#`):** Everything after `#` is processed locally by the browser and is **never sent** in the HTTP request on the wire—meaning it will not appear in proxy or server access logs.

> **SAMJHO (Hinglish)**
> URL mein `@` ke baad wala hissa asli server hota hai — `microsoft.com@evil.com` dekh kar user dhokha khata hai, par packet `evil.com` par jaata hai! Waise hi `%252e%252e%252f` double encoding hai jo lazy WAF ko bypass kar sakta hai. `#fragment` kabhi server/proxy logs mein nahi aata kyunki browser use wire par bhejta hi nahi.

---

## 47.2 HTTP Message Structure, Methods and Forensic Headers (P3-003 to P3-005)

Every HTTP/1.1 message contains a start line (`METHOD target HTTP/1.1` or `HTTP/1.1 200 OK`), header fields, an empty CRLF line, and an optional body.

### HTTP Methods & Security Semantics

| Method | Safe? | Idempotent? | SOC / IR Alert Trigger |
| :--- | :--- | :--- | :--- |
| `GET` | Yes | Yes | Data exfil via long query strings, SSRF, directory enumeration |
| `HEAD` | Yes | Yes | Fast automated scanning for exposed `.env` or backup archives |
| `POST` | No | No | C2 check-ins, credential stuffing, file uploads, API exploitation |
| `PUT` / `DELETE` | No | Yes | Unauthorized web shell upload (`PUT /shell.jsp`) on misconfigured servers |
| `OPTIONS` | Yes | Yes | CORS preflight checks or WebDAV/API method discovery |
| `TRACE` | Yes | Yes | Cross-Site Tracing (XST) echoing `Authorization` / `Cookie` headers |
| `CONNECT` | No | No | **Critical proxy alert:** Builds an opaque TCP/TLS tunnel (`CONNECT 198.51.100.5:443`) |

> **SECURITY LINK**
> Attackers sometimes send `GET` requests carrying `X-HTTP-Method-Override: DELETE` or `X-Method-Override: PUT` to bypass firewall rules that only allow `GET`/`POST` while backend frameworks honor the override header.

### Critical Headers for SOC Investigation

```http
POST /api/v1/export HTTP/1.1
Host: portal.corp.local
User-Agent: python-requests/2.31.0
X-Forwarded-For: 203.0.113.45, 10.20.1.5
Origin: https://evil-phish.example
Referer: https://evil-phish.example/login.html
Authorization: Bearer eyJhbGciOi...
Content-Length: 142
```

- **`Host`:** Required in HTTP/1.1; identifies virtual host. Multiple or mismatched `Host` headers indicate Host Header Injection or routing confusion.
- **`User-Agent`:** Scripting UAs (`curl/`, `python-requests`, `Go-http-client`, `PowerShell`) hitting user-facing login portals strongly signal automation or malware. Blank or spoofed outdated UAs (`Mozilla/4.0`) are common in older C2 frameworks.
- **`X-Forwarded-For` (XFF) & `Forwarded`:** Reverse proxies append the client IP here. **Never blindly trust the leftmost IP**—attackers can inject fake `X-Forwarded-For: 127.0.0.1` headers to spoof local admin access or poison logs! Always trace from the rightmost trusted proxy hop.
- **`Origin` vs `Referer`:** `Origin` shows scheme+host+port of cross-origin POST/XHR requests (never stripped of host). `Referer` carries the previous page path (can reveal phishing landing pages).

---

## 47.3 HTTP/1.1 Connection Behaviour vs HTTP/2 & HTTP/3 (P3-006 to P3-008)

| Feature | HTTP/1.1 | HTTP/2 (`h2`) | HTTP/3 (`h3` / QUIC) |
| :--- | :--- | :--- | :--- |
| **Transport** | TCP 80 / 443 | TCP 443 (ALPN `h2`) | **UDP 443** (QUIC) |
| **Wire Format** | Plaintext ASCII headers/lines | **Binary framing** (`HEADERS`, `DATA` frames) | Binary QUIC streams (TLS 1.3 integrated) |
| **Multiplexing** | No (Head-of-Line blocking; 1 req/reply per TCP slot) | Yes — multiple `Stream ID`s inside 1 TCP socket | Yes — independent QUIC streams (zero TCP HoL) |
| **Header Compression** | None | **HPACK** (stateful table) | **QPACK** |
| **SOC Inspection** | Easy to grep/parse in raw PCAP | Needs HTTP/2 dissector + TLS decryption | **High blind spot:** UDP 443 often bypasses TCP TLS proxies! |

### Why SOC Engineers Must Care About HTTP/1.1 Framing, HTTP/2 & QUIC

1. **HTTP/1.1 `Content-Length` vs `Transfer-Encoding: chunked`:** HTTP/1.1 relies on text boundaries. When a frontend reverse proxy uses `Content-Length` and a backend server uses `Transfer-Encoding: chunked`, attackers cause **HTTP Request Smuggling** (covered in Vol 4 Ch 81) to hijack other users' sessions or bypass WAF inspection.
2. **HTTP/2 `RST_STREAM` & `GOAWAY` Floods (Rapid Reset CVE-2023-44487):** Attackers open hundreds of HTTP/2 streams and immediately cancel them with `RST_STREAM` frames, forcing the backend server to spin up work while resetting stream quotas—creating massive L7 DDoS with tiny bandwidth.
3. **HTTP/3 QUIC Bypass Risk:** Many enterprise Secure Web Gateways (SWGs) and legacy IDS sensors only intercept TCP 443. Malware or browsers using **QUIC (UDP 443)** can silently bypass TLS inspection unless UDP 443 is explicitly blocked at the perimeter firewall to force fallback to inspectable TCP HTTP/2. Furthermore, QUIC **0-RTT** early data is vulnerable to replay attacks if used on non-idempotent requests.

```bash
# Check ALPN negotiation (h2 vs http/1.1) and TLS details using curl
curl -sI --http2 https://example.com -v 2>&1 | grep -E "ALPN|HTTP/"

# Verify HTTP/3 (QUIC) support or force HTTP/1.1 in IR testing
curl --http1.1 -i https://target.local/test   # Force HTTP/1.1 framing
```

> **SAMJHO (Hinglish)**
> HTTP/1.1 text-based hai, HTTP/2 ek hi TCP pipe mein binary streams chalata hai (`h2`), aur HTTP/3 UDP 443 par QUIC use karta hai (`h3`). SOC mein sabse bada khatra QUIC (UDP 443) hai: agar proxy sirf TCP 443 inspect kar raha hai, to UDP 443 par malware bina decryption check ke nikal sakta hai! Isliye companies UDP 443 block karke browsers ko TCP fallback par rakhti hain.

---

## 47.4 Negotiation, Redirects and Partial Content Staging (P3-009, P3-010)

Attackers frequently abuse standard HTTP features to evade static sandbox checks and DLP scanners:

- **Redirect Chains (`301`, `302`, `303`, `307`, `308`):** Phishing URLs bounce victims through `2–4` legitimate open-redirect domains or URL shorteners before landing on credential-harvesting pages. Remember: `307`/`308` preserve the original HTTP method (`POST` stays `POST`, keeping stolen credentials in the body!), whereas `301`/`302`/`303` typically downgrade `POST` to `GET`.
- **`206 Partial Content` & `Range` Payload Chunking:** Instead of downloading `malware.exe` in one alertable 5 MB `200 OK` transfer, malware loaders send `Range: bytes=0-4095`, `Range: bytes=4096-8191`, etc. Each `206 Partial Content` response misses full-file firewall antivirus reassembly unless the proxy reconstructs byte ranges!
- **`Content-Encoding: gzip, br` & Mismatched `Content-Type`:** Serving an `.exe` (`MZ` header) labeled as `Content-Type: image/png` inside gzip compression tricks basic path/MIME filters.

---

## Lab 47.1: Triage Evading HTTP Traffic in `tshark` & `curl`

**Objective:** Identify proxy-bypass headers, QUIC/HTTP2 ALPN, and chunked `206 Partial Content` downloads from a capture or live lab server.

```bash
# 1. Inspect HTTP requests with suspicious User-Agents or X-Forwarded-For spoofing
tshark -r web_incident.pcap -Y "http.request" -T fields -e frame.time -e ip.src -e http.host -e http.request.method -e http.request.uri -e http.user_agent -e http.x_forwarded_for

# 2. Detect 206 Partial Content byte-range staging or suspicious redirect loops
tshark -r web_incident.pcap -Y "http.response.code == 206 || http.response.code == 307 || http.response.code == 302" -T fields -e ip.src -e ip.dst -e http.response.code -e http.location -e http.content_range

# 3. Spot QUIC (UDP 443) traffic bypassing TCP TLS inspection
tshark -r perimeter.pcap -Y "quic || udp.port == 443" -T fields -e ip.src -e ip.dst -e tls.handshake.extensions_server_name
```

---

## Common Mistakes

1. Trusting the first IP in `X-Forwarded-For` during incident attribution without checking which upstream proxy added it.
2. Ignoring UDP 443 (QUIC/HTTP3) in firewall rules and assuming all web traffic passes through TCP 443 TLS decryption.
3. Filtering logs only for `200 OK` when investigating malware downloads and missing `206 Partial Content` or `307` redirect chains.

---

## Chapter 47 Summary

- URLs can hide destinations using `@` userinfo, double percent-encoding (`%252F`), and path normalization mismatches; `#fragment` never reaches network logs.
- `CONNECT` builds raw proxy tunnels, `X-HTTP-Method-Override` can bypass method ACLs, and `User-Agent` + `Origin` + rightmost-trusted `X-Forwarded-For` anchor triage.
- HTTP/1.1 `Content-Length` vs `Transfer-Encoding` ambiguity leads to request smuggling, HTTP/2 multiplexes binary frames via `h2`, and HTTP/3 uses UDP 443 QUIC (`h3`).
- Attackers chain `302/307` redirects and `206 Partial Content` byte ranges to evade AV/DLP inspection.

> **SAMJHO (Hinglish)**
> HTTP inspection mein 4 golden rules yaad rakho: (1) URL mein `@` aur `%25` encoding check karo, (2) `X-Forwarded-For` hamesha right side se trust karo kyunki left side attacker spoof kar sakta hai, (3) `CONNECT` aur `206 Partial Content` malware tunneling/download ke bade clues hain, aur (4) UDP 443 QUIC bypass par nazar rakho!

---

## Chapter 47 Questions

### Section A: Multiple Choice
1. Which part of `https://portal.corp@198.51.100.9/a?x=1#tok` is sent in the HTTP request path/host, and which part never leaves the browser?
   A. `#tok` is sent in Host; `portal.corp` stays in browser
   B. Host is `198.51.100.9`; `#tok` never leaves the browser
   C. Host is `portal.corp`; `@198.51.100.9` is ignored
   D. Everything including `#tok` is logged by reverse proxies
2. Why does enterprise security often block outbound UDP port 443?
   A. To disable DNS lookups
   B. To force HTTP/3 (QUIC) clients to fall back to TCP 443 TLS where proxies inspect traffic
   C. Because UDP 443 cannot carry TLS 1.3
   D. To stop TCP SYN floods
3. Which HTTP status code indicates an attacker may be pulling a payload in small slices to bypass full-file proxy scanning?
   A. `304 Not Modified`
   B. `206 Partial Content`
   C. `415 Unsupported Media Type`
   D. `204 No Content`

### Section B: Short Answer
1. Explain why an attacker puts `X-Forwarded-For: 127.0.0.1` in an inbound request.
2. What is the difference between `302 Found` and `307 Temporary Redirect` when redirecting a `POST` request?

### Section C: Scenario
1. Your SIEM shows `GET /download/..%252F..%252Fetc%252Fshadow` passing a reverse proxy (`200 OK`, 1.4 KB). How did it evade the proxy rule blocking `../`?

### Section D: Practical
1. Write a `tshark` filter to display all HTTP `CONNECT` tunnel requests and all `206` responses with URI and host headers.

### Answer Key
- **Section A:** 1-B, 2-B, 3-B
- **Section B:** (1) To trick a misconfigured backend app or log parser into believing the request originated from localhost (`127.0.0.1`) to bypass IP allowlists or falsify source attribution. (2) `302` normally switches `POST` to `GET`, whereas `307` strictly preserves the `POST` method and body.
- **Section C:** Double percent-encoding (`%252F` decodes to `%2F` at the proxy, which does not match literal `../`; the backend decodes it a second time into `/`).
- **Section D:** `tshark -r cap.pcap -Y "http.request.method == CONNECT || http.response.code == 206" -T fields -e ip.src -e http.host -e http.request.uri -e http.response.code`

---

# Chapter 48: Web APIs, REST and WebSockets Telemetry

Module 48  |  Index topics P3-011 to P3-020

### Chapter Overview

Modern applications, mobile backends, cloud consoles, and even covert malware C2 implants communicate over REST APIs and persistent WebSocket channels rather than classic HTML pages. For a SOC analyst, API logs reveal brute-force enumeration, credential stuffing, token replay, and rate-limit evasion, while WebSockets create long-lived bidirectional tunnels that look like normal HTTPS upgrades in basic firewall logs.

After this chapter you will be able to:

- Distinguish synchronous REST API calls from asynchronous webhooks/streams and inspect JSON/XML API payloads.
- Read API status codes (`401`, `403`, `429`, `500`, `502`) and trace `X-Request-ID` / `traceparent` correlation IDs across logs.
- Explain API authentication patterns (API keys, Bearer/JWT tokens, OAuth scopes, mTLS, HMAC signatures) and detect replay/abuse.
- Trace the WebSocket `HTTP/1.1 101 Switching Protocols` handshake (`Upgrade`, `Sec-WebSocket-Key`, `Origin`) and extended `CONNECT` in HTTP/2.
- Identify WebSocket frame structures (FIN, opcodes, client masking) and detect Cross-Site WebSocket Hijacking (CSWSH) or C2 channels.

Prerequisites: Chapter 47 (Advanced HTTP & URLs).

---

## 48.1 REST APIs, Request Anatomy and Correlation Telemetry (P3-011 to P3-015)

A REST API exposes structured resources (`/api/v2/users/1042`) using HTTP methods (`GET`, `POST`, `PUT`, `PATCH`, `DELETE`), path/query parameters, and JSON payloads.

| HTTP Code | Meaning in API Telemetry | SOC / IR Investigation Trigger |
| :--- | :--- | :--- |
| `200` / `201` | Success / Resource created | Unexpected `200` on sensitive `/admin` or `/export` endpoints from external IP |
| `400` / `422` | Bad syntax / schema validation fail | Fuzzing, SQLi/XSS payloads triggering malformed input errors |
| `401 Unauthorized` | Missing or invalid credentials/token | Brute force, expired/forged JWT, stolen revoked API key testing |
| `403 Forbidden` | Authenticated, but permission denied | **Privilege escalation probe** or unauthorized BOLA/IDOR attempt |
| `404 Not Found` | Endpoint/object does not exist | Automated API path discovery (`ffuf`, `gobuster`) or sequential ID scanning |
| `429 Too Many Requests` | Rate limit / quota hit | Credential stuffing, scraping, or DoS burst (`Retry-After` header present) |
| `500` / `502` / `504` | Server crash / upstream gateway fail | Active exploitation crashing parser or backend timeout during SSRF/SQLi |

### Forensic Fields in API Logs

1. **Path vs Query Parameters:** `/api/v1/invoices/9941` (path ID) vs `?limit=50000&sort=asc` (query pagination). Rapid sequential `404`/`200` spikes on numeric IDs signal BOLA/IDOR enumeration.
2. **Correlation IDs (`X-Correlation-ID`, `X-Request-ID`, `traceparent`):** Microservices pass a single UUID across API Gateway -> Auth Service -> Database. Matching this ID links perimeter WAF alerts directly to internal backend error logs!
3. **API Versioning (`v1` vs `v2`):** Attackers actively target deprecated `/api/v1/` endpoints (Shadow/Zombie APIs) because legacy routes often lack the MFA, schema validation, or rate limits enforced on `/api/v2/`.

> **SAMJHO (Hinglish)**
> API logs mein `401` aur `403` ka farq Interview ka classic question hai: `401` matlab "tum kaun ho verify nahi hua (bad token/password)", aur `403` matlab "tum logged in ho par is resource ko chhoone ki permission nahi hai"! Aur `X-Correlation-ID` wo tracking number hai jisse ek hi attack request ko WAF se lekar internal database log tak trace kiya jaata hai.

---

## 48.2 API Authentication, Abuse Controls & Schema Enforcement (P3-016, P3-017)

| Mechanism | How It Works | Common SOC Exposure Risk |
| :--- | :--- | :--- |
| **API Key** | Static secret in header (`X-API-Key`) or query | Leaked in GitHub repos, browser URLs, or proxy Referer logs |
| **Bearer / JWT** | `Authorization: Bearer <token>` | Stolen from localStorage/XSS; long expiration; missing `aud`/`iss` checks |
| **OAuth 2.0 Scopes** | Scoped access tokens (`read:users`) | Over-privileged scopes or stolen `refresh_token` |
| **mTLS (Mutual TLS)** | Client & server both verify X.509 certs | High security for B2B/service-to-service; expired/compromised client cert alert |
| **HMAC Request Signing** | Hash of method+path+timestamp+secret | Prevents tampering/replay if timestamp window is enforced strictly |

### Practical API Triage Commands

```bash
# Inspect API response headers, rate-limit counters, and correlation IDs
curl -sD - -o /dev/null -H "Authorization: Bearer TEST" https://api.lab.local/v1/profile

# Find top IPs triggering 401/403/429 in an Nginx/API Gateway JSON access log
jq -r 'select(.status==401 or .status==403 or .status==429) | [.remote_addr, .status, .uri] | @tsv' /var/log/nginx/api.json | sort | uniq -c | sort -nr | head -n 15
```

---

## 48.3 WebSocket Protocol Fundamentals & Framing (P3-018, P3-019)

HTTP is request-response, whereas **WebSockets (`ws://` plaintext, `wss://` over TLS)** upgrade an HTTP connection into a persistent, full-duplex TCP tunnel.

### The WebSocket Opening Handshake

1. Client sends HTTP/1.1 `GET` with upgrade headers:
```http
GET /ws/agent HTTP/1.1
Host: c2.attacker.example
Upgrade: websocket
Connection: Upgrade
Sec-WebSocket-Key: dGhlIHNhbXBsZSBub25jZQ==
Sec-WebSocket-Version: 13
Origin: https://app.corp.local
```
2. Server agrees with **`101 Switching Protocols`** and computes `Sec-WebSocket-Accept`.
3. In HTTP/2, WebSockets use an **extended `CONNECT`** with `:protocol = websocket` inside a single multiplexed stream instead of hijacking the whole TCP connection.

### Inside WebSocket Frames (Wire Analysis)

| Frame Field | Function | Forensic Note |
| :--- | :--- | :--- |
| **FIN bit** | `1` = final fragment of message | Large commands split into `FIN=0` + continuation frames (`opcode 0x0`) |
| **Opcode** | `0x1` Text, `0x2` Binary, `0x8` Close, `0x9` Ping, `0xA` Pong | Malware C2 often hides encrypted blobs in `0x2` Binary frames; `Ping/Pong` keeps firewall NAT state alive |
| **Masking Bit & Key** | **Client-to-server frames MUST be masked** (XORed with 32-bit key) | Raw ASCII searches in PCAP fail on client->server payloads unless Wireshark unmasks them! |

> **SAMJHO (Hinglish)**
> WebSocket ek "HTTP se start hone wala permanent chat pipe" hai. Shuru mein normal `GET` aata hai with `Upgrade: websocket` aur server `101 Switching Protocols` deta hai — uske baad HTTP khatam aur usi TCP socket par continuous `Binary (0x2)` ya `Text (0x1)` frames chalte rehte hain! Dhyan rakhna: client ke bheje frames XOR-masked hote hain, isliye raw `grep` PCAP par kaam nahi karta — Wireshark dissector zaroori hai.

---

## 48.4 WebSocket Security, Hijacking & SOC Detection (P3-020)

Because WebSocket frames bypass normal per-request HTTP proxy inspection once upgraded, SOC teams must monitor both the handshake and post-upgrade behavior:

- **Cross-Site WebSocket Hijacking (CSWSH):** WebSockets do **not** obey CORS preflight rules; browsers automatically attach session cookies on handshake! If the server does not strictly validate the **`Origin`** header during the `101` handshake, any malicious website opened by a logged-in employee can open a live `wss://corp.local/ws` tunnel using the victim's cookies.
- **Plaintext `ws://` Exposure:** Unencrypted `ws://` allows on-path sniffing and injection; production systems must enforce `wss://`.
- **WebSocket C2 & Living-off-Trusted-Sites:** Threat actors use WebSockets to tunnel interactive shells (like `socat` or Sliver/Chisel over `wss://`) through corporate proxies that allow port 443 and fail to time out long-lived `101` upgrades.
- **SOC Detection Clues:**
  - Long-duration `101 Switching Protocols` sessions from workstations to newly registered domains or raw IPs.
  - High Ping/Pong heartbeat regularity mixed with bursty `0x2` binary transfers outside business apps.
  - Missing/mismatched `Origin` header on internal WebSocket endpoints (`Origin: https://unknown.site` -> `101`).

---

## Lab 48.1: Hunt Suspicious API Enumeration & WebSocket Upgrades

```bash
# 1. Wireshark/tshark: Find all WebSocket upgrades and check their Origin & destination
tshark -r corp_proxy.pcap -Y "http.response.code == 101 || http.upgrade == websocket" -T fields -e frame.time -e ip.src -e ip.dst -e http.host -e http.request.uri -e http.origin

# 2. Extract API traffic with elevated 401/403/429 responses
tshark -r api_capture.pcap -Y "http.response.code == 401 || http.response.code == 403 || http.response.code == 429" -T fields -e ip.dst -e http.response.code -e frame.number | head -n 30

# 3. Inspect WebSocket payload messages after unmasking (Wireshark/tshark automatic unmask)
tshark -r ws_c2.pcap -Y "websocket" -T fields -e frame.time -e ip.src -e websocket.opcode -e websocket.payload.text
```

---

## Common Mistakes

1. Assuming CORS blocks malicious WebSocket connections — CORS does not stop `new WebSocket(...)`; explicit server-side `Origin` verification is mandatory.
2. Searching client-to-server WebSocket traffic with raw ASCII `strings` without unmasking the 4-byte XOR masking key.
3. Monitoring only `/api/v2` in WAF rules while forgetting deprecated `/api/v1` endpoints still active in production.

---

## Chapter 48 Summary

- REST API triage relies on HTTP method/status correlation (`401` auth vs `403` authz vs `429` rate limit) and distributed trace IDs (`X-Request-ID`).
- API authentication spans static keys, JWT/OAuth tokens, mTLS, and HMAC signatures; leaked keys and unpatched `v1` shadow APIs are common initial access paths.
- WebSockets upgrade via `101 Switching Protocols`, mask client frames, and stay open indefinitely—making `Origin` checks and long-lived `101` flow monitoring critical for SOC teams.

> **SAMJHO (Hinglish)**
> REST API aur WebSocket SOC ke liye do alag challenges hain: API mein `401/403/429` spikes, Shadow `v1` endpoints aur stolen JWT/API keys pakadne hote hain; jabki WebSocket mein `101 Switching Protocols` ke baad tunnel lamba chalta hai aur `Origin` check missing ho to Cross-Site WebSocket Hijacking (CSWSH) ho jaati hai.

---

## Chapter 48 Questions

### Section A: Multiple Choice
1. Which HTTP status code indicates the API user's token was valid, but their role lacks permission to access the requested object?
   A. `401 Unauthorized`
   B. `403 Forbidden`
   C. `400 Bad Request`
   D. `429 Too Many Requests`
2. Why does a raw byte search (`grep` on PCAP) fail to find plaintext commands inside client-to-server WebSocket frames?
   A. Client frames are always gzipped
   B. RFC 6455 requires client-to-server WebSocket frames to be XOR-masked with a 4-byte masking key
   C. WebSockets only run over UDP
   D. Browsers encrypt frames separately with RSA
3. What prevents Cross-Site WebSocket Hijacking (CSWSH)?
   A. Adding `Access-Control-Allow-Origin: *`
   B. Validating the HTTP `Origin` header during the `101` handshake and using anti-CSRF tokens
   C. Disabling HTTP `PUT`
   D. Using `ws://` instead of `wss://`

### Section B: Short Answer
1. What is a "Shadow / Zombie API" and why do attackers target `/api/v1`?
2. How does a SOC analyst link a perimeter WAF `403` alert to an internal microservice crash log?

### Section C: Scenario
1. A workstation opens a `wss://` connection (`101 Switching Protocols`) to `chat-support.example` at 02:30 AM, sends small binary `0x2` frames every 15 seconds for 6 hours, and exchanges periodic `Ping/Pong` frames. What should the SOC investigate?

### Section D: Practical
1. Write a `tshark` command to extract `ip.src`, `http.host`, and `http.origin` for every WebSocket upgrade handshake in `capture.pcap`.

### Answer Key
- **Section A:** 1-B, 2-B, 3-B
- **Section B:** (1) An undocumented or deprecated API version still left reachable in production without modern rate-limiting, WAF rules, or auth checks. (2) By pivoting on correlation/trace headers such as `X-Request-ID`, `X-Correlation-ID`, or `traceparent`.
- **Section C:** Likely WebSocket-based Command-and-Control (C2) beaconing hidden inside TLS. Check domain registration age, endpoint process tree (`Get-NetTCPConnection` / Sysmon Event ID 3), and whether the browser or an unknown binary opened the socket.
- **Section D:** `tshark -r capture.pcap -Y "http.upgrade == websocket" -T fields -e ip.src -e http.host -e http.origin`

---

# Chapter 49: Caching, Forward/Reverse Proxies and CDN Log Attribution

Module 49 & 50 (SOC/IR Filtered)  |  Index topics P3-021 to P3-038

### Chapter Overview

Enterprise traffic rarely flows directly from client browser to origin server. Clients traverse **forward proxies** (SWGs/corporate proxies), while servers sit behind **reverse proxies** and **CDNs** (Cloudflare, Akamai, CloudFront) with aggressive HTTP caching. For a SOC analyst, these layers cause two huge challenges: **client IP attribution** (if you block the CDN/proxy IP instead of the attacker's real IP, you break production) and **cache attacks** (Web Cache Poisoning and Web Cache Deception) that leak sensitive tokens or deliver malware to every visitor.

After this chapter you will be able to:

- Explain HTTP cache keys, `Cache-Control` directives (`no-store`, `private`, `public`, `s-maxage`), and validators (`ETag`, `Age`).
- Detect and explain **Web Cache Poisoning** (unkeyed headers like `X-Forwarded-Host`) and **Web Cache Deception** (path confusion).
- Analyze **Forward Proxy** logs (`CONNECT` tunnels, `User-Agent`, auth user, TLS inspection flags, PAC/WPAD risks).
- Reconstruct true client IPs behind **Reverse Proxies & CDNs** using `X-Forwarded-For`, `CF-Connecting-IP`, and `PROXY protocol v1/v2`.
- Differentiate CDN edge DDoS/WAF logs from origin server logs and verify origin-IP shielding.

Prerequisites: Chapter 36 (Proxies and Load Balancers) and Chapter 47 (Advanced HTTP).

---

## 49.1 HTTP Caching, Keys & Security Risks (P3-021 to P3-026)

Caches exist in the browser (`private`), corporate proxy, reverse proxy (Varnish/Nginx), and CDN edge (`shared` cache).

### Critical `Cache-Control` Directives for Security

| Directive | Security / SOC Meaning | Misconfiguration Risk |
| :--- | :--- | :--- |
| `no-store` | Never write response to disk/memory cache | If omitted on banking/token APIs, shared kiosks or proxies cache secrets |
| `private` | Only browser may cache, NEVER shared CDN/proxy | Missing `private` lets CDN serve User A's profile to User B |
| `public` / `s-maxage=N` | Shared caches may store and serve for `N` seconds | Dangerous on authenticated responses |
| `Age: 42` | Seconds the object has sat in shared cache | Confirms an attacker payload was served from cache (`HIT`), not origin |

### Cache Keys, Web Cache Poisoning & Web Cache Deception

A **cache key** usually consists of `scheme + host + path + query string` (plus headers listed in `Vary`).

1. **Web Cache Poisoning (Unkeyed Input Attack):**
   - Suppose the cache keys only on `GET /home?v=1` but ignores the `X-Forwarded-Host` header.
   - If the backend app reflects `X-Forwarded-Host: evil.com` inside `<script src="https://evil.com/app.js">`, and the CDN caches that `200 OK` response, **every subsequent legitimate user** visiting `/home?v=1` receives the poisoned script!
   - *Fix:* Include security-sensitive headers in cache keys (`Vary`) or strip untrusted forwarding headers at the edge.
2. **Web Cache Deception (Authorization Leakage):**
   - An authenticated victim clicks `https://bank.com/api/account/profile.css` (or `/profile/nonexistent.js`).
   - The backend framework ignores `.css` and returns Victim's private JSON profile (`200 OK`), while the CDN sees `.css` and caches Victim's private data publicly so the attacker can fetch it unauthenticated!

> **SAMJHO (Hinglish)**
> **Web Cache Poisoning** aur **Cache Deception** mein farq clear rakho: Poisoning mein attacker apna ganda `<script>` CDN cache mein bhar deta hai taaki saare users ko malware mile; Deception mein attacker victim ko `/profile/fake.css` par click karwata hai taaki CDN victim ka private data `.css` samajh kar cache kar le aur attacker chura sake!

---

## 49.2 Forward Proxy Forensics & WPAD Risks (P3-027, P3-029)

Corporate **Forward Proxies** (Zscaler, Squid, BlueCoat, Defender SWG) control outbound employee internet traffic and generate the richest outbound HTTP telemetry in a SOC.

- **Explicit vs Transparent Proxy:** Explicit proxies receive full URLs (`GET http://evil.com/a.exe`) or `CONNECT evil.com:443` directly from browser settings. Transparent proxies intercept port 80/443 invisibly on the gateway.
- **PAC / WPAD Hijacking Risk:** Browsers auto-discover proxy files via **WPAD** (DHCP Option 252 or DNS `wpad.corp.local`). Remember Windows Responder/LLMNR/NBT-NS attacks! If an attacker answers WPAD on the LAN, they feed a rogue `wpad.dat` file to victims and MITM all corporate HTTP traffic.
- **Key Forward Proxy Log Fields:** `timestamp`, `client_ip`, `authenticated_user` (Kerberos/NTLM/SAML username), `http_method` (`CONNECT` vs `GET/POST`), `url`, `status_code`, `bytes_out/in`, `user_agent`, `url_category` (e.g., *Newly Registered Domain*), and `tls_inspected` (`true/false`).

```bash
# Inspect proxy usage & PAC/WPAD settings via curl or Linux env
env | grep -iE "http_proxy|https_proxy|no_proxy"
curl -v --proxy http://proxy.corp.local:8080 https://ifconfig.me 2>&1 | grep -E "CONNECT|200 Connection"
```

---

## 49.3 Reverse Proxies, CDNs & Client IP Attribution (P3-028, P3-030 to P3-038)

When an organization puts Nginx, HAProxy, AWS ALB, or Cloudflare CDN in front of web servers, the origin web server's TCP source IP becomes the **proxy/CDN IP**—not the attacker's IP!

### Tracing True Client IP Safely

| Method | Header / Protocol | Trust Rule for SOC Analysts |
| :--- | :--- | :--- |
| **HTTP `X-Forwarded-For`** | `X-Forwarded-For: spoofed, real_client, proxy1` | Always read **from right to left**, stripping only known trusted proxy/CDN IPs |
| **RFC 7239 `Forwarded`** | `Forwarded: for=198.51.100.7;proto=https` | Standardized replacement for XFF; verify edge overwrites client-supplied copies |
| **Vendor Headers** | `CF-Connecting-IP`, `True-Client-IP`, `Fastly-Client-IP` | Trust ONLY if origin firewall blocks direct port 80/443 access from the internet! |
| **PROXY Protocol v1/v2** | TCP preamble before TLS/HTTP (`PROXY TCP4 ...`) | Preserves L4 client IP/port through L4 load balancers without TLS termination |

> **SECURITY LINK — Origin IP Bypass Risk:**
> If an origin server still accepts direct connections on public IP `203.0.113.10:443` from anywhere (`0.0.0.0/0`), attackers bypass Cloudflare WAF/DDoS protection and can also forge `CF-Connecting-IP: 127.0.0.1`! Always verify **Origin Shielding** (allow only CDN IP ranges or mTLS authenticated origin pulls).

### CDN Telemetry for SOC & IR
- **Cache Hit Ratio Drops:** Sudden spike in `MISS` / `BYPASS` requests (`?rand=99281`) often signals a **cache-busting Layer 7 DDoS** designed to exhaust the origin database behind the CDN.
- **CDN Security Logs:** Edge WAF logs record blocked SQLi/XSS, JA3/bot scores, and signed URL/token failures before traffic ever hits internal subnets.

---

## Lab 49.1: Client IP Attribution & Cache Poisoning Detection

```bash
# 1. Inspect X-Forwarded-For chain and Cache headers (Age / X-Cache / CF-Cache-Status) via curl
curl -sI -H "X-Forwarded-Host: evil-attacker.test" https://app.lab.local/ | grep -iE "HTTP/|X-Cache|Age|Cache-Control|Vary|Location"

# 2. Simulate PROXY protocol / Nginx access log triage for spoofing
# Look for requests where XFF contains private/loopback IPs like 127.0.0.1 or 169.254.x.x
awk -F'"' '{print $1, $8}' /var/log/nginx/access.log | grep -E "127\.0\.0\.1|169\.254\.|10\.0\.0\."
```

---

## Common Mistakes

1. Blocking the CDN/reverse-proxy IP in the firewall after seeing high request rates in origin logs — causing a total site outage!
2. Assuming `X-Forwarded-For` leftmost IP is always genuine without stripping untrusted user-supplied prefixes.
3. Leaving origin servers exposed to `0.0.0.0/0` when behind a CDN, allowing attackers to bypass WAF and spoof `CF-Connecting-IP`.

---

## Chapter 49 Summary

- Missing `no-store` or `private` leaks sensitive data in shared caches; unkeyed headers (`X-Forwarded-Host`) cause Web Cache Poisoning, while path confusion (`/profile/a.css`) causes Web Cache Deception.
- Forward proxies provide critical `CONNECT`, user-identity, and URL-category logs; WPAD/PAC auto-discovery is a major LAN MITM target.
- Proper attribution behind reverse proxies and CDNs requires right-to-left parsing of `X-Forwarded-For` from trusted hops, `PROXY protocol`, and strict origin-IP allowlisting.

> **SAMJHO (Hinglish)**
> Reverse proxy aur CDN ke peeche IP attribution mein kabhi galti mat karna: agar origin server log mein Cloudflare ka IP dekh kar usko block kar diya, to poori company ki site down ho jayegi! Hamesha CDN ke right-most trusted hop aur `CF-Connecting-IP` ko verify karo — aur check karo ki origin server par direct internet traffic blocked hai ya nahi.

---

## Chapter 49 Questions

### Section A: Multiple Choice
1. In an `X-Forwarded-For` header reading `127.0.0.1, 198.51.100.77, 10.0.0.5` where only `10.0.0.5` is your trusted reverse proxy, which IP is the actual client connecting to your proxy?
   A. `127.0.0.1`
   B. `198.51.100.77`
   C. `10.0.0.5`
   D. None — reject all three
2. A logged-in user visits `https://shop.com/my-orders/logo.png` and the CDN stores their private order history at that URL for everyone to download. What attack is this?
   A. HTTP Request Smuggling
   B. Web Cache Deception
   C. DNS Rebinding
   D. Slowloris
3. Why should `wpad` resolution be tightly restricted or disabled on corporate Windows hosts?
   A. WPAD forces HTTP/3
   B. Attackers on the LAN can spoof WPAD replies to push a malicious proxy `.dat` configuration and intercept web traffic
   C. WPAD disables DNS caching
   D. WPAD opens RDP port 3389

### Section B: Short Answer
1. What is the difference between `Cache-Control: private` and `Cache-Control: no-store`?
2. Why do attackers send random query strings (`?cb=83921`) during a Layer 7 DDoS against a CDN-protected website?

### Section C: Scenario
1. Your origin Nginx logs show `CF-Connecting-IP: 127.0.0.1` hitting `/admin`, yet Cloudflare WAF logs show zero matching requests. What happened and how do you fix it?

### Section D: Practical
1. Write a `curl` test command to verify whether a reverse proxy reflects an unkeyed `X-Forwarded-Host` header in its response headers or body.

### Answer Key
- **Section A:** 1-B, 2-B, 3-B
- **Section B:** (1) `private` allows the user's own browser to store the response but forbids shared caches/CDNs; `no-store` forbids caching anywhere, even on the client's disk. (2) Cache busting — each unique URL forces a cache `MISS`, driving all attack load past the CDN directly onto the origin database.
- **Section C:** The attacker discovered the origin server's direct public IP, bypassed Cloudflare completely, and forged the `CF-Connecting-IP` header. Fix: configure origin firewall/Security Groups to accept 80/443 ONLY from published Cloudflare IP ranges (plus Authenticated Origin Pulls / mTLS).
- **Section D:** `curl -i -H "X-Forwarded-Host: attacker-probe.test" https://target.local/`

---

# Chapter 50: WAN, CGNAT and SD-WAN Edge Visibility for Incident Response

Module 51–54 (SOC/IR Filtered)  |  Index topics P3-039 to P3-075

### Chapter Overview

Real-world SOC investigations frequently cross enterprise boundaries into branch offices, remote ISP users, Carrier-Grade NAT (CGNAT), MPLS VPNs, and SD-WAN / SASE edges. When law enforcement or a threat feed reports abuse from a public IP, or when branch malware bypasses the HQ firewall via SD-WAN local internet breakout, understanding WAN edge architectures prevents dead-end investigations.

After this chapter you will be able to:

- Explain PPP authentication risks (cleartext **PAP** vs challenge-response **CHAP/MS-CHAP**) and PPPoE MTU 1492 behavior.
- Understand MPLS L3VPNs (`VRF`, Route Distinguisher `RD`, Route Target `RT`) and the security danger of **route leaking**.
- Trace **SD-WAN** Underlay vs IPsec Overlay paths, **Direct Internet Breakout (DIA)** blind spots, and **SASE/SSE** telemetry.
- Perform accurate **CGNAT (`100.64.0.0/10`, RFC 6598)** attribution using source port blocks and exact UTC timestamps.
- Apply QoS DSCP visibility concepts (`CS`, `EF`, `AF`, `DSCP bleaching`) when correlating WAN congestion vs attacks.

Prerequisites: Chapters 42 (NAT/PAT) and 45 (VPNs and IPsec).

---

## 50.1 PPP Authentication Risks & MPLS VRF Isolation (P3-039 to P3-057)

Even though telecom broadband hardware belongs to network operations, SOC teams encounter PPP and MPLS concepts when auditing legacy edge links and multi-tenant corporate WANs:

- **PAP vs CHAP in PPP/PPPoE:** **PAP** transmits usernames and passwords in **cleartext** over the link; **CHAP** uses an MD5 challenge-response handshake (still vulnerable to offline dictionary cracks if shared secrets are weak, and MS-CHAPv1/v2 has well-known cryptographic weaknesses if not wrapped inside TLS/PEAP).
- **PPPoE MTU 1492:** PPPoE adds an 8-byte header inside 1500-byte Ethernet, leaving 1492 bytes. If ICMP Fragmentation Needed is blocked, MSS clamping failures silently stall TLS handshakes.
- **MPLS Layer 3 VPNs (`VRF`, `RD`, `RT`):** MPLS isolates different customer networks (or corporate departments like *PCI*, *Guest*, *Prod*) on shared Provider Edge (PE) routers using **VRFs** (Virtual Routing and Forwarding tables). **Route Targets (RT)** control which routes import/export between VRFs.
  - *SOC/IR Risk — Route Leaking:* A misconfigured import/export RT allows traffic from an untrusted Guest or vendor VRF to leak directly into the Production VRF, silently breaking segmentation!

---

## 50.2 SD-WAN Underlays, Overlays & Direct Internet Breakout (DIA) (P3-058 to P3-066)

Modern branches replace costly MPLS circuits with **SD-WAN**, mixing broadband Internet, MPLS, and LTE/5G links under centralized controller orchestration.

| Component | Function | SOC / IR Blind Spot & Mitigation |
| :--- | :--- | :--- |
| **Underlay** | Physical broadband / MPLS / 5G transport | Attackers probing branch public IPs hit the underlay directly |
| **IPsec Overlay** | Encrypted tunnels between branch edges & HQ/cloud | East-West lateral movement inside overlay tunnels bypasses perimeter ISP logs |
| **DIA (Direct Internet Access)** | Sends SaaS/web traffic straight from branch to internet (skipping HQ proxy) | **Huge SOC blind spot:** HQ IDS/proxy never sees branch malware C2 unless branch sends logs or routes via **SASE/SSE** |
| **SASE / SSE** | Cloud-delivered SWG + CASB + ZTNA + FWaaS | Restores centralized URL, TLS, and identity telemetry for DIA branches |

> **SAMJHO (Hinglish)**
> SD-WAN mein **DIA (Direct Internet Access)** SOC analysts ka sabse bada dushman hota hai agar logging na ho: branch ka employee Office 365 ya attacker C2 par direct local broadband se nikal jaata hai aur HQ ka firewall kuch dekhta hi nahi! Isliye SASE / SSE (Zscaler, Prisma Access) lagaya jaata hai taaki har branch ka traffic cloud security logs de.

---

## 50.3 ISP Attribution & Carrier-Grade NAT (CGNAT) (P3-067 to P3-075)

When an employee connects from mobile 4G/5G or residential fiber, ISPs conserve IPv4 by placing thousands of subscribers behind one shared public IPv4 address using **CGNAT (NAT444)** and **RFC 6598 shared address space (`100.64.0.0/10`)**.

### Why IP-Only Attribution Fails Under CGNAT

Suppose Threat Intel flags brute-force attacks from `198.51.100.200`. Under CGNAT, **500 subscribers** share `198.51.100.200` at the same time—each assigned a specific **source port block** (e.g., Subscriber A gets TCP/UDP ports `10000–10999`, Subscriber B gets `11000–11999`).

**Mandatory SOC Investigation Tuple for CGNAT Attribution:**
1. Exact **UTC timestamp** (to the second, NTP-synchronized)
2. **Public IP** (`post-NAT source IP`)
3. **Translated Source Port** (`post-NAT source port`)
4. **Destination IP & Port** (helps confirm the exact session in NAT logs)

Without the **translated source port + exact UTC timestamp**, neither an ISP nor a corporate VPN gateway can identify which specific user or host created the malicious flow!

> **REAL-WORLD EXAMPLE**
> An alert shows an employee VPN session originating from `203.0.113.88` flagged on a blocklist, or an inbound attack from a mobile carrier IP. Checking `100.64.x.x` hops in traceroute confirms CGNAT; correlating your server's `remote_port` (`41208`) + UTC timestamp with carrier/VPN NAT logs pinpoints the exact subscriber instead of falsely accusing innocent users sharing that IP.

---

## 50.4 QoS DSCP Visibility & Bleaching in Telemetry (P3-076 to P3-084)

While QoS queuing math belongs to WAN engineering, SOC analysts occasionally see **DSCP** (`DiffServ`) anomalies in NetFlow/PCAP:
- **DSCP Bleaching:** ISPs often zero out (`DSCP 0`) custom internal markings at WAN boundaries—so do not rely on DSCP values surviving across the internet.
- **Covert Channels & Priority Abuse:** Rare malware or exfil tools mark packets as `EF` (`DSCP 46` Voice priority) or encode secret bits inside IP ToS/DSCP fields, which anomalies in Zeek/NetFlow can highlight.

---

## Lab 50.1: Diagnose CGNAT & SD-WAN Asymmetric Path / MTU Clues

```bash
# 1. Check if host sits behind CGNAT (RFC 6598: 100.64.0.0/10) using traceroute
traceroute -n 8.8.8.8 | grep -E "100\.(6[4-9]|[7-9][0-9]|1[01][0-9]|12[0-7])\."

# 2. Extract 5-tuple + timestamp from PCAP for CGNAT/ISP abuse escalation
tshark -r attack.pcap -Y "tcp.flags.syn == 1 && tcp.flags.ack == 0" -T fields -e frame.time_utc -e ip.src -e tcp.srcport -e ip.dst -e tcp.dstport | head -n 20

# 3. Inspect DSCP values in NetFlow/PCAP to catch unusual marking
tshark -r wan.pcap -T fields -e ip.src -e ip.dst -e ip.dsfield.dscp | sort | uniq -c | sort -nr
```

---

## Common Mistakes

1. Blocking or attributing a user solely by public IP when the source is a mobile/ISP CGNAT IP without collecting the **source port** and **UTC timestamp**.
2. Assuming branch SD-WAN traffic passes through HQ firewalls when Direct Internet Access (DIA) local breakout is enabled.
3. Ignoring VRF `Route Target` leaks during multi-tenant or segmented network audits.

---

## Chapter 50 Summary

- PAP exposes cleartext credentials; MPLS VRFs use Route Targets (`RT`) where misconfigurations cause cross-zone route leaks.
- SD-WAN DIA local breakout creates major SOC blind spots unless paired with cloud SASE/SSE logging.
- CGNAT (`100.64.0.0/10`) shares one public IPv4 across many users via port-block allocation—requiring **Public IP + Source Port + UTC Time** for attribution.

> **SAMJHO (Hinglish)**
> CGNAT ka golden formula rat lo: `100.64.0.0/10` dikhe ya mobile carrier IP aaye, to sirf IP se culprit nahi milega — log mein **Source Port + Exact UTC Timestamp** chahiye hi chahiye! Aur SD-WAN mein branch local breakout (DIA) ka matlab hai HQ firewall bypass, isliye branch logs alag se SIEM mein laana zaroori hai.

---

## Chapter 50 Questions

### Section A: Multiple Choice
1. Which address block is reserved by RFC 6598 for Carrier-Grade NAT (CGNAT)?
   A. `192.168.0.0/16`
   B. `100.64.0.0/10`
   C. `172.16.0.0/12`
   D. `169.254.0.0/16`
2. To request subscriber attribution from an ISP operating CGNAT, which two details are mandatory alongside the public IP?
   A. MAC address and TTL
   B. Translated source port and exact UTC timestamp
   C. DNS server IP and hostname
   D. VLAN ID and DSCP value
3. Why does SD-WAN Direct Internet Access (DIA) reduce SOC visibility if no SSE/cloud proxy is deployed?
   A. It encrypts all local LAN ARP frames
   B. Branch web traffic exits directly to the internet locally instead of passing through HQ perimeter IDS/proxy sensors
   C. It converts all TCP traffic to ICMP
   D. It disables DHCP on branch endpoints

### Section B: Short Answer
1. What is the security impact of an MPLS VRF route leak?
2. Why does `X-Authenticating` over PPP PAP pose a severe threat compared to CHAP?

### Section C: Scenario
1. Your SIEM correlates an attacker IP `203.0.113.55` hitting your VPN portal, and an HR manager happened to travel using mobile tethering that same day on `203.0.113.55`. How do you confirm whether the HR manager was compromised or just sharing CGNAT?

### Section D: Practical
1. Write a `tshark` command that prints the UTC time and full 5-tuple (`src_ip`, `src_port`, `dst_ip`, `dst_port`, `proto`) of all outbound SYN packets in `edge.pcap`.

### Answer Key
- **Section A:** 1-B, 2-B, 3-B
- **Section B:** (1) Routes from an untrusted or guest VRF become reachable inside a sensitive/production VRF, bypassing intended isolation. (2) PAP sends usernames and passwords in cleartext over the link.
- **Section C:** Compare the exact translated source ports and UTC timestamps of the VPN portal auth failures against the HR manager's legitimate session logs (`Event ID 4624` / VPN gateway logs) and endpoint telemetry. Different source port ranges at the same timestamp indicate separate CGNAT subscribers.
- **Section D:** `tshark -r edge.pcap -Y "tcp.flags.syn == 1 && tcp.flags.ack == 0" -T fields -e frame.time_utc -e ip.src -e tcp.srcport -e ip.dst -e tcp.dstport`

---

# Chapter 51: High Availability Failover (VRRP/HSRP), ECMP and Network Blind Spots

Modules 56–58 (SOC/IR Filtered)  |  Index topics P3-085 to P3-111

### Chapter Overview

Enterprise gateways and core links use First-Hop Redundancy Protocols (FHRP: VRRP, HSRP, GLBP) and Equal-Cost Multi-Path (ECMP) routing so a single device or link failure never takes down the network. However, FHRP protocols are prime targets for insider gateway hijacking, failover events trigger **gratuitous ARP** storms that mimic ARP poisoning alerts, and ECMP hash splitting causes **asymmetric routing** that blinds stateful firewalls and single-link IDS/SPAN sensors.

After this chapter you will be able to:

- Compare VRRP, HSRP, and GLBP roles, virtual IPs/MACs, multicast groups, and priority preemption.
- Distinguish legitimate FHRP **gratuitous ARP** failover events from malicious ARP spoofing attacks.
- Explain FHRP spoofing / rogue Master election attacks and verify authentication / port-level mitigations.
- Explain **ECMP 5-tuple hashing**, why asymmetric paths break stateful NIDS/IPS inspection, and how to deploy TAP aggregation.
- Identify **IGMP snooping** failures and multicast amplification / unauthorized group-join security risks.

Prerequisites: Chapters 12 (ARP and ICMP), 20 (Dynamic Routing), and 44 (Stateful Firewalls).

---

## 51.1 First-Hop Redundancy Protocols: VRRP, HSRP and GLBP (P3-085 to P3-093)

Endpoints only point to one default gateway IP. FHRP lets two or more routers share a **Virtual IP (VIP)** and **Virtual MAC (VMAC)** so if the Active/Master router dies, the Standby/Backup takes over seamlessly.

| Feature | HSRP (Cisco) | VRRP (RFC 5798 Standard) | GLBP (Cisco) |
| :--- | :--- | :--- | :--- |
| **Multicast Address** | `224.0.0.2` (v1) / `224.0.0.102` (v2) | `224.0.0.18` (IP Proto `112`) | `224.0.0.102` (UDP 3222) |
| **Virtual MAC Pattern** | `0000.0c07.acXX` (v1) / `0000.0c9f.fXXX` (v2) | `0000.5e00.01XX` | `0007.b400.XXYY` |
| **Load Sharing** | Active/Standby per group | Master/Backup per VRID | **Active-Active** (AVG + up to 4 AVFs) |
| **Default Priority** | `100` (higher wins) | `100` (higher wins, `255` = IP owner) | `100` |

### SOC & Security Implications of FHRP

1. **Gratuitous ARP (GARP) Failover vs ARP Spoofing:**
   - When a Standby/Backup router takes over the VIP, it broadcasts a **Gratuitous ARP** claiming the VIP with the **Virtual MAC** (e.g., `00:00:5e:00:01:0a`) so switches update their CAM tables instantly.
   - *Triage Rule:* If an IDS fires an "ARP IP-to-MAC flip" alert on the default gateway, check if the new MAC belongs to a known **FHRP Virtual MAC OUI** (`00:00:5e:00:01:xx` or `00:00:0c:07:ac:xx`) or a real host NIC! A flip to a host NIC MAC means ARP spoofing; a brief VRRP/HSRP transition accompanied by switch port-down logs means legitimate failover.
2. **Rogue FHRP Hijacking (MITM Attack):**
   - If an attacker on the user VLAN sends spoofed HSRP/VRRP packets with **Priority 255**, switches and routers elect the attacker as the new Active/Master gateway—capturing **all** outbound traffic from the subnet!
   - *Defence:* Filter VRRP/HSRP/GLBP traffic on untrusted access switchports (VACL / port ACL blocking `224.0.0.18`, `224.0.0.2`, `224.0.0.102`), enable **MD5/HMAC authentication** (HSRP/VRRP), and disable unnecessary preemption delays.
3. **Split-Brain:** If the hello link between Active and Standby breaks, *both* routers think they are Active—causing flapping MAC addresses in switch CAM tables and intermittent packet loss.

> **SAMJHO (Hinglish)**
> VRRP/HSRP failover jab hota hai to backup router pure LAN par ek **Gratuitous ARP** bhejta hai jisse switch ko pata chale ki gateway ab naye port par hai — kabhi-kabhi SOC tool isko ARP Spoofing alert samajh leta hai! Farq kaise pakdoge? Agar naya MAC `00:00:5e:00:01:xx` (VRRP) ya `00:00:0c:07:ac:xx` (HSRP) virtual MAC hai to failover hai; agar kisi random laptop ka MAC hai to pakka MITM attack hai!

---

## 51.2 ECMP Load Sharing and Asymmetric Sensor Blind Spots (P3-094 to P3-102)

**Equal-Cost Multi-Path (ECMP)** forwards traffic across multiple identical-cost links simultaneously using a hash of the packet headers.

### How ECMP Hashing Breaks SOC Visibility

- **5-Tuple Hash (`Src IP, Dst IP, Src Port, Dst Port, Protocol`):** Keeps all packets of a single forward flow on one link so TCP segments stay in order.
- **Per-Packet Load Balancing (Dangerous):** Sends Packet 1 via Link A and Packet 2 via Link B -> causes severe TCP out-of-order retransmissions and breaks security appliances.
- **Asymmetric Routing Blind Spots (Critical SOC Issue):**
  - Imagine outbound `SYN` and `HTTP GET` leave via **Core Link 1**, while the server's `SYN-ACK` and `HTTP 200 OK` return via **Core Link 2**.
  - If your **Suricata/Zeek IDS** only taps Link 1, it sees *half* the TCP handshake (`SYN` with no `SYN-ACK`)! Stateful stream reassembly fails, Zeek marks sessions `S0` or `SH` instead of `SF`, and **Suricata signatures checking server responses (`flow:established,from_server`) silently fail to trigger!**
- **Fix:** Use a **Network Packet Broker (NPB)** or **Aggregation TAP** combining both Link 1 and Link 2 into one mirrored feed before feeding Zeek/Suricata, or enable **symmetric ECMP hashing** (`src+dst` symmetric hash).

```bash
# Inspect Linux kernel ECMP multipath routes and check symmetric path behavior
ip route show   # Look for "nexthop via ... weight 1" lines

# Verify in Wireshark/tshark whether a capture suffers asymmetric missing return traffic
tshark -r core_tap.pcap -q -z conv,tcp | head -n 20
```

---

## 51.3 Multicast Security & IGMP Snooping Risks (P3-103 to P3-111)

Multicast delivers one stream to many receivers (`224.0.0.0/4` Class D in IPv4, `ff00::/8` in IPv6) via **IGMP** membership reports and **PIM-SM** Rendezvous Points (RPs).

- **Without IGMP Snooping:** A switch floods multicast packets out **every port** like broadcast traffic—leaking video/telemetry streams to unauthorized hosts and exhausting link bandwidth.
- **Unauthorized Group Joins & Amplification:** Without multicast ACLs (`ip igmp access-group`) or router boundary filters, a rogue host can join sensitive internal multicast streams or flood IGMP Membership Reports to exhaust switch/router multicast state tables (`(*,G)` / `(S,G)` entries).
- **Reverse-Path Forwarding (RPF) Check:** Multicast routers check that incoming multicast packets arrive on the interface leading *back* to the source—stopping multicast routing loops and spoofed-source multicast injections.

---

## Lab 51.1: Detect FHRP Hijacking & Asymmetric ECMP Captures

```bash
# 1. Sniff/inspect VRRP or HSRP packets in a LAN PCAP (check priority & source IP!)
tshark -r lan.pcap -Y "vrrp || hsrp" -T fields -e frame.time -e eth.src -e ip.src -e vrrp.prio -e hsrp.priority -e hsrp.state

# 2. Detect half-seen asymmetric TCP flows (one-sided bytes/packets) in PCAP
tshark -r span_tap.pcap -q -z io,phs
tshark -r span_tap.pcap -Y "tcp.flags.syn == 1" -T fields -e ip.src -e ip.dst -e tcp.flags.ack | sort | uniq -c
```

---

## Common Mistakes

1. Placing a Zeek/Suricata SPAN sensor on only one of two ECMP uplinks and wondering why half the alerts never fire.
2. Leaving VRRP/HSRP unfiltered on user access ports without authentication, allowing any workstation to run `yersinia` / Scapy and hijack the default gateway.
3. Confusing legitimate VRRP/HSRP virtual MAC flaps during switch maintenance with malicious ARP spoofing.

---

## Chapter 51 Summary

- FHRP (HSRP/VRRP/GLBP) uses virtual MACs and multicast hellos; untrusted user ports must block FHRP frames to stop gateway hijacking.
- ECMP 5-tuple hashing balances flows across links, but asymmetric return paths blind single-link IDS/Zeek sensors unless TAPs aggregate all parallel links.
- IGMP snooping prevents switch-wide multicast flooding, while multicast ACLs and RPF block rogue stream subscriptions.

> **SAMJHO (Hinglish)**
> ECMP aur FHRP dono networking mein resilience dete hain, par SOC ko do tricks yaad rakhni chahiye: (1) Agar sensor ko sirf jaane wala traffic dikhe aur aane wala dusre link se chala jaye (asymmetric routing), to IDS andha ho jaata hai — hamesha dono links ka aggregated TAP lo! (2) Access ports par VRRP/HSRP block hona chahiye warna attacker khud gateway ban baith-ta hai.

---

## Chapter 51 Questions

### Section A: Multiple Choice
1. A Suricata sensor monitoring only one link of a dual-link ECMP core sees client `SYN` packets but almost never sees server `SYN-ACK` packets. What is the consequence?
   A. Bandwidth doubles automatically
   B. Stateful rules matching `flow:established` and server-response payloads fail to trigger (blind spot)
   C. ARP requests stop working
   D. DNS switches to TCP
2. How can an attacker on an access VLAN hijack the default gateway using HSRP or VRRP?
   A. Sending ICMP Echo Requests with TTL=1
   B. Sending forged VRRP/HSRP hellos with Priority 255 to win Active/Master election
   C. Changing their own IP to `127.0.0.1`
   D. Disabling IGMP snooping
3. Which virtual MAC prefix identifies a standard VRRP router rather than a normal host NIC?
   A. `00:50:56:xx:xx:xx`
   B. `00:00:5e:00:01:xx`
   C. `ff:ff:ff:ff:ff:ff`
   D. `33:33:00:00:00:01`

### Section B: Short Answer
1. Why is per-packet ECMP load balancing discouraged compared to 5-tuple hash-based ECMP?
2. What happens on a Layer 2 switch if IGMP snooping is disabled while multicast traffic is active?

### Section C: Scenario
1. Your SIEM fires an ARP Gateway MAC Change alert at 03:12 UTC. The gateway IP `10.10.1.1` changed from `00:00:5e:00:01:0a`... wait: `10.10.1.1` flipped from `00:00:5e:00:01:0a` to `a4:5e:60:19:bb:02`. Is this an authorized VRRP failover or ARP spoofing? Explain why.

### Section D: Practical
1. Write a `tshark` command to extract source IP, source MAC, and VRRP priority from `capture.pcap` to check for a rogue Master election.

### Answer Key
- **Section A:** 1-B, 2-B, 3-B
- **Section B:** (1) Per-packet balancing sends consecutive packets of the same TCP flow down different paths with different latencies, causing severe packet reordering and TCP performance collapse. (2) The switch treats multicast frames like unknown broadcast and floods them out every port in the VLAN.
- **Section C:** **ARP Spoofing!** In a genuine VRRP failover, both Master and Backup routers share the exact same Virtual MAC (`00:00:5e:00:01:0a`). A flip to a vendor NIC MAC (`a4:5e:60:...`) proves an endpoint is impersonating the gateway.
- **Section D:** `tshark -r capture.pcap -Y "vrrp" -T fields -e frame.time -e eth.src -e ip.src -e vrrp.prio`

---

# Chapter 52: Tunneling Protocols (GRE, IP-in-IP, L2TP) and VXLAN/EVPN Overlays

Modules 59–61 (SOC/IR Filtered)  |  Index topics P3-112 to P3-139

### Chapter Overview

Attackers love tunnels because wrapping one packet inside another hides the real internal IP addresses, ports, and payloads from naive perimeter firewalls. Defenders and cloud data centers also rely on tunnels and overlays—especially **GRE**, **IP-in-IP**, **L2TP**, and **VXLAN/EVPN** inside Spine-Leaf fabrics. If a SOC analyst does not inspect both outer *and* inner headers (or understand tunnel MTU black holes), covert exfiltration channels and East-West lateral movement inside data center overlays remain invisible.

After this chapter you will be able to:

- Explain outer vs inner packet encapsulation across GRE (IP Proto `47`), IP-in-IP (Proto `4`), 6in4 (Proto `41`), and L2TP (UDP `1701`).
- Detect unencrypted plaintext tunnels (`GRE` without IPsec, `L2TP` without IPsec, rogue `6in4` bypassing IPv4 firewalls).
- Troubleshoot tunnel **MTU overhead** and **PMTU black holes** (`DF` bit + blocked ICMP Fragmentation Needed).
- Explain **VXLAN** (`UDP 4789`, 24-bit VNI, VTEP) and **EVPN** (`MP-BGP` Type 2/3/5 routes) in Spine-Leaf data center fabrics.
- Spot security risks inside VXLAN/EVPN overlays (VNI/Route-Target leakage, East-West firewall blind spots, inner spoofed MACs).

Prerequisites: Chapters 13 (MTU/MSS), 45 (IPsec VPN), and 46 (Segmentation).

---

## 52.1 Encapsulation Tunnels: GRE, IP-in-IP, L2TP and 6in4 (P3-112 to P3-120)

Every tunnel takes an **inner packet** (original payload) and wraps it inside an **outer IP header** (+ optional tunnel header) so underlay routers forward it toward the remote tunnel endpoint.

| Protocol | Outer Transport / ID | Header Overhead | Encryption Built-In? | SOC / IR Risk |
| :--- | :--- | :--- | :--- | :--- |
| **GRE** | IP Protocol **`47`** | 24 bytes (20 IP + 4 GRE) | **No** (plaintext unless GRE over IPsec!) | Plaintext credentials, unauthorized GRE exfil tunnel |
| **IP-in-IP** | IP Protocol **`4`** (or `41` for IPv6-in-IPv4) | 20 bytes | **No** | **`6in4` (Proto 41) bypasses IPv4-only firewall rules** |
| **L2TP (v2/v3)** | **UDP `1701`** (or IP Proto `115`) | ~32+ bytes | **No** (must run over IPsec!) | Rogue L2TP server/client bypassing policy |

> **SECURITY LINK — Rogue Protocol 41 (`6in4`) & GRE Tunnel Bypass:**
> Many organizations carefully filter IPv4 outbound traffic on TCP/UDP, yet forget to block **IP Protocol 4 (`IP-in-IP`)**, **Protocol 41 (`6in4`)**, and **Protocol 47 (`GRE`)**. Attackers wrap forbidden traffic or IPv6 scans inside Protocol 41/47 packets to sneak past IPv4 firewall ACLs!

### Tunnel MTU & PMTU Black Holes (P3-118)

Because outer headers consume 24–60+ bytes inside a standard 1500-byte Ethernet frame, inner packets larger than ~1400 bytes either fragment (slow) or get silently dropped when `DF=1` (Don't Fragment) and ICMP Type 3 Code 4 ("Fragmentation Needed") is blocked by firewalls—creating a **PMTU Black Hole** (ping works, small SSH works, large HTTPS/SCP stalls).
- *Fix:* Clamp **TCP MSS** (e.g., `1360`–`1400` bytes) on tunnel interfaces and permit ICMP `Fragmentation Needed` / IPv6 `Packet Too Big`.

---

## 52.2 Overlay Networks: VXLAN, EVPN & Spine-Leaf Fabrics (P3-121 to P3-139)

Modern data centers and cloud providers use **Spine-Leaf (Clos)** topologies: every Leaf switch connects to every Spine switch (non-blocking, deterministic hop count, ECMP everywhere), replacing Spanning Tree. On top of this IP **Underlay**, they run **VXLAN + EVPN Overlays** to stretch multi-tenant Layer 2/Layer 3 segments anywhere across racks.

### VXLAN Packet Anatomy (Wire Level)

```text
[ Outer Ethernet ] [ Outer IP (Underlay VTEPs) ] [ UDP Dst: 4789 ] [ VXLAN Header (24-bit VNI) ] [ Inner Ethernet + Inner IP + Payload ]
```

- **VTEP (VXLAN Tunnel Endpoint):** Leaf switch or hypervisor vSwitch that encapsulates/decapsulates frames.
- **VNI (24-bit VXLAN Network Identifier):** Scales up to **16 million** isolated tenant segments (solving VLAN's 4,094 limit).
- **EVPN Control Plane (`MP-BGP`):** Instead of noisy flood-and-learn ARP broadcasts across the fabric, EVPN advertises **MAC/IP reachability (`Type 2`)** and **IP prefixes (`Type 5`)** over BGP and suppresses ARP/ND flooding.

### SOC & IR Visibility Challenges in Overlays

1. **Underlay-Only Sensors Miss East-West Attacks:** A packet capture on a Spine switch sees `Src=VTEP1 -> Dst=VTEP2, UDP 4789`. Unless your Wireshark/Zeek/IDS **decapsulates UDP 4789 VXLAN**, all lateral movement looks like generic switch-to-switch UDP!
2. **VNI / Route-Target Leakage:** Misconfigured `VNI-to-VLAN` or EVPN Route Targets can accidentally bridge Tenant A into Tenant B or expose a Management VRF to a DMZ VRF.
3. **Overlay Firewall Placement:** East-West microsegmentation requires firewalls or virtual distributed firewalls inside/at the VTEP boundary—perimeter north-south firewalls never see VTEP-to-VTEP lateral movement.

> **SAMJHO (Hinglish)**
> Modern data center aur cloud mein **VXLAN (UDP port 4789)** ek "packet ke andar packet" wala container hota hai: bahar sirf do switch IPs (VTEP) dikhte hain, asli attacker ka inner IP aur MAC andar band hota hai! Agar tumhara Zeek ya Wireshark VXLAN unwrap nahi kar raha, to tumhe East-West lateral movement dikhega hi nahi.

---

## Lab 52.1: Inspect Encapsulated Tunnels & VXLAN in `tshark`

```bash
# 1. Hunt for unexpected GRE (proto 47), IP-in-IP (proto 4), or 6in4 (proto 41) tunnels in perimeter PCAP
tshark -r perimeter.pcap -Y "ip.proto == 47 || ip.proto == 4 || ip.proto == 41 || udp.port == 1701" -T fields -e frame.time -e ip.src -e ip.dst -e ip.proto

# 2. Inspect VXLAN (UDP 4789) inner tenant IPs & VNI values
tshark -r dc_fabric.pcap -Y "vxlan" -T fields -e ip.src -e ip.dst -e vxlan.vni -e eth.src -e tcp.dstport | head -n 25

# 3. Check PMTU black hole symptoms (ICMP Type 3 Code 4 Fragmentation Needed)
tshark -r vpn_link.pcap -Y "icmp.type == 3 && icmp.code == 4" -T fields -e frame.time -e ip.src -e ip.dst -e icmp.mtu
```

---

## Common Mistakes

1. Assuming GRE or L2TP encrypts traffic automatically — **neither provides encryption without IPsec**.
2. Blocking all ICMP at perimeter/tunnel firewalls and inadvertently creating **PMTU black holes** that break VPN TLS transfers.
3. Deploying IDS sensors on a Spine-Leaf fabric without enabling VXLAN (`UDP 4789`) inner-frame decoding.

---

## Chapter 52 Summary

- GRE (`proto 47`), IP-in-IP (`proto 4`), 6in4 (`proto 41`), and L2TP (`UDP 1701`) wrap inner traffic inside outer headers; unfiltered non-TCP/UDP IP protocols are common firewall bypass channels.
- Tunnel encapsulation lowers effective MTU—requiring TCP MSS clamping and permitting ICMP Fragmentation Needed.
- VXLAN (`UDP 4789`, 24-bit VNI) + EVPN (`MP-BGP`) power Spine-Leaf overlays; SOC tools must decapsulate VXLAN to inspect East-West tenant traffic.

> **SAMJHO (Hinglish)**
> Tunnel protocols (GRE proto 47, 6in4 proto 41, L2TP UDP 1701) bina IPsec ke bilkul plaintext hote hain — aur agar firewall par proto 4/41/47 open reh gaya to attacker usi mein traffic chhupa kar nikal sakta hai! Data center mein VXLAN UDP 4789 ke andar inner packet dekhna zaroori hai.

---

## Chapter 52 Questions

### Section A: Multiple Choice
1. Which protocol provides encryption by default when configured alone?
   A. GRE
   B. L2TPv2
   C. IP-in-IP (Proto 4)
   D. None of the above — all three require IPsec for confidentiality
2. On a Spine-Leaf data center capture, what default UDP destination port carries encapsulated VXLAN tenant frames?
   A. UDP 1701
   B. UDP 4789
   C. UDP 500
   D. UDP 5353
3. Why can an attacker sneak IPv6 C2 traffic past an IPv4-only firewall that fails to filter IP protocol numbers?
   A. Using ARP over GRE
   B. Encapsulating IPv6 packets inside IPv4 **6in4 (IP Protocol 41)**
   C. Changing TCP window size to zero
   D. Setting DSCP to 46

### Section B: Short Answer
1. Explain what causes a PMTU Black Hole inside a GRE/IPsec tunnel and how TCP MSS clamping fixes it.
2. What is the difference between Underlay and Overlay in a VXLAN/EVPN fabric?

### Section C: Scenario
1. Your perimeter firewall shows heavy outbound traffic using IP Protocol `47` from an internal Linux build server to an unknown VPS in another country. What is happening, and what immediate checks should you run?

### Section D: Practical
1. Write a `tshark` display filter to extract all VXLAN VNI identifiers and outer/inner endpoints from `fabric.pcap`.

### Answer Key
- **Section A:** 1-D, 2-B, 3-B
- **Section B:** (1) Outer tunnel headers shrink effective MTU; if `DF=1` packets exceed tunnel MTU and firewalls drop ICMP Type 3 Code 4 ("Fragmentation Needed"), large payloads silently drop. Lowering TCP MSS forces endpoints to send smaller segments that fit without fragmentation. (2) Underlay is the physical routed IP network between VTEPs; Overlay is the virtual L2/L3 tenant network encapsulated inside VXLAN over that underlay.
- **Section C:** IP Protocol 47 is GRE—likely an unauthorized plaintext GRE tunnel used for C2/exfiltration or unapproved VPN bridging. Check `ip tunnel show` / `ss` / running processes on the build server, capture packets to see if inner frames are unencrypted, block Proto 47 egress, and isolate if compromised.
- **Section D:** `tshark -r fabric.pcap -Y "vxlan" -T fields -e vxlan.vni -e ip.src -e ip.dst`

---

# Chapter 53: Cloud Networking (VPCs, Security Groups, NACLs and Flow Logs)

Module 62  |  Index topics P3-140 to P3-148

### Chapter Overview

Enterprise workloads live in AWS VPCs, Azure VNets, and GCP VPCs. Attackers exploit misconfigured Security Groups (`0.0.0.0/0` on SSH/RDP/databases), SSRF targeting the **cloud metadata endpoint (`169.254.169.254`)**, and unmonitored VPC peering routes. To investigate cloud incidents effectively, a SOC analyst must distinguish **stateful Security Groups** from **stateless Network ACLs**, understand public vs private subnets, and hunt inside **VPC Flow Logs** and packet mirroring telemetry.

After this chapter you will be able to:

- Map cloud VPC components: Regions, Availability Zones, Subnets (Public vs Private vs Isolated), Route Tables, IGW, and NAT Gateway.
- Contrast **Stateful Security Groups (SGs)** vs **Stateless Network ACLs (NACLs)** and spot overly permissive rules.
- Explain **PrivateLink / VPC Endpoints**, **VPC Peering** (non-transitive!), and **Transit Gateway** hub-and-spoke architectures.
- Investigate cloud DNS (`Route 53 Private Hosted Zones`, split-horizon) and **Instance Metadata Service (`169.254.169.254` IMDSv1 vs IMDSv2)**.
- Analyze **VPC Flow Logs** (`ACCEPT`/`REJECT` records, port scans, exfiltration spikes) and IAM network change logs (CloudTrail).

Prerequisites: Chapters 42 (NAT/PAT), 43 (ACLs), and 44 (Stateful vs Stateless Firewalls).

---

## 53.1 VPC Architecture, Subnets & Route Tables (P3-140 to P3-142)

A **VPC (Virtual Private Cloud)** / **VNet** is a software-defined private network inside a cloud region spanning multiple **Availability Zones (AZs)**.

| Subnet Type | Route Table `0.0.0.0/0` Target | Exposure & SOC Rule |
| :--- | :--- | :--- |
| **Public Subnet** | **Internet Gateway (IGW)** | Only Load Balancers / Bastions / NAT Gateways belong here; never put DBs here |
| **Private Subnet** | **NAT Gateway** (or Transit Gateway) | Outbound patching/APIs allowed, **zero direct inbound from internet** |
| **Isolated Subnet** | Local VPC CIDR only (no IGW, no NAT) | Databases & PCI/PII vaults; prevents external C2 callbacks completely |

*Note:* Cloud providers reserve the first 4 and last 1 IP addresses in every subnet CIDR (e.g., AWS `.0` network, `.1` VPC router, `.2` VPC DNS resolver, `.3` reserved, `.255` broadcast).

---

## 53.2 Stateful Security Groups vs Stateless NACLs (P3-143)

This comparison is **guaranteed** in almost every cloud & SOC L2 interview:

| Property | Security Group (SG) | Network ACL (NACL) |
| :--- | :--- | :--- |
| **Scope** | Attached to **ENI / Instance interface** | Attached to **entire Subnet** |
| **Statefulness** | **Stateful** (return traffic auto-allowed) | **Stateless** (must explicitly allow ephemeral return ports `1024–65535`!) |
| **Rule Types** | **Allow rules only** (no explicit Deny!) | **Allow AND Deny rules** (processed in rule-number order `100, 200...`) |
| **Evaluation** | All attached SGs evaluated together | Stops at first matching numbered rule |
| **SOC IR Use** | Quarantine an instance by swapping SG to an empty "Isolation SG" | **Emergency block** of an attacker IP/CIDR across an entire subnet using explicit `DENY` rule #1 |

> **SAMJHO (Hinglish)**
> Security Group aur NACL ka farq interview mein 100% poochha jaata hai: **SG stateful hai aur instance level par lagta hai, isme sirf ALLOW hota hai DENY nahi** — isliye kisi ek attacker IP ko emergency block karne ke liye **Stateless NACL (subnet level)** mein lower-number `DENY` rule dalna padta hai! Aur NACL stateless hai to return ephemeral ports (`1024-65535`) outbound/inbound allow karna mat bhoolna warna response ruk jayega.

---

## 53.3 Cloud Endpoints, Peering, Metadata (`169.254.169.254`) & DNS (P3-144 to P3-146)

- **VPC Peering vs Transit Gateway:** VPC Peering connects two VPCs directly and is **non-transitive** (if A peers with B and B peers with C, A cannot reach C). **Transit Gateway (TGW)** acts as a central hub allowing transitive routing and centralized firewall inspection.
- **PrivateLink / VPC Endpoints:** Routes traffic to S3, DynamoDB, or SaaS APIs over the cloud provider's private backbone instead of traversing the public internet—blocking data exfiltration to external S3 buckets via **VPC Endpoint Policies**.
- **Instance Metadata Service (`169.254.169.254`):** Cloud VMs fetch temporary IAM role credentials from link-local IP `169.254.169.254`.
  - *SSRF Attack Risk:* If a web server has an SSRF flaw, attackers query `http://169.254.169.254/latest/meta-data/iam/security-credentials/` to steal IAM keys! **IMDSv2** mitigates simple SSRF by requiring an HTTP `PUT` session token with `X-aws-ec2-metadata-token` header and TTL=1 hop limit.

---

## 53.4 Cloud Telemetry: VPC Flow Logs & Control-Plane Audit (P3-147, P3-148)

**VPC Flow Logs** capture IP/5-tuple metadata (`srcaddr`, `dstaddr`, `srcport`, `dstport`, `protocol`, `packets`, `bytes`, `action`) at the ENI, subnet, or VPC level—**without payload**.

```text
version account-id interface-id srcaddr dstaddr srcport dstport protocol packets bytes start end action log-status
2 123456789012 eni-0a1b2c3d 198.51.100.77 10.0.1.25 54122 22 6 14 840 1700000100 1700000160 REJECT OK
2 123456789012 eni-0a1b2c3d 10.0.1.25 198.51.100.99 49152 443 6 4200 6150000 1700000200 1700000260 ACCEPT OK
```

### What SOC Analysts Hunt in Cloud Network Telemetry

1. **High `REJECT` counts on ports `22, 3389, 1433, 5432`:** Recon or brute-force scanning hitting Security Groups/NACLs.
2. **Large outbound `bytes` with `ACCEPT` from Private DB Subnet -> External IP:** Possible data exfiltration through a compromised NAT Gateway or misconfigured route.
3. **IAM / Control-Plane Network Tampering (CloudTrail / Activity Log):** Always correlate Flow Logs with control-plane events like `AuthorizeSecurityGroupIngress` (`0.0.0.0/0` added!), `CreateVpcPeeringConnection`, or `ModifyVpcAttribute` (disabling Flow Logs).
4. **Cloud Traffic Mirroring:** When payload inspection is required during IR, mirror the compromised ENI's traffic to a Suricata/Zeek analysis appliance.

```bash
# Quick AWS CLI SOC triage: find open 0.0.0.0/0 rules & inspect IMDSv2 enforcement
aws ec2 describe-security-groups --query "SecurityGroups[?IpPermissions[?IpRanges[?CidrIp=='0.0.0.0/0']]].[GroupId,GroupName]" --output table
aws ec2 describe-instances --query "Reservations[].Instances[].[InstanceId,MetadataOptions.HttpTokens]" --output table
```

---

## Lab 53.1: Triage VPC Flow Logs for Scanning & Exfiltration

```bash
# Given a standard AWS VPC Flow Log text file (space-separated):
# 1. Top external IPs hitting REJECT on sensitive ports (22, 3389, 3306)
awk '$13=="REJECT" && ($7==22 || $7==3389 || $7==3306) {print $4, $7}' vpc_flow.log | sort | uniq -c | sort -nr | head -n 15

# 2. Top internal hosts transferring > 5 MB outbound (bytes column $10)
awk '$13=="ACCEPT" && $4 ~ /^10\./ && $5 !~ /^10\./ && $10 > 5000000 {print $4, $5, $7, $10}' vpc_flow.log | sort -k4 -nr
```

---

## Common Mistakes

1. Trying to add a `DENY` rule inside a Security Group — Security Groups only support `ALLOW` rules; use Subnet **NACLs** or AWS Network Firewall for explicit IP blocks.
2. Forgetting ephemeral return ports (`1024–65535`) when editing stateless NACL rules, breaking outbound package updates or SSH replies.
3. Leaving IMDSv1 (`HttpTokens=optional`) enabled on internet-facing EC2 instances, letting SSRF steal IAM role tokens.

---

## Chapter 53 Summary

- Isolated subnets have no IGW/NAT routes; Private subnets egress via NAT Gateway; Public subnets host IGW-facing proxies/load balancers.
- Security Groups are **stateful, ENI-level, Allow-only**; NACLs are **stateless, Subnet-level, numbered Allow/Deny**.
- Enforce **IMDSv2** (`169.254.169.254`), monitor **VPC Flow Logs** for `REJECT` scans and high outbound byte `ACCEPT` flows, and alert on CloudTrail `AuthorizeSecurityGroupIngress` changes.

> **SAMJHO (Hinglish)**
> Cloud SOC mein 3 pillars pakke rakho: (1) SG stateful/Allow-only vs NACL stateless/Allow+Deny, (2) `169.254.169.254` par IMDSv2 mandatory warna SSRF se IAM credentials chori hote hain, aur (3) VPC Flow Logs payload nahi dete par port scans (`REJECT`) aur heavy data exfil (`ACCEPT` large bytes) turant dikhate hain!

---

## Chapter 53 Questions

### Section A: Multiple Choice
1. An attacker is scanning an EC2 web server from `203.0.113.88`. Which VPC control lets you immediately add an explicit `DENY` rule for `203.0.113.88/32`?
   A. Security Group
   B. Subnet Network ACL (NACL)
   C. VPC Route Table
   D. IMDSv2
2. Why does an attacker target `http://169.254.169.254/latest/meta-data/` via SSRF?
   A. To reset the VPC CIDR block
   B. To steal temporary IAM Role credentials assigned to the compute instance
   C. To enable VPC Flow Logs
   D. To convert a Private subnet into Public
3. VPC A peers with VPC B, and VPC B peers with VPC C. Can a host in VPC A route directly to VPC C over those two peering links?
   A. Yes, VPC peering is always transitive
   B. No, VPC peering is non-transitive; Transit Gateway or explicit peering between A and C is required
   C. Only over UDP port 53
   D. Only if NACLs are disabled

### Section B: Short Answer
1. How can a SOC analyst isolate a compromised cloud VM using Security Groups without shutting it down (preserving volatile memory)?
2. Why do VPC Flow Logs show connections as `ACCEPT` even when the OS process inside the instance is stopped?

### Section C: Scenario
1. Flow logs show an internal Private Subnet database (`10.0.2.50`) sending `680 MB` over TCP port `443` to `198.51.100.14` (`ACCEPT OK`) via the NAT Gateway. Five minutes earlier, CloudTrail recorded `ModifySecurityGroupRules`. Outline your triage steps.

### Section D: Practical
1. Write an `awk` one-liner on a space-delimited VPC Flow Log to list the top 10 external source IPs receiving `REJECT` on TCP/UDP ports.

### Answer Key
- **Section A:** 1-B, 2-B, 3-B
- **Section B:** (1) Replace the VM's attached Security Groups with a Quarantine SG that has **zero** inbound and **zero** outbound allow rules (optionally allowing only the DFIR jumpbox IP). (2) Flow logs record VPC/ENI hypervisor policy acceptance (`ACCEPT`), not whether the guest OS application socket accepted or rejected (`RST`) the connection.
- **Section C:** Check CloudTrail for who modified the SG/route rules; resolve `198.51.100.14` threat intel/ASN; inspect NAT Gateway / DNS query logs from `10.0.2.50`; inspect the database host for rootkits/reverse shells/data staging archives; isolate the ENI using a quarantine SG and snapshot EBS + memory before terminating.
- **Section D:** `awk '$13=="REJECT" {print $4}' vpc_flow.log | sort | uniq -c | sort -nr | head -n 10`

---

# Chapter 54: Virtual Switches, VM Networking and Hybrid Cloud Connectivity

Modules 63 & 65 (SOC/IR Filtered)  |  Index topics P3-149 to P3-157, P3-168 to P3-176

### Chapter Overview

Corporate servers and SOC sandboxes run inside hypervisors (VMware ESXi, Hyper-V, KVM, VirtualBox), while enterprises link their on-premises data centers to cloud VPCs through **Hybrid VPNs** and dedicated circuits (Direct Connect / ExpressRoute). Hypervisor vSwitch settings—like **Promiscuous Mode** or **Forged Transmits**—directly affect whether a rogue VM can sniff neighbor VMs or spoof MACs, while hybrid routing misconfigurations can leak internal DNS and route private prefixes unexpectedly.

After this chapter you will be able to:

- Differentiate **Bridged**, **NAT**, **Host-Only**, and **Isolated Internal** VM network modes and apply safe malware-lab isolation rules.
- Audit virtual switch security policies: **Promiscuous Mode**, **MAC Address Changes**, and **Forged Transmits**.
- Explain hypervisor **Distributed Firewall / East-West microsegmentation** and VM live-migration (`vMotion`) gratuitous ARP behavior.
- Trace **Hybrid Cloud Connectivity**: Site-to-Site IPsec VPN (IKE logs, tunnel interfaces, BGP over VPN) vs AWS Direct Connect / Azure ExpressRoute.
- Troubleshoot Hybrid **split-horizon DNS**, **IPsec MTU (~1400)**, and hybrid **route leaks**.

Prerequisites: Chapters 45 (VPNs/IPsec) and 53 (Cloud VPCs).

---

## 54.1 Hypervisor vSwitches, VM Network Modes & Security Policies (P3-149 to P3-157)

A **Type 1 Hypervisor** (ESXi, KVM, Hyper-V) runs bare-metal; a **Type 2 Hypervisor** (VirtualBox, VMware Workstation) runs on top of a host OS. Both connect **vNICs** to a software **Virtual Switch (vSwitch)** port group.

### VM Network Modes (Lab & Malware Safety)

| VM Mode | Reachability | Safe for Malware Analysis? |
| :--- | :--- | :--- |
| **Bridged** | Sits directly on physical LAN with its own DHCP IP | **NO — CRITICAL RISK:** Malware spreads directly to corporate LAN! |
| **NAT** | Shares host IP via hypervisor NAT | **No** for live malware (allows outbound C2/worm spread) |
| **Host-Only** | Communicates only between guest VMs & host OS | **Caution:** Disable host shared folders/clipboard & host services |
| **Internal / Isolated vSwitch** | VM-to-VM ONLY inside private virtual segment (no host NIC uplink) | **YES — Best practice** for detonating malware or simulating rogue DHCP/ARP attacks |

### Critical vSwitch Security Policies (VMware / Hypervisor Hardening)

| vSwitch Policy | Default / Safe Setting | Security Risk if Set to "Accept" |
| :--- | :--- | :--- |
| **Promiscuous Mode** | **Reject** (Accept only on dedicated IDS collector port!) | Any compromised VM in the port group can sniff **all neighbor VM traffic** on that vSwitch |
| **MAC Address Changes** | **Reject** | Guest VM can alter its MAC to impersonate another VM |
| **Forged Transmits** | **Reject** | Guest VM can inject frames with spoofed source MACs (L2 ARP/MAC spoofing) |

> **SAMJHO (Hinglish)**
> Virtual switch ke 3 golden toggles SOC/Audit mein check hote hain: **Promiscuous Mode, MAC Address Changes, Forged Transmits — teeno REJECT hone chahiye!** Agar Promiscuous Mode galti se "Accept" ho gaya to ek hacked VM usi vSwitch ke saare neighbor servers ka traffic sniff kar sakti hai. Aur malware lab hamesha **Isolated/Internal** switch par chalao, kabhi Bridged par nahi!

---

## 54.2 Hybrid Cloud Connectivity: IPsec VPNs, Direct Connect & DNS (P3-168 to P3-176)

Enterprises connect on-premises networks to cloud VPCs via **Site-to-Site IPsec VPN** (encrypted over internet) or **Dedicated Circuits** (AWS Direct Connect / Azure ExpressRoute — private L2/BGP circuits, *not* encrypted by default unless MACsec or IPsec-over-Direct-Connect is added!).

### Hybrid Security & IR Considerations

1. **Encryption in Transit Caveat:** Dedicated circuits (Direct Connect / ExpressRoute) provide private physical/MPLS paths, **not cryptographic encryption**. Regulated workloads must still enforce TLS or IPsec overlay tunnels over dedicated circuits.
2. **Asymmetric Routing & Firewall Drops (Failover Trap):** If an enterprise runs an active **Direct Connect** plus a backup **IPsec VPN**, outbound traffic leaving via Direct Connect and returning via VPN hits stateful perimeter firewalls asymmetrically and gets **dropped** unless BGP `AS_PATH` prepending / MED / Local Preference enforces symmetric paths!
3. **Hybrid DNS (Split-Horizon & Conditional Forwarding):** On-premises hosts resolve `*.cloud.corp` via inbound cloud DNS resolver endpoints, while cloud VPC workloads resolve `dc01.corp.local` (Active Directory) via outbound resolver forwarding rules. If conditional forwarding breaks, cloud domain-joined servers lose AD/Kerberos authentication.
4. **Hybrid Telemetry:** Correlate **on-premises perimeter firewall logs** (`IKE Phase 1/2 SA state`, BGP prefix changes) with **Cloud VPC Flow Logs** so lateral movement from an on-prem compromised workstation into cloud servers is caught end-to-end.

```bash
# Linux KVM / Libvirt / Bridge inspection during host/VM IR
ip link show type bridge                   # List Linux virtual bridges
bridge link show                           # Show vnet/tap interfaces attached to bridge
sudo tcpdump -i virbr0 -nn -c 20           # Capture guest VM traffic at hypervisor bridge
```

---

## Lab 54.1: Audit Virtual Bridge Isolation & Check IKE/Hybrid VPN Health

```bash
# 1. Verify Linux hypervisor bridge/NAT isolation & forwarding state
brctl show 2>/dev/null || bridge fdb show | head -n 20
sysctl net.ipv4.ip_forward                 # Check if host forwards traffic between VM nets

# 2. Check IPsec StrongSwan/Libreswan tunnel SA status & logs during hybrid IR
sudo ipsec statusall 2>/dev/null || echo "Run on VPN gateway host"
journalctl -u strongswan -n 40 --no-pager 2>/dev/null | grep -iE "IKE|ESP|fail|mismatch"
```

---

## Common Mistakes

1. Running a malware analysis VM in **Bridged** or **NAT** mode instead of an isolated virtual switch with no host uplink.
2. Turning on **Promiscuous Mode: Accept** globally on a production vSwitch instead of isolating the IDS sensor port group.
3. Assuming AWS Direct Connect or Azure ExpressRoute encrypts packets automatically like IPsec VPNs.

---

## Chapter 54 Summary

- Malware labs require **Isolated/Internal** vSwitches; production vSwitches must **Reject** Promiscuous Mode, MAC Changes, and Forged Transmits (except dedicated IDS sensor port groups).
- Hybrid environments combine IPsec Site-to-Site VPNs and dedicated private links (Direct Connect / ExpressRoute); dedicated links need TLS or IPsec overlays for encryption.
- Hybrid IR correlates on-prem firewall/IKE/BGP logs with Cloud Flow Logs while guarding against split-horizon DNS breaks and asymmetric failover drops.

> **SAMJHO (Hinglish)**
> Hybrid setup mein ek bada myth tod lo: **Direct Connect / ExpressRoute private circuit hota hai, encrypted nahi!** Encryption ke liye upar se IPsec ya TLS lagana padta hai. Aur active/backup failover mein asymmetric routing se stateful firewall packets drop kar sakta hai — isliye symmetric BGP routing + on-prem/cloud log correlation zaroori hai.

---

## Chapter 54 Questions

### Section A: Multiple Choice
1. A security engineer puts a newly built virtual IDS appliance onto a shared ESXi vSwitch and enables **Promiscuous Mode: Accept** on the *production server port group* instead of a dedicated monitoring port group. What risk does this introduce?
   A. Traffic stops flowing to the internet
   B. Every compromised VM in that production port group can now sniff neighbor VM traffic
   C. IPv6 stops working
   D. Direct Connect fails over automatically
2. Which VM network mode is safest when detonating live ransomware to inspect its ARP/DNS requests in an offline lab?
   A. Bridged mode
   B. NAT mode
   C. Isolated Internal Virtual Network (with an offline simulated INetSim VM)
   D. Bridged + Shared Clipboard
3. Which statement is TRUE about AWS Direct Connect / Azure ExpressRoute?
   A. They automatically encrypt all traffic with AES-256 IPsec
   B. They provide private dedicated transport, so TLS or IPsec-over-DX is still needed for cryptographic encryption in transit
   C. They replace VPC Security Groups
   D. They eliminate the need for DNS

### Section B: Short Answer
1. Why must hypervisor vSwitches reject **Forged Transmits** and **MAC Address Changes** on standard server port groups?
2. What causes intermittent packet drops when an active Direct Connect fails over asymmetrically with a backup IPsec VPN?

### Section C: Scenario
1. A developer spins up a VirtualBox VM in **Bridged mode** on the corporate Wi-Fi and accidentally installs a vulnerable service + rogue DHCP testing script. Explain the blast radius and how hypervisor controls prevent it.

### Section D: Practical
1. Which Linux commands display active virtual bridge interfaces and inspect attached VM TAP/veth ports?

### Answer Key
- **Section A:** 1-B, 2-C, 3-B
- **Section B:** (1) To prevent a compromised guest VM from spoofing another VM's MAC address (`Forged Transmits`) or hijacking frames via NIC MAC rebinding (`MAC Changes`). (2) Outbound packets exit over one link and return via the other, bypassing stateful firewall session tables on one path so the firewall drops the asymmetric packets.
- **Section C:** Because Bridged mode puts the VM's virtual NIC directly onto the physical corporate VLAN as an independent host, the rogue DHCP server and vulnerable service immediately affect real corporate endpoints. Prevention: enforce 802.1X/NAC + DHCP Snooping on switches and restrict workstation hypervisors to Host-Only/Internal/NAT modes per policy.
- **Section D:** `ip link show type bridge` and `bridge link show` (or `brctl show`).

---

# Chapter 55: Container and Kubernetes Networking Security

Module 64  |  Index topics P3-158 to P3-167

### Chapter Overview

Cloud-native apps run inside Docker containers and Kubernetes (K8s) pods, where traditional perimeter firewalls cannot see pod-to-pod lateral movement. By default, **Kubernetes allows ALL pods in ALL namespaces to talk to each other freely** (`flat network`). During a container compromise, understanding Linux network namespaces, `veth` pairs, Docker bridge vs `host` networking, CNI plugins (`Calico`, `Cilium` eBPF), `CoreDNS`, and **`NetworkPolicy`** isolation is essential for containment.

After this chapter you will be able to:

- Explain container **network namespaces (`netns`)**, `veth` pairs, Linux bridges (`docker0`), and Docker network drivers (`bridge`, `host`, `none`, `macvlan`).
- Trace the Kubernetes network model: Pod IP, Node IP, `ClusterIP`, `NodePort`, `LoadBalancer`, and `kube-proxy` (`iptables`/`IPVS`).
- Understand Container Network Interface (**CNI**) plugins (`Flannel`, `Calico`, `Cilium` eBPF) and why `eBPF` improves observability.
- Inspect **CoreDNS** service discovery (`svc.cluster.local`, `ndots:5`) and **Ingress** TLS/L7 routing boundaries.
- Enforce **Kubernetes `NetworkPolicy`** default-deny rules to stop pod-to-pod lateral movement and C2 egress during IR.

Prerequisites: Chapters 52 (VXLAN Overlays) and 53 (Cloud VPCs).

---

## 55.1 Container Networking Foundations & Docker Drivers (P3-158, P3-159)

A container is not a mini-VM—it is an isolated Linux process using kernel namespaces. For networking, the kernel creates an isolated **network namespace (`netns`)** connected to the host via a virtual Ethernet cable called a **`veth` pair**: one end (`eth0`) sits inside the container, and the other (`vethXXXXX`) plugs into a Linux bridge (`docker0`) on the host.

| Docker Driver | How Traffic Flows | Security / SOC Assessment |
| :--- | :--- | :--- |
| `bridge` (default) | Container connects to `docker0` / custom bridge; outbound NATed via host iptables | Good isolation with user-defined bridges; note `-p 0.0.0.0:8080:80` **bypasses host UFW firewall rules** via `DOCKER` iptables chain! |
| `host` | Container shares the **host's network namespace** directly | **HIGH RISK:** Compromised container sees host loopback `127.0.0.1` services & sniffs host NIC |
| `none` | Loopback `lo` only, zero external networking | Ideal for untrusted offline batch/sandbox jobs |
| `macvlan` / `ipvlan` | Gives container its own MAC/IP directly on physical LAN | Bypasses host-level NAT & local bridge firewall checks |

> **SECURITY LINK — The Docker `UFW` Bypass Trap:**
> Administrators often enable `ufw deny 6379` thinking Redis in a container published with `-p 6379:6379` is protected. **False!** Docker inserts rules directly into `PREROUTING` / `DOCKER` chains in `iptables` *before* UFW's `INPUT` chain, exposing the port to the internet unless bound to `-p 127.0.0.1:6379:6379`!

---

## 55.2 Kubernetes Network Model, CNI & Service Exposure (P3-160 to P3-164)

In Kubernetes, every **Pod** gets its own unique IP address across the cluster:

1. **Pod-to-Pod (No NAT):** Any Pod can reach any other Pod by Pod IP directly across nodes—implemented by the **CNI plugin** (like **Flannel** VXLAN overlay, **Calico** BGP/IPIP, or **Cilium** eBPF).
2. **Services (`ClusterIP`, `NodePort`, `LoadBalancer`):** Pod IPs are ephemeral, so K8s creates a stable virtual IP (`ClusterIP`). **`kube-proxy`** updates node `iptables` or `IPVS` rules (or Cilium eBPF maps) to load-balance traffic to healthy Pods (`EndpointSlice`).
   - *SOC Exposure Check:* `NodePort` opens ports `30000–32767` on **every cluster node**; `LoadBalancer` provisions a public cloud LB!
3. **CoreDNS (`*.cluster.local`) & `ndots:5`:** Pods resolve services like `db.prod.svc.cluster.local` via CoreDNS. Note that external lookups like `evil.com` first query internal suffixes (`evil.com.default.svc.cluster.local`, etc.) due to `ndots:5`, creating extra DNS volume in CoreDNS logs.
4. **Ingress / Gateway API:** Handles Layer 7 HTTP/HTTPS routing and TLS termination at the cluster edge.

> **SAMJHO (Hinglish)**
> Kubernetes ka default rule sabse khatarnak hai: **Cluster ke andar har Pod kisi bhi dusre Pod se bina roke-toke baat kar sakta hai (flat network)!** Agar dev namespace ka ek chhota pod hack ho gaya, to wo seedha prod database pod ko scan kar sakta hai — jab tak tum **`NetworkPolicy`** se default-deny na lagao!

---

## 55.3 Containing Lateral Movement with `NetworkPolicy` & eBPF (P3-165 to P3-167)

By default, Kubernetes has **zero** pod firewalling. Applying a `NetworkPolicy` restricts Ingress (inbound) and Egress (outbound) at the CNI layer (`Calico` or `Cilium`; note basic Flannel does *not* enforce `NetworkPolicy`!).

```yaml
# SOC IR Containment: Default-Deny ALL Ingress & Egress in 'payments' namespace (except CoreDNS UDP 53)
apiVersion: networking.k8s.io/v1
kind: NetworkPolicy
metadata:
  name: default-deny-and-dns-only
  namespace: payments
spec:
  podSelector: {}                     # Applies to ALL pods in namespace
  policyTypes: ["Ingress", "Egress"]
  egress:
    - to:
        - namespaceSelector: {}
          podSelector:
            matchLabels:
              k8s-app: kube-dns
      ports:
        - protocol: UDP
          port: 53
```

### Kubernetes & Container Troubleshooting / IR Triage

- **`hostNetwork: true` Pods:** Dangerous privileged config (like `host` driver in Docker) allowing a pod to sniff host traffic or hit node metadata/loopback ports.
- **Metadata SSRF from Pods (`169.254.169.254`):** Compromised app containers query cloud node IAM credentials via `169.254.169.254` unless blocked via egress `NetworkPolicy` `ipBlock` (`except: 169.254.169.254/32`) or IMDSv2 hop-limit `1`.
- **eBPF (`Cilium Hubble`):** Traces pod identity, L7 HTTP paths, and CoreDNS queries at kernel level without slow `iptables` chain traversal.

---

## Lab 55.1: Inspect Container Namespaces, `veth` Captures & K8s Exposure

```bash
# 1. On a Docker host: inspect exposed ports & check if bound to 0.0.0.0 vs 127.0.0.1
docker ps --format "table {{.Names}}\t{{.Ports}}\t{{.Networks}}"

# 2. Identify a container's network namespace & capture its traffic without tools inside container
PID=$(docker inspect -f '{{.State.Pid}}' suspicious_container)
sudo nsenter -t "$PID" -n ss -tulnap      # Inspect live sockets inside container
sudo nsenter -t "$PID" -n tcpdump -i eth0 -nn -c 30   # Capture traffic cleanly

# 3. Kubernetes quick audit: find hostNetwork pods & NetworkPolicies
kubectl get pods -A -o jsonpath='{range .items[?(@.spec.hostNetwork==true)]}{.metadata.namespace}/{.metadata.name}{"\n"}{end}'
kubectl get networkpolicies -A
```

---

## Common Mistakes

1. Assuming Docker ports published with `-p 8080:80` are blocked by UFW — Docker bypasses UFW's `INPUT` chain unless `DOCKER-USER` is configured or bound to `127.0.0.1`.
2. Installing a basic CNI like Flannel and deploying `NetworkPolicy` YAML thinking traffic is blocked when the CNI silently ignores policies!
3. Leaving `169.254.169.254/32` reachable in Pod egress, allowing compromised containers to steal node IAM credentials.

---

## Chapter 55 Summary

- Containers isolate networking via Linux `netns` and `veth` pairs; `host` mode (`hostNetwork: true`) removes isolation and risks host sniffing.
- Kubernetes assigns every Pod an IP (`CNI`), abstracts services (`ClusterIP`, `NodePort`, `LoadBalancer`) via `kube-proxy`, and resolves names via `CoreDNS`.
- Kubernetes permits all Pod-to-Pod traffic by default; SOC containment relies on **`NetworkPolicy`** (enforced by Calico/Cilium eBPF) and egress blocks against `169.254.169.254`.

> **SAMJHO (Hinglish)**
> Container & K8s SOC ke 3 critical points: (1) Docker `-p 8080:80` UFW firewall ko bypass kar deta hai, (2) `hostNetwork: true` container ko host ka poora network de deta hai, aur (3) `nsenter -t <PID> -n ss/tcpdump` use karke tum bina container ke andar ghuse uske live sockets aur packets capture kar sakte ho!

---

## Chapter 55 Questions

### Section A: Multiple Choice
1. Which Kubernetes setting allows a compromised container to access services bound only to the worker node's `127.0.0.1` loopback interface?
   A. `ClusterIP`
   B. `hostNetwork: true`
   C. `NetworkPolicy` egress deny
   D. `NodePort`
2. Why might a `NetworkPolicy` YAML object created in Kubernetes fail to block any traffic?
   A. Pods use TCP instead of UDP
   B. The installed CNI plugin (such as basic Flannel) does not implement NetworkPolicy enforcement
   C. CoreDNS disables firewalls
   D. `ClusterIP` disables iptables
3. What tool lets an incident responder run `ss` or `tcpdump` inside a minimal distroless container's network namespace from the host?
   A. `ipconfig /all`
   B. `nsenter -t <PID> -n`
   C. `traceroute`
   D. `arp -d`

### Section B: Short Answer
1. Explain why publishing a container port with `docker run -p 6379:6379` still exposes Redis even when UFW is active with default-deny inbound.
2. What is a `veth` pair in Linux container networking?

### Section C: Scenario
1. During an incident, an attacker exploits a web pod in namespace `shop-web` and begins scanning internal databases in `payments-db` while also hitting `169.254.169.254`. How do you contain this at the Kubernetes network layer without killing the pod (preserving forensics)?

### Section D: Practical
1. Write a `kubectl` command to list all Kubernetes Services across all namespaces that expose a `NodePort` or `LoadBalancer`.

### Answer Key
- **Section A:** 1-B, 2-B, 3-B
- **Section B:** (1) Docker writes DNAT/FORWARD rules directly into the `DOCKER` iptables chain processed prior to UFW's `INPUT` rules; bind to `127.0.0.1:6379:6379` or enforce rules in `DOCKER-USER`. (2) A virtual point-to-point Ethernet link where one interface resides inside the container's `netns` and the peer connects to the host bridge (`docker0`).
- **Section C:** Apply a label-matched isolation `NetworkPolicy` on `shop-web` (or the compromised pod label) denying all Ingress and all Egress (especially `169.254.169.254/32` and `payments-db`), verify the CNI (Calico/Cilium) enforces it, and capture packets via host `nsenter`/`tcpdump` before snapshot/termination.
- **Section D:** `kubectl get svc -A --field-selector spec.type!=ClusterIP` (or `kubectl get svc -A | grep -E "NodePort|LoadBalancer"`)

---

# Chapter 56: Linux Host Networking and Live IR Triage

Module 66  |  Index topics P3-177 to P3-185

### Chapter Overview

When an alert points to a Linux server, incident responders must rapidly inspect live interfaces, IP bindings, routing tables, neighbor ARP caches, DNS resolver hijacking, and active network connections—often using built-in `iproute2` tools (`ip`, `ss`) rather than deprecated `net-tools` (`ifconfig`, `netstat`). Knowing how Linux resolves names (`nsswitch.conf` -> `/etc/hosts` -> `systemd-resolved`) and detects policy-routing or virtual-interface anomalies catches covert backdoors immediately.

After this chapter you will be able to:

- Audit network interfaces, promiscuous flags, MAC addresses, and MTU using `ip -br link` and `ip -br addr`.
- Inspect main and custom routing tables using `ip route`, `ip rule` (Policy-Based Routing), and `ip route get <IP>`.
- Analyze Linux Neighbor/ARP tables (`ip neigh`: `REACHABLE`, `STALE`, `DELAY`, `PROBE`, `FAILED`) for spoofing or scanning.
- Diagnose Linux DNS resolution (`nsswitch.conf`, `/etc/hosts`, `/etc/resolv.conf`, `resolvectl`, DNS cache, split DNS).
- Triage active sockets and link counters via `ss -tulnap`, `lsof -i`, `ethtool -S`, and Linux network namespaces (`ip netns`).

Prerequisites: Chapter 18 (Routing), Chapter 25 (Linux Networking Commands).

---

## 56.1 Interfaces, Addressing & Routing Triage (`iproute2`) (P3-177 to P3-180)

Deprecated `ifconfig` hides secondary IPs and advanced virtual links; modern IR uses `ip`:

```bash
ip -br link show                    # Compact list: state (UP/DOWN) and MAC addresses
ip link show | grep -i promisc      # Check if an interface is in PROMISC mode (packet sniffer!)
ip -br addr show                    # All IPv4/IPv6 addresses per interface (spots rogue secondary IPs)
ip route show                       # Main IPv4 routing table (default gateway & metrics)
ip -6 route show                    # IPv6 routing table (check for rogue IPv6 default routes!)
ip route get 198.51.100.10          # Exact route, source IP & interface Linux will use for target
```

### Policy-Based Routing (`ip rule`)
Unlike simple destination routing, **`ip rule`** selects different routing tables based on **source IP**, **fwmark**, or **VRF**. If a dual-homed server has outbound packets going out `eth0` while replies enter `eth1`, `ip rule show` + `ip route show table all` explains asymmetric routing drops.

> **SAMJHO (Hinglish)**
> Linux server par IR karte waqt sabse pehle `ip link show | grep PROMISC` aur `ip -br addr` chalao: agar NIC par `PROMISC` flag dikha to shayad attacker ne `tcpdump`/sniffer chala rakha hai! Aur `ip route get <external_IP>` ek second mein bata deta hai packet kis interface aur gateway se bahar jayega.

---

## 56.2 Neighbor Cache & DNS Hijacking Checks (P3-181, P3-182)

### Linux Neighbor States (`ip neigh show`)
| Neighbor State | Meaning | SOC / IR Clue |
| :--- | :--- | :--- |
| `REACHABLE` | Recently verified MAC mapping | Normal active communication |
| `STALE` | Timer expired, awaiting traffic to re-verify | Normal idle cache entry |
| `DELAY` / `PROBE` | Actively re-verifying MAC via unicast/ARP | High counts across `/24` suggest internal host discovery |
| `FAILED` | No ARP/NDP reply received | Aggressive internal **subnet ping/port sweep** (`INCOMPLETE`/`FAILED` storm!) |
| `PERMANENT` | Static manual ARP (`ip neigh add`) | Used legitimately to harden gateways or suspiciously to pin rogue peers |

### Tracing Linux Name Resolution (`nsswitch` -> `hosts` -> `systemd-resolved`)
Linux decides resolution order in **`/etc/nsswitch.conf`** (`hosts: files dns ...`).
1. Check **`/etc/hosts`** first! Attackers append entries like `198.51.100.99 updates.corp.local` or `127.0.0.1 edr-telemetry.vendor.com` to hijack tools or blackhole security updates.
2. Inspect **`/etc/resolv.conf`** and **`resolvectl status`**: On `systemd-resolved` hosts, `127.0.0.53` is the local stub resolver. Rogue `nameserver` entries redirect all DNS queries to an attacker-controlled resolver.
3. Verify resolution live: `getent hosts target.domain` tests the full glibc NSS path (`files` + `dns`), whereas `dig` tests DNS directly and **ignores `/etc/hosts`**!

---

## 56.3 Live Diagnostics, Driver Counters & Network Namespaces (P3-183 to P3-185)

```bash
# Live socket triage: Listening + Established TCP/UDP + PID/Program name
sudo ss -tulnap                     # Shows process names (-p) without DNS slowdown (-n)
sudo ss -ntp state established      # Only active established TCP connections
sudo lsof -i :4444                  # Find process holding suspicious port 4444

# Link & NIC health: duplex, speed, RX/TX drops, checksum offload flags
ethtool eth0                        # Speed, Duplex, Link detected
ethtool -S eth0 | grep -iE "drop|err|miss"   # Driver-level dropped packets
ethtool -k eth0 | grep offload      # Verify TX/RX checksum offload (explains bad checksums in local tcpdump)

# Hidden Linux Network Namespaces (rootkits or containers can hide sockets inside custom netns!)
ip netns list                       # List named namespaces (containers may use unnamed netns under /proc/<pid>/ns/net)
```

> **SECURITY LINK — Hidden Sockets in Network Namespaces:**
> Standard `ss -tulnap` run on the host only shows sockets in the **default root network namespace**! Advanced rootkits or container escapes can spawn C2 listeners inside a hidden `netns`. Always compare `ip netns list` and `ls -l /proc/*/ns/net` if unexplained outbound traffic hits the firewall.

---

## Lab 56.1: 60-Second Linux Network Triage Script

```bash
# Run read-only forensic network triage on a suspect Linux endpoint
echo "=== INTERFACES & PROMISC ===" && ip -br link
echo "=== IP ADDRESSES ===" && ip -br addr
echo "=== ROUTES ===" && ip route show
echo "=== NEIGHBORS ===" && ip neigh show | head -n 25
echo "=== HOSTS & DNS ===" && cat /etc/hosts && resolvectl dns 2>/dev/null || cat /etc/resolv.conf
echo "=== ACTIVE CONNECTIONS ===" && sudo ss -tunap
```

---

## Common Mistakes

1. Using `dig` to test why an app resolves `api.corp.local` to the wrong IP and forgetting `dig` skips `/etc/hosts` (use `getent hosts` instead!).
2. Seeing "bad TCP checksum" errors in local `tcpdump` on Linux and panicking — this is normal when **TX checksum offloading** (`ethtool -k`) hands packets to the NIC hardware to compute checksums later.
3. Forgetting to check `ip -6 route` and IPv6 listening sockets when hardening an IPv4-focused server.

---

## Chapter 56 Summary

- `iproute2` (`ip -br link`, `ip addr`, `ip route`, `ip rule`, `ip neigh`) replaces legacy `ifconfig`/`route`/`arp` for complete visibility including secondary IPs and policy tables.
- High `FAILED` neighbor entries flag internal host sweeps; `/etc/hosts` and `/etc/resolv.conf` tampering redirects or blackholes security telemetry.
- `getent hosts` checks full NSS (`hosts` + DNS), `ss -tulnap` and `lsof -i` tie sockets to PIDs, and checking `ip netns` / `/proc/*/ns/net` catches hidden namespace listeners.

> **SAMJHO (Hinglish)**
> Linux network IR ke 5 must-know checks: (1) `ip link` mein `PROMISC` check karo, (2) `/etc/hosts` aur `resolvectl` check karo (`dig` `/etc/hosts` nahi padhta, `getent hosts` padhta hai!), (3) `ip neigh` mein `FAILED` states matlab LAN scanning chal rahi hai, (4) `ss -tulnap` se socket-to-PID nikalo, aur (5) `ip netns` dekhna mat bhoolna!

---

## Chapter 56 Questions

### Section A: Multiple Choice
1. An attacker adds `127.0.0.1 license.edr-vendor.com` to `/etc/hosts`. Which command tests name resolution the *same way* normal system applications do, reflecting `/etc/hosts`?
   A. `dig license.edr-vendor.com`
   B. `nslookup license.edr-vendor.com 8.8.8.8`
   C. `getent hosts license.edr-vendor.com`
   D. `ethtool eth0`
2. What does a sudden burst of `FAILED` entries in `ip neigh show` across `10.10.5.1`–`10.10.5.254` typically indicate?
   A. Hardware RAM failure
   B. Local subnet reconnaissance / host discovery scan from that host
   C. Normal NTP synchronization
   D. DNS cache flush
3. Which command displays active TCP/UDP sockets along with their owning PID/process without performing slow reverse DNS lookups?
   A. `ss -tulnap`
   B. `ip route get`
   C. `cat /etc/resolv.conf`
   D. `ifconfig -a`

### Section B: Short Answer
1. Why do outbound packets captured locally with `tcpdump` often show invalid TCP checksums in Wireshark?
2. Why can a backdoor listener remain invisible to plain `ss -tulnap` if it runs inside a separate Linux network namespace?

### Section C: Scenario
1. A firewall logs outbound SSH (`TCP 22`) attempts from Linux server `10.20.4.15`, yet `ss -tnp` on the server shows nothing and `ip link` shows `eth0: <BROADCAST,MULTICAST,PROMISC,UP>`. What anomalies do you see and what should you check next?

### Section D: Practical
1. Write two Linux commands: one to find which process is bound to TCP port `8443`, and another to determine the exact gateway and source IP Linux uses to reach `198.51.100.42`.

### Answer Key
- **Section A:** 1-C, 2-B, 3-A
- **Section B:** (1) NIC TX checksum offloading delegates checksum calculation to the hardware NIC *after* `tcpdump` taps the kernel packet buffer. (2) `ss` inspects only the caller's current network namespace; processes placed in a separate `netns` have isolated socket tables until inspected via `ip netns exec` or `nsenter`.
- **Section C:** `PROMISC` indicates an active packet sniffer on `eth0`. Missing sockets in `ss` despite firewall logs suggest either short-lived cron bursts, a hidden `netns` (`/proc/*/ns/net`), or a binary/kernel rootkit hooking `/proc/net/tcp`. Check `ip netns list`, `ls -l /proc/*/ns/net`, `auditd` `execve` logs, and capture locally on `eth0` or upstream SPAN.
- **Section D:** `sudo ss -tlnp 'sport = :8443'` (or `sudo lsof -i :8443`) and `ip route get 198.51.100.42`.

---

# Chapter 57: Windows Host Networking and Live IR Triage

Module 67  |  Index topics P3-186 to P3-194

### Chapter Overview

Windows workstations and Active Directory servers form the frontline of most SOC incidents. Responders must quickly check adapter state, persistent rogue routes, poisoned DNS caches, modified `hosts` files, WinHTTP/WPAD proxies, **NRPT (Name Resolution Policy Table)** VPN split-DNS rules, and active TCP connections tied to Process IDs—plus capture raw packets natively without installing Wireshark using **`pktmon`**.

After this chapter you will be able to:

- Collect adapter and IP inventories with `ipconfig /all`, `Get-NetAdapter`, and `Get-NetIPConfiguration`.
- Spot APIPA (`169.254.x.x`), duplicate IP errors, and rogue persistent routes via `route print` / `Get-NetRoute`.
- Triage Windows DNS (`ipconfig /displaydns`, `Resolve-DnsName`, `C:\Windows\System32\drivers\etc\hosts`, **NRPT**, DNS Client service, DoH).
- Audit proxy settings (`netsh winhttp show proxy`, WPAD, IE/WinINet user proxy) used by malware or MITM attacks.
- Map live connections to processes (`Get-NetTCPConnection`, `netstat -anob`), verify profiles (`Public`/`Private`/`DomainAuthenticated`), and capture packets natively with **`pktmon`**.

Prerequisites: Chapters 29–35 (Windows Networking & Event Logs).

---

## 57.1 Interface, IP & Route Triage in PowerShell and CMD (P3-186 to P3-188)

| Legacy CMD | Modern PowerShell Equivalent | SOC / IR Forensic Value |
| :--- | :--- | :--- |
| `ipconfig /all` | `Get-NetIPConfiguration -Detailed` | Reveals DHCP server IP (spot **Rogue DHCP**!), DNS suffix, MAC, lease times |
| `route print` | `Get-NetRoute` | Reveals interface metrics & **rogue persistent static routes** redirecting traffic |
| `arp -a` | `Get-NetNeighbor` | Checks gateway MAC for **ARP spoofing** (`Permanent`/`Reachable`) |
| `netstat -anob` | `Get-NetTCPConnection` + `Get-Process` | Maps every active/listening port directly to its **executable binary / PID** |

```powershell
# PowerShell: Rapid Live Connection -> Process Name & Executable Path Triage
Get-NetTCPConnection -State Established,Listen |
  Select-Object LocalAddress,LocalPort,RemoteAddress,RemotePort,State,OwningProcess,
    @{N='ProcessName';E={(Get-Process -Id $_.OwningProcess -EA SilentlyContinue).Name}},
    @{N='Path';E={(Get-Process -Id $_.OwningProcess -EA SilentlyContinue).Path}} |
  Format-Table -AutoSize
```

> **SAMJHO (Hinglish)**
> Windows mein `netstat -anob` (Admin CMD) ya `Get-NetTCPConnection` PowerShell se turant pata chalta hai ki kaunsa port kaunsi `.exe` khol kar baithi hai! Agar `cmd.exe`, `powershell.exe`, ya `AppData\Local\Temp\update.exe` bahar ki IP par `Established` dikhaye, to wahi smoking gun hai!

---

## 57.2 Windows DNS Cache, `hosts` File, NRPT & Proxy Hijacking (P3-189 to P3-192)

1. **DNS Cache Inspection (`ipconfig /displaydns`):** Before flushing anything, **dump the DNS cache first!** Even if a malware process already exited, `/displaydns` often preserves recent C2 domains it resolved! (Never run `/flushdns` before collecting volatile evidence!)
2. **Hosts File Tampering:** Check `C:\Windows\System32\drivers\etc\hosts`. Attackers redirect AV/EDR update domains to `127.0.0.1` or internal apps to phishing servers.
3. **NRPT (Name Resolution Policy Table — `Get-DnsClientNrptPolicy`):** Controls split-DNS and DirectAccess/VPN DNS routing by domain suffix. Attackers or rogue VPN configs can abuse NRPT or DNS settings to steer `*.corp.local` queries to rogue resolvers.
4. **WinHTTP & User Proxy Settings:** System services (like Windows Update and SYSTEM-level malware/EDR agents) use **WinHTTP** (`netsh winhttp show proxy`), whereas browsers use **WinINet** (HKCU `Internet Settings\ProxyServer` / `AutoConfigURL` PAC/WPAD). Attackers set a rogue `AutoConfigURL` or `ProxyServer` in registry for persistence and TLS/HTTP hijacking!

```powershell
# Volatile DNS & Proxy Forensic Collection (Read-Only)
ipconfig /displaydns > C:\IR\dns_cache.txt            # Preserve cached C2 domains BEFORE any flush!
Get-Content C:\Windows\System32\drivers\etc\hosts
Get-DnsClientNrptPolicy                              # Check Name Resolution Policy Table
netsh winhttp show proxy                             # System-level proxy
Get-ItemProperty "HKCU:\Software\Microsoft\Windows\CurrentVersion\Internet Settings" |
  Select-Object ProxyEnable,ProxyServer,AutoConfigURL
```

---

## 57.3 Network Profiles & Native Packet Capture with `pktmon` (P3-193, P3-194)

- **Windows Network Profiles (`Get-NetConnectionProfile`):** Every adapter is classified as `Public` (strictest firewall), `Private`, or `DomainAuthenticated`. Malware or local privilege escalation sometimes flips a profile to `Private` to expose SMB (`445`), WinRM (`5985`), or RDP (`3389`).
- **Native Windows Packet Capture (`pktmon`):** Built into Windows 10/11 and Server 2019+! No WinPcap/Npcap or Wireshark installation needed during live IR (preserving endpoint integrity):

```cmd
REM Native packet capture on Windows without third-party drivers (Admin CMD)
pktmon filter add -p 443                             # Optional filter for port 443 (or -i 198.51.100.5)
pktmon start --etw -m real-time -c 0                 # Or capture to PktMon.etl file: pktmon start --etw -p 0
pktmon start --capture --pkt-size 0 -f C:\IR\cap.etl # Full packet size capture to .etl
REM ... wait 30 seconds ...
pktmon stop
pktmon etl2pcap C:\IR\cap.etl -o C:\IR\cap.pcapng    # Convert native ETL directly into Wireshark PCAPNG!
```

*Also check:* `Test-NetConnection -ComputerName 10.0.1.10 -Port 445` (clean PowerShell TCP reachability check) and `netsh wlan show profiles` (audits saved Wi-Fi SSIDs/keys on laptops).

---

## Lab 57.1: Live Windows Endpoint Triage & `pktmon` Capture

```powershell
# 1. Inspect adapters, active TCP sockets with binary paths, and persistent routes
Get-NetAdapter | Select-Object Name,InterfaceDescription,Status,MacAddress,LinkSpeed
Get-NetConnectionProfile | Select-Object InterfaceAlias,NetworkCategory
Get-NetRoute -AddressFamily IPv4 | Where-Object {$_.NextHop -ne '0.0.0.0'} | Select-Object DestinationPrefix,NextHop,InterfaceIndex,RouteMetric

# 2. Check Windows Event Logs for network/firewall changes
Get-WinEvent -LogName "Microsoft-Windows-NetworkProfile/Operational" -MaxEvents 10 | Format-List TimeCreated,Message
```

---

## Common Mistakes

1. Running `ipconfig /flushdns` immediately on a suspect machine and destroying volatile cached C2 domain evidence!
2. Checking only browser proxy settings (`HKCU`) while forgetting `netsh winhttp show proxy` used by `SYSTEM` services.
3. Installing Wireshark/Npcap directly onto a compromised Windows server during IR (which alters disk/driver state) instead of using built-in `pktmon` + `pktmon etl2pcap`.

---

## Chapter 57 Summary

- Use `Get-NetTCPConnection` / `netstat -anob` to map suspicious connections to exact executable paths; use `ipconfig /all` to verify DHCP server IP (`Option 54`).
- **Always dump `ipconfig /displaydns` before flushing**, and inspect `hosts`, `Get-DnsClientNrptPolicy`, and both WinHTTP and WinINet proxy keys.
- Built-in **`pktmon`** captures full packets into `.etl` and converts to `.pcapng` (`pktmon etl2pcap`) without third-party driver installs.

> **SAMJHO (Hinglish)**
> Windows IR ki 3 golden habits: (1) Suspect PC par kabhi `ipconfig /flushdns` pehle mat chalana — pehle `ipconfig /displaydns` save karo warna malware ke resolved C2 domains udd jayenge! (2) Proxy dono jagah check karo: `HKCU Internet Settings` aur `netsh winhttp show proxy`, aur (3) Live server par Wireshark install karne ki jagah Windows ka built-in **`pktmon`** chalakar `.pcapng` banao!

---

## Chapter 57 Questions

### Section A: Multiple Choice
1. Which built-in Windows 10/11 / Server 2019+ utility captures network packets natively and converts them to `.pcapng` without installing Npcap/Wireshark?
   A. `ipconfig`
   B. `pktmon` (`pktmon start` + `pktmon etl2pcap`)
   C. `route print`
   D. `tracert`
2. Why should an incident responder capture `ipconfig /displaydns` *before* resetting the adapter or flushing DNS?
   A. It boosts network throughput
   B. It preserves volatile evidence of recent C2/malicious domains resolved by the host
   C. It removes static routes
   D. It converts APIPA to DHCP
3. Which PowerShell cmdlet reveals Windows Split-DNS / DirectAccess suffix routing rules?
   A. `Get-NetAdapter`
   B. `Get-DnsClientNrptPolicy`
   C. `Get-NetNeighbor`
   D. `Test-NetConnection`

### Section B: Short Answer
1. What is the difference between `netsh winhttp show proxy` and `HKCU\...\Internet Settings\ProxyServer`?
2. Why does a Windows host switch its adapter from `DomainAuthenticated` to `Public` or `Private`, and why does SOC care?

### Section C: Scenario
1. A helpdesk tech says "Internet on this laptop fails to reach internal intranet `wiki.corp.local`, and `ipconfig /all` shows IP `169.254.44.12`." Explain what happened and how you distinguish a benign DHCP outage from DHCP starvation.

### Section D: Practical
1. Write a PowerShell one-liner that lists all `Established` TCP connections along with the `OwningProcess` name and remote IP/port.

### Answer Key
- **Section A:** 1-B, 2-B, 3-B
- **Section B:** (1) WinHTTP is used by Windows system services and background binaries (`SYSTEM`); Internet Settings (`WinINet`) is per-user and used by interactive browsers. (2) Profile changes alter which Windows Defender Firewall rules apply; an unauthorized change to `Private` can expose SMB/WinRM/RDP.
- **Section C:** `169.254.x.x` is **APIPA** (DHCP failed). To distinguish a broken VLAN/switchport from a **DHCP starvation attack**, check switch DHCP snooping / DHCP server pool utilization (`100% full` with hundreds of spoofed MAC leases = starvation attack!).
- **Section D:** `Get-NetTCPConnection -State Established | Select-Object RemoteAddress,RemotePort,OwningProcess,@{N='Proc';E={(Get-Process -Id $_.OwningProcess).Name}}`

---

# Chapter 58: Host Firewalls (Netfilter, iptables, nftables and Windows Defender Firewall)

Module 68  |  Index topics P3-195 to P3-203

### Chapter Overview

Perimeter firewalls cannot stop lateral movement once an attacker lands inside a subnet—**host-based firewalls** do. Attackers routinely disable host firewalls (`Set-NetFirewallProfile -Enabled False`, `ufw disable`) or punch stealth inbound/outbound rules for C2 and RDP persistence, while responders use host firewalls for instant endpoint containment. Understanding **Linux Netfilter chains (`iptables`/`nftables`/`ufw`/`firewalld`)**, **conntrack states**, and **Windows Defender Firewall** profiles/logs closes critical host-defense gaps.

After this chapter you will be able to:

- Contrast **network firewalls** vs **process-aware / profile-aware host firewalls**.
- Audit and configure **Windows Defender Firewall** (`Domain`/`Private`/`Public` profiles, `Get-NetFirewallRule`, `New-NetFirewallRule`, `pfirewall.log`).
- Trace the **Linux Netfilter architecture** (`PREROUTING`, `INPUT`, `FORWARD`, `OUTPUT`, `POSTROUTING`) and `iptables` tables (`filter`, `nat`, `mangle`, `raw`).
- Compare `iptables`, `nftables`, `UFW`, and `firewalld` and evaluate **`conntrack` states** (`NEW`, `ESTABLISHED`, `RELATED`, `INVALID`).
- Detect firewall **rule shadowing**, **wrong interface/profile bugs**, and attacker firewall tampering in logs.

Prerequisites: Chapters 44 (Stateful Firewalls), 56 (Linux Host Networking), and 57 (Windows Host Networking).

---

## 58.1 Host Firewall Fundamentals & Windows Defender Firewall (P3-195 to P3-197)

Unlike perimeter appliances, **host firewalls** can tie rules directly to an OS **executable path** (process-aware, e.g., allow `C:\Program Files\App\svc.exe` only) and **network profile** (`Domain`, `Private`, `Public`).

### Auditing Windows Defender Firewall During IR

Attackers often add stealth inbound rules via `netsh advfirewall` or `New-NetFirewallRule` (logged in Windows Security Event ID **`4946`/`4947`/`4948`** and `Microsoft-Windows-Windows Firewall With Advanced Security/Firewall` Event IDs `2004/2005/2006`).

```powershell
# 1. Check all 3 Firewall Profiles (has an attacker disabled Domain/Public?)
Get-NetFirewallProfile | Select-Object Name,Enabled,DefaultInboundAction,DefaultOutboundAction,LogAllowed,LogBlocked,LogFileName

# 2. Hunt recently added or suspicious Inbound Allow rules (e.g., opening 4444, 3389, or temp binaries)
Get-NetFirewallRule -Direction Inbound -Action Allow -Enabled True |
  Get-NetFirewallPortFilter | Select-Object InstanceID,Protocol,LocalPort | Format-Table -AutoSize

# 3. Emergency IR Rule: Block outbound C2 IP immediately across all profiles
New-NetFirewallRule -DisplayName "IR-Block-C2" -Direction Outbound -RemoteAddress 198.51.100.88 -Action Block -Profile Any

# 4. Enable dropped packet logging (creates C:\Windows\System32\LogFiles\Firewall\pfirewall.log)
Set-NetFirewallProfile -Profile Domain,Private,Public -LogBlocked True -LogMaxSizeKilobytes 16384
```

*Rule Precedence Note:* In Windows Defender Firewall, **explicit `Block` rules always override `Allow` rules** (unless overridden by an authenticated IPsec bypass rule).

---

## 58.2 Linux Netfilter, `iptables`, `nftables`, UFW & `conntrack` (P3-198 to P3-201)

Linux kernel packet filtering lives in **Netfilter**. Five hook points control traffic:
- **Traffic destined for THIS host:** `PREROUTING` -> **`INPUT`** -> Local Process
- **Traffic generated BY this host:** Local Process -> **`OUTPUT`** -> `POSTROUTING`
- **Traffic routed THROUGH this host (gateway/Docker):** `PREROUTING` -> **`FORWARD`** -> `POSTROUTING`

### `iptables` Tables & Actions (`DROP` vs `REJECT`)

| Table | Purpose | Main Chains |
| :--- | :--- | :--- |
| **`filter`** (default) | Allow/drop packets | `INPUT`, `FORWARD`, `OUTPUT` |
| **`nat`** | Source/Destination NAT (`SNAT`, `DNAT`, `MASQUERADE`) | `PREROUTING`, `OUTPUT`, `POSTROUTING` |
| **`mangle`** / **`raw`** | Packet header edits (TTL/mark) / bypass `conntrack` (`NOTRACK`) | All 5 chains |

- **`DROP` vs `REJECT`:** `DROP` silently discards packets (slows attacker scanners via timeout); `REJECT` sends ICMP Unreachable / TCP RST (fails fast for internal troubleshooting).

### Connection Tracking (`conntrack` States)

| State | Meaning | Firewall Behavior |
| :--- | :--- | :--- |
| `NEW` | First packet of a connection (e.g., TCP `SYN`) | Evaluated against full policy rules |
| `ESTABLISHED` | Bidirectional traffic already seen | Fast-matched near top of chain (`ACCEPT`) |
| `RELATED` | Secondary flow tied to an existing one (e.g., ICMP errors, FTP data) | Permitted without opening wide static ports |
| `INVALID` | Malformed TCP flags (`FIN+SYN`), out-of-window packets, orphaned ACKs | **Always `DROP` early** — blocks stealth FIN/NULL/Xmas scans! |

```bash
# 1. Inspect ALL iptables rules with packet/byte counters & line numbers (never omit -v -n!)
sudo iptables -L -v -n --line-numbers
sudo iptables -t nat -L -v -n                     # Check hidden NAT port-forwards / Docker rules!

# 2. Modern nftables & UFW / firewalld inspection
sudo nft list ruleset                            # Inspect full nftables ruleset
sudo ufw status verbose                          # Check UFW status & logging
sudo firewall-cmd --list-all-zones               # Check RHEL/Fedora firewalld zones

# 3. Inspect live connection tracking table (spot state-table exhaustion!)
sudo conntrack -L 2>/dev/null | head -n 20 || cat /proc/net/nf_conntrack | head -n 20
```

> **SAMJHO (Hinglish)**
> Linux firewall check karte waqt do classic traps yaad rakho: (1) Sirf `iptables -L` dekh kar mat rukna — `-t nat` bhi check karo aur `nft list ruleset` bhi, kyunki modern Ubuntu/RHEL mein `nftables` backend chalta hai; (2) Top par `conntrack` state **`ESTABLISHED,RELATED -> ACCEPT`** aur **`INVALID -> DROP`** hona chahiye taaki SYN/FIN/Xmas stealth scan packets turant girein!

---

## 58.3 Host Firewall Logging, Rule Shadowing & IPv6 Parity (P3-202, P3-203)

1. **Rule Shadowing (`iptables` Top-Down Trap):** `iptables` stops on the **first matching rule**. If line #1 says `ACCEPT tcp any any` and line #5 says `DROP tcp dpt:22`, line #5 is **dead/shadowed** and port 22 stays wide open! (Check hit counters with `iptables -L -v -n`.)
2. **Prefix Logging Without Disk Flooding:** Always pair `-j LOG --log-prefix "FW-DROP: "` with `--limit 10/min` (`m.limit`), otherwise a port scan fills `/var/log/kern.log` or `/var/log/syslog` in seconds!
3. **IPv6 Firewall Parity Risk:** Securing `iptables` (IPv4) while forgetting `ip6tables` leaves every service wide open on IPv6! (`nftables` `inet` family fixes this by filtering IPv4 + IPv6 in one unified rule set.)

---

## Lab 58.1: Audit Rule Shadowing & Add Rate-Limited Logging

```bash
# 1. Check IPv4 and IPv6 host firewall parity
sudo iptables -S INPUT
sudo ip6tables -S INPUT

# 2. Add a rate-limited log rule before final DROP in Linux INPUT chain
sudo iptables -A INPUT -m limit --limit 5/min -j LOG --log-prefix "IR-INPUT-DROP: " --log-level 4
sudo iptables -A INPUT -j DROP
```

---

## Common Mistakes

1. Securing IPv4 via `iptables` while leaving `ip6tables` default-ACCEPT wide open on dual-stack hosts.
2. Appending (`-A`) a `DROP` rule at the bottom of an `iptables` chain after a broad `ACCEPT` rule — causing silent **rule shadowing**.
3. Logging all dropped packets without `--limit`, allowing an attacker's Nmap scan to exhaust `/var/log` disk space.

---

## Chapter 58 Summary

- Windows Defender Firewall enforces profile- and process-aware rules where explicit `Block` overrides `Allow`; monitor Security IDs `4946–4948` and `pfirewall.log`.
- Linux Netfilter (`iptables`/`nftables`) separates `INPUT` (host-bound), `OUTPUT`, and `FORWARD` (routed/container traffic) and relies on `conntrack` (`NEW`/`ESTABLISHED`/`RELATED`/`INVALID`).
- Always verify IPv4/IPv6 firewall parity (`nftables` `inet`), check `-t nat` + line-numbered hit counts for shadowed rules, and rate-limit firewall logs.

> **SAMJHO (Hinglish)**
> Host firewall ke 4 gold rules: (1) `iptables` mein hamesha upar se neeche first-match chalta hai (shadowed rule trap!), (2) IPv4 ke saath `ip6tables` bhi lock karo ya `nftables inet` use karo, (3) Windows mein explicit `Block` hamesha `Allow` par bhaari padta hai, aur (4) Firewall log rule par `--limit` zaroor lagao warna disk full ho jayegi!

---

## Chapter 58 Questions

### Section A: Multiple Choice
1. In `iptables`, if line 2 in the `INPUT` chain is `ACCEPT all -- 0.0.0.0/0 0.0.0.0/0` and line 6 is `DROP tcp -- 0.0.0.0/0 0.0.0.0/0 dpt:3306`, what happens to an inbound connection to TCP 3306?
   A. Dropped at line 6
   B. Accepted at line 2 because `iptables` evaluates top-down and stops at the first match (rule shadowing)
   C. Rejected with TCP RST
   D. Logged only
2. Which Netfilter chain filters traffic destined for a Docker container running in bridge mode on the same Linux host (routed across `docker0`)?
   A. `INPUT`
   B. `OUTPUT`
   C. `FORWARD`
   D. `INVALID`
3. In Windows Defender Firewall, if one enabled rule allows TCP 445 and another enabled rule blocks TCP 445 on the same profile, what happens?
   A. Allow wins
   B. Explicit Block always overrides Allow
   C. Packets alternate round-robin
   D. Firewall disables itself

### Section B: Short Answer
1. Why is dropping `conntrack` state `INVALID` near the top of a Linux firewall chain good security hygiene?
2. What advantage does the `nftables` `inet` table family have over traditional `iptables` + `ip6tables`?

### Section C: Scenario
1. A server admin insists "SSH port 22 is blocked in UFW/iptables", yet attackers are still brute-forcing SSH over IPv6 and Docker Redis `6379` is reachable externally. Explain both blind spots.

### Section D: Practical
1. Write a PowerShell command to check whether all three Windows Firewall profiles are enabled and whether blocked-packet logging is turned on.

### Answer Key
- **Section A:** 1-B, 2-C, 3-B
- **Section B:** (1) It immediately drops malformed flag combinations (like SYN+FIN, NULL/Xmas scans) and out-of-state packets before deeper processing. (2) A single `inet` table processes both IPv4 and IPv6 uniformly, eliminating dual-stack firewall drift.
- **Section C:** (1) `ip6tables` was left unconfigured or open on IPv6 while only IPv4 was filtered; (2) Docker inserts its own `DNAT`/`DOCKER` rules before UFW's `INPUT` chain, exposing published container ports directly to external interfaces unless bound to `127.0.0.1` or filtered in `DOCKER-USER`.
- **Section D:** `Get-NetFirewallProfile | Select-Object Name,Enabled,DefaultInboundAction,LogBlocked,LogFileName`

---

# Chapter 59: Sockets, Ephemeral Ports and TCP State Forensics

Module 69  |  Index topics P3-204 to P3-212

### Chapter Overview

Every network connection on Linux or Windows is managed by the kernel as a **socket** identified by a **five-tuple**. Understanding socket binding (`0.0.0.0` vs `127.0.0.1`), **raw sockets** (packet sniffers/spoofers), **Unix domain sockets**, ephemeral port exhaustion, and TCP socket states (`SYN-SENT`, `SYN-RECV`, `ESTABLISHED`, `CLOSE-WAIT`, `TIME-WAIT`) lets a SOC responder instantly tell the difference between a SYN flood, a leaky local web app, and an active C2 backdoor.

After this chapter you will be able to:

- Explain socket endpoints, five-tuples, **Raw sockets** (`SOCK_RAW`), and **Unix domain sockets** (`/var/run/*.sock`).
- Trace the TCP Server (`socket -> bind -> listen -> accept`) and Client (`socket -> connect`) lifecycles and backlog queues.
- Audit dangerous wildcard bindings (`0.0.0.0` / `::`) vs loopback (`127.0.0.1`) exposure on internal services.
- Diagnose **ephemeral port exhaustion** and **`TIME_WAIT`** vs **`CLOSE_WAIT`** spikes.
- Interpret all TCP socket states in `ss` / `netstat` / `Get-NetTCPConnection` to spot reverse shells, orphaned sockets, and SYN floods.

Prerequisites: Chapters 14–16 (Ports, TCP Handshake & Reliability) and 56–57 (Host Triage).

---

## 59.1 Socket Types, Wildcard Bindings & Unix/Raw Sockets (P3-204 to P3-206)

A **socket** is an OS file descriptor representing one endpoint of communication, uniquely matched across the wire by its **5-tuple**: `(Protocol, Src IP, Src Port, Dst IP, Dst Port)`.

| Socket Type | Mechanism | SOC / Security Significance |
| :--- | :--- | :--- |
| **TCP Stream (`SOCK_STREAM`)** | Reliable ordered byte stream | C2 shells, HTTP, SMB, SSH, RDP |
| **UDP Datagram (`SOCK_DGRAM`)** | Connectionless messages | DNS tunneling, QUIC, DHCP, NTP/UDP floods |
| **Raw Socket (`SOCK_RAW`)** | Bypasses kernel TCP/UDP headers directly to IP/Ethernet | Used by **Nmap SYN scans (`-sS`), `tcpdump`, packet spoofers, and stealth backdoors** (`ss -w` / `lsof` raw check!) |
| **Unix Domain Socket (`AF_UNIX`)** | Local IPC file socket (`docker.sock`, `systemd`) | Container escapes (`/var/run/docker.sock` mounted inside a pod = instant root on host!) |

### `0.0.0.0` vs `127.0.0.1` Exposure Trap

When a server executes `bind()`:
- Binding **`127.0.0.1:6379`** (`::1`) listens **only** on loopback—unreachable from outside the machine.
- Binding **`0.0.0.0:6379`** (`[::]:6379` dual-stack wildcard) listens on **every network interface** on the host, exposing internal debuggers, Jupyter notebooks, or databases to the entire VLAN/internet unless blocked by a host firewall!

> **SAMJHO (Hinglish)**
> `ss -tulnap` mein do cheezein turant khatra batati hain: (1) Agar koi DB/admin port `127.0.0.1` ke bajay `0.0.0.0` ya `::` par `LISTEN` kar raha hai to wo network par exposed hai! (2) Agar koi unknown binary **Raw Socket (`SOCK_RAW`)** khol ke baitha hai (`ss -w`), to samjho sniffer ya covert packet backdoor chal raha hai!

---

## 59.2 Ephemeral Ports, `backlog` Queues & Non-Blocking I/O (P3-207 to P3-211)

- **Server `listen(backlog)`:** Holds half-open (`SYN_RECV`) and completed unaccepted connections. Under a **SYN flood**, this queue fills up and legitimate clients time out (mitigated by `tcp_syncookies = 1`).
- **Ephemeral Ports (`ip_local_port_range`):** Outbound client sockets pick temporary source ports (`32768–60999` on modern Linux; `49152–65535` IANA/Windows). If a proxy or web scraper opens >28,000 connections/minute to the same destination IP:port without reuse, **ephemeral port exhaustion** blocks new outbound connections.
- **`SO_REUSEADDR` / `SO_REUSEPORT`:** Allows servers to restart cleanly without failing on `TIME_WAIT` sockets; however, **`SO_REUSEPORT` abuse** can let another process with the same UID hijack traffic on a port!

---

## 59.3 TCP Socket States Forensics (P3-212)

Reading socket states separates benign bugs from active attacks:

| State | Meaning | Attack / Bug Diagnosis |
| :--- | :--- | :--- |
| `LISTEN` | Server waiting for incoming connections | Unexpected `LISTEN` port = potential **bind shell / unauthorized service** |
| `SYN-SENT` | Client sent `SYN`, waiting for `SYN-ACK` | Hundreds of outbound `SYN-SENT` across IPs/ports = **outbound port scanner or worm** inside host! |
| `SYN-RECV` | Server got `SYN`, sent `SYN-ACK`, waiting for final `ACK` | Hundreds of `SYN-RECV` = **inbound TCP SYN Flood** |
| `ESTABLISHED` | Active data connection | Unknown binary in `ESTABLISHED` to external IP = **reverse shell / C2** |
| `CLOSE-WAIT` | Remote side closed (`FIN`), **local app bug forgot to call `close()`** | Thousands of `CLOSE-WAIT` = buggy application leaking file descriptors (NOT a network fault!) |
| `TIME-WAIT` | Local side closed cleanly, waiting `2*MSL` (~60s) for stray delayed packets | Normal after busy short-lived HTTP connections; high count means high churn |

```bash
# 1. Count Linux sockets by TCP state (spot SYN flood vs port scan vs app leak in 1 second!)
ss -tan | awk 'NR>1 {print $1}' | sort | uniq -c | sort -nr

# 2. Check for Raw sockets (packet sniffers / covert ICMP/TCP raw backdoors)
sudo ss -wanp

# 3. Check Linux ephemeral port range & SYN cookie protection
sysctl net.ipv4.ip_local_port_range net.ipv4.tcp_syncookies
```

---

## Lab 59.1: Diagnose Socket State Anomalies & Raw Listeners

```bash
# 1. Find processes listening on 0.0.0.0 / [::] (network-exposed services)
sudo ss -tulnp | grep -E "0\.0\.0\.0|\[::\]|\*:"

# 2. Detect potential compromised host scanning internally (many SYN-SENT sockets)
ss -tnp state syn-sent

# 3. Windows PowerShell equivalent: count TCP states & flag listening wildcard sockets
powershell -Command "Get-NetTCPConnection | Group-Object State | Select-Object Name,Count"
```

---

## Common Mistakes

1. Blaming the firewall or network when a server accumulates 10,000 `CLOSE-WAIT` sockets — `CLOSE-WAIT` is a **local application bug** failing to close its socket after receiving `FIN`.
2. Thinking `SYN-SENT` flood on a workstation is an inbound attack — `SYN-SENT` means *your host is initiating* outbound connections (worm, scan, or failed C2 beacon retries!).
3. Overlooking `AF_UNIX` socket mounts like `/var/run/docker.sock` inside containers or raw sockets (`ss -w`) during Linux IR.

---

## Chapter 59 Summary

- Sockets bind to `(proto, src_ip, src_port, dst_ip, dst_port)`; `0.0.0.0` exposes services to all interfaces, while `SOCK_RAW` indicates sniffers/scanners and `AF_UNIX` (`/var/run/docker.sock`) controls local privileged IPC.
- `SYN-RECV` spikes indicate inbound SYN floods; `SYN-SENT` spikes indicate outbound scanning or blocked C2 retries; `CLOSE-WAIT` spikes indicate buggy local code failing to close sockets.
- Always inspect `ss -tan` state counts, `ss -wanp` raw sockets, and `owningProcess` paths during live triage.

> **SAMJHO (Hinglish)**
> `ss -tan` ke 3 states interview mein zaroor puchhe jaate hain: **`SYN-RECV` zyada = host par SYN flood attack ho raha hai**; **`SYN-SENT` zyada = host khud bahar port scan ya blocked C2 ko hit kar raha hai**; aur **`CLOSE-WAIT` zyada = network kharab nahi, server ka app code `close()` call karna bhool gaya hai!**

---

## Chapter 59 Questions

### Section A: Multiple Choice
1. On a compromised Linux host, `ss -tan` shows 850 sockets stuck in **`SYN-SENT`** toward sequential internal IPs on port 445. What does this signify?
   A. An inbound SYN flood hitting this server
   B. This host is actively running an outbound port scan / SMB lateral discovery against peers
   C. Normal DNS caching
   D. Local app memory leak (`close()` missing)
2. Thousands of connections stuck in **`CLOSE-WAIT`** on an application server point to:
   A. An external DDoS
   B. A local application bug where the process received `FIN` from the peer but failed to call `close()`
   C. ARP poisoning
   D. Ephemeral port exhaustion on the client
3. Which socket type allows a user-space tool like `tcpdump` or a covert ICMP backdoor to read/craft raw IP packets directly bypassing TCP/UDP state?
   A. `SOCK_STREAM`
   B. `SOCK_RAW`
   C. `AF_UNIX`
   D. `TIME_WAIT`

### Section B: Short Answer
1. Why is mounting `/var/run/docker.sock` (a Unix domain socket) inside an untrusted container equivalent to giving the container root access on the host?
2. What is the difference between binding a service to `127.0.0.1:8080` vs `0.0.0.0:8080`?

### Section C: Scenario
1. Your SIEM alerts on high outbound connections from web server `10.0.5.20`. Running `ss -tunap` shows normal Nginx processes, yet `ss -wanp` reveals a binary `/tmp/.kworker` holding an open raw socket. Why did `-t`/`-u` miss it, and what is it likely doing?

### Section D: Practical
1. Write a one-line Linux command using `ss` and `awk` to print a count of every TCP connection state on the host sorted highest first.

### Answer Key
- **Section A:** 1-B, 2-B, 3-B
- **Section B:** (1) Any process that can talk to `docker.sock` can instruct the Docker daemon to start a privileged container mounting the host's `/` filesystem. (2) `127.0.0.1` accepts connections only locally on the host; `0.0.0.0` listens on every network interface, exposing the port to external subnets/internet.
- **Section C:** `-t` and `-u` only filter TCP and UDP sockets, whereas `/tmp/.kworker` opened a **`SOCK_RAW` socket** (`-w`), likely sniffing credentials on the wire or running a raw ICMP/TCP covert C2 channel.
- **Section D:** `ss -tan | awk 'NR>1 {print $1}' | sort | uniq -c | sort -nr`

---

# Chapter 60: Packet Capture Mastery (Wireshark, tshark and tcpdump)

Module 70  |  Index topics P3-213 to P3-222

### Chapter Overview

Logs summarize what happened; **packets prove what actually crossed the wire**. Every L2 SOC analyst and Incident Responder relies on **Wireshark**, **`tshark`**, and **`tcpdump`** to confirm true positives, reconstruct attacker commands, extract dropped malware payloads, and rule out capture artifacts. Equally important is knowing **Capture Filters (BPF)** vs **Display Filters**, where captures sit (SPAN vs TAP), and common pitfalls that fool inexperienced analysts.

After this chapter you will be able to:

- Compare capture formats (`PCAP` vs `PCAPNG`), ring buffers, snaplen (`-s 0`), and capture placement (`Host` vs `SPAN` vs `TAP`).
- Write high-speed **BPF Capture Filters** (`tcpdump`) without syntax errors and rich **Wireshark/tshark Display Filters**.
- Run `tcpdump` flags (`-i`, `-nn`, `-s 0`, `-c`, `-w`, `-r`, `-e`, `-A`, `-X`) smoothly on live Linux IR boxes.
- Investigate TCP retransmissions/resets, UDP/DNS, HTTP object exports, and TLS `ClientHello` SNI/certificates.
- Avoid capture pitfalls: checksum offload false alarms, duplicate packets on multi-VLAN SPANs, and snaplen truncation.

Prerequisites: Chapters 15 (TCP), 24–25 (HTTP/TLS), and 51 (SPAN/TAP Asymmetric Blind Spots).

---

## 60.1 Capture Formats, Placement & Capture vs Display Filters (P3-213 to P3-217)

| Property | Capture Filter (**BPF**) | Display Filter (**Wireshark / `tshark -Y`**) |
| :--- | :--- | :--- |
| **Where applied** | Inside kernel **at capture time** (before writing disk) | After capture / on read (`-r`) during analysis |
| **Performance** | Ultra-fast, prevents disk exhaustion under load | Inspects deep L7 fields (`http.host`, `dns.qry.name`) |
| **Danger** | **Discards non-matching packets permanently!** | Non-destructive — safe to change filters freely |
| **Syntax example** | `host 10.0.1.5 and (port 80 or port 443)` | `ip.addr == 10.0.1.5 && (http || tls)` |

- **PCAP vs PCAPNG:** Legacy `.pcap` stores one interface link-type; modern **`.pcapng`** supports multiple interfaces, nanosecond precision, embedded analyst comments, and **TLS `keylog` secrets** right inside the file!
- **SPAN/Port Mirror vs Network TAP:** A switch **SPAN** port drops packets when overloaded and often strips 802.1Q VLAN tags or sends duplicates if mirroring both ingress and egress across multiple VLANs. A physical **Network TAP** captures 100% line-rate including malformed Layer 1/2 frames.

### Top Wireshark / `tshark` Display Filters for SOC Triage

| Purpose | Wireshark / `tshark -Y` Filter |
| :--- | :--- |
| **Host + Port** | `ip.addr == 10.10.2.5 && tcp.port == 445` |
| **TCP SYN only (scans/new flows)** | `tcp.flags.syn == 1 && tcp.flags.ack == 0` |
| **TCP errors / retransmissions** | `tcp.analysis.retransmission || tcp.flags.reset == 1` |
| **DNS queries & NXDOMAIN errors** | `dns.flags.response == 0 \|\| dns.flags.rcode == 3` |
| **HTTP POST / suspicious UAs** | `http.request.method == "POST" \|\| http.user_agent contains "curl"` |
| **TLS Server Name (SNI) & Certs** | `tls.handshake.type == 1 \|\| tls.handshake.type == 11` |
| **Payload keyword search** | `frame contains "powershell" \|\| tcp.payload contains "MZ"` |

> **SAMJHO (Hinglish)**
> Interview mein **Capture Filter (BPF)** aur **Display Filter** ka farq hamesha puchha jaata hai: Capture filter (`tcpdump host 10.0.0.5 and port 53`) packet capture hote waqt hi lagta hai aur baaki packets ko permanently drop kar deta hai; Display filter (`ip.addr == 10.0.0.5 && dns`) capture ke baad sirf screen par filter lagata hai bina koi data delete kiye!

---

## 60.2 `tcpdump` & `tshark` Command Mastery (P3-218 to P3-220)

Always pass **`-nn`** on `tcpdump` so it does not waste time (or alert an attacker's DNS server!) doing reverse DNS lookups on malicious IPs.

```bash
# 1. Capture full packets (-s 0) with NO name resolution (-nn) to rotating 100MB ring buffer (-C 100 -W 5)
sudo tcpdump -i eth0 -nn -s 0 -C 100 -W 5 -w /var/tmp/ir_cap.pcap "not port 22"

# 2. Read saved PCAP printing Ethernet MAC headers (-e) and Hex+ASCII (-X)
tcpdump -r /var/tmp/ir_cap.pcap -nn -e -X "arp or udp port 67"

# 3. Extract HTTP downloaded files automatically using tshark!
tshark -r web_drop.pcap --export-objects http,./carved_files/

# 4. Follow a full TCP conversation stream in ASCII via CLI (Stream #0)
tshark -r incident.pcap -q -z follow,tcp,ascii,0
```

---

## 60.3 Capture Quality & Interpretation Pitfalls (P3-221, P3-222)

1. **Snaplen Truncation:** Older `tcpdump` defaults used `-s 68` or `-s 96`, chopping off application payloads. Always verify with `capinfos file.pcap` (`Packet size limit`) or use **`-s 0`** (`262144`).
2. **NIC Checksum / Segmentation Offloading (LSO/TSO):** On a capture taken directly on the sending host, `tcpdump` sees huge 64 KB "jumbo" TCP segments and "bad checksums" because the OS hands checksums and 1500-byte segmentation to the NIC hardware *after* capture! Disable checksum validation in Wireshark preferences during host-capture analysis so valid flows don't turn bright red.
3. **Duplicate Packets on Multi-VLAN SPAN:** Mirroring both Source VLAN and Destination VLAN causes every routed packet to appear **twice** (`1ms` apart, one TTL lower)—never mistake SPAN duplicates for TCP retransmissions! (Look at IP TTL and MAC address changes; deduplicate with `editcap -d`.)

---

## Lab 60.1: CLI PCAP Triage Workflow Without GUI

```bash
# 1. Check capture integrity, duration, packet count, and truncation status
capinfos suspect.pcap

# 2. Protocol Hierarchy & Top TCP Conversations in terminal
tshark -r suspect.pcap -q -z io,phs
tshark -r suspect.pcap -q -z conv,tcp | head -n 20

# 3. Extract all TLS SNI hostnames & DNS queries cleanly for Threat Intel lookup
tshark -r suspect.pcap -Y "tls.handshake.extensions_server_name" -T fields -e ip.src -e tls.handshake.extensions_server_name | sort -u
tshark -r suspect.pcap -Y "dns.qry.name" -T fields -e dns.qry.name | sort | uniq -c | sort -nr | head -n 20
```

---

## Common Mistakes

1. Running live `tcpdump` during an incident **without `-nn`**, triggering reverse-DNS queries for every attacker IP (slowing capture and tipping off attacker DNS logs!).
2. Leaving a restrictive BPF capture filter active and missing lateral movement over another port—capture broadly with ring buffers when disk allows.
3. Mistaking host NIC TSO/checksum-offload artifacts or multi-VLAN SPAN duplicates for real network attacks.

---

## Chapter 60 Summary

- Use **BPF capture filters** (`-nn -s 0 -C -W`) to prevent capture drops and **Wireshark/`tshark -Y` display filters** to pivot safely without deleting evidence.
- `tshark --export-objects http,...` and `-z follow,tcp,ascii,<id>` reconstruct payloads right from the terminal.
- Watch out for snaplen truncation (`capinfos`), NIC checksum/TSO offload false errors, and duplicate SPAN packets (`editcap -d`).

> **SAMJHO (Hinglish)**
> `tcpdump` chalate hi 2 flags dimaag mein lock kar lo: **`-nn`** (IP/port ko name mein resolve mat karo, warna attack logs leak honge aur speed slow hogi) aur **`-s 0`** (poora packet capture karo, cut mat karo)! Aur agar local machine ke capture mein "bad checksum" ya 64KB packets dikhen to ghabrao mat — wo NIC offload ki wajah se hota hai, attack nahi!

---

## Chapter 60 Questions

### Section A: Multiple Choice
1. Why is passing `-nn` to `tcpdump` critical during incident response captures?
   A. It encrypts the output PCAP file
   B. It disables host and port name resolution, preventing slow captures and unwanted DNS lookups toward attacker infrastructure
   C. It captures only TCP SYN packets
   D. It automatically deletes duplicate packets
2. What is the main operational difference between a switch **SPAN** mirror and a physical **Network TAP**?
   A. TAPs cannot handle gigabit Ethernet
   B. Overloaded SPAN ports drop packets and may alter VLAN tags/cause duplicates, whereas TAPs passively copy full line-rate traffic including L1/L2 errors
   C. SPAN ports bypass BPF syntax
   D. TAPs decrypt TLS automatically
3. You inspect a PCAP taken directly on a Linux web server and see outbound packets showing "TCP Checksum Incorrect" and 4000-byte TCP lengths. What is the most likely cause?
   A. Active MITM corruption
   B. NIC **TX Checksum Offload** and **TCP Segmentation Offload (TSO)** modifying frames in hardware *after* kernel capture
   C. ARP cache poisoning
   D. Snaplen truncation (`-s 64`)

### Section B: Short Answer
1. Name two advantages of `.pcapng` over legacy `.pcap` for forensic investigations.
2. What happens if you run `tcpdump -w out.pcap` during a 10 Gbps burst without `-C` / `-W` ring buffer flags?

### Section C: Scenario
1. While analyzing a core-switch SPAN capture, every HTTP packet from `10.1.0.10` to `10.2.0.20` appears twice—the second copy appears 0.2ms later with TTL decremented by 1 and different MACs. Are these TCP retransmissions? How do you clean the PCAP?

### Section D: Practical
1. Write two `tshark` commands: (a) export all HTTP-transferred files into `./extracted`, and (b) extract unique TLS SNI domains visited in `traffic.pcap`.

### Answer Key
- **Section A:** 1-B, 2-B, 3-B
- **Section B:** (1) `.pcapng` supports multiple capture interfaces, embedded comments/annotations, nanosecond timestamps, and embedded TLS decryption keys (DSB). (2) The capture file can quickly fill the disk and crash the sensor/host.
- **Section C:** No—these are **duplicate packets from spanning both source and destination VLANs** across a routed hop (proved by TTL decrement and updated L2 MACs). Clean with `editcap -d in.pcap clean.pcap` or capture only one side.
- **Section D:** (a) `tshark -r traffic.pcap --export-objects http,./extracted` (b) `tshark -r traffic.pcap -Y "tls.handshake.extensions_server_name" -T fields -e tls.handshake.extensions_server_name | sort -u`

---

# Chapter 61: Scanning (Nmap) and Network Telemetry (SNMPv3, NetFlow, IPFIX, sFlow)

Modules 71 & 72 (SOC/IR Filtered)  |  Index topics P3-223 to P3-240

### Chapter Overview

SOC analysts see port scans every hour and rely on continuous **telemetry** (**SNMPv3**, **NetFlow**, **IPFIX**, **sFlow**) when full packet capture is too expensive to store across large networks. Understanding exactly how Nmap probes work (and what port state `open|filtered` really means) lets you separate harmless IT inventory sweeps from stealth attacker recon, while understanding flow records reveals multi-gigabyte data exfiltration long after PCAP ring buffers have overwritten.

After this chapter you will be able to:

- Explain authorized scanning scope, host discovery (`-sn`: ICMP, ARP, TCP SYN/ACK), and **Nmap port states** (`open`, `closed`, `filtered`, `open|filtered`).
- Contrast TCP Connect (`-sT`), SYN stealth (`-sS`), FIN/NULL/Xmas, and UDP (`-sU`) scan packet mechanics and IDS footprints.
- Interpret Nmap service detection (`-sV`), OS fingerprinting (`-O`), NSE scripts (`-sC`), and scan timing (`-T0` to `-T5`) vs `masscan`.
- Audit **SNMPv1/2c** cleartext community risks vs **SNMPv3 `authPriv`** (`USM`) and SNMP Traps/Informs.
- Correlate **NetFlow v5/v9**, **IPFIX**, and **sFlow** (sampled vs unsampled, active/inactive timeouts) to catch lateral movement and exfiltration.

Prerequisites: Chapters 22 (SNMP/Syslog), 59 (Sockets), and 60 (Packet Capture).

---

## 61.1 Nmap Discovery, Port States & Scan Mechanics (P3-223 to P3-231)

| Nmap Port State | Packet Response Observed | SOC / Technical Meaning |
| :--- | :--- | :--- |
| **`open`** | TCP `SYN-ACK` (or valid UDP app reply) | Listening service actively accepting connections |
| **`closed`** | TCP `RST` (or `ICMP Type 3 Code 3` Port Unreachable for UDP) | Host reachable, no service listening (still proves host is alive!) |
| **`filtered`** | **No reply** (timeout) OR `ICMP Administratively Prohibited` (`Type 3 Code 13`) | Firewall or ACL blocking probe |
| **`open\|filtered`** | **No reply** to UDP / FIN / NULL / Xmas probe | Either service dropped probe silently (common in UDP) OR firewall dropped it |

### Scan Types Compared (What Hits Your IDS/Logs)

- **TCP SYN Scan (`-sS` — Half-Open):** Sends `SYN`; receives `SYN-ACK` -> replies **`RST`** instead of completing handshake! Fast, requires raw sockets (`root`), **never completes app-layer session**, so app logs (e.g., Apache/Nginx) may show zero entries while firewall/IDS sees a `SYN` storm!
- **TCP Connect Scan (`-sT`):** Completes full 3-way handshake (`SYN -> SYN-ACK -> ACK -> RST`), generating full entries in application and syslog files.
- **FIN (`-sF`) / NULL (`-sN`) / Xmas (`-sX`):** Send weird flag combos expecting RFC 793 `RST` from closed ports and silence from open ports. **Bypass stateless ACLs** blocking `SYN`, fail completely against Windows (which always sends `RST`) and stateful firewalls (`INVALID` drop).
- **UDP Scan (`-sU`):** Slow because Linux/Cisco rate-limits `ICMP Port Unreachable` (~1/sec). Often causes `open|filtered` ambiguity.
- **Timing & Noise (`-T0` Paranoid to `-T5` Insane, `masscan`):** `-T4`/`-T5` and `masscan` fire huge parallel SYN bursts easily caught by threshold IDS alerts; `-T0`/`-T1` slow scans spread probes across minutes/hours to evade naive per-second thresholds.

```bash
# Safe authorized lab scan: ARP/ICMP discovery, top 100 TCP ports, version + XML output
sudo nmap -sS -sV --top-ports 100 -T3 -oA lab_audit_scan 192.168.56.0/24

# Compare XML baselines over time using ndiff (spot newly opened rogue ports!)
ndiff yesterday_scan.xml today_scan.xml
```

> **SAMJHO (Hinglish)**
> Nmap `-sS` (SYN scan) ko "half-open" isliye kehte hain kyunki attacker `SYN` bhejta hai, `SYN-ACK` milte hi handshake poora karne ki jagah **`RST`** bhej kar tod deta hai — isliye web server ya SSH logs mein shayad login record na bane, par firewall/IDS mein port scan pakda jaata hai! Aur Windows par FIN/NULL/Xmas scan kaam nahi karta kyunki Windows closed/open dono par `RST` bhej deta hai.

---

## 61.2 SNMP Security vs Network Flow Telemetry (NetFlow, IPFIX, sFlow) (P3-232 to P3-240)

### SNMP Versions & SOC Hardening
- **SNMPv1 / SNMPv2c:** Uses **plaintext community strings** (`public`/`private`). Attackers sniff community strings or brute-force `private` (`UDP 161`) to dump entire **routing/ARP/interface MIB tables** or overwrite router configs!
- **SNMPv3 (`authPriv`):** Enforces User-based Security Model (**USM**) with HMAC-SHA authentication and AES encryption. Also note **SNMP Traps** (unacknowledged `UDP 162` alerts) vs **InformRequests** (acknowledged).

### NetFlow v5/v9, IPFIX & sFlow (The SOC's Black Box Flight Recorder)

When an enterprise handles 40 Gbps of traffic, storing full PCAPs for 90 days is impossible. **Flow telemetry** logs lightweight connection summaries (~1–2% storage of PCAP!) for every conversation:

| Telemetry Standard | Scope & Mechanism | Sampling / Blind Spots |
| :--- | :--- | :--- |
| **NetFlow v5 / v9** | Router/firewall builds 5/7-tuple flow cache (v9 adds templates & IPv6) | **Active timeout** (e.g., 60s–300s) splits long-lived C2 sessions into multiple flow records! |
| **IPFIX (RFC 7011)** | Open IETF standard based on NetFlow v9 + **biflow** (bidirectional bytes in/out) | Best for enterprise SOC correlation |
| **sFlow** | Switch **random packet sampling** (e.g., 1 in 1,000 packets) + interface counters | **Sampling bias:** Can miss short 1-packet DNS queries or tiny C2 commands! |

> **SECURITY LINK — Why Active Timeout Matters in Beaconing Hunts:**
> If an attacker holds a persistent 4-hour encrypted C2 session, a router with a **5-minute Active Timeout** exports a NetFlow record every 5 minutes—making one long-lived tunnel look like periodic 5-minute bursts unless you inspect TCP start flags/session continuity! Conversely, an **Inactive Timeout** (~15–60s) flushes finished short flows quickly.

---

## Lab 61.1: Diff Authorized Scans & Analyze Flow Records

```bash
# 1. Simulate authorized port audit against localhost & save XML + Grepable formats
nmap -sT -sV -p 22,80,443,3306,8080 -oA /tmp/host_baseline 127.0.0.1
grep "open" /tmp/host_baseline.gnmap

# 2. Check if SNMP UDP 161 is listening insecurely on a Linux host
sudo ss -ulnp | grep ":161"
```

---

## Common Mistakes

1. Assuming `open|filtered` in an Nmap UDP scan proves a vulnerable port is open — no ICMP response often means a firewall silently dropped the probe.
2. Relying on `1-in-1000` sampled **sFlow** to detect rare single-packet exploits or low-volume DNS tunneling.
3. Leaving SNMPv2c read/write (`private`) enabled across management interfaces, giving attackers instant network topology enumeration and amplification risk.

---

## Chapter 61 Summary

- Nmap `-sS` breaks handshakes with `RST` (skipping app logs, visible in firewall/IDS); `-sT` completes full TCP; `-sU` produces `open|filtered` ambiguity; `ndiff` catches unexpected newly opened ports.
- Always enforce **SNMPv3 `authPriv`** and disable SNMPv1/2c cleartext communities.
- **NetFlow/IPFIX** summarizes every flow (`src/dst/ports/bytes/packets/start-end`), while **sFlow** samples packets statistically and can miss low-volume threats.

> **SAMJHO (Hinglish)**
> Telemetry mein 2 baatein yaad rakho: (1) **SNMPv1/2c (`public`/`private`) plaintext hai** — attacker network map chura sakta hai, hamesha **SNMPv3 `authPriv`** use karo; (2) **NetFlow/IPFIX** har flow ka summary rakhta hai (no payload, sirf metadata + bytes), jabki **sFlow** random sampling (jaise 1000 mein 1 packet) karta hai to chhoti low-and-slow C2 activity miss kar sakta hai!

---

## Chapter 61 Questions

### Section A: Multiple Choice
1. Why might an attacker running `nmap -sS` (SYN scan) against your server trigger firewall/IDS alerts while leaving zero entries in Nginx's `access.log`?
   A. SYN scans use UDP
   B. `-sS` sends `RST` immediately upon receiving `SYN-ACK`, never completing the TCP 3-way handshake or sending HTTP bytes
   C. Nginx ignores port 80
   D. SYN scans encrypt the HTTP header
2. Which telemetry mechanism relies on statistical random packet sampling (e.g., 1 in 1,024 packets) and may therefore miss brief 2-packet C2 callbacks?
   A. Full PCAP
   B. IPFIX unsampled
   C. **sFlow**
   D. Zeek `conn.log`
3. Why is SNMPv2c unsafe on enterprise network devices compared to SNMPv3 `authPriv`?
   A. SNMPv2c runs over TCP only
   B. SNMPv2c transmits community strings (`public`/`private`) and MIB data in cleartext
   C. SNMPv2c blocks IPFIX export
   D. SNMPv2c requires TLS certificates

### Section B: Short Answer
1. Explain the difference between NetFlow **Active Timeout** and **Inactive Timeout**.
2. Why does Nmap frequently report UDP ports as `open|filtered`?

### Section C: Scenario
1. During an incident, management asks you to retrieve the exact malicious HTTP payload downloaded 25 days ago, but your organization only retains **IPFIX/NetFlow** for 90 days (PCAP retention is 48 hours). What can NetFlow prove and what can it NOT prove?

### Section D: Practical
1. Write an Nmap command to perform an authorized version scan on TCP ports `22, 80, 443, 8443` across `10.10.20.0/24` at polite `-T3` timing and output all formats (`normal`, `XML`, `grepable`).

### Answer Key
- **Section A:** 1-B, 2-C, 3-B
- **Section B:** (1) Active Timeout periodically exports records for long-running ongoing flows (e.g., every 60s–300s) before they finish; Inactive Timeout expires idle flows after no packets are seen for N seconds. (2) Open UDP services often ignore empty probes, and firewalled ports drop probes silently—producing the exact same zero-response behavior.
- **Section C:** NetFlow proves *which internal host talked to which external IP, on which port, when, for how long, and how many bytes/packets were transferred* (confirming large download/exfiltration volume). It **cannot** show payloads, URLs, filenames, or HTTP headers.
- **Section D:** `sudo nmap -sS -sV -p 22,80,443,8443 -T3 -oA scan_10_10_20 10.10.20.0/24`

---

# Chapter 62: Network Performance Anomalies and Layered Incident Troubleshooting

Modules 73 & 74 (SOC/IR Filtered)  |  Index topics P3-241 to P3-259

### Chapter Overview

When an application slows down or drops TLS sessions, SOC analysts are frequently asked: *"Is this a DDoS/MITM attack or just a broken network link?"* Separating **benign network failures** (duplex mismatch, bufferbloat, MTU black holes, DNS timeouts) from **malicious activity** (DoS saturation, inline MITM latency, rogue routes) requires understanding throughput vs goodput, latency/jitter/loss signals, interface drop counters, and a disciplined **7-layer structured troubleshooting methodology**.

After this chapter you will be able to:

- Distinguish link bandwidth, throughput, and **goodput** (`Mbps` vs `MB/s`, protocol overhead, TCP window limits).
- Break down latency (propagation, transmission, processing, queuing) and **bufferbloat** / microburst tail-drop effects.
- Identify root causes of TCP retransmissions, duplicate ACKs, out-of-order segments, and **path asymmetry**.
- Execute a **Structured 7-Layer Troubleshooting Process** (L1 Physical -> L7 Application) separating symptom from root cause (**5 Whys**).
- Apply **Common Failure Patterns** (`APIPA`, duplicate IP, wrong VLAN, DNS-only failure, TLS cert failure, MTU black hole) and **SOC Metrics** (`MTTD`, `MTTR`, `MTTI`).

Prerequisites: Chapters 13 (MTU/MSS), 16 (TCP Flow Control), and 56–60.

---

## 62.1 Throughput, Latency, Loss & Benign vs Attack Clues (P3-241 to P3-249)

| Metric | Definition | Benign Cause | Security / Attack Cause |
| :--- | :--- | :--- | :--- |
| **Bandwidth vs Goodput** | Raw line rate (`1 Gbps = 125 MB/s`) vs actual app payload delivered | Protocol overhead, small TCP window, duplex mismatch | Attacker throttling, covert tunneling overhead |
| **Latency (RTT) & Tail Latency (`p95/p99`)** | Round-trip delay; `p99` shows worst 1% slow requests | Congestion, **bufferbloat** (oversized router queues) | Inline MITM proxy / transparent hijacking, App-layer DoS worker saturation |
| **Packet Loss & Retransmissions** | Missing frames requiring TCP resend (`3 dup ACKs` / RTO) | Failing SFP fiber optic, Wi-Fi interference, microburst tail-drop | **Volumetric DDoS**, firewall state-table drops, IPS inline overload |
| **Jitter** | Variation in packet arrival delay | Unprioritized bulk traffic starving VoIP/real-time streams | Pulse-wave DDoS bursts |

### Quick CLI Performance vs Anomaly Triage

```bash
# 1. Measure per-hop latency & packet loss continuously without guessing (mtr!)
mtr -n -c 20 8.8.8.8                 # Check if packet loss persists past hop X (real drop) vs single hop (ICMP rate-limit)

# 2. Measure exact curl phase timings (DNS vs TCP Connect vs TLS Handshake vs Server TTFB!)
curl -o /dev/null -s -w "dns:%{time_namelookup}s connect:%{time_connect}s tls:%{time_appconnect}s ttfb:%{time_starttransfer}s total:%{time_total}s\n" https://example.com
```

*Tip on `curl -w` timing:* If `time_namelookup` is `4.2s`, it's a **DNS problem**. If `time_connect` is slow, it's **TCP/Routing/SYN-drop**. If `time_appconnect` spikes, it's **TLS inspection/cert OCSP check**. If `time_starttransfer` (TTFB) spikes after TLS succeeds, it's **backend app / database DoS**!

> **SAMJHO (Hinglish)**
> Jab bhi user bole "site slow chal rahi hai ya attack ho raha hai?", **`curl -w` aur `mtr`** se 10 second mein sach bahar aata hai: `time_namelookup` slow matlab DNS issue; `time_connect` slow matlab routing/SYN drop; `time_appconnect` slow matlab TLS/cert check; aur `time_starttransfer` (TTFB) slow matlab server/DB par load ya L7 DoS attack!

---

## 62.2 Structured Layered Troubleshooting & Common Failure Patterns (P3-250 to P3-259)

Never troubleshoot randomly—follow a consistent **Bottom-Up (L1->L7)** or **Divide-and-Conquer (L3/L4 first)** workflow, documenting every hypothesis and evidence timestamp (`UTC`) in the ticket:

1. **Define Scope & Baseline:** Single user vs whole subnet vs entire org? Did a firewall change or BGP update happen right before `T0`?
2. **Layer 1 & 2 Check:** Link LEDs, CRC/RX errors (`ethtool -S`), speed/duplex mismatch, VLAN tag, STP blocking, MAC table (`CAM`), **ARP conflict / duplicate IP**.
3. **Layer 3 & 4 Check:** Valid IP (not `169.254.x.x` APIPA), default gateway reachable, `ip route get` / `route print`, asymmetric routing, **Path MTU** (`ping -M do -s 1472`), TCP handshake (`Test-NetConnection` / `nc -zv`).
4. **Layer 7 & Security Policy Check:** DNS resolution (`dig` + `getent`), TLS cert validity/chain, HTTP status, firewall/proxy deny logs, PCAP correlation.

### Instant Pattern Recognition Table for L1/L2 SOC & Ops

| Symptom | Most Likely Root Cause | Immediate Verification Command |
| :--- | :--- | :--- |
| IP starts with `169.254.x.x` | **APIPA** — DHCP failed or DHCP starvation attack | `ipconfig /all` + check switch DHCP snooping / scope |
| Can ping `8.8.8.8`, cannot browse `google.com` | **DNS-only failure** (wrong Option 6 DNS, blocked UDP/TCP 53, rogue `/etc/hosts`) | `dig @8.8.8.8 google.com` vs `getent hosts google.com` |
| Ping works, SSH connects, SCP/HTTPS freezes | **MTU / PMTU Black Hole** (`DF=1` + blocked ICMP Type 3 Code 4) | `ping -M do -s 1472 <dst>` (Linux) / `ping -f -l 1472 <dst>` (Win) |
| Intermittent flips between two MACs for 1 IP | **Duplicate IP conflict** OR **ARP Spoofing** | `arp -a` / `ip neigh` + switch `show mac address-table` |
| TCP handshake works, browser shows cert error | **TLS Inspection proxy untrusted root CA** OR **MITM / expired cert** | `openssl s_client -connect host:443 -showcerts` |

### Key Troubleshooting & SOC Operational Metrics
- **MTTD (Mean Time to Detect):** Average time from malicious event start (`dwell time` onset) to SOC alert detection.
- **MTTI / MTTR (Mean Time to Investigate / Respond & Recover):** Time from alert to containment and verified full restoration.
- **Root Cause Analysis (RCA) & 5 Whys:** Separates immediate symptom (*"Firewall dropped packets"*) from true root cause (*"Change ticket pushed unvalidated rule before testing"*).

---

## Lab 62.1: Layered Connectivity & MTU Black-Hole Verification

```bash
# 1. Step-by-step layered diagnostic against a target service
ip -br addr                                      # L1/L2/L3: interface UP and non-APIPA IP?
ping -c 3 $(ip route | awk '/default/ {print $3; exit}')  # L3: default gateway reachable?
ping -M do -s 1472 -c 2 1.1.1.1                  # L3 MTU: 1472 + 28 ICMP/IP = 1500 byte test
getent hosts example.com                         # L7 DNS: system name resolution works?
nc -zv -w 3 example.com 443                      # L4 TCP: port 443 handshake succeeds?
```

---

## Common Mistakes

1. Treating intermediate router hop loss in `traceroute`/`mtr` as real packet loss when final destination shows `0%` loss (routers simply rate-limit ICMP TTL-exceeded replies).
2. Confusing **Mbps** (megabits/sec, network speed) with **MB/s** (megabytes/sec, file transfer rate; divide Mbps by 8!).
3. Closing an incident ticket after rebooting a box without performing **5-Whys RCA** and verifying rollback/fix validation.

---

## Chapter 62 Summary

- Separate benign congestion/duplex/MTU failures from DoS/MITM attacks using **`curl -w`** phase timing, **`mtr`**, and interface error counters.
- Follow structured **7-layer troubleshooting** and recognize classic failure signatures immediately (`APIPA`, DNS-only failure, PMTU black hole, duplicate IP/ARP conflict, untrusted TLS cert).
- Track **MTTD/MTTR** and document root cause (`5 Whys`), UTC timestamps, and evidence hashes in every post-incident review.

> **SAMJHO (Hinglish)**
> Layered Troubleshooting + Failure Patterns yaad rahe to L1/L2 SOC + Network Ops dono interviews smooth nikalte hain:
> - `169.254.x.x` = DHCP fail ya Starvation attack
> - IP ping chalta hai, naam nahi = DNS failure
> - Ping/SSH chalta hai, bada HTTPS/SCP hang = **MTU Black Hole** (`ping -M do -s 1472`)
> - `mtr` mein beech ka ek hop loss dikhaye par aakhiri hop 0% loss = router ICMP rate-limit kar raha hai, network bilkul theek hai!

---

## Chapter 62 Questions

### Section A: Multiple Choice
1. In an `mtr` report to `8.8.8.8`, Hop 3 shows `65%` packet loss, while Hops 4–8 and the final destination `8.8.8.8` show `0%` packet loss and normal latency. What does this mean?
   A. Hop 3 is dropping 65% of customer traffic
   B. Hop 3's CPU is rate-limiting ICMP Time-Exceeded replies to traceroute probes; transit forwarding is healthy
   C. An attacker is MITM-ing Hop 8
   D. DNS has failed
2. A remote VPN user can `ping` internal servers and establish small SSH logins, but every large HTTPS page load or file upload hangs indefinitely. Which test pinpoints the cause?
   A. `ipconfig /flushdns`
   B. `ping -f -l 1472 <target>` (Windows) / `ping -M do -s 1472 <target>` (Linux) to detect a **PMTU Black Hole**
   C. `arp -d`
   D. Checking `Cache-Control`
3. In `curl -w` output (`dns:0.01s connect:0.02s tls:0.04s ttfb:9.80s`), where is the bottleneck?
   A. DNS resolution
   B. TCP 3-way handshake
   C. TLS handshake
   D. Backend application / server processing (`Time To First Byte`)

### Section B: Short Answer
1. Explain the difference between Throughput and Goodput (`Mbps` vs `MB/s`).
2. Why does measuring the **99th percentile (`p99`)** latency matter more than average latency during incident detection?

### Section C: Scenario
1. Users in Branch B report "internet is completely dead", yet `ping 1.1.1.1` succeeds (`12ms`) and `Test-NetConnection 1.1.1.1 -Port 443` succeeds. Only browser URLs fail with `ERR_NAME_NOT_RESOLVED`. Narrow down the exact failing layer and list 3 probable causes.

### Section D: Practical
1. Write a single `curl` command that discards the response body and outputs exact timings for DNS lookup, TCP connect, TLS handshake, and Time-To-First-Byte (`TTFB`) against `https://portal.lab.local`.

### Answer Key
- **Section A:** 1-B, 2-B, 3-D
- **Section B:** (1) Throughput is total bits transferred per second across the link including headers/retransmissions (`Mbps`); Goodput is usable application payload delivered (`MB/s` = Mbps / 8 minus overhead). (2) Averages hide severe tail spikes caused by microbursts, bufferbloat, or targeted L7 exhaustion affecting critical transactions.
- **Section C:** **Layer 7 / DNS-only failure.** Probable causes: (a) DHCP Option 6 handed out an unreachable/wrong DNS server IP, (b) firewall blocking outbound `UDP/TCP 53`, (c) recursive resolver outage or corrupted local `hosts`/NRPT config.
- **Section D:** `curl -o /dev/null -s -w "dns:%{time_namelookup}s connect:%{time_connect}s tls:%{time_appconnect}s ttfb:%{time_starttransfer}s\n" https://portal.lab.local`
