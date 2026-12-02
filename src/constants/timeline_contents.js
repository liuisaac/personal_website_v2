const data = [
    {
        brief: "🛠️ Incoming 2027 Summer SWE Intern @ Palantir",
        date: "May 2027 - Aug. 2027",
        description: [
            "I wonder what I'm going to write here (for real this time)...",
        ],
        location: "New York, NY",
        src: "/timeline/pltr.png",
        title: "Software Engineer Intern",
    },
    {
        brief: "🗺️ Geospatial at scale in Foundry",
        date: "May 2026 - Aug. 2026",
        description: [
            "Served subsecond driving-time lookups from 300M+ profiles to 20k+ locations by precomputing Valhalla isochrones quantized to H3 tiles, partitioning tasks geographically across Spark executors to prevent skipped heartbeats",
            "Made Foundry geospatial datasets explorable in real time at any size by building a Conjure/Java endpoint that streams only in-view map data over Arrow IPC, so query cost scales with the viewport, not the dataset",
            "Cut per-pod network ingress up to 39% on warm-start image pulls by building a content-addressed container snapshotter that reuses chunks shared across Spark/Flink image versions",
        ],
        link: {
            href: "https://community.palantir.com/t/serving-isochrones-at-scale-in-foundry/7125",
            label: "Read the writeup: Serving Isochrones at Scale in Foundry",
        },
        location: "New York, NY",
        src: "/timeline/pltr.png",
        title: "Software Engineer Intern - Forward Deployed",
    },
    {
        brief: "☁️ Cloud Ops and Internal Tools",
        date: "Jan. 2025 - Aug. 2025",
        description: [
            "Built and shipped a Jenkins pipeline to production using Apache Groovy, Docker, and Cloud Foundry CLI to accelerate service registration times by 6x for newly onboarded data centers. Previous process involved manual ops work (ie: curl-based service key fetching, auth token and payload handling, and endpoint polling). ",
            "Helped maintain a 99.7% uptime SLA by triaging issues and performing critical maintenance operations across AWS, Azure, and GCP—during weekend shifts and maintenance windows",
            // "Executed Blue-Green deployments (non-downtime inducing) and wave updates via Jenkins across 30+ data centers, handling troubleshooting, incident triaging, escalation, and post-deployment smoke testing",
            "Accelerated VH ticket response times by 30% by building a hybrid contextual RAG-enabled monitoring dashboard using OpenAI ada-002 embeddings, Flask, and PostgreSQL to search 200k+ Jira issues and Confluence docs"
        ],
        location: "SAP Vancouver",
        src: "/timeline/sap.png",
        title: "Software Engineer Intern",
    },
    {
        brief: "📖 CPSC 110 - Computation, Programs, and Programming",
        date: "Sept. 2024 - Dec. 2024",
        description: [
        "Supported 90+ students in labs and office hours — focused on design principles, recursive algorithms, and basic graph theory",
        "Marked over 150 PAs and labs — focused on asking crucial questions to think systematically and arrive at solutions on their own",
        "Wrapped up the term with a 96% positive rating in student evaluations — feedback emphasized patience and approachability"
        ],
        location: "UBC Vancouver",
        src: "/timeline/ubc.png",
        title: "Undergraduate Teaching Assistant",
    },
    {
        brief: "🚀 Full Stack Development",
        date: "Oct. 2023 - Apr. 2024",
        description: [
            "Built interactive Three.js-based web experiences showcased in partner demos, differentiating client offerings, and contributing to 3 successful business pitches with major firms",
            "Diagnosed poor site performance (LCP) caused by eager loading of large components, improving page speed 10x by introducing server-side rendering and dynamic imports, slashing largest JS bundle sizes by over 60%",
            "Implemented CI/CD pipeline hooks into GitHub and automated pull-deploys to production — no more manual uploads or FTP-based processes in cPanel",
            "Integrated resume drop feature to handle file uploads with Multer, storing metadata in MongoDB and emailing submissions via Nodemailer"
        ],
        location: "Remote",
        src: "/timeline/cbx.png",
        title: "Software Engineer Intern",
    },
    
];

export default data;