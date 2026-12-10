export const TICKETS = [
  {
    id: "D2-01",
    day: 2,
    priority: "Medium",
    objective: "Obj 1.4 — Management Consoles (Disk Management)",
    title: "New 1TB SSD isn't showing up in File Explorer",
    requester: "Elena Rostova",
    department: "Media & Design",
    description:
      "Hey IT! I just installed a brand-new 1TB internal SSD in my PC. Windows boots fine, and the drive shows up in BIOS, but when I open File Explorer I only see my C: drive. Did I buy a broken drive?",
    clues: `> What you see on Elena's PC:
- File Explorer: Only shows Local Disk (C:)
- Disk Management: Shows "Disk 1 — Not Initialized / Unallocated"`,
    kb: {
      id: "KB-1042",
      title: "New Internal Drive Not Visible in File Explorer",
      prompts: [
        "What Windows Management Console (and Run command) do you open to prepare a new drive?",
        "What are the 3 basic steps needed to make an 'Unallocated' drive appear in File Explorer? (Hint: Initialize -> Create a ______ -> ______ the drive)"
      ]
    },
    instructorKey: {
      rootCause:
        "Brand-new drives are uninitialized and unformatted out of the box, so File Explorer won't show them yet.",
      technicalSteps: [
        "Open Disk Management (Win + R -> diskmgmt.msc).",
        "Right-click Disk 1 and select Initialize Disk (GPT for modern systems, or MBR).",
        "Right-click the Unallocated space and select New Simple Volume (assign a drive letter like D:).",
        "Format the volume (NTFS) so Windows can store files on it."
      ],
      modelCustomerReply:
        "Hi Elena — good news, your new SSD isn't broken! Brand-new drives just need a quick one-time setup in Windows before they appear in File Explorer. I'll open Disk Management to initialize and format it so it shows up as your new D: drive in just a couple of minutes."
    }
  },
  {
    id: "D2-02",
    day: 2,
    priority: "High",
    objective: "Obj 1.5 — Network Command-Line Tools",
    title: "Can reach a server by IP address, but not by name",
    requester: "Devon Brooks",
    department: "Operations",
    description:
      "I can't open our company portal at portal.corp.local in Chrome. My coworker told me to type the server's IP address (10.10.20.15) instead, and that actually loaded! Why does the IP work, but the name doesn't?",
    clues: `> Command Prompt Results:
- ping 10.10.20.15        --> Reply received! (Network connection works)
- ping portal.corp.local  --> "Ping request could not find host"`,
    kb: {
      id: "KB-1058",
      title: "Troubleshooting Name Resolution vs. IP Connectivity",
      prompts: [
        "If you can ping an IP address but NOT a domain name, what service is failing? (DHCP or DNS?)",
        "Which command-line tool from tonight's lesson is used specifically to test name resolution? (Hint: ipconfig, ping, nslookup, or netstat?)",
        "What command shows you which DNS server the computer is currently using?"
      ]
    },
    instructorKey: {
      rootCause:
        "DNS (name resolution) failure. The computer has a working network connection, but it cannot translate hostnames into IP addresses.",
      technicalSteps: [
        "Run ipconfig /all to check the configured DNS server address.",
        "Run nslookup portal.corp.local to test DNS name resolution directly.",
        "Verify the network adapter is set to obtain DNS automatically via DHCP (or fix the incorrect static DNS entry).",
        "Re-test by pinging portal.corp.local."
      ],
      modelCustomerReply:
        "Hi Devon — the network itself is working fine, which is why the IP address still loads. Your computer is just having trouble with DNS, which acts like the internet's phonebook for translating names into IP addresses. I'm going to check and refresh your DNS settings so you can use normal web addresses again."
    }
  },
  {
    id: "D2-03",
    day: 2,
    priority: "Medium",
    objective: "Obj 1.7 — Windows Networking & Firewall",
    title: "Shared folders and office app are blocked on office Wi-Fi",
    requester: "Priya Nair",
    department: "Accounting",
    description:
      "I just got back from a work trip and reconnected to our office Wi-Fi. Now I can't see any of our shared office folders, and our accounting app says it's being blocked.",
    clues: `> Windows Settings -> Network & Internet:
- Wi-Fi Network: Corp-Office-5G
- Network Profile: Set to "Public"
- Network Discovery & File Sharing: OFF`,
    kb: {
      id: "KB-1071",
      title: "Network Profiles & Windows Defender Firewall Exceptions",
      prompts: [
        "Why is the 'Public' network profile causing this problem on a trusted office network?",
        "Which network profile should you switch it to? (Public or Private?)",
        "If the accounting app is still blocked after switching profiles, where in Windows do you go to allow a specific app through?"
      ]
    },
    instructorKey: {
      rootCause:
        "The office Wi-Fi is set to the Public network profile, which disables Network Discovery/File Sharing and applies strict Windows Defender Firewall blocking rules.",
      technicalSteps: [
        "Go to Settings -> Network & Internet -> Wi-Fi -> Corp-Office-5G properties.",
        "Change the Network Profile from Public to Private.",
        "Verify Network Discovery is turned ON so shared folders are visible.",
        "If needed, open Windows Defender Firewall -> Allow an app through the firewall and check the Private box for the accounting app."
      ],
      modelCustomerReply:
        "Hi Priya — welcome back! Windows accidentally marked our office Wi-Fi as a 'Public' network (like a coffee shop), which automatically locks down shared folders and local apps to keep you safe. I'll switch it back to a Private network and check the firewall exception so your folders and app work right away."
    }
  },
  {
    id: "D2-04",
    day: 2,
    priority: "High",
    objective: "Obj 3.1 — Troubleshoot Windows OS Problems",
    title: "Black screen right after a graphics driver update",
    requester: "Marcus Vance",
    department: "Engineering",
    description:
      "I installed a new graphics driver update this morning and restarted. I see the Windows logo spin, and then the screen goes completely black. I can still hear Windows startup sounds!",
    clues: `> Observed Symptoms:
- Issue started immediately after a graphics driver update.
- Hardware is powered on and Windows is loading in the background.`,
    kb: {
      id: "KB-1094",
      title: "Black Screen After Graphics Driver Update",
      prompts: [
        "What Windows startup mode loads only basic drivers so you can get a working screen?",
        "Once you are in, which Management Console lets you undo ('Roll Back') the bad graphics driver?",
        "Bonus: What command-line tool scans and repairs corrupted Windows system files if the issue continues? (Hint: sfc ______ )"
      ]
    },
    instructorKey: {
      rootCause:
        "A faulty or incompatible graphics driver update is preventing Windows from displaying the desktop.",
      technicalSteps: [
        "Boot into Safe Mode (via Windows Recovery Environment -> Troubleshoot -> Advanced Options -> Startup Settings) so Windows loads basic display drivers.",
        "Open Device Manager (devmgmt.msc) -> Display adapters -> Properties -> Driver tab -> click Roll Back Driver.",
        "Restart normally to confirm the screen returns.",
        "Bonus: Run sfc /scannow in an elevated Command Prompt if system file corruption is suspected."
      ],
      modelCustomerReply:
        "Hi Marcus — since you can still hear Windows sounds, your PC and files are safe; the new graphics driver just isn't working properly. I'm going to start your computer in Safe Mode using basic display drivers and roll that update back to the previous working version."
    }
  }
];
