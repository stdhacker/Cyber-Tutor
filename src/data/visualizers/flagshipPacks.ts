import type { ChapterVisualizerPack } from '../../types/visualExplorer';
import { buildScenario } from './builders';

export const FLAGSHIP_VISUAL_PACKS: Record<string, ChapterVisualizerPack> = {
  'networking-vol1-ch1': {
    chapterId: 'networking-vol1-ch1',
    scenarios: [
      buildScenario({
        id: 'net1-topologies',
        tabLabel: 'Topic 1 (1.12): Topologies + Fault Toggles',
        isImportant: true,
        matchKeywords: ['1.11', '1.12', 'topology', 'bus', 'star', 'ring', 'mesh', 'hybrid'],
        kind: 'packet',
        acronym: 'TOPOLOGIES',
        fullName: 'Bus, Star, Ring, Mesh & Hybrid — Wiring & Fault Isolation',
        osiLayer: 1,
        overview:
          'Physical topology decides whether a single cut wire stops one computer or collapses the entire floor. Test normal traffic vs hardware faults using the SIMULATE strip.',
        specs: [
          { label: 'BUS (LEGACY)', value: '1 shared coax — any cut kills ALL nodes' },
          { label: 'STAR (LAN)', value: 'Central Switch — cut hits 1 PC; Switch failure hits LAN' },
          { label: 'MESH (CORE)', value: 'Full Mesh links = n(n-1)/2; auto-reroutes on failure' },
          { label: 'HYBRID', value: 'Star at office desks + Mesh across Core Routers' },
        ],
        nodes: [
          { id: 'pc1', label: 'PC-1', sublabel: 'Desk 192.168.1.10', kind: 'client', x: 120, y: 90 },
          { id: 'pc2', label: 'PC-2', sublabel: 'Desk 192.168.1.11', kind: 'client', x: 120, y: 260 },
          { id: 'sw', label: 'Access Switch', sublabel: 'Star Center (L2)', kind: 'switch', x: 380, y: 170 },
          { id: 'r1', label: 'Core Router 1', sublabel: 'Mesh Node A', kind: 'router', x: 650, y: 90 },
          { id: 'r2', label: 'Core Router 2', sublabel: 'Mesh Node B', kind: 'router', x: 650, y: 260 },
        ],
        links: [
          { from: 'pc1', to: 'sw' },
          { from: 'pc2', to: 'sw' },
          { from: 'sw', to: 'r1', dashed: true },
          { from: 'sw', to: 'r2', dashed: true },
          { from: 'r1', to: 'r2' },
        ],
        interactiveModes: [
          {
            id: 'cut-pc1',
            label: 'Fault: Cut PC-1 Cable',
            status: 'fault',
            badge: 'STAR ISOLATES FAULT',
            summary:
              'In Star topology, cutting PC-1 cable drops ONLY PC-1. PC-2 continues forwarding through the Switch to Core Router 1 normally.',
            samjho:
              'Star topology ka sabse bada fayda: agar PC-1 ka cable chooha kaat de, to sirf PC-1 band hoga — PC-2 aur poora office bina rukawat chalta rahega!',
            highlightNodes: ['pc2', 'sw', 'r1'],
            brokenLinks: [{ from: 'pc1', to: 'sw', label: 'Cut Drop (PC-1 Down)' }],
            activeLinks: [{ from: 'pc2', to: 'sw', label: 'PC-2 Still Online!' }],
          },
          {
            id: 'switch-dead',
            label: 'Fault: Central Switch Dies',
            status: 'fault',
            badge: 'SPOF TRIGGERED',
            summary:
              'The Access Switch is the Single Point of Failure (SPOF) in a single-switch Star LAN: if it loses power, both PC-1 and PC-2 lose connectivity.',
            samjho:
              'Star mein Switch center point hai — agar center Switch kharab ya power-off ho gaya, to usse jude saare PCs disconnect ho jayenge!',
            highlightNodes: ['sw'],
            brokenLinks: [
              { from: 'pc1', to: 'sw', label: 'No Link' },
              { from: 'pc2', to: 'sw', label: 'No Link' },
            ],
          },
          {
            id: 'mesh-failover',
            label: 'Mesh Uplink Failover',
            status: 'healthy',
            badge: 'REDUNDANT REROUTE',
            summary:
              'When the Switch -> Core Router 1 fiber breaks, redundant Mesh paths instantly reroute frames via Core Router 2 -> Router 1.',
            samjho:
              'Core routers mein Mesh redundancy hoti hai — ek fiber katne par packet doosre router ke raste nikal jata hai (zero downtime).',
            highlightNodes: ['sw', 'r2', 'r1'],
            brokenLinks: [{ from: 'sw', to: 'r1', label: 'Primary Link Down' }],
            activeLinks: [
              { from: 'sw', to: 'r2', label: 'Backup Mesh Path', encrypted: true },
              { from: 'r2', to: 'r1', label: 'Core Mesh Sync', encrypted: true },
            ],
          },
        ],
        compareMatrix: {
          title: 'Topology Engineering Trade-Off Matrix',
          headers: ['Topology', '1 Cable Cut', 'Hub/Node Fails', 'Wiring Cost', 'Modern Use'],
          rows: [
            ['Bus', 'Entire LAN dies', 'Terminator/Backbone break = all down', 'Lowest', 'Obsolete (Coax)'],
            ['Ring', 'Breaks single-ring loop', 'Node down breaks ring (unless Dual)', 'Low', 'Legacy FDDI / SONET'],
            ['Star', 'Only 1 PC disconnected', 'Central Switch down = whole floor down', 'Medium', '99% Modern Office LANs'],
            ['Full Mesh', 'Zero impact (reroutes)', 'Zero impact (alternate links exist)', 'Highest n(n-1)/2', 'WAN / ISP / Data Center Core'],
            ['Hybrid', 'Isolated to branch/drop', 'Redundant core survives', 'Balanced', 'Real Enterprise Campuses'],
          ],
        },
        steps: [
          {
            title: 'STAR ACCESS DROP',
            subtitle: 'Each endpoint gets an isolated point-to-point link to Switch',
            detail: 'PC-1 sends Ethernet frames cleanly to the Switch without sharing copper signals with PC-2 (Full-Duplex, zero CSMA/CD collisions).',
            samjho: 'Har computer apni alag taar se Switch se judta hai, isliye data ek doosre se takrata nahi.',
            from: 'pc1',
            to: 'sw',
            linkLabel: 'Dedicated Star Link',
            proto: 'STAR-L2',
            tone: 'blue',
            size: '64 B',
            inspector: {
              summary: 'Dedicated Star cable eliminates shared collision domains.',
              layers: [
                { name: 'Ethernet II', bytes: 14, color: 'teal' },
                { name: 'Payload', bytes: 46, color: 'blue' },
                { name: 'FCS', bytes: 4, color: 'purple' },
              ],
              fields: [
                { layer: 'L1/L2', name: 'Port Duplex', value: '1 Gbps Full-Duplex', note: 'TX and RX never collide on modern Star Switch ports' },
                { layer: 'Design', name: 'Blast Radius', value: '1 Host per cable', note: 'Versus 100% outage in shared Bus topology' },
              ],
            },
          },
          {
            title: 'REDUNDANT MESH UPLINK',
            subtitle: 'Core switches/routers interlink multiple paths',
            detail: 'Partial/Full Mesh keeps servers reachable even if a primary core switch or fiber trunk fails.',
            samjho: 'Core network mein Mesh multiple raston ki guarantee deta hai — ek band to doosra chalu!',
            from: 'sw',
            to: 'r2',
            linkLabel: 'Mesh Redundancy',
            proto: 'MESH',
            tone: 'green',
            size: '64 B',
          },
          {
            title: 'ENTERPRISE HYBRID ARCH',
            subtitle: 'Star on access floors + Mesh in server core',
            detail: 'Cost-effective Star access switches terminate user drops while high-speed Mesh interconnects distribution & core tiers.',
            samjho: 'Asli companies mein Hybrid design hota hai: desks par sasta Star, servers par redundant Mesh!',
            from: 'r2',
            to: 'r1',
            linkLabel: 'Hybrid Core Sync',
            proto: 'HYBRID',
            tone: 'amber',
            size: '64 B',
          },
        ],
      }),

      buildScenario({
        id: 'net1-planes',
        tabLabel: 'Topic 2 (1.5): Control Plane vs Data Plane',
        isImportant: true,
        matchKeywords: ['1.5', 'control plane', 'data plane', 'infrastructure', 'rib', 'fib'],
        kind: 'packet',
        acronym: 'PLANES',
        fullName: 'Router Architecture: Control Plane (Brain) vs Data Plane (Muscle)',
        osiLayer: 3,
        overview: 'Switches & routers separate slow path-calculation software (Control Plane) from ultra-fast ASIC hardware forwarding (Data Plane).',
        specs: [
          { label: 'CONTROL PLANE', value: 'CPU builds routes (OSPF, BGP, STP, ARP)' },
          { label: 'DATA PLANE', value: 'Hardware ASIC forwards packets at line rate' },
          { label: 'MGMT PLANE', value: 'SSH, SNMP, API config (must isolate!)' },
        ],
        nodes: [
          { id: 'c', label: 'Client Host', sublabel: 'Sends Data Traffic', kind: 'client', x: 120, y: 170 },
          { id: 'cp', label: 'Control Plane (CPU)', sublabel: 'OSPF / BGP -> Builds Table', kind: 'kernel', x: 400, y: 85 },
          { id: 'dp', label: 'Data Plane (ASIC)', sublabel: 'FIB Hardware Forwarder', kind: 'router', x: 400, y: 245 },
          { id: 's', label: 'Target Server', sublabel: '203.0.113.10', kind: 'server', x: 680, y: 170 },
        ],
        links: [
          { from: 'cp', to: 'dp', dashed: true },
          { from: 'c', to: 'dp' },
          { from: 'dp', to: 's' },
        ],
        interactiveModes: [
          {
            id: 'normal-planes',
            label: 'Normal Plane Split',
            status: 'healthy',
            badge: 'RIB -> FIB SYNCED',
            summary: 'Control Plane computes routes into RIB and pushes the compiled forwarding table (FIB) down into Data Plane hardware.',
            samjho: 'Control Plane dimaag (Google Maps) hai jo rasta plan karta hai; Data Plane haath-pair hain jo bina soche fast packet aage bhejte hain!',
            highlightNodes: ['cp', 'dp', 'c', 's'],
            activeLinks: [
              { from: 'cp', to: 'dp', label: 'Program FIB Table' },
              { from: 'c', to: 'dp', label: 'Line-Rate Packet' },
              { from: 'dp', to: 's', label: 'Hardware Forward' },
            ],
          },
          {
            id: 'control-attack',
            label: 'Security: Control Plane Abuse',
            status: 'fault',
            badge: 'CPU DO S RISK',
            summary: 'If attackers flood Control Plane protocols (fake OSPF/BGP/ARP packets or SSH brute force), CPU spikes 100%, starving routing updates.',
            samjho: 'Attacker data traffic ke bajay Control Plane (CPU) par nakli route updates ya SSH floods bhejkar router ka dimaag hang karne ki koshish karta hai!',
            highlightNodes: ['cp'],
            brokenLinks: [{ from: 'cp', to: 'dp', label: 'CPU 100% Stalled!' }],
          },
        ],
        compareMatrix: {
          title: 'Control Plane vs Data Plane vs Management Plane',
          headers: ['Plane', 'Main Responsibility', 'Runs On', 'Example Protocols'],
          rows: [
            ['Control Plane', 'Calculates best paths & topology maps', 'Router/Switch CPU (Software)', 'OSPF, BGP, STP, ARP, LACP'],
            ['Data Plane', 'Forwards user frames/packets hop-by-hop', 'Hardware ASIC / TCAM (Microsec)', 'IPv4/IPv6 packets, Ethernet frames'],
            ['Management Plane', 'Admin configures, monitors, audits device', 'Mgmt VRF / OOB Interface', 'SSH, HTTPS UI, SNMPv3, Syslog'],
          ],
        },
        steps: [
          { title: 'CONTROL PLANE LEARNS TOPOLOGY', subtitle: 'CPU processes OSPF/BGP updates into RIB', detail: 'Router Control Plane exchanges topology state with peers before packets arrive and builds the best Routing Information Base (RIB).', samjho: 'Pehle Control Plane sabhi routers se puchhkar best raston ki diary (RIB) banata hai.', from: 'cp', to: 'dp', linkLabel: 'Sync RIB -> FIB Hardware', proto: 'CTRL', tone: 'amber', size: 'Route' },
          { title: 'DATA PLANE FORWARDS AT WIRE SPEED', subtitle: 'Packet hits ASIC directly — skips slow CPU!', detail: 'Incoming user packets consult hardware FIB lookup and exit within nanoseconds without disturbing CPU.', samjho: 'Asli traffic CPU ko tang nahi karta — hardware ASIC direct Data Plane se packet aage fek deta hai!', from: 'c', to: 'dp', linkLabel: 'User Packet (Fast Path)', proto: 'DATA', tone: 'blue', size: '1400 B' },
          { title: 'DELIVERED TO SERVER', subtitle: 'Deterministic low-latency forwarding', detail: 'Control Plane stays free for convergence while Data Plane handles gigabits/sec.', samjho: 'Isi separation ke wajah se ek router gigabits speed par millions packets bhej paata hai.', from: 'dp', to: 's', linkLabel: 'Exit Interface -> WAN', proto: 'FWD-OK', tone: 'green', size: '1400 B' },
        ],
      }),

      buildScenario({
        id: 'net1-models',
        tabLabel: 'Topic 3 (1.6–1.7): Client-Server vs P2P',
        matchKeywords: ['1.6', '1.7', 'client-server', 'peer-to-peer', 'p2p'],
        kind: 'packet',
        acronym: 'CS vs P2P',
        fullName: 'Client-Server Centralized Control vs Peer-to-Peer Mesh',
        osiLayer: 7,
        overview: 'Client-Server concentrates resources, logins, and backups on dedicated servers; P2P lets equal peers share files directly without a central boss.',
        specs: [
          { label: 'CLIENT-SERVER', value: 'Central Auth, Easy Backups, High Server Load' },
          { label: 'PEER-TO-PEER', value: 'No central SPOF, hard to audit/patch/secure' },
          { label: 'SECURITY RISK', value: 'Shadow P2P torrents bypass central malware checks!' },
        ],
        nodes: [
          { id: 'c', label: 'Client / Peer A', sublabel: 'Workstation 1', kind: 'client', x: 130, y: 120 },
          { id: 'p2', label: 'Peer B', sublabel: 'Workstation 2', kind: 'client', x: 130, y: 245 },
          { id: 's', label: 'Dedicated Server', sublabel: 'Auth + Database + Files', kind: 'server', x: 660, y: 170 },
        ],
        links: [
          { from: 'c', to: 's' },
          { from: 'p2', to: 's' },
          { from: 'c', to: 'p2', dashed: true },
        ],
        interactiveModes: [
          {
            id: 'cs-down',
            label: 'Client-Server Failure',
            status: 'fault',
            badge: 'CENTRAL SERVER SPOF',
            summary: 'If Dedicated Server crashes, ALL connected clients lose access until backup restores—though security & permissions are strictly enforced.',
            samjho: 'Client-Server mein Server band hua to sabka kaam ruk jayega, par security aur backups central rehte hain.',
            highlightNodes: ['s'],
            brokenLinks: [
              { from: 'c', to: 's', label: 'Auth Refused' },
              { from: 'p2', to: 's', label: 'Timeout' },
            ],
          },
          {
            id: 'p2p-direct',
            label: 'P2P Direct Swarm',
            status: 'compare',
            badge: 'DECENTRALIZED P2P',
            summary: 'Workstation 1 & 2 act as both client AND server directly—surviving even without a central host, but hard for SOC to enforce policy.',
            samjho: 'P2P mein har laptop customer bhi hai aur dukaandar bhi — central server na hone se fail nahi hota par security control mushkil hota hai.',
            highlightNodes: ['c', 'p2'],
            activeLinks: [{ from: 'c', to: 'p2', label: 'Direct Peer Chunk Swap' }],
          },
        ],
        compareMatrix: {
          title: 'Client-Server vs Peer-to-Peer Architecture',
          headers: ['Factor', 'Client–Server', 'Peer-to-Peer (P2P)'],
          rows: [
            ['Administration', 'Centralized (AD, MDM, SIEM)', 'Decentralized per machine'],
            ['Security / Audit', 'Strong access control & central logs', 'Weak visibility; risky for enterprises'],
            ['Availability Risk', 'Server is single bottleneck unless clustered', 'Peers keep working if 1 peer leaves'],
            ['Examples', 'HTTPS Web, Bank APIs, Corporate Active Directory', 'BitTorrent, LAN AirDrop/Nearby Share'],
          ],
        },
        steps: [
          { title: 'CLIENT-SERVER REQUEST', subtitle: 'Client initiates HTTPS/API query to dedicated Server', detail: 'Clients always stay receivers/requesters while powerful servers store data & authenticate identity.', samjho: 'Client hamesha service mangta hai aur Server verify karke response deta hai.', from: 'c', to: 's', linkLabel: 'Request -> Central Auth', proto: 'C/S', tone: 'blue', size: '240 B' },
          { title: 'P2P DIRECT PEER EXCHANGE', subtitle: 'Equal peers share files directly without Server', detail: 'Peer A acts as server for Peer B on one file chunk and client for another.', samjho: 'P2P mein dono laptops aapas mein directly data baant sakte hain — zero central server.', from: 'c', to: 'p2', linkLabel: 'Direct Peer Exchange', proto: 'P2P', tone: 'amber', size: '512 B' },
        ],
      }),

      buildScenario({
        id: 'net1-scope',
        tabLabel: 'Topic 4 (1.8): PAN -> LAN -> CAN -> MAN -> WAN',
        matchKeywords: ['1.8', 'scope', 'pan', 'lan', 'wlan', 'can', 'man', 'wan'],
        kind: 'packet',
        acronym: 'NET SCOPE',
        fullName: 'Geographic Scale: PAN (10m) to Global WAN',
        osiLayer: 3,
        overview: 'Networks scale outward by geography, ownership, and WAN carrier lines—moving from Bluetooth PAN to office LAN, university CAN, city MAN, and global WAN.',
        specs: [
          { label: 'PAN / LAN', value: 'Bluetooth (10m) -> Single Building (~100m)' },
          { label: 'CAN / MAN', value: 'Multi-Building Campus -> Entire City' },
          { label: 'WAN', value: 'Crosses Cities/Countries over ISP/MPLS/Subsea' },
        ],
        compareMatrix: {
          title: 'Network Geographic Scopes Compared',
          headers: ['Scope', 'Coverage', 'Ownership', 'Typical Technologies'],
          rows: [
            ['PAN', '~1–10 meters (Person)', 'Individual user', 'Bluetooth, USB, NFC'],
            ['LAN / WLAN', 'Single home / office floor', 'Private owner / IT', 'Ethernet Switch, Wi-Fi AP (802.11)'],
            ['CAN', 'Multi-building Campus / Hospital', 'Enterprise / University', 'Fiber backbone between building switches'],
            ['MAN', 'Entire City / Metro area', 'Metro Fiber ISP / City Gov', 'Metro Ethernet, Dark Fiber Rings'],
            ['WAN', 'Countries / Continents (Internet)', 'Tier-1 ISPs / Submarine cables', 'BGP, MPLS, SD-WAN, Satellite'],
          ],
        },
        steps: [
          { title: 'PAN & OFFICE LAN', subtitle: 'Device joins local switch/Wi-Fi inside building', detail: 'High speed (1–10 Gbps) with <1ms latency under complete local IT control.', samjho: 'Aapka smartwatch (PAN) aur office Wi-Fi/Switch (LAN) ek hi room/building ke andar super fast chalte hain.', from: 'c', to: 'r', linkLabel: 'LAN Ethernet (<1ms)', proto: 'LAN', tone: 'blue', size: '64 B' },
          { title: 'CAN -> MAN -> GLOBAL WAN', subtitle: 'Crosses campus fiber into ISP BGP carrier', detail: 'WAN connects branch offices across cities/countries using leased carrier circuits or encrypted SD-WAN overlays.', samjho: 'Building se bahar nikalte hi ISP/Carrier lines (MAN/WAN) packet ko doosre shahar ya desh tak pahunchati hain.', from: 'r', to: 's', linkLabel: 'ISP Fiber -> Global WAN', proto: 'WAN', tone: 'green', size: '64 B' },
        ],
      }),

      buildScenario({
        id: 'net1-trust-zones',
        tabLabel: 'Topic 5 (1.9–1.10): Internet, Intranet, Extranet & NAT',
        matchKeywords: ['1.9', '1.10', 'internet', 'intranet', 'extranet', 'private', 'public', 'rfc 1918'],
        kind: 'packet',
        acronym: 'TRUST ZONES',
        fullName: 'Public Internet vs Private Intranet vs Partner Extranet DMZ',
        osiLayer: 3,
        overview: 'Organizations never expose internal Intranets directly on the public Internet—they isolate Private RFC 1918 IPs behind NAT/Firewall and carve out an Extranet DMZ for external partners.',
        specs: [
          { label: 'RFC 1918 PRIVATE', value: '10.0.0.0/8 | 172.16.0.0/12 | 192.168.0.0/16' },
          { label: 'INTRANET', value: 'Employees only (HR portal, Jira, Internal DB)' },
          { label: 'EXTRANET', value: 'Authenticated external suppliers/vendors (DMZ)' },
        ],
        nodes: [
          { id: 'c', label: 'Employee Laptop', sublabel: 'Intranet 10.10.1.5', kind: 'client', x: 110, y: 170 },
          { id: 'fw', label: 'Perimeter FW + NAT', sublabel: 'Zone Policy Enforcer', kind: 'firewall', x: 380, y: 170 },
          { id: 'dmz', label: 'Extranet Portal', sublabel: 'Partner DMZ 172.16.50.8', kind: 'dns', x: 380, y: 55 },
          { id: 's', label: 'Public Internet', sublabel: 'Untrusted WAN 203.0.113.10', kind: 'cloud', x: 670, y: 170 },
        ],
        links: [
          { from: 'c', to: 'fw' },
          { from: 'fw', to: 'dmz', dashed: true },
          { from: 'fw', to: 's' },
        ],
        interactiveModes: [
          {
            id: 'intranet-only',
            label: 'Internal Intranet (Private)',
            status: 'healthy',
            badge: 'RFC 1918 ISOLATED',
            summary: 'Private IPs (10.x / 172.16-31.x / 192.168.x) are NOT routable on the public Internet—employees stay invisible unless crossing NAT.',
            samjho: 'Intranet company ke andar ka private network hai (10.x / 192.168.x IP) jise bahar ka internet directly dekh nahi sakta!',
            highlightNodes: ['c', 'fw'],
            activeLinks: [{ from: 'c', to: 'fw', label: 'Private Internal Only' }],
          },
          {
            id: 'extranet-dmz',
            label: 'Partner Extranet DMZ',
            status: 'compare',
            badge: 'CONTROLLED PARTNER ACCESS',
            summary: 'External supplier reaches ONLY the isolated Extranet server in the DMZ over HTTPS/VPN—never touching internal Intranet DBs.',
            samjho: 'Extranet matlab guest/supplier ke liye alag baithak (DMZ) banana — taaki vendor portal dekh sake par ghar ke andar (Intranet) na ghus sake!',
            highlightNodes: ['s', 'fw', 'dmz'],
            activeLinks: [
              { from: 's', to: 'fw', label: 'Partner VPN/HTTPS', encrypted: true },
              { from: 'fw', to: 'dmz', label: 'Allow to DMZ Only', encrypted: true },
            ],
          },
        ],
        steps: [
          { title: 'RFC 1918 PRIVATE ADDRESSING', subtitle: 'Intranet hosts use non-routable internal IPs', detail: '10.0.0.0/8, 172.16.0.0/12, and 192.168.0.0/16 keep internal endpoints unreachable directly from WAN.', samjho: 'Ghar/office ke sabhi devices par Private IP chalti hai jo seedha Internet par route nahi hoti.', from: 'c', to: 'fw', linkLabel: 'Src: 10.10.1.5 -> FW', proto: 'INTRANET', tone: 'blue', size: '64 B' },
          { title: 'EXTRANET VS INTERNET NAT', subtitle: 'Firewall applies NAT for outbound WAN & strict ACLs for Extranet', detail: 'Partners terminate inside the DMZ zone while outbound employees receive NAT/PAT translation.', samjho: 'Firewall check karta hai ki traffic Intranet mein rahe, DMZ Extranet jaye, ya NAT lagakar bahar Internet par nikle.', from: 'fw', to: 's', linkLabel: 'NAT Out / DMZ Enforce', proto: 'NAT-FW', tone: 'green', size: '64 B' },
        ],
      }),

      buildScenario({
        id: 'net1-devices',
        tabLabel: 'Topic 6 (1.13): Hub vs Switch vs Router vs Firewall',
        matchKeywords: ['1.13', 'devices', 'hub', 'switch', 'router', 'firewall', 'modem'],
        kind: 'packet',
        acronym: 'DEVICES',
        fullName: 'How Core Devices Differ by Layer, Decisions & Security',
        osiLayer: 2,
        overview: 'Not all boxes with Ethernet ports behave the same: Hubs blindly repeat signals everywhere, Switches target MACs, Routers connect subnets by IP, and Firewalls enforce security policy.',
        specs: [
          { label: 'HUB (L1)', value: 'Dumb electrical repeater — broadcasts every frame everywhere!' },
          { label: 'SWITCH (L2)', value: 'Reads Dst MAC -> sends strictly to target port' },
          { label: 'ROUTER (L3)', value: 'Connects different IP subnets (stops L2 broadcast!)' },
        ],
        nodes: [
          { id: 'c', label: 'PC-1', sublabel: '192.168.1.10', kind: 'client', x: 110, y: 170 },
          { id: 'sw', label: 'L2 Switch', sublabel: 'MAC Table Forward', kind: 'switch', x: 310, y: 170 },
          { id: 'fw', label: 'Firewall / Router', sublabel: 'IP + Policy Check', kind: 'firewall', x: 510, y: 170 },
          { id: 's', label: 'Remote Server', sublabel: '10.50.0.20', kind: 'server', x: 700, y: 170 },
        ],
        links: [
          { from: 'c', to: 'sw' },
          { from: 'sw', to: 'fw' },
          { from: 'fw', to: 's' },
        ],
        interactiveModes: [
          {
            id: 'hub-sniff',
            label: 'Compare: Hub vs Switch',
            status: 'compare',
            badge: 'HUB = PASSIVE SNIFF RISK',
            summary: 'If you replace the L2 Switch with a legacy Hub, every frame floods ALL ports so anyone plugged in can sniff neighbor traffic.',
            samjho: 'Hub loudspeaker jaisa hai (sabko sunai dega — sniffer maze karega!). Switch phone operator jaisa hai jo sirf sahi port par frame bhejta hai.',
            highlightNodes: ['c', 'sw'],
            activeLinks: [{ from: 'c', to: 'sw', label: 'Switch Isolates Port vs Hub Floods', attack: true }],
          },
          {
            id: 'fw-deny',
            label: 'Firewall Policy Block',
            status: 'fault',
            badge: 'PORT 23 TELNET DROPPED',
            summary: 'Switch & Router know HOW to reach 10.50.0.20, but the Firewall inspects Port 23 (Telnet) and drops it per security rules.',
            samjho: 'Router rasta batata hai, aur Firewall gatekeeper hai — bina permission ke dangerous port par packet aage nahi jaane deta!',
            highlightNodes: ['fw'],
            brokenLinks: [{ from: 'fw', to: 's', label: 'Blocked Port 23 (ACL Deny)' }],
          },
        ],
        compareMatrix: {
          title: 'Core Network Devices Side-by-Side',
          headers: ['Device', 'Layer', 'Reads Address', 'Broadcasts?', 'Primary Job'],
          rows: [
            ['Hub', 'L1', 'None (Raw bits)', 'Forwards ALL traffic everywhere', 'Obsolete repeater'],
            ['Switch', 'L2', 'MAC Address', 'Broadcasts stay inside VLAN', 'Connects hosts inside 1 LAN'],
            ['Router', 'L3', 'IP Address', 'STOPS broadcasts between subnets', 'Routes packets between networks'],
            ['Firewall', 'L3–L7', 'IP + Port + State + App', 'Drops denied traffic', 'Enforces security & NAT'],
          ],
        },
        steps: [
          { title: 'L2 SWITCH LOOKUP (MAC)', subtitle: 'Forwards locally by Destination MAC inside same subnet', detail: 'Switch isolates collisions per port and forwards frames strictly out the target MAC port.', samjho: 'Switch apni MAC table dekh kar frame seedha Gateway Router ke port par bhejta hai.', from: 'c', to: 'sw', linkLabel: 'L2 Unicast -> MAC Port', proto: 'SWITCH', tone: 'teal', size: '64 B' },
          { title: 'L3 ROUTER + FIREWALL POLICY', subtitle: 'Crosses subnet boundary only if ACL/State permits', detail: 'Firewall verifies 5-tuple policy, decrements TTL, rewrites L2 MACs, and forwards to 10.50.0.20.', samjho: 'Firewall check karta hai ki kya ye traffic allowed hai, aur Router naya rasta chunkar aage bhejta hai.', from: 'sw', to: 'fw', linkLabel: 'Inspect Policy -> Forward', proto: 'FW-L3', tone: 'green', size: '64 B' },
        ],
      }),

      buildScenario({
        id: 'net1-cia-triad',
        tabLabel: 'Topic 7 (1.17): CIA Triad Security Attacks',
        isImportant: true,
        matchKeywords: ['1.17', 'cia', 'confidentiality', 'integrity', 'availability', 'triad'],
        kind: 'packet',
        acronym: 'CIA TRIAD',
        fullName: 'Confidentiality, Integrity & Availability Under Real Attacks',
        osiLayer: 7,
        overview: 'Every cyber defense maps to Confidentiality (encryption vs sniffing), Integrity (hashes/MACs vs tampering), and Availability (redundancy vs DDoS).',
        specs: [
          { label: 'CONFIDENTIALITY', value: 'TLS / SSH / Encryption stops wire sniffing' },
          { label: 'INTEGRITY', value: 'HMAC / SHA-256 / TLS AEAD catches tampering' },
          { label: 'AVAILABILITY', value: 'Redundant Mesh + DDoS scrubbing keeps service live' },
        ],
        nodes: [
          { id: 'c', label: 'Sender', sublabel: '192.168.1.10', kind: 'client', x: 120, y: 170 },
          { id: 'atk', label: 'MitM / Attacker', sublabel: 'Sniff / Modify / Flood', kind: 'attacker', x: 400, y: 80 },
          { id: 'fw', label: 'Crypto / DDoS Shield', sublabel: 'TLS + Hash + Mesh', kind: 'firewall', x: 400, y: 230 },
          { id: 's', label: 'Server', sublabel: '203.0.113.10', kind: 'server', x: 680, y: 170 },
        ],
        links: [
          { from: 'c', to: 'fw' },
          { from: 'fw', to: 's' },
          { from: 'atk', to: 'fw', dashed: true },
        ],
        interactiveModes: [
          {
            id: 'cia-c',
            label: 'Break C: Cleartext Sniff',
            status: 'fault',
            badge: 'CONFIDENTIALITY LOST',
            summary: 'Over HTTP/Telnet, MitM attacker passively reads passwords in plaintext. TLS encryption restores Confidentiality.',
            samjho: 'Confidentiality matlab secret chhupa rahe: agar bina HTTPS ke password bheja to beech ka hacker padh lega!',
            highlightNodes: ['atk', 'c'],
            activeLinks: [{ from: 'atk', to: 'fw', label: 'Reads Plaintext Secrets!', attack: true }],
          },
          {
            id: 'cia-i',
            label: 'Break I: Packet Tamper',
            status: 'fault',
            badge: 'INTEGRITY VIOLATED',
            summary: 'Attacker alters "Transfer ₹500" to "Transfer ₹50000" in flight. Cryptographic MAC/AEAD tags detect 1-bit changes instantly.',
            samjho: 'Integrity matlab raaste mein data badla na jaye — agar 1 rupee ko 1000 kar diya to TLS/HMAC turant pakad kar drop karta hai!',
            highlightNodes: ['atk', 'fw'],
            brokenLinks: [{ from: 'fw', to: 's', label: 'Tag Mismatch -> Drop!' }],
          },
          {
            id: 'cia-a',
            label: 'Break A: DDoS Outage',
            status: 'fault',
            badge: 'AVAILABILITY DOWN',
            summary: 'Traffic flood overwhelms server CPU/bandwidth so real users time out. Redundancy, rate-limits & WAF restore Availability.',
            samjho: 'Availability matlab jarurat par website/network chalta mile — DDoS flood website ko band karne ki koshish karta hai!',
            highlightNodes: ['atk', 's'],
            brokenLinks: [{ from: 'fw', to: 's', label: 'Server Sinks Under Flood' }],
          },
        ],
        steps: [
          { title: 'CONFIDENTIALITY + INTEGRITY (TLS)', subtitle: 'AES-GCM encrypts bytes & computes tamper-proof auth tag', detail: 'Passive wire sniffers see only random ciphertext; active bit-flippers fail AEAD integrity check.', samjho: 'HTTPS/TLS ek saath C aur I dono bachata hai: koi padh nahi sakta aur koi chupke se badal nahi sakta!', from: 'c', to: 'fw', linkLabel: '🔒 TLS AES-GCM (C + I)', encrypted: true, proto: 'TLS-CI', tone: 'teal', size: '320 B' },
          { title: 'AVAILABILITY (DDoS MITIGATION)', subtitle: 'Rate-limiting & failover keep service responsive', detail: 'Defense scrubs malformed floods so legitimate clients reach the application cleanly.', samjho: 'Redundant links aur rate-limit Availability ko bachate hain taaki real users kabhi block na hon.', from: 'fw', to: 's', linkLabel: 'Clean Legit Traffic (A)', proto: 'AVAIL', tone: 'green', size: '320 B' },
        ],
      }),

      buildScenario({
        id: 'net1-mixed-journey',
        tabLabel: 'Mixed: All Ch 1 Concepts End-to-End',
        isMixed: true,
        isImportant: true,
        kind: 'packet',
        acronym: 'MIXED CH 1',
        fullName: 'Complete Enterprise Path: Star -> Plane Split -> Extranet -> CIA',
        osiLayer: 1,
        overview: 'Unifies every Chapter 1 foundation in one live sequence: Star desk drop, Control vs Data plane split, Client-Server over WAN, Private/Public boundary, and CIA Triad defense.',
        specs: [
          { label: 'TOPOLOGY', value: 'Star Access -> Mesh Core' },
          { label: 'PLANES', value: 'Control computes RIB; Data forwards fast' },
          { label: 'ZONE', value: 'Intranet Private -> Firewall -> Server' },
          { label: 'GOALS', value: 'Confidentiality + Integrity + Availability' },
        ],
        steps: [
          { title: 'CONTROL PLANE ROUTE BUILD', subtitle: 'Router builds forwarding table before traffic arrives', detail: 'Control Plane computes shortest healthy path across core Mesh routers into the FIB.', samjho: 'Control Plane pehle se mesh links par best rasta calculate karke ready rakhta hai.', from: 'c', to: 'r', linkLabel: 'Control Plane -> RIB/FIB', proto: 'CTRL', tone: 'amber', size: '68 B' },
          { title: 'CLIENT REQUEST CROSSES STAR + FW', subtitle: 'Client-Server request exits Private LAN cleanly', detail: 'Frame crosses Star Switch into Perimeter Firewall/Router (NAT + Data Plane wire-speed forward).', samjho: 'Laptop Star switch se hote hue Firewall NAT paar karke bahar WAN server ki taraf badhta hai.', from: 'c', to: 's', linkLabel: 'Data Plane -> WAN Request', proto: 'DATA', tone: 'blue', size: '128 B' },
          { title: 'PROTECTED REPLY (CIA VERIFIED)', subtitle: 'Encrypted, tamper-checked reply reaches endpoint reliably', detail: 'Confidentaility & Integrity enforced by TLS while Mesh redundancy ensures high Availability.', samjho: 'Server surakshit encrypted jawab wapas bhejta hai — Confidentiality, Integrity aur Availability teeno pass!', from: 's', to: 'c', linkLabel: '🔒 Reply (CIA Verified)', encrypted: true, proto: 'CIA-OK', tone: 'green', size: '512 B' },
        ],
      }),
    ],
  },

  'networking-vol1-ch15': {
    chapterId: 'networking-vol1-ch15',
    scenarios: [
      {
        id: 'tcp-3way-normal',
        tabLabel: 'Topic 1 (15.4): 3-Way Handshake + Drop Faults',
        isImportant: true,
        matchKeywords: ['15.1', '15.2', '15.3', '15.4', 'handshake', 'syn', 'syn-ack', 'header', 'isn'],
        kind: 'packet',
        acronym: 'TCP',
        fullName: 'TCP 3-Way Handshake (SYN / SYN-ACK / ACK) & Retransmit Faults',
        osiLayer: 4,
        overview:
          'Before any HTTP or SSH byte travels, TCP synchronizes Sequence Numbers between Client and Server in 3 steps. Simulate SYN drop or Closed Port RST below!',
        specs: [
          { label: 'LAYER', value: 'Transport (Layer 4)' },
          { label: 'FLAGS', value: 'SYN, SYN-ACK, ACK, FIN, RST, PSH, URG' },
          { label: 'HEADER SIZE', value: '20 Bytes (min) -> up to 60B with Options' },
          { label: 'KEY TIMERS', value: 'SYN_SENT -> SYN_RECV -> ESTABLISHED' },
        ],
        interactiveModes: [
          {
            id: 'tcp-fw-drop',
            label: 'Fault: Firewall Silently Drops SYN',
            status: 'fault',
            badge: 'SYN TIMEOUT (127s)',
            summary: 'Firewall silently drops Client SYN without replying. Client stays stuck in `SYN_SENT` retransmitting SYNs with exponential backoff.',
            samjho: 'Firewall agar packet chupchaap DROP kare to Client wait karta rehta hai ("Connection Timed Out") aur baar-baar SYN bhejta hai.',
            highlightNodes: ['client', 'router'],
            brokenLinks: [{ from: 'router', to: 'server', label: 'Firewall Silent Drop' }],
            activeLinks: [{ from: 'client', to: 'router', label: 'Retrying SYN...' }],
          },
          {
            id: 'tcp-port-closed',
            label: 'Fault: Port Closed (RST Reply)',
            status: 'compare',
            badge: 'INSTANT RST (CONNECTION REFUSED)',
            summary: 'Packet reached Server cleanly, but nothing listens on Port 443. Kernel instantly replies `[RST, ACK]` ("Connection Refused").',
            samjho: 'RST turant aane ka matlab rasta/firewall OK hai — bas Server par wo service/port band padi hai! (Nmap scan mein Closed dikhata hai)',
            highlightNodes: ['server', 'client'],
            activeLinks: [{ from: 'server', to: 'client', label: '[RST, ACK] Port Closed!', attack: true }],
          },
        ],
        colorKey: [
          { label: 'Client SYN/ACK', tone: 'amber' },
          { label: 'Server SYN-ACK', tone: 'green' },
          { label: 'Attack (SYN Flood)', tone: 'rose' },
        ],
        nodes: [
          { id: 'client', label: 'Client', sublabel: '192.168.1.10:52344', kind: 'client', x: 130, y: 170 },
          { id: 'router', label: 'Gateway Router', sublabel: 'NAT / Firewall', kind: 'firewall', x: 400, y: 170 },
          { id: 'server', label: 'Web Server', sublabel: '203.0.113.10:443', kind: 'server', x: 670, y: 170 },
        ],
        links: [
          { from: 'client', to: 'router' },
          { from: 'router', to: 'server' },
        ],
        steps: [
          {
            stepNo: 1,
            title: 'SYN (CLIENT -> SERVER)',
            subtitle: 'Client proposes Initial Sequence Number (ISN)',
            detail:
              'Client transitions from CLOSED to SYN_SENT and sends a TCP segment with SYN=1 and random Seq=1000.',
            samjho:
              'Phone call jaisa hai: Client bolta hai "Hello, main 1000 number se ginti shuru kar raha hoon — sunai de raha hai?"',
            highlightNodes: ['client', 'router', 'server'],
            activeLink: { from: 'client', to: 'server', label: 'SYN (Seq=1000)' },
            callout: {
              badge: 'SYN',
              route: 'CLIENT -> SERVER',
              summary: 'Flags: [SYN] • Seq=1000 • Win=65535',
            },
            activeRowNo: 1,
          },
          {
            stepNo: 2,
            title: 'SYN-ACK (SERVER -> CLIENT)',
            subtitle: 'Server acknowledges Client ISN and sends its own ISN',
            detail:
              'Server enters SYN_RECEIVED, sets Ack=1001 (1000+1), and picks its own random Seq=5000.',
            samjho:
              'Server jawab deta hai: "Haan 1000 sun liya (ab 1001 bhejna!), aur meri ginti 5000 se start hai!"',
            highlightNodes: ['server', 'router', 'client'],
            activeLink: { from: 'server', to: 'client', label: 'SYN-ACK (Ack=1001)' },
            callout: {
              badge: 'SYN-ACK',
              route: 'SERVER -> CLIENT',
              summary: 'Flags: [SYN, ACK] • Seq=5000 Ack=1001',
            },
            activeRowNo: 2,
          },
          {
            stepNo: 3,
            title: 'ACK -> ESTABLISHED',
            subtitle: 'Connection enters ESTABLISHED state',
            detail:
              'Client confirms Server Seq by sending ACK=5001. Both sockets enter ESTABLISHED and application data can flow.',
            samjho:
              'Client bolta hai "Done! 5001 ready!" — ab dono taraf line pakki (ESTABLISHED) ho gayi, data bhej sakte hain.',
            highlightNodes: ['client', 'server'],
            activeLink: { from: 'client', to: 'server', label: 'ACK (Ack=5001)' },
            activeRowNo: 3,
          },
        ],
        traceRows: [
          {
            no: 1,
            time: '0.000s',
            source: '192.168.1.10',
            destination: '203.0.113.10',
            protocol: 'TCP',
            tone: 'amber',
            info: '52344 -> 443 [SYN] Seq=1000 Win=65535 MSS=1460',
            size: '66 B',
            inspector: {
              summary: 'Initial SYN packet opens TCP state and negotiates MSS & Window Scale.',
              layers: [
                { name: 'Ethernet II', bytes: 14, color: 'teal' },
                { name: 'IPv4', bytes: 20, color: 'blue' },
                { name: 'TCP', bytes: 32, color: 'green' },
              ],
              fields: [
                { layer: 'TCP', name: 'Src -> Dst Port', value: '52344 -> 443', note: 'Ephemeral client port to HTTPS server port', isExample: true },
                { layer: 'TCP', name: 'Flags', value: '0x002 (SYN)', note: 'Synchronize sequence numbers bit set' },
                { layer: 'TCP', name: 'Seq / Ack', value: 'Seq=1000 / Ack=0', note: 'Random ISN prevents sequence prediction hijacking' },
              ],
              hexDump: [
                '0000  00 00 5e 00 53 01 00 50  56 c0 00 08 08 00 45 00  ..^.S..PV.....E.',
                '0010  00 34 1a 2b 40 00 40 06  a1 b2 c0 a8 01 0a cb 00  .4.+@.@.........',
                '0020  71 0a cc 78 01 bb 00 00  03 e8 00 00 00 00 80 02  q..x............',
              ],
            },
          },
          {
            no: 2,
            time: '0.018s',
            source: '203.0.113.10',
            destination: '192.168.1.10',
            protocol: 'TCP',
            tone: 'green',
            info: '443 -> 52344 [SYN, ACK] Seq=5000 Ack=1001 Win=64240',
            size: '66 B',
          },
          {
            no: 3,
            time: '0.035s',
            source: '192.168.1.10',
            destination: '203.0.113.10',
            protocol: 'TCP',
            tone: 'amber',
            info: '52344 -> 443 [ACK] Seq=1001 Ack=5001',
            size: '54 B',
          },
        ],
      },
      {
        id: 'tcp-syn-flood',
        tabLabel: 'Topic 2: SYN Flood Attack vs SYN Cookies',
        isImportant: true,
        kind: 'packet',
        acronym: 'SYN FLOOD',
        fullName: 'Half-Open Connection Exhaustion (DoS)',
        osiLayer: 4,
        overview:
          'Attacker floods spoofed SYN packets and never sends the final ACK, filling the server SYN backlog until real users cannot connect.',
        specs: [
          { label: 'ATTACK TYPE', value: 'Layer 4 DoS (Half-Open)' },
          { label: 'TARGET', value: 'Server SYN_RECV Backlog Queue' },
          { label: 'DEFENSE', value: 'SYN Cookies (tcp_syncookies=1)' },
          { label: 'DETECTION', value: 'High SYN_RECV count in ss -tan' },
        ],
        colorKey: [
          { label: 'Spoofed SYN', tone: 'rose' },
          { label: 'SYN-ACK Lost', tone: 'amber' },
          { label: 'SYN Cookie Defense', tone: 'teal' },
        ],
        nodes: [
          { id: 'atk', label: 'Attacker Bot', sublabel: 'Spoofed Src IPs', kind: 'attacker', x: 130, y: 110 },
          { id: 'fw', label: 'Firewall / SYN Proxy', sublabel: 'SYN Cookies', kind: 'firewall', x: 400, y: 170 },
          { id: 'srv', label: 'Target Server', sublabel: 'Backlog Queue', kind: 'server', x: 670, y: 170 },
          { id: 'legit', label: 'Real User', sublabel: '192.168.1.10', kind: 'client', x: 130, y: 255 },
        ],
        links: [
          { from: 'atk', to: 'fw', dashed: true },
          { from: 'fw', to: 'srv' },
          { from: 'legit', to: 'fw' },
        ],
        steps: [
          {
            stepNo: 1,
            title: 'SPOOFED SYN BURST',
            subtitle: 'Thousands of SYN packets with fake source IPs',
            detail:
              'Attacker sends rapid SYNs with forged IPs so Server allocates memory for half-open TCB entries.',
            samjho:
              'Jaise koi restaurant mein 500 nakli table booking kar de aur kabhi khana khane na aaye — asli customers bahar khade reh jayenge!',
            highlightNodes: ['atk', 'fw', 'srv'],
            activeLink: { from: 'atk', to: 'srv', label: '10,000x Spoofed SYN', attack: true },
            activeRowNo: 1,
          },
          {
            stepNo: 2,
            title: 'BACKLOG EXHAUSTION',
            subtitle: 'SYN-ACK goes to fake IPs, final ACK never arrives',
            detail:
              'Server holds sockets in SYN_RECV state waiting for ACKs that never return, dropping legitimate users.',
            samjho:
              'Server SYN_RECV queue full ho jati hai aur real user ka connection drop hone lagta hai.',
            highlightNodes: ['srv', 'legit'],
            activeLink: { from: 'legit', to: 'fw', label: 'Real User Blocked', attack: true },
            activeRowNo: 2,
          },
          {
            stepNo: 3,
            title: 'SYN COOKIES MITIGATION',
            subtitle: 'Stateless ISN hash protects memory',
            detail:
              'With SYN Cookies enabled, server stores NO state on SYN; it encodes a cryptographic cookie inside SYN-ACK Seq and allocates memory only when valid ACK returns.',
            samjho:
              'SYN Cookie matlab server token slip de deta hai par seat tabhi book karta hai jab customer wapas token dikhaye — zero memory waste!',
            highlightNodes: ['fw', 'srv', 'legit'],
            activeLink: { from: 'legit', to: 'srv', label: 'SYN Cookie Verified', encrypted: true },
            activeRowNo: 3,
          },
        ],
        traceRows: [
          { no: 1, time: '0.000s', source: '198.51.100.77', destination: '203.0.113.10', protocol: 'SYN-FLOOD', tone: 'rose', info: 'Spoofed [SYN] burst (no final ACK)', size: '60 B' },
          { no: 2, time: '0.008s', source: '203.0.113.10', destination: '192.168.1.10', protocol: 'DROP', tone: 'amber', info: 'SYN backlog 100% full — legit SYN dropped', size: '0 B' },
          { no: 3, time: '0.015s', source: 'SYN-Proxy', destination: '203.0.113.10', protocol: 'COOKIE-OK', tone: 'teal', info: 'Stateless SYN-Cookie validated -> ESTABLISHED', size: '60 B' },
        ],
      },
      {
        id: 'tcp-mixed-lifecycle',
        tabLabel: 'Mixed: Full TCP Lifecycle + Triage',
        isMixed: true,
        isImportant: true,
        kind: 'packet',
        acronym: 'TCP FULL',
        fullName: 'Complete TCP Lifecycle (Handshake -> Data -> FIN/RST + SOC Triage)',
        osiLayer: 4,
        overview:
          'End-to-end TCP session combining 3-way handshake, data transfer, graceful 4-way FIN teardown, and abrupt RST detection.',
        specs: [
          { label: 'OPEN', value: 'SYN -> SYN-ACK -> ACK' },
          { label: 'CLOSE (CLEAN)', value: 'FIN-ACK <-> FIN-ACK' },
          { label: 'CLOSE (ABORT)', value: 'RST (Port closed / IPS reset)' },
          { label: 'SOC CHECK', value: 'ss -tanp / tcpdump tcp[13]' },
        ],
        colorKey: [
          { label: 'Handshake', tone: 'amber' },
          { label: 'Data Segment', tone: 'blue' },
          { label: 'Teardown (FIN)', tone: 'purple' },
        ],
        nodes: [
          { id: 'c', label: 'Client', sublabel: 'SYN_SENT -> ESTAB', kind: 'client', x: 140, y: 170 },
          { id: 's', label: 'Server', sublabel: 'LISTEN -> ESTAB', kind: 'server', x: 660, y: 170 },
        ],
        links: [{ from: 'c', to: 's' }],
        steps: [
          {
            stepNo: 1,
            title: '3-WAY HANDSHAKE',
            subtitle: 'SYN -> SYN-ACK -> ACK establishes session',
            detail: 'Client and Server synchronize ISNs and enter ESTABLISHED.',
            samjho: 'Pehle 3 packets mein handshake pakka hota hai.',
            highlightNodes: ['c', 's'],
            activeLink: { from: 'c', to: 's', label: 'SYN / SYN-ACK / ACK' },
            activeRowNo: 1,
          },
          {
            stepNo: 2,
            title: 'RELIABLE DATA + ACK',
            subtitle: 'Segmented bytes tracked by Seq/Ack',
            detail: 'Application bytes transfer with cumulative acknowledgements.',
            samjho: 'Data packets Seq/Ack numbers se bina loss ke pahunchte hain.',
            highlightNodes: ['c', 's'],
            activeLink: { from: 'c', to: 's', label: 'PSH-ACK (Data 512B)' },
            activeRowNo: 2,
          },
          {
            stepNo: 3,
            title: 'GRACEFUL FIN TEARDOWN',
            subtitle: 'Both sides close cleanly with FIN-ACK',
            detail: 'Client sends FIN, Server ACKs and sends its own FIN, Client enters TIME_WAIT.',
            samjho: 'Kaam khatam hone par dono taraf politely "Bye" (FIN) bolkar socket band karte hain.',
            highlightNodes: ['c', 's'],
            activeLink: { from: 's', to: 'c', label: 'FIN-ACK -> TIME_WAIT' },
            activeRowNo: 3,
          },
        ],
        traceRows: [
          { no: 1, time: '0.000s', source: 'Client', destination: 'Server', protocol: 'TCP', tone: 'amber', info: '3-Way Handshake complete -> ESTABLISHED', size: '186 B' },
          { no: 2, time: '0.042s', source: 'Client', destination: 'Server', protocol: 'DATA', tone: 'blue', info: '[PSH, ACK] Len=512 -> Server Ack=1513', size: '566 B' },
          { no: 3, time: '0.095s', source: 'Server', destination: 'Client', protocol: 'FIN', tone: 'purple', info: '[FIN, ACK] Graceful close -> TIME_WAIT', size: '54 B' },
        ],
      },
    ],
  },

  'windows-part1-ch9': {
    chapterId: 'windows-part1-ch9',
    scenarios: [
      {
        id: 'win-kerberos-normal',
        tabLabel: 'Topic 1: Kerberos Ticket Flow (AS / TGS)',
        isImportant: true,
        kind: 'system',
        acronym: 'KERBEROS',
        fullName: 'Active Directory Kerberos Authentication (Port 88)',
        layerBadge: 'WINDOWS AD • AUTH',
        overview:
          'Ticket-based SSO authentication in Active Directory. Passwords never travel over the wire to application servers.',
        specs: [
          { label: 'PORT', value: 'TCP/UDP 88 (KDC)' },
          { label: 'TICKETS', value: 'TGT (4768) & TGS (4769)' },
          { label: 'CLOCK SKEW', value: 'Max 5 minutes tolerance' },
          { label: 'EVENT IDS', value: '4768, 4769, 4624 (Logon)' },
        ],
        colorKey: [
          { label: 'AS-REQ / TGT', tone: 'blue' },
          { label: 'TGS-REQ / ST', tone: 'teal' },
          { label: 'Service Logon', tone: 'green' },
        ],
        nodes: [
          { id: 'ws', label: 'Workstation', sublabel: 'User: nitesh', kind: 'client', x: 120, y: 170 },
          { id: 'kdc', label: 'Domain Controller', sublabel: 'KDC (Port 88)', kind: 'server', x: 400, y: 110 },
          { id: 'fs', label: 'File Server', sublabel: 'cifs/files01', kind: 'disk', x: 670, y: 170 },
        ],
        links: [
          { from: 'ws', to: 'kdc' },
          { from: 'ws', to: 'fs' },
        ],
        steps: [
          {
            stepNo: 1,
            title: 'AS-REQ / AS-REP (TGT)',
            subtitle: 'User gets Ticket Granting Ticket from KDC',
            detail:
              'Workstation sends timestamp encrypted with user NTLM/AES hash. KDC verifies and issues encrypted TGT (Event ID 4768).',
            samjho:
              'Mela mein entry pass (TGT) lene jaisa hai — ek baar ID dikhao, KDC aapko main Wristband (TGT) de dega!',
            highlightNodes: ['ws', 'kdc'],
            activeLink: { from: 'ws', to: 'kdc', label: 'AS-REQ -> TGT (4768)', encrypted: true },
            activeRowNo: 1,
          },
          {
            stepNo: 2,
            title: 'TGS-REQ / TGS-REP (SERVICE TICKET)',
            subtitle: 'TGT exchanged for File Server Service Ticket',
            detail:
              'User presents TGT to KDC asking for cifs/files01. KDC returns a Service Ticket encrypted with File Server key (Event ID 4769).',
            samjho:
              'Ab har alag ride (File Server) ke liye naya password nahi dalna — bas Wristband (TGT) dikhao aur us ride ka ticket (TGS) le lo!',
            highlightNodes: ['ws', 'kdc'],
            activeLink: { from: 'kdc', to: 'ws', label: 'TGS-REP (4769)', encrypted: true },
            activeRowNo: 2,
          },
          {
            stepNo: 3,
            title: 'AP-REQ TO FILE SERVER',
            subtitle: 'Server decrypts ticket & grants access (4624)',
            detail:
              'Workstation sends Service Ticket directly to File Server. Server decrypts it with its own key without contacting KDC again!',
            samjho:
              'File Server apni chabi se ticket khol kar access de deta hai — password server par gaya hi nahi!',
            highlightNodes: ['ws', 'fs'],
            activeLink: { from: 'ws', to: 'fs', label: 'AP-REQ -> Logon 4624', encrypted: true },
            activeRowNo: 3,
          },
        ],
        traceRows: [
          { no: 1, time: 'T+0ms', source: 'Workstation', destination: 'DC-KDC:88', protocol: 'EV-4768', tone: 'blue', info: 'AS-REQ/REP: TGT issued for nitesh (AES256)', size: '1.2 KB' },
          { no: 2, time: 'T+12ms', source: 'Workstation', destination: 'DC-KDC:88', protocol: 'EV-4769', tone: 'teal', info: 'TGS-REQ/REP: Service Ticket for cifs/files01', size: '1.4 KB' },
          { no: 3, time: 'T+20ms', source: 'Workstation', destination: 'FileServer', protocol: 'EV-4624', tone: 'green', info: 'AP-REQ: Kerberos Type 3 Network Logon Success', size: '890 B' },
        ],
      },
      {
        id: 'win-kerberoasting-mixed',
        tabLabel: 'Mixed: Kerberoasting Attack + SOC Detection',
        isMixed: true,
        isImportant: true,
        kind: 'system',
        acronym: 'SOC AD',
        fullName: 'Kerberoasting Attack vs Event ID 4769 RC4 Detection',
        layerBadge: 'AD SECURITY • SOC',
        overview:
          'Any domain user can request a TGS for a service account SPN and crack it offline. SOC detects RC4 (0x17) downgrade spikes on 4769.',
        specs: [
          { label: 'TECHNIQUE', value: 'MITRE T1558.003 (Kerberoasting)' },
          { label: 'RED FLAG', value: '4769 TicketEncryptionType = 0x17 (RC4)' },
          { label: 'NORMAL', value: '0x12 (AES256-CTS-HMAC-SHA1)' },
          { label: 'DEFENSE', value: 'gMSA + 25+ char SPN passwords' },
        ],
        colorKey: [
          { label: 'Normal AES', tone: 'green' },
          { label: 'RC4 Downgrade Attack', tone: 'rose' },
          { label: 'SOC Alert', tone: 'amber' },
        ],
        nodes: [
          { id: 'atk', label: 'Compromised PC', sublabel: 'Standard Domain User', kind: 'attacker', x: 130, y: 170 },
          { id: 'dc', label: 'Domain Controller', sublabel: 'Issues TGS (4769)', kind: 'server', x: 400, y: 170 },
          { id: 'siem', label: 'SIEM / Sysmon', sublabel: 'Detects 0x17 Burst', kind: 'firewall', x: 670, y: 170 },
        ],
        links: [
          { from: 'atk', to: 'dc' },
          { from: 'dc', to: 'siem', dashed: true },
        ],
        steps: [
          {
            stepNo: 1,
            title: 'SPN ENUMERATION & RC4 TGS REQUEST',
            subtitle: 'Attacker requests TGS forcing weak RC4 encryption (0x17)',
            detail:
              'Using Rubeus/Impacket, attacker queries SPNs (e.g. MSSQLSvc) and requests a TGS encrypted with RC4 (0x17) for fast GPU cracking.',
            samjho:
              'Attacker DC se jaan-boojh kar kamzor RC4 lock (0x17) wala ticket maangta hai taaki ghar le jaakar Hashcat se password crack kar sake!',
            highlightNodes: ['atk', 'dc'],
            activeLink: { from: 'atk', to: 'dc', label: 'TGS-REQ (RC4 0x17)', attack: true },
            activeRowNo: 1,
          },
          {
            stepNo: 2,
            title: 'SOC SIEM ALERT ON EVENT 4769',
            subtitle: 'Multiple 0x17 tickets from 1 workstation in seconds',
            detail:
              'DC logs Event 4769 with TicketEncryptionType=0x17 and forwards to SIEM. Alert triggers on non-machine accounts requesting multiple SPNs.',
            samjho:
              'SOC analyst 4769 mein `0x17` (RC4) dekhte hi samajh jata hai ki koi Kerberoasting chala raha hai (normal systems `0x12` AES use karti hain)!',
            highlightNodes: ['dc', 'siem'],
            activeLink: { from: 'dc', to: 'siem', label: 'Alert: 4769 EncType=0x17' },
            activeRowNo: 2,
          },
        ],
        traceRows: [
          { no: 1, time: 'T+0ms', source: 'PC-04$', destination: 'DC-01:88', protocol: 'ATTACK', tone: 'rose', info: 'TGS-REQ MSSQLSvc/db01 with RC4-HMAC (0x17)', size: '1.1 KB' },
          { no: 2, time: 'T+5ms', source: 'DC-01', destination: 'SIEM', protocol: 'SOC-ALERT', tone: 'amber', info: 'Event 4769 burst: 12 SPNs requested in 2s (0x17)', size: '640 B' },
        ],
      },
    ],
  },

  'c-lang-part2-phase7': {
    chapterId: 'c-lang-part2-phase7',
    scenarios: [
      {
        id: 'c-pointers-trace',
        tabLabel: 'Topic 1: *p Dereference & Address Flow',
        isImportant: true,
        kind: 'memory',
        acronym: 'C POINTERS',
        fullName: 'Stack Addresses, & Operator & *p Dereferencing',
        layerBadge: 'C MEMORY • STACK',
        overview:
          'A pointer does not hold a normal number — it holds the RAM address of another variable, letting functions modify memory directly.',
        specs: [
          { label: '&x', value: 'Address-of x (e.g. 0x100)' },
          { label: 'int *p', value: 'Pointer storing address of int' },
          { label: '*p', value: 'Dereference (value at address)' },
          { label: 'RISK', value: 'NULL / Dangling deref -> Segfault' },
        ],
        colorKey: [
          { label: 'Stack Alloc', tone: 'blue' },
          { label: 'Pointer Bind', tone: 'teal' },
          { label: 'Write via *p', tone: 'green' },
        ],
        nodes: [
          { id: 'cpu', label: 'CPU Register', sublabel: 'Executes Line', kind: 'kernel', x: 140, y: 150 },
          { id: 'ptr', label: 'Pointer p', sublabel: 'Addr: 0x104', kind: 'memory', x: 400, y: 150 },
          { id: 'var', label: 'Variable x', sublabel: 'Addr: 0x100', kind: 'disk', x: 660, y: 150 },
        ],
        links: [
          { from: 'cpu', to: 'ptr' },
          { from: 'ptr', to: 'var' },
        ],
        codeLines: [
          'int x = 10;          // 0x100',
          'int *p = &x;         // 0x104 -> 0x100',
          '*p = 42;             // writes 42 into 0x100',
        ],
        memorySnapshots: {
          0: { activeLine: 1, stack: [{ name: 'x (0x100)', val: '10' }, { name: 'p (0x104)', val: 'uninit' }] },
          1: { activeLine: 1, stack: [{ name: 'x (0x100)', val: '10' }, { name: 'p (0x104)', val: 'uninit' }] },
          2: { activeLine: 2, stack: [{ name: 'x (0x100)', val: '10' }, { name: 'p (0x104)', val: '0x100 (&x)' }] },
          3: { activeLine: 3, stack: [{ name: 'x (0x100)', val: '42 (UPDATED!)' }, { name: 'p (0x104)', val: '0x100 (&x)' }] },
        },
        steps: [
          {
            stepNo: 1,
            title: 'ALLOCATE int x = 10',
            subtitle: 'Compiler places x on Stack at 0x100',
            detail: '4 bytes are reserved on the stack at address 0x100 holding value 10.',
            samjho: 'RAM ek hotel hai: room number 0x100 mein guest `10` baitha hai.',
            highlightNodes: ['cpu', 'var'],
            activeLink: { from: 'cpu', to: 'var', label: '0x100 <- 10' },
            activeRowNo: 1,
          },
          {
            stepNo: 2,
            title: 'BIND int *p = &x',
            subtitle: 'Pointer p stores room number 0x100',
            detail: '`&x` returns `0x100`. Pointer variable `p` (at 0x104) saves `0x100`.',
            samjho: '`p` ke paas asli guest nahi, balki room number `0x100` ki parchi hai!',
            highlightNodes: ['ptr', 'var'],
            activeLink: { from: 'ptr', to: 'var', label: 'p points to 0x100', encrypted: true },
            activeRowNo: 2,
          },
          {
            stepNo: 3,
            title: 'DEREFERENCE *p = 42',
            subtitle: 'Modifies x indirectly via its address',
            detail: '`*p` follows address `0x100` and overwrites `10` with `42`. Printing `x` now outputs `42`!',
            samjho: '`*p` ka matlab hai "p mein jo room number likha hai uske andar jao aur 42 rakh do" — isliye `x` khud 42 ban jata hai!',
            highlightNodes: ['cpu', 'ptr', 'var'],
            activeLink: { from: 'ptr', to: 'var', label: '*p -> x = 42' },
            activeRowNo: 3,
          },
        ],
        traceRows: [
          { no: 1, time: 'Line 1', source: 'Stack', destination: '0x100 (x)', protocol: 'ALLOC', tone: 'blue', info: 'int x = 10 stored at 0x100', size: '4 B' },
          { no: 2, time: 'Line 2', source: '&x', destination: '0x104 (p)', protocol: 'BIND', tone: 'teal', info: 'p = 0x100 (points to x)', size: '8 B' },
          { no: 3, time: 'Line 3', source: '*p', destination: '0x100 (x)', protocol: 'WRITE', tone: 'green', info: 'x becomes 42 via dereference', size: '4 B' },
        ],
      },
    ],
  },

  'eng-vol1-ch3': {
    chapterId: 'eng-vol1-ch3',
    scenarios: [
      {
        id: 'eng-be-verbs-comic',
        tabLabel: 'Topic 1: Is / Am / Are + There Pattern',
        isImportant: true,
        kind: 'english',
        acronym: 'BE-VERBS',
        fullName: 'State of Being (Is / Am / Are) & Introductory There',
        layerBadge: 'ENGLISH • R.K. SINHA',
        overview:
          'When there is NO action verb (describing identity, quality, or location), Hindi "hai / hoon / hain" maps to Is / Am / Are or "There is/are".',
        specs: [
          { label: 'PRESENT', value: 'I -> am | He/She/It -> is | You/We/They -> are' },
          { label: 'PAST', value: 'was (singular) / were (plural/you)' },
          { label: 'LOCATION', value: 'Use "There is / There are" when subject unknown' },
          { label: 'TRAP', value: 'Never skip "a/an" before singular job!' },
        ],
        colorKey: [
          { label: 'Subject', tone: 'blue' },
          { label: 'Linking Verb', tone: 'teal' },
          { label: 'Natural English', tone: 'green' },
        ],
        nodes: [
          { id: 'hi', label: 'Hindi Thought', sublabel: 'Soch (Mind)', kind: 'speaker', x: 140, y: 150 },
          { id: 'slot', label: 'Slot Builder', sublabel: 'S + Is/Am/Are + C', kind: 'memory', x: 400, y: 150 },
          { id: 'sp', label: 'Spoken Output', sublabel: 'Natural Sentence', kind: 'client', x: 660, y: 150 },
        ],
        links: [
          { from: 'hi', to: 'slot' },
          { from: 'slot', to: 'sp' },
        ],
        englishCards: {
          0: {
            hindiThought: 'Mere chacha ek imandar teacher hain.',
            slots: [
              { role: 'Subject', text: 'My uncle' },
              { role: 'Verb', text: 'is' },
              { role: 'Article + Adj', text: 'an honest' },
              { role: 'Noun', text: 'teacher.' },
            ],
            mistake: 'My uncle is honest teacher.',
            natural: 'My uncle is an honest teacher.',
          },
          1: {
            hindiThought: 'Mere chacha ek imandar teacher hain.',
            slots: [
              { role: 'Subject', text: 'My uncle' },
              { role: 'Linking Verb', text: 'is' },
              { role: 'Complement', text: 'an honest teacher.' },
            ],
            mistake: 'My uncle is honest teacher.',
            natural: 'My uncle is an honest teacher.',
          },
          2: {
            hindiThought: 'Class mein 40 students hain.',
            slots: [
              { role: 'Introductory', text: 'There' },
              { role: 'Plural Verb', text: 'are' },
              { role: 'Subject', text: '40 students' },
              { role: 'Place', text: 'in the class.' },
            ],
            mistake: 'In the class 40 students are.',
            natural: 'There are 40 students in the class.',
          },
        },
        steps: [
          {
            stepNo: 1,
            title: 'IDENTITY & ARTICLE RULE',
            subtitle: 'Always use a/an before singular profession',
            detail:
              'For "Mere chacha ek imandar teacher hain", silent H in "honest" starts with a vowel sound ("onest"), so use "an honest teacher".',
            samjho:
              'Profession (teacher, doctor, engineer) akela ho to `a/an` zaroor lagta hai, aur `honest` mein H silent hai isliye `an` lagega!',
            highlightNodes: ['hi', 'slot', 'sp'],
            activeLink: { from: 'slot', to: 'sp', label: 'My uncle is an honest teacher.' },
            activeRowNo: 1,
          },
          {
            stepNo: 2,
            title: 'INTRODUCTORY "THERE" FOR PLACE',
            subtitle: 'Start with "There is / There are" when locating things',
            detail:
              'When a Hindi sentence starts with location ("Class mein 40 students hain"), start English with "There are 40 students in the class."',
            samjho:
              'Jab jagah pehle aaye ("Gaon mein ek school hai", "Table par book hai"), hamesha `There is / There are` se shuru karo!',
            highlightNodes: ['hi', 'slot', 'sp'],
            activeLink: { from: 'slot', to: 'sp', label: 'There are 40 students...' },
            activeRowNo: 2,
          },
        ],
        traceRows: [
          { no: 1, time: 'Rule 1', source: 'Hindi', destination: 'English', protocol: 'IS/AM/ARE', tone: 'teal', info: 'My uncle is an honest teacher.', size: '6 words' },
          { no: 2, time: 'Rule 2', source: 'Hindi', destination: 'English', protocol: 'THERE', tone: 'green', info: 'There are 40 students in the class.', size: '7 words' },
        ],
      },
    ],
  },
};
