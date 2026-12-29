import type { CuratedTopicSpec } from '../../../types/learning';

export const CURATED_VISUAL_TOPICS: CuratedTopicSpec[] = [
  // ── VOLUME 1: FOUNDATIONS (Ch 1–21) — 64 Topics ──
  { id: 'v1-c1-planes', chapterId: 'networking-vol1-ch1', sectionTokens: ['1.5'], title: 'Control Plane vs Data Plane vs Management Plane', objective: 'See how routing brains calculate paths separately from hardware forwarding.', difficulty: 'Learn', primitive: 'link-fail-graph' },
  { id: 'v1-c1-models', chapterId: 'networking-vol1-ch1', sectionTokens: ['1.6', '1.7'], title: 'Client-Server vs Peer-to-Peer Models', objective: 'Compare centralized request/response servers with direct peer sharing.', difficulty: 'Learn', primitive: 'split-compare' },
  { id: 'v1-c1-nat-edge', chapterId: 'networking-vol1-ch1', sectionTokens: ['1.10'], title: 'Private LAN vs Public Internet Edge', objective: 'Follow how private RFC 1918 traffic crosses the gateway router onto WAN.', difficulty: 'Learn', primitive: 'hop-diff-table' },
  { id: 'v1-c1-topologies', chapterId: 'networking-vol1-ch1', sectionTokens: ['1.11', '1.12'], title: 'Network Topologies & Fault Isolation', objective: 'Test how cable breaks affect Bus, Star, Ring, Mesh, and Hybrid networks.', difficulty: 'Learn', primitive: 'link-fail-graph' },

  { id: 'v1-c2-duplex', chapterId: 'networking-vol1-ch2', sectionTokens: ['2.6'], title: 'Simplex, Half-Duplex & Full-Duplex', objective: 'Observe signal direction, collision risk on half-duplex hubs, and duplex mismatch.', difficulty: 'Learn', primitive: 'slider-gauge' },
  { id: 'v1-c2-cast', chapterId: 'networking-vol1-ch2', sectionTokens: ['2.9', '2.10'], title: 'Unicast, Broadcast, Multicast & Anycast', objective: 'Compare 1-to-1, LAN broadcast boundaries, group multicast, and nearest Anycast.', difficulty: 'Learn', primitive: 'link-fail-graph' },
  { id: 'v1-c2-perf', chapterId: 'networking-vol1-ch2', sectionTokens: ['2.11', '2.12', '2.13', '2.14', '2.15', '2.18'], title: 'Bandwidth, Throughput, Goodput, Latency & Jitter', objective: 'Separate pipe capacity from useful payload speed, distance delay, and queue spikes.', difficulty: 'Explore', primitive: 'slider-gauge' },

  { id: 'v1-c3-osi', chapterId: 'networking-vol1-ch3', sectionTokens: ['3.2', '3.8'], title: 'OSI 7 Layers vs TCP/IP 4 Layers', objective: 'Inspect each layer role and map real devices to OSI boundaries.', difficulty: 'Learn', primitive: 'byte-map' },
  { id: 'v1-c3-encap', chapterId: 'networking-vol1-ch3', sectionTokens: ['3.9', '3.10', '3.11', '3.12'], title: 'PDUs, Encapsulation & Decapsulation', objective: 'Peel headers down the sender stack (Data->Segment->Packet->Frame) and back up.', difficulty: 'Learn', primitive: 'byte-map' },
  { id: 'v1-c3-mux', chapterId: 'networking-vol1-ch3', sectionTokens: ['3.13', '3.16'], title: 'Port Multiplexing & Real Traffic Mapping', objective: 'Trace multiple app streams sharing one IP via transport ports.', difficulty: 'Explore', primitive: 'table-walker' },

  { id: 'v1-c4-copper', chapterId: 'networking-vol1-ch4', sectionTokens: ['4.2', '4.3', '4.5'], title: 'Twisted-Pair Crosstalk & PoE Delivery', objective: 'See how wire twisting cancels EMI noise and carries DC power with data.', difficulty: 'Learn', primitive: 'slider-gauge' },
  { id: 'v1-c4-fiber', chapterId: 'networking-vol1-ch4', sectionTokens: ['4.7', '4.8', '4.9'], title: 'Single-Mode vs Multi-Mode Optical Fiber', objective: 'Compare narrow laser cores for long-haul km links against wider LED modal dispersion.', difficulty: 'Learn', primitive: 'split-compare' },

  { id: 'v1-c5-mod', chapterId: 'networking-vol1-ch5', sectionTokens: ['5.1', '5.4', '5.5'], title: 'Line Coding & Carrier Modulation', objective: 'Contrast digital NRZ/Manchester transitions with ASK/FSK/PSK modulation.', difficulty: 'Learn', primitive: 'slider-gauge' },
  { id: 'v1-c5-mux', chapterId: 'networking-vol1-ch5', sectionTokens: ['5.6'], title: 'FDM, TDM & WDM Multiplexing', objective: 'Share one physical channel by frequency bands, time slots, or light wavelengths.', difficulty: 'Explore', primitive: 'byte-map' },
  { id: 'v1-c5-snr', chapterId: 'networking-vol1-ch5', sectionTokens: ['5.7', '5.8', '5.9'], title: 'Impairments, SNR & Channel Capacity', objective: 'Lower signal-to-noise ratio and watch Shannon capacity collapse under noise.', difficulty: 'Explore', primitive: 'slider-gauge' },

  { id: 'v1-c6-frame', chapterId: 'networking-vol1-ch6', sectionTokens: ['6.3', '6.4'], title: 'Ethernet II Frame Anatomy & EtherType', objective: 'Click preamble, Dst/Src MAC, EtherType, Payload, and 4-byte FCS bytes.', difficulty: 'Learn', primitive: 'byte-map' },
  { id: 'v1-c6-csma', chapterId: 'networking-vol1-ch6', sectionTokens: ['6.5'], title: 'CSMA/CD Collision & Exponential Backoff', objective: 'Trigger simultaneous transmit on a legacy bus/hub and watch random backoff.', difficulty: 'Learn', primitive: 'sequence-ladder' },
  { id: 'v1-c6-domains', chapterId: 'networking-vol1-ch6', sectionTokens: ['6.6', '6.7'], title: 'Collision Domains vs Broadcast Domains', objective: 'Count separate collision and broadcast domains across Hubs, Switches, and Routers.', difficulty: 'Learn', primitive: 'link-fail-graph' },

  { id: 'v1-c7-mac', chapterId: 'networking-vol1-ch7', sectionTokens: ['7.1', '7.2', '7.3'], title: 'MAC Address Format (OUI + NIC) & Spoofing', objective: 'Inspect 48-bit OUI vendor prefix, unicast/multicast bit, and randomization.', difficulty: 'Learn', primitive: 'byte-map' },
  { id: 'v1-c7-cam', chapterId: 'networking-vol1-ch7', sectionTokens: ['7.5', '7.7'], title: 'Switch CAM / MAC Learning & Unknown Flooding', objective: 'Watch a switch learn source MACs per port and flood only unknown destinations.', difficulty: 'Learn', primitive: 'table-walker' },
  { id: 'v1-c7-macflood', chapterId: 'networking-vol1-ch7', sectionTokens: ['7.9', '7.10'], title: 'MAC Flooding Attack vs Port Security', objective: 'Overflow a switch CAM table and block it with Port Security limits.', difficulty: 'Explore', primitive: 'split-compare' },

  { id: 'v1-c8-vlan', chapterId: 'networking-vol1-ch8', sectionTokens: ['8.1', '8.2'], title: 'VLAN Segmentation & Access vs Trunk Ports', objective: 'Isolate broadcast domains across two VLANs on one switch.', difficulty: 'Learn', primitive: 'link-fail-graph' },
  { id: 'v1-c8-8021q', chapterId: 'networking-vol1-ch8', sectionTokens: ['8.3'], title: 'IEEE 802.1Q Tag Injection Inside Frame', objective: 'See where the 4-byte 0x8100 TPID + 12-bit VID inserts inside trunk frames.', difficulty: 'Learn', primitive: 'byte-map' },
  { id: 'v1-c8-intervlan', chapterId: 'networking-vol1-ch8', sectionTokens: ['8.4'], title: 'Inter-VLAN Routing (ROAS vs L3 SVI)', objective: 'Follow traffic leaving VLAN 10, crossing a trunk to Router/SVI, returning to VLAN 20.', difficulty: 'Explore', primitive: 'hop-diff-table' },
  { id: 'v1-c8-stp', chapterId: 'networking-vol1-ch8', sectionTokens: ['8.7', '8.8', '8.9', '8.10'], title: 'L2 Loops & Spanning Tree (STP) Port Blocking', objective: 'Change bridge priority to elect a Root Bridge and prevent broadcast storms.', difficulty: 'Explore', primitive: 'link-fail-graph' },

  { id: 'v1-c9-lacp', chapterId: 'networking-vol1-ch9', sectionTokens: ['9.1', '9.2', '9.4'], title: 'LACP EtherChannel Aggregation & Load Hashing', objective: 'Bundle parallel switch links and pull one cable to watch instant hash failover.', difficulty: 'Learn', primitive: 'link-fail-graph' },
  { id: 'v1-c9-fault', chapterId: 'networking-vol1-ch9', sectionTokens: ['9.6'], title: 'Bundle Speed/Mode Mismatch Diagnostics', objective: 'Spot why mismatched speed or passive/passive LACP fails to bundle.', difficulty: 'Explore', primitive: 'split-compare' },

  { id: 'v1-c10-bin', chapterId: 'networking-vol1-ch10', sectionTokens: ['10.1', '10.2', '10.3'], title: 'Binary Bit Weights (128..1) & Subnet Mask Split', objective: 'Toggle individual 8/32 bits and observe live binary-to-decimal conversion.', difficulty: 'Learn', primitive: 'bit-strip' },
  { id: 'v1-c10-cidr', chapterId: 'networking-vol1-ch10', sectionTokens: ['10.4', '10.5', '10.6', '10.7'], title: 'CIDR Prefix Slider & Bitwise AND Network Calculation', objective: 'Slide /8 to /30 to calculate Network, Broadcast, First/Last Host, and Usable Count.', difficulty: 'Learn', primitive: 'bit-strip' },
  { id: 'v1-c10-vlsm', chapterId: 'networking-vol1-ch10', sectionTokens: ['10.8'], title: 'VLSM Variable-Length Subnet Allocation', objective: 'Allocate largest-first subnets inside a /24 block without overlaps or wasted IPs.', difficulty: 'Explore', primitive: 'bit-strip' },
  { id: 'v1-c10-hdr', chapterId: 'networking-vol1-ch10', sectionTokens: ['10.9', '10.13'], title: 'Route Summarization & IPv4 20-Byte Header', objective: 'Inspect IPv4 TTL, Protocol, Flags, and prefix aggregation boundaries.', difficulty: 'Explore', primitive: 'byte-map' },

  { id: 'v1-c11-v6fmt', chapterId: 'networking-vol1-ch11', sectionTokens: ['11.2', '11.4'], title: 'IPv6 Zero Compression (::) & EUI-64', objective: 'Strip leading zeros, apply :: compression safely once, and see MAC-to-EUI64 flip.', difficulty: 'Learn', primitive: 'bit-strip' },
  { id: 'v1-c11-ndp', chapterId: 'networking-vol1-ch11', sectionTokens: ['11.5', '11.6'], title: 'SLAAC & Neighbor Discovery (NDP RS/RA/NS/NA)', objective: 'Step through IPv6 multicast NS/NA replacing IPv4 broadcast ARP.', difficulty: 'Learn', primitive: 'sequence-ladder' },
  { id: 'v1-c11-hdr', chapterId: 'networking-vol1-ch11', sectionTokens: ['11.7', '11.8'], title: 'Fixed 40B IPv6 Header & Transition Modes', objective: 'Compare simplified IPv6 Next Header design with IPv4 and Dual-Stack/Tunneling.', difficulty: 'Explore', primitive: 'byte-map' },

  { id: 'v1-c12-arp', chapterId: 'networking-vol1-ch12', sectionTokens: ['12.1', '12.2', '12.4'], title: 'ARP Resolution Flow & Cache Learning', objective: 'Follow Broadcast ARP Who-Has -> Unicast Reply -> ARP Table update.', difficulty: 'Learn', primitive: 'sequence-ladder' },
  { id: 'v1-c12-arpspoof', chapterId: 'networking-vol1-ch12', sectionTokens: ['12.6'], title: 'ARP Spoofing (Poisoned Cache MitM)', objective: 'Inject unsolicited Gratuitous ARP replies and watch victim traffic divert.', difficulty: 'Explore', primitive: 'split-compare' },
  { id: 'v1-c12-ping', chapterId: 'networking-vol1-ch12', sectionTokens: ['12.8'], title: 'ICMP Echo Request & Reply', objective: 'Trace ICMP Type 8 Request and Type 0 Reply across gateway hops.', difficulty: 'Learn', primitive: 'sequence-ladder' },
  { id: 'v1-c12-trace', chapterId: 'networking-vol1-ch12', sectionTokens: ['12.9'], title: 'Traceroute TTL=1, 2, 3 Hop Expiry Discovery', objective: 'Watch each router decrement TTL to 0 and send ICMP Time Exceeded back.', difficulty: 'Learn', primitive: 'hop-diff-table' },

  { id: 'v1-c13-mtu', chapterId: 'networking-vol1-ch13', sectionTokens: ['13.1', '13.2', '13.3'], title: 'MTU, MSS & IPv4 Packet Fragmentation Math', objective: 'Lower MTU and watch payload split into 8-byte aligned fragments with MF and Offset.', difficulty: 'Learn', primitive: 'byte-map' },
  { id: 'v1-c13-pmtud', chapterId: 'networking-vol1-ch13', sectionTokens: ['13.4', '13.5', '13.6', '13.8'], title: 'Path MTU Discovery (PMTUD) & Tunnel Black Hole', objective: 'Toggle DF=1 and blocked ICMP Fragmentation Needed to recreate a black hole.', difficulty: 'Explore', primitive: 'link-fail-graph' },

  { id: 'v1-c14-tuple', chapterId: 'networking-vol1-ch14', sectionTokens: ['14.3', '14.5'], title: '5-Tuple Sockets & Simultaneous Streams', objective: 'Track multiple connections sharing one server IP by ephemeral source ports.', difficulty: 'Learn', primitive: 'table-walker' },
  { id: 'v1-c14-state', chapterId: 'networking-vol1-ch14', sectionTokens: ['14.6', '14.7', '14.8'], title: 'Stateful Firewalls & Ephemeral Port Tracking', objective: 'Contrast connection tracking entries against port scans and NAT translations.', difficulty: 'Explore', primitive: 'rule-funnel' },

  { id: 'v1-c15-hdr', chapterId: 'networking-vol1-ch15', sectionTokens: ['15.2', '15.3'], title: 'TCP 20-Byte Header & 6 Control Flags', objective: 'Inspect Sequence, Ack, Window Size, Options (MSS/SACK), and Flag combinations.', difficulty: 'Learn', primitive: 'byte-map' },
  { id: 'v1-c15-hs', chapterId: 'networking-vol1-ch15', sectionTokens: ['15.4'], title: 'TCP Three-Way Handshake (SYN / SYN-ACK / ACK)', objective: 'Step through sequence/ack math, drop packets for RTO backoff, and predict Ack.', difficulty: 'Learn', primitive: 'sequence-ladder' },
  { id: 'v1-c15-fsm', chapterId: 'networking-vol1-ch15', sectionTokens: ['15.5', '15.6'], title: 'TCP 4-Way Termination & Socket State Machine', objective: 'Trigger SYN/ACK/FIN/RST events across LISTEN, ESTABLISHED, CLOSE_WAIT, TIME_WAIT.', difficulty: 'Explore', primitive: 'state-machine' },
  { id: 'v1-c15-atk', chapterId: 'networking-vol1-ch15', sectionTokens: ['15.7'], title: 'TCP SYN Flood & Reset (RST) Injection', objective: 'Watch half-open SYN_RCVD queues fill without final ACK completion.', difficulty: 'Explore', primitive: 'split-compare' },

  { id: 'v1-c16-retx', chapterId: 'networking-vol1-ch16', sectionTokens: ['16.2', '16.3'], title: 'Cumulative ACK, Triple Dup-ACK & Fast Retransmit', objective: 'Lose segment #2 and observe 3 duplicate ACKs triggering instant resend before RTO.', difficulty: 'Explore', primitive: 'sequence-ladder' },
  { id: 'v1-c16-rwnd', chapterId: 'networking-vol1-ch16', sectionTokens: ['16.4'], title: 'Flow Control & Sliding Receive Window (rwnd)', objective: 'Adjust app drain speed and watch zero-window stops prevent buffer overflow.', difficulty: 'Explore', primitive: 'state-machine' },
  { id: 'v1-c16-cwnd', chapterId: 'networking-vol1-ch16', sectionTokens: ['16.5'], title: 'Congestion Control: Slow Start & Sawtooth (cwnd)', objective: 'Plot exponential Slow Start, linear Avoidance, and packet-loss cwnd collapse.', difficulty: 'Explore', primitive: 'state-machine' },

  { id: 'v1-c17-udp', chapterId: 'networking-vol1-ch17', sectionTokens: ['17.1', '17.2', '17.3'], title: '8-Byte UDP Header vs TCP Overhead', objective: 'Inspect lean Src/Dst Port/Length/Checksum structure with zero handshake delay.', difficulty: 'Learn', primitive: 'byte-map' },
  { id: 'v1-c17-atk', chapterId: 'networking-vol1-ch17', sectionTokens: ['17.7', '17.8'], title: 'UDP Scanning & Reflection Amplification', objective: 'Trigger ICMP Port Unreachable vs firewall silence and UDP reflection spikes.', difficulty: 'Explore', primitive: 'split-compare' },

  { id: 'v1-c18-lpm', chapterId: 'networking-vol1-ch18', sectionTokens: ['18.2', '18.3'], title: 'Routing Table Lookup & Longest Prefix Match', objective: 'Test any Destination IP to see why /28 beats /24 beats 0.0.0.0/0 default route.', difficulty: 'Learn', primitive: 'table-walker' },
  { id: 'v1-c18-ad', chapterId: 'networking-vol1-ch18', sectionTokens: ['18.4', '18.5'], title: 'Administrative Distance vs Metric Tie-Breaking', objective: 'Resolve competing OSPF, Static, and RIP candidates for the same prefix.', difficulty: 'Explore', primitive: 'table-walker' },
  { id: 'v1-c18-hops', chapterId: 'networking-vol1-ch18', sectionTokens: ['18.7'], title: 'L2 MAC Hop Rewrite vs End-to-End L3 IP', objective: 'Inspect packet header changes at every router interface hop by hop.', difficulty: 'Learn', primitive: 'hop-diff-table' },

  { id: 'v1-c19-static', chapterId: 'networking-vol1-ch19', sectionTokens: ['19.3', '19.4', '19.5'], title: 'Default, Summary & Floating Static Backup Routes', objective: 'Pull the primary interface to trigger higher-AD floating static failover.', difficulty: 'Learn', primitive: 'link-fail-graph' },
  { id: 'v1-c19-loop', chapterId: 'networking-vol1-ch19', sectionTokens: ['19.6', '19.8'], title: 'Asymmetric Static Paths & Null0 Blackhole Drops', objective: 'Trace packets dropping via Null0 anti-loop or broken asymmetric return paths.', difficulty: 'Explore', primitive: 'hop-diff-table' },

  { id: 'v1-c20-dvls', chapterId: 'networking-vol1-ch20', sectionTokens: ['20.2', '20.3', '20.4'], title: 'Distance-Vector Hop Limits vs Link-State SPF', objective: 'Break a link to contrast RIP 15-hop counting-to-infinity with OSPF SPF convergence.', difficulty: 'Explore', primitive: 'link-fail-graph' },
  { id: 'v1-c20-ospf', chapterId: 'networking-vol1-ch20', sectionTokens: ['20.5'], title: 'OSPF Areas, Neighbour States & DR/BDR Election', objective: 'Step Down->Init->2-Way->Full and test OSPF link-cost shortest path shift.', difficulty: 'Explore', primitive: 'state-machine' },
  { id: 'v1-c20-auth', chapterId: 'networking-vol1-ch20', sectionTokens: ['20.8'], title: 'Dynamic Routing Spoof vs Cryptographic Auth', objective: 'Simulate rogue route injection stopped by MD5/SHA neighbor authentication.', difficulty: 'Analyst', primitive: 'split-compare' },

  { id: 'v1-c21-ebgp', chapterId: 'networking-vol1-ch21', sectionTokens: ['21.1', '21.2', '21.3'], title: 'Autonomous Systems, eBGP vs iBGP & FSM', objective: 'Trace cross-AS prefix advertisements and AS-Path loop rejection.', difficulty: 'Learn', primitive: 'link-fail-graph' },
  { id: 'v1-c21-path', chapterId: 'networking-vol1-ch21', sectionTokens: ['21.4'], title: 'BGP Best-Path Attribute Waterfall', objective: 'Evaluate Weight -> Local Pref -> AS-Path Length -> MED tie-breakers.', difficulty: 'Explore', primitive: 'rule-funnel' },
  { id: 'v1-c21-hijack', chapterId: 'networking-vol1-ch21', sectionTokens: ['21.7', '21.8'], title: 'BGP More-Specific Prefix Hijack vs RPKI ROA', objective: 'Inject an unauthorized /24 hijack announcement and enable RPKI invalid drop.', difficulty: 'Analyst', primitive: 'link-fail-graph' },

  // ── VOLUME 2: SERVICES, DEVICES & DEFENCE (Ch 22–46) — 66 Topics ──
  { id: 'v2-c22-dns', chapterId: 'networking-vol2-ch22', sectionTokens: ['22.3', '22.4', '22.6'], title: 'Recursive vs Iterative DNS Resolution & TTL Cache', objective: 'Walk Stub Resolver -> Recursive -> Root -> TLD -> Authoritative queries.', difficulty: 'Learn', primitive: 'sequence-ladder' },
  { id: 'v2-c22-dhcp', chapterId: 'networking-vol2-ch22', sectionTokens: ['22.10', '22.12'], title: 'DHCP DORA Exchange & Rogue DHCP Race', objective: 'Follow Discover/Offer/Request/Ack and race condition when rogue responds first.', difficulty: 'Learn', primitive: 'sequence-ladder' },
  { id: 'v2-c22-ntp', chapterId: 'networking-vol2-ch22', sectionTokens: ['22.13', '22.14'], title: 'NTP Stratum Hierarchy & Clock Drift Evasion', objective: 'Inspect Stratum 0->1->2 synchronization and why log skew corrupts IR timelines.', difficulty: 'Explore', primitive: 'split-compare' },
  { id: 'v2-c22-snmp', chapterId: 'networking-vol2-ch22', sectionTokens: ['22.15', '22.16', '22.17'], title: 'SNMPv3 Poll vs Unsolicited Syslog Telemetry', objective: 'Compare manager-pulled MIB queries with event-driven UDP/TLS Syslog push.', difficulty: 'Learn', primitive: 'split-compare' },

  { id: 'v2-c23-ports', chapterId: 'networking-vol2-ch23', sectionTokens: ['23.1'], title: 'Port Forwarding & Non-Standard Port Fallacy', objective: 'Understand why Port 443 does not guarantee HTTPS protocol inside the payload.', difficulty: 'Learn', primitive: 'table-walker' },
  { id: 'v2-c23-disc', chapterId: 'networking-vol2-ch23', sectionTokens: ['23.7', '23.8', '23.9', '23.10'], title: 'CDP/LLDP Neighbor Ads vs LLMNR/mDNS Poisoning', objective: 'Watch broadcast discovery queries get answered by a rogue local responder.', difficulty: 'Explore', primitive: 'sequence-ladder' },

  { id: 'v2-c24-http', chapterId: 'networking-vol2-ch24', sectionTokens: ['24.2', '24.4'], title: 'HTTP Message Framing & URI Parsing', objective: 'Inspect Request Line, Host header, Content-Length boundary, and URL path.', difficulty: 'Learn', primitive: 'byte-map' },
  { id: 'v2-c24-cache', chapterId: 'networking-vol2-ch24', sectionTokens: ['24.8', '24.9', '24.11'], title: 'Keep-Alive, Redirect Chains & ETag 304 Caching', objective: 'Trace 301/302 hops and conditional If-None-Match returning 304 Not Modified.', difficulty: 'Explore', primitive: 'sequence-ladder' },
  { id: 'v2-c24-auth', chapterId: 'networking-vol2-ch24', sectionTokens: ['24.12'], title: 'HTTP 401 Unauthorized vs 403 Forbidden', objective: 'Separate missing/invalid identity (401 Challenge) from denied permission (403).', difficulty: 'Learn', primitive: 'split-compare' },

  { id: 'v2-c25-tls', chapterId: 'networking-vol2-ch25', sectionTokens: ['25.4', '25.5'], title: 'TLS 1.3 (1-RTT) vs TLS 1.2 (2-RTT) Handshake', objective: 'Compare round-trips, key shares, and what an on-path passive sniffer still sees.', difficulty: 'Learn', primitive: 'sequence-ladder' },
  { id: 'v2-c25-pki', chapterId: 'networking-vol2-ch25', sectionTokens: ['25.6', '25.7', '25.8'], title: 'X.509 Certificate Trust Chain Validation', objective: 'Break Root, Intermediate, Expiry, or SAN hostname and see validation fail.', difficulty: 'Explore', primitive: 'split-compare' },
  { id: 'v2-c25-mtls', chapterId: 'networking-vol2-ch25', sectionTokens: ['25.10'], title: 'Mutual TLS (mTLS) Bidirectional Auth', objective: 'Follow both server and client presenting signed certificates before session keys.', difficulty: 'Explore', primitive: 'sequence-ladder' },
  { id: 'v2-c25-proxy', chapterId: 'networking-vol2-ch25', sectionTokens: ['25.11'], title: 'TLS Break-and-Inspect Proxy vs E2E Encryption', objective: 'See where enterprise proxies terminate TLS cleanly with trusted internal root CAs.', difficulty: 'Analyst', primitive: 'hop-diff-table' },

  { id: 'v2-c26-relay', chapterId: 'networking-vol2-ch26', sectionTokens: ['26.2', '26.5', '26.6', '26.7'], title: 'SMTP Relay & IMAP Sync vs POP3 Download', objective: 'Follow MUA -> MTA -> DNS MX -> Receiving MTA -> Mailbox access modes.', difficulty: 'Learn', primitive: 'sequence-ladder' },
  { id: 'v2-c26-auth', chapterId: 'networking-vol2-ch26', sectionTokens: ['26.8', '26.9', '26.10'], title: 'Email Auth Triad: SPF, DKIM & DMARC Alignment', objective: 'Test Envelope-From SPF IP check, DKIM body signature, and Header-From alignment.', difficulty: 'Explore', primitive: 'rule-funnel' },
  { id: 'v2-c26-phish', chapterId: 'networking-vol2-ch26', sectionTokens: ['26.13'], title: 'Received Headers & Spoofed Display-Name Trace', objective: 'Read Received hops bottom-to-top to spot real sending origin behind forged From.', difficulty: 'Analyst', primitive: 'hop-diff-table' },

  { id: 'v2-c27-ssh', chapterId: 'networking-vol2-ch27', sectionTokens: ['27.2', '27.3', '27.4', '27.5'], title: 'Telnet Cleartext Exposure vs SSH Key Verification', objective: 'Compare raw sniffer output against SSH encrypted session + known_hosts TOFU check.', difficulty: 'Learn', primitive: 'split-compare' },
  { id: 'v2-c27-tunnels', chapterId: 'networking-vol2-ch27', sectionTokens: ['27.6'], title: 'SSH Local (-L), Remote (-R) & Dynamic SOCKS (-D) Tunnels', objective: 'Switch -L/-R/-D directions to watch how traffic pivots through the SSH bastion.', difficulty: 'Explore', primitive: 'link-fail-graph' },
  { id: 'v2-c27-rdp', chapterId: 'networking-vol2-ch27', sectionTokens: ['27.7', '27.8'], title: 'RDP Pre-Auth Exposure vs NLA (Network Level Auth)', objective: 'Block pre-login GUI memory attacks by gating RDP behind CredSSP/NLA first.', difficulty: 'Explore', primitive: 'split-compare' },

  { id: 'v2-c28-ftp', chapterId: 'networking-vol2-ch28', sectionTokens: ['28.2', '28.3', '28.4'], title: 'FTP Active Mode vs Passive Mode vs SFTP', objective: 'See why Active FTP breaks client firewalls while Passive/SFTP keep outbound initiation.', difficulty: 'Learn', primitive: 'sequence-ladder' },
  { id: 'v2-c28-smb', chapterId: 'networking-vol2-ch28', sectionTokens: ['28.6', '28.7'], title: 'SMB 445 Session Setup, Signing & NTLM Relay', objective: 'Observe SMB negotiate -> session setup and why SMB Signing blocks NTLM relay.', difficulty: 'Explore', primitive: 'sequence-ladder' },
  { id: 'v2-c28-ldap', chapterId: 'networking-vol2-ch28', sectionTokens: ['28.9', '28.10', '28.12'], title: 'LDAP Directory Tree, Bind & Kerberos AD Auth', objective: 'Walk LDAP BaseDN subtree lookup vs LDAPS 636 encrypted bind.', difficulty: 'Explore', primitive: 'table-walker' },

  { id: 'v2-c29-csmaca', chapterId: 'networking-vol2-ch29', sectionTokens: ['29.2', '29.5'], title: '802.11 Half-Duplex Airtime & CSMA/CA Collision Avoidance', objective: 'Trace RTS/CTS airtime reservation on shared Wi-Fi radio spectrum.', difficulty: 'Learn', primitive: 'sequence-ladder' },
  { id: 'v2-c29-join', chapterId: 'networking-vol2-ch29', sectionTokens: ['29.7'], title: 'Wi-Fi Client Lifecycle (Probe -> Auth -> Assoc -> DHCP)', objective: 'Follow management frames step-by-step before IP traffic starts.', difficulty: 'Learn', primitive: 'state-machine' },

  { id: 'v2-c30-chan', chapterId: 'networking-vol2-ch30', sectionTokens: ['30.1', '30.2'], title: '2.4 GHz Overlap (1/6/11) vs 5/6 GHz Width Bonding', objective: 'Slide channels to see adjacent interference ruin airtime on Channels 2–5.', difficulty: 'Learn', primitive: 'slider-gauge' },
  { id: 'v2-c30-hidden', chapterId: 'networking-vol2-ch30', sectionTokens: ['30.4'], title: 'Hidden Node vs Exposed Node Collisions', objective: 'See two clients collide at AP despite not hearing each other, fixed via RTS/CTS.', difficulty: 'Explore', primitive: 'link-fail-graph' },
  { id: 'v2-c30-roam', chapterId: 'networking-vol2-ch30', sectionTokens: ['30.6'], title: 'Fast Roaming (802.11k/v/r) vs Sticky Client', objective: 'Lower RSSI threshold to compare sticky slow hang-on vs 802.11r fast BSS handoff.', difficulty: 'Explore', primitive: 'sequence-ladder' },

  { id: 'v2-c31-wpa2', chapterId: 'networking-vol2-ch31', sectionTokens: ['31.3'], title: 'WPA2 4-Way Handshake (ANonce/SNonce -> PTK) & Deauth', objective: 'Observe EAPOL Key messages 1–4 and offline dictionary risk if deauth captured.', difficulty: 'Explore', primitive: 'sequence-ladder' },
  { id: 'v2-c31-wpa3', chapterId: 'networking-vol2-ch31', sectionTokens: ['31.4'], title: 'WPA3 SAE (Dragonfly) vs WPA2 Offline Cracking', objective: 'Test how SAE password-authenticated key exchange defeats offline guessing.', difficulty: 'Explore', primitive: 'split-compare' },
  { id: 'v2-c31-dot1x', chapterId: 'networking-vol2-ch31', sectionTokens: ['31.5', '31.6'], title: '802.1X Enterprise Supplicant -> Authenticator -> RADIUS', objective: 'Trace EAPoL to AP forwarding over RADIUS to Identity Server.', difficulty: 'Explore', primitive: 'sequence-ladder' },
  { id: 'v2-c31-evil', chapterId: 'networking-vol2-ch31', sectionTokens: ['31.8'], title: 'Rogue AP & Evil Twin Wi-Fi Interception', objective: 'Broadcast stronger matching SSID to lure clients away from corporate AP.', difficulty: 'Analyst', primitive: 'split-compare' },

  { id: 'v2-c32-triage', chapterId: 'networking-vol2-ch32', sectionTokens: ['32.2', '32.7'], title: 'Wi-Fi Layered Troubleshooting Flow', objective: 'Isolate Association vs 4-Way Key vs DHCP vs Gateway loss step by step.', difficulty: 'Learn', primitive: 'rule-funnel' },

  { id: 'v2-c33-devs', chapterId: 'networking-vol2-ch33', sectionTokens: ['33.2', '33.4', '33.5', '33.6'], title: 'Hub vs L2 Switch vs L3 SVI vs Router Path', objective: 'Compare hardware forwarding tables and broadcast containment across each device.', difficulty: 'Learn', primitive: 'hop-diff-table' },
  { id: 'v2-c33-ha', chapterId: 'networking-vol2-ch33', sectionTokens: ['33.8'], title: 'Active/Standby Core Redundancy Failover', objective: 'Fail primary switch/router and track standby takeover timing.', difficulty: 'Explore', primitive: 'link-fail-graph' },

  { id: 'v2-c34-chain', chapterId: 'networking-vol2-ch34', sectionTokens: ['34.2', '34.3'], title: 'ISP Fiber Chain (Router -> ONT -> OLT)', objective: 'Follow Ethernet frame -> optical PON pulses -> ISP BRAS aggregation.', difficulty: 'Learn', primitive: 'hop-diff-table' },
  { id: 'v2-c34-dblnat', chapterId: 'networking-vol2-ch34', sectionTokens: ['34.4'], title: 'Bridge Mode vs Double NAT Breakage', objective: 'Compare clean single-edge NAT against stacked ISP+Router double NAT.', difficulty: 'Learn', primitive: 'split-compare' },

  { id: 'v2-c35-state', chapterId: 'networking-vol2-ch35', sectionTokens: ['35.2', '35.3'], title: 'Stateless Filtering vs Stateful Conntrack Return Flow', objective: 'Watch outbound SYN create a state entry allowing return SYN-ACK automatically.', difficulty: 'Learn', primitive: 'rule-funnel' },
  { id: 'v2-c35-asym', chapterId: 'networking-vol2-ch35', sectionTokens: ['35.3'], title: 'Asymmetric Routing Breaking Stateful Firewalls', objective: 'See return packets arrive at a second firewall lacking connection state -> dropped.', difficulty: 'Analyst', primitive: 'link-fail-graph' },
  { id: 'v2-c35-order', chapterId: 'networking-vol2-ch35', sectionTokens: ['35.4'], title: 'Top-Down Firewall Rule Shadowing', objective: 'Move broad rules above narrow blocks to trigger unintended shadowing.', difficulty: 'Learn', primitive: 'rule-funnel' },

  { id: 'v2-c36-proxy', chapterId: 'networking-vol2-ch36', sectionTokens: ['36.2', '36.3'], title: 'Forward Proxy vs Reverse Proxy Architecture', objective: 'Flip client-side egress control vs server-side ingress TLS/WAF shielding.', difficulty: 'Learn', primitive: 'split-compare' },
  { id: 'v2-c36-xff', chapterId: 'networking-vol2-ch36', sectionTokens: ['36.4'], title: 'X-Forwarded-For & Spoofed Client Header Trap', objective: 'Trace how untrusted client XFF headers spoof IPs unless stripped at trusted edge.', difficulty: 'Analyst', primitive: 'hop-diff-table' },
  { id: 'v2-c36-lb', chapterId: 'networking-vol2-ch36', sectionTokens: ['36.5', '36.6'], title: 'L4 vs L7 Load Balancing & Health-Check Drain', objective: 'Fail a backend server and watch health checks drain flows to healthy targets.', difficulty: 'Explore', primitive: 'link-fail-graph' },

  { id: 'v2-c37-ids', chapterId: 'networking-vol2-ch37', sectionTokens: ['37.1', '37.4'], title: 'Passive Out-of-Band IDS vs Inline IPS (Fail-Open/Closed)', objective: 'Compare SPAN mirror alerting with inline inline drop policies on overload.', difficulty: 'Learn', primitive: 'split-compare' },
  { id: 'v2-c37-tuning', chapterId: 'networking-vol2-ch37', sectionTokens: ['37.2'], title: 'Signature Detection Sensitivity (FP vs FN Balance)', objective: 'Adjust detection threshold slider to trade false positives vs missed attacks.', difficulty: 'Explore', primitive: 'slider-gauge' },

  { id: 'v2-c38-home', chapterId: 'networking-vol2-ch38', sectionTokens: ['38.2', '38.6'], title: 'Segmented Home LAN + IoT + Guest Topology', objective: 'Block compromised smart TV lateral movement toward trusted laptops.', difficulty: 'Learn', primitive: 'link-fail-graph' },

  { id: 'v2-c39-tier', chapterId: 'networking-vol2-ch39', sectionTokens: ['39.2', '39.5'], title: '3-Tier Campus (Access/Dist/Core) vs Collapsed Core', objective: 'Simulate distribution switch failure and blast-radius containment.', difficulty: 'Explore', primitive: 'link-fail-graph' },
  { id: 'v2-c39-ew', chapterId: 'networking-vol2-ch39', sectionTokens: ['39.6'], title: 'Enterprise East-West Internal Firewall Insertion', objective: 'Route inter-department traffic through enforcement firewall zones.', difficulty: 'Explore', primitive: 'rule-funnel' },

  { id: 'v2-c40-wan', chapterId: 'networking-vol2-ch40', sectionTokens: ['40.2', '40.7'], title: 'Dual-WAN Branch & SD-WAN Automatic Failover', objective: 'Break primary MPLS fiber and watch SD-WAN steer critical VoIP over LTE backup.', difficulty: 'Explore', primitive: 'link-fail-graph' },
  { id: 'v2-c40-mpls', chapterId: 'networking-vol2-ch40', sectionTokens: ['40.5'], title: 'MPLS Label Switching (Push / Swap / Pop)', objective: 'Watch P/PE routers forward strictly on 20-bit labels without full IP table walks.', difficulty: 'Explore', primitive: 'hop-diff-table' },

  { id: 'v2-c41-clos', chapterId: 'networking-vol2-ch41', sectionTokens: ['41.2', '41.3'], title: '3-Tier Tree vs Leaf-Spine Clos Data Center Fabric', objective: 'Compare east-west oversubscribed tree hops against equal-cost Spine-Leaf mesh.', difficulty: 'Explore', primitive: 'link-fail-graph' },
  { id: 'v2-c41-vxlan', chapterId: 'networking-vol2-ch41', sectionTokens: ['41.6'], title: 'VXLAN Overlay & VTEP MAC-in-UDP Encapsulation', objective: 'Inspect outer IP+UDP 4789+24-bit VNI wrapping inner tenant Ethernet frames.', difficulty: 'Analyst', primitive: 'byte-map' },

  { id: 'v2-c42-nat', chapterId: 'networking-vol2-ch42', sectionTokens: ['42.1'], title: 'Static vs Dynamic 1-to-1 NAT', objective: 'Inspect inside local/global and outside translation boundaries.', difficulty: 'Learn', primitive: 'table-walker' },
  { id: 'v2-c42-pat', chapterId: 'networking-vol2-ch42', sectionTokens: ['42.2'], title: 'PAT Overload (Many-to-One Ephemeral Port Table)', objective: 'Watch multiple LAN IPs share one public IP via unique translated source ports.', difficulty: 'Learn', primitive: 'table-walker' },
  { id: 'v2-c42-dnat', chapterId: 'networking-vol2-ch42', sectionTokens: ['42.3'], title: 'DNAT Port Forwarding, Hairpin NAT & Rule Order', objective: 'Trace inbound public connection rewritten to DMZ server local IP.', difficulty: 'Explore', primitive: 'hop-diff-table' },
  { id: 'v2-c42-cgnat', chapterId: 'networking-vol2-ch42', sectionTokens: ['42.5'], title: 'CGNAT Double-Translation Attribution Gap', objective: 'See why one public ISP IP maps to dozens of subscribers unless source port tracked.', difficulty: 'Analyst', primitive: 'event-lanes' },

  { id: 'v2-c43-acl', chapterId: 'networking-vol2-ch43', sectionTokens: ['43.1'], title: 'ACL Top-Down First Match & Implicit Deny', objective: 'Reorder permit/deny rules to diagnose why a deny below permit-any fails.', difficulty: 'Learn', primitive: 'rule-funnel' },
  { id: 'v2-c43-wild', chapterId: 'networking-vol2-ch43', sectionTokens: ['43.2'], title: 'Wildcard Mask Inverse Bit Logic', objective: 'Invert subnet masks (0=must match, 1=ignore) for ACL prefix filters.', difficulty: 'Learn', primitive: 'bit-strip' },
  { id: 'v2-c43-place', chapterId: 'networking-vol2-ch43', sectionTokens: ['43.5'], title: 'Standard vs Extended ACL Placement', objective: 'Place Extended ACLs near source to save bandwidth vs Standard near destination.', difficulty: 'Explore', primitive: 'link-fail-graph' },

  { id: 'v2-c44-dmz', chapterId: 'networking-vol2-ch44', sectionTokens: ['44.3'], title: 'Three-Legged Firewall vs Dual-Firewall Air-Gapped DMZ', objective: 'Test compromise of public web server against LAN access policy.', difficulty: 'Explore', primitive: 'split-compare' },
  { id: 'v2-c44-natfw', chapterId: 'networking-vol2-ch44', sectionTokens: ['44.5'], title: 'Order of Operations: NAT vs Firewall Rules', objective: 'Trace whether ingress ACL inspects pre-NAT public IP or post-NAT private IP.', difficulty: 'Analyst', primitive: 'hop-diff-table' },

  { id: 'v2-c45-mode', chapterId: 'networking-vol2-ch45', sectionTokens: ['45.3'], title: 'IPsec Transport Mode vs Tunnel Mode Headers', objective: 'Compare encrypting payload only (host-to-host) vs whole original IP packet (site-to-site).', difficulty: 'Learn', primitive: 'byte-map' },
  { id: 'v2-c45-ike', chapterId: 'networking-vol2-ch45', sectionTokens: ['45.4'], title: 'IKEv2 Phase 1 Control SA -> Phase 2 ESP Keys', objective: 'Step through authenticated DH key exchange before encrypted ESP tunnel traffic.', difficulty: 'Explore', primitive: 'sequence-ladder' },
  { id: 'v2-c45-split', chapterId: 'networking-vol2-ch45', sectionTokens: ['45.5', '45.7'], title: 'Split-Tunnel Risk vs Full Tunnel & NAT-T UDP 4500', objective: 'Contrast direct WAN exfil bypass under split tunnel against full-tunnel DLP control.', difficulty: 'Explore', primitive: 'split-compare' },

  { id: 'v2-c46-l2def', chapterId: 'networking-vol2-ch46', sectionTokens: ['46.2', '46.3'], title: 'L2 Guardrails: DHCP Snooping -> DAI -> IP Source Guard', objective: 'Enable trusted database chain to stop ARP spoofing and spoofed source IPs.', difficulty: 'Explore', primitive: 'split-compare' },
  { id: 'v2-c46-zt', chapterId: 'networking-vol2-ch46', sectionTokens: ['46.5'], title: 'Zero-Trust Identity Micro-Segmentation', objective: 'Replace flat perimeter trust with explicit per-service verification.', difficulty: 'Learn', primitive: 'rule-funnel' },
  { id: 'v2-c46-nac', chapterId: 'networking-vol2-ch46', sectionTokens: ['46.6'], title: '802.1X NAC Quarantine VLAN Remediation', objective: 'Move unpatched endpoint to Quarantine VLAN until AV/posture passes.', difficulty: 'Explore', primitive: 'state-machine' },

  // ── VOLUME 3: WEB, CLOUD, HOST & TELEMETRY (Ch 47–62) — 35 Topics ──
  { id: 'v3-c47-url', chapterId: 'networking-vol3-ch47', sectionTokens: ['47.1'], title: 'URL Normalization & Directory Traversal Evasion', objective: 'Decode double-encoding and /../ dot segments as proxies normalize them.', difficulty: 'Explore', primitive: 'split-compare' },
  { id: 'v3-c47-h3', chapterId: 'networking-vol3-ch47', sectionTokens: ['47.3'], title: 'HTTP/1.1 HoL Blocking vs HTTP/2 vs HTTP/3 QUIC', objective: 'Drop 1 packet and see HTTP/1.1 stall vs QUIC UDP independent stream delivery.', difficulty: 'Explore', primitive: 'sequence-ladder' },
  { id: 'v3-c47-range', chapterId: 'networking-vol3-ch47', sectionTokens: ['47.4'], title: 'HTTP 206 Partial Content Byte-Range Staging', objective: 'Reconstruct a payload smuggled across tiny Range: bytes=0-1023 chunks.', difficulty: 'Analyst', primitive: 'byte-map' },

  { id: 'v3-c48-rest', chapterId: 'networking-vol3-ch48', sectionTokens: ['48.1', '48.2'], title: 'REST API Correlation IDs & Rate-Limit Abuse', objective: 'Follow X-Request-ID from gateway logs to backend auth failures.', difficulty: 'Explore', primitive: 'event-lanes' },
  { id: 'v3-c48-ws', chapterId: 'networking-vol3-ch48', sectionTokens: ['48.3', '48.4'], title: 'HTTP 101 Switch to Persistent WebSocket Tunnel', objective: 'Observe HTTP Upgrade handshake becoming long-lived masked bidirectional frames.', difficulty: 'Explore', primitive: 'sequence-ladder' },

  { id: 'v3-c49-cache', chapterId: 'networking-vol3-ch49', sectionTokens: ['49.1'], title: 'Web Cache Poisoning vs Cache Deception', objective: 'See unkeyed headers store malicious payloads in shared CDN edge caches.', difficulty: 'Analyst', primitive: 'split-compare' },
  { id: 'v3-c49-cdn', chapterId: 'networking-vol3-ch49', sectionTokens: ['49.3'], title: 'Multi-Hop CDN Client IP Attribution', objective: 'Walk CDN -> WAF -> Origin proxy headers using rightmost-trusted IP selection.', difficulty: 'Analyst', primitive: 'hop-diff-table' },

  { id: 'v3-c50-sdwan', chapterId: 'networking-vol3-ch50', sectionTokens: ['50.2'], title: 'SD-WAN Overlay vs Direct Internet Breakout (DIA)', objective: 'Compare centralized IPS visibility vs direct local ISP breakout blind spots.', difficulty: 'Explore', primitive: 'link-fail-graph' },
  { id: 'v3-c50-cgnat', chapterId: 'networking-vol3-ch50', sectionTokens: ['50.3'], title: 'CGNAT Port-Block & Timestamp Attribution', objective: 'Correlate subscriber identity from CGNAT log slice (Public IP + Port + Time).', difficulty: 'Analyst', primitive: 'event-lanes' },

  { id: 'v3-c51-fhrp', chapterId: 'networking-vol3-ch51', sectionTokens: ['51.1'], title: 'VRRP / HSRP Failover & Rogue Priority MitM Hijack', objective: 'Inject Priority 255 advertisement to steal default gateway virtual MAC.', difficulty: 'Analyst', primitive: 'link-fail-graph' },
  { id: 'v3-c51-ecmp', chapterId: 'networking-vol3-ch51', sectionTokens: ['51.2'], title: 'ECMP Asymmetric Flows Blinding IDS Sensors', objective: 'Split request and reply across separate Spine paths so single IDS loses TCP stream.', difficulty: 'Analyst', primitive: 'link-fail-graph' },

  { id: 'v3-c52-gre', chapterId: 'networking-vol3-ch52', sectionTokens: ['52.1'], title: 'GRE / IP-in-IP Encapsulation & Tunnel MTU Drop', objective: 'Add 24-byte GRE overhead and trigger fragmentation on 1500B transit link.', difficulty: 'Explore', primitive: 'byte-map' },
  { id: 'v3-c52-vxlan', chapterId: 'networking-vol3-ch52', sectionTokens: ['52.2'], title: 'VXLAN MAC-in-UDP (Port 4789 + VNI) Wire Anatomy', objective: 'Inspect outer underlay IP vs inner tenant Ethernet frame in virtual fabrics.', difficulty: 'Analyst', primitive: 'byte-map' },

  { id: 'v3-c53-sg', chapterId: 'networking-vol3-ch53', sectionTokens: ['53.1', '53.2'], title: 'Cloud Stateful Security Groups vs Stateless NACLs', objective: 'Trace why missing NACL outbound ephemeral rule drops stateful return traffic.', difficulty: 'Explore', primitive: 'rule-funnel' },
  { id: 'v3-c53-imds', chapterId: 'networking-vol3-ch53', sectionTokens: ['53.3'], title: 'SSRF Pivot to Metadata 169.254.169.254', objective: 'Block SSRF token theft using IMDSv2 session headers vs unprotected v1.', difficulty: 'Analyst', primitive: 'split-compare' },
  { id: 'v3-c53-flow', chapterId: 'networking-vol3-ch53', sectionTokens: ['53.4'], title: 'VPC Flow Logs ACCEPT vs REJECT Triage', objective: 'Filter flow records by interface ENI and dstport to spot internal scanning.', difficulty: 'Analyst', primitive: 'event-lanes' },

  { id: 'v3-c54-vswitch', chapterId: 'networking-vol3-ch54', sectionTokens: ['54.1'], title: 'Hypervisor vSwitch Modes (Bridge / NAT / Host-Only)', objective: 'Compare VM malware isolation boundaries vs dangerous Promiscuous Mode.', difficulty: 'Learn', primitive: 'split-compare' },
  { id: 'v3-c54-hybrid', chapterId: 'networking-vol3-ch54', sectionTokens: ['54.2'], title: 'Hybrid Cloud Direct Connect + IPsec Backup Path', objective: 'Fail dedicated Direct Connect circuit to observe BGP failover over IPsec.', difficulty: 'Explore', primitive: 'link-fail-graph' },

  { id: 'v3-c55-veth', chapterId: 'networking-vol3-ch55', sectionTokens: ['55.1'], title: 'Container veth Pair -> docker0 Bridge -> NAT', objective: 'Follow packet leaving container network namespace across veth pair to host NAT.', difficulty: 'Explore', primitive: 'hop-diff-table' },
  { id: 'v3-c55-k8s', chapterId: 'networking-vol3-ch55', sectionTokens: ['55.2'], title: 'Kubernetes Pod-to-Pod CNI & Service NodePort', objective: 'Trace NodePort iptables/IPVS DNAT rewriting traffic to target Pod IP.', difficulty: 'Explore', primitive: 'table-walker' },
  { id: 'v3-c55-netpol', chapterId: 'networking-vol3-ch55', sectionTokens: ['55.3'], title: 'Kubernetes NetworkPolicy Lateral Isolation', objective: 'Apply default-deny ingress policy to stop east-west Pod compromise.', difficulty: 'Analyst', primitive: 'rule-funnel' },

  { id: 'v3-c56-pbr', chapterId: 'networking-vol3-ch56', sectionTokens: ['56.1'], title: 'Linux Policy Routing (`ip rule` & Multiple Tables)', objective: 'Match source-based ip rule lookups overriding main routing table.', difficulty: 'Explore', primitive: 'table-walker' },
  { id: 'v3-c56-dns', chapterId: 'networking-vol3-ch56', sectionTokens: ['56.2'], title: 'Linux Name Resolution (`nsswitch` -> `hosts` -> `resolved`)', objective: 'Spot malicious `/etc/hosts` hijack overriding recursive DNS resolution.', difficulty: 'Explore', primitive: 'rule-funnel' },

  { id: 'v3-c57-dns', chapterId: 'networking-vol3-ch57', sectionTokens: ['57.2'], title: 'Windows Name Chain (`hosts` -> DNS Cache -> NRPT -> Proxy)', objective: 'Follow resolution precedence and detect rogue PAC proxy hijacking.', difficulty: 'Explore', primitive: 'rule-funnel' },
  { id: 'v3-c57-pktmon', chapterId: 'networking-vol3-ch57', sectionTokens: ['57.3'], title: 'Windows Native `pktmon` Capture Layers & Drops', objective: 'See where NIC driver, WFP firewall, and vSwitch components log dropped packets.', difficulty: 'Analyst', primitive: 'hop-diff-table' },

  { id: 'v3-c58-hooks', chapterId: 'networking-vol3-ch58', sectionTokens: ['58.2'], title: 'Linux Netfilter 5 Hooks (`PREROUTING`..`POSTROUTING`)', objective: 'Pick local-bound vs forwarded packets and trace exact Netfilter hook order.', difficulty: 'Explore', primitive: 'rule-funnel' },
  { id: 'v3-c58-conntrack', chapterId: 'networking-vol3-ch58', sectionTokens: ['58.2', '58.3'], title: 'Conntrack States (`NEW/ESTABLISHED`) & Shadowed Rules', objective: 'Watch conntrack fast-path bypass vs DROP/REJECT firewall behavior.', difficulty: 'Analyst', primitive: 'table-walker' },

  { id: 'v3-c59-bind', chapterId: 'networking-vol3-ch59', sectionTokens: ['59.1'], title: '`0.0.0.0` Wildcard Exposure vs `127.0.0.1` Loopback', objective: 'Compare external NIC reachability on 0.0.0.0 against localhost isolation.', difficulty: 'Learn', primitive: 'split-compare' },
  { id: 'v3-c59-backlog', chapterId: 'networking-vol3-ch59', sectionTokens: ['59.2', '59.3'], title: 'SYN Backlog Queue & CLOSE_WAIT Socket Leaks', objective: 'Watch half-open queue vs accept queue fill under slow apps or SYN bursts.', difficulty: 'Explore', primitive: 'split-compare' },

  { id: 'v3-c60-tap', chapterId: 'networking-vol3-ch60', sectionTokens: ['60.1'], title: 'SPAN Mirror vs Physical TAP & Capture/Display Filter', objective: 'Compare oversubscribed SPAN drops against full-duplex TAP + BPF filtering.', difficulty: 'Explore', primitive: 'link-fail-graph' },
  { id: 'v3-c60-tso', chapterId: 'networking-vol3-ch60', sectionTokens: ['60.3'], title: 'NIC Offloading (TSO/LRO) False Giant Packets', objective: 'Understand why local capture before NIC segmentation shows >1500B frames.', difficulty: 'Analyst', primitive: 'byte-map' },

  { id: 'v3-c61-nmap', chapterId: 'networking-vol3-ch61', sectionTokens: ['61.1'], title: 'Nmap SYN (-sS) vs Connect (-sT) vs UDP (-sU) Scans', objective: 'Compare half-open RST probe replies against Open, Closed, and Filtered states.', difficulty: 'Explore', primitive: 'sequence-ladder' },
  { id: 'v3-c61-flow', chapterId: 'networking-vol3-ch61', sectionTokens: ['61.2'], title: 'NetFlow/IPFIX Aggregation vs sFlow Sampling vs PCAP', objective: 'Inspect telemetry visibility vs storage cost trade-offs across SOC sensors.', difficulty: 'Explore', primitive: 'split-compare' },

  { id: 'v3-c62-ladder', chapterId: 'networking-vol3-ch62', sectionTokens: ['62.2'], title: 'Layered Fault Isolation Ladder (Link -> TLS)', objective: 'Narrow faults systematically using ping, ARP, ip route, dig, and curl.', difficulty: 'Learn', primitive: 'rule-funnel' },
  { id: 'v3-c62-anom', chapterId: 'networking-vol3-ch62', sectionTokens: ['62.1'], title: 'Benign Congestion vs DDoS / Scan Telemetry Clues', objective: 'Distinguish tail-drop latency ramps from sudden UDP/SYN flood spikes.', difficulty: 'Analyst', primitive: 'slider-gauge' },

  // ── VOLUME 4: SOC BLUE TEAM, FORENSICS & WEB/TLS DEFENCE (Ch 63–82) — 42 Topics ──
  { id: 'v4-c63-sock', chapterId: 'networking-vol4-ch63', sectionTokens: ['63.1'], title: 'Python TCP Stream Partial Reads & Raw TLS Check', objective: 'See why a single recv() misses split banner lines in raw socket triage.', difficulty: 'Analyst', primitive: 'byte-map' },
  { id: 'v4-c63-ssh', chapterId: 'networking-vol4-ch63', sectionTokens: ['63.3'], title: 'SSH `AutoAddPolicy` MitM & Agent Forwarding Risk', objective: 'Catch unknown host key acceptance and socket theft via ssh-agent forwarding.', difficulty: 'Analyst', primitive: 'split-compare' },

  { id: 'v4-c64-scans', chapterId: 'networking-vol4-ch64', sectionTokens: ['64.1'], title: 'Horizontal Sweep vs Vertical Port Scan Geometry', objective: 'Classify Src×Dst/Port heat grids between subnet sweeps and deep target scans.', difficulty: 'Analyst', primitive: 'event-lanes' },
  { id: 'v4-c64-fp', chapterId: 'networking-vol4-ch64', sectionTokens: ['64.2'], title: 'TCP SYN OS Fingerprinting & NAT/Middlebox Skew', objective: 'Inspect TTL/Window clues and how intermediate proxies alter signatures.', difficulty: 'Analyst', primitive: 'byte-map' },

  { id: 'v4-c65-arp', chapterId: 'networking-vol4-ch65', sectionTokens: ['65.1'], title: 'Bidirectional ARP Poisoning & DAI Protection', objective: 'Redirect Host <-> Gateway flows through attacker and block via DAI.', difficulty: 'Explore', primitive: 'split-compare' },
  { id: 'v4-c65-dhcp', chapterId: 'networking-vol4-ch65', sectionTokens: ['65.2'], title: 'DHCP Starvation -> Rogue Gateway Hijack', objective: 'Exhaust legitimate DHCP pool then win the race with malicious DNS/Gateway.', difficulty: 'Explore', primitive: 'sequence-ladder' },

  { id: 'v4-c66-dnsspoof', chapterId: 'networking-vol4-ch66', sectionTokens: ['66.1'], title: 'DNS Cache Poisoning vs DNS Rebinding (127.0.0.1)', objective: 'Compare TXID spoofing at resolver with short-TTL rebinding to internal localhost.', difficulty: 'Analyst', primitive: 'sequence-ladder' },
  { id: 'v4-c66-amp', chapterId: 'networking-vol4-ch66', sectionTokens: ['66.2'], title: 'DNS Amplification Reflection Multiplier', objective: 'Slide ANY/DNSSEC response inflation factor x50 targeting spoofed victim IP.', difficulty: 'Explore', primitive: 'slider-gauge' },
  { id: 'v4-c66-urpf', chapterId: 'networking-vol4-ch66', sectionTokens: ['66.3'], title: 'Anti-Spoofing uRPF (Strict vs Loose) & BCP 38', objective: 'Check incoming source IP backward against routing table to drop spoofed packets.', difficulty: 'Analyst', primitive: 'table-walker' },

  { id: 'v4-c67-ddos', chapterId: 'networking-vol4-ch67', sectionTokens: ['67.1'], title: 'SYN Flood vs Slowloris vs Volumetric DDoS Gauges', objective: 'Pinpoint which resource fails: pipe saturation, SYN backlog, or app worker slots.', difficulty: 'Explore', primitive: 'split-compare' },
  { id: 'v4-c67-mit', chapterId: 'networking-vol4-ch67', sectionTokens: ['67.2', '67.3'], title: 'Anycast Scrubbing Center Reroute vs Flash Crowd', objective: 'Divert volumetric flood via BGP Anycast cleaning vs legitimate traffic spike.', difficulty: 'Analyst', primitive: 'link-fail-graph' },

  { id: 'v4-c68-lat', chapterId: 'networking-vol4-ch68', sectionTokens: ['68.1'], title: 'East-West Lateral Movement (SMB / WinRM / SSH)', objective: 'Spot workstation-to-workstation admin logons outside normal user baselines.', difficulty: 'Analyst', primitive: 'link-fail-graph' },
  { id: 'v4-c68-pivot', chapterId: 'networking-vol4-ch68', sectionTokens: ['68.2'], title: 'Dual-Homed Bastion Pivoting (SOCKS / Port Forward)', objective: 'Follow tunneled attacker traffic crossing segmented zone boundaries via compromised host.', difficulty: 'Analyst', primitive: 'hop-diff-table' },

  { id: 'v4-c69-evasion', chapterId: 'networking-vol4-ch69', sectionTokens: ['69.1', '69.3'], title: 'Fragment/TTL Ambiguity vs Traffic Normalization', objective: 'Compare passive IDS stream ambiguity against inline normalizing inspection.', difficulty: 'Analyst', primitive: 'split-compare' },
  { id: 'v4-c69-rollout', chapterId: 'networking-vol4-ch69', sectionTokens: ['69.3'], title: 'Safe IPS Rollout (TAP -> Tuned IDS -> Selective Block)', objective: 'Verify false-positive threshold tuning before turning on blocking.', difficulty: 'Analyst', primitive: 'rule-funnel' },

  { id: 'v4-c70-nta', chapterId: 'networking-vol4-ch70', sectionTokens: ['70.1'], title: 'Top-Down 5-Min Wireshark Triage Funnel', objective: 'Drill Protocol Hierarchy -> Endpoints/Conversations -> Follow Stream cleanly.', difficulty: 'Learn', primitive: 'event-lanes' },
  { id: 'v4-c70-fan', chapterId: 'networking-vol4-ch70', sectionTokens: ['70.3'], title: 'High Fan-Out (Scanner) vs High Fan-In (Exfil/C2)', objective: 'Recognize lateral fan-out vs central convergence graphs in NetFlow telemetry.', difficulty: 'Analyst', primitive: 'link-fail-graph' },

  { id: 'v4-c71-dnstun', chapterId: 'networking-vol4-ch71', sectionTokens: ['71.1'], title: 'Subdomain Hex Tunnel vs DGA NXDOMAIN', objective: 'Inspect encoded data queries tunneling C2 payloads inside TXT/A lookups.', difficulty: 'Analyst', primitive: 'split-compare' },
  { id: 'v4-c71-entropy', chapterId: 'networking-vol4-ch71', sectionTokens: ['71.2'], title: 'DNS Entropy & Label Length Meter vs CDN FPs', objective: 'Adjust subdomain length and Shannon entropy thresholds against benign CDNs.', difficulty: 'Analyst', primitive: 'slider-gauge' },

  { id: 'v4-c72-beacon', chapterId: 'networking-vol4-ch72', sectionTokens: ['72.1', '72.2'], title: 'C2 Beaconing Periodicity & Jitter Histogram', objective: 'Add +/-20% jitter and compare mechanical interval spikes vs human browsing.', difficulty: 'Analyst', primitive: 'slider-gauge' },
  { id: 'v4-c72-exfil', chapterId: 'networking-vol4-ch72', sectionTokens: ['72.3'], title: 'Asymmetric Upload/Download Exfiltration Clues', objective: 'Compare typical 1:10 download ratios against inverted >5:1 outbound data staging.', difficulty: 'Analyst', primitive: 'split-compare' },

  { id: 'v4-c73-attr', chapterId: 'networking-vol4-ch73', sectionTokens: ['73.2'], title: 'UTC Time Sync & NAT -> DHCP -> Host Attribution', objective: 'Join Firewall NAT public port, DHCP lease window, and AD logon into 1 timeline.', difficulty: 'Analyst', primitive: 'event-lanes' },
  { id: 'v4-c73-gap', chapterId: 'networking-vol4-ch73', sectionTokens: ['73.3'], title: 'Dead Sensor / Telemetry Drop Blind Spot', objective: 'Spot missing log windows that falsely imply inactivity during an attack.', difficulty: 'Analyst', primitive: 'split-compare' },

  { id: 'v4-c74-uid', chapterId: 'networking-vol4-ch74', sectionTokens: ['74.1', '74.3'], title: 'Zeek `uid` Pivot Across `conn -> dns -> http -> files`', objective: 'Click one connection UID to link DNS query, HTTP URI, and carved file hash.', difficulty: 'Analyst', primitive: 'event-lanes' },
  { id: 'v4-c74-hist', chapterId: 'networking-vol4-ch74', sectionTokens: ['74.2'], title: 'Decoding Zeek `conn_state` & `history` Letters', objective: 'Map S0/SF/REJ and ShADadFf characters back to TCP SYN/ACK/Data/FIN packets.', difficulty: 'Analyst', primitive: 'byte-map' },

  { id: 'v4-c75-cid', chapterId: 'networking-vol4-ch75', sectionTokens: ['75.1'], title: 'Suricata + Zeek Correlation via `community_id`', objective: 'Join Suricata EVE alerts directly to Zeek conn.log flows without time guesswork.', difficulty: 'Analyst', primitive: 'event-lanes' },
  { id: 'v4-c75-flowbits', chapterId: 'networking-vol4-ch75', sectionTokens: ['75.2'], title: 'Suricata Stateful `flowbits` Chained Alerts', objective: 'See Rule 1 set flowbit state silently so Rule 2 fires only on multi-step sequence.', difficulty: 'Analyst', primitive: 'event-lanes' },

  { id: 'v4-c76-cim', chapterId: 'networking-vol4-ch76', sectionTokens: ['76.1'], title: 'Multi-Vendor Log Normalization (`CIM` / `ECS`)', objective: 'Normalize diverse vendor src/dst/action fields into one unified SIEM schema.', difficulty: 'Analyst', primitive: 'table-walker' },
  { id: 'v4-c76-spl', chapterId: 'networking-vol4-ch76', sectionTokens: ['76.2'], title: 'Splunk SPL Pipe Stepper: `stats` vs `join` Trap', objective: 'Step pipe-by-pipe and spot subsearch row truncation when misusing `join`.', difficulty: 'Analyst', primitive: 'event-lanes' },

  { id: 'v4-c77-sigma', chapterId: 'networking-vol4-ch77', sectionTokens: ['77.1', '77.2'], title: 'Hypothesis -> Sigma YAML -> SIEM Transpiler Flow', objective: 'Map generic Sigma detection fields to concrete SIEM schema & ATT&CK techniques.', difficulty: 'Analyst', primitive: 'event-lanes' },
  { id: 'v4-c77-pr', chapterId: 'networking-vol4-ch77', sectionTokens: ['77.2'], title: 'Detection Precision vs Recall Tuning Curve', objective: 'Adjust rule strictness to balance noisy alerts vs missed true intrusions.', difficulty: 'Analyst', primitive: 'slider-gauge' },

  { id: 'v4-c78-carve', chapterId: 'networking-vol4-ch78', sectionTokens: ['78.1'], title: 'Forensic Stream Carving & Dual-Hash Custody', objective: 'Extract TCP streams, verify magic bytes, and lock SHA-256 chain of custody.', difficulty: 'Analyst', primitive: 'event-lanes' },
  { id: 'v4-c78-vol', chapterId: 'networking-vol4-ch78', sectionTokens: ['78.2'], title: 'Order of Volatility Evidence Collection Stack', objective: 'Capture fastest-vanishing ARP/Conntrack/RAM state before slow disk images.', difficulty: 'Learn', primitive: 'rule-funnel' },

  { id: 'v4-c79-kc', chapterId: 'networking-vol4-ch79', sectionTokens: ['79.1'], title: 'Reconstructing Full Kill-Chain Timeline From PCAP', objective: 'Order Recon, Staging, Beacon, Pivot, and Exfiltration events chronologically.', difficulty: 'Analyst', primitive: 'event-lanes' },

  { id: 'v4-c80-hsts', chapterId: 'networking-vol4-ch80', sectionTokens: ['80.1'], title: 'HTTP-to-HTTPS First-Request Strip vs HSTS Preload', objective: 'See MitM SSLstrip succeed on unprotected initial HTTP unless HSTS enforced.', difficulty: 'Explore', primitive: 'sequence-ladder' },
  { id: 'v4-c80-cors', chapterId: 'networking-vol4-ch80', sectionTokens: ['80.2'], title: 'Same-Origin Policy vs CORS Origin Reflection Exploit', objective: 'Reflect arbitrary Origin with Allow-Credentials: true and trace cross-site leak.', difficulty: 'Analyst', primitive: 'split-compare' },

  { id: 'v4-c81-ssrf', chapterId: 'networking-vol4-ch81', sectionTokens: ['81.1'], title: 'SSRF Pivot Across Internal Trust Boundary', objective: 'Abuse backend URL fetcher to query non-routable internal admin/metadata ports.', difficulty: 'Analyst', primitive: 'split-compare' },
  { id: 'v4-c81-smug', chapterId: 'networking-vol4-ch81', sectionTokens: ['81.1'], title: 'HTTP Request Smuggling (`CL.TE` Parser Desync)', objective: 'Step Front-End Content-Length vs Back-End Transfer-Encoding poisoning next user.', difficulty: 'Analyst', primitive: 'split-compare' },
  { id: 'v4-c81-jwt', chapterId: 'networking-vol4-ch81', sectionTokens: ['81.2'], title: 'JWT `alg:none` / Signature Check & BOLA Authorization', objective: 'Tamper JWT role payload and observe signature reject vs missing BOLA check.', difficulty: 'Analyst', primitive: 'byte-map' },

  { id: 'v4-c82-ja3', chapterId: 'networking-vol4-ch82', sectionTokens: ['82.1'], title: 'TLS ClientHello Metadata & JA3/JA4 Fingerprinting', objective: 'Identify malware TLS library fingerprint from unencrypted ClientHello parameters.', difficulty: 'Analyst', primitive: 'byte-map' },
  { id: 'v4-c82-ech', chapterId: 'networking-vol4-ch82', sectionTokens: ['82.2'], title: 'Standard SNI Visibility vs ECH Encrypted SNI & QUIC', objective: 'Toggle ECH to compare visible domain SNI vs encrypted inner hostname.', difficulty: 'Analyst', primitive: 'sequence-ladder' },
  { id: 'v4-c82-ra', chapterId: 'networking-vol4-ch82', sectionTokens: ['82.3'], title: 'IPv6 Rogue Router Advertisement & BGP Hijack', objective: 'Advertise higher-priority IPv6 RA or leaked /24 BGP route to test guardrails.', difficulty: 'Analyst', primitive: 'link-fail-graph' },

  // ── LINUX, WINDOWS & C STARTER TOPIC VISUALS (v3.0) — 11 Topics ──
  { id: 'sys-lin-ch2-syscall', chapterId: 'linux-part1-ch2', sectionTokens: ['2.3'], title: 'User Space (Ring 3) -> Syscall -> Kernel Space (Ring 0)', objective: 'Follow how user apps cross the privilege boundary safely via system calls.', difficulty: 'Learn', primitive: 'rule-funnel' },
  { id: 'sys-lin-ch3-uefi', chapterId: 'linux-part1-ch3', sectionTokens: ['3.4'], title: 'Legacy MBR BIOS vs UEFI GPT & Secure Boot', objective: 'Compare unverified boot sectors against cryptographically signed Secure Boot.', difficulty: 'Learn', primitive: 'split-compare' },
  { id: 'sys-lin-ch9-chmod', chapterId: 'linux-part2-ch9', sectionTokens: ['9.7'], title: 'Linux DAC Evaluation Order (Owner -> Group -> Other)', objective: 'Test why Owner UID permissions win even if Group grants less/more access.', difficulty: 'Learn', primitive: 'rule-funnel' },
  { id: 'sys-lin-ch10-acl', chapterId: 'linux-part2-ch10', sectionTokens: ['10.3'], title: 'POSIX ACL Mask Effective Permission Ceiling', objective: 'Watch ACL Mask cap effective rights for named users & groups.', difficulty: 'Explore', primitive: 'rule-funnel' },
  { id: 'sys-lin-ch12-sig', chapterId: 'linux-part2-ch12', sectionTokens: ['12.7'], title: 'Linux Process States & Signals (`SIGTERM` vs `SIGKILL`)', objective: 'Contrast clean SIGTERM shutdown with hard kernel SIGKILL and SIGSTOP pause.', difficulty: 'Learn', primitive: 'state-machine' },
  { id: 'sys-lin-ch14-log', chapterId: 'linux-part3-ch14', sectionTokens: ['14.3'], title: 'Linux Logging Pipeline (`sshd -> journald -> rsyslog -> SIEM`)', objective: 'Trace local evidence vs immutable off-box log shipping during log wipe.', difficulty: 'Explore', primitive: 'event-lanes' },

  { id: 'sys-win-ch8-ntfs', chapterId: 'windows-part1-ch8', sectionTokens: ['8.2'], title: 'Windows NTFS ACE Precedence Waterfall', objective: 'Evaluate Explicit Deny > Explicit Allow > Inherited permissions step by step.', difficulty: 'Learn', primitive: 'rule-funnel' },
  { id: 'sys-win-ch9-kerb', chapterId: 'windows-part1-ch9', sectionTokens: ['9.3'], title: 'Kerberos 3-Leg Ticket Flow (`AS-REQ -> TGT -> TGS -> AP-REQ`)', objective: 'Inspect KDC tickets, Kerberoasting TGS EID 4769 risk, and on-path visibility.', difficulty: 'Explore', primitive: 'sequence-ladder' },
  { id: 'sys-win-ch16-sysmon', chapterId: 'windows-part1-ch16', sectionTokens: ['16.1'], title: 'Sysmon `ProcessGuid` Pivoting (`EID 1 -> 22 -> 3 -> 11`)', objective: 'Pivot on unique ProcessGuid across Process, DNS, Network, and File logs.', difficulty: 'Analyst', primitive: 'event-lanes' },

  { id: 'sys-c-p7-ptr', chapterId: 'c-lang-part2-phase7', sectionTokens: ['7.1'], title: 'C Memory Slots, Pointers (`&x`) & Dereference (`*p`)', objective: 'Click address/pointer/dereference layers to see how memory slots mutate.', difficulty: 'Learn', primitive: 'byte-map' },
  { id: 'sys-c-p8-heap', chapterId: 'c-lang-part2-phase8', sectionTokens: ['8.4'], title: 'Heap Memory Leak vs `free(p); p = NULL;` Safety', objective: 'Compare dangling Use-After-Free memory bugs against paired heap cleanup.', difficulty: 'Explore', primitive: 'split-compare' },
];

export function extractSectionToken(heading: string): string {
  const m = heading.trim().match(/^(?:part\s+)?(\d+\.\d+)(?!\.\d)/i);
  return m ? m[1] : '';
}

const EXCLUDED_HEADING_RE =
  /^(chapter\s+\d+\s+(questions|summary|overview)|section\s+[a-d]|answer key|common mistakes|lab\s+\d+|volume\s+\d+)/i;

export function findCuratedSpecForHeading(
  chapterId: string,
  headingText: string
): CuratedTopicSpec | null {
  const clean = headingText.replace(/[*`]/g, '').trim();
  if (!clean || EXCLUDED_HEADING_RE.test(clean)) return null;

  const chapterSpecs = CURATED_VISUAL_TOPICS.filter((s) => s.chapterId === chapterId);
  if (chapterSpecs.length === 0) return null;

  const sec = extractSectionToken(clean);
  if (!sec) {
    const pick = (id: string) => chapterSpecs.find((s) => s.id === id) ?? null;
    if (chapterId === 'networking-vol2-ch35' && /asymmetric routing/i.test(clean)) {
      return pick('v2-c35-asym');
    }
    if (chapterId === 'networking-vol3-ch58' && /conntrack|connection tracking/i.test(clean)) {
      return pick('v3-c58-conntrack');
    }
    if (chapterId === 'networking-vol4-ch69' && /safe ips/i.test(clean)) {
      return pick('v4-c69-rollout');
    }
    if (chapterId === 'networking-vol4-ch77' && /precision vs recall/i.test(clean)) {
      return pick('v4-c77-pr');
    }
    if (chapterId === 'networking-vol4-ch81') {
      if (/server-side request forgery|\bssrf\b/i.test(clean)) return pick('v4-c81-ssrf');
      if (/request smuggling|cl\.te/i.test(clean)) return pick('v4-c81-smug');
    }
    return null;
  }
  if (sec) {
    // Handle multi-visual same-section headings (e.g. Ch 81.1 SSRF vs Smuggling)
    const matchingBySec = chapterSpecs.filter((s) => s.sectionTokens.includes(sec));
    if (matchingBySec.length === 1) return matchingBySec[0];
    if (matchingBySec.length > 1) {
      const lower = clean.toLowerCase();
      let best: CuratedTopicSpec | null = matchingBySec[0];
      let bestHits = -1;
      for (const cand of matchingBySec) {
        const words = cand.title.toLowerCase().split(/[^a-z0-9]+/).filter((w) => w.length >= 3);
        const hits = words.filter((w) => lower.includes(w)).length;
        if (hits > bestHits) {
          bestHits = hits;
          best = cand;
        }
      }
      return best;
    }
    return null;
  }

  return null;
}

export function getCuratedSpecsForChapter(chapterId: string): CuratedTopicSpec[] {
  return CURATED_VISUAL_TOPICS.filter((s) => s.chapterId === chapterId);
}

export function hasCuratedVisualForHeading(chapterId: string, headingText: string): boolean {
  return Boolean(findCuratedSpecForHeading(chapterId, headingText));
}
