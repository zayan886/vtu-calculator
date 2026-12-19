// VTU 2022 Scheme Subject & Credit Database
// Streams: cse (CSE/ISE/AI&ML/DS), ece (ECE/EEE), me (Mechanical), cv (Civil)

const VTU_STREAMS = {
    cse: { label: "CSE / ISE / AI&ML / DS", mathCode: "S", sciCode: "S" },
    ece: { label: "ECE / EEE / Allied", mathCode: "E", sciCode: "E" },
    me: { label: "Mechanical / Allied", mathCode: "M", sciCode: "M" },
    cv: { label: "Civil / Allied", mathCode: "C", sciCode: "C" }
};

function getFirstYearCycle(cycle, semNum, streamKey) {
    const s = VTU_STREAMS[streamKey] || VTU_STREAMS.cse;
    const semDigit = semNum === 2 ? "2" : "1";

    if (cycle === "physics") {
        const engSci =
            streamKey === "cse"
                ? { code: `BESCK${semDigit}04B`, name: "Introduction to Electronics / Electrical Engg (ESC)", credits: 3 }
                : { code: `BESCK${semDigit}04`, name: "Engineering Science Course (ESC)", credits: 3 };

        return [
            { code: `BMAT${s.mathCode}${semDigit}01`, name: `Mathematics-${semNum === 1 ? "I" : "II"} for ${streamKey.toUpperCase()} Stream`, credits: 4 },
            { code: `BPHY${s.sciCode}${semDigit}02`, name: `Applied Physics for ${streamKey.toUpperCase()} Stream`, credits: 4 },
            { code: `BPOPS${semDigit}03`, name: "Principles of Programming Using C", credits: 3 },
            engSci,
            { code: `BETCK${semDigit}05`, name: "Emerging Technology Course (ETC)", credits: 3 },
            { code: `BPLCK${semDigit}05`, name: "Programming Language Course (PLC)", credits: 3 },
            { code: `BENGK${semDigit}06`, name: "Communicative English", credits: 1 },
            { code: `BKSKK${semDigit}07`, name: "Samskrutika / Balake Kannada / Indian Constitution", credits: 1 },
            { code: `BIDTK${semDigit}58`, name: "Innovation and Design Thinking", credits: 1 }
        ];
    }

    // Chemistry Cycle
    return [
        { code: `BMAT${s.mathCode}${semDigit}01`, name: `Mathematics-${semNum === 1 ? "I" : "II"} for ${streamKey.toUpperCase()} Stream`, credits: 4 },
        { code: `BCHE${s.sciCode}${semDigit}02`, name: `Applied Chemistry for ${streamKey.toUpperCase()} Stream`, credits: 4 },
        { code: `BCEDK${semDigit}03`, name: "Computer-Aided Engineering Drawing (CAED)", credits: 3 },
        { code: `BESCK${semDigit}04`, name: "Engineering Science Course (ESC)", credits: 3 },
        { code: `BETCK${semDigit}05`, name: "Emerging Technology Course (ETC)", credits: 3 },
        { code: `BPWSK${semDigit}06`, name: "Professional Writing Skills in English", credits: 1 },
        { code: `BICOK${semDigit}07`, name: "Indian Constitution / Kannada", credits: 1 },
        { code: `BSFHK${semDigit}58`, name: "Scientific Foundations for Health", credits: 1 }
    ];
}

const UPPER_SEM_SUBJECTS = {
    cse: {
        3: [
            { code: "BCS301", name: "Mathematics for Computer Science", credits: 4 },
            { code: "BCS302", name: "Digital Design & Computer Organization", credits: 4 },
            { code: "BCS303", name: "Operating Systems", credits: 4 },
            { code: "BCS304", name: "Data Structures and Applications", credits: 3 },
            { code: "BCSL305", name: "Data Structures Laboratory", credits: 1 },
            { code: "BCS306x", name: "ESC / ETC / PLC (e.g., OOP with Java / C++)", credits: 3 },
            { code: "BSCK307", name: "Social Connect and Responsibility", credits: 1 },
            { code: "BCS358x", name: "Skill Enhancement Course (R / Data Analytics)", credits: 1 }
        ],
        4: [
            { code: "BCS401", name: "Analysis & Design of Algorithms", credits: 3 },
            { code: "BCS402", name: "Microcontrollers", credits: 4 },
            { code: "BCS403", name: "Database Management Systems", credits: 4 },
            { code: "BCSL404", name: "Analysis & Design of Algorithms Lab", credits: 1 },
            { code: "BCS405x", name: "ESC / ETC / PLC (Discrete Math / Graph Theory)", credits: 3 },
            { code: "BBOC407", name: "Biology for Engineers", credits: 2 },
            { code: "BUHK408", name: "Universal Human Values Course", credits: 1 },
            { code: "BCS456x", name: "Skill Enhancement Course (LaTeX / UI-UX)", credits: 1 }
        ],
        5: [
            { code: "BCS501", name: "Software Engineering & Project Management", credits: 3 },
            { code: "BCS502", name: "Computer Networks", credits: 4 },
            { code: "BCS503", name: "Theory of Computation", credits: 4 },
            { code: "BCSL504", name: "Web Technology Lab", credits: 1 },
            { code: "BCS515x", name: "Professional Elective-I (AI / Computer Graphics)", credits: 3 },
            { code: "BCS586", name: "Mini Project", credits: 2 },
            { code: "BRMK557", name: "Research Methodology and IPR", credits: 3 },
            { code: "BESK508", name: "Environmental Studies & E-Waste Management", credits: 2 }
        ],
        6: [
            { code: "BCS601", name: "Cloud Computing", credits: 4 },
            { code: "BCS602", name: "Machine Learning", credits: 4 },
            { code: "BCS613x", name: "Professional Elective-II (Blockchain / CV / Compiler)", credits: 3 },
            { code: "BCS654x", name: "Open Elective-I", credits: 3 },
            { code: "BCS685", name: "Project Phase-I", credits: 2 },
            { code: "BCSL606", name: "Machine Learning Lab", credits: 1 },
            { code: "BCS657x", name: "Skill Enhancement Lab (GenAI / DevOps / React)", credits: 1 }
        ],
        7: [
            { code: "BCS701", name: "Internet of Things (IoT)", credits: 4 },
            { code: "BCS702", name: "Parallel Computing", credits: 4 },
            { code: "BCS703", name: "Cryptography & Network Security", credits: 4 },
            { code: "BCS714x", name: "Professional Elective-III (Deep Learning / NLP)", credits: 3 },
            { code: "BCS755x", name: "Open Elective-II", credits: 3 },
            { code: "BCS786", name: "Major Project Phase-II", credits: 6 }
        ],
        8: [
            { code: "BCS801x", name: "Professional Elective (Online / NPTEL)", credits: 3 },
            { code: "BCS802x", name: "Open Elective (Online / NPTEL)", credits: 3 },
            { code: "BCS803", name: "Internship (Industry / Research)", credits: 10 }
        ]
    },
    ece: {
        3: [
            { code: "BMATE301", name: "Mathematics-III for ECE", credits: 3 },
            { code: "BEC302", name: "Digital System Design using Verilog", credits: 4 },
            { code: "BEC303", name: "Electronic Principles and Circuits", credits: 4 },
            { code: "BEC304", name: "Network Analysis", credits: 3 },
            { code: "BECL305", name: "Analog & Digital Systems Design Lab", credits: 1 },
            { code: "BEC306x", name: "ESC / ETC / PLC Course", credits: 3 },
            { code: "BSCK307", name: "Social Connect and Responsibility", credits: 1 },
            { code: "BEC358x", name: "Skill Enhancement Course", credits: 1 }
        ],
        4: [
            { code: "BEC401", name: "Electromagnetics Theory", credits: 3 },
            { code: "BEC402", name: "Principles of Communication Systems", credits: 4 },
            { code: "BEC403", name: "Control Systems", credits: 4 },
            { code: "BECL404", name: "Communication Lab", credits: 1 },
            { code: "BEC405x", name: "ESC / ETC / PLC Course", credits: 3 },
            { code: "BBOC407", name: "Biology for Engineers", credits: 2 },
            { code: "BUHK408", name: "Universal Human Values Course", credits: 1 },
            { code: "BEC456x", name: "Skill Enhancement Course", credits: 1 }
        ],
        5: [
            { code: "BEC501", name: "Technological Innovation & Management Entrepreneurship", credits: 3 },
            { code: "BEC502", name: "Digital Signal Processing", credits: 4 },
            { code: "BEC503", name: "Digital Communication", credits: 4 },
            { code: "BECL504", name: "DSP Lab", credits: 1 },
            { code: "BEC515x", name: "Professional Elective-I", credits: 3 },
            { code: "BEC586", name: "Mini Project", credits: 2 },
            { code: "BRMK557", name: "Research Methodology and IPR", credits: 3 },
            { code: "BESK508", name: "Environmental Studies", credits: 2 }
        ],
        6: [
            { code: "BEC601", name: "Embedded Systems", credits: 4 },
            { code: "BEC602", name: "VLSI Design and Testing", credits: 4 },
            { code: "BEC613x", name: "Professional Elective-II", credits: 3 },
            { code: "BEC654x", name: "Open Elective-I", credits: 3 },
            { code: "BEC685", name: "Project Phase-I", credits: 2 },
            { code: "BECL606", name: "VLSI Lab", credits: 1 },
            { code: "BEC657x", name: "Skill Enhancement Lab", credits: 1 }
        ],
        7: [
            { code: "BEC701", name: "Microwave Engineering & Antenna Theory", credits: 4 },
            { code: "BEC702", name: "Computer Networks & Protocols", credits: 4 },
            { code: "BEC703", name: "Wireless & Cellular Communication", credits: 4 },
            { code: "BEC714x", name: "Professional Elective-III", credits: 3 },
            { code: "BEC755x", name: "Open Elective-II", credits: 3 },
            { code: "BEC786", name: "Major Project Phase-II", credits: 6 }
        ],
        8: [
            { code: "BEC801x", name: "Professional Elective (Online / NPTEL)", credits: 3 },
            { code: "BEC802x", name: "Open Elective (Online / NPTEL)", credits: 3 },
            { code: "BEC803", name: "Internship (Industry / Research)", credits: 10 }
        ]
    },
    me: {
        3: [
            { code: "BME301", name: "Mechanics of Materials", credits: 4 },
            { code: "BME302", name: "Manufacturing Process", credits: 4 },
            { code: "BME303", name: "Material Science & Engineering", credits: 3 },
            { code: "BME304", name: "Basic Thermodynamics", credits: 3 },
            { code: "BMEL305", name: "Computer Aided Machine Drawing", credits: 1 },
            { code: "BME306x", name: "ESC / ETC / PLC Course", credits: 3 },
            { code: "BSCK307", name: "Social Connect and Responsibility", credits: 1 },
            { code: "BME358x", name: "Skill Enhancement Course", credits: 1 }
        ],
        4: [
            { code: "BME401", name: "Applied Thermodynamics", credits: 3 },
            { code: "BME402", name: "Machining Science & Metrology", credits: 4 },
            { code: "BME403", name: "Fluid Mechanics", credits: 4 },
            { code: "BMEL404", name: "Fluid Mechanics & Machines Lab", credits: 1 },
            { code: "BME405x", name: "ESC / ETC / PLC Course", credits: 3 },
            { code: "BBOC407", name: "Biology for Engineers", credits: 2 },
            { code: "BUHK408", name: "Universal Human Values Course", credits: 1 },
            { code: "BME456x", name: "Skill Enhancement Course", credits: 1 }
        ],
        5: [
            { code: "BME501", name: "Industrial Management & Entrepreneurship", credits: 3 },
            { code: "BME502", name: "Design of Machine Elements", credits: 4 },
            { code: "BME503", name: "Theory of Machines", credits: 4 },
            { code: "BMEL504", name: "Design & Dynamics Lab", credits: 1 },
            { code: "BME515x", name: "Professional Elective-I", credits: 3 },
            { code: "BME586", name: "Mini Project", credits: 2 },
            { code: "BRMK557", name: "Research Methodology and IPR", credits: 3 },
            { code: "BESK508", name: "Environmental Studies", credits: 2 }
        ],
        6: [
            { code: "BME601", name: "Heat Transfer", credits: 4 },
            { code: "BME602", name: "Finite Element Method", credits: 4 },
            { code: "BME613x", name: "Professional Elective-II", credits: 3 },
            { code: "BME654x", name: "Open Elective-I", credits: 3 },
            { code: "BME685", name: "Project Phase-I", credits: 2 },
            { code: "BMEL606", name: "Heat Transfer & CAE Lab", credits: 1 },
            { code: "BME657x", name: "Skill Enhancement Lab", credits: 1 }
        ],
        7: [
            { code: "BME701", name: "Control Engineering", credits: 4 },
            { code: "BME702", name: "Hydraulics & Pneumatics", credits: 4 },
            { code: "BME703", name: "Operations Research", credits: 4 },
            { code: "BME714x", name: "Professional Elective-III", credits: 3 },
            { code: "BME755x", name: "Open Elective-II", credits: 3 },
            { code: "BME786", name: "Major Project Phase-II", credits: 6 }
        ],
        8: [
            { code: "BME801x", name: "Professional Elective (Online / NPTEL)", credits: 3 },
            { code: "BME802x", name: "Open Elective (Online / NPTEL)", credits: 3 },
            { code: "BME803", name: "Internship (Industry / Research)", credits: 10 }
        ]
    },
    cv: {
        3: [
            { code: "BCV301", name: "Strength of Materials", credits: 4 },
            { code: "BCV302", name: "Engineering Surveying", credits: 4 },
            { code: "BCV303", name: "Engineering Geology", credits: 3 },
            { code: "BCV304", name: "Water Supply & Wastewater Engineering", credits: 3 },
            { code: "BCVL305", name: "Building Materials Testing Lab", credits: 1 },
            { code: "BCV306x", name: "ESC / ETC / PLC Course", credits: 3 },
            { code: "BSCK307", name: "Social Connect and Responsibility", credits: 1 },
            { code: "BCV358x", name: "Skill Enhancement Course", credits: 1 }
        ],
        4: [
            { code: "BCV401", name: "Analysis of Structures", credits: 3 },
            { code: "BCV402", name: "Fluid Mechanics & Hydraulics", credits: 4 },
            { code: "BCV403", name: "Transportation Engineering", credits: 4 },
            { code: "BCVL404", name: "Fluid Mechanics & Hydraulics Lab", credits: 1 },
            { code: "BCV405x", name: "ESC / ETC / PLC Course", credits: 3 },
            { code: "BBOC407", name: "Biology for Engineers", credits: 2 },
            { code: "BUHK408", name: "Universal Human Values Course", credits: 1 },
            { code: "BCV456x", name: "Skill Enhancement Course", credits: 1 }
        ],
        5: [
            { code: "BCV501", name: "Construction Management & Entrepreneurship", credits: 3 },
            { code: "BCV502", name: "Geotechnical Engineering", credits: 4 },
            { code: "BCV503", name: "Concrete Technology", credits: 4 },
            { code: "BCVL504", name: "Geotechnical & Concrete Lab", credits: 1 },
            { code: "BCV515x", name: "Professional Elective-I", credits: 3 },
            { code: "BCV586", name: "Mini Project", credits: 2 },
            { code: "BRMK557", name: "Research Methodology and IPR", credits: 3 },
            { code: "BESK508", name: "Environmental Studies", credits: 2 }
        ],
        6: [
            { code: "BCV601", name: "Design of RC Structural Elements", credits: 4 },
            { code: "BCV602", name: "Hydrology & Irrigation Engineering", credits: 4 },
            { code: "BCV613x", name: "Professional Elective-II", credits: 3 },
            { code: "BCV654x", name: "Open Elective-I", credits: 3 },
            { code: "BCV685", name: "Project Phase-I", credits: 2 },
            { code: "BCVL606", name: "Software Application Lab", credits: 1 },
            { code: "BCV657x", name: "Skill Enhancement Lab", credits: 1 }
        ],
        7: [
            { code: "BCV701", name: "Design of Steel Structural Elements", credits: 4 },
            { code: "BCV702", name: "Estimation & Specification", credits: 4 },
            { code: "BCV703", name: "Prestressed Concrete", credits: 4 },
            { code: "BCV714x", name: "Professional Elective-III", credits: 3 },
            { code: "BCV755x", name: "Open Elective-II", credits: 3 },
            { code: "BCV786", name: "Major Project Phase-II", credits: 6 }
        ],
        8: [
            { code: "BCV801x", name: "Professional Elective (Online / NPTEL)", credits: 3 },
            { code: "BCV802x", name: "Open Elective (Online / NPTEL)", credits: 3 },
            { code: "BCV803", name: "Internship (Industry / Research)", credits: 10 }
        ]
    }
};

function getSemesterSubjects(semKey, streamKey = "cse") {
    if (semKey === "1-phy") return getFirstYearCycle("physics", 1, streamKey);
    if (semKey === "1-che") return getFirstYearCycle("chemistry", 1, streamKey);
    if (semKey === "2-phy") return getFirstYearCycle("physics", 2, streamKey);
    if (semKey === "2-che") return getFirstYearCycle("chemistry", 2, streamKey);

    const semNum = parseInt(semKey, 10);
    const branch = UPPER_SEM_SUBJECTS[streamKey] || UPPER_SEM_SUBJECTS.cse;
    return branch[semNum] ? branch[semNum].map((s) => ({ ...s })) : [];
}

// Build a lookup map of exact & prefix subject codes -> credits for VTU Results extraction
const CREDIT_LOOKUP = (() => {
    const map = {};
    const streams = Object.keys(VTU_STREAMS);
    const semKeys = ["1-phy", "1-che", "2-phy", "2-che", "3", "4", "5", "6", "7", "8"];

    streams.forEach((st) => {
        semKeys.forEach((sk) => {
            getSemesterSubjects(sk, st).forEach((sub) => {
                const cleanCode = sub.code.replace(/x$/i, "").toUpperCase();
                map[cleanCode] = sub.credits;
                map[sub.code.toUpperCase()] = sub.credits;
            });
        });
    });
    return map;
})();

function inferCreditsForCode(rawCode) {
    const code = (rawCode || "").trim().toUpperCase();
    if (!code) return { credits: 3, inferred: true };

    if (CREDIT_LOOKUP[code] !== undefined) {
        return { credits: CREDIT_LOOKUP[code], inferred: false };
    }

    // Match without trailing elective letter (e.g., BCS306A -> BCS306, BCS358D -> BCS358)
    const stripped = code.replace(/[A-Z]$/, "");
    if (CREDIT_LOOKUP[stripped] !== undefined) {
        return { credits: CREDIT_LOOKUP[stripped], inferred: false };
    }

    // Pattern-based VTU 2022 Scheme credit inference
    if (/^(BPEK|BYOK|BNSK|BIKS)/i.test(code) || /359|459|559|609/.test(code)) {
        return { credits: 0, inferred: true }; // Mandatory non-credit audit course
    }
    if (/^[A-Z]{2,4}L\d{3}/.test(code)) {
        return { credits: 1, inferred: true }; // Lab course (e.g., BCSL305, BECL404)
    }
    if (/786$/.test(code)) return { credits: 6, inferred: true }; // Major Project Phase-II
    if (/803/.test(code)) return { credits: 10, inferred: true }; // Internship
    if (/586|685/.test(code)) return { credits: 2, inferred: true }; // Mini Project / Phase-I
    if (/358|456|657|158|258|106|206|107|207|307|408/.test(code)) {
        return { credits: 1, inferred: true }; // SEC / English / Kannada / UHV / SCR
    }
    if (/407|508/.test(code)) return { credits: 2, inferred: true }; // Biology / EVS
    if (/101|201|102|202|301|302|303|402|403|502|503|601|602|701|702|703/.test(code)) {
        return { credits: 4, inferred: true }; // 4-credit core/IPCC courses
    }
    return { credits: 3, inferred: true };
}

// Specific elective & common VTU 2022 subject codes for "Choose Subject by Code"
const EXTRA_VTU_SUBJECTS = [
    // 1st/2nd Sem ESC / ETC / PLC
    { code: "BESCK104A", name: "Introduction to Civil Engineering", credits: 3, sem: "Sem 1/2" },
    { code: "BESCK104B", name: "Introduction to Electrical Engineering", credits: 3, sem: "Sem 1/2" },
    { code: "BESCK104C", name: "Introduction to Electronics Communication", credits: 3, sem: "Sem 1/2" },
    { code: "BESCK104D", name: "Introduction to Mechanical Engineering", credits: 3, sem: "Sem 1/2" },
    { code: "BESCK104E", name: "Introduction to C Programming", credits: 3, sem: "Sem 1/2" },
    { code: "BPLCK105A", name: "Introduction to Web Programming", credits: 3, sem: "Sem 1/2" },
    { code: "BPLCK105B", name: "Introduction to Python Programming", credits: 3, sem: "Sem 1/2" },
    { code: "BPLCK105C", name: "Basics of Java Programming", credits: 3, sem: "Sem 1/2" },
    { code: "BPLCK105D", name: "Introduction to C++ Programming", credits: 3, sem: "Sem 1/2" },
    { code: "BETCK105H", name: "Introduction to Internet of Things (IoT)", credits: 3, sem: "Sem 1/2" },
    { code: "BETCK105I", name: "Introduction to Cyber Security", credits: 3, sem: "Sem 1/2" },
    { code: "BESCK204A", name: "Introduction to Civil Engineering", credits: 3, sem: "Sem 2" },
    { code: "BESCK204B", name: "Introduction to Electrical Engineering", credits: 3, sem: "Sem 2" },
    { code: "BESCK204C", name: "Introduction to Electronics Communication", credits: 3, sem: "Sem 2" },
    { code: "BESCK204D", name: "Introduction to Mechanical Engineering", credits: 3, sem: "Sem 2" },
    { code: "BPLCK205B", name: "Introduction to Python Programming", credits: 3, sem: "Sem 2" },
    { code: "BPLCK205C", name: "Basics of Java Programming", credits: 3, sem: "Sem 2" },
    // CSE Electives & SECs
    { code: "BCS306A", name: "Object Oriented Programming with Java", credits: 3, sem: "Sem 3" },
    { code: "BCS306B", name: "Object Oriented Programming with C++", credits: 3, sem: "Sem 3" },
    { code: "BCS306C", name: "Object Oriented Programming with Python", credits: 3, sem: "Sem 3" },
    { code: "BDS306C", name: "Data Analytics with R", credits: 3, sem: "Sem 3" },
    { code: "BCS358A", name: "Data Analytics with Excel", credits: 1, sem: "Sem 3" },
    { code: "BCS358B", name: "Data Analytics with R", credits: 1, sem: "Sem 3" },
    { code: "BCS358C", name: "Project Management with Git", credits: 1, sem: "Sem 3" },
    { code: "BCS358D", name: "Data Visualization with Python", credits: 1, sem: "Sem 3" },
    { code: "BCS405A", name: "Discrete Mathematical Structures", credits: 3, sem: "Sem 4" },
    { code: "BCS405B", name: "Graph Theory", credits: 3, sem: "Sem 4" },
    { code: "BCS405C", name: "Optimization Technique", credits: 3, sem: "Sem 4" },
    { code: "BCS456A", name: "Technical Writing using LaTeX", credits: 1, sem: "Sem 4" },
    { code: "BCS456C", name: "UI/UX Design", credits: 1, sem: "Sem 4" },
    { code: "BCS515A", name: "Computer Graphics", credits: 3, sem: "Sem 5" },
    { code: "BCS515B", name: "Artificial Intelligence", credits: 3, sem: "Sem 5" },
    { code: "BCS515C", name: "Unix System Programming", credits: 3, sem: "Sem 5" },
    { code: "BCS613A", name: "Blockchain Technology", credits: 3, sem: "Sem 6" },
    { code: "BCS613B", name: "Computer Vision", credits: 3, sem: "Sem 6" },
    { code: "BCS613C", name: "Compiler Design", credits: 3, sem: "Sem 6" },
    { code: "BCS613D", name: "Advanced Java", credits: 3, sem: "Sem 6" },
    { code: "BCS657B", name: "React / Full Stack Development", credits: 1, sem: "Sem 6" },
    { code: "BCS657D", name: "DevOps Lab", credits: 1, sem: "Sem 6" },
    { code: "BCS714A", name: "Deep Learning", credits: 3, sem: "Sem 7" },
    { code: "BCS714B", name: "Natural Language Processing", credits: 3, sem: "Sem 7" },
    { code: "BCS714D", name: "Big Data Analytics", credits: 3, sem: "Sem 7" }
];

function getAllVtuSubjects() {
    const byCode = new Map();
    const semLabels = {
        "1-phy": "Sem 1 (Phy)",
        "1-che": "Sem 1 (Che)",
        "2-phy": "Sem 2 (Phy)",
        "2-che": "Sem 2 (Che)",
        "3": "Sem 3",
        "4": "Sem 4",
        "5": "Sem 5",
        "6": "Sem 6",
        "7": "Sem 7",
        "8": "Sem 8"
    };

    Object.keys(VTU_STREAMS).forEach((st) => {
        Object.keys(semLabels).forEach((sk) => {
            getSemesterSubjects(sk, st).forEach((sub) => {
                const code = sub.code.toUpperCase();
                if (!byCode.has(code)) {
                    byCode.set(code, {
                        code,
                        name: sub.name,
                        credits: sub.credits,
                        sem: semLabels[sk]
                    });
                }
            });
        });
    });

    EXTRA_VTU_SUBJECTS.forEach((sub) => {
        const code = sub.code.toUpperCase();
        if (!byCode.has(code)) {
            byCode.set(code, { ...sub, code });
        }
    });

    return Array.from(byCode.values()).sort((a, b) => a.code.localeCompare(b.code));
}
