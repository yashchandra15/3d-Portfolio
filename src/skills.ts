// Edit this file to update categories, proficiencies or confirmed project evidence.
// Project keys are resolved against portfolio.projects by name. Only add associations
// when the technology is documented in the resume or actual project source.
export const proficiencyLabels = {
 handsOn: 'Hands-on Experience',
 familiar: 'Familiar',
} as const;

export type Proficiency = keyof typeof proficiencyLabels;
export type SkillProjectName = 'Sopaan108' | 'CrossGuardAI' | 'Responsive Web Application Suite' | 'DSA Problem Solving Repository' | 'Weather App';
export type SkillProjectLink = {name: SkillProjectName; context: string};
export type Skill = {
 id: string; name: string; level: Proficiency; description: string;
 icon: string; brand?: string; color?: string; projects: SkillProjectLink[];
};
export type SkillCategory = {id: string; name: string; short: string; description: string; icon: string; accent: 'gold'|'blue'|'violet'; items: Skill[]};

const sopaan=(context:string):SkillProjectLink=>({name:'Sopaan108',context});
const web=(context:string):SkillProjectLink=>({name:'Responsive Web Application Suite',context});
const dsa=(context:string):SkillProjectLink=>({name:'DSA Problem Solving Repository',context});
const cross=(context:string):SkillProjectLink=>({name:'CrossGuardAI',context});

function skill(id:string,name:string,level:Proficiency,description:string,icon:string,projects:SkillProjectLink[]=[],brand?:string,color?:string):Skill {
 return {id,name,level,description,icon,projects,brand,color};
}

export const skillCategories: SkillCategory[] = [
 {id:'languages',name:'Programming Languages',short:'Programming',description:'Languages for software, data, and algorithmic problem-solving.',icon:'code',accent:'gold',items:[
  skill('c','C','handsOn','Practiced procedural programming, pointers and foundational data structures.','code',[],'c','#9aaef9'),
  skill('cpp','C++','handsOn','Applied C++ to algorithmic challenges and object-oriented programming.','code',[dsa('C++ implementations of algorithmic problems.')],'cplusplus','#7fa8ff'),
  skill('python','Python','handsOn','Practiced Python for problem-solving and programming fundamentals.','code',[dsa('Python solutions to algorithmic challenges.')],'python','#f4cc66'),
  skill('javascript','JavaScript','handsOn','Used ES6+ JavaScript for interactive web applications and event-driven interfaces.','code',[web('ES6+ logic, validation and interactive features.')],'javascript','#f5db61'),
  skill('sql','SQL','handsOn','Worked with relational schemas, queries and migrations in a real application.','database',[sopaan('PostgreSQL schema and SQL migrations.')]),
 ]},
 {id:'frontend',name:'Frontend Development',short:'Frontend',description:'Responsive, accessible interfaces and modern React-based web applications.',icon:'layout',accent:'gold',items:[
  skill('html','HTML5','handsOn','Semantic HTML for structured, accessible web pages and forms.','layout',[web('Semantic HTML5 across responsive web applications.')],'html5','#ef8058'),
  skill('css','CSS3','handsOn','Styling, responsive layouts and polished interactive user interfaces.','layout',[web('CSS3 styling with Flexbox and Grid.')],'css3','#80baff'),
  skill('react','React.js','handsOn','Component-based UI development, reusable components and interactive frontend state.','layout',[sopaan('React components in the study planner.')],'react','#73def7'),
  skill('next','Next.js','handsOn','Experience working with the App Router and a deployed React application.','layout',[sopaan('Verified Next.js App Router application.')],'nextdotjs','#ece9de'),
  skill('responsive','Responsive Web Design','handsOn','Layouts adapted to different screen sizes using flexible styling and responsive breakpoints.','monitor',[web('Three or more responsive web apps.'),sopaan('Responsive study-planner layout.')]),
  skill('dom','DOM Manipulation','handsOn','Event handling, form validation and dynamic user-interface updates.','code',[web('DOM events, interactive UI and form validation.')]),
  skill('flexgrid','Flexbox & CSS Grid','handsOn','Flexible and grid-based layout systems for multi-device web interfaces.','grid',[web('CSS Flexbox and Grid across responsive applications.')]),
 ]},
 {id:'backend',name:'Backend & Database',short:'Backend & Database',description:'Connecting interfaces to data, services and authenticated user experiences.',icon:'database',accent:'gold',items:[
  skill('rest','REST API Integration','handsOn','Implemented API-connected functionality, including the weather application.','network',[{name:'Weather App',context:'Retrieves current weather information for a city through a REST API.'}]),
  skill('supabase','Supabase','handsOn','Worked with Supabase-backed user accounts, persistence and data integration.','database',[sopaan('Supabase Auth, database and Storage integration.')],'supabase','#68dba1'),
  skill('postgres','PostgreSQL','handsOn','Relational database schema and migration work within a Supabase-backed app.','database',[sopaan('PostgreSQL storage and relational schema.')],'postgresql','#8cc3e7'),
  skill('auth','Authentication & Authorization','handsOn','Worked on sign-in, password recovery and account-scoped access in a real application.','shield',[sopaan('Supabase Auth, authenticated sessions and row-level security.')]),
 ]},
 {id:'ai',name:'Artificial Intelligence & Generative AI',short:'AI & Generative AI',description:'Exploring intelligent systems, language models and agent-oriented AI architecture.',icon:'brain',accent:'blue',items:[
  skill('aiml','AI/ML Fundamentals','familiar','Applied foundational machine-learning concepts in hackathon and startup-prototype work.','brain',[cross('AI/ML concept and proposed system architecture; not a claim of a trained production model.')]),
  skill('llm','Large Language Models (LLMs)','familiar','Familiar with how language models process context and generate responses.','braille'),
  skill('prompt','Prompt Engineering','familiar','Practice with structured instructions and refining generative AI outputs.','terminal'),
  skill('agentic','Agentic AI','familiar','Exploring goal-directed AI systems, tool use and autonomous workflows.','bot'),
  skill('rag','Retrieval-Augmented Generation (RAG)','familiar','Familiar with retrieval and grounding patterns for language-model applications.','search'),
  skill('vector','Vector Databases','familiar','Exploring embedding storage, similarity search and retrieval systems.','database'),
  skill('mcp','Model Context Protocol (MCP)','familiar','Familiar with how AI applications connect to tools and contextual resources.','network',[],'modelcontextprotocol','#d1c7ff'),
  skill('multiagent','Multi-Agent Systems','familiar','Exploring coordination and task delegation between multiple AI agents.','network'),
 ]},
 {id:'automation',name:'AI Automation',short:'AI Automation',description:'Learning to connect AI tools, workflows and useful automated experiences.',icon:'workflow',accent:'violet',items:[
  skill('n8n','n8n Workflow Automation','familiar','Exploring trigger-based workflows, integrations and automation orchestration.','workflow',[],'n8n','#ff92ae'),
  skill('agents','AI Agent Development','familiar','Familiar with agent concepts involving tools, context and task instructions.','bot'),
  skill('chatbots','AI Chatbot Development','familiar','Exploring conversational interfaces, model integration and response handling.','message'),
  skill('voice','AI Voice Agents','familiar','Exploring speech input, voice responses and conversational workflows.','mic'),
  skill('business','Business Process Automation','familiar','Familiar with identifying repeatable processes and integrating automated workflows.','workflow'),
  skill('media','AI Image & Video Generation','familiar','Familiar with creative prompting and generating visual media using AI tools.','image'),
 ]},
 {id:'tools',name:'Developer Tools & Deployment',short:'Tools & Deployment',description:'Tools for practical development, collaboration and releasing web applications.',icon:'terminal',accent:'gold',items:[
  skill('git','Git','handsOn','Version control and tracked changes while developing software.','git',[sopaan('Version-controlled project repository.')],'git','#f38d74'),
  skill('github','GitHub','handsOn','Repository hosting and working with project source code.','git',[sopaan('Public GitHub repository.')],'github','#e8e5df'),
  skill('vscode','VS Code','handsOn','Day-to-day editing and programming practice in a development environment.','code',[],'visualstudiocode','#76c2ff'),
  skill('vercel','Vercel','handsOn','Worked with web application deployment and environment configuration.','cloud',[sopaan('Deployed on Vercel.')],'vercel','#e8e5df'),
  skill('claude','Claude Code','familiar','Exploring AI-assisted coding workflows with Claude Code.','terminal',[],'claudecode','#edaa7e'),
  skill('assisted','AI-Assisted Software Development','familiar','Uses AI tools to support coding, debugging and development iteration.','bot'),
  skill('npmvite','npm & Vite','familiar','Familiar with package scripts, dependencies and Vite-based frontend workflows.','terminal',[],'vite','#c5a6ff'),
 ]},
 {id:'fundamentals',name:'Computer Science Fundamentals',short:'CS Fundamentals',description:'Core concepts behind robust software and algorithmic thinking.',icon:'cpu',accent:'gold',items:[
  skill('dsa','Data Structures & Algorithms','handsOn','Practiced 50+ algorithmic challenges, including arrays, linked lists, sorting and searching.','network',[dsa('50+ algorithmic challenges in C++ and Python.')]),
  skill('oop','Object-Oriented Programming','handsOn','Practiced encapsulation, inheritance and algorithmic solution design.','boxes',[dsa('Object-oriented solutions using C++ and Python.')]),
  skill('dbms','Database Management Systems','familiar','Academic foundations in relational databases, normalization and transactions.','database'),
  skill('os','Operating Systems','familiar','Academic foundations including processes, scheduling and memory management.','cpu'),
  skill('cn','Computer Networks','familiar','Familiar with networking layers, protocols and communication fundamentals.','network'),
  skill('daa','Design & Analysis of Algorithms','familiar','Familiar with algorithm design techniques and complexity analysis.','chart'),
 ]},
];
