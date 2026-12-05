/**
 * IT Made Easy — 24 Interleaved Interactive Challenges (3 per session, RO & EN)
 * Modes: 'choice' | 'multi' | 'spot' | 'input' | 'order'
 */
export const IT_MADE_EASY_CHALLENGES = {
  // ================= SESSION 1: CPU =================
  'it-s1-1': {
    mode: 'order',
    tag: 'CPU · Ciclul de Execuție',
    ro: {
      title: 'Ordinea Ciclului de Instrucțiuni CPU',
      prompt: 'Pune în ordinea corectă cele 3 faze fundamentale pe care procesorul le repetă de miliarde de ori pe secundă:',
      steps: ['Fetch (Preluare instrucțiune din RAM)', 'Decode (Decodificare în Unitatea de Control)', 'Execute (Executare în ALU / Registre)'],
      hint: 'Mai întâi CPU-ul aduce instrucțiunea, apoi o înțelege și abia la final o execută.',
      explanation: 'Orice instrucțiune trece prin ciclul Fetch → Decode → Execute (uneori urmat de Writeback).'
    },
    en: {
      title: 'CPU Instruction Cycle Order',
      prompt: 'Place the 3 fundamental phases that a CPU repeats billions of times per second in the correct order:',
      steps: ['Fetch (Load instruction from RAM)', 'Decode (Interpret in Control Unit)', 'Execute (Run in ALU / Registers)'],
      hint: 'First the CPU fetches the instruction, then decodes what it means, and finally executes it.',
      explanation: 'Every machine instruction follows Fetch → Decode → Execute (optionally followed by Writeback).'
    }
  },
  'it-s1-2': {
    mode: 'choice',
    tag: 'CPU · Arhitectură',
    answer: 1,
    ro: {
      title: 'Unde se execută operația 15 + 27 și comparația x > 10?',
      prompt: 'Care componentă internă a procesorului realizează efectiv calculele matematice și comparațiile logice?',
      options: ['Control Unit (CU)', 'ALU (Arithmetic Logic Unit)', 'SSD Controller', 'BIOS / UEFI'],
      hint: 'Numele componentei conține cuvintele „Arithmetic” și „Logic”.',
      explanation: 'ALU (Unitatea Aritmetică și Logică) execută operațiile aritmetice (+, -, *, /) și logice (AND, OR, comparații).'
    },
    en: {
      title: 'Where do 15 + 27 and x > 10 execute?',
      prompt: 'Which internal CPU component performs arithmetic calculations and logical comparisons?',
      options: ['Control Unit (CU)', 'ALU (Arithmetic Logic Unit)', 'SSD Controller', 'BIOS / UEFI'],
      hint: 'Its name literally contains "Arithmetic" and "Logic".',
      explanation: 'The ALU (Arithmetic Logic Unit) executes arithmetic (+, -, *, /) and logical (AND, OR, comparisons) operations.'
    }
  },
  'it-s1-3': {
    mode: 'input',
    tag: 'CPU · Frecvență',
    accepted: ['3000', '3000 mhz', '3,000'],
    ro: {
      title: 'Conversie Frecvență: GHz → MHz',
      prompt: 'Un procesor rulează la 3.0 GHz. Câte MHz reprezintă această frecvență? (scrie doar numărul)',
      placeholder: 'Ex: 3000',
      hint: '1 GHz = 1000 MHz.',
      explanation: '3.0 GHz × 1000 = 3000 MHz, adică 3 miliarde de cicluri de ceas pe secundă.'
    },
    en: {
      title: 'Clock Speed Conversion: GHz → MHz',
      prompt: 'A CPU runs at 3.0 GHz. How many MHz is that? (type the number)',
      placeholder: 'e.g. 3000',
      hint: '1 GHz = 1000 MHz.',
      explanation: '3.0 GHz × 1000 = 3000 MHz, meaning 3 billion clock cycles per second.'
    }
  },

  // ================= SESSION 2: MEMORY =================
  'it-s2-1': {
    mode: 'order',
    tag: 'Memorie · Ierarhie',
    ro: {
      title: 'Piramida Vitezei Memoriei (de la cea mai rapidă la cea mai lentă)',
      prompt: 'Ordonează tipurile de memorie de la cea mai mică latență (cea mai rapidă) spre cea mai mare capacitate (cea mai lentă):',
      steps: ['Registre CPU', 'Cache L1 / L2 / L3', 'RAM (DDR5)', 'SSD NVMe'],
      hint: 'Cu cât memoria este mai aproape fizic de nucleele CPU, cu atât este mai rapidă.',
      explanation: 'Ierarhia reală: Registre (<1 ns) → Cache L1/L2/L3 (~1–15 ns) → RAM (~50–100 ns) → SSD NVMe (~50.000+ ns).'
    },
    en: {
      title: 'Memory Speed Hierarchy (Fastest to Slowest)',
      prompt: 'Order these memory layers from lowest latency (fastest) to highest capacity (slowest):',
      steps: ['CPU Registers', 'L1 / L2 / L3 Cache', 'RAM (DDR5)', 'NVMe SSD'],
      hint: 'The closer memory sits physically to the CPU cores, the faster it is.',
      explanation: 'Real latency hierarchy: Registers (<1 ns) → L1/L2/L3 Cache (~1–15 ns) → RAM (~50–100 ns) → NVMe SSD (~50,000+ ns).'
    }
  },
  'it-s2-2': {
    mode: 'choice',
    tag: 'Memorie · Volatilitate',
    answer: 2,
    ro: {
      title: 'Ce se întâmplă la o pană bruscă de curent?',
      prompt: 'Editezi un raport de testare nesalvat când dispare curentul. De ce se pierd modificările nesalvate, dar fișierul salvat anterior rămâne?',
      options: [
        'SSD-ul este memorie volatilă',
        'Procesorul șterge fișierele vechi la repornire',
        'RAM-ul este memorie volatilă (își pierde conținutul fără energie), în timp ce SSD-ul este non-volatil',
        'Cache-ul L3 salvează automat documentele pe disk'
      ],
      hint: 'Gândește-te la diferența dintre memorie volatilă și non-volatilă.',
      explanation: 'Datele deschise și nesalvate trăiesc în RAM (volatil). Doar ce a fost scris pe SSD/HDD (non-volatil) supraviețuiește opririi curentului.'
    },
    en: {
      title: 'What happens during a sudden power outage?',
      prompt: 'You are editing an unsaved test report when power cuts out. Why are unsaved edits lost while the previously saved file survives?',
      options: [
        'SSDs are volatile memory',
        'The CPU deletes old files on reboot',
        'RAM is volatile (loses data without power), whereas SSDs are non-volatile',
        'L3 Cache automatically saves documents to disk'
      ],
      hint: 'Recall the difference between volatile and non-volatile storage.',
      explanation: 'Open unsaved edits live in RAM (volatile). Only data flushed to SSD/HDD (non-volatile) survives power loss.'
    }
  },
  'it-s2-3': {
    mode: 'spot',
    tag: 'Memorie · Diagnostic QA',
    answer: 2,
    ro: {
      title: 'Găsește afirmația greșită despre Memorie și Magistrale',
      prompt: 'Un coleg a scris 4 notițe despre memorie. Apasă pe singura linie INCORECTĂ tehnic:',
      artifactTitle: 'memory_notes.txt',
      lines: [
        'L1 Cache este mai mic dar mult mai rapid decât memoria RAM.',
        'RAM stochează procesele și datele active ale aplicațiilor care rulează acum.',
        'Creșterea memoriei RAM crește automat frecvența în GHz a procesorului.',
        'Swap / Pagefile mută temporar pagini din RAM pe disk când RAM-ul se umple.'
      ],
      hint: 'RAM-ul ajută la multitasking și evită swap-ul, dar nu modifică ceasul CPU.',
      explanation: 'Mai mult RAM previne încetinirea cauzată de swap, dar nu modifică frecvența (GHz) procesorului.'
    },
    en: {
      title: 'Spot the False Statement About Memory & Buses',
      prompt: 'A teammate wrote 4 notes about memory. Click the single technically INCORRECT line:',
      artifactTitle: 'memory_notes.txt',
      lines: [
        'L1 Cache is smaller but significantly faster than system RAM.',
        'RAM stores active processes and data for currently running applications.',
        'Adding more RAM automatically increases the CPU clock speed in GHz.',
        'Swap / Pagefile temporarily moves RAM pages to disk when RAM fills up.'
      ],
      hint: 'More RAM improves multitasking and avoids swapping, but does not change CPU clock speed.',
      explanation: 'More RAM prevents disk-swap slowdowns, but it never alters the CPU clock frequency (GHz).'
    }
  },

  // ================= SESSION 3: BINARY & LOGIC GATES =================
  'it-s3-1': {
    mode: 'input',
    tag: 'Binar · Conversie',
    accepted: ['22'],
    ro: {
      title: 'Conversie Binar → Zecimal',
      prompt: 'Ce valoare zecimală (baza 10) reprezintă numărul binar 10110?',
      placeholder: 'Scrie numărul în baza 10...',
      hint: '1×16 + 0×8 + 1×4 + 1×2 + 0×1.',
      explanation: '10110₂ = 16 + 0 + 4 + 2 + 0 = 22₁₀.'
    },
    en: {
      title: 'Binary → Decimal Conversion',
      prompt: 'What decimal (base-10) number does the binary value 10110 represent?',
      placeholder: 'Type the base-10 number...',
      hint: '1×16 + 0×8 + 1×4 + 1×2 + 0×1.',
      explanation: '10110₂ = 16 + 0 + 4 + 2 + 0 = 22₁₀.'
    }
  },
  'it-s3-2': {
    mode: 'input',
    tag: 'Binar · Capacitate',
    accepted: ['256'],
    ro: {
      title: 'Câte valori distincte încap într-un Byte (8 biți)?',
      prompt: 'Un octet (1 Byte = 8 biți) reprezintă intervalul 0..255. Câte valori distincte în total (2⁸) poate codifica?',
      placeholder: 'Ex: 256',
      hint: 'Calculează 2 la puterea 8 (și nu uita să incluzi și 0!).',
      explanation: '2⁸ = 256 valori distincte (de la 00000000 = 0 până la 11111111 = 255).'
    },
    en: {
      title: 'How many distinct values fit in 1 Byte (8 bits)?',
      prompt: 'A byte (8 bits) covers 0..255. How many distinct values in total (2⁸) can it encode?',
      placeholder: 'e.g. 256',
      hint: 'Calculate 2 to the power of 8 (remember to count 0!).',
      explanation: '2⁸ = 256 distinct values (from 00000000 = 0 up to 11111111 = 255).'
    }
  },
  'it-s3-3': {
    mode: 'choice',
    tag: 'Porți Logice · XOR',
    answer: 2,
    ro: {
      title: 'Rezultatul Porții Logice XOR',
      prompt: 'Ce returnează poarta logică XOR atunci când ambele intrări sunt 1 (1 XOR 1)?',
      options: ['1 (Adevărat)', 'Eroare de overflow', '0 (Fals)', 'Depinde de sistemul de operare'],
      hint: 'XOR (Exclusive OR) returnează 1 DOAR când intrările sunt diferite.',
      explanation: 'XOR returnează 1 doar dacă exact una dintre intrări este 1 (0⊕1=1, 1⊕0=1). Când ambele sunt egale (1⊕1 sau 0⊕0), rezultatul este 0.'
    },
    en: {
      title: 'XOR Logic Gate Output',
      prompt: 'What does an XOR gate output when both inputs are 1 (1 XOR 1)?',
      options: ['1 (True)', 'Overflow error', '0 (False)', 'Depends on the OS'],
      hint: 'XOR (Exclusive OR) outputs 1 ONLY when the inputs are different.',
      explanation: 'XOR outputs 1 only when inputs differ (0⊕1=1, 1⊕0=1). When both match (1⊕1 or 0⊕0), the output is 0.'
    }
  },

  // ================= SESSION 4: OPERATING SYSTEM =================
  'it-s4-1': {
    mode: 'choice',
    tag: 'OS · Procese vs Thread-uri',
    answer: 1,
    ro: {
      title: 'Proces vs. Thread — Izolarea Memoriei',
      prompt: 'Care este diferența principală dintre două procese separate și două thread-uri din același proces?',
      options: [
        'Thread-urile nu pot rula pe CPU-uri multi-core',
        'Procesele au spațiu de memorie izolat, pe când thread-urile aceluiași proces partajează memoria (heap)',
        'Procesele nu au PID în sistemul de operare',
        'Nu există nicio diferență tehnică'
      ],
      hint: 'Gândește-te de ce un tab de Chrome care crapă nu închide tot browserul (procese izolate).',
      explanation: 'Procesele au memorie separată (izolare de securitate și stabilitate), în timp ce thread-urile din același proces partajează memoria, fiind mai rapide dar expuse la race conditions.'
    },
    en: {
      title: 'Process vs. Thread — Memory Isolation',
      prompt: 'What is the core difference between two separate processes and two threads inside the same process?',
      options: [
        'Threads cannot run on multi-core CPUs',
        'Processes have isolated memory spaces, whereas threads in the same process share heap memory',
        'Processes do not have a PID in the OS',
        'There is no technical difference'
      ],
      hint: 'Think about why one crashing Chrome tab does not crash the whole browser.',
      explanation: 'Processes have isolated memory spaces for stability and security; threads within a process share memory, making them lighter but vulnerable to race conditions.'
    }
  },
  'it-s4-2': {
    mode: 'spot',
    tag: 'OS · Deadlock',
    answer: 3,
    ro: {
      title: 'Găsește momentul în care apare Deadlock-ul',
      prompt: 'Inspectează secvența de execuție a două thread-uri de backend. Apasă pe linia care declanșează blocajul definitiv (Deadlock):',
      artifactTitle: 'thread_trace.log',
      lines: [
        'T1: blochează resursa A (DB_Orders)',
        'T2: blochează resursa B (DB_Payments)',
        'T1: solicită resursa B -> așteaptă eliberarea de către T2',
        'T2: solicită resursa A -> așteaptă eliberarea de către T1 (ciclu închis!)'
      ],
      hint: 'Deadlock-ul se închide exact când apare așteptarea circulară.',
      explanation: 'La linia 4 se formează așteptarea circulară: T1 așteaptă după T2, iar T2 așteaptă după T1 — niciunul nu mai poate continua.'
    },
    en: {
      title: 'Spot the Exact Moment Deadlock Occurs',
      prompt: 'Inspect this backend thread trace. Click the line that completes the permanent Deadlock:',
      artifactTitle: 'thread_trace.log',
      lines: [
        'T1: acquires lock on Resource A (DB_Orders)',
        'T2: acquires lock on Resource B (DB_Payments)',
        'T1: requests Resource B -> waits for T2 to release it',
        'T2: requests Resource A -> waits for T1 to release it (circular wait!)'
      ],
      hint: 'Deadlock happens the moment a circular wait dependency closes.',
      explanation: 'Line 4 completes the circular wait: T1 waits on T2 while T2 waits on T1 — neither can ever proceed.'
    }
  },
  'it-s4-3': {
    mode: 'choice',
    tag: 'OS · Kernel vs User Space',
    answer: 0,
    ro: {
      title: 'De ce aplicațiile cer acces hardware prin System Calls?',
      prompt: 'O aplicație Python sau un browser rulează în User Space. Cum citește un fișier de pe SSD?',
      options: [
        'Trimite un System Call către Kernel, care verifică permisiunile și accesează driverul hardware',
        'Accesează direct sectoarele SSD fără să întrebe Sistemul de Operare',
        'Scrie direct în BIOS',
        'Recompilează kernel-ul Linux la fiecare citire'
      ],
      hint: 'Kernel-ul este „paznicul” privilegiat (Ring 0) al hardware-ului.',
      explanation: 'Aplicațiile din User Space (Ring 3) nu pot atinge direct hardware-ul; ele invocă System Calls (ex: open, read) procesate securizat de Kernel (Ring 0).'
    },
    en: {
      title: 'Why do apps access hardware via System Calls?',
      prompt: 'A Python script or browser runs in User Space. How does it read a file from the SSD?',
      options: [
        'It makes a System Call to the Kernel, which checks permissions and talks to the hardware driver',
        'It reads SSD sectors directly bypassing the OS',
        'It writes directly into BIOS',
        'It recompiles the Linux kernel on every read'
      ],
      hint: 'The Kernel is the privileged gatekeeper (Ring 0) of all hardware.',
      explanation: 'User Space apps (Ring 3) cannot touch hardware directly; they invoke System Calls (e.g., open, read) handled safely by the Kernel (Ring 0).'
    }
  },

  // ================= SESSION 5: LANGUAGES & COMPILATION =================
  'it-s5-1': {
    mode: 'choice',
    tag: 'Limbaje · Compilare vs Interpretare',
    answer: 2,
    ro: {
      title: 'Cum rulează Java și Kotlin pe orice sistem de operare?',
      prompt: 'De ce același fișier .jar compilat pe Windows rulează identic pe un server Linux de CI/CD?',
      options: [
        'Pentru că Linux convertește automat fișiere .exe',
        'Pentru că Java este 100% interpretat linie cu linie din sursă',
        'Codul este compilat în Bytecode (.class/.jar) care este executat de JVM-ul specific fiecărui OS',
        'Pentru că nu folosește memorie RAM'
      ],
      hint: 'Gândește-te la principiul „Write Once, Run Anywhere” și la rolul JVM.',
      explanation: 'Compilatorul javac/kotlinc produce Bytecode portabil, iar JVM (cu JIT compiler) îl traduce în cod mașină nativ pe fiecare OS.'
    },
    en: {
      title: 'How do Java and Kotlin run on any OS?',
      prompt: 'Why does the same .jar compiled on Windows run identically on a Linux CI/CD runner?',
      options: [
        'Linux natively executes Windows .exe files',
        'Java is interpreted directly from raw .java text',
        'Source code compiles to portable Bytecode (.class/.jar) executed by each OS-specific JVM',
        'Because JVM programs do not use RAM'
      ],
      hint: 'Remember "Write Once, Run Anywhere" and the role of the JVM.',
      explanation: 'javac/kotlinc outputs portable Bytecode, and the local JVM (with its JIT compiler) executes it natively on any OS.'
    }
  },
  'it-s5-2': {
    mode: 'multi',
    tag: 'Limbaje · Tipizare',
    answer: [0, 2],
    ro: {
      title: 'Alege limbajele cu Tipizare Statică',
      prompt: 'Selectează TOATE limbajele în care tipurile variabilelor sunt verificate la compilare (înainte de execuție):',
      options: ['TypeScript', 'Python', 'Java', 'JavaScript (plain)'],
      hint: 'TypeScript și Java prind erorile de tip înainte să rulezi testele.',
      explanation: 'TypeScript și Java au tipizare statică (erorile de tip se prind la compilare). Python și JavaScript pur au tipizare dinamică (la runtime).'
    },
    en: {
      title: 'Select the Statically Typed Languages',
      prompt: 'Select ALL languages where variable types are checked at compile time (before execution):',
      options: ['TypeScript', 'Python', 'Java', 'Plain JavaScript'],
      hint: 'TypeScript and Java catch type mismatches before tests even run.',
      explanation: 'TypeScript and Java are statically typed (compile-time checks). Python and plain JavaScript are dynamically typed (runtime checks).'
    }
  },
  'it-s5-3': {
    mode: 'order',
    tag: 'Compilare · Pipeline',
    ro: {
      title: 'Drumul codului sursă până la execuție (C / Rust / Go)',
      prompt: 'Ordonează etapele transformării unui program compilat nativ:',
      steps: ['Cod sursă (.c / .rs / .go)', 'Compilator (verificare sintaxă & tipuri)', 'Cod mașină / Executabil binar', 'Execuție directă pe CPU'],
      hint: 'Pornești de la textul scris de om și ajungi la instrucțiunile binare pe CPU.',
      explanation: 'Codul sursă este analizat și tradus de compilator într-un executabil binar, pe care OS-ul îl încarcă în RAM pentru execuție pe CPU.'
    },
    en: {
      title: 'From Source Code to Execution (C / Rust / Go)',
      prompt: 'Order the stages of a natively compiled program:',
      steps: ['Source code (.c / .rs / .go)', 'Compiler (syntax & type checking)', 'Machine code / Binary executable', 'Direct execution on CPU'],
      hint: 'Start from human-readable text and end with binary instructions on the CPU.',
      explanation: 'Source code is parsed and compiled into a native binary executable, which the OS loads into RAM to execute directly on the CPU.'
    }
  },

  // ================= SESSION 6: GRAPHICS & PERIPHERALS =================
  'it-s6-1': {
    mode: 'choice',
    tag: 'GPU vs CPU',
    answer: 1,
    ro: {
      title: 'De ce GPU-ul domină atât jocurile cât și AI-ul?',
      prompt: 'Care este avantajul arhitectural major al unui GPU față de un CPU?',
      options: [
        'Are doar 2 nuclee foarte mari',
        'Are mii de nuclee mai simple optimizate pentru calcule matematice masiv paralele (matrice / pixeli)',
        'Nu are nevoie de memorie video (VRAM)',
        'Înlocuiește complet sistemul de operare'
      ],
      hint: 'CPU = câteva nuclee geniale (serial); GPU = mii de nuclee în paralel.',
      explanation: 'GPU-urile execută mii de operații matematice identice simultan (SIMD) — ideal atât pentru randarea a milioane de pixeli, cât și pentru rețele neurale AI.'
    },
    en: {
      title: 'Why do GPUs dominate both gaming and AI?',
      prompt: 'What is the primary architectural advantage of a GPU over a CPU?',
      options: [
        'It has only 2 huge cores',
        'It has thousands of simpler cores built for massively parallel math (matrices & pixels)',
        'It requires no video memory (VRAM)',
        'It completely replaces the Operating System'
      ],
      hint: 'CPU = a few genius cores (serial); GPU = thousands of parallel workers.',
      explanation: 'GPUs run thousands of parallel math operations simultaneously — ideal for both rendering millions of pixels and training/running AI neural networks.'
    }
  },
  'it-s6-2': {
    mode: 'input',
    tag: 'Grafică · Rezoluție',
    accepted: ['2073600', '2,073,600', '2.073.600'],
    ro: {
      title: 'Calcul Pixeli Full HD (1920 × 1080)',
      prompt: 'Câți pixeli în total conține un singur cadru (frame) la rezoluție Full HD (1920 × 1080)?',
      placeholder: 'Ex: 2073600',
      hint: 'Înmulțește 1920 cu 1080 (~2.07 milioane pixeli).',
      explanation: '1920 × 1080 = 2.073.600 pixeli. La 60 FPS, GPU-ul calculează peste 124 de milioane de pixeli pe secundă!'
    },
    en: {
      title: 'Full HD Pixel Count (1920 × 1080)',
      prompt: 'How many total pixels are rendered in a single Full HD (1920 × 1080) frame?',
      placeholder: 'e.g. 2073600',
      hint: 'Multiply 1920 by 1080 (~2.07 million pixels).',
      explanation: '1920 × 1080 = 2,073,600 pixels. At 60 FPS, the GPU computes over 124 million pixels every second!'
    }
  },
  'it-s6-3': {
    mode: 'choice',
    tag: 'Periferice · I/O',
    answer: 0,
    ro: {
      title: 'Cum „anunță” tastatura CPU-ul că ai apăsat o tastă?',
      prompt: 'Ce mecanism hardware permite perifericelor să alerteze procesorul fără ca acesta să verifice continuu în gol (polling)?',
      options: ['Hardware Interrupt (Întrerupere)', 'DNS Lookup', 'SQL Join', 'Garbage Collector'],
      hint: 'Este un semnal care „întrerupe” temporar CPU-ul ca să proceseze evenimentul.',
      explanation: 'Întreruperile hardware (IRQs / Interrupts) semnalează eficient procesorului că un periferic are date noi de procesat.'
    },
    en: {
      title: 'How does a keyboard notify the CPU of a keypress?',
      prompt: 'Which hardware mechanism lets peripherals alert the CPU without wasteful continuous polling?',
      options: ['Hardware Interrupt (IRQ)', 'DNS Lookup', 'SQL Join', 'Garbage Collector'],
      hint: 'It is a signal that briefly "interrupts" the CPU to handle the event.',
      explanation: 'Hardware Interrupts (IRQs) efficiently signal the CPU whenever a peripheral has new input ready to handle.'
    }
  },

  // ================= SESSION 7: NETWORKING =================
  'it-s7-1': {
    mode: 'order',
    tag: 'Rețele · TCP',
    ro: {
      title: 'TCP 3-Way Handshake',
      prompt: 'Pune în ordinea corectă cele 3 pachete prin care clientul și serverul stabilesc o conexiune TCP sigură:',
      steps: ['Client → Server: SYN', 'Server → Client: SYN-ACK', 'Client → Server: ACK'],
      hint: 'Clientul inițiază (SYN), serverul confirmă și cere sincronizare (SYN-ACK), clientul confirmă final (ACK).',
      explanation: 'TCP 3-Way Handshake (SYN → SYN-ACK → ACK) garantează o conexiune fiabilă înainte de trimiterea datelor HTTP/TLS.'
    },
    en: {
      title: 'TCP 3-Way Handshake',
      prompt: 'Order the 3 packets used to establish a reliable TCP connection between client and server:',
      steps: ['Client → Server: SYN', 'Server → Client: SYN-ACK', 'Client → Server: ACK'],
      hint: 'Client initiates (SYN), server acknowledges & syncs (SYN-ACK), client confirms (ACK).',
      explanation: 'The TCP 3-Way Handshake (SYN → SYN-ACK → ACK) guarantees a reliable connection before HTTP/TLS data flows.'
    }
  },
  'it-s7-2': {
    mode: 'input',
    tag: 'Rețele · Porturi Standard',
    accepted: ['443'],
    ro: {
      title: 'Portul Standard HTTPS',
      prompt: 'Pe ce port TCP standard ascultă un server web securizat HTTPS (ex: https://lms.qualiadept.eu)?',
      placeholder: 'Scrie numărul portului...',
      hint: 'HTTP simplu folosește 80; HTTPS criptat cu TLS folosește un port din trei cifre care începe cu 4.',
      explanation: 'HTTPS folosește standard portul TCP 443 (iar HTTP necriptat folosește portul 80).'
    },
    en: {
      title: 'Standard HTTPS Port',
      prompt: 'Which standard TCP port does an HTTPS web server listen on (e.g., https://lms.qualiadept.eu)?',
      placeholder: 'Type the port number...',
      hint: 'Plain HTTP uses 80; TLS-encrypted HTTPS uses a 3-digit port starting with 4.',
      explanation: 'HTTPS uses TCP port 443 by default (plain HTTP uses port 80).'
    }
  },
  'it-s7-3': {
    mode: 'spot',
    tag: 'Rețele · Diagnostic IP',
    answer: 2,
    ro: {
      title: 'Găsește adresa IPv4 INVALIDĂ',
      prompt: 'Un tester a configurat 4 adrese IP într-un mediu de staging. Apasă pe adresa IPv4 imposibilă tehnic:',
      artifactTitle: 'staging_hosts.conf',
      lines: [
        '127.0.0.1    localhost',
        '192.168.1.50 staging-app.local',
        '10.0.299.15  staging-db.local',
        '8.8.8.8      dns-primary'
      ],
      hint: 'Fiecare octet IPv4 are 8 biți, deci poate lua valori doar între 0 și 255.',
      explanation: '10.0.299.15 este invalidă: fiecare dintre cei 4 octeți IPv4 trebuie să fie între 0 și 255 (299 depășește 255).'
    },
    en: {
      title: 'Spot the INVALID IPv4 Address',
      prompt: 'A tester configured 4 IPs in a staging environment. Click the technically impossible IPv4 address:',
      artifactTitle: 'staging_hosts.conf',
      lines: [
        '127.0.0.1    localhost',
        '192.168.1.50 staging-app.local',
        '10.0.299.15  staging-db.local',
        '8.8.8.8      dns-primary'
      ],
      hint: 'Each IPv4 octet is 8 bits, so valid values are strictly 0 to 255.',
      explanation: '10.0.299.15 is invalid because each IPv4 octet must be between 0 and 255 (299 exceeds 255).'
    }
  },

  // ================= SESSION 8: CLOUD, CRYPTO & AI =================
  'it-s8-1': {
    mode: 'choice',
    tag: 'Criptografie · Hashing vs Encryption',
    answer: 1,
    ro: {
      title: 'Cum trebuie stocate parolele în baza de date?',
      prompt: 'La un audit QA de securitate verifici tabela `users`. Care este singura metodă sigură de stocare a parolelor?',
      options: [
        'Text simplu (plain text) ca să le poată citi suportul',
        'Hash criptografic ireversibil cu Salt (ex: bcrypt / Argon2)',
        'Codificare Base64 (reversibilă instant)',
        'Într-un fișier public JSON'
      ],
      hint: 'O parolă nu trebuie să poată fi decriptată niciodată înapoi în text clar.',
      explanation: 'Parolele se stochează exclusiv ca hash ireversibil + salt unic (bcrypt/Argon2). Base64 NU este criptare!'
    },
    en: {
      title: 'How must passwords be stored in a database?',
      prompt: 'During a QA security check you inspect the `users` table. Which is the only safe way to store passwords?',
      options: [
        'Plain text so support can read them',
        'One-way cryptographic hash with unique Salt (e.g., bcrypt / Argon2)',
        'Base64 encoding (instantly reversible)',
        'In a public JSON file'
      ],
      hint: 'A stored password should never be decryptable back to plaintext.',
      explanation: 'Passwords must always be stored using a one-way salted hash (bcrypt/Argon2). Base64 is encoding, NOT encryption!'
    }
  },
  'it-s8-2': {
    mode: 'choice',
    tag: 'Cloud · Modele de Serviciu',
    answer: 2,
    ro: {
      title: 'IaaS vs. PaaS vs. SaaS',
      prompt: 'QualiAdept LMS (pe care îl folosești direct din browser fără să instalezi servere sau cod) este un exemplu de:',
      options: ['IaaS (Infrastructure as a Service)', 'Bare-metal On-Premise', 'SaaS (Software as a Service)', 'Firmware'],
      hint: 'Utilizatorul final consumă direct aplicația gata livrată în browser.',
      explanation: 'SaaS (Software as a Service) livrează aplicația completă direct utilizatorului final (ex: Gmail, Jira Cloud, QualiAdept LMS).'
    },
    en: {
      title: 'IaaS vs. PaaS vs. SaaS',
      prompt: 'QualiAdept LMS (used directly in the browser without managing servers or runtime) is an example of:',
      options: ['IaaS (Infrastructure as a Service)', 'Bare-metal On-Premise', 'SaaS (Software as a Service)', 'Firmware'],
      hint: 'The end user directly consumes a ready-to-use web application.',
      explanation: 'SaaS (Software as a Service) delivers a complete ready-to-use application to end users (e.g., Gmail, Jira Cloud, QualiAdept LMS).'
    }
  },
  'it-s8-3': {
    mode: 'multi',
    tag: 'AI & LLM · Riscuri QA',
    answer: [0, 2],
    ro: {
      title: 'Riscuri reale la testarea unei aplicații cu LLM (AI)',
      prompt: 'Selectează TOATE riscurile specifice aplicațiilor bazate pe Large Language Models (LLM) pe care un QA trebuie să le testeze:',
      options: [
        'Halucinații (răspunsuri plauzibile dar false factual)',
        'Lipsa suportului pentru monitor Full HD',
        'Prompt Injection (utilizatorul manipulează instrucțiunile de sistem)',
        'Imposibilitatea de a rula peste HTTPS'
      ],
      hint: 'Gândește-te la acuratețea răspunsurilor și la securitatea prompt-urilor.',
      explanation: 'Halucinațiile și Prompt Injection sunt printre cele mai critice clase de defecte în testarea sistemelor AI/LLM.'
    },
    en: {
      title: 'Real Risks When Testing LLM (AI) Applications',
      prompt: 'Select ALL risks specific to Large Language Model (LLM) applications that a QA engineer must test:',
      options: [
        'Hallucinations (plausible-sounding but factually false answers)',
        'Lack of Full HD monitor support',
        'Prompt Injection (user overrides system instructions)',
        'Inability to communicate over HTTPS'
      ],
      hint: 'Focus on factual accuracy and prompt security.',
      explanation: 'Hallucinations and Prompt Injection are among the most critical defect categories when testing AI/LLM systems.'
    }
  }
}
