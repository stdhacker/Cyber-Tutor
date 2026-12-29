# StdHacker — Complete Networking Syllabus (Volumes 1–4)

> Full chapter, topic, subtopic, and lab outline across all **82 chapters**, **588 main topics**, **416 subtopics**, and **88 labs** from Master Networking Volumes 1–4.

## Volumes Index

- [Volume 1: Foundations (Ch 1–21)](#volume-1-foundations-ch-1-21) — 21 Chapters
- [Volume 2: Services, Devices & Defence (Ch 22–46)](#volume-2-services-devices-defence-ch-22-46) — 25 Chapters
- [Volume 3: Web, Cloud, Host & Telemetry (Ch 47–62)](#volume-3-web-cloud-host-telemetry-ch-47-62) — 16 Chapters
- [Volume 4: SOC Blue Team, Forensics & Web/TLS Defence (Ch 63–82)](#volume-4-soc-blue-team-forensics-web-tls-defence-ch-63-82) — 20 Chapters

---

## Volume 1: Foundations (Ch 1–21)

### Ch 1 — Introduction to Networking

- **1.1 What Is a Computer Network?**
- **1.2 Why Networks Exist**
- **1.3 Network Terminology**
- **1.4 End Devices and Network Interfaces**
- **1.5 Network Infrastructure, Control Plane and Data Plane**
- **1.6 Client-Server Model**
- **1.7 Peer-to-Peer (P2P) Model**
- **1.8 Network Scope: PAN, LAN, WLAN, CAN, MAN, WAN**
- **1.9 Internet, Intranet and Extranet**
- **1.10 Private Networks and Public Connectivity**
- **1.11 Physical vs Logical Topology**
- **1.12 Topology Types**
- **1.13 Basic Network Devices**
- **1.14 Websites, Web Servers and Services**
- **1.15 Network Diagrams and Asset Inventory**
- **1.16 Networks by Ownership and Trust**
- **1.17 Basic Network Requirements and the CIA Triad**
- **Lab:** Lab 1.1: Explore Your Own Network

### Ch 2 — Data Communication Fundamentals

- **2.1 Introduction to Data Communication**
- **2.2 The Five Elements of Data Communication**
- **2.3 Data, Information and Signal**
- **2.4 Data Representation**
- **2.5 Protocols and Communication Agreement**
- **2.6 Transmission Modes: Simplex, Half-Duplex and Full-Duplex**
- **2.7 Serial vs Parallel Transmission**
- **2.8 Synchronous vs Asynchronous Transmission**
- **2.9 Unicast, Broadcast, Multicast and Anycast**
- **2.10 Connection-Oriented vs Connectionless Communication**
- **2.11 Bandwidth**
- **2.12 Throughput**
- **2.13 Goodput**
- **2.14 Latency and Delay Components**
- **2.15 Jitter**
- **2.16 Packet Loss and Error Rates**
- **2.17 Availability and Reliability**
- **2.18 Congestion and Queuing**
- **2.19 Capacity, Utilization and Bottlenecks**
- **2.20 Performance Testing Basics**
- **Lab:** Lab 2.1: Measure Latency, Loss and Traffic Types

### Ch 3 — OSI and TCP/IP Protocol Stacks

- **3.1 Why Layered Models Exist**
- **3.2 The OSI Model**
- **3.3 Layer 1: Physical Layer Responsibilities**
- **3.4 Layer 2: Data Link Layer Responsibilities**
- **3.5 Layer 3: Network Layer Responsibilities**
- **3.6 Layer 4: Transport Layer Responsibilities**
- **3.7 Layers 5, 6 and 7: Session, Presentation and Application**
- **3.8 The TCP/IP Model**
- **3.9 Protocol Data Units (PDUs)**
- **3.10 Encapsulation**
- **3.11 Decapsulation**
- **3.12 Headers, Payloads and Trailers**
- **3.13 Multiplexing and Demultiplexing**
- **3.14 Peer Layers and Service Interfaces**
- **3.15 Protocol Suites and Dependencies**
- **3.16 Mapping Real Traffic to Layers**
- **3.17 Common Layering Misconceptions**
- **Lab:** Lab 3.1: Read the Layers in a Real Packet

### Ch 4 — Copper and Fiber Cabling

- **4.1 Network Media Overview**
- **4.2 Twisted-Pair Cable**
- **4.3 Ethernet Cable Categories**
- **4.4 RJ45 Connectors and Wiring**
- **4.5 Power over Ethernet (PoE)**
- **4.6 Coaxial Cable**
- **4.7 Optical Fibre**
- **4.8 Single-Mode vs Multi-Mode Fibre**
- **4.9 Fibre Connectors and Transceivers**
- **4.10 Choosing a Medium**
- **4.11 Cable Testing, Installation and Standards**
- **4.12 Physical Security Risks**
- **Lab:** Lab 4.1: Inspect Your Physical Connection

### Ch 5 — Physical Signals and Performance

- **5.1 Analog and Digital Signals**
- **5.2 Characteristics of a Signal**
- **5.3 Bandwidth in Hertz vs Data Rate in bps**
- **5.4 Line Coding (Digital to Digital)**
- **5.5 Modulation (Digital to Analog)**
- **5.6 Multiplexing**
- **5.7 Transmission Impairments**
- **5.8 Decibels (dB) and SNR**
- **5.9 Channel Capacity: Nyquist and Shannon**
- **5.10 Auto-Negotiation**
- **5.11 Reading Interface Counters**
- **Lab:** Lab 5.1: Read Your Interface Health

### Ch 6 — Ethernet Basics

- **6.1 What Is Ethernet?**
- **6.2 Ethernet and the OSI Layers**
- **6.3 The Ethernet II Frame**
- **6.4 Ethernet II vs IEEE 802.3 Frames**
- **6.5 Ethernet Access Control: CSMA/CD**
- **6.6 Collision Domains and Broadcast Domains**
- **6.7 Half-Duplex and Full-Duplex Ethernet**
- **6.8 Ethernet Standard Names**
- **6.9 Ethernet Switching in One Sentence**
- **6.10 What Wireshark Shows (and Hides)**
- **Lab:** Lab 6.1: Dissect an Ethernet Frame

### Ch 7 — MAC Addresses and Switching

- **7.1 MAC Addresses**
- **7.2 MAC Address Types and Scope**
- **7.3 MAC Randomization and Spoofing**
- **7.4 Hub, Bridge and Switch**
- **7.5 How a Switch Works: The MAC Address Table**
- **7.6 Switching Methods**
- **7.7 Broadcasts, Multicasts and Unknown Unicast**
- **7.8 Switch Port Types and Management**
- **7.9 Attack: MAC Flooding (CAM Table Overflow)**
- **7.10 Defence: Port Security (Cisco example)**
- **Lab:** Lab 7.1: Find MAC Addresses and Watch a Switch Learn

### Ch 8 — VLANs, Trunking, and Spanning Tree

- **8.1 What Is a VLAN?**
- **8.2 Access Ports and Trunk Ports**
- **8.3 The 802.1Q Tag**
- **8.4 Inter-VLAN Routing**
- **8.5 Configuring VLANs and Trunks (Cisco)**
- **8.6 VLAN Security: VLAN Hopping**
- **8.7 Why Layer 2 Loops Are Dangerous**
- **8.8 Spanning Tree Protocol (STP, IEEE 802.1D)**
  - Step 1: Elect the root bridge
  - Step 2: Choose root ports
  - Step 3: Choose designated ports
  - Step 4: Block the rest
- **8.9 RSTP and PVST+**
- **8.10 STP Security and Protection Features**
- **Lab:** Lab 8.1: VLANs, Trunks and STP (Packet Tracer or similar)

### Ch 9 — Link Aggregation (LACP and EtherChannel)

- **9.1 Why Link Aggregation?**
- **9.2 Aggregation Protocols**
- **9.3 Requirements for a Bundle**
- **9.4 Load Balancing**
- **9.5 Configuring EtherChannel with LACP (Cisco)**
- **9.6 Troubleshooting a Bundle**
- **9.7 NIC Teaming and Bonding on Servers**
- **9.8 Security Considerations**
- **Lab:** Lab 9.1: Build and Test an EtherChannel

### Ch 10 — Binary, IPv4 Addressing and Subnetting

- **10.1 Number Systems: Binary, Decimal and Hexadecimal**
  - Decimal to binary (one octet)
  - Binary to decimal
  - Useful binary values to memorise
  - Hexadecimal
- **10.2 IPv4 Addresses**
- **10.3 The Subnet Mask**
- **10.4 CIDR Notation**
- **10.5 Network, Broadcast and Host Range**
- **10.6 The Fast Subnetting Method**
- **10.7 Dividing a Network into Equal Subnets**
- **10.8 VLSM (Variable Length Subnet Masking)**
- **10.9 Route Summarization (Supernetting)**
- **10.10 Address Classes (Historical)**
- **10.11 Special-Purpose IPv4 Addresses**
- **10.12 Assigning Addresses**
- **10.13 The IPv4 Header**
- **Lab:** Lab 10.1: Addressing in Practice

### Ch 11 — IPv6

- **11.1 Why IPv6?**
- **11.2 IPv6 Address Format**
  - Shortening rules
- **11.3 Types of IPv6 Addresses**
- **11.4 Interface ID and EUI-64**
- **11.5 Address Configuration: SLAAC and DHCPv6**
- **11.6 Neighbor Discovery Protocol (NDP)**
- **11.7 The IPv6 Header**
- **11.8 Transition from IPv4 to IPv6**
- **11.9 IPv6 Security**
- **Lab:** Lab 11.1: Explore IPv6 on Your Computer

### Ch 12 — ARP and ICMP

- **12.1 Why ARP Is Needed**
- **12.2 How ARP Works**
- **12.3 The ARP Packet**
- **12.4 The ARP Cache**
- **12.5 Special ARP Behaviours**
- **12.6 ARP Spoofing (ARP Poisoning)**
- **12.7 ICMP: The Internet Control Message Protocol**
- **12.8 How Ping Works**
- **12.9 How Traceroute Works**
- **12.10 Other ICMP Features**
- **12.11 ICMP Security**
- **Lab:** Lab 12.1: Watch ARP and ICMP

### Ch 13 — MTU, MSS and Fragmentation

- **13.1 MTU: Maximum Transmission Unit**
- **13.2 MSS: Maximum Segment Size**
- **13.3 IPv4 Fragmentation**
  - Fragment calculation (worked example)
- **13.4 IPv6 and Fragmentation**
- **13.5 Path MTU Discovery (PMTUD)**
- **13.6 Tunnels and Overhead**
- **13.7 Fragmentation Attacks and Evasion**
- **13.8 Diagnosing MTU Problems**
- **Lab:** Lab 13.1: Find Your Path MTU and Watch Fragments

### Ch 14 — The Transport Layer: Ports and Sockets

- **14.1 Role of the Transport Layer**
- **14.2 Port Numbers**
- **14.3 Sockets and the Connection 5-Tuple**
- **14.4 TCP vs UDP Overview**
- **14.5 Viewing Ports and Connections on Your Computer**
- **14.6 Port Scanning**
- **14.7 Stateful Firewalls and Connection Tracking**
- **14.8 Ephemeral Ports and NAT**
- **Lab:** Lab 14.1: Ports and Connections on Your Own Computer

### Ch 15 — TCP Connection: Header, Handshake and States

- **15.1 TCP in One Page**
- **15.2 The TCP Header**
- **15.3 TCP Options**
- **15.4 The Three-Way Handshake**
- **15.5 Closing a Connection**
- **15.6 The TCP State Machine**
- **15.7 Security: Attacks on the TCP Life Cycle**
- **15.8 Wireshark and TCP Streams**
- **Lab:** Lab 15.1: Handshake, Data and Close in a Real Capture

### Ch 16 — TCP Reliability, Flow Control and Congestion Control

- **16.1 Reliable Delivery: The Big Picture**
- **16.2 Acknowledgements**
- **16.3 Retransmission**
- **16.4 Flow Control and the Receive Window**
- **16.5 Congestion Control**
- **16.6 Nagle's Algorithm and Small Packets**
- **16.7 Reading TCP Problems in Wireshark**
- **16.8 Security Aspects of Performance**
- **Lab:** Lab 16.1: Watch TCP Reliability and Throughput

### Ch 17 — UDP: The User Datagram Protocol

- **17.1 What Is UDP?**
- **17.2 The UDP Header**
- **17.3 UDP vs TCP: When to Use Which**
- **17.4 Common UDP Protocols and Ports**
- **17.5 Reliability on Top of UDP**
- **17.6 UDP in Firewalls and NAT**
- **17.7 UDP Scanning**
- **17.8 UDP-Based Attacks**
- **17.9 Reading UDP in Wireshark**
- **Lab:** Lab 17.1: Capture UDP: DNS, DHCP and NTP

### Ch 18 — Routing Fundamentals

- **18.1 What Does a Router Do?**
- **18.2 The Routing Table**
- **18.3 Longest Prefix Match**
- **18.4 Administrative Distance and Metric**
- **18.5 Next Hop, Exit Interface and Recursive Lookup**
- **18.6 The Host Routing Table and Default Gateway**
- **18.7 Control Plane and Data Plane in a Router**
- **18.8 Common Routing Problems**
- **18.9 Routing and Security**
- **Lab:** Lab 18.1: Read and Test Routing Tables

### Ch 19 — Static Routing and Default Routes

- **19.1 What Is a Static Route?**
- **19.2 Configuring Static Routes on a Cisco Router**
- **19.3 Default Routes**
- **19.4 Summary Static Routes**
- **19.5 Floating Static Routes (Backup Routes)**
- **19.6 Null Routes and Special Routes**
- **19.7 Static Routes on Linux and Windows**
- **19.8 Troubleshooting Static Routes**
- **19.9 Security Value of Static Routing**
- **Lab:** Lab 19.1: Build the Static Routing Network

### Ch 20 — Dynamic Routing: RIP, EIGRP and OSPF

- **20.1 Why Dynamic Routing?**
- **20.2 Types of Routing Protocols**
- **20.3 RIP: Routing Information Protocol**
- **20.4 EIGRP: Enhanced Interior Gateway Routing Protocol (Overview)**
- **20.5 OSPF: Open Shortest Path First**
  - Areas
  - OSPF Packet Types
  - LSA Types (IPv4)
  - Neighbour States
  - DR and BDR
  - Basic OSPF Configuration
- **20.6 Choosing and Redistributing**
- **20.7 Seeing Routing Protocols in Wireshark**
- **20.8 Security of Dynamic Routing**
- **Lab:** Lab 20.1: Configure OSPF and Observe It

### Ch 21 — BGP and Routing Security

- **21.1 Autonomous Systems and the Internet**
- **21.2 What Is BGP?**
- **21.3 BGP Messages and Session States**
- **21.4 BGP Attributes and Path Selection**
- **21.5 Basic BGP Configuration**
- **21.6 Looking Up Internet Routing Information**
- **21.7 BGP Attacks and Real Incidents**
- **21.8 Defences: RPKI, Filtering and Monitoring**
- **21.9 Securing Routing in an Enterprise: A Checklist**
- **Lab:** Lab 21.1: BGP in Practice
- **Volume 1 Quick Reference**
  - Numbers and Formulas
  - Layer Summary
  - Important Ports
  - Special Addresses
  - Administrative Distances
  - Wireshark Filters Used in Volume 1
  - Commands Used in Volume 1
  - Volume 1 Self-Test

---

## Volume 2: Services, Devices & Defence (Ch 22–46)

### Ch 22 — DNS, DHCP, NTP, SNMP and Syslog

- **22.1 Network Services Overview**
- **22.2 DNS: Purpose and Namespace**
- **22.3 DNS Server and Resolver Roles**
- **22.4 DNS Resolution Flow**
- **22.5 DNS Resource Records**
- **22.6 DNS Caching and Updates**
- **22.7 DNS Transport and Message Structure**
- **22.8 DNS Security and Failure Modes**
- **22.9 DHCP Fundamentals**
- **22.10 DHCP DORA and Lease Lifecycle**
- **22.11 DHCP Configuration Options**
- **22.12 DHCP Troubleshooting and Security**
- **22.13 NTP Fundamentals**
- **22.14 NTP Operation and Security**
- **22.15 SNMP Architecture**
- **22.16 SNMP Versions and Security**
- **22.17 Syslog and Centralized Logging**
- **22.18 Service Health and Troubleshooting**
- **Lab:** Lab 22.1: Following DNS, DHCP and Time on Your Own Network
- **Lab:** Lab 22.2: Reading Syslog and an SNMP Poll

### Ch 23 — Key Ports and Discovery Protocols

- **23.1 Port Number Fundamentals**
  - The three port ranges
  - Source port, destination port and sockets
  - Port forwarding
  - A port is not proof of service identity
- **23.2 Common Infrastructure Service Ports**
- **23.3 Common Web and Remote Access Ports**
- **23.4 Common Mail and File Service Ports**
- **23.5 Common Directory, Database and Infrastructure Ports**
- **23.6 Service Discovery Concepts**
- **23.7 CDP: Cisco Discovery Protocol**
  - What CDP advertises
  - Enable and disable scope
- **23.8 LLDP: Link Layer Discovery Protocol**
  - The LLDPDU is a list of TLVs
  - CDP and LLDP compared
- **23.9 NetBIOS and Windows Discovery**
  - The poisoning risk (defensive view)
- **23.10 mDNS and DNS-SD**
- **23.11 Other Discovery Mechanisms**
- **23.12 Service Fingerprinting and Validation**
- **23.13 Port and Service Troubleshooting**
- **23.14 Wireshark Filters for This Chapter**
- **Lab:** Lab 23.1: Map Your Ports and Your Neighbours

### Ch 24 — HTTP, HTTPS and Web Traffic

- **24.1 Application Layer and Web Communication**
  - The request/response model
  - Application data versus transport data
- **24.2 HTTP Message Structure**
  - How does the receiver know where the body ends?
- **24.3 HTTP Request Methods**
  - The three ideas
- **24.4 Request Targets and URLs**
  - Percent encoding
  - Relative and absolute URIs, and the four request target forms
- **24.5 HTTP Response Status Codes**
  - Codes you must know
- **24.6 HTTP Headers and Metadata**
  - Request headers
  - Response headers
  - Proxy and path headers
  - Hop-by-hop headers
- **24.7 HTTP Content and Representation**
  - Content negotiation
  - Character encoding, compression and the two encodings
  - Range requests and partial content
- **24.8 HTTP Connection Management**
- **24.9 Redirects and Content Delivery**
- **24.10 Cookies and Web State**
- **24.11 HTTP Caching Basics**
  - Validation (conditional requests)
- **24.12 HTTP Authentication and Authorization**
  - The challenge and response
  - 401 versus 403
- **24.13 HTTPS and Secure Web Traffic**
- **24.14 HTTP Versions Overview**
- **24.15 HTTP Traffic Troubleshooting**
  - Tools
- **Lab:** Lab 24.1: Reading HTTP on the Wire and in the Browser

### Ch 25 — TLS and Certificates

- **25.1 Cryptography Prerequisites for TLS**
- **25.2 TLS and SSL History**
- **25.3 TLS Architecture**
- **25.4 The TLS 1.3 Handshake**
- **25.5 TLS 1.2 versus TLS 1.3**
- **25.6 X.509 Certificate Structure**
- **25.7 Certificate Authorities and PKI**
- **25.8 Certificate Validation**
- **25.9 TLS Identity and Negotiation Extensions**
- **25.10 Mutual TLS and Client Certificates**
- **25.11 TLS Deployment and Intermediaries**
- **25.12 TLS Security and Troubleshooting**
- **25.13 Wireshark Views for TLS**
- **Lab:** Lab 25.1: Inspect, Break and Fix a TLS Connection

### Ch 26 — Email Protocols: SMTP, IMAP and POP3

- **26.1 Email System Architecture**
- **26.2 SMTP Fundamentals**
- **26.3 SMTP Ports and Security**
- **26.4 Email Message Format and MIME**
- **26.5 IMAP Fundamentals**
- **26.6 POP3 Fundamentals**
- **26.7 IMAP vs POP3**
- **26.8 Email Authentication: SPF**
- **26.9 Email Authentication: DKIM**
- **26.10 Email Authentication: DMARC**
- **26.11 Email Delivery and Routing**
- **26.12 Email Security Mechanisms**
- **26.13 Email Headers and Phishing Analysis**
- **26.14 Email Protocol Troubleshooting**
- **Lab:** Lab 26.1: One Message from Start to Finish

### Ch 27 — Remote Access: SSH, Telnet and RDP

- **27.1 Remote Access Concepts**
- **27.2 Telnet Fundamentals**
- **27.3 SSH Architecture**
- **27.4 SSH Authentication Methods**
- **27.5 SSH Host Identity and Trust**
- **27.6 SSH Operations and Features**
  - Port forwarding (tunnels)
  - The configuration file
- **27.7 RDP Fundamentals**
- **27.8 RDP Security and Hardening**
- **27.9 Brute Force, Credential Attacks and Defences**
- **27.10 Remote Access Protocol Comparison**
- **27.11 Remote Access Troubleshooting**
- **Lab:** Lab 27.1: SSH Keys, Host Trust and Hardening on Your Own VM
- **Lab:** Lab 27.2: RDP Hardening Check (Windows Lab VM)

### Ch 28 — File and Directory Protocols: FTP, SFTP, TFTP, SMB and LDAP

- **28.1 File and Directory Protocols at a Glance**
- **28.2 FTP Fundamentals**
  - Common FTP commands and replies
  - Active mode
  - Passive mode
  - FTP and firewalls
- **28.3 FTP Security and FTPS**
  - FTPS: FTP with TLS
  - Other FTP risks
- **28.4 SFTP Fundamentals**
  - SFTP versus SCP versus FTPS
- **28.5 TFTP Fundamentals**
  - How a TFTP transfer works
- **28.6 SMB and Windows File Sharing**
  - SMB dialects
  - The life of an SMB session
  - Shares and permissions
  - Other SMB features
- **28.7 SMB Security and Troubleshooting**
  - Main risks
  - Hardening and logging
  - Troubleshooting SMB
- **28.8 NFS and Other File Services**
- **28.9 LDAP Directory Fundamentals**
  - The directory structure
  - LDAP filters
- **28.10 LDAP Operations and Bind**
  - Bind: logging in to the directory
  - Operations
  - Result codes
  - ldapsearch examples
- **28.11 LDAP and LDAPS Transport Security**
  - Protecting directory access
  - LDAP injection (concept)
- **28.12 Directory Authentication and Identity**
  - Active Directory, LDAP and Kerberos
- **28.13 Troubleshooting File and Directory Protocols**
- **28.14 Wireshark Views**
- **Lab:** Lab 28.1: Compare Clear-Text and Protected File Access

### Ch 29 — Wi-Fi Standards and Basics

- **29.1 Wireless LAN Fundamentals**
- **29.2 The IEEE 802.11 Architecture**
  - Three frame classes
  - The management frames you must know
  - The 802.11 MAC header and addresses
- **29.3 Wi-Fi Generations and Naming**
- **29.4 Wi-Fi PHY Performance Concepts**
  - MCS in practice
- **29.5 Airtime and the Shared Half-Duplex Medium**
- **29.6 Wi-Fi Network Deployment Modes**
- **29.7 Wi-Fi Client Connectivity Lifecycle**
  - Reading the lifecycle in the field
- **29.8 Security Notes for the Basics**
- **29.9 Commands: Seeing Your Own Wi-Fi Link**
- **29.10 Wireshark and 802.11 (Your Own Lab Only)**
- **Lab:** Lab 29.1: Anatomy of Joining a Wi-Fi Network

### Ch 30 — Frequencies, Channels and Roaming

- **30.1 Wi-Fi Frequency Bands**
  - Propagation differences, range and throughput
  - Regulatory domain and available channels
  - DFS channels
  - 6 GHz and AFC
- **30.2 Channel Numbering and Width**
  - Primary and secondary channels, bonding
  - Overlapping and non-overlapping channel planning
- **30.3 Radio Propagation and Signal Metrics**
  - Power and the dBm scale
  - RSSI, noise floor and SNR
  - Path loss and attenuation
  - Reflection, diffraction, scattering and multipath
- **30.4 Wireless Interference**
  - Airtime contention, congestion and retries
  - Hidden node and exposed node
  - Interference survey
- **30.5 Wi-Fi Capacity and Performance**
  - PHY rate is not throughput
  - Rate adaptation and MCS
  - Airtime fairness, channel utilization and legacy clients
  - Client count, power and coverage versus capacity
  - Band steering and load balancing
- **30.6 Wireless Roaming**
  - How a roam happens
  - Layer 2 and Layer 3 roaming
  - 802.11k, 802.11v and 802.11r
  - Sticky-client symptoms
- **30.7 Site Survey and Channel Planning**
  - Survey types
  - Planning rules
- **30.8 Commands and Tools**
  - Linux
  - Windows
  - Other tools
- **Lab:** Lab 30.1: Map the Radio Environment of Your Home or Lab
- **Lab:** Lab 30.2: Roaming and Sticky-Client Test

### Ch 31 — Wireless Security: WEP, WPA2, WPA3 and 802.1X

- **31.1 Wireless Security Foundations**
  - Shared medium and open networks
  - Authentication versus association
  - Core threats in one table
- **31.2 WEP and Legacy Wi-Fi Security**
  - Why WEP fails
  - Legacy compatibility risk
- **31.3 WPA and WPA2**
  - WPA2-Personal and WPA2-Enterprise
  - Key hierarchy
  - The four-way handshake
  - Passphrase strength and the offline guessing risk
  - KRACK: a historical lesson
  - Protected Management Frames (overview)
- **31.4 WPA3**
  - WPA3-Personal and SAE
  - WPA3-Enterprise and the 192-bit mode
  - Enhanced Open (OWE)
  - Transition mode and downgrade risk
  - Protocol comparison
- **31.5 802.1X and EAP**
  - The three roles
  - EAP methods
  - Outer identity and inner identity
  - Server certificate validation
  - Client certificate authentication and reauthentication
  - Guest and BYOD onboarding
- **31.6 RADIUS and AAA**
  - Components
  - Message types
  - Authorization attributes
  - Protecting RADIUS
- **31.7 Wireless Network Segmentation**
  - Captive portal limits
- **31.8 Wireless Threats and Defenses**
  - Rogue access points
  - Evil twin
  - Deauthentication abuse and PMF
  - PSK sharing, weak passphrases and PMKID
  - WPS risk
  - MAC filtering limitations
  - Credential phishing at captive portals
  - Rogue DHCP relationship
  - Wireless IDS/IPS
  - Hardening checklist
- **31.9 Seeing Wireless Security in Wireshark**
- **Lab:** Lab 31.1: Audit the Security of Your Own Wi-Fi
- **Lab:** Lab 31.2: Follow an 802.1X Login (Lab RADIUS)

### Ch 32 — Wireless Troubleshooting

- **32.1 The Troubleshooting Method**
- **32.2 Client Connectivity Failures**
- **32.3 Signal and Radio Troubleshooting**
  - Signal measurements
  - Radio problems
- **32.4 Throughput and Stability Troubleshooting**
- **32.5 Wireless Diagnostics and Tools**
  - Client commands
  - Wireshark 802.11 filters (monitor mode capture)
- **32.6 Wireless Security Troubleshooting**
- **32.7 A Layered Decision Path**
- **Lab:** Lab 32.1: Measure, Break and Fix Your Own Wi-Fi

### Ch 33 — Routers, Switches, Hubs and Bridges

- **33.1 Device Classification and Network Roles**
  - Layer roles in one line each
  - Control plane, data plane and management plane
  - Hardware appliance or software function
- **33.2 Hubs and Repeaters**
  - Collisions and CSMA/CD
  - Hub versus modern switch
- **33.3 Bridges**
  - The bridge table and the five actions
  - Bridge loops
- **33.4 Ethernet Switch Fundamentals**
  - Switch ports and status
  - Learning, lookup and aging
  - Forwarding methods
  - Collision and broadcast domains
  - Managed and unmanaged switches
- **33.5 Router Fundamentals**
  - The routing table
  - How a router forwards a packet
  - Router versus Layer 3 switch
- **33.6 Multilayer Switching**
  - Inter-VLAN routing and SVIs
  - Hardware forwarding
- **33.7 Network Device Management**
  - Good management practice
- **33.8 Failure and Redundancy**
  - Failover and state
- **Lab:** Lab 33.1: Observe a Switch and a Router in a Virtual Lab

### Ch 34 — Access Points, Modems, ONTs and Gateways

- **34.1 Access Point Roles**
  - AP management models
  - AP placement
  - AP isolation
- **34.2 Modems and Broadband Access**
  - Cable modem and DOCSIS
  - DSL modem
  - Signal levels
  - Bridge mode, router mode, and modem versus router
- **34.3 Optical Network Terminal (ONT)**
  - Fibre to the home and PON
  - Optical signal levels
  - ONT provisioning and modes
  - Fibre failure symptoms
- **34.4 Residential Gateways**
  - Port forwarding and UPnP
  - Guest Wi-Fi
  - Double NAT
- **34.5 Layer 2 and Layer 3 Gateways**
  - Gateway redundancy
  - Proxy ARP
  - Gateway address planning
- **34.6 Other Network Appliances**
- **34.7 Device Selection and Troubleshooting**
  - What to check before buying
  - Replace or reconfigure?
  - Troubleshooting order for the access chain
- **34.8 Power over Ethernet (PoE)**
- **34.9 Security Review of Home and Small-Office CPE**
- **Lab:** Lab 34.1: Review Your Own Home Router

### Ch 35 — Firewalls: Stateless and Stateful

- **35.1 Firewall Fundamentals**
  - Ingress and egress filtering
  - Default allow and default deny
  - Rule order
  - Zones and management access
- **35.2 Packet-Filtering (Stateless) Firewall**
  - Limitations of stateless filtering
- **35.3 Stateful Firewall**
  - The state table
  - TCP state tracking, UDP and ICMP
  - Return traffic and timeouts
  - Asymmetric routing
  - State table exhaustion
- **35.4 Firewall Rule Design**
  - Principles
  - Rule problems
  - Hygiene
- **35.5 Firewall Network Address and Zones**
- **35.6 Firewall Inspection Modes**
- **35.7 Firewall High Availability**
- **35.8 Host Firewalls: iptables, nftables and Windows Firewall**
  - Linux iptables example (stateful, default deny inbound)
  - nftables equivalent
  - Windows Defender Firewall (PowerShell)
- **35.9 Firewall Troubleshooting and Auditing**
  - Where to look first
  - Reading a log line
  - Common causes
  - Change rollback and recertification
- **Lab:** Lab 35.1: Stateful Host Firewall and Log Reading on Your Own VM

### Ch 36 — Proxies and Load Balancers

- **36.1 Proxy Fundamentals**
  - Proxy types
  - The forwarding decision
  - Proxy authentication and bypass
  - SOCKS and HTTP CONNECT
- **36.2 Forward Proxy**
  - Configuring clients
  - Privacy limits
- **36.3 Reverse Proxy**
- **36.4 Proxy Protocol and Headers**
  - The PROXY protocol
  - Trusted proxy list and attribution
- **36.5 Load Balancer Fundamentals**
  - Layer 4 versus Layer 7
  - Health checks
  - Persistence
- **36.6 Load Balancing Algorithms**
- **36.7 High Availability and Scaling**
- **36.8 Proxy and Load Balancer Security**
- **36.9 Caching and CDN Crosslinks**
- **36.10 Troubleshooting Proxies and Load Balancers**
- **Lab:** Lab 36.1: Reverse Proxy, Load Balancing and Headers on Your Own VM
- **Lab:** Lab 36.2: Forward Proxy Logging

### Ch 37 — IDS and IPS: Network Intrusion Systems

- **37.1 IDS and IPS Fundamentals**
  - NIDS, NIPS and host-based IDS
  - Passive monitoring, inline inspection and the alert-or-block decision
  - Detection coverage
- **37.2 Detection Methods**
  - Rule matching, thresholds and baselines
  - False positives and false negatives
  - Detection evasion
- **37.3 Network Inspection and Sensors**
  - What a good sensor does to the packets
  - Problems that blind a sensor
- **37.4 IDS/IPS Deployment Modes**
  - Fail-open and fail-closed
  - Central management, high availability and policy modes
- **37.5 Detection Rules and Signatures**
  - Rule anatomy
  - A rule with a content match
  - Threshold, suppress and rate control
  - Metadata, rule updates and custom rule validation
- **37.6 Network Attack Detection Coverage**
- **37.7 IDS/IPS Operations**
  - Alert triage
  - Severity vs confidence
  - Packet context and PCAP extraction
  - Deduplication and SIEM integration
  - Tuning, exceptions and performance
- **37.8 Wireshark and Log Views**
- **37.9 IDS/IPS Troubleshooting**
- **Lab:** Lab 37.1: Suricata on Your Own Lab Network
- **Lab:** Lab 37.2: Reading an Alert Like an Analyst

### Ch 38 — Home Network Design

- **38.1 Home Network Requirements**
- **38.2 Typical Home Network Topology**
- **38.3 Home IPv4 and IPv6 Plan**
- **38.4 Wi-Fi Placement and Design**
- **38.5 Home NAT and Firewall**
- **38.6 Home Segmentation and Access**
- **38.7 Home Resilience and Monitoring**
- **38.8 Home Network Troubleshooting**
- **Lab:** Lab 38.1: Design and Document a Home Network

### Ch 39 — Campus and Enterprise Topologies

- **39.1 Enterprise Requirements and Design**
- **39.2 Hierarchical Campus Design**
  - The three layers in brief
  - Design variants
  - Failure-domain boundaries
  - Oversubscription ratio
- **39.3 Access Layer Concepts**
- **39.4 Distribution Layer Concepts**
- **39.5 Core Layer Concepts**
- **39.6 Enterprise Routing and Segmentation**
  - Firewall insertion
- **39.7 Enterprise Services and Identity**
- **39.8 Resiliency and Redundancy**
- **39.9 Enterprise Operations**
- **Lab:** Lab 39.1: Design a Small Campus on Paper and in a Simulator

### Ch 40 — Branch Office and ISP Networks

- **40.1 Branch Office Requirements**
- **40.2 Branch Connectivity Models**
  - WAN connection types
  - Topologies
- **40.3 Branch Network Components**
- **40.4 ISP Access and Aggregation**
- **40.5 MPLS Provider Fundamentals**
  - Labels and paths
  - MPLS VPN (Layer 3 VPN)
- **40.6 Internet Connectivity and BGP Relationships**
  - What the customer sees
- **40.7 Branch Resilience and QoS**
  - Dual WAN and failover
  - QoS for voice and video
- **40.8 ISP and Branch Troubleshooting**
- **40.9 Security at the Branch**
- **Lab:** Lab 40.1: Design and Verify a Dual-WAN Branch

### Ch 41 — Data Center Networking

- **41.1 Data Center Network Requirements**
- **41.2 Traditional and Modern Topologies**
  - The three-tier design
  - The leaf-spine (Clos) fabric
  - Where the switches go: ToR, EoR and MoR
  - Oversubscription, bisection bandwidth and scale
- **41.3 Leaf-Spine Fabric Operation**
- **41.4 Layer 2 and Layer 3 Design**
- **41.5 Virtualization and Server Connectivity**
- **41.6 Overlay Technologies: VXLAN and EVPN**
- **41.7 Data Center Security and Segmentation**
- **41.8 Availability and Operations**
- **41.9 Data Center Troubleshooting**
- **Lab:** Lab 41.1: Design and Verify a Small Leaf-Spine Fabric

### Ch 42 — NAT and PAT: Address Translation

- **42.1 NAT Fundamentals**
  - Private and public addresses (P2-197.01)
  - The four address names
  - The NAT boundary and the translation table (P2-197.06, P2-197.08)
  - Static NAT (P2-197.07)
  - Dynamic NAT (P2-197.09)
  - NAT is not routing (P2-197.10)
- **42.2 PAT: Port Address Translation (NAT Overload)**
  - Many-to-one translation and the translation tuple (P2-198.01 to P2-198.04)
  - Return traffic and the translated port (P2-198.05, P2-198.06)
  - TCP and UDP mappings, timeouts (P2-198.08 to P2-198.10)
  - Port exhaustion (P2-198.07)
- **42.3 NAT Operation and Ordering**
  - Source NAT and destination NAT (P2-199.01, P2-199.02)
  - Port forwarding (P2-199.03)
  - Twice NAT and policy NAT (P2-199.04, P2-199.05)
  - Rule order and the order of operations (P2-199.06, P2-199.07)
  - Hairpin NAT and NAT reflection (P2-199.08, P2-199.09)
  - Overlapping subnets (P2-199.10)
- **42.4 NAT and Application Behavior**
  - Embedded addresses and ALGs (P2-200.02, P2-200.07, P2-200.08)
  - FTP (P2-200.03)
  - SIP and VoIP, STUN, TURN, ICE (P2-200.04, P2-200.05)
  - IPsec NAT-T (P2-200.06)
  - Connection tracking and keepalives (P2-200.09, P2-200.10)
- **42.5 CGNAT and Address Sharing**
  - Port allocation and subscriber mapping (P2-201.04, P2-201.05)
  - Inbound limits, logging and attribution (P2-201.06 to P2-201.08)
- **42.6 IPv6 and NAT Considerations**
- **42.7 Configuration Examples**
  - Cisco IOS
  - Linux (iptables)
- **42.8 NAT Troubleshooting and Security**
  - Common faults (P2-203.01 to P2-203.09)
  - NAT logs and correlation (P2-203.09)
  - Security view (P2-203.10, P2-203.11)
- **Lab:** Lab 42.1: Build and Observe NAT on a Linux Router

### Ch 43 — Access Control Lists: Packet Filtering

- **43.1 ACL Fundamentals**
  - Permit, deny and implicit deny
  - Top-down, first-match evaluation
  - Standard and extended ACLs
  - Numbered and named ACLs
  - Ingress and egress ACLs
  - Stateless filtering and ACL versus stateful firewall
- **43.2 ACL Match Conditions**
  - 43.2.1 Wildcard masks
  - 43.2.2 Protocols, ports and ICMP
  - 43.2.3 TCP flags and the established keyword
  - 43.2.4 Interface and direction
- **43.3 IPv6 ACL Concepts**
- **43.4 ACL Design and Rule Ordering**
  - Principles
  - Common ordering problems
  - Object groups, sequence numbers and recertification
- **43.5 ACL Application Points**
  - Anti-spoofing ACL on an internet edge
  - Management-plane protection
- **43.6 ACL Verification and Logging**
  - Show commands
  - Linux and Windows equivalents
- **43.7 ACL Troubleshooting**
- **Lab:** Lab 43.1: Write, Apply and Test ACLs in a Simulated Network

### Ch 44 — Stateful vs Stateless Firewalls and DMZs

- **44.1 Stateful and Stateless Filtering Review**
  - The connection table
  - Established and related traffic
  - State for each protocol
  - Asymmetric routing
- **44.2 Firewall Zone Architecture**
- **44.3 DMZ Design Fundamentals**
  - What goes in the DMZ
  - Three common designs
  - DMZ principles
- **44.4 DMZ Traffic Policy**
- **44.5 Firewall Rules and NAT Interaction**
  - Evaluation order
  - Other interactions
- **44.6 Firewall State and Resource Limits**
- **44.7 DMZ Security Hardening**
- **44.8 DMZ Troubleshooting and Testing**
  - Logs, capture and rule validation
  - Change control
- **Lab:** Lab 44.1: Design and Test a Small DMZ

### Ch 45 — VPNs and IPsec

- **45.1 VPN Fundamentals**
- **45.2 VPN Technology Types**
- **45.3 IPsec Architecture**
  - Transport mode and tunnel mode
- **45.4 IKEv2 Negotiation**
- **45.5 IPsec Packet Processing**
  - NAT Traversal (NAT-T)
  - Path MTU and MSS adjustment
- **45.6 Site-to-Site IPsec Design**
  - Policy-based and route-based VPNs
  - Sample strongSwan configuration (route-based, lab addresses)
  - Sample Cisco-style verification commands
- **45.7 Remote Access VPN Design**
  - Split tunnel versus full tunnel
- **45.8 VPN Availability and Scaling**
  - Topologies
- **45.9 VPN Security and Hardening**
- **45.10 VPN Troubleshooting**
- **Lab:** Lab 45.1: Build and Test a Site-to-Site IPsec Tunnel

### Ch 46 — Segmentation, VLAN Security, Zero Trust and NAC

- **46.1 Network Segmentation Fundamentals**
- **46.2 VLAN Security**
  - VLAN hopping concepts
  - Private VLANs
- **46.3 Layer 2 Protections: Port Security, DHCP Snooping, DAI and IP Source Guard**
  - Port security
  - DHCP snooping
  - Dynamic ARP Inspection (DAI)
  - IP Source Guard
- **46.4 Inter-VLAN and Inter-Zone Control**
- **46.5 Zero-Trust Principles**
- **46.6 Network Access Control (NAC)**
  - 802.1X port-based access
  - MAC Authentication Bypass (MAB)
  - Guest, BYOD, quarantine and remediation
- **46.7 Identity and Device Posture**
- **46.8 Segmentation Validation**
- **46.9 Segmentation and NAC Troubleshooting**
- **46.10 Segmentation Monitoring and Incident Response**
- **Lab:** Lab 46.1: Capstone: Segment, Protect and Validate a Small Network
- **Volume 2 Summary and Readiness Checklist**

---

## Volume 3: Web, Cloud, Host & Telemetry (Ch 47–62)

### Ch 47 — Advanced HTTP (HTTP/1.1, HTTP/2, HTTP/3) and URL Inspection for SOC

- **47.1 URI, URL, URN and Normalization Evasion (P3-001, P3-002)**
  - URL Structure & Attack Tricks
- **47.2 HTTP Message Structure, Methods and Forensic Headers (P3-003 to P3-005)**
  - HTTP Methods & Security Semantics
  - Critical Headers for SOC Investigation
- **47.3 HTTP/1.1 Connection Behaviour vs HTTP/2 & HTTP/3 (P3-006 to P3-008)**
  - Why SOC Engineers Must Care About HTTP/1.1 Framing, HTTP/2 & QUIC
- **47.4 Negotiation, Redirects and Partial Content Staging (P3-009, P3-010)**
- **Lab:** Lab 47.1: Triage Evading HTTP Traffic in `tshark` & `curl`

### Ch 48 — Web APIs, REST and WebSockets Telemetry

- **48.1 REST APIs, Request Anatomy and Correlation Telemetry (P3-011 to P3-015)**
  - Forensic Fields in API Logs
- **48.2 API Authentication, Abuse Controls & Schema Enforcement (P3-016, P3-017)**
  - Practical API Triage Commands
- **48.3 WebSocket Protocol Fundamentals & Framing (P3-018, P3-019)**
  - The WebSocket Opening Handshake
  - Inside WebSocket Frames (Wire Analysis)
- **48.4 WebSocket Security, Hijacking & SOC Detection (P3-020)**
- **Lab:** Lab 48.1: Hunt Suspicious API Enumeration & WebSocket Upgrades

### Ch 49 — Caching, Forward/Reverse Proxies and CDN Log Attribution

- **49.1 HTTP Caching, Keys & Security Risks (P3-021 to P3-026)**
  - Critical `Cache-Control` Directives for Security
  - Cache Keys, Web Cache Poisoning & Web Cache Deception
- **49.2 Forward Proxy Forensics & WPAD Risks (P3-027, P3-029)**
- **49.3 Reverse Proxies, CDNs & Client IP Attribution (P3-028, P3-030 to P3-038)**
  - Tracing True Client IP Safely
  - CDN Telemetry for SOC & IR
- **Lab:** Lab 49.1: Client IP Attribution & Cache Poisoning Detection

### Ch 50 — WAN, CGNAT and SD-WAN Edge Visibility for Incident Response

- **50.1 PPP Authentication Risks & MPLS VRF Isolation (P3-039 to P3-057)**
- **50.2 SD-WAN Underlays, Overlays & Direct Internet Breakout (DIA) (P3-058 to P3-066)**
- **50.3 ISP Attribution & Carrier-Grade NAT (CGNAT) (P3-067 to P3-075)**
  - Why IP-Only Attribution Fails Under CGNAT
- **50.4 QoS DSCP Visibility & Bleaching in Telemetry (P3-076 to P3-084)**
- **Lab:** Lab 50.1: Diagnose CGNAT & SD-WAN Asymmetric Path / MTU Clues

### Ch 51 — High Availability Failover (VRRP/HSRP), ECMP and Network Blind Spots

- **51.1 First-Hop Redundancy Protocols: VRRP, HSRP and GLBP (P3-085 to P3-093)**
  - SOC & Security Implications of FHRP
- **51.2 ECMP Load Sharing and Asymmetric Sensor Blind Spots (P3-094 to P3-102)**
  - How ECMP Hashing Breaks SOC Visibility
- **51.3 Multicast Security & IGMP Snooping Risks (P3-103 to P3-111)**
- **Lab:** Lab 51.1: Detect FHRP Hijacking & Asymmetric ECMP Captures

### Ch 52 — Tunneling Protocols (GRE, IP-in-IP, L2TP) and VXLAN/EVPN Overlays

- **52.1 Encapsulation Tunnels: GRE, IP-in-IP, L2TP and 6in4 (P3-112 to P3-120)**
  - Tunnel MTU & PMTU Black Holes (P3-118)
- **52.2 Overlay Networks: VXLAN, EVPN & Spine-Leaf Fabrics (P3-121 to P3-139)**
  - VXLAN Packet Anatomy (Wire Level)
  - SOC & IR Visibility Challenges in Overlays
- **Lab:** Lab 52.1: Inspect Encapsulated Tunnels & VXLAN in `tshark`

### Ch 53 — Cloud Networking (VPCs, Security Groups, NACLs and Flow Logs)

- **53.1 VPC Architecture, Subnets & Route Tables (P3-140 to P3-142)**
- **53.2 Stateful Security Groups vs Stateless NACLs (P3-143)**
- **53.3 Cloud Endpoints, Peering, Metadata (`169.254.169.254`) & DNS (P3-144 to P3-146)**
- **53.4 Cloud Telemetry: VPC Flow Logs & Control-Plane Audit (P3-147, P3-148)**
  - What SOC Analysts Hunt in Cloud Network Telemetry
- **Lab:** Lab 53.1: Triage VPC Flow Logs for Scanning & Exfiltration

### Ch 54 — Virtual Switches, VM Networking and Hybrid Cloud Connectivity

- **54.1 Hypervisor vSwitches, VM Network Modes & Security Policies (P3-149 to P3-157)**
  - VM Network Modes (Lab & Malware Safety)
  - Critical vSwitch Security Policies (VMware / Hypervisor Hardening)
- **54.2 Hybrid Cloud Connectivity: IPsec VPNs, Direct Connect & DNS (P3-168 to P3-176)**
  - Hybrid Security & IR Considerations
- **Lab:** Lab 54.1: Audit Virtual Bridge Isolation & Check IKE/Hybrid VPN Health

### Ch 55 — Container and Kubernetes Networking Security

- **55.1 Container Networking Foundations & Docker Drivers (P3-158, P3-159)**
- **55.2 Kubernetes Network Model, CNI & Service Exposure (P3-160 to P3-164)**
- **55.3 Containing Lateral Movement with `NetworkPolicy` & eBPF (P3-165 to P3-167)**
  - Kubernetes & Container Troubleshooting / IR Triage
- **Lab:** Lab 55.1: Inspect Container Namespaces, `veth` Captures & K8s Exposure

### Ch 56 — Linux Host Networking and Live IR Triage

- **56.1 Interfaces, Addressing & Routing Triage (`iproute2`) (P3-177 to P3-180)**
  - Policy-Based Routing (`ip rule`)
- **56.2 Neighbor Cache & DNS Hijacking Checks (P3-181, P3-182)**
  - Linux Neighbor States (`ip neigh show`)
  - Tracing Linux Name Resolution (`nsswitch` -> `hosts` -> `systemd-resolved`)
- **56.3 Live Diagnostics, Driver Counters & Network Namespaces (P3-183 to P3-185)**
- **Lab:** Lab 56.1: 60-Second Linux Network Triage Script

### Ch 57 — Windows Host Networking and Live IR Triage

- **57.1 Interface, IP & Route Triage in PowerShell and CMD (P3-186 to P3-188)**
- **57.2 Windows DNS Cache, `hosts` File, NRPT & Proxy Hijacking (P3-189 to P3-192)**
- **57.3 Network Profiles & Native Packet Capture with `pktmon` (P3-193, P3-194)**
- **Lab:** Lab 57.1: Live Windows Endpoint Triage & `pktmon` Capture

### Ch 58 — Host Firewalls (Netfilter, iptables, nftables and Windows Defender Firewall)

- **58.1 Host Firewall Fundamentals & Windows Defender Firewall (P3-195 to P3-197)**
  - Auditing Windows Defender Firewall During IR
- **58.2 Linux Netfilter, `iptables`, `nftables`, UFW & `conntrack` (P3-198 to P3-201)**
  - `iptables` Tables & Actions (`DROP` vs `REJECT`)
  - Connection Tracking (`conntrack` States)
- **58.3 Host Firewall Logging, Rule Shadowing & IPv6 Parity (P3-202, P3-203)**
- **Lab:** Lab 58.1: Audit Rule Shadowing & Add Rate-Limited Logging

### Ch 59 — Sockets, Ephemeral Ports and TCP State Forensics

- **59.1 Socket Types, Wildcard Bindings & Unix/Raw Sockets (P3-204 to P3-206)**
  - `0.0.0.0` vs `127.0.0.1` Exposure Trap
- **59.2 Ephemeral Ports, `backlog` Queues & Non-Blocking I/O (P3-207 to P3-211)**
- **59.3 TCP Socket States Forensics (P3-212)**
- **Lab:** Lab 59.1: Diagnose Socket State Anomalies & Raw Listeners

### Ch 60 — Packet Capture Mastery (Wireshark, tshark and tcpdump)

- **60.1 Capture Formats, Placement & Capture vs Display Filters (P3-213 to P3-217)**
  - Top Wireshark / `tshark` Display Filters for SOC Triage
- **60.2 `tcpdump` & `tshark` Command Mastery (P3-218 to P3-220)**
- **60.3 Capture Quality & Interpretation Pitfalls (P3-221, P3-222)**
- **Lab:** Lab 60.1: CLI PCAP Triage Workflow Without GUI

### Ch 61 — Scanning (Nmap) and Network Telemetry (SNMPv3, NetFlow, IPFIX, sFlow)

- **61.1 Nmap Discovery, Port States & Scan Mechanics (P3-223 to P3-231)**
  - Scan Types Compared (What Hits Your IDS/Logs)
- **61.2 SNMP Security vs Network Flow Telemetry (NetFlow, IPFIX, sFlow) (P3-232 to P3-240)**
  - SNMP Versions & SOC Hardening
  - NetFlow v5/v9, IPFIX & sFlow (The SOC's Black Box Flight Recorder)
- **Lab:** Lab 61.1: Diff Authorized Scans & Analyze Flow Records

### Ch 62 — Network Performance Anomalies and Layered Incident Troubleshooting

- **62.1 Throughput, Latency, Loss & Benign vs Attack Clues (P3-241 to P3-249)**
  - Quick CLI Performance vs Anomaly Triage
- **62.2 Structured Layered Troubleshooting & Common Failure Patterns (P3-250 to P3-259)**
  - Instant Pattern Recognition Table for L1/L2 SOC & Ops
  - Key Troubleshooting & SOC Operational Metrics
- **Lab:** Lab 62.1: Layered Connectivity & MTU Black-Hole Verification

---

## Volume 4: SOC Blue Team, Forensics & Web/TLS Defence (Ch 63–82)

### Ch 63 — SOC Network Scripting and Management-Plane Auditing

- **63.1 Python Sockets & Safe TLS Inspection for SOC Triage (P4-001 to P4-011)**
  - Critical Socket & Framing Pitfalls in Triage Scripts
- **63.2 Management-Plane Security: RESTCONF, NETCONF & Config Drift (P4-012 to P4-021, P4-032)**
  - Securing & Auditing Device APIs
- **63.3 SSH Trust Risks: `AutoAddPolicy`, `authorized_keys` & Agent Forwarding (P4-022 to P4-031)**
- **Lab:** Lab 63.1: Python Socket Banner/Cert Triage & SSH Audit

### Ch 64 — Reconnaissance and Scanning Detection

- **64.1 Recon Geometries & Active vs Passive Footprinting (P4-042 to P4-045)**
- **64.2 TCP/UDP/OS Fingerprinting Packet Signatures (P4-046 to P4-050)**
  - Middlebox & NAT Distortion Caveat
- **64.3 Detecting Recon & Filtering Authorized Vulnerability Scanners (P4-051)**
- **Lab:** Lab 64.1: Catch Horizontal vs Vertical Scans in PCAP & Logs

### Ch 65 — Layer 2 Attacks and Defense (ARP Spoofing, Rogue DHCP and Starvation)

- **65.1 ARP Spoofing Mechanics, Limits & Detection (P4-052 to P4-056)**
  - Crucial Technical Limitations (Interview Favorites)
  - Detecting ARP Poisoning in SOC & Switch Telemetry
- **65.2 Rogue DHCP & DHCP Starvation Attacks (P4-057 to P4-060)**
- **65.3 Enterprise Layer 2 Defences & IR Playbook (P4-056, P4-060, P4-061)**
  - L2 Incident Response Playbook (P4-061)
- **Lab:** Lab 65.1: Spot Rogue DHCP Offers & ARP Poisoning in PCAP

### Ch 66 — DNS Attacks (Spoofing, Rebinding, Amplification) and IP Spoofing / uRPF

- **66.1 DNS Cache Poisoning, Rebinding & Fast-Flux Domains (P4-062 to P4-064)**
  - DNS Spoofing & Cache Poisoning
  - DNS Rebinding, Lookalike & Fast-Flux Abuse (SOC Detection Clues)
- **66.2 DNS Amplification & IP Spoofing Mechanics (P4-065, P4-068, P4-069)**
  - Why IP Spoofing Works on UDP/ICMP (and Fails Blindly on TCP)
- **66.3 Anti-Spoofing Controls: BCP 38 and uRPF (P4-070, P4-071)**
- **Lab:** Lab 66.1: Detect DNS Amplification, Rebinding & Spoofed-Source Bogons

### Ch 67 — DoS and DDoS Attacks, Detection Baselines and Mitigation

- **67.1 The Three DDoS Classes (Volumetric vs State vs L7) (P4-072 to P4-076)**
- **67.2 Detection Baselines & Legitimate Flash Crowds (P4-077)**
- **67.3 Mitigation Architecture & DDoS IR Playbook (P4-078 to P4-081)**
- **Lab:** Lab 67.1: Triage SYN Flood vs Slowloris vs Amplification Signals

### Ch 68 — Lateral Movement and Pivoting Detection and Containment

- **68.1 Credential Abuse & Remote Admin Channels (P4-082 to P4-085)**
  - Credential Attacks on the Wire
- **68.2 Pivoting & Network Tunneling (P4-086, P4-087)**
- **68.3 East-West Detection, Timeline & Containment (P4-088 to P4-091)**
  - High-Confidence Detection Signals
  - Rapid IR Containment Checklist
- **Lab:** Lab 68.1: Hunt Lateral Movement in Zeek / PCAP & Windows/Linux Logs

### Ch 69 — Detecting Network-Based Attacks (IDS/IPS Fundamentals and Evasion)

- **69.1 NIDS vs NIPS, Detection Methods & Sensor Placement (P4-092 to P4-094)**
  - Core Detection Methodologies
  - Sensor Placement Strategy
- **69.2 Snort/Suricata Rule Anatomy & Protocol Inspection (P4-095, P4-096)**
- **69.3 IDS Evasion, Blind Spots & Safe IPS Rollout (P4-097 to P4-101)**
  - Classic Attackers' Evasion Tricks
  - Safe IPS Prevention Rollout (Never Break Production!)
- **Lab:** Lab 69.1: Check Sensor Drops, Rule Replay & False-Positive Triage

### Ch 70 — Network Traffic Analysis (NTA) and NetFlow Triage for SOC

- **70.1 Packet vs Flow Telemetry & Wireshark Top-Down Workflow (P4-102 to P4-104)**
  - Wireshark 5-Minute Top-Down Triage (Never Scroll Packet #1->#100,000!)
- **70.2 TCP/UDP/ICMP & Application Metadata Clues (P4-105 to P4-107)**
- **70.3 Flow Baselines, Fan-Out / Fan-In & SOC Hunting Metrics (P4-108 to P4-111)**
- **Lab:** Lab 70.1: Execute 5-Minute NTA Triage on a Suspect PCAP

### Ch 71 — DNS Tunneling and Command-and-Control (C2) Detection

- **71.1 How DNS Tunneling & DNS C2 Work (P4-112 to P4-115)**
  - DNS Tunneling vs DGA (Interview Distinction)
- **71.2 Tunnel Indicators vs Legitimate False Positives (P4-114, P4-116)**
  - Five Key Indicators to Alert On
  - Watch Out for These Legitimate False Positives! (P4-116)
- **71.3 Hunting in Zeek `dns.log`, SIEM & Incident Mitigation (P4-117 to P4-121)**
  - Splunk SPL Pattern for DNS Tunneling Hunt
  - Containment & Mitigation Workflow (P4-121)
- **Lab:** Lab 71.1: Identify DNS Tunneling vs DGA vs False Positive

### Ch 72 — Identifying Beaconing, Jitter and Data Exfiltration Flows

- **72.1 Beaconing Mechanics, Jitter & Temporal Statistics (P4-122 to P4-126)**
  - What Is Jitter and How Do Analysts Catch It?
  - Rare & Suspicious Destination Context (Don't Alert on Time Alone!)
- **72.2 Legitimate Beaconing False Positives (P4-127)**
- **72.3 Data Exfiltration Flow Clues & End-to-End Pivot (P4-128 to P4-131)**
  - Splunk SPL: Hunting Jittered C2 Beacons (Inter-Arrival `streamstats` + `stdev`)
- **Lab:** Lab 72.1: Calculate Beacon Periodicity & Exfil Ratio in Shell / `tshark`

### Ch 73 — Analyzing Firewall, Proxy, DNS Logs and NAT Client Attribution

- **73.1 Anatomy of Firewall, Forward/Reverse Proxy & DNS Logs (P4-132 to P4-136)**
- **73.2 Timestamps, Clock Skew & NAT Client Attribution (P4-137, P4-138)**
  - Time Normalization Rule (`UTC ISO 8601`)
  - Step-by-Step NAT / VPN / DHCP Attribution Chain
- **73.3 Cross-Source Correlation & Log Pipeline Health (P4-139 to P4-141)**
  - Daily SOC Investigation Queries (Shell / `jq` / SPL Equivalents)
- **Lab:** Lab 73.1: Trace an Attacker Through NAT, Proxy & DNS Logs

### Ch 74 — Using Zeek (Bro) for SOC Traffic Analysis

- **74.1 Zeek Architecture & Core Log Files (P4-142 to P4-144)**
- **74.2 Decoding `conn.log`: `conn_state` and `history` (P4-145)**
  - Reading `history` (Uppercase = Originator/Client, Lowercase = Responder/Server)
- **74.3 File Extraction, Pivoting & Sensor Tuning (P4-146 to P4-151)**
  - Zeek Tuning (`capture_loss.log`)
- **Lab:** Lab 74.1: End-to-End Zeek `uid` Pivot Workflow

### Ch 75 — Using Suricata for IDS/IPS Monitoring, Rule Writing and Tuning

- **75.1 Suricata Architecture, `HOME_NET` & EVE JSON Schema (P4-152, P4-157, P4-161)**
  - Correlating Suricata & Zeek via **`community_id`**
- **75.2 Suricata Rule Syntax, Keywords & `flowbits` (P4-153 to P4-156)**
  - Must-Know Rule Keywords for Interviews & Tuning
- **75.3 Rule Lifecycle, Tuning & False-Positive Suppression (P4-158 to P4-160)**
- **Lab:** Lab 75.1: Write, Test & Tune a Custom Suricata Rule Offline

### Ch 76 — SIEM Integration, Log Normalization and Splunk SPL Correlation

- **76.1 SIEM Architecture, Collection & Normalization (`CIM` / `ECS`) (P4-162 to P4-165)**
- **76.2 Splunk SPL Mastery & Performance Traps (P4-166, P4-167, P4-169)**
  - Essential Splunk SPL Commands Every SOC Analyst Must Know
  - Interview Trap: Why Avoid `join` and `transaction` in Scheduled Correlation Rules?
- **76.3 Correlation Rules, RBA & SIEM Governance (P4-167, P4-168, P4-170, P4-171)**
- **Lab:** Lab 76.1: Write Multi-Signal SPL Correlation & Replace Slow `join`

### Ch 77 — Detection Engineering (Sigma, MITRE ATT&CK) and Threat Hunting

- **77.1 Detection Engineering Lifecycle & MITRE ATT&CK (P4-172, P4-173)**
  - MITRE ATT&CK Mapping Caveat (Interview Gold!)
- **77.2 Detection-as-Code with Sigma & Precision/Recall Metrics (P4-174 to P4-176)**
  - Precision vs Recall Trade-Off
- **77.3 Hypothesis-Driven Threat Hunting & Purple Teaming (P4-177 to P4-181)**
  - Closing the Hunt Loop (Never Hunt Without Output!)
- **Lab:** Lab 77.1: Convert a Hunt Query into a Detection-as-Code Fixture Checklist

### Ch 78 — Network Forensics, PCAP Tools and Chain of Custody

- **78.1 Forensic Packet Toolbelt & File Carving (P4-182 to P4-187)**
  - Verifying Carved Files & Magic Bytes
- **78.2 Evidence Preservation, Order of Volatility & Chain of Custody (P4-189, P4-192 to P4-201)**
  - The Golden Rules of Forensic Integrity
  - Order of Volatility for Live Network Evidence (Collect Fastest-Vanishing First!)
- **Lab:** Lab 78.1: Forensically Acquire, Hash, Slice & Carve an Incident PCAP

### Ch 79 — PCAP Attack Reconstruction, Alert Validation and Incident Reporting

- **79.1 Reconstructing the Attack Kill Chain from PCAP (P4-202 to P4-211)**
- **79.2 Alert Validation, Scope, Dwell Time & Containment (P4-212 to P4-217)**
  - Triage Prioritization Matrix
  - Key Incident Timeline Metrics
- **79.3 Incident Report Structure & Post-Incident Review (P4-218 to P4-221)**
- **Lab:** Lab 79.1: Build a Reproducible Timeline Table from PCAP + Logs

### Ch 80 — Secure Web Communication (HTTPS, HSTS, Security Headers and CORS)

- **80.1 TLS Hygiene, HSTS & Browser Security Headers (P4-222 to P4-225, P4-229)**
- **80.2 Same-Origin Policy (SOP) & Dangerous CORS Misconfigurations (P4-226 to P4-228)**
  - Three Critical CORS Exploits SOC & AppSec Must Catch!
- **80.3 Testing & Monitoring Web Security Headers (P4-230, P4-231)**
  - SOC Detection Signals
- **Lab:** Lab 80.1: Audit Live TLS Hygiene & CORS Reflections Safely

### Ch 81 — OWASP Network-Web Attacks and API Security for SOC (SSRF, Smuggling, BOLA, JWT)

- **81.1 SSRF, HTTP Request Smuggling & Host Header Attacks (P4-232 to P4-241)**
  - 1. Server-Side Request Forgery (SSRF)
  - 2. HTTP Request Smuggling (`CL.TE` vs `TE.CL`)
  - 3. Host Header Injection, CRLF, Open Redirects & Framing
- **81.2 API Top Security Flaws & JWT Exploitation (P4-242 to P4-251)**
  - JWT (`Header.Payload.Signature`) Security Traps (P4-248)
- **Lab:** Lab 81.1: Hunt SSRF, Host Poisoning & BOLA Enumeration in Web/API Logs

### Ch 82 — Encrypted Traffic Analysis (JA3/JA4, ECH, QUIC), IPv6 Security and BGP Hijack Monitoring

- **82.1 TLS Handshake Metadata & JA3 / JA3S / JA4 Fingerprinting (P4-282 to P4-285, P4-289 to P4-291)**
  - Certificate & Behavior Signals Over Encrypted Channels (P4-285, P4-288)
- **82.2 ECH, QUIC & Privacy-Aware Encrypted Visibility (P4-286, P4-287)**
- **82.3 IPv6 Rogue RA Attacks & BGP Hijacking IR (P4-255, P4-260, P4-268 to P4-271)**
  - IPv6 Security & Dual-Stack Blind Spots (Mod 100)
  - BGP Hijacking, Route Leaks & RPKI Monitoring (Mod 101)
- **Lab:** Lab 82.1: Extract TLS SNI, JA3 & IPv6 Rogue RA Clues in `tshark` / Zeek
