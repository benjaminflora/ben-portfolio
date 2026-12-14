export type ProjectCategory = "design" | "writing" | "atlas";

export const caseStudySections = [
  { key: "summary", label: "Summary" },
  { key: "problem", label: "Problem" },
  { key: "process", label: "Process" },
  { key: "solution", label: "Solution" },
  { key: "result", label: "Result" },
  { key: "takeaways", label: "Takeaways" },
] as const;

export type CaseStudySectionKey = (typeof caseStudySections)[number]["key"];

export type CaseStudyImage = {
  src: string;
  alt: string;
};

/** Images shown side by side in one row (e.g. two portrait photos). */
export type CaseStudyImageRow = { row: CaseStudyImage[] };

/** A subheading within a section. */
export type CaseStudyHeading = { heading: string };

/** A small comparison table; the first cell of each row is its label. */
export type CaseStudyTable = {
  table: {
    /** Read out by screen readers; not shown. */
    caption: string;
    head: string[];
    rows: string[][];
    /** Small print under the table, e.g. sources. */
    note?: string;
  };
};

export type CaseStudyBlock =
  | string
  | CaseStudyImage
  | CaseStudyImageRow
  | CaseStudyHeading
  | CaseStudyTable;

export type CaseStudyContent = Partial<
  Record<CaseStudySectionKey, CaseStudyBlock[]>
>;

/** Inactive projects carry no status (and show no indicator). */
export type ProjectStatus = "live" | "ongoing";

export interface ProjectMetric {
  value: string;
  label: string;
}

export interface Project {
  id: string;
  slug: string;
  title: string;
  company?: string;
  role?: string;
  imageSrc?: string;
  imageAlt?: string;
  disabled?: boolean;
  /** Opens in a new tab. Takes precedence over the case study route. */
  externalHref?: string;
  visual?: boolean;
  /** Project card copy — Figma node 290:346. Falls back to `title`. */
  card?: {
    title: string;
    description: string;
    meta: string;
    /** Card-only thumbnail when it differs from `imageSrc`. */
    imageSrc?: string;
  };
  status?: ProjectStatus;
  /** Headline numbers shown under the case study title. */
  metrics?: ProjectMetric[];
  caseStudy?: CaseStudyContent;
  caseStudyImages?: CaseStudyImage[];
}

export function isCaseStudyImage(
  block: CaseStudyBlock,
): block is CaseStudyImage {
  return typeof block !== "string" && "src" in block;
}

export function isCaseStudyImageRow(
  block: CaseStudyBlock,
): block is CaseStudyImageRow {
  return typeof block !== "string" && "row" in block;
}

export function isCaseStudyHeading(
  block: CaseStudyBlock,
): block is CaseStudyHeading {
  return typeof block !== "string" && "heading" in block;
}

export function isCaseStudyTable(
  block: CaseStudyBlock,
): block is CaseStudyTable {
  return typeof block !== "string" && "table" in block;
}

export function getCaseStudyDescription(content: CaseStudyContent) {
  const first = content.summary?.find((block) => typeof block === "string");
  return first ?? "";
}

export const projectCategories: {
  key: ProjectCategory;
  label: string;
  disabled?: boolean;
  /** Kept in the data and code but not shown in the nav or routed. */
  hidden?: boolean;
}[] = [
  { key: "design", label: "Design" },
  { key: "writing", label: "Writing", hidden: true },
  { key: "atlas", label: "Atlas", hidden: true },
];

const sample = (
  summary: string,
  problem: string,
  process: string,
  solution: string,
  result: string,
): CaseStudyContent => ({
  summary: [summary],
  problem: [problem],
  process: [process],
  solution: [solution],
  result: [result],
});

export const projectsByCategory: Record<ProjectCategory, Project[]> = {
  design: [
    {
      id: "design-1",
      card: {
        title: "Sift Stack",
        description: "Diagnostics for mission critical machines.",
        meta: "Nebula Design System • 2026",
      },
      slug: "nebula-design-system",
      title: "Nebula Design System",
      company: "Sift",
      role: "Design Intern",
      status: "ongoing",
      imageSrc: "/projects/nebula.jpg",
      imageAlt: "Nebula in light mode on a workstation monitor and a side panel of telemetry channels",
      disabled: true,
      externalHref: "https://siftstack.com",
      caseStudy: sample(
        "Nebula is Sift’s design system—tokens, components, and documentation for product surfaces that have to stay clear under operational pressure.",
        "Product UI was accumulating one-off patterns. The same control shipped with different spacing, type, and states depending on which screen it lived on.",
        "I audited usage across the product, named the primitives teams actually needed, and documented states against a shared token set.",
        "A system with a small kit of components, intent-based tokens, and usage notes so design and engineering ship from the same spec.",
        "New work starts from Nebula instead of a blank file. Drift is caught in review instead of in production.",
      ),
    },
    {
      id: "design-2",
      card: {
        title: "Toph",
        description: "Intelligent record keeping for agricultural compliance.",
        meta: "USC Lavalab • 2026",
        imageSrc: "/projects/toph-card.png",
      },
      slug: "toph",
      title: "Toph",
      company: "Lavalab",
      role: "Founding Designer",
      status: "live",
      // Figma node 376:2461.
      metrics: [
        { value: "37,000", label: "acres tested" },
        { value: "40+", label: "customer calls" },
        { value: "3", label: "design partners" },
        { value: "10", label: "pitches" },
      ],
      imageSrc: "/projects/toph.jpg",
      imageAlt: "Toph dashboard on a laptop, showing activity logs, a recording, and a field map",
      caseStudy: {
        summary: [
          "Toph is an AI-native agricultural compliance product that translates audio recordings from an iOS app into audit-ready reports across low-bandwidth farms.",
        ],
        problem: [
          "Every year, farmers in California face roughly 5–10 government audits across water, pesticide, and fertilizer usage. When these audits occur, farmers are expected to have accurate and up-to-date documentation for everything that occurs on their farm, costing farmers thousands of work hours yearly just to ensure compliance. Beyond that, farm managers have to keep track of the task logs taken by each of the farm-hands daily, to ensure that no record goes missing.",
        ],
        process: [
          "To solve this problem, my team had to create a tech product that was uniquely fitting to farm conditions.",
          "Our ICPs use gloves, making tap actions on iOS devices difficult. Most farm-hands do not speak English, meaning any voice-based action must support multiple languages, as well as heavy local accents. Farms are in large open areas, and in most cases do not have constant access to Wi-Fi.",
          "To understand these issues more deeply, we interviewed farmers across 30,000 acres of farmland, and tested our products with almond farms in Patterson, as well as grape vineyards in Lodi to ensure that our product could support specialty crop farms all with different processes.",
        ],
        solution: [
          {
            src: "/projects/toph-activity-logs.jpg",
            alt: "Toph Activity Logs with a voice recording, transcript summary, and GPS map preview",
          },
          "At its core, our product was more than just a compliance software—it was uniquely designed to also help farm managers manage their crops and employees.",
          "By tagging voice memos with GPS, we allowed farmers to see what was happening on their farm, and where. If a PCA (Pest Control Advisor) were to record sightings of spider mites on crops in the north field, a farmer could use our software to track its spread across sighting locations.",
          "I designed the software to support potential scaling into that problem space. Toph came equipped with two interfaces: an iOS app, and a website. The iOS app came equipped with a recorder, as well as a locally run AI model to support a confirmation step while parsing memo information. Once the recording details were confirmed, the information was sent to the farm manager on the website.",
          "On this website, farmers had a database of recordings filterable by employee name, date, and activity type—each recording showing a GPS preview. If our managers wished to see the collective GPS recordings, they could expand the map to track their employee tasks throughout the day at scale.",
          "In reports, farm managers would be able to customize compliant farm report templates in the app. Once a template was set, they would select recordings from their employees, and the parsed activity details would populate the sheet recording fertilizer, water, and pesticide usage levels per acre.",
          {
            src: "/projects/toph-map.jpg",
            alt: "Toph Map view of Bays Ranch, with a satellite farm overlay and an Employee Logs panel",
          },
        ],
        result: [
          "After testing our product across 30,000 acres of farmland, the feedback was overwhelmingly positive. In May, our product also received positive remarks from Jamie Siminoff, the founder of Ring, in USC Lavalab’s “Demo Day.”",
          {
            row: [
              {
                src: "/projects/toph-demo-day-booth.jpg",
                alt: "The Toph booth at USC Lavalab Demo Day: Toph logo backdrop, balloons, branded table, and the product on a monitor",
              },
              {
                src: "/projects/toph-team.jpg",
                alt: "The four-person Toph team smiling together at an arcade during a team outing",
              },
            ],
          },
        ],
      },
      caseStudyImages: [
        {
          src: "/projects/toph-demo-day.jpg",
          alt: "The Toph team on stage at USC Lavalab Demo Day, with the Toph logo on screen behind them",
        },
      ],
    },
    {
      id: "design-3",
      card: {
        title: "July",
        description: "The AI platform powering top creator agencies.",
        meta: "Solstace Design System • 2025",
        imageSrc: "/projects/july-card.png",
      },
      slug: "bulk-actions",
      title: "Bulk Actions",
      company: "July",
      role: "Design Intern",
      metrics: [
        { value: "700", label: "playing cards designed" },
        { value: "20%", label: "revenue increase" },
        { value: "20+", label: "customer calls" },
      ],
      imageSrc: "/projects/bulk-actions.png",
      imageAlt:
        "July Deals on an iMac, with five deals selected and a bulk actions menu open",
      caseStudy: {
        summary: [
          "July is a software product that helps talent agencies manage creators and brand deals. I spent 7 months working with them as a design intern to help bring extra UI and UX polish to their platform. While working there, I designed a growth campaign that booked calls with 2 large enterprise leads (20% increase in revenue), a cross-cutting bulk actions feature, and a few pages of the platform. This case study will dive into bulk actions.",
          {
            src: "/projects/july-office.jpg",
            alt: "The July office: desks with monitors under pendant bulbs, and the neon July sign on a green wall",
          },
        ],
        problem: [
          "The founder of one of July’s customers reached out and described a unique issue he was facing. His company updated deal invoices bi-monthly, meaning when it was time, he would spend hours selecting deals one by one and updating invoice statuses, amounts, and dates. July’s product is largely a database—any action done in bulk would take painstaking effort by our users, which was more frequent than we initially believed.",
        ],
        process: [
          "To understand the problem, I booked calls with dozens of managers in July’s client base—each of them walked me through their day to day flows while I recorded them. I synthesized commonly used actions in a Figma file across different app surfaces.",
          {
            src: "/projects/bulk-actions-surfaces.jpg",
            alt: "Audit of July app surfaces with screenshots and bulk-action notes for Reports, Media Kits, Decks, Talent, Brands CRM, Deals, and Calendar",
          },
          "I then moved on to create the bulk actions modal. For simplicity, I designed these flows with progressive disclosure—each bulk actions modal showed only content-specific actions, and were only revealed once the user decided complex actions were needed (beyond otherwise accessible actions like delete or archive).",
          {
            src: "/projects/bulk-actions-menu.jpg",
            alt: "Six bulk-action menu variants for folder actions, with keyboard shortcuts and a selected-file toolbar",
          },
          "After presenting my work to the team, I identified issues with accessibility, frame structure, and color usage. I then presented my finalized version to the team, and got the go ahead to start building flows.",
          {
            src: "/projects/bulk-actions-modal.jpg",
            alt: "Final bulk actions modal listing change status, switch talent, and other deal actions for five selected deals",
          },
        ],
        solution: [
          "The solution was built across 7 frequently-occurring actions: Change status, Switch talent, Switch talent (advanced), Unassign from user, Send message to talent, Download deals as CSV, and Edit invoice details.",
          "I presented this work to the lead engineer of the company with fully functional prototypes in Figma.",
        ],
      },
      caseStudyImages: [
        {
          src: "/projects/bulk-actions-figma.jpg",
          alt: "Figma canvas of final bulk-action flows, grouped by action across many prototype frames",
        },
      ],
    },
    {
      id: "design-4",
      card: {
        title: "AfterQuery",
        description: "We teach machines how experts think.",
        meta: "Branding/Marketing • 2025–26",
      },
      slug: "billboards",
      title: "Billboards",
      company: "AfterQuery",
      role: "Design Contractor",
      imageSrc: "/projects/billboards.png",
      imageAlt:
        "AfterQuery outdoor billboard with a magnifying glass and the line Human expertise, encoded into data that models can learn",
      caseStudy: {
        summary: [
          "The client requested three different billboard designs at varying scales and ready-to-ship Illustrator files prepared for a local printing agency. The timeline of this project was around 2 weeks.",
        ],
        problem: [
          "At the time, AfterQuery lacked an established brand identity or design system. Working without formal guidelines, I relied on design intuition and a close reading of the company’s existing visual language to inform my direction.",
          "Knowing a rebrand was upcoming, I made a deliberate choice to anchor the work in a light, neutral palette, which I thought to be flexible enough to remain relevant through an identity transition without requiring a full redesign. I drew from a subtle black and white duotone pattern I had seen in their existing website and marketing materials, and carried it through the billboard compositions to create visual cohesion with their existing assets.",
        ],
        process: [
          "As with most of my projects, ideas started on paper to roughly figure out an ideal composition. I had never worked on a large-scale graphic project such as a billboard before, so I put extra care and thought into accessibility.",
          "Afterwards, I moved my ideas into Figma, creating visual motifs within Adobe Illustrator and Photoshop and entering them into a canvas. I’ve heard others describe data companies as the opposite of creativity—I understand that many designers are fearful of AI, however I personally am excited by all the new possibilities that AI creates for designers, which is why I went for a playful look in these billboards.",
          "An interesting challenge when it comes to data companies is brand balance. Data companies essentially have two customers: data experts, who are relied upon to bring in training data and are often hired on a contractual basis, and the AI labs, who are tech-forward and look for enterprise trust in a brand. To support these needs, I went for a motif that was both playful and academic. Paper planes and magnifying glasses seemed to be a nice balance between those two identities.",
        ],
        takeaways: [
          "This was my first project with AfterQuery, and it laid the groundwork for what would eventually become a broader brand guide. Frequent communication and iteration with the client made it easier to understand their design sensibilities and desired direction over time.",
          "The project was also my introduction to professional contract work. As my first high-profile design challenge, it taught me a great deal — particularly around graphic design handoffs with external agencies, and the importance of designing with future brand changes in mind.",
        ],
      },
      caseStudyImages: [
        {
          src: "/projects/billboards-experts-day.jpg",
          alt: "AfterQuery Experts in Everything billboard with paper planes, photographed in daylight with two people standing in front",
        },
      ],
    },
    {
      id: "design-5",
      card: {
        title: "Atlas",
        description: "Agent logic chains for design systems.",
        meta: "Directed Research • 2026",
      },
      slug: "atlas",
      title: "Design System Automation with Atlas",
      company: "USC Iovine and Young Academy",
      role: "Directed Research",
      status: "ongoing",
      metrics: [
        { value: "152", label: "tokens built" },
        { value: "9", label: "components built" },
        { value: "62/100", label: "test run grade" },
        { value: "13m 04s", label: "vs. 2m 16s one-shot" },
      ],
      imageSrc: "/projects/atlas-canvas.png",
      imageAlt:
        "The Atlas canvas: eight specialist agents grouped into Understand, Build, and Verify, with arrows showing how they hand work to each other",
      caseStudy: {
        summary: [
          "This semester, I researched agentic logic chains, specifically how to apply them to design. I built an app that I call Atlas. You can prompt an orchestrator agent, and it shows you visually how these agents build off of each other and how that logic chain materializes.",
        ],
        problem: [
          "Since the summer, I’ve been working at Sift. Sift is telemetry software for hardware teams working on complex machinery. I was brought in to add a certain level of polish throughout the platform, but also to build the design system, which goes hand in hand with that.",
          "What I saw when I joined, and this is across the industry right now, is that coding is no longer the bottleneck. Design and coding used to go hand in hand and keep pace with each other. But now, with AI and agents getting so good at coding, even someone like me can technically ship a product. What I found is that design is becoming the bottleneck.",
          "I would build a component, align the design team on the vision, write out a spec, and hand it off to the engineers. I tried implementing components myself, with my limited understanding of source code and how design systems are typically structured within the code. I ran into a few problems.",
          { heading: "Code hygiene" },
          "I don’t necessarily know how components for a design system are structured within our specific code base. The feedback I got from engineers was that the code didn’t comply with the system they had in place. It required prior knowledge of how they coded those components, which I needed to hand off to my agent.",
          { heading: "Visual quality" },
          "It didn’t accurately reflect all of the design decisions I’d made. Part of the reason is that a lot of that context is missing, which leads to the next two.",
          { heading: "Unspoken intent and missing information" },
          "There’s a lot of decision making that happens between the design team and colleagues in the organization that is not always shared with an agent when you start a conversation. You can build a design spec that lists out all the different behaviors and permutations and properties of a single component, but that takes hours and hours, sometimes weeks, for a semi-complex component. The whole point was to stop design from being the bottleneck.",
          { heading: "The opportunity" },
          "How might we let designers and non-technical teammates implement designs directly in code, in line with their org’s design system and engineering standards, so teams spend less time on handoff and more time designing?",
        ],
        process: [
          { heading: "Best practices" },
          "The first is starting with a spec: trying to get as much information on the behaviors and different permutations of the design component onto a piece of paper or a file that an agent can read. One quick win is making specific layers within the doc LLM-readable. This might be encoding instructions or writing out the semantic value of the layer in the name itself.",
          "That leads into the second best practice, which is building skills. I built a Figma skill to build out our icon library in Figma. We’d pull an icon into Figma and then take seven or eight steps to change the frame, detach it from the Font Awesome components, and add it to the icons component in our own Figma file. I created a set of Figma frames, and by naming them, I could easily point the skill to the frames I wanted each icon placed in.",
          { heading: "Inspiration" },
          "I got this idea while listening to the Dive Club podcast, hosted by Ridd. Recently, he had Ramp’s creative director on the show, who walked through their generative brand bot. They built a bot, connected to their Slack, Figma, and Notion, that can generate brand assets fully compliant with their brand.",
          "My takeaway is that you have this large creative task at hand, which is building a brand asset with the materials that you currently have. But for LLMs, if you want to add guidelines, you have to add concrete, deterministic steps within that process.",
          { heading: "The orchestrator and siloed sub-agents" },
          "I wanted to use deterministic steps, chained together through agents (what I call a logic chain), to produce the desired output. I had this idea of an orchestrator agent with three sub-agents, where each one’s context was limited to the artifact from the agent before it.",
          "The orchestrator agent is split into three subsections: a design auditor, which reads the Figma file and documents tokens; a code builder, which reads, writes, and audits the code base; and a visual reviewer, which comes last, simulating human visual checks. This also loops in actual human visual checks, which it’ll prompt you for.",
          "The code builder had no previous context other than the artifact it was handed. Through this, you can add specific steps in the process, and you can save a lot of context window space. This also helps because the reviewer doesn’t have the code builder’s decisions in its context window. A visual reviewer is siloed in its memory, so all it’s focused on is: is this the same as the desired intent?",
          { heading: "Adding structure raises accuracy" },
          "Each gain comes from swapping a probabilistic step for a deterministic one: a schema, a vote, or real code.",
          {
            table: {
              caption: "Benchmark results without and with each technique",
              head: ["Technique", "Without", "With"],
              rows: [
                ["Structured outputs (JSON schema adherence)", "<40%", "100%"],
                ["Majority vote (GSM8K math, PaLM-540B)", "56.5%", "74.4%"],
                ["Code execution (AIME 2025, GPT-5 → GPT-5 Pro + Python)", "94.6%", "100%"],
              ],
              note: "Sources: OpenAI Structured Outputs (2024), Wang et al., Self-Consistency (2022), OpenAI GPT-5 launch (2025).",
            },
          },
        ],
        solution: [
          "I had this idea for the orchestrator agent, but I wasn’t sure how to build it, and I also knew I wanted to test a bunch of different iterations throughout the process. So I built Atlas. Once the chain is generated, you can enrich each agent’s file using an Anthropic API key. Then you can export those agent docs as Markdown files, which you then hand off to an agent.",
          "Atlas’s chat window is connected to Claude, so you can have a back-and-forth conversation. Before setting up this system, I can do my own research within the app on what the best system would be, and then I can ask it to generate.",
          {
            src: "/projects/atlas-node-context.png",
            alt: "Atlas with the Design Analyst agent selected: its inputs, outputs, and Markdown file in a side panel, and the agent added as context in the chat",
          },
          "Another thing you can do, before building the files, is select an individual node and add it as context to your next chat. Or, after a node is enriched with its Markdown file, I can click on it, add it to my chat, and ask a question or request changes to that specific step.",
          "I also built a grading feature within Atlas where you can copy a prompt and add it to the Claude Code session in which you ran that agent system. It generates a reply that you can then paste back into the app to be graded. Atlas gave my test session a 62/100. This is not the best that I can do, but what it does tell me is that there is room for improvement. Based on that grade, I can reprompt Atlas with everything it learned from the test, and it’ll update the orchestrator to improve it, which I can then test again.",
        ],
        result: [
          "To test this, I ran two side-by-side Claude Code sessions. In one, I asked it to implement a Spotify Figma frame in as much detail as possible, and asked it to record the token usage and the time elapsed. In the other, I gave it the same task, but it used the agent structure that I had previously made in Atlas.",
          {
            table: {
              caption: "Spotify frame built without and with the Atlas plan",
              head: ["", "Without plan", "With plan"],
              rows: [
                ["Build time", "2m 16s", "13m 04s, with reviews"],
                ["Context tokens added", "+36k", "+117k"],
                ["Prototype links", "All 10 wired", "Stubbed as events"],
                ["Design system", "None built", "152 tokens, 9 components"],
                ["Extra coding work", "Screen only", "Token script, a11y, states"],
                ["Responsive at 375px", "Breaks", "Holds"],
              ],
              note: "Both builds closely matched the Figma frame at 428 × 926.",
            },
          },
          "I was surprised by the results. It may not validate what I was trying to prove, but that’s still a valuable lesson. On its face, the run without the plan was much faster, a lot cheaper, and accurate.",
          "The important caveat is that while the Atlas run cost a lot more and took longer, it did a lot more as well. It built a design system around this frame. Everything within it was tied to a component in the source code. It was trying to build the design system behind this app rather than just replicating it.",
        ],
        takeaways: [
          "For quick, low-scope design implementation tasks like prototyping and testing, the one-shot prompt performed a lot better. But for complex, repeatable tasks that require a lot of guidance and instruction, for example the code hygiene standards for the design system, planning lets you bake those steps into the agent flow. Practically within an organization, both of these methods work.",
          "If I’m a design director and I come up with a system that I want standardized across the company, I don’t necessarily need to communicate exactly how these things should be built out. I can make the system, I can test it myself, and then every prompt that includes this agent plan will comply with what I set.",
          "I didn’t build this app to be the outcome of my directed research; I built it to help me with my research. Now I want to build it into a full platform that makes me a lot more efficient as a designer. I see Atlas as more than a canvas where you build nodes and plan out agents. It’s the entire life cycle: building it out, testing, maintaining, and improving.",
        ],
      },
    },
  ],
  writing: [],
  atlas: [],
};

export function getAllProjects(): Project[] {
  return Object.values(projectsByCategory).flat();
}

export function getProjectBySlug(slug: string): Project | undefined {
  return getAllProjects().find((project) => project.slug === slug);
}

export function getCaseStudyProjects(): Project[] {
  return projectCategories.flatMap((category) => {
    if (category.disabled) {
      return [];
    }

    return projectsByCategory[category.key].filter(
      (project) => !project.disabled && project.caseStudy,
    );
  });
}
