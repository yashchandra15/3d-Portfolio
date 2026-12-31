import { skillCategories } from './skills';
export const portfolio = {
  brand: 'YASH.',
  title: 'Tathagata World',
  name: 'Yash Chandra',
  headlines: [
    'Aspiring Full-Stack Developer',
    'AI & Automation Enthusiast',
    'Creative Web Developer',
    'SOFTWARE DEVELOPMENT · AI · AUTOMATION',
  ],
  intro: 'Engineering ideas into reality through code, AI, and creativity.',
  availability: 'Open to internship opportunities',
  email: 'yashchandra1509@gmail.com',
  linkedin: 'https://www.linkedin.com/in/yash-chandra-02b000330/',
  github: 'https://github.com/yashchandra15',
  resume: import.meta.env.VITE_RESUME_URL?.trim() || '',
  education: { degree:'B.Tech in Computer Science & Engineering', college:'Chaibasa Engineering College', batch:'2024–2028' },
  about: 'I am a Computer Science & Engineering student who enjoys turning ideas into practical digital experiences. My interests lie in web development, software engineering and problem-solving. I am continually learning, building projects and exploring the intersection of design and technology.',
  skills: skillCategories,
  experience: [
    {name:'ApexPlanet', title:'Web Development Internship', description:'Responsive web development, JavaScript interactions, API integration and web performance.'},
    {name:'JPMorgan Chase',title:'Software Engineering Job Simulation',description:'Practical software engineering tasks involving data persistence and API integration.'},
    {name:'Skyscanner',title:'Front-End Software Engineering Job Simulation',description:'React components and front-end development workflows.'},
    {name:'Elite Coders',title:'Winter of Code',description:'Participation in a coding and open-source learning program.'}
  ],
  projects: [
    {name:'Sopaan108',type:'Study platform',icon:'layers',description:'A platform that simplifies academic resources, exam preparation, study tracking and college life.',details:'A focused study companion that brings academic planning, exam preparation, tasks and consistency tracking into one experience.',tags:['Web development','Study tracking','Education','Next.js','React','Supabase','PostgreSQL'],live:'https://sopaan108-study-tracker.vercel.app/login',github:'https://github.com/yashchandra15/sopaan108-study-tracker'},
    {name:'Weather App',type:'API experience',icon:'cloud',description:'A clean, real-time weather experience with a minimal, intuitive UI.',details:'A weather application that retrieves current weather information for a city and presents useful conditions in a clean, responsive interface.',tags:['JavaScript','REST API','Responsive UI'],live:'',github:''},
    {name:'Task Manager',type:'Productivity tool',icon:'check',description:'A simple and focused app to plan, track and get things done.',details:'A task management app designed to make adding, completing and organizing daily tasks straightforward.',tags:['JavaScript','DOM','Local storage'],live:'',github:''},
    {name:'CrossGuardAI',type:'AI startup prototype',icon:'shield',description:'An AI-powered safety and logistics solution concept, presented at the UDGAM 2026 Startup Expo.',details:'Conceptualized and architected a safety and logistics prototype, prepared a product pitch deck with market analysis and a proposed technical stack, and presented it at E-Cell, IIT Guwahati. This is a prototype and product concept, not a claim of a deployed production AI system.',tags:['AI/ML concept','System design','Product prototyping'],live:'',github:''},
    {name:'Responsive Web Application Suite',type:'Frontend applications',icon:'layout',description:'Three or more responsive web apps with form validation, dynamic interactions and accessible interfaces.',details:'Built responsive applications using semantic HTML5, CSS Flexbox/Grid, ES6+ JavaScript, DOM event handling and form validation, as documented in the resume.',tags:['HTML5','CSS3','JavaScript','DOM','Responsive design'],live:'',github:''},
    {name:'DSA Problem Solving Repository',type:'Algorithm practice',icon:'code',description:'50+ algorithmic challenges across arrays, linked lists, recursion, sorting and searching.',details:'Practiced C++ and Python algorithmic problem-solving, implemented object-oriented principles, and optimized solutions for time and space complexity, as documented in the resume.',tags:['C++','Python','DSA','OOP'],live:'',github:''}
  ]
};
export type Project = typeof portfolio.projects[number];
export const visuals = {soundtrack:'/visuals/scene-soundtrack.m4a',temple:'/visuals/temple.webp',portal:'/visuals/portal.webp',portalTravel:'/visuals/portal-travel.mp4',portalTravelLite:'/visuals/portal-travel-lite.mp4',circus:'/visuals/circus.webp',curtain:'/visuals/curtain-travel.mp4',workshop:'/visuals/workshop.webp',workshopLoop:'/visuals/workshop-loop.mp4'};
