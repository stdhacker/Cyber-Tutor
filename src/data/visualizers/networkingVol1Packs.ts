import type { ChapterVisualizerPack } from '../../types/visualExplorer';
import { buildScenario, NET_CLIENT_SERVER_NODES, NET_SOC_NODES } from './builders';

export const NETWORKING_VOL1_PACKS: Record<string, ChapterVisualizerPack> = {
  'networking-vol1-ch2': {
    chapterId: 'networking-vol1-ch2',
    scenarios: [
      buildScenario({
        id: 'net2-duplex',
        tabLabel: 'Topic 1 (2.6): Simplex / Half / Full Duplex',
        isImportant: true,
        matchKeywords: ['2.6', 'duplex', 'simplex', 'half-duplex', 'full-duplex'],
        kind: 'packet',
        acronym: 'DUPLEX',
        fullName: 'Signal Direction & Collision Freedom (Simplex vs Half vs Full)',
        osiLayer: 1,
        overview: 'How data moves across a medium: Simplex (1-way), Half-Duplex (turn-by-turn walkie-talkie with collision risk), and Full-Duplex (simultaneous TX+RX).',
        specs: [
          { label: 'SIMPLEX', value: 'One-way only (TV broadcast, VGA, Keyboard)' },
          { label: 'HALF-DUPLEX', value: 'Both ways, 1 at a time — collisions if both talk!' },
          { label: 'FULL-DUPLEX', value: 'Simultaneous 1Gbps TX + 1Gbps RX on Switch ports' },
        ],
        interactiveModes: [
          {
            id: 'half-collision',
            label: 'Fault: Duplex Collision',
            status: 'fault',
            badge: 'DUPLEX MISMATCH / HUB',
            summary: 'If Client is set Half-Duplex while Switch is Full-Duplex (or on a shared Hub), both send simultaneously causing Late Collisions & slow transfers.',
            samjho: 'Walkie-talkie (Half-Duplex) par dono ek saath bolenge to awaaz kat jayegi — Switch aur PC dono Full-Duplex par hone chahiye!',
            highlightNodes: ['c', 'r'],
            brokenLinks: [{ from: 'c', to: 'r', label: 'Collision / Late CRC!' }],
          },
          {
            id: 'full-sync',
            label: 'Full-Duplex 2x Pipe',
            status: 'healthy',
            badge: 'ZERO COLLISION',
            summary: 'Dedicated TX and RX wire pairs let Client upload and download at full wire speed simultaneously.',
            samjho: 'Phone call jaisa Full-Duplex: separate TX aur RX taaron par bina takraye dono taraf ek saath data jata hai.',
            highlightNodes: ['c', 's'],
            activeLinks: [{ from: 'c', to: 's', label: 'Simultaneous TX + RX', encrypted: true }],
          },
        ],
        compareMatrix: {
          title: 'Simplex vs Half-Duplex vs Full-Duplex',
          headers: ['Mode', 'Direction', 'Collisions?', 'Real Examples'],
          rows: [
            ['Simplex', 'One-way only', 'No', 'Keyboard -> PC, Radio broadcast'],
            ['Half-Duplex', 'Two-way, one at a time', 'Yes (CSMA/CD needed)', 'Legacy Hub LAN, Walkie-talkie, Wi-Fi'],
            ['Full-Duplex', 'Two-way simultaneously', 'None (isolated pairs)', 'Modern Gigabit Switch ports'],
          ],
        },
        steps: [
          { title: 'HALF-DUPLEX TURN', subtitle: 'Shared wire allows 1 sender at a time', detail: 'In half-duplex hubs, two simultaneous frames collide (CSMA/CD backoff).', samjho: 'Walkie-talkie jaisa: ek bolega to doosra sunega, warna awaaz takra jayegi.', from: 'c', to: 'r', linkLabel: 'TX Only (Wait)', proto: 'HALF', tone: 'amber', size: '64 B' },
          { title: 'FULL-DUPLEX SIMULTANEOUS', subtitle: 'Separate TX and RX pairs eliminate collisions', detail: 'Full-duplex switches send and receive simultaneously at 2x effective throughput.', samjho: 'Phone call jaisa: dono taraf ek saath bol aur sun sakte hain — zero collision!', from: 'c', to: 's', linkLabel: 'TX + RX Together', proto: 'FULL', tone: 'green', size: '128 B' },
        ],
      }),
      buildScenario({
        id: 'net2-deliv-modes',
        tabLabel: 'Topic 2 (2.9–2.10): Unicast / Broadcast / Multicast / Anycast',
        matchKeywords: ['2.9', '2.10', 'unicast', 'broadcast', 'multicast', 'anycast', 'connectionless'],
        kind: 'packet',
        acronym: 'DELIVERY',
        fullName: '1-to-1, 1-to-All, 1-to-Group & 1-to-Nearest Delivery',
        osiLayer: 3,
        overview: 'How senders address receivers: Unicast targets 1 IP/MAC; Broadcast hits every host in the subnet; Multicast hits subscribers; Anycast routes to the nearest server.',
        specs: [
          { label: 'UNICAST', value: '1 -> 1 (HTTPS, SSH, SQL)' },
          { label: 'BROADCAST', value: '1 -> ALL in subnet (ARP, DHCP Discover)' },
          { label: 'MULTICAST / ANYCAST', value: '224.0.0.0/4 (Group) | Same IP nearest POP (CDN/DNS 1.1.1.1)' },
        ],
        compareMatrix: {
          title: 'Addressing Scope & Router Behavior',
          headers: ['Mode', 'Pattern', 'Crosses Router?', 'Examples'],
          rows: [
            ['Unicast', '1 -> 1', 'Yes', 'Browser -> Web Server'],
            ['Broadcast', '1 -> All in LAN', 'NO (Blocked at Router)', 'ARP Who-Has, DHCP Discover'],
            ['Multicast', '1 -> Group listeners', 'Only with Multicast routing', 'OSPF 224.0.0.5, IPTV'],
            ['Anycast', '1 -> Nearest node (BGP)', 'Yes (Global CDN)', '1.1.1.1 DNS, 8.8.8.8'],
          ],
        },
        steps: [
          { title: 'UNICAST TO SINGLE DESTINATION', subtitle: 'Router forwards 1-to-1 toward specific host', detail: 'Switch & Router forward unicast strictly along best path to 1 target.', samjho: 'Unicast matlab ek fixed dost ko seedha message bhejna.', from: 'c', to: 's', linkLabel: '1 -> 1 Unicast', proto: 'UNICAST', tone: 'blue', size: '96 B' },
          { title: 'BROADCAST CONTAINED BY ROUTER', subtitle: 'FF:FF:FF:FF:FF:FF floods LAN but stops at Router', detail: 'Routers break Broadcast Domains so ARP/DHCP floods never leak across the entire WAN.', samjho: 'Broadcast sirf aapke local LAN kamre mein gunjta hai — Router darwaza band karke isko bahar failne se rokta hai!', from: 'c', to: 'r', linkLabel: 'Broadcast (Stops at R1)', proto: 'BCAST', tone: 'amber', size: '64 B' },
        ],
      }),
      buildScenario({
        id: 'net2-perf-metrics',
        tabLabel: 'Topic 3 (2.11–2.15): Bandwidth vs Throughput vs Latency vs Jitter',
        matchKeywords: ['2.11', '2.12', '2.13', '2.14', '2.15', 'bandwidth', 'throughput', 'goodput', 'latency', 'jitter'],
        kind: 'packet',
        acronym: 'METRICS',
        fullName: 'Network Performance Pillars (Pipe Width vs Real Useful Speed)',
        osiLayer: 1,
        overview: 'Separates theoretical link rate (Bandwidth) from real measured rate (Throughput) and useful app payload excluding headers/retransmits (Goodput).',
        specs: [
          { label: 'BANDWIDTH > THROUGHPUT > GOODPUT', value: 'Always shrinks from link -> real -> clean app data' },
          { label: 'LATENCY (4 PARTS)', value: 'Serialization + Propagation + Processing + Queuing' },
        ],
        compareMatrix: {
          title: 'Performance Terms Interview Matrix',
          headers: ['Metric', 'Plain Meaning', 'Measured In', 'What Hurts It'],
          rows: [
            ['Bandwidth', 'Theoretical max link capacity', 'Mbps / Gbps', 'Physical cable / NIC speed limit'],
            ['Throughput', 'Actual bits/sec successfully crossing link', 'Mbps / Gbps', 'Noise, congestion, duplex mismatch'],
            ['Goodput', 'Useful app payload ONLY (minus headers & retries)', 'Mbps', 'Packet loss forcing TCP retransmissions'],
            ['Latency', 'Time for 1 packet A -> B (or RTT A->B->A)', 'ms', 'Distance, congested queues (bufferbloat)'],
            ['Jitter', 'Variation in delay packet-to-packet', 'ms variance', 'Unstable queue depth (breaks VoIP audio!)'],
          ],
        },
        steps: [
          { title: 'BANDWIDTH VS GOODPUT LOSS', subtitle: 'Header overhead + retransmissions lower app Goodput', detail: 'On a 100 Mbps link, real HTTP download Goodput drops below 94 Mbps (and drops sharply if packets retry).', samjho: '100 Mbps plan (Bandwidth) mein headers aur retries katne ke baad jo asli file download speed milti hai wahi Goodput hai!', from: 'c', to: 'r', linkLabel: 'Headers + Loss Shrink Goodput', proto: 'GOODPUT', tone: 'blue', size: '100M->88M' },
          { title: 'QUEUING JITTER BREAKS REALTIME CALLS', subtitle: 'Irregular queue spikes scramble voice/video pacing', detail: 'High consistent latency lags gaming slightly, but unpredictable Jitter breaks audio codecs completely.', samjho: 'Agar packets kabhi 10ms aur kabhi 90ms par aayein (Jitter), to Zoom/VoIP call katne lagti hai.', from: 'r', to: 's', linkLabel: 'Variable Delay = Jitter', proto: 'JITTER', tone: 'rose', size: '±45ms' },
        ],
      }),
    ],
  },

  'networking-vol1-ch4': {
    chapterId: 'networking-vol1-ch4',
    scenarios: [
      buildScenario({
        id: 'net4-cabling',
        tabLabel: 'Topic 1: Copper (Cat6) vs Fiber (SMF/MMF)',
        kind: 'packet',
        acronym: 'L1 MEDIA',
        fullName: 'Twisted Pair Copper vs Single/Multi-Mode Fiber',
        osiLayer: 1,
        overview: 'Physical cabling determines max distance (100m copper vs km+ fiber) and EMI resistance.',
        specs: [
          { label: 'CAT6 / CAT6A', value: '100m max, 10Gbps (55m/100m), EMI-prone' },
          { label: 'MULTIMODE (MMF)', value: 'LED/VCSEL, ~300–550m, building backbone' },
          { label: 'SINGLEMODE (SMF)', value: 'Laser, 10–80km+, ISP / Campus WAN' },
        ],
        steps: [
          { title: 'COPPER ACCESS RUN', subtitle: 'Cat6 UTP connects desktop to IDF switch (<=100m)', detail: 'Twisted copper pairs cancel crosstalk over short horizontal runs.', samjho: 'Desk se switch tak sasta Cat6 copper cable (100m limit).', from: 'c', to: 'r', linkLabel: 'Cat6 (Electrical)', proto: 'COPPER', tone: 'amber', size: '10 Gbps' },
          { title: 'FIBER BACKBONE UPLINK', subtitle: 'Single-mode laser carries light kilometers with zero EMI', detail: 'Optical pulses resist electromagnetic interference near power lines.', samjho: 'Floor se building ya city ke beech Fiber (light signals, zero interference).', from: 'r', to: 's', linkLabel: 'SMF Fiber (Light)', proto: 'FIBER', tone: 'teal', size: '100 Gbps' },
        ],
      }),
    ],
  },

  'networking-vol1-ch5': {
    chapterId: 'networking-vol1-ch5',
    scenarios: [
      buildScenario({
        id: 'net5-perf',
        tabLabel: 'Topic 1: Bandwidth vs Latency vs Jitter',
        kind: 'packet',
        acronym: 'PERF L1',
        fullName: 'Bandwidth, Propagation Latency, Jitter & Packet Loss',
        osiLayer: 1,
        overview: 'High bandwidth (pipe width) does not fix high latency (travel time) or jitter (delay variation).',
        specs: [
          { label: 'BANDWIDTH', value: 'Capacity in Mbps / Gbps' },
          { label: 'LATENCY (RTT)', value: 'Round-trip ms (speed of light + queues)' },
          { label: 'JITTER', value: 'Variation in packet arrival (breaks VoIP)' },
        ],
        steps: [
          { title: 'PROBES SENT (0ms)', subtitle: 'Measuring RTT and queue delay across hops', detail: 'Ping 1..3 travel to server and back; queue congestion spikes delay.', samjho: 'Bandwidth highway ki width hai, aur Latency gadi ki speed — chauda highway par bhi agar signal red ho to delay hoga!', from: 'c', to: 's', linkLabel: 'RTT Probe (12ms)', proto: 'PING', tone: 'blue', size: '64 B' },
          { title: 'JITTER & LOSS IMPACT', subtitle: 'Bufferbloat causes uneven arrival times', detail: 'Inconsistent delays (12ms -> 85ms -> 15ms) cause choppy audio/video calls.', samjho: 'Packets kabhi jaldi kabhi late aayein to usse Jitter kehte hain — isse voice call atakne lagti hai.', from: 's', to: 'c', linkLabel: 'Jitter 12ms -> 85ms', proto: 'JITTER', tone: 'rose', size: '64 B' },
        ],
      }),
    ],
  },

  'networking-vol1-ch6': {
    chapterId: 'networking-vol1-ch6',
    scenarios: [
      buildScenario({
        id: 'net6-eth',
        tabLabel: 'Topic 1 (6.3–6.4): Ethernet II Frame + EtherType + FCS',
        isImportant: true,
        matchKeywords: ['6.1', '6.2', '6.3', '6.4', 'ethernet ii', '802.3', 'frame', 'ethertype', 'fcs'],
        kind: 'packet',
        acronym: 'ETH II',
        fullName: 'Ethernet II Frame Structure (MAC + EtherType + FCS Trailer)',
        osiLayer: 2,
        overview: 'Ethernet wraps L3 packets with 6B Dst MAC, 6B Src MAC, 2B EtherType (`0x0800` IPv4 / `0x0806` ARP / `0x8100` 802.1Q), and 4B CRC FCS.',
        specs: [
          { label: 'HEADER', value: '14 Bytes (6 Dst + 6 Src + 2 EtherType)' },
          { label: 'MTU PAYLOAD', value: '46 – 1500 Bytes (padded if < 46B!)' },
          { label: 'TRAILER', value: '4-Byte FCS (CRC-32 drops corrupted frames silently)' },
        ],
        interactiveModes: [
          {
            id: 'fcs-corrupt',
            label: 'Fault: Bit Flip on Wire',
            status: 'fault',
            badge: 'CRC-32 MISMATCH -> DROP',
            summary: 'EMI electrical interference flips 1 bit inside the frame. Receiving Switch/NIC computes CRC-32, spots mismatch against FCS, and drops it silently.',
            samjho: 'Agar cable mein shor/interference ki wajah se ek bit palat jaye, to FCS checksum fail hote hi Switch frame chupchaap drop kar deta hai!',
            highlightNodes: ['r'],
            brokenLinks: [{ from: 'r', to: 's', label: 'Bad FCS -> Silent Drop!' }],
          },
          {
            id: 'clean-crc',
            label: 'Normal CRC Match',
            status: 'healthy',
            badge: 'FCS VALID -> FORWARD',
            summary: 'CRC matches trailer identically; Switch inspects EtherType `0x0800` and forwards IPv4 payload onward cleanly.',
            samjho: 'CRC match hote hi Switch frame aage badha deta hai.',
            highlightNodes: ['c', 'r', 's'],
            activeLinks: [{ from: 'r', to: 's', label: 'FCS Pass -> IPv4 Forward' }],
          },
        ],
        steps: [
          {
            title: 'BUILD ETHERNET FRAME',
            subtitle: 'NIC prepends Preamble/SFD + Dst/Src MAC + EtherType 0x0800',
            detail: 'Preamble/SFD synchronizes clocks; EtherType 0x0800 tells receiver the payload is IPv4.',
            samjho: 'Ethernet frame ke aage Dst/Src MAC aur EtherType (0x0800 = IPv4) aur peeche 4-byte FCS error check lagta hai.',
            from: 'c',
            to: 'r',
            linkLabel: 'Eth II (0x0800)',
            proto: 'ETH-II',
            tone: 'teal',
            size: '1518 B',
            inspector: {
              summary: 'Ethernet II Layer 2 header + trailer breakdown.',
              layers: [
                { name: 'Ethernet Header', bytes: 14, color: 'teal' },
                { name: 'IPv4 Payload', bytes: 1500, color: 'blue' },
                { name: 'FCS Trailer', bytes: 4, color: 'purple' },
              ],
              fields: [
                { layer: 'L2', name: 'Dst MAC', value: '00:1a:2b:3c:4d:5e', note: 'First 3 bytes OUI = vendor, last 3 = NIC', isExample: true },
                { layer: 'L2', name: 'EtherType', value: '0x0800 (IPv4)', note: '0x0806=ARP, 0x86DD=IPv6, 0x8100=802.1Q VLAN' },
                { layer: 'L2', name: 'FCS (CRC-32)', value: '0x9f3a12bc', note: 'Corrupt frames fail CRC and are silently dropped' },
              ],
            },
          },
          {
            title: 'CRC / FCS VALIDATION',
            subtitle: 'Switch verifies frame integrity before forwarding',
            detail: 'If electrical noise flipped a bit, CRC-32 mismatches and switch drops the frame.',
            samjho: 'Agar taar mein signal kharab hua to FCS pakad leta hai aur faulty frame drop ho jata hai.',
            from: 'r',
            to: 's',
            linkLabel: 'CRC Valid -> Forward',
            proto: 'FCS-OK',
            tone: 'green',
            size: '1518 B',
          },
        ],
      }),
      buildScenario({
        id: 'net6-domains',
        tabLabel: 'Topic 2 (6.5–6.7): Collision vs Broadcast Domains',
        matchKeywords: ['6.5', '6.6', '6.7', 'csma/cd', 'collision domain', 'broadcast domain', 'half-duplex', 'full-duplex'],
        kind: 'packet',
        acronym: 'DOMAINS',
        fullName: 'Hub CSMA/CD Collisions vs Switch Port Isolation vs Router Broadcast Stop',
        osiLayer: 2,
        overview: 'Every Hub port shares 1 big Collision Domain; every Switch port gets its OWN Collision Domain; ONLY Routers/VLANs break Broadcast Domains.',
        specs: [
          { label: 'HUB', value: '1 Collision Domain + 1 Broadcast Domain (Slow!)' },
          { label: 'SWITCH (24-PORT)', value: '24 Collision Domains + 1 Broadcast Domain' },
          { label: 'ROUTER (4-PORT)', value: '4 Collision Domains + 4 Broadcast Domains' },
        ],
        compareMatrix: {
          title: 'Collision Domain vs Broadcast Domain Exam Matrix',
          headers: ['Device', 'Breaks Collision Domains?', 'Breaks Broadcast Domains?'],
          rows: [
            ['Repeater / Hub (L1)', 'NO (Every port shares 1 wire)', 'NO'],
            ['Bridge / Switch (L2)', 'YES (Every switchport isolated)', 'NO (VLANs/Routers needed)'],
            ['Router / L3 SVI (L3)', 'YES', 'YES (Stops ARP/DHCP broadcasts!)'],
          ],
        },
        steps: [
          { title: 'SWITCH ISOLATES COLLISION DOMAINS', subtitle: 'Dedicated full-duplex switchports retire CSMA/CD', detail: 'PC-1 transmitting to Server no longer collides with PC-2 talking simultaneously on another port.', samjho: 'Switch har port ke liye apna alag private room bana deta hai — collisions khatam!', from: 'c', to: 'r', linkLabel: 'Isolated Port Collision=0', proto: 'SWITCH', tone: 'blue', size: '64 B' },
          { title: 'ROUTER BREAKS BROADCAST DOMAINS', subtitle: 'ARP/DHCP broadcasts stay inside left subnet', detail: 'Routers terminate L2 broadcast frames cleanly at the gateway interface.', samjho: 'Broadcast domain todne ki taqat sirf L3 Router (ya Switch VLANs) ke paas hoti hai.', from: 'r', to: 's', linkLabel: 'Broadcast Stopped at Router', proto: 'L3-STOP', tone: 'green', size: '64 B' },
        ],
      }),
    ],
  },

  'networking-vol1-ch7': {
    chapterId: 'networking-vol1-ch7',
    scenarios: [
      buildScenario({
        id: 'net7-mac-cam',
        tabLabel: 'Topic 1 (7.5–7.7): Switch MAC Learning vs Flooding',
        isImportant: true,
        matchKeywords: ['7.1', '7.4', '7.5', '7.6', '7.7', 'mac address table', 'cam', 'hub', 'bridge'],
        kind: 'packet',
        acronym: 'CAM TABLE',
        fullName: 'Switch CAM Table Learning, Unknown Unicast Flood & Direct Unicast',
        osiLayer: 2,
        overview: 'Switches ALWAYS learn from the incoming frame Source MAC into RAM (CAM table) and forward strictly by Destination MAC.',
        specs: [
          { label: 'LEARN ON', value: 'Source MAC (updates interface + aging timer 300s)' },
          { label: 'FORWARD ON', value: 'Destination MAC lookup in CAM table' },
          { label: 'UNKNOWN UNICAST', value: 'Floods out every port EXCEPT ingress port' },
        ],
        nodes: [
          { id: 'a', label: 'Host A (Gi0/1)', sublabel: 'MAC: AA:AA', kind: 'client', x: 120, y: 110 },
          { id: 'sw', label: 'L2 Switch', sublabel: 'CAM Table', kind: 'switch', x: 395, y: 170 },
          { id: 'b', label: 'Host B (Gi0/2)', sublabel: 'MAC: BB:BB', kind: 'server', x: 670, y: 110 },
          { id: 'c', label: 'Host C (Gi0/3)', sublabel: 'MAC: CC:CC', kind: 'client', x: 670, y: 255 },
        ],
        links: [{ from: 'a', to: 'sw' }, { from: 'sw', to: 'b' }, { from: 'sw', to: 'c' }],
        interactiveModes: [
          {
            id: 'cam-overflow',
            label: 'Attack: CAM Overflow',
            status: 'fault',
            badge: 'FAIL-OPEN BROADCAST',
            summary: 'Without Port Security, `macof` floods 10,000+ fake Source MACs, filling Switch CAM memory so the Switch broadcasts ALL traffic to Host C sniffer!',
            samjho: 'CAM table ki jagah limited hoti hai — attacker hazaro nakli MAC bhej kar table bhar de to Switch Hub ban jata hai aur saara traffic sabko dikhne lagta hai!',
            highlightNodes: ['a', 'sw', 'c'],
            activeLinks: [
              { from: 'a', to: 'sw', label: '10k Fake Src MACs', attack: true },
              { from: 'sw', to: 'c', label: 'Leaks Unicast to Sniffer!', attack: true },
            ],
          },
          {
            id: 'port-sec-lock',
            label: 'Defense: Port Security',
            status: 'healthy',
            badge: 'MAX MAC = 2 ENFORCED',
            summary: 'Enabling `switchport port-security maximum 2` drops or err-disables rogue port flooding before CAM memory fills.',
            samjho: 'Har port par Max 2 MAC ka lock (Port Security) lagate hi CAM overflow attack wahin block ho jata hai!',
            highlightNodes: ['sw', 'b'],
            brokenLinks: [{ from: 'a', to: 'sw', label: 'Port Err-Disabled!' }],
          },
        ],
        steps: [
          { title: 'LEARN SRC MAC + UNKNOWN FLOOD', subtitle: 'Switch learns AA:AA=Gi0/1, floods for BB:BB', detail: 'CAM table has no entry for BB:BB yet, so Switch floods out Gi0/2 and Gi0/3.', samjho: 'Switch pehle Source MAC (AA:AA) apni copy mein likhta hai, phir BB:BB na milne par sab ports par puchhta hai.', from: 'a', to: 'sw', linkLabel: 'Learn AA:AA -> Flood', proto: 'FLOOD', tone: 'amber', size: '64 B' },
          { title: 'B REPLIES -> DIRECT UNICAST', subtitle: 'Switch learns BB:BB=Gi0/2, unicasts future frames', detail: 'Once Host B replies, Switch records BB:BB=Gi0/2. Future traffic never bothers Host C.', samjho: 'Jaise hi B reply karta hai, Switch ko port pata chal jata hai — ab traffic sirf A aur B ke beech direct jata hai!', from: 'sw', to: 'b', linkLabel: 'Unicast Gi0/1 <-> Gi0/2', proto: 'CAM-HIT', tone: 'green', size: '64 B' },
        ],
      }),
    ],
  },

  'networking-vol1-ch8': {
    chapterId: 'networking-vol1-ch8',
    scenarios: [
      buildScenario({
        id: 'net8-vlan-trunk',
        tabLabel: 'Topic 1 (8.1–8.4): VLAN Access vs 802.1Q Trunk + Routing',
        isImportant: true,
        matchKeywords: ['8.1', '8.2', '8.3', '8.4', 'vlan', 'trunk', '802.1q', 'inter-vlan'],
        kind: 'packet',
        acronym: '802.1Q',
        fullName: 'VLAN Segmentation, 802.1Q Tags & Inter-VLAN Router Hop',
        osiLayer: 2,
        overview: 'VLANs split one physical switch into separate broadcast domains; 802.1Q trunks add a 4-byte tag (`0x8100 + VID`) across switch uplinks.',
        specs: [
          { label: 'TAG SIZE', value: '4 Bytes (TPID 0x8100 + 12-bit VID 1..4094)' },
          { label: 'ACCESS PORT', value: '1 VLAN, completely untagged to endpoint' },
          { label: 'INTER-VLAN', value: 'Needs L3 Router / L3 SVI to cross VLANs!' },
        ],
        interactiveModes: [
          {
            id: 'stp-loop',
            label: 'Simulate L2 Loop vs STP',
            status: 'fault',
            badge: 'BROADCAST STORM STOPPED',
            summary: 'Without Spanning Tree (STP 802.1D/w), two parallel switch uplinks loop broadcasts forever at wire speed! STP puts one backup link into BLOCKING state.',
            samjho: 'Switches ke beech 2 taarein jodne par agar STP na ho to Broadcast packet hamesha gol ghoomta rahega (Network Crash!). STP ek port ko BLOCK rakh kar bachata hai.',
            highlightNodes: ['r', 's'],
            brokenLinks: [{ from: 'r', to: 's', label: 'STP ALT BLOCKED (No Loop)' }],
            activeLinks: [{ from: 'c', to: 'r', label: 'Root Path Active' }],
          },
          {
            id: 'vlan-isolation',
            label: 'Compare: VLAN 10 vs 20',
            status: 'compare',
            badge: 'NO L2 CROSS-TALK',
            summary: 'Even plugged into the same physical switch, Finance VLAN 10 broadcasts NEVER reach Guest VLAN 20—an L3 Router or firewall ACL must mediate.',
            samjho: 'Ek hi Switch par hone ke baad bhi VLAN 10 aur VLAN 20 do bilkul alag deewaron mein rehte hain — cross karne ke liye Router/Firewall permission zaroori hai!',
            highlightNodes: ['c', 'r', 's'],
            activeLinks: [{ from: 'c', to: 'r', label: 'VLAN 10 Isolation (VID=10)' }],
          },
        ],
        compareMatrix: {
          title: 'Access Port vs 802.1Q Trunk Port',
          headers: ['Feature', 'Access Port', '802.1Q Trunk Port'],
          rows: [
            ['Connects To', 'PC, Printer, IP Phone, Server', 'Switch <-> Switch, Switch <-> Router/AP'],
            ['802.1Q Tag on Wire', 'Untagged (Endpoint unaware)', 'Tagged 4B (except Native VLAN)'],
            ['Allowed VLANs', 'Single VLAN only', 'Multiple VLANs multiplexed'],
            ['Attack Vector', 'Double-tagging VLAN Hopping risk if misconfigured', 'Allow only needed VIDs + change Native VLAN'],
          ],
        },
        steps: [
          { title: 'ACCESS INGRESS (VLAN 10)', subtitle: 'Untagged frame enters Access port VLAN 10', detail: 'PC sends normal Ethernet frame; Switch tags it internally as VLAN 10 (Finance).', samjho: 'PC ko VLAN ka kuch nahi pata — Switch khud port dekh kar VLAN 10 ka sticker laga deta hai.', from: 'c', to: 'r', linkLabel: 'Add 802.1Q Tag (VID=10)', proto: 'ACCESS', tone: 'blue', size: '64 B' },
          { title: 'TRUNK TRANSIT (802.1Q)', subtitle: '4-byte tag identifies VLAN across switch link', detail: 'Trunk port preserves VLAN 10 tag so remote switch delivers only to VLAN 10 ports.', samjho: 'Trunk cable ek multi-lane bridge hai: 4-byte tag (VID=10) se alag-alag VLAN traffic mix nahi hota.', from: 'r', to: 's', linkLabel: 'Trunk 802.1Q (VID=10)', proto: 'TRUNK', tone: 'teal', size: '68 B' },
        ],
      }),
    ],
  },

  'networking-vol1-ch9': {
    chapterId: 'networking-vol1-ch9',
    scenarios: [
      buildScenario({
        id: 'net9-lacp',
        tabLabel: 'Topic 1: LACP (802.3ad) Link Bundling',
        kind: 'packet',
        acronym: 'LACP',
        fullName: 'Link Aggregation Control Protocol & EtherChannel',
        osiLayer: 2,
        overview: 'Bundles 2–8 physical switch links into one logical Port-Channel for higher aggregate bandwidth and instant failover without STP blocking.',
        specs: [
          { label: 'STANDARD', value: 'IEEE 802.3ad / 802.1AX' },
          { label: 'MODES', value: 'Active <-> Passive (or Active <-> Active)' },
          { label: 'BENEFIT', value: 'No STP block + link failover' },
        ],
        steps: [
          { title: 'LACPDU NEGOTIATION', subtitle: 'Switches exchange LACPDU to form Port-Channel 1', detail: 'Active port sends LACPDUs; matching speed/duplex ports bundle into Po1.', samjho: '2–4 cables ko jodne se STP ek ko block kar deta, par LACP sabko milakar ek mota logical pipe bana deta hai!', from: 'c', to: 'r', linkLabel: 'LACPDU Bundle (Po1)', proto: 'LACP', tone: 'teal', size: '124 B' },
          { title: 'HASHED FLOW + FAILOVER', subtitle: 'Flows load-balance across active links', detail: 'If Link 1 drops, traffic shifts seamlessly to Link 2 in milliseconds.', samjho: 'Ek cable toot bhi jaye to baaki cables bina interruption ke traffic chalti rakhti hain.', from: 'r', to: 's', linkLabel: 'Po1 Active-Active', proto: 'PO1-OK', tone: 'green', size: '1500 B' },
        ],
      }),
    ],
  },

  'networking-vol1-ch10': {
    chapterId: 'networking-vol1-ch10',
    scenarios: [
      buildScenario({
        id: 'net10-subnet',
        tabLabel: 'Topic 1 (10.3–10.6): CIDR Mask & Same-vs-Different Subnet',
        isImportant: true,
        matchKeywords: ['10.1', '10.2', '10.3', '10.4', '10.5', '10.6', 'binary', 'subnet mask', 'cidr', 'broadcast', 'magic number'],
        kind: 'packet',
        acronym: 'IPv4 / CIDR',
        fullName: 'IPv4 Masking, Network/Broadcast Bounds & Local vs Gateway Decision',
        osiLayer: 3,
        overview: 'Bitwise `(IP AND Mask)` defines a host boundary. Same Network ID = direct L2 ARP; Different Network ID = MUST send to Default Gateway!',
        specs: [
          { label: '/24 (.0)', value: '254 usable | Block 256' },
          { label: '/25 (.128)', value: '126 usable | Block 128 (.0 & .128)' },
          { label: '/26 (.192)', value: '62 usable | Block 64 (.0, .64, .128, .192)' },
          { label: '/30 (.252)', value: '2 usable | Point-to-Point router link' },
        ],
        interactiveModes: [
          {
            id: 'same-sub',
            label: 'Target .90 (Same /26)',
            status: 'healthy',
            badge: 'DIRECT L2 ARP (NO ROUTER)',
            summary: '192.168.10.75/26 -> 192.168.10.90: BOTH sit inside 192.168.10.64/26 (.65–.126 usable). Host ARPs directly without bothering Default Gateway!',
            samjho: '.75 aur .90 dono .64–.127 block mein hain — matlab ek hi ghar mein hain, Router ko tang karne ki zaroorat nahi!',
            highlightNodes: ['c', 'r'],
            activeLinks: [{ from: 'c', to: 'r', label: 'Same /26 Block -> Direct L2' }],
          },
          {
            id: 'diff-sub',
            label: 'Target .140 (Diff /26)',
            status: 'compare',
            badge: 'CROSSES GATEWAY ROUTER',
            summary: '192.168.10.75/26 -> 192.168.10.140 looks close, but /26 puts .140 into block .128/26! Host MUST route through Default Gateway .65!',
            samjho: 'INTERVIEW TRAP: .75 aur .140 paas lagte hain par /26 mask mein .128 par boundary badal jati hai — Router ke bina ping nahi hoga!',
            highlightNodes: ['c', 'r', 's'],
            activeLinks: [{ from: 'r', to: 's', label: 'Cross .64 -> .128 via R1!' }],
          },
        ],
        compareMatrix: {
          title: 'Fast Exam CIDR Cheat Sheet',
          headers: ['CIDR', 'Last Octet Mask', 'Block Size', 'Usable Hosts (2^h - 2)'],
          rows: [
            ['/24', '255.255.255.0', '256', '254'],
            ['/25', '255.255.255.128', '128', '126'],
            ['/26', '255.255.255.192', '64', '62'],
            ['/27', '255.255.255.224', '32', '30'],
            ['/28', '255.255.255.240', '16', '14'],
            ['/30', '255.255.255.252', '4', '2 (P2P WAN)'],
          ],
        },
        steps: [
          {
            title: 'SUBNET MASK ANDING',
            subtitle: '192.168.10.75/26 -> Network 192.168.10.64',
            detail: 'Magic number = 256 - 192 = 64. Subnets are .0, .64, .128, .192. Host .75 sits in .64–.127 (.65–.126 usable).',
            samjho: 'Magic number trick: 256 mein se last octet (192) ghatao = 64! Matlab har 64 ke block par naya subnet (.0, .64, .128).',
            from: 'c',
            to: 'r',
            linkLabel: '192.168.10.75/26 (.64/26)',
            proto: 'CIDR',
            tone: 'blue',
            size: '64 B',
          },
          {
            title: 'CROSS-SUBNET VIA GATEWAY',
            subtitle: '192.168.10.75 -> 192.168.10.140 goes via Router',
            detail: 'Even though both start with 192.168.10.x, /26 places .140 in subnet .128, so Client MUST send to Default Gateway!',
            samjho: 'Same 192.168.10 dikhne se kuch nahi hota — /26 ke hisaab se .75 aur .140 alag mohalle hain, isliye Router zaroori hai!',
            from: 'r',
            to: 's',
            linkLabel: 'Route .64/26 -> .128/26',
            proto: 'L3-HOP',
            tone: 'green',
            size: '64 B',
          },
        ],
      }),
      buildScenario({
        id: 'net10-vlsm-special',
        tabLabel: 'Topic 2 (10.8–10.11): VLSM & Special Reserved IPs',
        matchKeywords: ['10.7', '10.8', '10.9', '10.10', '10.11', 'vlsm', 'summarization', 'special-purpose', 'loopback', 'apipa'],
        kind: 'packet',
        acronym: 'VLSM / IPs',
        fullName: 'Variable-Length Subnetting (Largest First!) & Special IPv4 Ranges',
        osiLayer: 3,
        overview: 'VLSM avoids wasting IPs by assigning /26 to 50-host offices and /30 to 2-host WAN links—ALWAYS allocate largest subnet first!',
        specs: [
          { label: 'VLSM LAW', value: 'Sort largest -> smallest host count BEFORE allocating!' },
          { label: 'SPECIAL IPS', value: '127.0.0.0/8 Loopback | 169.254.0.0/16 APIPA' },
        ],
        compareMatrix: {
          title: 'Must-Know Special IPv4 Ranges (Exam & SOC)',
          headers: ['Range', 'Name', 'Diagnostic Meaning'],
          rows: [
            ['10.0.0.0/8, 172.16/12, 192.168/16', 'RFC 1918 Private', 'Internal LANs; blocked cleanly at Internet backbone'],
            ['127.0.0.0/8 (127.0.0.1)', 'Loopback', 'Tests own local OS TCP/IP stack only'],
            ['169.254.0.0/16', 'APIPA / Link-Local', 'DHCP Failed! (Except 169.254.169.254 Cloud IMDS!)'],
            ['100.64.0.0/10', 'CGNAT (RFC 6598)', 'Shared carrier ISP NAT space'],
          ],
        },
        steps: [
          { title: 'ALLOCATE LARGEST SUBNET FIRST (VLSM)', subtitle: 'Sales 50 hosts (/26 .0-.63) -> IT 12 hosts (/28 .64-.79)', detail: 'Starting largest prevents overlapping address blocks when carving Variable-Length subnets.', samjho: 'VLSM rule: Pehle bade kamre (.0/26) kato, phir bachi jagah mein chhote kamre (/28, /30) fit karo taaki overlap na ho!', from: 'c', to: 'r', linkLabel: 'VLSM: /26 Then /28 Then /30', proto: 'VLSM', tone: 'blue', size: '0 Waste' },
          { title: 'SPOT APIPA (169.254.X.X) FAILURE', subtitle: 'DHCP server unreachable -> OS self-assigns 169.254.x.x', detail: 'Seeing 169.254.x.x on a workstation proves LAN/DHCP discovery failed (while 169.254.169.254 in cloud VMs = Metadata Service!).', samjho: 'Windows mein 169.254 dikhe = DHCP server nahi mila! Aur Cloud mein 169.254.169.254 = sensitive Metadata IP!', from: 'r', to: 's', linkLabel: '169.254 -> Check DHCP!', attack: true, proto: 'APIPA', tone: 'amber', size: 'Diag' },
        ],
      }),
    ],
  },

  'networking-vol1-ch11': {
    chapterId: 'networking-vol1-ch11',
    scenarios: [
      buildScenario({
        id: 'net11-ipv6',
        tabLabel: 'Topic 1: IPv6 Addressing, SLAAC & NDP',
        kind: 'packet',
        acronym: 'IPv6',
        fullName: '128-bit IPv6, Zero Compression & Neighbor Discovery',
        osiLayer: 3,
        overview: 'IPv6 replaces 32-bit IPv4 + ARP broadcasts with 128-bit hex addresses, SLAAC autoconfiguration, and ICMPv6 NDP.',
        specs: [
          { label: 'SIZE', value: '128 Bits (fe80:: Link-Local, 2001:: Global)' },
          { label: 'NO ARP', value: 'Uses ICMPv6 NDP (NS / NA)' },
          { label: 'AUTOCONFIG', value: 'SLAAC (Router Advertisement RA)' },
        ],
        steps: [
          { title: 'LINK-LOCAL & DAD', subtitle: 'Host forms fe80:: and checks uniqueness via NDP', detail: 'Every IPv6 interface auto-assigns a fe80::/64 link-local address using Neighbor Solicitation.', samjho: 'IPv6 mein bina DHCP ke hi interface khud fe80:: local address bana leta hai.', from: 'c', to: 'r', linkLabel: 'ICMPv6 RS / NS', proto: 'NDP', tone: 'teal', size: '86 B' },
          { title: 'SLAAC GLOBAL PREFIX', subtitle: 'Router Advertisement gives 2001:db8::/64 prefix', detail: 'Host combines /64 prefix with 64-bit interface ID for global reachability.', samjho: 'Router se /64 prefix milte hi poora 128-bit global IPv6 address ready ho jata hai!', from: 'r', to: 's', linkLabel: '2001:db8::10 (Global)', proto: 'IPv6', tone: 'blue', size: '128 B' },
        ],
      }),
    ],
  },

  'networking-vol1-ch12': {
    chapterId: 'networking-vol1-ch12',
    scenarios: [
      buildScenario({
        id: 'net12-arp-normal',
        tabLabel: 'Topic 1: ARP Resolution & ICMP Ping',
        isImportant: true,
        kind: 'packet',
        acronym: 'ARP + ICMP',
        fullName: 'Address Resolution Protocol (IP -> MAC) & ICMP Echo',
        osiLayer: 2,
        overview: 'Before sending an IP packet on a LAN, a host broadcasts an ARP Request ("Who has 192.168.1.1?") to learn the gateway MAC.',
        specs: [
          { label: 'ARP REQUEST', value: 'Broadcast (FF:FF:FF:FF:FF:FF)' },
          { label: 'ARP REPLY', value: 'Unicast (Updates ARP Cache)' },
          { label: 'ICMP', value: 'Echo Req (Type 8) / Reply (Type 0)' },
        ],
        steps: [
          {
            title: 'ARP REQUEST (BROADCAST)',
            subtitle: 'Who has 192.168.1.1? Tell 192.168.1.10',
            detail: 'Client knows Gateway IP 192.168.1.1 but lacks its MAC, so it broadcasts ARP Who-Has across the LAN.',
            samjho: 'ARP Request poore mohalle mein chilla kar puchhta hai: "192.168.1.1 kiska hai? Apna MAC batao!"',
            from: 'c',
            to: 'r',
            linkLabel: 'ARP Who-Has (Broadcast)',
            proto: 'ARP',
            tone: 'amber',
            size: '42 B',
          },
          {
            title: 'ARP REPLY (UNICAST) + PING',
            subtitle: 'Router replies with MAC, ICMP Echo succeeds',
            detail: 'Router sends unicast ARP Is-At 00:11:22:33:44:55. Client caches it and sends ICMP Type 8 Ping.',
            samjho: 'Router akela jawab deta hai "Mera MAC ye hai" — phir Client cache karke Ping bhej deta hai.',
            from: 'r',
            to: 's',
            linkLabel: 'ARP Reply -> ICMP Type 8',
            proto: 'ICMP',
            tone: 'green',
            size: '74 B',
          },
        ],
      }),
      buildScenario({
        id: 'net12-icmp-traceroute',
        tabLabel: 'Topic 2 (12.7–12.9): ICMP Ping & Traceroute (TTL=1, 2, 3)',
        isImportant: true,
        matchKeywords: ['12.7', '12.8', '12.9', '12.10', 'icmp', 'ping', 'traceroute', 'tracert', 'ttl'],
        kind: 'packet',
        acronym: 'TRACEROUTE',
        fullName: 'How ICMP Echo & Hop-by-Hop TTL Expiration Map Every Router',
        osiLayer: 3,
        overview: 'Traceroute maps every intermediate router by sending probes with artificial TTL=1, TTL=2, TTL=3... forcing each router to reply with ICMP Type 11 Time Exceeded.',
        specs: [
          { label: 'PING', value: 'ICMP Type 8 (Echo Request) -> Type 0 (Echo Reply)' },
          { label: 'TRACEROUTE', value: 'TTL=1 dies at R1 (Type 11); TTL=2 reaches Server!' },
          { label: 'TIMEOUT (* * *)', value: 'Firewall drops ICMP/UDP probes (not necessarily down!)' },
        ],
        interactiveModes: [
          {
            id: 'ttl1-hop1',
            label: 'Probe TTL=1 (Hits R1)',
            status: 'compare',
            badge: 'ICMP TYPE 11 TIME EXCEEDED',
            summary: 'Client sends packet with TTL=1. Gateway Router R1 decrements TTL to 0, drops packet, and reveals its IP via ICMP Type 11!',
            samjho: 'Traceroute zabardasti TTL=1 bhejta hai taaki pehla Router packet drop karke apna IP address wapas bataye ("Main R1 hoon, time khatam!")!',
            highlightNodes: ['c', 'r'],
            brokenLinks: [{ from: 'r', to: 's', label: 'TTL Hits 0 at R1!' }],
            activeLinks: [{ from: 'r', to: 'c', label: 'ICMP Type 11 (Hop 1 IP)' }],
          },
          {
            id: 'ttl-drop-fw',
            label: 'Firewall Drops ICMP (* * *)',
            status: 'fault',
            badge: 'BLIND HOP (* * *)',
            summary: 'If R1 blocks outbound ICMP Type 11 or Type 8, traceroute prints `* * *` at Hop 1 even while TCP HTTPS traffic still works fine.',
            samjho: '`* * *` dikhne ka matlab hamesha network down nahi hota — aksar firewall sirf Ping/ICMP reply band rakhta hai!',
            highlightNodes: ['r'],
            brokenLinks: [{ from: 'c', to: 'r', label: 'ICMP Silenced (* * *)' }],
          },
        ],
        steps: [
          { title: 'PING ECHO REQUEST / REPLY (8 -> 0)', subtitle: 'Tests basic L3 reachability + round-trip ms', detail: 'ICMP Type 8 asks "are you alive?"; Type 0 proves 2-way IP routing is healthy.', samjho: 'Ping Type 8 bhejta hai aur Type 0 reply aane se confirm hota hai ki IP rasta dono taraf se saaf hai.', from: 'c', to: 's', linkLabel: 'ICMP Type 8 <-> Type 0', proto: 'PING', tone: 'green', size: '64 B' },
          { title: 'TRACEROUTE INCREMENTS TTL=1, 2, 3...', subtitle: 'Forces each hop router to reply ICMP Time Exceeded', detail: 'Windows uses ICMP probes; Linux defaults to UDP high ports (33434+); final destination sends Echo Reply or Port Unreachable.', samjho: 'TTL=1 se Hop 1, TTL=2 se Hop 2... aise step-by-step poore internet ka map nikal aata hai!', from: 'c', to: 'r', linkLabel: 'TTL=1 -> Type 11 Hop IP', proto: 'TRACE', tone: 'amber', size: '60 B' },
        ],
      }),
      buildScenario({
        id: 'net12-arp-spoof',
        tabLabel: 'Topic 3 (12.6): ARP Spoofing (MitM) vs DAI',
        isImportant: true,
        kind: 'packet',
        acronym: 'ARP MITM',
        fullName: 'Gratuitous ARP Poisoning Attack & Switch DAI Defense',
        osiLayer: 2,
        overview: 'ARP has no authentication — an attacker sends fake Gratuitous ARP replies claiming to be the Default Gateway to intercept all LAN traffic.',
        specs: [
          { label: 'ATTACK', value: 'Fake ARP "192.168.1.1 is at ATTACKER_MAC"' },
          { label: 'IMPACT', value: 'Man-in-the-Middle (Sniffing / Hijack)' },
          { label: 'DEFENSE', value: 'Dynamic ARP Inspection (DAI) + DHCP Snooping' },
        ],
        nodes: NET_SOC_NODES,
        links: [
          { from: 'atk', to: 'fw' },
          { from: 'fw', to: 'srv' },
          { from: 'fw', to: 'siem', dashed: true },
        ],
        steps: [
          { title: 'POISON VICTIM ARP CACHE', subtitle: 'Attacker sends unsolicited ARP Reply claiming Gateway IP', detail: 'Target host updates its ARP table mapping 192.168.1.1 -> Attacker MAC.', samjho: 'ARP check nahi karta ki sach kaun bol raha hai — attacker bolta hai "Main hi Router hoon" aur victim maan leta hai!', from: 'atk', to: 'srv', linkLabel: 'Fake ARP (MitM)', attack: true, proto: 'SPOOF', tone: 'rose', size: '42 B' },
          { title: 'SWITCH DAI DROPS & ALERTS', subtitle: 'DAI checks DHCP Snooping table & blocks forged ARP', detail: 'Switch compares ARP IP+MAC against trusted DHCP Snooping binding table and drops the spoofed packet.', samjho: 'DAI Switch guard ban jata hai: DHCP register check karke nakli ARP turant block aur SOC alert bhejta hai!', from: 'fw', to: 'siem', linkLabel: 'DAI Drop + Syslog', proto: 'DAI-DEF', tone: 'teal', size: '64 B' },
        ],
      }),
    ],
  },

  'networking-vol1-ch13': {
    chapterId: 'networking-vol1-ch13',
    scenarios: [
      buildScenario({
        id: 'net13-mtu',
        tabLabel: 'Topic 1: MTU, MSS Clamping & PMTUD',
        kind: 'packet',
        acronym: 'MTU / MSS',
        fullName: 'Maximum Transmission Unit, Fragmentation & Path MTU Discovery',
        osiLayer: 3,
        overview: 'Ethernet MTU is 1500B (1460B TCP MSS). VPN/PPPoE tunnels shrink MTU — DF bit + ICMP Frag Needed handles Path MTU Discovery.',
        specs: [
          { label: 'ETHERNET MTU', value: '1500 Bytes' },
          { label: 'TCP MSS', value: '1460 Bytes (1500 - 20 IP - 20 TCP)' },
          { label: 'BLACKHOLE', value: 'Blocking ICMP Type 3 Code 4 breaks PMTUD' },
        ],
        steps: [
          { title: 'OVERSIZED PACKET + DF BIT', subtitle: '1500B packet hits 1400B VPN tunnel with DF=1', detail: 'Router cannot forward 1500B into 1400B tunnel without fragmenting, so it drops and sends ICMP Type 3 Code 4.', samjho: '1500B ka dabba 1400B ke gate se nahi nikal sakta — Router ICMP se bolta hai "chhota packet bhejo!"', from: 'r', to: 'c', linkLabel: 'ICMP Frag Needed (1400)', proto: 'ICMP-3/4', tone: 'amber', size: '56 B' },
          { title: 'MSS CLAMPING FIX', subtitle: 'Client resizes TCP segments to fit tunnel', detail: 'TCP MSS adjusted to 1360B so packets cross cleanly without fragmentation.', samjho: 'MSS Clamping se pehle hi chhote packets bante hain — zero packet drop!', from: 'c', to: 's', linkLabel: 'Adjusted MSS 1360B', proto: 'TCP-OK', tone: 'green', size: '1400 B' },
        ],
      }),
    ],
  },

  'networking-vol1-ch14': {
    chapterId: 'networking-vol1-ch14',
    scenarios: [
      buildScenario({
        id: 'net14-sockets',
        tabLabel: 'Topic 1: 5-Tuple Sockets & Port Multiplexing',
        kind: 'packet',
        acronym: 'SOCKETS',
        fullName: 'Transport Ports, Ephemeral Ports & 5-Tuple Connections',
        osiLayer: 4,
        overview: 'Ports multiplex many apps on 1 IP. Every connection is uniquely identified by the 5-tuple (Proto, SrcIP, SrcPort, DstIP, DstPort).',
        specs: [
          { label: 'WELL-KNOWN', value: '0 – 1023 (22 SSH, 80 HTTP, 443 HTTPS)' },
          { label: 'EPHEMERAL', value: '49152 – 65535 (OS picks per tab)' },
          { label: '5-TUPLE', value: 'Proto + SrcIP:Port + DstIP:Port' },
        ],
        steps: [
          { title: 'TWO TABS, TWO EPHEMERAL PORTS', subtitle: 'Tab 1 uses :52001, Tab 2 uses :52002 -> :443', detail: 'OS assigns unique ephemeral source ports so replies never mix between browser tabs.', samjho: 'Ek hi laptop par 2 browser tabs alag-alag Ephemeral Port (52001, 52002) lekar Server ke 443 par jaate hain!', from: 'c', to: 's', linkLabel: '52001 & 52002 -> :443', proto: 'MUX', tone: 'blue', size: '64 B' },
          { title: 'SOCKET DEMULTIPLEXING', subtitle: 'OS routes reply by Dst Port back to exact PID', detail: 'Incoming packet to :52001 goes to Tab 1; :52002 goes to Tab 2.', samjho: 'Wapas aate waqt port number dekh kar OS sahi app window ko data deta hai.', from: 's', to: 'c', linkLabel: ':443 -> :52001 / :52002', proto: 'SOCKET', tone: 'green', size: '256 B' },
        ],
      }),
    ],
  },

  'networking-vol1-ch16': {
    chapterId: 'networking-vol1-ch16',
    scenarios: [
      buildScenario({
        id: 'net16-window',
        tabLabel: 'Topic 1: Sliding Window & Congestion Control',
        isImportant: true,
        kind: 'packet',
        acronym: 'TCP FLOW',
        fullName: 'TCP Sliding Window (rwnd), cwnd & Fast Retransmit',
        osiLayer: 4,
        overview: 'TCP balances receiver buffer capacity (rwnd) and network path capacity (cwnd) with slow start and 3-duplicate-ACK fast retransmit.',
        specs: [
          { label: 'FLOW CONTROL', value: 'Receiver advertised Window (rwnd)' },
          { label: 'CONGESTION', value: 'Sender cwnd (Slow Start -> AIMD)' },
          { label: 'FAST RETX', value: '3 Duplicate ACKs trigger instant resend' },
        ],
        steps: [
          { title: 'SLIDING WINDOW BURST', subtitle: 'Sender sends 4 segments in flight before waiting', detail: 'Instead of stop-and-wait, sender pipelines bytes up to min(rwnd, cwnd).', samjho: 'Ek-ek parcel ka wait karne ke bajay TCP ek saath Window bhar ke parcels bhejta hai!', from: 'c', to: 's', linkLabel: '4x Segments In-Flight', proto: 'WINDOW', tone: 'blue', size: '5840 B' },
          { title: '3 DUP ACKS -> FAST RETRANSMIT', subtitle: 'Missing Seq=2001 detected, resent without timeout', detail: 'Receiver sends 3 Dup ACKs for 2001; sender immediately retransmits 2001 and halves cwnd.', samjho: 'Beech ka ek packet kho jaye to Receiver 3 baar wahi Ack mangta hai, aur Sender turant resend kar deta hai!', from: 's', to: 'c', linkLabel: '3x DupACK -> Resend', proto: 'RETX', tone: 'amber', size: '60 B' },
        ],
      }),
    ],
  },

  'networking-vol1-ch17': {
    chapterId: 'networking-vol1-ch17',
    scenarios: [
      buildScenario({
        id: 'net17-udp',
        tabLabel: 'Topic 1: UDP 8-Byte Header & Speed Tradeoff',
        kind: 'packet',
        acronym: 'UDP',
        fullName: 'Connectionless UDP (DNS, DHCP, VoIP, QUIC)',
        osiLayer: 4,
        overview: 'UDP skips handshake, ACKs, and retransmission for ultra-low latency with an 8-byte header.',
        specs: [
          { label: 'HEADER', value: '8 Bytes (SrcPort, DstPort, Len, Cksum)' },
          { label: 'HANDSHAKE', value: 'None (0-RTT fire-and-forget)' },
          { label: 'USES', value: 'DNS (53), DHCP (67/68), VoIP, QUIC (443)' },
        ],
        steps: [
          { title: 'ZERO-HANDSHAKE DATAGRAM', subtitle: 'Immediate 8-byte header + payload sent', detail: 'Client fires DNS/VoIP datagram immediately with zero SYN overhead.', samjho: 'UDP bina handshake ke seedha packet phenkta hai — fast hai par delivery guarantee app khud dekhti hai.', from: 'c', to: 's', linkLabel: 'UDP 8B Header (Fast)', proto: 'UDP', tone: 'teal', size: '75 B' },
          { title: 'AMPLIFICATION RISK (SOC)', subtitle: 'Spoofed Src IP triggers large UDP reflection', detail: 'Because UDP has no handshake, attackers spoof victim IP to DNS/NTP servers for DDoS amplification.', samjho: 'Handshake na hone ki wajah se attacker fake IP se UDP bhej kar DDoS amplification attack kar sakta hai!', from: 's', to: 'c', linkLabel: 'Large UDP Reply', attack: true, proto: 'AMP-RISK', tone: 'rose', size: '1400 B' },
        ],
      }),
    ],
  },

  'networking-vol1-ch18': {
    chapterId: 'networking-vol1-ch18',
    scenarios: [
      buildScenario({
        id: 'net18-lpm',
        tabLabel: 'Topic 1: Longest Prefix Match (LPM)',
        isImportant: true,
        kind: 'packet',
        acronym: 'ROUTING',
        fullName: 'Routing Table Lookup, Longest Prefix Match & AD',
        osiLayer: 3,
        overview: 'Routers pick the most specific matching prefix (/28 beats /24 beats /0 default) regardless of metric.',
        specs: [
          { label: 'TIEBREAKER 1', value: 'Longest Prefix Match (/28 > /24 > /0)' },
          { label: 'TIEBREAKER 2', value: 'Lowest Administrative Distance (AD)' },
          { label: 'AD VALUES', value: 'Connected=0, Static=1, OSPF=110, RIP=120' },
        ],
        steps: [
          { title: 'CHECK ROUTING TABLE (RIB)', subtitle: 'Packet Dst 10.10.20.5 matches /16, /24, and /28', detail: 'Router compares all matching routes and selects /28 because 28 bits match most specifically.', samjho: 'Jitna bada slash (/28 > /24 > /16), utna exact rasta — Router hamesha sabse specific route chunta hai!', from: 'c', to: 'r', linkLabel: 'Lookup 10.10.20.5', proto: 'LPM', tone: 'blue', size: '64 B' },
          { title: 'TTL DECREMENT & FORWARD', subtitle: 'TTL=64 -> 63; forward to next-hop', detail: 'Router drops packet if TTL hits 0 (preventing infinite routing loops) and sends ICMP Time Exceeded.', samjho: 'Har router par TTL 1 kam hota hai taaki packet kabhi gol-gol loop mein na fasa rahe.', from: 'r', to: 's', linkLabel: 'Forward (/28 Next-Hop)', proto: 'ROUTE', tone: 'green', size: '64 B' },
        ],
      }),
    ],
  },

  'networking-vol1-ch19': {
    chapterId: 'networking-vol1-ch19',
    scenarios: [
      buildScenario({
        id: 'net19-static',
        tabLabel: 'Topic 1: Static Routes & 0.0.0.0/0 Default Gateway',
        kind: 'packet',
        acronym: 'STATIC',
        fullName: 'Manual Static Routes & Default Route (0.0.0.0/0)',
        osiLayer: 3,
        overview: 'Static routes (AD=1) manually pin paths; 0.0.0.0/0 acts as the Gateway of Last Resort for all internet destinations.',
        specs: [
          { label: 'ADMIN DIST', value: '1 (More trusted than OSPF 110)' },
          { label: 'DEFAULT ROUTE', value: '0.0.0.0/0 -> ISP Next-Hop' },
          { label: 'FLOATING STATIC', value: 'Higher AD (e.g. 200) for backup link' },
        ],
        steps: [
          { title: 'NO SPECIFIC LAN MATCH', subtitle: 'Dst 8.8.8.8 falls back to 0.0.0.0/0', detail: 'When no LAN route matches, default route sends traffic toward ISP.', samjho: 'Jab table mein koi exact rasta na mile, to sab kuch 0.0.0.0/0 (Default Gateway) ke raste bahar jata hai.', from: 'c', to: 'r', linkLabel: 'Match 0.0.0.0/0', proto: 'DEFAULT', tone: 'blue', size: '64 B' },
          { title: 'FLOATING STATIC BACKUP', subtitle: 'Primary link fails -> AD 200 backup activates', detail: 'If primary OSPF route disappears, floating static takes over automatically.', samjho: 'Floating static matlab standby backup route — sirf tab chalega jab main rasta band ho!', from: 'r', to: 's', linkLabel: 'Backup Path Active', proto: 'BACKUP', tone: 'amber', size: '64 B' },
        ],
      }),
    ],
  },

  'networking-vol1-ch20': {
    chapterId: 'networking-vol1-ch20',
    scenarios: [
      buildScenario({
        id: 'net20-ospf',
        tabLabel: 'Topic 1: OSPF Hello, LSAs & SPF Dijkstra',
        isImportant: true,
        kind: 'packet',
        acronym: 'OSPF',
        fullName: 'Open Shortest Path First (Link-State Dynamic Routing)',
        osiLayer: 3,
        overview: 'OSPF routers discover neighbors via Hello packets, sync LSDB maps, and run Dijkstra SPF to compute loop-free lowest-cost paths.',
        specs: [
          { label: 'IP PROTOCOL', value: '89 (Multicast 224.0.0.5 / .6)' },
          { label: 'METRIC', value: 'Cost = Ref Bandwidth / Interface BW' },
          { label: 'AREA 0', value: 'Backbone area required' },
        ],
        steps: [
          { title: 'HELLO & ADJACENCY (FULL)', subtitle: 'Routers exchange Hello on 224.0.0.5', detail: 'Matching Area, Hello/Dead timers, and MTU brings neighbors to FULL state.', samjho: 'OSPF routers pehle 224.0.0.5 par Hello bolkar dosti (FULL adjacency) karte hain.', from: 'c', to: 'r', linkLabel: 'OSPF Hello (224.0.0.5)', proto: 'OSPF', tone: 'blue', size: '84 B' },
          { title: 'LSA FLOOD & SPF TREE', subtitle: 'All routers build identical LSDB map', detail: 'Every router calculates shortest cost path via Dijkstra SPF independently.', samjho: 'Sabke paas poore network ka same map (LSDB) hota hai, isliye OSPF kabhi loop nahi banata!', from: 'r', to: 's', linkLabel: 'LSU / SPF Cost=10', proto: 'SPF-OK', tone: 'green', size: '112 B' },
        ],
      }),
    ],
  },

  'networking-vol1-ch21': {
    chapterId: 'networking-vol1-ch21',
    scenarios: [
      buildScenario({
        id: 'net21-bgp',
        tabLabel: 'Topic 1: eBGP AS-Path & BGP Hijack Detection',
        isImportant: true,
        kind: 'packet',
        acronym: 'BGP',
        fullName: 'Border Gateway Protocol (Internet Routing & Hijacks)',
        osiLayer: 4,
        overview: 'BGP glues Autonomous Systems (AS) together over TCP 179. Without RPKI ROA validation, rogue ASNs can hijack prefixes.',
        specs: [
          { label: 'TRANSPORT', value: 'TCP Port 179' },
          { label: 'PATH ATTR', value: 'AS_PATH, Local_Pref, MED' },
          { label: 'SECURITY', value: 'RPKI (ROA) + Prefix Filters' },
        ],
        nodes: NET_SOC_NODES,
        links: [
          { from: 'atk', to: 'fw' },
          { from: 'fw', to: 'srv' },
          { from: 'fw', to: 'siem', dashed: true },
        ],
        steps: [
          { title: 'ROGUE /24 BGP HIJACK', subtitle: 'Rogue AS announces more-specific /24 prefix', detail: 'Because routers obey Longest Prefix Match, global traffic diverts to Rogue AS.', samjho: 'BGP mein koi /24 ka fake announcement kar de to LPM ki wajah se poori duniya ka traffic attacker ke paas mud sakta hai!', from: 'atk', to: 'fw', linkLabel: 'Rogue AS Announce /24', attack: true, proto: 'HIJACK', tone: 'rose', size: '92 B' },
          { title: 'RPKI INVALID DROP', subtitle: 'RPKI ROA rejects unauthorized origin ASN', detail: 'RPKI-enabled routers verify cryptographically that Origin AS is authorized and drop Invalid announcements.', samjho: 'RPKI digital passport ki tarah hai — nakli AS announcement turant reject ho jata hai!', from: 'fw', to: 'siem', linkLabel: 'RPKI Invalid -> Drop', proto: 'RPKI-OK', tone: 'teal', size: '64 B' },
        ],
      }),
    ],
  },
};
